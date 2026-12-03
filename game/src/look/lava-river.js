// lava-river.js — the river of lava that spills from the crater to
// the sea, as layered TORN PAPER strips: a deep red base strip, an
// orange strip on it, a hot amber strip on that, and thin bright
// cut highlights crawling down the middle. Each strip is a ribbon
// polygon whose edges are torn (seeded jitter), so the melt reads
// as glued paper, never as a glowing gradient. As the lava rises
// (sim/lava-rise.js) every strip widens by the sim's own swell —
// the paper just shows the same numbers. Drawn under the road; the
// bridge deck is drawn over it. The crust plates live in
// lava-crust.js.

import { LAVA_RIVER } from '../track/circuit-shape.js';
import { drawLavaPool, drawCrust, drawBasaltBanks } from './lava-crust.js';
import { mulberry32 } from './rng.js';
import { tornPoints, tracePts } from './paper.js';

/** A ribbon polygon around the river polyline at half-width `hw`,
 *  edges torn with the given seed. */
function ribbon(hw, seed) {
  const left = [];
  const right = [];
  const n = LAVA_RIVER.length;
  for (let i = 0; i < n; i += 1) {
    const [x, y] = LAVA_RIVER[i];
    const [ax, ay] = LAVA_RIVER[Math.max(0, i - 1)];
    const [bx, by] = LAVA_RIVER[Math.min(n - 1, i + 1)];
    let dx = bx - ax;
    let dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    left.push([x + -dy * hw, y + dx * hw]);
    right.push([x - -dy * hw, y - dx * hw]);
  }
  return tornPoints([...left, ...right.reverse()], Math.min(3.2, hw * 0.22), seed, true);
}

function fillRibbon(ctx, hw, seed, tone) {
  tracePts(ctx, ribbon(hw, seed));
  ctx.fillStyle = tone;
  ctx.fill();
}

export function drawLavaRiver(ctx, t, level = 0) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // The river swells as the lava rises: every strip widens with
  // each level (sim/lava-rise.js owns the numbers).
  const swell = 1 + level * 0.16;
  // The cracked basalt banks first: the melt runs through a field
  // of dark paper plates, not over bare dirt (look/lava-crust.js).
  drawBasaltBanks(ctx);
  // The molten body as torn strips, hottest last (on top).
  fillRibbon(ctx, 19 * swell, 771, '#8f2812');
  fillRibbon(ctx, 15.5 * swell, 772, '#c94a10');
  fillRibbon(ctx, 10.5 * swell, 773, '#f07c14');
  fillRibbon(ctx, 5 * swell, 774, '#ffb52e');
  // Brightness banding along the flow: seeded reaches of paler or
  // deeper paper laid over the body — no stretch of the river is
  // one temperature, and in paper that means another scrap on top.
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
      ctx.strokeStyle = brnd() > 0.5 ? 'rgba(255,190,80,0.13)' : 'rgba(120,32,0,0.15)';
      ctx.lineWidth = 11 * swell;
      ctx.stroke();
    }
  }
  // The spread pool mid-infield, over the body's west reach.
  drawLavaPool(ctx, t);
  // Flow streaks: short bright cut slivers crawling seaward.
  ctx.strokeStyle = 'rgba(255,225,150,0.9)';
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
