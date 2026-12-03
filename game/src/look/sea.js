// sea.js — the water around Magma Isle: a deep teal gradient, darker at
// the bottom of the frame, with a warm dusk bloom where the lava side
// of the island faces the evening. Drawn in screen space before the
// camera transform, so it always fills the scene window edge to edge.
// Over the gradient lies a PAINTED pass (look/paint.js): the water is
// a field of slow masses — darker and lighter bodies of water gathered
// by one noise field — combed by current streaks and finished with a
// fine speckle, so no square of it is ever one flat hex.

import { paintField, streaks } from './paint.js';

export function drawSea(ctx, rect) {
  const g = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
  g.addColorStop(0, '#1a4a58');
  g.addColorStop(0.5, '#1e5c68');
  g.addColorStop(1, '#122f38');
  ctx.fillStyle = g;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  // Dusk bloom off the lava shore (right side of the island).
  const glow = ctx.createRadialGradient(
    rect.x + rect.w * 0.86, rect.y + rect.h * 0.62, 20,
    rect.x + rect.w * 0.86, rect.y + rect.h * 0.62, rect.w * 0.42,
  );
  glow.addColorStop(0, 'rgba(255,140,40,0.16)');
  glow.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  // Deep water at the frame's corners: the sea darkens away from the
  // island's lit shallows, so the eye stays on the land.
  for (const [cx, cy] of [[rect.x, rect.y], [rect.x + rect.w, rect.y], [rect.x, rect.y + rect.h], [rect.x + rect.w, rect.y + rect.h]]) {
    const deep = ctx.createRadialGradient(cx, cy, 10, cx, cy, rect.w * 0.52);
    deep.addColorStop(0, 'rgba(5,17,23,0.26)');
    deep.addColorStop(1, 'rgba(5,17,23,0)');
    ctx.fillStyle = deep;
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  }
  // The painted pass: water masses at two scales from one noise
  // field (deep bodies, mid bodies, lit shallows), then the current
  // combing them roughly shore-parallel, then fine speckle.
  const region = { x: rect.x - 30, y: rect.y - 30, w: rect.w + 60, h: rect.h + 60 };
  paintField(ctx, (c) => { c.beginPath(); c.rect(rect.x, rect.y, rect.w, rect.h); }, {
    seed: 1201,
    region,
    tones: ['13,38,48', '18,58,70', '26,84,96', '38,104,112'],
    scale: 0.0045,
    large: { count: 90, rMin: 90, rMax: 210, alpha: 0.21 },
    medium: { count: 130, rMin: 34, rMax: 84, alpha: 0.16 },
    fine: { count: 500, rMin: 0.7, rMax: 1.7, alpha: 0.10, tones: ['150,205,205', '10,26,34', '120,180,185'] },
  });
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.w, rect.h);
  ctx.clip();
  streaks(ctx, 1202, region, 110, ['140,200,200', '16,44,56'], {
    lenMin: 14, lenMax: 42, width: 1.5, angle: 0.12, angleVar: 0.3, alpha: 0.10,
  });
  ctx.restore();
}
