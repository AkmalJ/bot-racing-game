// sector-timing.js — reading a car's sector book: its last completed
// split, and the headline corner each sector is named for. The tower
// rail and the lost-time card both read from here, so the sector a
// driver is "in" means the same thing on every panel.

export const SECTOR_CORNERS = ['ASHFALL RISE', 'EMBER HAIRPIN', 'CINDER SWITCH'];

/** The most recent completed sector split on this timing book, or null. */
export function lastSplit(timing) {
  if (!timing.splits.length) return null;
  return timing.splits[timing.splits.length - 1];
}

/** Best split recorded for one sector (1..3), or null. */
export function bestSplit(timing, sector) {
  const v = timing.bestSector[sector - 1];
  return v === null || v === undefined ? null : v;
}

/** Short label for a split, e.g. "S2 21.440". */
export function splitLabel(split) {
  if (!split) return 'S— —.---';
  return `S${split.sector} ${split.time.toFixed(3)}`;
}
