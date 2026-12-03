// particles-draw.js — draws the shared particle pool: drift smoke,
// off-track basalt dust, and the orange sparks that lift off the hot
// bridge deck. The feel modules own the physics; this owns the look.

export function drawParticles(ctx, smoke) {
  if (!smoke) return;
  for (const p of smoke.parts) {
    const k = 1 - p.age / p.life;
    if (p.kind === 'spark') {
      ctx.fillStyle = `rgba(255,${140 + Math.round(80 * k)},30,${0.85 * k})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * k + 0.6, 0, Math.PI * 2); ctx.fill();
    } else {
      const a = 0.32 * k;
      ctx.fillStyle = p.kind === 'dust' ? `rgba(201,167,105,${a})` : `rgba(235,232,226,${a})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
  }
}
