// pit-strategy.js — the answer to the rising lava: the pit lane on the
// harbour straight. A stop costs the slow lane transit plus 6.5 s
// standing in the box, and pays back fresh tyres on the COOL compound —
// deck burn ×0.55 for the rest of the race, which is what makes the
// bridge viable on laps 4 and 5. The lane is a real third path through
// the lap (built like the bridge path, samples carrying mainS), the AI
// stop to fixed personalities, and the player stops by holding ↓ in
// the lane at their box. ai/pit-strategy.js is the older namesake —
// that one only nurses worn tyres; this one runs the actual stops.

import {
  mainPath, pointAt, buildPath, openCurve, nearestSampleIndex,
} from '../track/circuit-shape.js';
import { PIT_BOXES } from '../look/pit-buildings.js';

export const PIT_ENTRY_FRAC = 0.775;
export const PIT_EXIT_FRAC = 0.915;
export const LANE_LATERAL = 38; // world units north of the centreline
export const PIT_SPEED = 95; // lane speed limit, world units/s
export const PIT_STOP_SECONDS = 6.5;
export const PLAYER_BOX = 2; // the gold-roofed box is the player's

/** Stop laps per driver index (0 = the player, who decides live). */
export const PIT_PLANS = {
  1: [3], // VESK — the favourite banks a lap-3 stop
  2: [2], // ORIN — stops early, runs long on cool tyres
  3: [], // TALO — gambles on no stop at all
  4: [3], // MIRA — mirrors VESK
  5: [4], // JUNIPER — late stop, fresh tyres for one lap
  6: [4], // SOLA — late stop
  7: [], // BRAM — no stop, no pace to protect
};

function laneLateral(frac) {
  if (frac < PIT_ENTRY_FRAC || frac > PIT_EXIT_FRAC) return 0;
  const inBlend = Math.min(1, (frac - PIT_ENTRY_FRAC) / 0.025);
  const outBlend = Math.min(1, (PIT_EXIT_FRAC - frac) / 0.03);
  return LANE_LATERAL * Math.min(inBlend, outBlend);
}

function buildPitPath() {
  const entryIdx = nearestSampleIndex(mainPath, ...(() => { const p = pointAt(mainPath, PIT_ENTRY_FRAC * mainPath.length); return [p.x, p.y]; })());
  const exitIdx = nearestSampleIndex(mainPath, ...(() => { const p = pointAt(mainPath, PIT_EXIT_FRAC * mainPath.length); return [p.x, p.y]; })());
  const entryS = mainPath.samples[entryIdx].s;
  const exitS = mainPath.samples[exitIdx].s;
  const verts = [];
  for (let f = PIT_ENTRY_FRAC; f <= PIT_EXIT_FRAC + 1e-6; f += 0.008) {
    const p = pointAt(mainPath, f * mainPath.length);
    const lat = laneLateral(f);
    verts.push([p.x + -p.dy * lat, p.y + p.dx * lat]);
  }
  const laneRaw = buildPath(openCurve(verts, 6), false);
  const samples = [];
  for (let i = 0; i <= entryIdx; i += 1) samples.push({ ...mainPath.samples[i], mainS: mainPath.samples[i].s });
  for (let i = 1; i < laneRaw.samples.length - 1; i += 1) {
    const p = laneRaw.samples[i];
    samples.push({
      x: p.x, y: p.y, dx: p.dx, dy: p.dy,
      s: entryS + p.s,
      mainS: entryS + (p.s / laneRaw.length) * (exitS - entryS),
    });
  }
  for (let i = exitIdx; i < mainPath.samples.length; i += 1) samples.push({ ...mainPath.samples[i], mainS: mainPath.samples[i].s });
  let acc = 0;
  for (let i = 0; i < samples.length; i += 1) {
    if (i > 0) acc += Math.hypot(samples[i].x - samples[i - 1].x, samples[i].y - samples[i - 1].y);
    samples[i].s = acc;
  }
  const total = acc + Math.hypot(samples[0].x - samples[samples.length - 1].x, samples[0].y - samples[samples.length - 1].y);
  return { samples, length: total, closed: true };
}

export const pitPath = buildPitPath();
export const PIT_ENTRY_S = PIT_ENTRY_FRAC * mainPath.length;
export const PIT_EXIT_S = PIT_EXIT_FRAC * mainPath.length;

/** The mainS at which each box sits on the lane, by box index. */
export const PIT_BOX_MAIN_S = PIT_BOXES.map((box) => {
  const cx = box.x + box.w / 2;
  let best = null;
  let bestD = Infinity;
  for (const s of pitPath.samples) {
    if (s.mainS < PIT_ENTRY_S || s.mainS > PIT_EXIT_S) continue;
    const d = Math.abs(s.x - cx);
    if (d < bestD) { bestD = d; best = s; }
  }
  return best ? best.mainS : PIT_ENTRY_S;
});

/** The box a car stops in: the player owns the gold box, AI share by index. */
export function boxIndexFor(car) {
  return car.ai ? car.driverIndex % PIT_BOXES.length : PLAYER_BOX;
}

/** Arc distance along `path` whose sample carries main-loop distance `mainS`. */
export function sForMainS(path, mainS) {
  const samples = path.samples;
  let lo = 0;
  let hi = samples.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].mainS < mainS) lo = mid + 1; else hi = mid;
  }
  return samples[Math.max(0, lo - 1)].s;
}

/** A car's current main-loop distance, whichever path it is on. */
export function mainSOf(car) {
  const frac = car.progress - Math.floor(car.progress);
  return frac * mainPath.length;
}

export function createPitState() {
  return { mode: 'none', timer: 0, planUsed: 0, hold: 0 };
}

/** True when this car's personality says stop on the lap it is racing. */
export function wantsStop(car) {
  const plan = PIT_PLANS[car.driverIndex];
  return !!plan && plan[car.pit.planUsed] === car.timing.lap;
}

/** Put an AI car into the lane: swap its path, keep its race distance. */
export function enterPit(car) {
  const ms = mainSOf(car);
  car.path = pitPath;
  car.s = sForMainS(pitPath, ms);
  car.pit.mode = 'in';
  // The pit stopwatch starts at the lane entry line.
  car.pitClock = 0;
  car.pitServed = false;
}

/** The stop itself: fresh tyres, COOL compound, one more on the count. */
export function completeStop(car) {
  car.tyres.wear = 100;
  car.tyres.cool = true;
  car.stops += 1;
  car.lastStopLap = car.timing.lap;
  car.pit.planUsed += 1;
  car.pit.mode = 'out';
  car.pitServed = true;
}

/**
 * Advance a pitting AI car one tick. The caller drives it with stepAI
 * between these checks; this function owns the mode transitions and
 * the stationary stop. Returns the mode after the tick.
 */
export function pitTransition(car) {
  const ms = mainSOf(car);
  if (car.pit.mode === 'in' && ms >= PIT_BOX_MAIN_S[boxIndexFor(car)] - 3) {
    car.pit.mode = 'stop';
    car.pit.timer = PIT_STOP_SECONDS;
    car.speed = 0;
  } else if (car.pit.mode === 'out' && ms >= PIT_EXIT_S - 2) {
    car.path = mainPath;
    car.s = ms;
    car.pit.mode = 'none';
  }
  return car.pit.mode;
}

/** Tick the stationary stop; true while the car must stay parked. */
export function pitStopTick(car, dt) {
  if (car.pit.mode !== 'stop') return false;
  car.pit.timer -= dt;
  car.speed = 0;
  if (car.pit.timer <= 0) completeStop(car);
  return car.pit.mode === 'stop';
}

/** Is a world point in the pit lane band? (Player stop detection.) */
export function inPitLane(frac, lateral) {
  return frac >= PIT_ENTRY_FRAC - 0.005 && frac <= PIT_EXIT_FRAC + 0.005
    && lateral > 24 && lateral < 54;
}

/** World x of a box's centre, for the player's stop window. */
export function boxCentreX(boxIndex) {
  const b = PIT_BOXES[boxIndex];
  return b.x + b.w / 2;
}
