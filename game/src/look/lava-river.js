// lava-river.js — the river of lava that spills from the crater to
// the sea: layered molten strokes with a bright crawling core, a glow
// that spills onto the banks, and a wide bright pool where it spreads
// across the infield. Drawn under the road; the bridge deck is drawn
// over it. The cooling crust plates live in lava-crust.js.

import { LAVA_RIVER } from '../track/circuit-shape.js';
import { drawLavaPool, drawCrust, drawBasaltBanks } from './lava-crust.js';
import { glowPool } from './light-glow.js';
import { mulberry32 } from './rng.js';

function riverPath(ctx) {
  ctx.beginPath();
  LAVA_RIVER.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
}

export function drawLavaRiver(ctx, t, level = 0) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // The river swells as the lava rises: every stroke widens and the
  // core brightens a step with each level (sim/lava-rise.js).
  const swell = 1 + level * 0.16;
  // The cracked basalt banks first: the melt runs through a field
  // of dark plates, not over bare dirt (look/lava-crust.js).
  drawBasaltBanks(ctx);
  // Heat glow spilling onto the banks, widest at the source.
  for (const [w, c] of [[64, 'rgba(255,90,10,0.10)'], [46, 'rgba(255,110,16,0.14)']]) {
    riverPath(ctx);
    ctx.strokeStyle = c; ctx.lineWidth = w * swell; ctx.stroke();
  }
  glowPool(ctx, 880, 395, 175 + level * 22, '255,110,20', 0.12 + level * 0.02);
  // The molten body, hot core last.
  for (const [w, c] of [[34, '#6e2006'], [25, '#c24e0a'], [15, '#ff7d16'], [6, '#ffd23f']]) {
    riverPath(ctx);
    ctx.strokeStyle = c; ctx.lineWidth = w * swell; ctx.stroke();
  }
  // Brightness banding along the flow: no stretch of real lava is
  // one temperature — seeded reaches run brighter or duller as the
  // current folds fresh melt over cooling skin.
  const brnd = mulberry32(777001);
  for (let i = 0; i < LAVA_RIVER.length - 1; i += 1) {
    const [ax, ay] = LAVA_RIVER[i];
    const [bx, by] = LAVA_RIVER[i + 1];
    for (let s = 0; s < 3; s += 1) {
      const u0 = s / 3;
      const u1 = (s + 1) / 3;
      ctx.beginPath();
      ctx.moveTo(ax + (bx - ax) * u0, ay + (by - ay) * u0);
      ctx.lineTo(ax + (bx - ax) * u1, ay + (by - ay) * u1);
      ctx.strokeStyle = brnd() > 0.5 ? 'rgba(255,175,70,0.10)' : 'rgba(110,28,0,0.13)';
      ctx.lineWidth = 15 * swell;
      ctx.stroke();
    }
  }
  // The spread pool mid-infield, over the body's west reach.
  drawLavaPool(ctx, t);
  // Flow streaks: short bright dashes crawling seaward with time.
  ctx.strokeStyle = 'rgba(255,225,150,0.85)';
  ctx.lineWidth = 2.4;
  const segs = LAVA_RIVER.length - 1;
  for (let i = 0; i < 30; i += 1) {
    const f = ((i / 30) + t * 0.03) % 1;
    const pos = f * segs;
    const k = Math.min(segs - 1, Math.floor(pos));
    const u = pos - k;
    const [ax, ay] = LAVA_RIVER[k];
    const [bx, by] = LAVA_RIVER[k + 1];
    const x = ax + (bx - ax) * u;
    const y = ay + (by - ay) * u;
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (dx / len) * 11, y + (dy / len) * 11);
    ctx.stroke();
  }
  // Cooling crust plates drifting on the surface.
  drawCrust(ctx, t);
}
