// position-tower.js — the live order: turns every car's progress into a
// ranking and the gaps between neighbours, in seconds at current pace.
// Progress is measured in main-loop laps, so a car on the bridge and a car
// in the hairpin compare fairly.

import { mainPath } from '../track/circuit-shape.js';

/** A car's race progress in main-loop laps (lap 1 starts at 0). */
export function carProgress(car) {
  return car.progress;
}

export function standings(cars) {
  return [...cars].sort((a, b) => carProgress(b) - carProgress(a));
}

export function positionOf(cars, car) {
  return standings(cars).indexOf(car) + 1;
}

/** Seconds between two cars at the chaser's current speed. */
export function gapSeconds(ahead, behind) {
  const distUnits = (carProgress(ahead) - carProgress(behind)) * mainPath.length;
  const pace = Math.max(90, Math.abs(behind.speed));
  return distUnits / pace;
}

/** Tower rows for the HUD: position, name, gap to the car ahead. */
export function towerRows(cars) {
  const order = standings(cars);
  return order.map((car, i) => ({
    pos: i + 1,
    car,
    gap: i === 0 ? null : gapSeconds(order[i - 1], car),
  }));
}
