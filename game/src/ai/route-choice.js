// route-choice.js — who gambles on the lava bridge, and when a car may swap
// routes: only at the two junctions, where the bridge path and the main loop
// share the same tarmac point.

import { mainPath, nearestOnPath } from '../track/circuit-shape.js';
import { shortcutPath, JUNCTION_A, JUNCTION_B } from '../track/lava-bridge.js';

// Per-driver temperament: bridge gamblers take it on odd laps.
export const TAKES_BRIDGE = [false, true, false, true, true, false, true, false];

export function wantsBridge(car) {
  return TAKES_BRIDGE[car.driverIndex] && car.timing.lap % 2 === 1;
}

/** Swap a car's path at a junction if it wants the other route. Returns true on a swap. */
export function maybeSwapRoute(car) {
  const want = wantsBridge(car) ? shortcutPath : mainPath;
  if (car.path === want) return false;
  const idx = nearestOnPath(car.path, car.x, car.y).index;
  if (car.path === mainPath && Math.abs(idx - JUNCTION_A) > 6 && Math.abs(idx - JUNCTION_B) > 6) return false;
  const target = nearestOnPath(want, car.x, car.y);
  car.path = want;
  car.s = target.sample.s;
  return true;
}
