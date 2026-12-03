// long-shadows.js — the low western sun, as one pass. Until v5 every
// object carried its own small contact shadow, which is why the
// island read as stickers on a map: nothing agreed on a light. Now
// the sun sits low in the west and EVERY raised thing throws one
// long, soft shadow east across whatever lies below it — tarmac,
// basalt, lava, water's edge. This pass runs after the ground and
// the road are drawn and before the props and cars, and it reads its
// caster positions from the modules that own them, so a shadow can
// never drift away from its object.

import { VOLCANO, openCurve, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { BRIDGE_DECK } from '../track/lava-bridge.js';
import { TREES } from '../scene/palms.js';
import { ROCKS } from '../scene/rocks.js';
import { GRANDSTAND } from './crowd.js';
import { PIT_BOXES } from './pit-buildings.js';
import { TRACKSIDE_CASTERS } from './trackside.js';
import { gantryPosts } from '../scene/gantry.js';

/** Shadow direction: east, sagging a little south — the evening sun
 *  sits low over the west shore, slightly north of due west. */
export const SUN_DIR = { x: 0.94, y: 0.34 };
const SUN_ANG = Math.atan2(SUN_DIR.y, SUN_DIR.x);

/** A soft shadow blob stretched along the sun direction: the
 *  gradient ellipse is rotated into the light, so a swept chain of
 *  them reads as one long shadow, not a trail of coins. */
function sunBlob(ctx, x, y, rx, ry, peak) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(SUN_ANG);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
  g.addColorStop(0, `rgba(12,9,8,${peak})`);
  g.addColorStop(1, 'rgba(12,9,8,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/**
 * One long soft shadow: a chain of fading sun-stretched blobs swept
 * from the caster's base along the sun direction. The contact blob
 * at the base is darkest; the tail thins and softens as it travels.
 */
export function castShadow(ctx, x, y, rx, ry, len, peak, steps = 7) {
  for (let i = steps; i >= 1; i -= 1) {
    const f = i / steps;
    sunBlob(
      ctx,
      x + SUN_DIR.x * len * f,
      y + SUN_DIR.y * len * f,
      rx * (1 + 0.38 * f) * 1.45,
      ry * (1 + 0.38 * f),
      peak * Math.pow(1 - f, 1.35),
    );
  }
  sunBlob(ctx, x, y, rx * 1.45, ry, peak);
}

function strokePts(ctx, pts, width, color) {
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

/** The mountain's own shadow: a widening soft wedge thrown east-
 *  south-east across the infield, over the lava river and onto the
 *  serpent's western arm — the biggest single shadow on the island. */
function volcanoWedge(ctx) {
  const { x, y } = VOLCANO;
  const dists = [30, 105, 190, 285, 390, 495, 580];
  for (let i = dists.length - 1; i >= 0; i -= 1) {
    const d = dists[i];
    const rx = 96 + d * 0.17;
    sunBlob(ctx, x + SUN_DIR.x * d, y + SUN_DIR.y * d + 6, rx * 1.3, rx * 0.60, 0.185 * (1 - d / 700) + 0.012);
  }
}

/** The bridge's long shadow: the deck's thrown shadow (bridge-shadow
 *  .js) reaches a few px; at this sun the span drags a soft tail far
 *  east across the lava and the bank below. */
function bridgeTail(ctx) {
  const raw = openCurve(BRIDGE_DECK, 22);
  for (let k = 3; k >= 0; k -= 1) {
    const off = 16 + k * 14;
    const pts = raw.map(([px, py]) => ({ x: px + SUN_DIR.x * off, y: py + SUN_DIR.y * off }));
    strokePts(ctx, pts, TRACK_HALF_WIDTH * 2 + 12 - k * 3, `rgba(16,7,3,${0.075 - k * 0.016})`);
  }
}

/** The whole island's long shadows, in one pass. */
export function drawLongShadows(ctx) {
  volcanoWedge(ctx);
  bridgeTail(ctx);
  for (const t of TREES) castShadow(ctx, t.x, t.y + 7 * t.s, 9 * t.s, 4.6 * t.s, 54 * t.s, 0.30);
  for (const r of ROCKS) castShadow(ctx, r.x, r.y + r.r * 0.4, r.r * 0.95, r.r * 0.46, r.r * 2.1, 0.30);
  castShadow(ctx, GRANDSTAND.x + GRANDSTAND.w / 2, GRANDSTAND.y + GRANDSTAND.h - 4, GRANDSTAND.w * 0.52, 11, 96, 0.25);
  for (const b of PIT_BOXES) castShadow(ctx, b.x + b.w / 2, b.y + b.h - 2, 26, 8, 44, 0.30);
  for (const c of TRACKSIDE_CASTERS) {
    if (c.kind === 'tyres') castShadow(ctx, c.x, c.y + 2, 10, 5, 30, 0.32);
    else if (c.kind === 'marshal') castShadow(ctx, c.x + 3, c.y + 5, 9, 4.5, 30, 0.30);
    else if (c.kind === 'flag') castShadow(ctx, c.x, c.y, 5, 3, 42, 0.26);
  }
  for (const p of gantryPosts()) castShadow(ctx, p.x, p.y, 6, 3.5, 46, 0.32);
}

/** The field's long shadows, drawn as their own pass immediately
 *  before the cars themselves (render.js), so a car's shadow lies on
 *  the deck when it crosses and on the tarmac when it doesn't. The
 *  sprite's own small ellipse stays as the contact core. */
export function drawCarShadows(ctx, cars) {
  for (const car of cars) castShadow(ctx, car.x, car.y + 3, 19, 9.5, 46, 0.30);
}
