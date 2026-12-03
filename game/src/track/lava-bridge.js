// lava-bridge.js — the shortcut: a steel deck straight over the lava river
// that replaces the Ember Hairpin section of the main loop. Shorter, faster,
// and brutal on tyres. Its samples carry `mainS`, the equivalent distance
// along the main loop, so progress stays comparable across both routes.

import { mainPath, buildPath, openCurve, nearestSampleIndex, METRES_PER_UNIT } from './circuit-shape.js';

// Dead straight on purpose: the chord against the serpent's weave.
const BRIDGE_POINTS = [[1058, 214], [973, 400], [889, 585]];

const bridgeRaw = buildPath(openCurve(BRIDGE_POINTS, 22), false);

export const JUNCTION_A = nearestSampleIndex(mainPath, BRIDGE_POINTS[0][0], BRIDGE_POINTS[0][1]);
export const JUNCTION_B = nearestSampleIndex(mainPath, BRIDGE_POINTS[BRIDGE_POINTS.length - 1][0], BRIDGE_POINTS[BRIDGE_POINTS.length - 1][1]);

const distA = mainPath.samples[JUNCTION_A].s;
const distB = mainPath.samples[JUNCTION_B].s;
export const MAIN_SECTION_LENGTH = distB - distA;
export const BRIDGE_LENGTH = bridgeRaw.length;
export const BRIDGE_DECK = BRIDGE_POINTS;

function buildShortcutPath() {
  const samples = [];
  for (let i = 0; i <= JUNCTION_A; i += 1) samples.push({ ...mainPath.samples[i], mainS: mainPath.samples[i].s });
  for (let i = 1; i < bridgeRaw.samples.length - 1; i += 1) {
    const p = bridgeRaw.samples[i];
    samples.push({ x: p.x, y: p.y, dx: p.dx, dy: p.dy, s: distA + p.s, mainS: distA + (p.s / BRIDGE_LENGTH) * MAIN_SECTION_LENGTH });
  }
  for (let i = JUNCTION_B; i < mainPath.samples.length; i += 1) samples.push({ ...mainPath.samples[i], mainS: mainPath.samples[i].s });
  let acc = 0;
  for (let i = 0; i < samples.length; i += 1) {
    if (i > 0) acc += Math.hypot(samples[i].x - samples[i - 1].x, samples[i].y - samples[i - 1].y);
    samples[i].s = acc;
  }
  const total = acc + Math.hypot(samples[0].x - samples[samples.length - 1].x, samples[0].y - samples[samples.length - 1].y);
  return { samples, length: total, closed: true };
}

export const shortcutPath = buildShortcutPath();

/** Metres the bridge saves over the hairpin section it replaces. */
export const BRIDGE_SAVES_METRES = Math.round((MAIN_SECTION_LENGTH - BRIDGE_LENGTH) * METRES_PER_UNIT);

/** Seconds the bridge saves at racing speed — the number the banners quote. */
export function bridgeSavingSeconds(atSpeed) {
  const mainTime = MAIN_SECTION_LENGTH / atSpeed;
  const bridgeTime = BRIDGE_LENGTH / (atSpeed * 1.06);
  return mainTime - bridgeTime;
}

/** True when a main-loop fraction lies inside the bridge's junction window. */
export function inBridgeWindow(mainS) {
  return mainS > distA - 4 && mainS < distB + 4;
}
export const BRIDGE_WINDOW = { from: distA, to: distB };
