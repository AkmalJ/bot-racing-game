// light-glow.js — pools of light, shared by the world and the dusk
// pass: a radial glow that falls off to nothing, and a soft shadow
// blob. The island is lit from its own lava, so these two primitives
// are what the whole evening is built from.

/** A radial light pool centred at (x, y), `color` an [r,g,b] triple. */
export function glowPool(ctx, x, y, radius, rgb, peak) {
  const g = ctx.createRadialGradient(x, y, radius * 0.06, x, y, radius);
  g.addColorStop(0, `rgba(${rgb},${peak})`);
  g.addColorStop(0.55, `rgba(${rgb},${peak * 0.45})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

/** A soft-edged shadow ellipse (radial gradient, dark core). */
export function shadowBlob(ctx, x, y, rx, ry, peak = 0.32) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
  g.addColorStop(0, `rgba(12,9,8,${peak})`);
  g.addColorStop(1, 'rgba(12,9,8,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
