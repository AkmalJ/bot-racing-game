// main.js — boots Ember GP: wires input, audio and the race together, runs
// the fixed-step loop, and serves the staged screenshots (?shot=1..4) and
// the automated playtest hook (?test=1) from the same real game state.

import { stageShot, resultsRows } from './shots.js';
import { createRace, stepRace } from './race/grand-prix.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createSmoke, stepSmoke } from './feel/drift-smoke.js';
import { createShake, stepShake } from './feel/screen-shake.js';
import {
  drawTitleScreen, drawRaceScreen, drawResultsScreen,
  SCREEN_TITLE, SCREEN_RACE, SCREEN_RESULTS,
} from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shotNumber = Number(params.get('shot') || 0);
const testMode = params.get('test') === '1';

const input = createInput();
const audio = createAudio();
const smoke = createSmoke();
const shake = createShake();
let race = createRace(7);
let screen = SCREEN_TITLE;
let staged = null;
let seenEvents = 0;

if (shotNumber >= 1 && shotNumber <= 4) {
  staged = stageShot(shotNumber, race, smoke);
  screen = staged.screen === 'title' ? SCREEN_TITLE : staged.screen === 'results' ? SCREEN_RESULTS : SCREEN_RACE;
}

function announce() {
  const p = race.player;
  status.textContent = `Ember GP: lap ${Math.min(p.timing.lap, 5)} of 5, speed ${Math.round(Math.abs(p.speed) * 0.62)} km/h`;
}

let last = performance.now();
let acc = 0;
const STEP = 1 / 120;

function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const frozen = shotNumber >= 1;
  if (!frozen) {
    if (screen === SCREEN_TITLE && input.confirm) { screen = SCREEN_RACE; audio.unlock(); }
    else if (screen === SCREEN_RESULTS && input.confirm) { race = createRace(7); screen = SCREEN_RACE; seenEvents = 0; }
    if (screen === SCREEN_RACE) {
      acc += dt;
      while (acc > STEP) {
        stepRace(race, input, STEP, { smoke, shake });
        acc -= STEP;
      }
      stepSmoke(smoke, dt);
      stepShake(shake, dt);
      audio.engine(Math.abs(race.player.speed) / 348);
      while (seenEvents < race.events.length) {
        const ev = race.events[seenEvents];
        seenEvents += 1;
        if (ev.car === race.player) {
          if (ev.type === 'lap') audio.lap();
          else audio.gate();
        }
      }
      if (race.over) { screen = SCREEN_RESULTS; audio.finish(); }
    }
  }
  ctx.save();
  if (!frozen && screen === SCREEN_RACE) ctx.translate(shake.x, shake.y);
  const t = frozen ? 1.2 : now / 1000;
  if (screen === SCREEN_TITLE) drawTitleScreen(ctx, race, t);
  else if (screen === SCREEN_RESULTS) drawResultsScreen(ctx, race, resultsRows(race), staged && staged.cup, staged && staged.story);
  else {
    drawRaceScreen(ctx, race, t, smoke, staged);
    if (frozen) window.__shotReady = true;
  }
  ctx.restore();
  if (screen === SCREEN_TITLE && shotNumber === 1) window.__shotReady = true;
  if (screen === SCREEN_RESULTS && shotNumber === 4) window.__shotReady = true;
  announce();
}
requestAnimationFrame(frame);

// Automated playtest hook: drive the real game and read its state back.
if (testMode) {
  screen = SCREEN_RACE;
  window.__race = {
    state() {
      const p = race.player;
      return {
        speed: p.speed, lap: p.timing.lap, progress: p.progress,
        x: p.x, y: p.y, time: race.time, over: race.over,
        lavaLevel: race.lava.level, eruptionPhase: race.eruption.phase,
        eruptionHits: race.eruption.hits.length,
        stops: Object.fromEntries(race.cars.map((c) => [c.name, c.stops])),
        wear: Object.fromEntries(race.cars.map((c) => [c.name, Math.round(c.tyres.wear)])),
        aiProgress: race.cars.filter((c) => c.ai).map((c) => Math.round(c.progress * 1000) / 1000),
      };
    },
    setInput(patch) { Object.assign(input, patch); },
    step(n) { for (let i = 0; i < n; i += 1) stepRace(race, input, 1 / 120, { smoke, shake }); },
    warpNearFinish() {
      const p = race.player;
      p.progress = Math.floor(p.progress) + 0.985;
      p.lastFrac = 0.985;
      p.x = 300; p.y = 590;
    },
  };
}
