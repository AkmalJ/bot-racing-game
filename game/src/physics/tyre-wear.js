// tyre-wear.js — one wear model for every car. Drifting, running wide onto
// the basalt, and crossing the hot bridge deck all eat the tyres; worn tyres
// cost top speed and cornering grip, which is the bridge's real price.

export const WEAR_RATES = {
  driftPerSecond: 2.6,
  offTrackPerSecond: 3.4,
  bridgePerSecond: 5.2,
  cruisePerSecond: 0.16,
};

export function createTyres() {
  return { wear: 100, onBridge: false };
}

/** Advance wear for one step; `state` says what the car is doing. */
export function wearStep(tyres, dt, state) {
  let rate = WEAR_RATES.cruisePerSecond;
  if (state.drifting) rate += WEAR_RATES.driftPerSecond;
  if (state.offTrack) rate += WEAR_RATES.offTrackPerSecond;
  if (state.onBridge) rate += WEAR_RATES.bridgePerSecond;
  tyres.wear = Math.max(18, tyres.wear - rate * dt);
  tyres.onBridge = state.onBridge;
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
