// autopilot.js — a stand-in driver for the player car, used by the
// exhibition race (sim/exhibition-race.js) and the dossier's sim
// summary: it steers the real player physics with the real input
// flags, takes the bridge on odd laps like a gambler, and — on its
// stop lap — dives into the pit lane and holds ↓ at the gold box,
// exactly the inputs a human would give. Its pace is capped to race
// with the field, not to beat the physics.

import { mainPath, pointAt, nearestOnPath } from '../track/circuit-shape.js';
import { shortcutPath } from '../track/lava-bridge.js';
import {
  pitPath, inPitLane, PIT_ENTRY_FRAC,
} from './pit-strategy.js';

export const AUTOPILOT_PACE_CAP = 296;

export function createAutopilot(stopLap = 3) {
  return { stopLap };
}

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/** Fill `input` with this tick's flags for the player car. */
export function autopilotInput(race, ap, input) {
  const car = race.player;
  input.up = input.down = input.left = input.right = input.handbrake = false;
  if (car.finished || car.pit.mode === 'stop') return input;
  const frac = ((car.progress % 1) + 1) % 1;
  const lap = car.timing.lap;
  const wantStop = lap === ap.stopLap && car.stops === 0;
  let path = mainPath;
  if (car.pit.mode !== 'none' || (wantStop && frac >= PIT_ENTRY_FRAC - 0.03)) path = pitPath;
  else if (lap % 2 === 1) path = shortcutPath;
  // Holding ↓ at the box is the stop gesture — brake through the
  // whole lane approach so the car is slow alongside the gold box,
  // then keep holding while it sits in the box window.
  const nearMain = nearestOnPath(mainPath, car.x, car.y);
  if (path === pitPath && inPitLane(frac, nearMain.lateral) && frac < 0.84) {
    input.down = true;
    input.up = false;
  }
  const near = nearestOnPath(path, car.x, car.y);
  const look = 30 + Math.abs(car.speed) * 0.14;
  const tgt = pointAt(path, near.sample.s + look);
  const diff = wrapAngle(Math.atan2(tgt.y - car.y, tgt.x - car.x) - car.angle);
  input.left = diff < -0.05;
  input.right = diff > 0.05;
  const bend = Math.abs(diff);
  input.up = bend < 0.55 && Math.abs(car.speed) < AUTOPILOT_PACE_CAP && !input.down;
  if (bend > 0.7 && car.speed > 200 && !input.down) input.down = true;
  if (bend > 0.8 && car.speed > 215) input.handbrake = true;
  return input;
}
