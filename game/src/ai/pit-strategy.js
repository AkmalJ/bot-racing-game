// pit-strategy.js — a rival's tyre judgement: when its tyres are shot
// it stops attacking and nurses them home, trading a little pace now
// for grip at the end. The player feels it as a rival who fades late
// instead of falling off a cliff.

export const NURSE_BELOW = 45; // wear % where a driver starts conserving
export const NURSE_FACTOR = 0.965;

/** Pace multiplier from tyre state: 1.0 while the tyres live, less after. */
export function conservationFactor(car) {
  return car.tyres.wear < NURSE_BELOW ? NURSE_FACTOR : 1;
}

/** True when the driver is in nurse-them-home mode. */
export function isNursing(car) {
  return car.tyres.wear < NURSE_BELOW;
}
