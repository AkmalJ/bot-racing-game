// long-shadows.js — the paper shadow pass (the file keeps its name
// and its job in the render order; the shadows themselves changed
// grammar in v8). A collage has ONE room light, and every sheet in
// it throws the same short, soft shadow: a few px down-right, two
// layered passes (wide-and-faint, tight-and-darker) so the edge is
// soft without any gradient. The dusk's long evening shadows are
// gone — paper doesn't have a sunset, it has a desk lamp. This pass
// runs after the ground and road and before the props and cars, and
// reads its caster positions from the modules that own them, so a
// shadow can never drift away from its object.

import { TREES } from '../scene/palms.js';
import { ROCKS } from '../scene/rocks.js';
import { GRANDSTAND } from './crowd.js';
import { PIT_BOXES } from './pit-buildings.js';
import { TRACKSIDE_CASTERS } from './trackside.js';
import { gantryPosts } from '../scene/gantry.js';

/**
 * One paper shadow: an ellipse at the room's offset, drawn twice —
 * the far pass fainter and larger, the near pass tighter and
 * darker — the layered look of a real sheet's cast shadow.
 */
export function castShadow(ctx, x, y, rx, ry, _len, peak) {
  ctx.fillStyle = `rgba(30,19,10,${peak * 0.45})`;
  ctx.beginPath(); ctx.ellipse(x + 7, y + 8, rx * 1.12, ry * 1.12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(30,19,10,${peak})`;
  ctx.beginPath(); ctx.ellipse(x + 4, y + 5, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

/** The whole island's paper shadows, in one pass. (The volcano's
 *  rings shadow each other inside volcano-terrain.js, and the
 *  bridge's span shadow lives in scene/bridge-shadow.js.) */
export function drawLongShadows(ctx) {
  for (const t of TREES) castShadow(ctx, t.x, t.y + 7 * t.s, 10 * t.s, 5 * t.s, 0, 0.30);
  for (const r of ROCKS) castShadow(ctx, r.x, r.y + r.r * 0.4, r.r * 0.95, r.r * 0.46, 0, 0.30);
  castShadow(ctx, GRANDSTAND.x + GRANDSTAND.w / 2, GRANDSTAND.y + GRANDSTAND.h - 4, GRANDSTAND.w * 0.52, 11, 0, 0.25);
  for (const b of PIT_BOXES) castShadow(ctx, b.x + b.w / 2, b.y + b.h - 2, 26, 8, 0, 0.30);
  for (const c of TRACKSIDE_CASTERS) {
    if (c.kind === 'tyres') castShadow(ctx, c.x, c.y + 2, 10, 5, 0, 0.32);
    else if (c.kind === 'marshal') castShadow(ctx, c.x + 3, c.y + 5, 9, 4.5, 0, 0.30);
    else if (c.kind === 'flag') castShadow(ctx, c.x, c.y, 5, 3, 0, 0.26);
  }
  for (const p of gantryPosts()) castShadow(ctx, p.x, p.y, 6, 3.5, 0, 0.32);
}

/** The field's paper shadows, drawn as their own pass immediately
 *  before the cars themselves (render.js), so a car's shadow lies
 *  on the deck when it crosses and on the tarmac when it doesn't. */
export function drawCarShadows(ctx, cars) {
  for (const car of cars) castShadow(ctx, car.x, car.y + 3, 19, 9.5, 0, 0.30);
}
