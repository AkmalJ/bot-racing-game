// tyre-wear.js — one wear model for every car. Drifting, running wide onto
// the basalt, and crossing the hot bridge deck all eat the tyres; worn tyres
// cost top speed and cornering grip, which is the bridge's real price.
// The deck's price is not fixed any more: it is the lava table's rate for
// the lap being raced (sim/lava-rise.js), and a car that has stopped for
// the COOL compound burns at 0.55× that rate for the rest of the race.

import { deckHeatRate } from '../sim/lava-rise.js';

export const WEAR_RATES = {
  driftPerSecond: 2.6,
  offTrackPerSecond: 3.4,
  cruisePerSecond: 0.16,
};

/** The COOL compound's deck-burn multiplier, fitted at a pit stop. */
export const COOL_BURN_FACTOR = 0.55;

export function createTyres() {
  return { wear: 100, onBridge: false, cool: false };
}

/**
 * Advance wear for one step; `state` says what the car is doing and
 * which lava level (lap) it is doing it at.
 */
export function wearStep(tyres, dt, state) {
  let rate = WEAR_RATES.cruisePerSecond;
  if (state.drifting) rate += WEAR_RATES.driftPerSecond;
  if (state.offTrack) rate += WEAR_RATES.offTrackPerSecond;
  if (state.onBridge) {
    rate += deckHeatRate(state.lavaLevel || 0) * (tyres.cool ? COOL_BURN_FACTOR : 1);
  }
  tyres.wear = Math.max(18, tyres.wear - rate * dt);
  tyres.onBridge = state.onBridge;
  return tyres.wear;
}

/** Rock damage from the eruption: a flat bite out of the tyre, floored like wear. */
export function damageTyres(tyres, amount) {
  tyres.wear = Math.max(18, tyres.wear - amount);
  return tyres.wear;
}

/** Grip multiplier from remaining tyre life: fresh 1.0, shot tyres 0.86. */
export function gripFactor(tyres) {
  return 0.86 + 0.14 * ((tyres.wear - 18) / 82);
}

/** Display string the HUD and banners quote, e.g. "62%". */
export function tyreLabel(tyres) {
  return `${Math.round(tyres.wear)}%`;
}
