// lost-time.js — the "why you lost time" card, computed honestly: walk
// the car's own sector splits, compare each with its best split for
// that sector, and name the worst one. No split book, no card — the
// game only ever blames a corner it can point at in the data.

import { SECTOR_CORNERS } from './sector-timing.js';

/**
 * The worst sector loss on a timing book:
 * { sector, loss, corner, lap } or null when there is nothing to blame.
 */
export function worstSectorLoss(timing) {
  let worst = null;
  for (const split of timing.splits) {
    const best = timing.bestSector[split.sector - 1];
    if (best === null || best === undefined) continue;
    const loss = split.time - best;
    if (loss > 0.05 && (!worst || loss > worst.loss)) {
      worst = { sector: split.sector, loss, corner: SECTOR_CORNERS[split.sector - 1], lap: split.lap };
    }
  }
  return worst;
}

/** Card copy for a loss: head names the sector, sub names the corner. */
export function lossCard(timing) {
  const w = worstSectorLoss(timing);
  if (!w) return null;
  return {
    kicker: 'WHY YOU LOST TIME',
    head: `SECTOR ${w.sector} · −${w.loss.toFixed(2)} S`,
    sub: `slowest vs your best · ${w.corner.toLowerCase()}, lap ${w.lap}`,
  };
}
