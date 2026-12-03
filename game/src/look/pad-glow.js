// pad-glow.js — the six boost pads on the racing line: twin cyan
// chevrons painted on the tarmac, pulsing gently. They sit just after
// slow corners, so the drawing puts the reward where the braking was.

import { boostPads } from '../track/boost-pads.js';

export function drawBoostPads(ctx, t) {
  for (const pad of boostPads) {
    ctx.save();
    ctx.translate(pad.x, pad.y);
    ctx.rotate(pad.angle);
    // Bright paper chevrons glued to the tarmac, with the sheet
    // shadow under them — no glow in a paper world; the cyan stock
    // is loud enough, pulsing only in how the light of the room
    // would catch it (here: not at all — flat, like paper).
    ctx.fillStyle = 'rgba(30,19,10,0.22)';
    for (let i = 0; i < 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-9 + i * 14 + 2, -14 + 2.4);
      ctx.lineTo(5 + i * 14 + 2, 2.4);
      ctx.lineTo(-9 + i * 14 + 2, 14 + 2.4);
      ctx.lineTo(-4 + i * 14 + 2, 2.4);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#3fb6dd';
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
