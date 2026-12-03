// island.js — the land itself, as paper: scrap offcuts peek from
// under the island sheet's edges; the sand is THREE layered sheets
// (each narrower, each lighter) stroked along the circuit, so the
// shore steps down in paper the way the collage is actually built;
// the infield is one brown construction-paper sheet inside the loop
// with darker paper patch shapes glued on, fibre through everything,
// and the pale torn core showing along the waterline. The infield is
// one filled polygon of the track samples, so it always matches the
// road. The foam line itself lives in foam-edge.js.

import { mainPath, VOLCANO, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { strokePath } from './panel.js';
import { scatter, mulberry32 } from './rng.js';
import { dashScatter } from './grain.js';
import { blobPath } from './paint.js';
import { fibre, paperChunk, tornPoints, tracePts, fillSheet } from './paper.js';
import { lobeField } from './handcut.js';

/** v9 — the shore as a hand-cut outline: every sample pushed out
 *  along its own outward normal (away from the volcano) by the
 *  sheet's offset PLUS a broad seeded lobe field, so the island's
 *  silhouette bulges and pinches like a coastline a hand cut free —
 *  bays where the field dips, headlands where it swells. Three
 *  sheets, three fields: the steps between them wobble too. */
function shoreOutline(off, amp, seed) {
  const field = lobeField(seed, [2, 3, 5]);
  const n = mainPath.samples.length;
  return mainPath.samples.map((p, i) => {
    let nx = -p.dy;
    let ny = p.dx;
    if (nx * (p.x - VOLCANO.x) + ny * (p.y - VOLCANO.y) < 0) { nx = -nx; ny = -ny; }
    const w = field(i / n) * amp;
    return [p.x + nx * (off + w), p.y + ny * (off + w)];
  });
}

const SPECKLES = scatter(41, 320, 200, 60, 880, 580);
// Paper patch shapes on the infield: [x, y, rx, ry, rot, tone] —
// flat darker/lighter scraps of the same brown stock.
const PATCHES = [
  [400, 420, 120, 52, 0.4, 'rgba(104,74,40,0.55)'], [700, 470, 140, 58, -0.2, 'rgba(146,110,66,0.45)'],
  [880, 300, 110, 48, 0.7, 'rgba(104,74,40,0.5)'], [330, 250, 90, 44, -0.5, 'rgba(146,110,66,0.4)'],
  [620, 560, 130, 40, 0.1, 'rgba(104,74,40,0.5)'], [980, 470, 90, 60, 0.9, 'rgba(110,78,44,0.4)'],
  [520, 180, 100, 40, 0.2, 'rgba(104,74,40,0.45)'], [1080, 350, 80, 70, 0.3, 'rgba(110,78,44,0.45)'],
  [265, 330, 105, 46, 0.9, 'rgba(146,110,66,0.5)'], [430, 545, 95, 38, -0.4, 'rgba(110,78,44,0.5)'],
  [590, 250, 84, 36, 0.3, 'rgba(150,114,68,0.42)'],
];
// Old lava-flow tongues: dark paper strips running off the cone.
const TONGUES = [
  [610, 350, 95, 17, 0.5], [655, 415, 80, 14, 1.0], [455, 385, 70, 13, 2.2],
  [590, 300, 75, 12, -0.15], [700, 330, 66, 11, 0.35],
];
// Scrap offcuts under the island sheet: [x, y, r, seed, tone] — the
// collage's lower layers sticking out past the sand at a few shores.
const OFFCUTS = [
  [180, 210, 66, 311, '#8a5a34'], [1150, 300, 58, 312, '#7c4f2c'],
  [420, 668, 72, 313, '#8a5a34'], [900, 690, 60, 314, '#96683c'],
  [140, 520, 52, 315, '#96683c'],
];

function infieldPath(ctx) {
  ctx.beginPath();
  mainPath.samples.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
}

/** An irregular flat patch (a glued paper scrap), traced from an
 *  ellipse's worth of wobbled points. */
function patchPath(ctx, x, y, rx, ry, rot, seed) {
  const pts = [];
  const n = 9;
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    pts.push([x + Math.cos(a) * rx, y + Math.sin(a) * ry]);
  }
  const torn = tornPoints(pts, Math.min(rx, ry) * 0.16, seed, true);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.translate(-x, -y);
  tracePts(ctx, torn);
  ctx.restore();
}

export function drawIsland(ctx) {
  // Scrap offcuts first: lower layers of the collage peeking out
  // from under the island sheet at the shores.
  for (const [x, y, r, seed, tone] of OFFCUTS) {
    paperChunk(ctx, x, y, r, seed, tone, { verts: 8, squash: 0.62 });
  }
  // The island sheet's shadow on the sea: the widest sand stroke,
  // swept underneath at the room's one offset.
  ctx.save();
  ctx.translate(6, 7);
  strokePath(ctx, mainPath, TRACK_HALF_WIDTH * 2 + 116, 'rgba(30,19,10,0.30)');
  ctx.restore();
  // Sand body: three layered sheets, widest and darkest first, so
  // the shore is a paper step, not a painted ring. v9: the sheets
  // are FILLED hand-cut outlines (shoreOutline), not strokes — a
  // stroke's edge is a plotter curve, an outline's edge is a cut.
  const shore1 = shoreOutline(TRACK_HALF_WIDTH + 56, 8.5, 2401);
  tracePts(ctx, shore1);
  ctx.fillStyle = '#d3af74';
  ctx.fill();
  tracePts(ctx, shoreOutline(TRACK_HALF_WIDTH + 44, 3.5, 2402));
  ctx.fillStyle = '#dec084';
  ctx.fill();
  tracePts(ctx, shoreOutline(TRACK_HALF_WIDTH + 31, 2, 2403));
  ctx.fillStyle = '#e8cd97';
  ctx.fill();
  // The pale torn core along the waterline: a thin cream line where
  // the outer sand sheet was torn — it rides the wobbled outline.
  tracePts(ctx, shore1);
  ctx.strokeStyle = 'rgba(253,247,231,0.5)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // The wet band: a darker sand strip just inside the waterline,
  // where the paper got damp — flat, like everything else here,
  // and wobbling with the same field as the sheet above it.
  tracePts(ctx, shoreOutline(TRACK_HALF_WIDTH + 49, 8.5, 2401));
  ctx.strokeStyle = 'rgba(150,112,62,0.5)';
  ctx.lineWidth = 9;
  ctx.lineJoin = 'round';
  ctx.stroke();
  // Sand fibre + shell speckle along the apron ring.
  const sg = mulberry32(2024);
  const n = mainPath.samples.length;
  for (let i = 0; i < 420; i += 1) {
    const p = mainPath.samples[Math.floor(sg() * n)];
    const side = sg() > 0.5 ? 1 : -1;
    const off = 52 + sg() * 52;
    ctx.fillStyle = sg() > 0.5 ? 'rgba(120,92,50,0.4)' : 'rgba(250,238,205,0.5)';
    ctx.beginPath();
    ctx.arc(p.x + -p.dy * off * side, p.y + p.dx * off * side, 0.8 + sg() * 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // — The infield sheet: its own shadow first (the sheet floats over
  // the sand ring inside the loop), then the brown stock.
  ctx.save();
  ctx.translate(5, 6);
  infieldPath(ctx);
  ctx.fillStyle = 'rgba(30,19,10,0.25)';
  ctx.fill();
  ctx.restore();
  infieldPath(ctx);
  // v11 hierarchy: the infield stock deepened a step (#86643f →
  // #7e5f3a) so the cone and the lava river — the frame's heroes —
  // sit a value-step proud of the ground they stand on.
  ctx.fillStyle = '#7e5f3a';
  ctx.fill();
  ctx.save();
  infieldPath(ctx);
  ctx.clip();
  fibre(ctx, 1400, 180, 60, 920, 580, 700, 0.05);
  // Glued patch scraps and flow tongues: flat paper on paper.
  PATCHES.forEach(([x, y, rx, ry, rot, tone], i) => {
    patchPath(ctx, x, y, rx, ry, rot, 1450 + i);
    ctx.fillStyle = tone;
    ctx.fill();
  });
  TONGUES.forEach(([x, y, rx, ry, rot], i) => {
    patchPath(ctx, x, y, rx, ry, rot, 1480 + i);
    ctx.fillStyle = 'rgba(52,34,18,0.5)';
    ctx.fill();
  });
  // Cinder speckle: tiny dark paper flecks.
  for (const s of SPECKLES) {
    ctx.fillStyle = `rgba(40,26,14,${s.a * 0.55})`;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  // Scrub: clusters of small green paper flecks.
  const sc = mulberry32(1402);
  for (let c = 0; c < 34; c += 1) {
    const cx = 220 + sc() * 840;
    const cy = 120 + sc() * 480;
    for (let i = 0; i < 9; i += 1) {
      const d = (sc() + sc()) * 0.5 * 12;
      const a = sc() * Math.PI * 2;
      ctx.fillStyle = ['rgba(96,110,46,0.6)', 'rgba(116,130,58,0.55)', 'rgba(74,92,36,0.6)'][Math.floor(sc() * 3)];
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 0.8 + sc() * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Scattered stones: grey paper chunks, each with its sheet shadow.
  const st = mulberry32(1403);
  for (let i = 0; i < 40; i += 1) {
    const x = 220 + st() * 840;
    const y = 120 + st() * 480;
    paperChunk(ctx, x, y, 2.4 + st() * 2.8, 1500 + i, ['#77644c', '#66553e', '#87755c'][Math.floor(st() * 3)], { verts: 6 });
  }
  // Dry tufts: little olive paper strokes on the open ground.
  dashScatter(ctx, 733, 260, 380, 220, 180, 60, 'rgba(120,130,60,0.55)', 3, 6, 1.5);
  dashScatter(ctx, 734, 560, 420, 260, 200, 60, 'rgba(120,130,60,0.5)', 3, 6, 1.5);
  dashScatter(ctx, 735, 900, 240, 200, 160, 50, 'rgba(120,130,60,0.45)', 3, 6, 1.5);
  ctx.restore();
  // The infield sheet's pale core, showing where it was cut.
  infieldPath(ctx);
  ctx.strokeStyle = 'rgba(253,247,231,0.28)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
}
