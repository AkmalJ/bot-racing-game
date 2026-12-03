// eruption.js — the spike: once per race, when the lava first reaches
// level 3 (the leader starts lap 4), Mt Ember throws a rockfall across
// sector 2. It is telegraphed — shadow circles sit on the tarmac a full
// second before anything lands — then rocks fall for ~14 s. A car under
// a landing rock spins and loses 18% of its tyres. When the fall ends,
// the ash burst drops every car's grip 8% for 10 s. All of it is
// simulated here against the real field; the drawing lives in
// scene/eruption-fx.js and only reads this state.

import { mainPath, pointAt } from '../track/circuit-shape.js';
import { mulberry32 } from '../look/rng.js';
import { damageTyres } from '../physics/tyre-wear.js';
import { createWeather } from '../physics/ash-grip.js';
import { createAsh } from '../scene/ashfall.js';

export const ERUPTION_SECTOR = 2;
export const TELEGRAPH_SECONDS = 1.0;
export const FALL_SECONDS = 14;
export const ASH_SECONDS = 10;
export const ROCK_COUNT = 16;
export const ROCK_HIT_RADIUS = 26;
export const ROCK_TYRE_DAMAGE = 18;
export const SPIN_SECONDS = 1.4;

/**
 * Build the rockfall for one race: seeded target points on sector 2's
 * tarmac, each with its own landing moment inside the fall window.
 */
export function buildRockfall(seed) {
  const rnd = mulberry32(seed * 77 + 3);
  const rocks = [];
  for (let i = 0; i < ROCK_COUNT; i += 1) {
    const frac = 0.36 + rnd() * 0.28; // inside sector 2, over the split
    const lateral = (rnd() * 2 - 1) * 38;
    const p = pointAt(mainPath, frac * mainPath.length);
    rocks.push({
      x: p.x + -p.dy * lateral,
      y: p.y + p.dx * lateral,
      frac,
      landAt: TELEGRAPH_SECONDS + 0.4 + rnd() * (FALL_SECONDS - 1.6),
      landed: false,
      hitCars: [],
    });
  }
  return rocks;
}

export function createEruption(seed) {
  return {
    phase: 'dormant', // dormant → telegraph → falling → ash → done
    t: 0,
    rocks: buildRockfall(seed || 7),
    firedLap: null,
    hits: [],
  };
}

/** Stage an eruption mid-fall (screenshots): some rocks down, some coming. */
export function stageEruption(eruption, fallingElapsed) {
  eruption.phase = 'falling';
  eruption.t = fallingElapsed;
  eruption.firedLap = 4;
  for (const rock of eruption.rocks) {
    rock.landed = rock.landAt - TELEGRAPH_SECONDS < fallingElapsed;
  }
  return eruption;
}

function landRock(race, rock) {
  rock.landed = true;
  for (const car of race.cars) {
    if (car.finished) continue;
    const d = Math.hypot(car.x - rock.x, car.y - rock.y);
    if (d < ROCK_HIT_RADIUS) {
      car.spin = SPIN_SECONDS;
      damageTyres(car.tyres, ROCK_TYRE_DAMAGE);
      rock.hitCars.push(car.name);
      race.eruption.hits.push({ car: car.name, at: race.time, tyresAfter: Math.round(car.tyres.wear) });
      race.events.push({ car, type: 'rockhit', at: race.time });
    }
  }
}

/**
 * Advance the eruption one tick. `level` is the race lava level; the
 * eruption wakes the moment it first reaches 3 and never fires twice.
 */
export function eruptionStep(race, dt, level) {
  const e = race.eruption;
  if (!e || e.phase === 'done') return;
  if (e.phase === 'dormant') {
    if (level >= 3) {
      e.phase = 'telegraph';
      e.t = 0;
      e.firedLap = race.cars.reduce((m, c) => Math.max(m, c.timing.lap), 1);
      race.events.push({ car: null, type: 'eruption', at: race.time });
    }
    return;
  }
  e.t += dt;
  if (e.phase === 'telegraph') {
    if (e.t >= TELEGRAPH_SECONDS) { e.phase = 'falling'; e.t = 0; }
    return;
  }
  if (e.phase === 'falling') {
    for (const rock of e.rocks) {
      if (!rock.landed && e.t >= rock.landAt - TELEGRAPH_SECONDS) landRock(race, rock);
    }
    if (e.t >= FALL_SECONDS - TELEGRAPH_SECONDS) {
      e.phase = 'ash';
      e.t = 0;
      race.weather = createWeather('ashfall');
      race.ashParts = createAsh(race.seed || 7);
    }
    return;
  }
  if (e.phase === 'ash') {
    if (e.t >= ASH_SECONDS) {
      e.phase = 'done';
      race.weather = createWeather('clear');
      race.ashParts = null;
    }
  }
}

/** True while rock shadows should be read as a warning (telegraph + fall). */
export function eruptionLive(e) {
  return !!e && (e.phase === 'telegraph' || e.phase === 'falling');
}

/** The sector the eruption owns, for banners. */
export function eruptionSector() {
  return ERUPTION_SECTOR;
}
