// grand-prix.js — the race itself: builds the eight-car field on the grid,
// steps every car each tick, and wires the systems together — drift physics
// and tyre wear for the player, route choice and overtake lines for the
// rivals, timing and the tower for everyone.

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
    timing: createTiming(), tyres: createTyres(),
    boost: 0, offTrack: false, drifting: false, onBridge: false,
    finished: false, finishTime: null,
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

function stepPlayerCar(race, car, input, dt, fx) {
  car.speed += towAcceleration(car, race.cars) * dt;
  stepPlayerMotion(car, input, dt, race.weather.grip);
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
  wearStep(car.tyres, dt, { drifting: car.drifting, offTrack: car.offTrack, onBridge });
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

export function stepRace(race, input, dt, fx) {
  if (race.over) return;
  race.time += dt;
  for (const car of race.cars) {
    if (car.finished) { car.speed = Math.max(0, car.speed - 60 * dt); continue; }
    if (car.ai) {
      maybeSwapRoute(car);
      stepAI(car, race.player.progress, dt, race.weather.grip);
      const frac = car.progress - Math.floor(car.progress);
      if (padAt(frac) >= 0) car.boost = Math.max(car.boost, BOOST_SECONDS);
      wearStep(car.tyres, dt, { drifting: false, offTrack: false, onBridge: car.path === shortcutPath && frac > BRIDGE_WINDOW.from / mainPath.length && frac < BRIDGE_WINDOW.to / mainPath.length });
      handleTiming(race, car, timingStep(car.timing, car.progress, race.time));
    } else {
      stepPlayerCar(race, car, input, dt, fx);
    }
  }
}
