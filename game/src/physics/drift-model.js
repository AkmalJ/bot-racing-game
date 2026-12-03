// drift-model.js — the player's car physics: throttle, brake, steering that
// bites harder with speed, and a handbrake drift that trades speed for angle
// and paints smoke. Pure motion — where the car sits on the track is the
// caller's problem.

import { gripFactor } from './tyre-wear.js';

export const MAX_SPEED = 348;
export const KMH_PER_UNIT = 0.62;

export function stepPlayerMotion(car, input, dt, weatherGrip = 1) {
  const grip = gripFactor(car.tyres) * weatherGrip;
  if (input.up) car.speed += 265 * dt;
  if (input.down) car.speed -= (car.speed > 12 ? 330 : 150) * dt;
  if (!input.up && !input.down) car.speed -= car.speed * 0.55 * dt;
  car.speed -= car.speed * Math.abs(car.speed) * 0.000006 * dt * 60;
  if (car.boost > 0) { car.speed += 150 * dt; car.boost -= dt; }
  const cap = (car.offTrack ? 118 : MAX_SPEED + (car.boost > 0 ? 60 : 0)) * (0.9 + 0.1 * grip);
  car.speed = Math.max(-78, Math.min(cap, car.speed));
  const steer = (input.left ? -1 : 0) + (input.right ? 1 : 0);
  const speedFactor = Math.min(1, Math.abs(car.speed) / 120);
  car.drifting = steer !== 0 && Math.abs(car.speed) > 200 && !!input.handbrake;
  const turnRate = steer * (1.85 * speedFactor + 0.25) * (car.speed < 0 ? -1 : 1) * (car.drifting ? 1.35 : grip);
  car.angle += turnRate * dt;
  car.x += Math.cos(car.angle) * car.speed * dt;
  car.y += Math.sin(car.angle) * car.speed * dt;
  if (car.drifting) car.speed *= (1 - 0.25 * dt);
  return car;
}

export function kmh(car) {
  return Math.round(Math.abs(car.speed) * KMH_PER_UNIT);
}
