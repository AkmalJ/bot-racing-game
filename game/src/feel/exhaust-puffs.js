// exhaust-puffs.js — the soft grey breath of a car working hard:
// a short trail of puffs behind the tailpipe, growing and thinning
// as they fall behind. Only drawn for a car whose `exhaust` flag is
// set — the staged hairpin shot sets it on the player, whose engine
// is at full chat out of the corner; live play leaves it off and
// uses the boost flame instead.

import { mulberry32 } from '../look/rng.js';

export function drawExhaust(ctx, car) {
  const rnd = mulberry32(900 + car.driverIndex * 13);
  const back = Math.cos(car.angle);
  const fwd = Math.sin(car.angle);
  for (let i = 0; i < 5; i += 1) {
    const d = 21 + i * 7.5;
    const px = car.x - back * d + (rnd() - 0.5) * 5;
    const py = car.y - fwd * d + (rnd() - 0.5) * 5 - i * 1.2;
    const r = 2.8 + i * 1.9;
    const g = ctx.createRadialGradient(px, py, r * 0.2, px, py, r);
    g.addColorStop(0, `rgba(205,210,218,${0.20 - i * 0.032})`);
    g.addColorStop(1, 'rgba(205,210,218,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
  }
}
