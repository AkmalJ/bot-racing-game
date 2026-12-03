// sea.js — the water around Magma Isle: a deep teal gradient, darker at
// the bottom of the frame, with a warm dusk bloom where the lava side
// of the island faces the evening. Drawn in screen space before the
// camera transform, so it always fills the scene window edge to edge.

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
}
