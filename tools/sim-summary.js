// sim-summary.js — builds the text of game/src/sim-summary.js from a
// fresh run of the canonical exhibition race. Shared by the repo
// tool (tools/run-sim-summary.mjs, which writes the committed copy)
// and main.ts (which regenerates the dossier's copy at packaging
// time), so the two can never drift apart in format.

import { runExhibitionRace } from '../game/src/sim/exhibition-race.js';
import { strategyStory } from '../game/src/race/strategy-story.js';
import {
  DECK_HEAT_TABLE, floodMetres, bridgeSavingAtLevel, lavaLevelForLap,
} from '../game/src/sim/lava-rise.js';
import { ROCK_COUNT } from '../game/src/sim/eruption.js';

const r2 = (x) => Math.round(x * 100) / 100;
const r3 = (x) => (x === null || x === undefined ? null : Math.round(x * 1000) / 1000);

/** Run the exhibition race once and render the summary module. */
export function buildSimSummaryText(seed = 7) {
  const ex = runExhibitionRace(seed);
  const rows = ex.finishOrder.map((name, i) => ({ pos: i + 1, car: ex.byName[name] }));
  const story = strategyStory(rows);
  const lavaTable = DECK_HEAT_TABLE.map((rate, level) => ({
    level,
    lap: level + 1,
    deckHeatPerSecond: rate,
    floodMetres: floodMetres(level),
    bridgeSavingSeconds: r2(bridgeSavingAtLevel(245, level)),
  }));
  const summary = {
    seed,
    lavaTable,
    eruption: {
      firedLap: ex.eruption.firedLap,
      rocks: ROCK_COUNT,
      rockHits: ex.eruption.hits,
    },
    race: {
      durationSeconds: r3(ex.duration),
      finishOrder: ex.finishOrder,
      finishTimes: Object.fromEntries(Object.entries(ex.finishTimes).map(([k, v]) => [k, r3(v)])),
      stops: ex.stops,
      stopLaps: ex.stopLaps,
      finalWear: ex.finalWear,
      winnerDeckRateOnFinalLap: DECK_HEAT_TABLE[lavaLevelForLap(5)],
    },
    strategyStory: story,
  };
  return `// sim-summary.js — GENERATED from a full simulated race
// (sim/exhibition-race.js, seed ${seed}) by tools/run-sim-summary.mjs;
// main.ts regenerates this file into the dossier at packaging time.
// Do not edit by hand — every number below is the sim's own: the lava
// table the tyres pay, the eruption's record, and the exhibition
// race's classification, stops and strategy story.

export const SIM_SUMMARY = ${JSON.stringify(summary, null, 2)};
`;
}
