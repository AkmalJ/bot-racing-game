// ashfall.js — the ash itself: a field of grey motes generated once
// per race (seeded, so a staged shot is stable), falling on a slant
// with the wind. The physics grip lives in physics/ash-grip.js; this
// module only owns the visible fall. In clear weather it draws
// nothing at all.

import { mulberry32 } from '../look/rng.js';
import { WORLD } from '../track/circuit-shape.js';

/** Generate the mote field for one race. */
export function createAsh(seed) {
  const rnd = mulberry32(seed * 31 + 5);
  const parts = [];
  for (let i = 0; i < 260; i += 1) {
    parts.push({
      x: rnd() * WORLD.width,
      y: rnd() * WORLD.height,
      r: 1.1 + rnd() * 2.6,
      drift: 6 + rnd() * 10,
      fall: 22 + rnd() * 20,
      ph: rnd() * Math.PI * 2,
    });
  }
  return parts;
}

export function drawAsh(ctx, parts, t) {
  if (!parts || !parts.length) return;
  ctx.fillStyle = 'rgba(232,228,220,0.82)';
  for (const p of parts) {
    const y = (p.y + t * p.fall) % WORLD.height;
    const x = p.x + Math.sin(t * 0.9 + p.ph) * p.drift + t * 7 % WORLD.width;
    ctx.beginPath();
    ctx.arc(x % WORLD.width, y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // A faint grey veil: ash in the air dulls the whole scene a touch.
  ctx.fillStyle = 'rgba(200,196,188,0.05)';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
}
