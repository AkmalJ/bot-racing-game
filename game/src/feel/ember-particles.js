// ember-particles.js — the island breathing: bright embers that lift
// off the lava river and the crater rim, drift east on the dusk wind,
// and fade. Seeded, so a staged frame is stable; animated by the same
// clock as the river's flow streaks in the live game.

import { LAVA_RIVER, VOLCANO } from '../track/circuit-shape.js';
import { mulberry32 } from '../look/rng.js';

function buildEmbers() {
  const rnd = mulberry32(4242);
  const parts = [];
  for (let i = 0; i < 46; i += 1) {
    // Anchor along the river (70%) or around the crater rim (30%).
    let ax;
    let ay;
    if (rnd() < 0.7) {
      const seg = Math.floor(rnd() * (LAVA_RIVER.length - 1));
      const f = rnd();
      ax = LAVA_RIVER[seg][0] + (LAVA_RIVER[seg + 1][0] - LAVA_RIVER[seg][0]) * f;
      ay = LAVA_RIVER[seg][1] + (LAVA_RIVER[seg + 1][1] - LAVA_RIVER[seg][1]) * f;
    } else {
      const a = rnd() * Math.PI * 2;
      ax = VOLCANO.x + Math.cos(a) * 30;
      ay = VOLCANO.y + Math.sin(a) * 26;
    }
    parts.push({
      ax, ay,
      rise: 26 + rnd() * 46,
      drift: 10 + rnd() * 26,
      speed: 0.11 + rnd() * 0.16,
      size: 0.8 + rnd() * 1.7,
      ph: rnd() * Math.PI * 2,
    });
  }
  return parts;
}

const EMBERS = buildEmbers();

export function drawEmbers(ctx, t) {
  for (const p of EMBERS) {
    const f = (t * p.speed + p.ph) % 1;
    const x = p.ax + p.drift * f + Math.sin(t * 1.3 + p.ph * 3) * 3;
    const y = p.ay - p.rise * f;
    const a = 0.8 * (1 - f) * (0.55 + 0.45 * Math.sin(t * 6 + p.ph * 5));
    if (a <= 0.02) continue;
    // A tiny diamond of orange paper, tumbling as it lifts.
    const s = p.size * (1 - f * 0.4);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p.ph + f * 4);
    ctx.fillStyle = `rgba(245,${130 + Math.round(80 * (1 - f))},30,${a})`;
    ctx.beginPath();
    ctx.moveTo(0, -s); ctx.lineTo(s * 0.7, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.7, 0);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}
