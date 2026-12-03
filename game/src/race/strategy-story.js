// strategy-story.js — the results screen's story line, computed from
// the finished race and nothing else: who won, whether they stopped,
// the lap they stopped on, and what the deck was charging by then.
// If the winner gambled on no stop, it says that instead — the line
// is only ever written from the classification it sits under.

import { deckHeatRate, lavaLevelForLap } from '../sim/lava-rise.js';
import { tyreLabel } from '../physics/tyre-wear.js';

/**
 * Build the story from results rows (position order, cars carrying
 * stops / lastStopLap / tyres). Returns { head, sub } or null when
 * there is no finished winner to tell a story about.
 */
export function strategyStory(rows) {
  if (!rows || !rows.length || !rows[0].car.finishTime) return null;
  const winner = rows[0].car;
  const runnerUp = rows.length > 1 ? rows[1].car : null;
  const finalRate = deckHeatRate(lavaLevelForLap(5)).toFixed(1);
  if (winner.stops > 0) {
    const stopLap = winner.lastStopLap || 1;
    const rateAfter = deckHeatRate(lavaLevelForLap(Math.min(5, stopLap + 1))).toFixed(1);
    const contrast = runnerUp
      ? (runnerUp.stops > 0
        ? `${runnerUp.name} stopped lap ${runnerUp.lastStopLap} too — and still came home ${tyreLabel(runnerUp.tyres)}`
        : `${runnerUp.name} never stopped and faded to ${tyreLabel(runnerUp.tyres)}`)
      : '';
    return {
      head: `${winner.name}'S LAP-${stopLap} STOP WON THIS`,
      sub: `fresh COOL tyres while the deck burned at ${rateAfter}%/s · ${contrast}`,
    };
  }
  const stoppers = rows.filter((r) => r.car.stops > 0).map((r) => r.car.name);
  return {
    head: `${winner.name} NEVER STOPPED — AND GOT AWAY WITH IT`,
    sub: `nursed ${tyreLabel(winner.tyres)} home while the deck hit ${finalRate}%/s on lap 5 · stopped and still lost: ${stoppers.length ? stoppers.join(' · ') : 'nobody'}`,
  };
}
