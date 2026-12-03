// pad-glow.js — the six boost pads on the racing line: twin cyan
// chevrons painted on the tarmac, pulsing gently. They sit just after
// slow corners, so the drawing puts the reward where the braking was.

import { boostPads } from '../track/boost-pads.js';

export function drawBoostPads(ctx, t) {
  for (const pad of boostPads) {
    ctx.save();
    ctx.translate(pad.x, pad.y);
    ctx.rotate(pad.angle);
    const glow = 0.65 + 0.35 * Math.sin(t * 4 + pad.frac * 20);
    ctx.fillStyle = `rgba(76,201,240,${0.16 * glow})`;
    ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(76,201,240,${0.8 * glow})`;
    for (let i = 0; i < 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-9 + i * 14, -14);
      ctx.lineTo(5 + i * 14, 0);
      ctx.lineTo(-9 + i * 14, 14);
      ctx.lineTo(-4 + i * 14, 0);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
}
