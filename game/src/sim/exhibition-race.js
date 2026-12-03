// exhibition-race.js — the canonical simulated race: the full field,
// the autopilot in the player car, every system live (rising lava,
// the lap-4 eruption, pit personalities). Deterministic — same seed,
// same race, byte for byte — so the results screenshot and the
// dossier's sim summary are two views of this one race, never two
// stories. Runs the real stepRace; nothing here is staged.

import { createRace, stepRace } from '../race/grand-prix.js';
import { createAutopilot, autopilotInput } from './autopilot.js';

const DT = 1 / 60;
const MAX_STEPS = 60 * 60 * 15; // 15 sim-minutes of guard rail

export function runExhibitionRace(seed = 7) {
  const race = createRace(seed);
  const ap = createAutopilot(3);
  const input = { up: false, down: false, left: false, right: false, handbrake: false, confirm: false };
  let steps = 0;
  while (steps < MAX_STEPS) {
    if (race.cars.every((c) => c.finished)) break;
    // race.over only means the player is home; keep the clock running
    // until the whole field is in, so every finish time is real.
    if (race.over) race.over = false;
    autopilotInput(race, ap, input);
    stepRace(race, input, DT, null);
    steps += 1;
  }
  const byName = Object.fromEntries(race.cars.map((c) => [c.name, c]));
  const finishOrder = [...race.cars]
    .sort((a, b) => (a.finishTime ?? 1e12) - (b.finishTime ?? 1e12))
    .map((c) => c.name);
  return {
    race,
    steps,
    duration: race.time,
    finishOrder,
    finishTimes: Object.fromEntries(race.cars.map((c) => [c.name, c.finishTime])),
    stops: Object.fromEntries(race.cars.map((c) => [c.name, c.stops])),
    stopLaps: Object.fromEntries(race.cars.map((c) => [c.name, c.lastStopLap])),
    bestLaps: Object.fromEntries(race.cars.map((c) => [c.name, c.timing.bestLap])),
    finalWear: Object.fromEntries(race.cars.map((c) => [c.name, Math.round(c.tyres.wear)])),
    eruption: {
      firedLap: race.eruption.firedLap,
      hits: race.eruption.hits.map((h) => ({ ...h })),
    },
    byName,
  };
}
