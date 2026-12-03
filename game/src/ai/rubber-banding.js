// rubber-banding.js — keeps the field honest: a rival far behind the player
// finds a little pace, one far ahead eases off a touch. Capped tight, so a
// runaway leader still runs away — it only stops the race going single-file.

export const BAND_MAX = 14;
export const BAND_PER_LAP_GAP = 26;

/** Speed adjustment (world units/s) for an AI car given its lap gap to the player. */
export function bandAdjustment(gapToPlayerInLaps) {
  return Math.max(-BAND_MAX, Math.min(BAND_MAX, gapToPlayerInLaps * BAND_PER_LAP_GAP));
}
