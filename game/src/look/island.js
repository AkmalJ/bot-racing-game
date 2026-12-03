// island.js — the land itself: a sand apron that follows the circuit,
// the dark basalt infield inside the loop — mottled with old flow
// tongues, cinder speckle and dry tufts so it never reads as one flat
// fill — and a warm light pool where the lava side faces the evening.
// The infield is one filled polygon of the track samples, so it always
// matches the road. The foam line itself lives in foam-edge.js.

import { mainPath, VOLCANO, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { strokePath } from './panel.js';
import { scatter, mulberry32 } from './rng.js';
import { softPatch, dashScatter } from './grain.js';
import { glowPool } from './light-glow.js';
import { paintField, softBlob, clusterSpeckle, blobPath } from './paint.js';

const SPECKLES = scatter(41, 320, 200, 60, 880, 580);
// Mottled soil patches: [x, y, rx, ry, rot, tone] — three basalt tones.
const PATCHES = [
  [400, 420, 120, 52, 0.4, 'rgba(66,50,34,0.68)'], [700, 470, 140, 58, -0.2, 'rgba(110,88,60,0.52)'],
  [880, 300, 110, 48, 0.7, 'rgba(68,52,36,0.62)'], [330, 250, 90, 44, -0.5, 'rgba(110,88,60,0.46)'],
  [620, 560, 130, 40, 0.1, 'rgba(66,50,34,0.58)'], [980, 470, 90, 60, 0.9, 'rgba(110,88,60,0.42)'],
  [520, 180, 100, 40, 0.2, 'rgba(66,50,34,0.52)'], [1080, 350, 80, 70, 0.3, 'rgba(68,52,36,0.52)'],
];
// Old lava-flow tongues: dark elongated tongues running off the cone.
const TONGUES = [
  [610, 350, 95, 17, 0.5], [655, 415, 80, 14, 1.0], [455, 385, 70, 13, 2.2],
  [590, 300, 75, 12, -0.15], [700, 330, 66, 11, 0.35],
];

function infieldPath(ctx) {
  ctx.beginPath();
  mainPath.samples.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
}

export function drawIsland(ctx) {
  // Sand body: three layered strokes widen the island under the road.
  strokePath(ctx, mainPath, TRACK_HALF_WIDTH * 2 + 112, '#c2a266');
  strokePath(ctx, mainPath, TRACK_HALF_WIDTH * 2 + 90, '#d3af74');
  strokePath(ctx, mainPath, TRACK_HALF_WIDTH * 2 + 64, '#8a7a5c');
  // Sand grain: stipple laid along the road samples at apron offsets,
  // so it only ever lands on the sand ring itself.
  const sg = mulberry32(2024);
  const n = mainPath.samples.length;
  for (let i = 0; i < 420; i += 1) {
    const p = mainPath.samples[Math.floor(sg() * n)];
    const side = sg() > 0.5 ? 1 : -1;
    const off = 52 + sg() * 52;
    ctx.fillStyle = sg() > 0.5 ? 'rgba(90,72,44,0.35)' : 'rgba(240,220,170,0.4)';
    ctx.beginPath();
    ctx.arc(p.x + -p.dy * off * side, p.y + p.dx * off * side, 0.8 + sg() * 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // — The painted shore: a wet band where the water has just left,
  // mottled dry sand above it, and shell-and-pebble speckle along the
  // waterline. The shore curve is the road samples pushed radially
  // outward from the volcano — the same line the foam follows.
  const shorePts = mainPath.samples.map((p) => {
    let dx = p.x - VOLCANO.x;
    let dy = p.y - VOLCANO.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    return { x: p.x + dx * (TRACK_HALF_WIDTH + 54), y: p.y + dy * (TRACK_HALF_WIDTH + 54), dx, dy };
  });
  const shoreStroke = (inset, width, color) => {
    ctx.beginPath();
    shorePts.forEach((s, i) => {
      const x = s.x - s.dx * inset;
      const y = s.y - s.dy * inset;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.stroke();
  };
  shoreStroke(-4, 26, 'rgba(23,58,66,0.25)'); // water stain, seaward
  shoreStroke(7, 15, 'rgba(108,82,48,0.42)'); // the wet band itself
  shoreStroke(15, 6, 'rgba(146,116,70,0.30)'); // damp feather inward
  // Mottled sand: soft patches laid along the apron ring, tones from
  // one seeded walk so neighbouring patches agree with each other.
  const sm = mulberry32(2025);
  const sn = mainPath.samples.length;
  for (let i = 0; i < 54; i += 1) {
    const p = mainPath.samples[Math.floor(sm() * sn)];
    let dx = p.x - VOLCANO.x;
    let dy = p.y - VOLCANO.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    const off = TRACK_HALF_WIDTH + 8 + sm() * 42;
    const tone = ['232,207,154', '190,155,95', '168,132,80', '210,175,115'][Math.floor(sm() * 4)];
    softBlob(ctx, p.x + dx * off, p.y + dy * off, 13 + sm() * 24, tone, 0.13, 3100 + i, 0.6, Math.atan2(dy, dx));
  }
  // Shell and pebble speckle hugging the waterline.
  for (let i = 0; i < 150; i += 1) {
    const p = mainPath.samples[Math.floor(sm() * sn)];
    let dx = p.x - VOLCANO.x;
    let dy = p.y - VOLCANO.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    const off = TRACK_HALF_WIDTH + 42 + sm() * 14;
    ctx.fillStyle = ['rgba(245,235,210,0.55)', 'rgba(220,180,150,0.45)', 'rgba(90,75,55,0.5)'][Math.floor(sm() * 3)];
    ctx.beginPath();
    ctx.arc(p.x + dx * off, p.y + dy * off, 0.8 + sm() * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  // Basalt infield: fill the loop polygon.
  infieldPath(ctx);
  ctx.fillStyle = '#5a4632';
  ctx.fill();
  ctx.save();
  infieldPath(ctx);
  ctx.clip();
  // Mottled patches and flow tongues first — the big tonal variation.
  for (const [x, y, rx, ry, rot, tone] of PATCHES) softPatch(ctx, x, y, rx, ry, rot, tone);
  for (const [x, y, rx, ry, rot] of TONGUES) softPatch(ctx, x, y, rx, ry, rot, 'rgba(38,28,20,0.5)');
  // The PAINTED pass over the whole infield (look/paint.js): one
  // noise field gathers the browns into coherent masses — dark
  // basalt soil, ochre, rust — with medium patches and a fine
  // grit over everything, so the dirt stops being a flat fill.
  paintField(ctx, (c) => infieldPath(c), {
    seed: 1401,
    region: { x: 180, y: 60, w: 920, h: 580 },
    tones: ['43,32,21', '66,48,30', '90,66,38', '118,86,48', '142,100,54'],
    scale: 0.009,
    large: { count: 52, rMin: 42, rMax: 115, alpha: 0.21 },
    medium: { count: 84, rMin: 15, rMax: 42, alpha: 0.19 },
    fine: { count: 460, rMin: 0.7, rMax: 1.8, alpha: 0.15, tones: ['30,22,14', '160,128,84', '120,88,52'] },
  });
  // Cinder speckle.
  for (const s of SPECKLES) {
    ctx.fillStyle = `rgba(28,22,16,${s.a * 0.5})`;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  // Scrub: speckle that grows in clusters, not confetti — dry olive
  // and dark-green tuft dots bunched the way real scrub bunches.
  clusterSpeckle(ctx, 1402, { x: 220, y: 120, w: 840, h: 480 }, 34, 9,
    ['86,102,44', '106,124,58', '64,84,38', '128,138,68'], 0.7, 1.8, 12, 0.5);
  // Scattered stones, each with its own tiny shadow so it sits ON
  // the ground instead of floating over it.
  const st = mulberry32(1403);
  for (let i = 0; i < 46; i += 1) {
    const x = 220 + st() * 840;
    const y = 120 + st() * 480;
    const r = 2 + st() * 2.6;
    ctx.fillStyle = 'rgba(20,14,8,0.30)';
    ctx.beginPath(); ctx.ellipse(x + 1.6, y + 2, r * 1.05, r * 0.4, 0, 0, Math.PI * 2); ctx.fill();
    blobPath(ctx, x, y, r, 1500 + i, 0.38, 0.78);
    ctx.fillStyle = ['#6b5c4a', '#544636', '#80705a'][Math.floor(st() * 3)];
    ctx.fill();
    ctx.fillStyle = 'rgba(235,220,190,0.35)';
    ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.28, 0, Math.PI * 2); ctx.fill();
  }
  // Dry tufts: little olive strokes clustered on the open ground.
  dashScatter(ctx, 733, 260, 380, 220, 180, 60, 'rgba(112,124,58,0.5)', 3, 6, 1.5);
  dashScatter(ctx, 734, 560, 420, 260, 200, 60, 'rgba(112,124,58,0.45)', 3, 6, 1.5);
  dashScatter(ctx, 735, 900, 240, 200, 160, 50, 'rgba(112,124,58,0.4)', 3, 6, 1.5);
  // Warm light pooling on the ground east of the volcano, where the
  // lava side of the island faces the evening.
  glowPool(ctx, VOLCANO.x + 300, VOLCANO.y + 120, 300, '255,130,40', 0.15);
  ctx.restore();
}
