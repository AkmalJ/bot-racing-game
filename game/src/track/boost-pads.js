// boost-pads.js — six chevron pads laid on the racing line. Crossing one at
// speed grants a short boost; the pads are placed just after slow corners,
// so the reward goes to whoever braked earliest and got back on the power.

import { mainPath, pointAt } from './circuit-shape.js';

export const BOOST_FRACTIONS = [0.10, 0.22, 0.38, 0.55, 0.71, 0.88];
export const BOOST_SECONDS = 0.9;
export const BOOST_EXTRA_SPEED = 62;

export const boostPads = BOOST_FRACTIONS.map((frac) => {
  const p = pointAt(mainPath, frac * mainPath.length);
  return { frac, x: p.x, y: p.y, angle: Math.atan2(p.dy, p.dx) };
});

/** Index of the pad a lap fraction is crossing right now, or -1. */
export function padAt(frac) {
  for (let i = 0; i < BOOST_FRACTIONS.length; i += 1) {
    if (Math.abs(frac - BOOST_FRACTIONS[i]) < 0.004) return i;
  }
  return -1;
}
