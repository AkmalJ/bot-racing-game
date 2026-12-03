// steam-vents.js — the island breathing through its skin: three
// fumaroles on the infield edge of three corners (Cinder Bend, the
// Crater Crest slope, Cinder Switch) that puff on a seeded cycle.
// While a vent puffs, the steam shoves anything beside it sideways —
// the player car is pushed in world space, the AI are pushed off
// their line and lose a little pace — so a vent is a hazard with a
// timetable, not a decoration. The cycle is a pure function of the
// race clock: same seed, same puffs, in the live game, the staged
// screenshots and the exhibition race alike.

import { mainPath, pointAt, VOLCANO } from '../track/circuit-shape.js';
import { mulberry32 } from '../look/rng.js';

export const VENT_RADIUS = 80; // world units the steam can reach
export const VENT_MAX_PUSH = 62; // world units/s at the vent's mouth
export const VENT_COUNT = 3;

/** The corners that breathe: lap fraction + how far infield the vent sits. */
const VENT_SPOTS = [
  { frac: 0.07, inset: 66, name: 'CINDER BEND' },
  { frac: 0.27, inset: 58, name: 'CRATER CREST' },
  { frac: 0.665, inset: 80, name: 'CINDER SWITCH' },
];

/** A vent's world position: off the corner, toward the volcano. */
function ventPosition(spot) {
  const p = pointAt(mainPath, spot.frac * mainPath.length);
  let dx = VOLCANO.x - p.x;
  let dy = VOLCANO.y - p.y;
  const len = Math.hypot(dx, dy) || 1;
  dx /= len; dy /= len;
  return { x: p.x + dx * spot.inset, y: p.y + dy * spot.inset };
}

/**
 * Build the vent field for a race seed. Each vent gets its own
 * period (7–10.5 s), puff length (2.3–3 s) and phase from the seed,
 * so the island's breathing is fixed for the whole meeting.
 */
export function createVents(seed) {
  const rnd = mulberry32((seed || 7) * 977 + 13);
  const list = VENT_SPOTS.map((spot) => ({
    ...spot,
    ...ventPosition(spot),
    period: 7 + rnd() * 3.5,
    dur: 2.3 + rnd() * 0.7,
    phase: rnd() * 7,
  }));
  return { seed: seed || 7, list };
}

/**
 * How hard a vent is puffing at race time t: 0 while it sleeps, a
 * smooth bell while it blows (rises, holds a breath, falls).
 */
export function ventActivity(vent, t) {
  const cyc = ((t + vent.phase) % vent.period + vent.period) % vent.period;
  if (cyc >= vent.dur) return 0;
  const s = Math.sin((cyc / vent.dur) * Math.PI);
  return Math.pow(s, 1.2);
}

/**
 * The steam's push at a world point and race time: a velocity vector
 * (world units/s) directed away from the strongest vent in reach,
 * scaled by its activity and a smooth falloff, plus the strength
 * (0..1) and the vent itself for whoever wants to talk about it.
 */
export function ventPushAt(vents, x, y, t) {
  let bx = 0;
  let by = 0;
  let best = 0;
  let bestVent = null;
  if (!vents) return { x: 0, y: 0, strength: 0, vent: null };
  for (const vent of vents.list) {
    const act = ventActivity(vent, t);
    if (act <= 0) continue;
    const dx = x - vent.x;
    const dy = y - vent.y;
    const d = Math.hypot(dx, dy);
    if (d >= VENT_RADIUS || d < 0.001) continue;
    const fall = 1 - (d / VENT_RADIUS) * (d / VENT_RADIUS);
    const s = act * fall;
    if (s > best) {
      best = s;
      bestVent = vent;
      bx = (dx / d) * VENT_MAX_PUSH * s;
      by = (dy / d) * VENT_MAX_PUSH * s;
    }
  }
  return { x: bx, y: by, strength: best, vent: bestVent };
}

/** The vent nearest a lap fraction (the staged shots tag by corner). */
export function ventNearFrac(vents, frac) {
  if (!vents) return null;
  let best = null;
  let bestD = Infinity;
  for (const vent of vents.list) {
    const d = Math.abs(vent.frac - frac);
    if (d < bestD) { bestD = d; best = vent; }
  }
  return best;
}
