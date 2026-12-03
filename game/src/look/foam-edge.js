// foam-edge.js — where the island meets the water, drawn the way a
// hand finishes a collage: the foam is a broken line of white
// GEL-PEN squiggles along the shore (offset from the road samples,
// on the sea side of the sand), and the sparkle is more of the same
// pen scattered over the open water. The foam is drawn with the
// island; the sparkle goes under it, so flecks only survive where
// the sea is actually visible.

import { mainPath, VOLCANO, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { mulberry32 } from './rng.js';
import { gelSquiggle } from './paper.js';

/** Gel-pen sparkle over the whole world rect — the island covers
 *  most of it; what survives is the sea's glitter. */
export function drawSeaSparkle(ctx) {
  const rnd = mulberry32(5150);
  for (let i = 0; i < 195; i += 1) {
    gelSquiggle(ctx, -20 + rnd() * 1320, -20 + rnd() * 740, 6 + rnd() * 8, (rnd() - 0.5) * 0.6, 5200 + i, 0.34, 1.4);
  }
}

/** Broken gel-pen foam along the outer shore of the sand apron. */
export function drawFoam(ctx) {
  const rnd = mulberry32(97);
  const n = mainPath.samples.length;
  let k = 0;
  for (let i = 0; i < n; i += 3) {
    if (rnd() < 0.38) continue; // gaps keep the line broken, not a ring
    const p = mainPath.samples[i];
    let dx = p.x - VOLCANO.x;
    let dy = p.y - VOLCANO.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    const r = TRACK_HALF_WIDTH + 68 + rnd() * 10;
    const x = p.x + dx * r;
    const y = p.y + dy * r;
    gelSquiggle(ctx, x, y, 10 + rnd() * 9, Math.atan2(dy, dx) + Math.PI / 2, 5300 + (k += 1), 0.65, 1.8);
    // A second, fainter broken line further out: the swell behind
    // the foam, so the shore water reads in clusters, not one ring.
    if (rnd() < 0.55) {
      const r2 = r + 13 + rnd() * 9;
      gelSquiggle(ctx, p.x + dx * r2, p.y + dy * r2, 8 + rnd() * 8, Math.atan2(dy, dx) + Math.PI / 2, 5600 + k, 0.4, 1.5);
    }
  }
}
