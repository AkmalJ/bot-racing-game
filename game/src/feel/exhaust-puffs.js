// exhaust-puffs.js — the breath of a car working hard, in paper:
// a short trail of torn grey paper puffs behind the tailpipe,
// growing and thinning as they fall behind. Only drawn for a car
// whose `exhaust` flag is set — the staged hairpin shot sets it on
// the player, whose engine is at full chat out of the corner; live
// play leaves it off and uses the boost flame instead.

import { mulberry32 } from '../look/rng.js';
import { blobPath } from '../look/paint.js';

export function drawExhaust(ctx, car) {
  const rnd = mulberry32(900 + car.driverIndex * 13);
  const back = Math.cos(car.angle);
  const fwd = Math.sin(car.angle);
  for (let i = 0; i < 5; i += 1) {
    const d = 21 + i * 7.5;
    const px = car.x - back * d + (rnd() - 0.5) * 5;
    const py = car.y - fwd * d + (rnd() - 0.5) * 5 - i * 1.2;
    const r = 2.8 + i * 1.9;
    blobPath(ctx, px, py, r, 950 + car.driverIndex * 13 + i, 0.3, 0.85, i * 0.7);
    ctx.fillStyle = `rgba(228,226,220,${0.34 - i * 0.045})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(100,87,72,${0.30 - i * 0.04})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}
