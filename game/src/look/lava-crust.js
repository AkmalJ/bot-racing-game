// lava-crust.js — the cooling skin of the lava river: dark crust
// plates drifting on the surface, each with one lit edge where the
// melt shows through, and the wider glow pool where the river spreads
// across the infield before it threads the serpent. The molten body
// and flow streaks live in lava-river.js; this is its surface.

import { LAVA_RIVER } from '../track/circuit-shape.js';
import { glowPool } from './light-glow.js';

function riverPoint(f) {
  const segs = LAVA_RIVER.length - 1;
  const pos = Math.min(0.999, Math.max(0, f)) * segs;
  const k = Math.floor(pos);
  const u = pos - k;
  const [ax, ay] = LAVA_RIVER[k];
  const [bx, by] = LAVA_RIVER[k + 1];
  return { x: ax + (bx - ax) * u, y: ay + (by - ay) * u, dx: bx - ax, dy: by - ay };
}

/** The spread: where the river widens into a glowing pool mid-infield. */
export function drawLavaPool(ctx, t) {
  const p = riverPoint(0.38);
  const pulse = 0.85 + 0.15 * Math.sin(t * 1.7);
  glowPool(ctx, p.x, p.y, 86 * pulse, '255,110,20', 0.30);
  ctx.fillStyle = '#c24e0a';
  ctx.beginPath(); ctx.ellipse(p.x, p.y, 44, 25, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff8c1a';
  ctx.beginPath(); ctx.ellipse(p.x, p.y, 32, 17, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath(); ctx.ellipse(p.x - 4, p.y - 2, 15, 8, 0.5, 0, Math.PI * 2); ctx.fill();
}

/** Drifting crust plates with a lit leading edge. */
export function drawCrust(ctx, t) {
  for (let i = 0; i < 9; i += 1) {
    const f = ((i / 9) + t * 0.011) % 1;
    const p = riverPoint(f);
    const ang = Math.atan2(p.dy, p.dx);
    const w = 10 + (i % 3) * 4;
    const h = 6 + (i % 2) * 2.5;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ang + (i % 3 - 1) * 0.3);
    ctx.fillStyle = 'rgba(52,22,10,0.88)';
    ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, 0, Math.PI * 2); ctx.fill();
    // Lit edge: the downstream rim where fresh melt laps the plate.
    ctx.strokeStyle = 'rgba(255,170,60,0.75)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, -0.5, 0.9); ctx.stroke();
    ctx.restore();
  }
}
