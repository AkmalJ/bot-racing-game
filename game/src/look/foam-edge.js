// foam-edge.js — where the island meets the water: a broken foam
// line following the shore (offset from the road samples, on the sea
// side of the sand), and the dusk sparkle scattered over the open
// water. The foam is drawn with the island; the sparkle goes under it,
// so flecks only survive where the sea is actually visible.

import { mainPath, VOLCANO, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { dashScatter } from './grain.js';
import { mulberry32 } from './rng.js';

/** Sparkle over the whole world rect — the island covers most of it. */
export function drawSeaSparkle(ctx) {
  dashScatter(ctx, 5150, -20, -20, 1320, 760, 240, 'rgba(190,230,235,0.20)', 3, 8, 1.4);
  dashScatter(ctx, 717, -20, -20, 1320, 760, 90, 'rgba(255,205,140,0.16)', 3, 7, 1.4);
}

/** Broken foam strokes along the outer shore of the sand apron. */
export function drawFoam(ctx) {
  const rnd = mulberry32(97);
  const n = mainPath.samples.length;
  ctx.strokeStyle = 'rgba(240,246,240,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < n; i += 3) {
    if (rnd() < 0.35) continue; // gaps keep the line broken, not a ring
    const p = mainPath.samples[i];
    let dx = p.x - VOLCANO.x;
    let dy = p.y - VOLCANO.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    const r = TRACK_HALF_WIDTH + 66 + rnd() * 10;
    const x = p.x + dx * r;
    const y = p.y + dy * r;
    const tx = -dy;
    const ty = dx;
    const half = 5 + rnd() * 7;
    ctx.moveTo(x - tx * half, y - ty * half);
    ctx.lineTo(x + tx * half, y + ty * half);
  }
  ctx.stroke();
}
