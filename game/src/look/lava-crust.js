// lava-crust.js — the cooling skin of the lava river, as paper:
// the banks are a crackle field of dark basalt paper plates (jittered
// cells whose gaps are the cracks), the pool where the river spreads
// is layered torn ellipses of orange stock, and the crust plates
// drifting on the melt are little dark paper chunks, each with a
// bright cut sliver on its downstream edge where the melt shows.
// The molten body lives in lava-river.js; this is its surface.

import { LAVA_RIVER, mainPath, VOLCANO, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { mulberry32 } from './rng.js';
import { plateCells, fillPlate, distToPolyline, makeNoise, blobPath } from './paint.js';
import { paperChunk } from './paper.js';

function riverPoint(f) {
  const segs = LAVA_RIVER.length - 1;
  const pos = Math.min(0.999, Math.max(0, f)) * segs;
  const k = Math.floor(pos);
  const u = pos - k;
  const [ax, ay] = LAVA_RIVER[k];
  const [bx, by] = LAVA_RIVER[k + 1];
  return { x: ax + (bx - ax) * u, y: ay + (by - ay) * u, dx: bx - ax, dy: by - ay };
}

/**
 * The basalt banks: a crackle field of dark paper plates flanking
 * the whole river, laid before the melt so the channel cuts through
 * them. Each plate is an irregular polygon shrunk off its cell, so
 * the gaps read as cracks; plates near the melt carry a thin orange
 * cut edge — paper heat, not a glow.
 */
export function drawBasaltBanks(ctx) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // The banks live on the island: clip the whole pass to the land
  // (the road samples pushed out to the sand's outer edge), so no
  // plate ever floats in the sea past the east shore.
  ctx.save();
  ctx.beginPath();
  mainPath.samples.forEach((p, i) => {
    let dx = p.x - VOLCANO.x;
    let dy = p.y - VOLCANO.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    const x = p.x + dx * (TRACK_HALF_WIDTH + 52);
    const y = p.y + dy * (TRACK_HALF_WIDTH + 52);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.clip();
  const bed = (w, c) => {
    ctx.beginPath();
    LAVA_RIVER.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
  };
  bed(150, '#241a12');
  bed(118, '#3d2a18');
  const field = makeNoise(8301);
  const tones = ['#37281c', '#43301e', '#4f3a24', '#2c2016', '#5a452a'];
  for (const cell of plateCells(8302, 520, 210, 760, 450, 31)) {
    const d = distToPolyline(cell.cx, cell.cy, LAVA_RIVER);
    if (d < 21 || d > 72) continue;
    const nv = field.fbm(cell.cx * 0.015, cell.cy * 0.015);
    ctx.fillStyle = tones[Math.min(tones.length - 1, Math.floor(nv * tones.length * 1.3))];
    fillPlate(ctx, cell, 0.84);
    if (d < 36) {
      ctx.beginPath();
      cell.verts.forEach(([vx, vy], i) => {
        const x = cell.cx + (vx - cell.cx) * 0.84;
        const y = cell.cy + (vy - cell.cy) * 0.84;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.strokeStyle = 'rgba(255,120,30,0.28)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** The spread: where the river widens into a pool mid-infield —
 *  three torn paper ellipses, hottest at the middle, with dark
 *  crust rafts cooling on top. */
export function drawLavaPool(ctx, t) {
  const p = riverPoint(0.38);
  const layers = [
    [46, 26, '#b3371e'], [34, 18, '#e85d16'], [17, 9, '#ffb52e'],
  ];
  layers.forEach(([rx, ry, tone], i) => {
    blobPath(ctx, p.x, p.y, rx, 860 + i * 7, 0.22, ry / rx, 0.5);
    ctx.fillStyle = tone;
    ctx.fill();
  });
  // Crust rafts: dark paper chunks on the pool.
  for (const [ox, oy, pr] of [[-16, -6, 9], [12, 5, 7.5], [2, -11, 5.5]]) {
    paperChunk(ctx, p.x + ox, p.y + oy, pr, 870 + Math.floor(pr * 10), '#4a2c14', { verts: 6, squash: 0.62, rot: 0.5 });
  }
}

/** Drifting crust plates: angular paper chunks, each its own dark
 *  tone, tiling the melt so the bright gaps between them read as
 *  seams. A plate keeps its seeded shape as it drifts. */
const CRUST_TONES = ['#472410', '#57300f', '#38200c', '#4f2c12'];
export function drawCrust(ctx, t) {
  for (let i = 0; i < 15; i += 1) {
    const f = ((i / 15) + t * 0.011) % 1;
    const p = riverPoint(f);
    const w = 11 + (i % 4) * 4.5;
    paperChunk(ctx, p.x, p.y, w * 0.82, 900 + i * 7, CRUST_TONES[i % CRUST_TONES.length], { verts: 6, squash: 0.62 });
    // The bright cut sliver on the downstream edge.
    const dl = Math.hypot(p.dx, p.dy) || 1;
    const dxu = p.dx / dl;
    const dyu = p.dy / dl;
    ctx.strokeStyle = 'rgba(255,170,60,0.85)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(p.x + dxu * w * 0.5 - dyu * w * 0.3, p.y + dyu * w * 0.5 + dxu * w * 0.3);
    ctx.lineTo(p.x + dxu * w * 0.62 + dyu * w * 0.25, p.y + dyu * w * 0.62 - dxu * w * 0.25);
    ctx.stroke();
  }
}
