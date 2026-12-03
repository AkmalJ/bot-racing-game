// ember-cracks.js — the infield basalt is not as dead as it looks:
// hairline cracks in the rock near the lava river still glow from
// below, pulsing faintly with the melt. Jagged seeded polylines, a
// wide dim pass under a bright thin core — cracks, not neon.

import { mulberry32 } from './rng.js';

function crack(ctx, x, y, ang, len, seed) {
  const rnd = mulberry32(seed);
  const pts = [[x, y]];
  let cx = x;
  let cy = y;
  let a = ang;
  const segs = 5;
  for (let i = 0; i < segs; i += 1) {
    a += (rnd() - 0.5) * 0.85;
    const step = (len / segs) * (0.7 + rnd() * 0.6);
    cx += Math.cos(a) * step;
    cy += Math.sin(a) * step;
    pts.push([cx, cy]);
  }
  // In paper the crack is a slit with a strip of orange stock laid
  // in it: a wider deep-orange cut under a thin amber one, no glow.
  for (const [w, col] of [[3.0, 'rgba(200,70,14,0.55)'], [1.3, 'rgba(255,165,60,0.9)']]) {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.stroke();
  }
  // A branch splitting off the main fissure.
  const [bx, by] = pts[2];
  ctx.strokeStyle = 'rgba(255,150,60,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.lineTo(bx + Math.cos(ang + 1.1) * len * 0.3, by + Math.sin(ang + 1.1) * len * 0.3);
  ctx.stroke();
}

export function drawEmberCracks(ctx, t) {
  ctx.save();
  ctx.globalAlpha = 0.95;
  crack(ctx, 686, 294, 0.5, 36, 221);
  crack(ctx, 780, 328, 0.95, 44, 222);
  crack(ctx, 868, 380, 0.7, 40, 223);
  crack(ctx, 650, 366, 1.25, 27, 224);
  crack(ctx, 756, 428, 2.4, 31, 225);
  ctx.restore();
}
