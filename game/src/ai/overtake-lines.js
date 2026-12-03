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

export function stepAI(car, playerProgress, dt, weatherGrip = 1, opts = {}) {
  const ahead = pointAt(car.path, car.s + 26);
  // A steam vent's push arrives as a lateral offset on the line the
  // car is aiming at — it runs wide until it is past the plume.
  const latNow = (car.lateral + (opts.latShift || 0)) * 0.55;
  const latTarget = latNow;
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
    * (bend > 0.55 ? 0.62 : bend > 0.3 ? 0.8 : 1) * weatherGrip * (opts.floodFactor || 1) * (opts.ventFactor || 1) + band;
  // Spinning out (a rock found this car): pace collapses until it settles.
  if (car.spin > 0) { car.spin -= dt; target *= 0.3; }
  if (opts.speedCap) target = Math.min(target, opts.speedCap);
  if (car.boost > 0 && !opts.speedCap) { target += 90; car.boost -= dt; }
  car.speed += Math.max(-190 * dt, Math.min(120 * dt, (target - car.speed) * 1.6 * dt));
  car.s += car.speed * dt;
  const pos = pointAt(car.path, car.s);
  car.x = pos.x + -pos.dy * latNow;
  car.y = pos.y + pos.dx * latNow;
  car.angle = Math.atan2(pos.dy, pos.dx) + turn * 0.4;
  // Progress accumulates from fraction deltas — never derived from the
  // lap counter, or lap detection would chase its own tail.
  const fracNow = aiMainFraction(car);
  let dFrac = fracNow - (car.aiFrac ?? fracNow);
  if (dFrac < -0.5) dFrac += 1;
  if (dFrac > 0.5) dFrac -= 1;
  if (Math.abs(dFrac) < 0.05) car.progress += dFrac;
  car.aiFrac = fracNow;
  return car;
}

/** Main-loop fraction for an AI car, whichever route it is on. */
export function aiMainFraction(car) {
  if (car.path.samples[0].mainS === undefined) return (car.s % car.path.length) / car.path.length;
  const n = car.path.samples.length;
  const idx = Math.min(n - 1, Math.max(0, Math.round((car.s / car.path.length) * (n - 1))));
  return car.path.samples[idx].mainS / car.path.length;
}
