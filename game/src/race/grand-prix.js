// grand-prix.js — the race itself: builds the eight-car field on the grid,
// steps every car each tick, and wires the systems together — drift physics
// and tyre wear for the player, route choice and overtake lines for the
// rivals, timing and the tower for everyone. Over all of it sits the
// volcano: the lava climbs a level every lap (deck heat up, the Serpent
// flooding from lap 4), it erupts once on lap 4, and the pit lane on the
// harbour straight is how a driver answers — sim/lava-rise.js,
// sim/eruption.js and sim/pit-strategy.js own those systems; this file
// only connects them to the cars.

import { mainPath, pointAt, nearestOnPath, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { shortcutPath, BRIDGE_WINDOW } from '../track/lava-bridge.js';
import { padAt, BOOST_SECONDS } from '../track/boost-pads.js';
import { createTiming, timingStep, TOTAL_LAPS } from './lap-timing.js';
import { stepPlayerMotion } from '../physics/drift-model.js';
import { createTyres, wearStep } from '../physics/tyre-wear.js';
import { maybeSwapRoute } from '../ai/route-choice.js';
import { stepAI } from '../ai/overtake-lines.js';
import { towAcceleration } from '../feel/slipstream.js';
import { puff } from '../feel/drift-smoke.js';
import { spawnSparks } from '../feel/heat-shimmer.js';
import { kick } from '../feel/screen-shake.js';
import { createWeather } from '../physics/ash-grip.js';
import { createLava, lavaStep, lavaLevelForLap, inFlood, FLOOD_PACE_FACTOR } from '../sim/lava-rise.js';
import { createEruption, eruptionStep } from '../sim/eruption.js';
import {
  createPitState, wantsStop, enterPit, pitTransition, pitStopTick, completeStop,
  inPitLane, boxCentreX, PLAYER_BOX, PIT_ENTRY_FRAC, PIT_SPEED, PIT_STOP_SECONDS,
} from '../sim/pit-strategy.js';
import { createVents, ventPushAt } from '../sim/steam-vents.js';

export const DRIVERS = [
  { name: 'YOU', color: '#ffd23f', dark: '#8a6414', ai: false },
  { name: 'VESK', color: '#ef476f', dark: '#7e1f3a', ai: true },
  { name: 'ORIN', color: '#06d6a0', dark: '#0a5c46', ai: true },
  { name: 'TALO', color: '#4cc9f0', dark: '#1d5d78', ai: true },
  { name: 'MIRA', color: '#f77f00', dark: '#7c3f00', ai: true },
  { name: 'JUNIPER', color: '#9b5de5', dark: '#4c2a78', ai: true },
  { name: 'SOLA', color: '#e8e8e8', dark: '#6d6d6d', ai: true },
  { name: 'BRAM', color: '#2ec4b6', dark: '#14554f', ai: true },
];
export { TOTAL_LAPS };

function makeCar(driverIndex, gridSlot) {
  const driver = DRIVERS[driverIndex];
  const row = Math.floor(gridSlot / 2);
  const side = gridSlot % 2 === 0 ? -1 : 1;
  const back = 26 + row * 30;
  const start = pointAt(mainPath, mainPath.length - back);
  return {
    driverIndex, name: driver.name, color: driver.color, dark: driver.dark, ai: driver.ai,
    x: start.x + -start.dy * side * 17, y: start.y + start.dx * side * 17,
    angle: Math.atan2(start.dy, start.dx), speed: 0,
    path: mainPath, s: mainPath.length - back, lateral: side * 15,
    progress: -back / mainPath.length, lastFrac: 1 - back / mainPath.length,
    aiFrac: 1 - back / mainPath.length,
    timing: createTiming(), tyres: createTyres(),
    boost: 0, offTrack: false, drifting: false, onBridge: false,
    finished: false, finishTime: null,
    stops: 0, lastStopLap: null, spin: 0, pit: createPitState(),
    pitSeconds: null, pitClock: 0, pitServed: false, pitInSystem: false,
    skill: 0.94 + ((driverIndex * 37) % 10) / 90,
    lastMistake: null,
  };
}

export function createRace(seed) {
  const cars = DRIVERS.map((_, i) => makeCar(i, i));
  return {
    cars, player: cars[0], time: 0, over: false,
    message: '', messageUntil: 0, seed: seed || 7,
    weather: createWeather('clear'), ashParts: null,
    lava: createLava(), eruption: createEruption(seed || 7),
    vents: createVents(seed || 7),
    events: [],
  };
}

function flash(race, text) {
  race.message = text;
  race.messageUntil = race.time + 2.2;
}

function handleTiming(race, car, event) {
  if (!event) return;
  race.events.push({ car, ...event, at: race.time });
  if (car === race.player && event.type === 'lap') {
    if (car.timing.lap === TOTAL_LAPS) flash(race, 'FINAL LAP!');
    else if (car.timing.lap <= TOTAL_LAPS) flash(race, `LAP ${car.timing.lap} / ${TOTAL_LAPS}`);
  }
  if (car.timing.lap > TOTAL_LAPS && !car.finished) {
    car.finished = true;
    car.finishTime = race.time;
    if (car === race.player) race.over = true;
  }
}

/**
 * The pit stopwatch: while a car is inside the pit system (in the
 * lane, or standing at its box) the clock runs; when it leaves with
 * a stop served, the total becomes its recorded pit time — the
 * number the classification's PIT TIME column prints.
 */
function pitClockTick(car, dt, inSystem) {
  if (inSystem) {
    if (!car.pitInSystem) { car.pitClock = 0; car.pitServed = false; car.pitInSystem = true; }
    car.pitClock += dt;
  } else if (car.pitInSystem) {
    if (car.pitServed) car.pitSeconds = car.pitClock;
    car.pitInSystem = false;
    car.pitClock = 0;
  }
}

function stepPlayerCar(race, car, input, dt, fx) {
  const level = lavaLevelForLap(car.timing.lap);
  // Parked at the box: the stopwatch runs, nothing else does.
  if (car.pit.mode === 'stop') {
    pitClockTick(car, dt, true);
    car.speed = 0;
    car.pit.timer -= dt;
    if (car.pit.timer <= 0) {
      completeStop(car);
      car.pit.mode = 'none';
      flash(race, 'COOL TYRES FITTED — DECK BURN ×0.55');
    }
    handleTiming(race, car, timingStep(car.timing, car.progress, race.time));
    return;
  }
  if (car.spin > 0) {
    car.spin -= dt;
    car.speed *= (1 - 1.6 * dt);
    if (fx) puff(fx.smoke, car.x, car.y, 'smoke', 2);
  }
  car.speed += towAcceleration(car, race.cars) * dt;
  const nearMainPre = nearestOnPath(mainPath, car.x, car.y);
  const fracPre = nearMainPre.sample.s / mainPath.length;
  const floodedPre = inFlood(fracPre, level) && nearMainPre.dist < TRACK_HALF_WIDTH + 6;
  const grip = race.weather.grip * (floodedPre ? 0.75 : 1);
  stepPlayerMotion(car, input, dt, grip);
  const nearMain = nearestOnPath(mainPath, car.x, car.y);
  const nearBridge = nearestOnPath(shortcutPath, car.x, car.y);
  const bridgeMS = nearBridge.sample.mainS;
  const onBridge = nearBridge.dist < nearMain.dist && bridgeMS > BRIDGE_WINDOW.from - 4 && bridgeMS < BRIDGE_WINDOW.to + 4;
  const near = onBridge ? nearBridge : nearMain;
  car.onBridge = onBridge;
  car.offTrack = near.dist > TRACK_HALF_WIDTH - 4;
  const frac = onBridge ? bridgeMS / mainPath.length : nearMain.sample.s / mainPath.length;
  let delta = frac - car.lastFrac;
  if (delta < -0.5) delta += 1;
  if (delta > 0.5) delta -= 1;
  if (Math.abs(delta) < 0.05) {
    car.progress += delta;
    car.lastFrac = frac;
  }
  // The flood is real water over the apex: it drags at the car.
  const flooded = !onBridge && inFlood(frac, level) && nearMain.dist < TRACK_HALF_WIDTH + 6;
  if (flooded) car.speed -= car.speed * 0.45 * dt;
  // A puffing steam vent shoves the car sideways in world space —
  // the steam does not care which line the driver chose.
  const ventPush = ventPushAt(race.vents, car.x, car.y, race.time);
  if (ventPush.strength > 0) {
    car.x += ventPush.x * dt;
    car.y += ventPush.y * dt;
  }
  // The pit lane: slow down, and hold ↓ at your box to stop.
  const lane = !onBridge && inPitLane(frac, nearMain.lateral);
  if (lane) {
    car.speed = Math.min(car.speed, PIT_SPEED + 40);
    const atBox = Math.abs(car.x - boxCentreX(PLAYER_BOX)) < 46;
    if (input.down && atBox) {
      car.pit.hold += dt;
      if (car.pit.hold >= 0.25) {
        car.pit.mode = 'stop';
        car.pit.timer = PIT_STOP_SECONDS;
        car.speed = 0;
        flash(race, 'PIT STOP — FRESH TYRES, COOL COMPOUND');
      }
    } else {
      car.pit.hold = 0;
    }
  }
  pitClockTick(car, dt, lane);
  wearStep(car.tyres, dt, { drifting: car.drifting, offTrack: car.offTrack, onBridge, lavaLevel: level });
  if (padAt(frac) >= 0 && Math.abs(car.speed) > 60) car.boost = Math.max(car.boost, BOOST_SECONDS);
  handleTiming(race, car, timingStep(car.timing, car.progress, race.time));
  if (fx) {
    if (car.drifting) puff(fx.smoke, car.x, car.y, 'smoke', 2);
    if (car.offTrack && Math.abs(car.speed) > 40) { puff(fx.smoke, car.x, car.y, 'dust', 1); kick(fx.shake, 0.4); }
    if (onBridge && Math.abs(car.speed) > 60) {
      kick(fx.shake, 0.15);
      if (Math.random() < 0.35) spawnSparks(fx.smoke, car.x, car.y, 1);
    }
  }
  car.x = Math.max(18, Math.min(1262, car.x));
  car.y = Math.max(18, Math.min(702, car.y));
}

function stepAICar(race, car, dt) {
  const level = lavaLevelForLap(car.timing.lap);
  const frac = car.progress - Math.floor(car.progress);
  if (car.pit.mode !== 'none') car.pitClock += dt;
  if (car.pit.mode === 'stop') {
    pitStopTick(car, dt);
    handleTiming(race, car, timingStep(car.timing, car.progress, race.time));
    return;
  }
  if (car.pit.mode === 'none' && wantsStop(car)
    && frac >= PIT_ENTRY_FRAC && frac < PIT_ENTRY_FRAC + 0.012) {
    // A bridge gambler lands from the deck just before the lane opens:
    // put it back on the loop first, then let it dive in.
    if (car.path === shortcutPath) {
      const t = nearestOnPath(mainPath, car.x, car.y);
      car.path = mainPath;
      car.s = t.sample.s;
    }
    if (car.path === mainPath) enterPit(car);
  }
  if (car.pit.mode !== 'none') {
    stepAI(car, race.player.progress, dt, race.weather.grip, { speedCap: PIT_SPEED });
    pitTransition(car);
    if (car.pit.mode === 'none' && car.pitServed) {
      car.pitSeconds = car.pitClock;
      car.pitServed = false;
    }
  } else {
    maybeSwapRoute(car);
    const flooded = car.path === mainPath && inFlood(frac, level);
    // A puffing vent bends an AI car's line and costs it a little
    // pace: the push projected onto the path's lateral axis.
    const ventPush = ventPushAt(race.vents, car.x, car.y, race.time);
    let ventOpts = {};
    if (ventPush.strength > 0) {
      const pos = pointAt(car.path, car.s);
      const latShift = Math.max(-18, Math.min(18,
        (ventPush.x * -pos.dy + ventPush.y * pos.dx) * 0.32));
      ventOpts = { ventFactor: 1 - 0.16 * ventPush.strength, latShift };
    }
    stepAI(car, race.player.progress, dt, race.weather.grip, { floodFactor: flooded ? FLOOD_PACE_FACTOR : 1, ...ventOpts });
    if (padAt(frac) >= 0) car.boost = Math.max(car.boost, BOOST_SECONDS);
  }
  const onBridge = car.path === shortcutPath
    && frac > BRIDGE_WINDOW.from / mainPath.length && frac < BRIDGE_WINDOW.to / mainPath.length;
  wearStep(car.tyres, dt, { drifting: false, offTrack: false, onBridge, lavaLevel: level });
  handleTiming(race, car, timingStep(car.timing, car.progress, race.time));
}

export function stepRace(race, input, dt, fx) {
  if (race.over) return;
  race.time += dt;
  lavaStep(race.lava, race.cars);
  eruptionStep(race, dt, race.lava.level);
  for (const car of race.cars) {
    if (car.finished) { car.speed = Math.max(0, car.speed - 60 * dt); continue; }
    if (car.ai) stepAICar(race, car, dt);
    else stepPlayerCar(race, car, input, dt, fx);
  }
}
