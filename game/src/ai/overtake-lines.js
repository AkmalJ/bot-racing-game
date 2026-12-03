// overtake-lines.js — how a rival drives: aim at a point ahead on its path,
// offset to its own racing line, brake for the bend it can feel coming, and
// stretch its legs on the straights. Each driver carries a fixed skill and
// base pace, so the field has real fast and slow cars.

import { pointAt } from '../track/circuit-shape.js';
import { bandAdjustment } from './rubber-banding.js';
import { baseSpeed } from './pace-notes.js';
import { conservationFactor } from './pit-strategy.js';
import { gripFactor } from '../physics/tyre-wear.js';

export { AI_BASE_SPEED } from './pace-notes.js';

export function stepAI(car, playerProgress, dt, weatherGrip = 1) {
  const ahead = pointAt(car.path, car.s + 26);
  const latTarget = car.lateral * 0.55;
  const tx = ahead.x + -ahead.dy * latTarget;
  const ty = ahead.y + ahead.dx * latTarget;
  const targetAngle = Math.atan2(ty - car.y, tx - car.x);
  let turn = targetAngle - car.angle;
  while (turn > Math.PI) turn -= Math.PI * 2;
  while (turn < -Math.PI) turn += Math.PI * 2;
  car.angle += Math.max(-2.6 * dt, Math.min(2.6 * dt, turn * 18 * dt));
  const bend = Math.abs(turn);
  const band = bandAdjustment(playerProgress - car.progress);
  let target = baseSpeed(car) * car.skill * gripFactor(car.tyres) * conservationFactor(car)
    * (bend > 0.55 ? 0.62 : bend > 0.3 ? 0.8 : 1) * weatherGrip + band;
  if (car.boost > 0) { target += 90; car.boost -= dt; }
  car.speed += Math.max(-190 * dt, Math.min(120 * dt, (target - car.speed) * 1.6 * dt));
  car.s += car.speed * dt;
  const pos = pointAt(car.path, car.s);
  car.x = pos.x + -pos.dy * car.lateral * 0.55;
  car.y = pos.y + pos.dx * car.lateral * 0.55;
  car.angle = Math.atan2(pos.dy, pos.dx) + turn * 0.4;
  car.progress = (car.timing.lap - 1) + aiMainFraction(car);
  return car;
}

/** Main-loop fraction for an AI car, whichever route it is on. */
export function aiMainFraction(car) {
  if (car.path.samples[0].mainS === undefined) return (car.s % car.path.length) / car.path.length;
  const n = car.path.samples.length;
  const idx = Math.min(n - 1, Math.max(0, Math.round((car.s / car.path.length) * (n - 1))));
  return car.path.samples[idx].mainS / car.path.length;
}
