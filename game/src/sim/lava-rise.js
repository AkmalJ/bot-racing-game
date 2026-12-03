// lava-rise.js — the pressure under the whole race: Mt Ember is waking
// up, and every lap the lava climbs one level. The level is a pure
// function of the lap (level = lap − 1, capped at 4), and everything
// the HUD quotes is derived from it here — the deck's burn rate off
// this table, the flood that swallows Cinder Switch from lap 4, and
// the live bridge saving once the flood slows the long way round.

import { mainPath, CORNERS, METRES_PER_UNIT } from '../track/circuit-shape.js';
import { bridgeSavingSeconds } from '../track/lava-bridge.js';

export const MAX_LAVA_LEVEL = 4;

/** Deck burn rate (% of tyre life per second) at each lava level. */
export const DECK_HEAT_TABLE = [5.2, 7.0, 9.0, 11.2, 13.6];

/** Pace a car keeps on flooded tarmac: grip −25% reads as ×0.78 pace. */
export const FLOOD_PACE_FACTOR = 0.78;
export const FLOOD_GRIP_LABEL = 'GRIP −25%';

const SWITCH_FRAC = CORNERS.find((c) => c.name === 'CINDER SWITCH').frac;

/** The lava level a lap races at: lap 1 → 0 … lap 5 → 4. */
export function lavaLevelForLap(lap) {
  return Math.min(MAX_LAVA_LEVEL, Math.max(0, Math.floor(lap) - 1));
}

/** The deck burn rate (%/s) at a lava level — the table, nothing else. */
export function deckHeatRate(level) {
  return DECK_HEAT_TABLE[Math.min(MAX_LAVA_LEVEL, Math.max(0, level))];
}

/** The volcano's pressure as a percentage of its worst: the level's
 *  deck heat rate against the lap-5 peak (5.2/13.6 → 38%, …, 100%).
 *  The top bar quotes it beside the lava level so the rising threat
 *  reads as a single number. */
export function lavaPressurePct(level) {
  const peak = DECK_HEAT_TABLE[DECK_HEAT_TABLE.length - 1];
  return Math.round((deckHeatRate(level) / peak) * 100);
}

/**
 * The flood window at a level: null before lap 4, then a lap-fraction
 * range centred on Cinder Switch that widens as the lava climbs.
 */
export function floodWindow(level) {
  if (level < 3) return null;
  const half = 0.016 + (level - 3) * 0.014;
  return { from: SWITCH_FRAC - half, to: SWITCH_FRAC + half, centre: SWITCH_FRAC };
}

/** Metres of flooded tarmac at a level (0 before lap 4). */
export function floodMetres(level) {
  const w = floodWindow(level);
  return w ? Math.round((w.to - w.from) * mainPath.length * METRES_PER_UNIT) : 0;
}

/** True when a lap fraction sits inside the flood at this level. */
export function inFlood(frac, level) {
  const w = floodWindow(level);
  return !!w && frac >= w.from && frac <= w.to;
}

/**
 * The bridge saving at a lava level: the geometric saving, plus the
 * extra the flood costs the long way round once the Switch is under
 * lava. Zero flood → exactly the dry saving.
 */
export function bridgeSavingAtLevel(atSpeed, level) {
  let saving = bridgeSavingSeconds(atSpeed);
  const w = floodWindow(level);
  if (w) {
    const floodUnits = (w.to - w.from) * mainPath.length;
    saving += floodUnits / (atSpeed * FLOOD_PACE_FACTOR) - floodUnits / atSpeed;
  }
  return saving;
}

/** The race's lava state: the level follows the leader's lap. */
export function createLava() {
  return { level: 0 };
}

/** Advance the race lava state from the field's progress. Returns the level. */
export function lavaStep(lava, cars) {
  let leadLap = 1;
  for (const car of cars) leadLap = Math.max(leadLap, car.timing.lap);
  lava.level = lavaLevelForLap(leadLap);
  return lava.level;
}

/** Compact HUD wording, e.g. "LAVA ↑ LAP 4". */
export function lavaLabel(level) {
  return `LAVA ↑ LAP ${level + 1}`;
}
