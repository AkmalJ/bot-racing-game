// checkpoint-gates.js — three timing gates split the lap into three sectors.
// Every car records its sector splits; the tower compares them live, and the
// finish gantry at the start line is the gate that ends the lap.

import { mainPath, pointAt } from './circuit-shape.js';

export const SECTOR_COUNT = 3;
export const GATE_FRACTIONS = [1 / 3, 2 / 3, 1.0];

export const gates = GATE_FRACTIONS.map((frac, i) => {
  const p = pointAt(mainPath, (frac % 1) * mainPath.length);
  return { frac, sector: i + 1, x: p.x, y: p.y, angle: Math.atan2(p.dy, p.dx) };
});

/** Which sector (1..3) a lap fraction is in. */
export function sectorOf(frac) {
  if (frac < GATE_FRACTIONS[0]) return 1;
  if (frac < GATE_FRACTIONS[1]) return 2;
  return 3;
}

/** The gate a car crosses when its fraction passes `frac`, or 0 for none. */
export function gateCrossed(prevFrac, frac) {
  for (let i = 0; i < GATE_FRACTIONS.length; i += 1) {
    const g = GATE_FRACTIONS[i] % 1;
    if (prevFrac < g && frac >= g) return i + 1;
    if (g === 0 && prevFrac > 0.9 && frac < 0.1) return 3;
  }
  return 0;
}
