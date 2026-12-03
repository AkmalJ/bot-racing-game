// particles-draw.js — draws the shared particle pool, in paper:
// drift smoke is a cluster of torn white-grey paper puffs (three
// overlapping wobbled circles, never a soft gradient), off-track
// dust is tan paper flecks, and the deck sparks are tiny orange
// paper slivers. The feel modules own the physics; this owns the
// look.

import { blobPath } from './paint.js';

export function drawParticles(ctx, smoke) {
  if (!smoke) return;
  for (const p of smoke.parts) {
    const k = 1 - p.age / p.life;
    if (p.kind === 'spark') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.x * 0.7 + p.y * 0.3);
      ctx.fillStyle = `rgba(240,${120 + Math.round(80 * k)},30,${0.9 * k})`;
      ctx.fillRect(-p.size * k - 0.6, -0.9, (p.size * k + 0.6) * 2, 1.8);
      ctx.restore();
    } else {
      // A torn paper puff: ONE wobbled disc per particle, filled
      // pale and OUTLINED in pencil grey — when puffs overlap they
      // read as layered cut discs, the collage's smoke, instead of
      // stacking into a soft digital cloud. Seeded by the particle's
      // own position so it doesn't crawl between frames.
      const seed = Math.round(p.x * 3 + p.y * 5);
      const a = (p.kind === 'dust' ? 0.42 : 0.5) * k;
      blobPath(ctx, p.x, p.y, p.size, seed, 0.36, 0.82, p.x * 0.1);
      ctx.fillStyle = p.kind === 'dust' ? `rgba(206,172,110,${a})` : `rgba(231,228,221,${a})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(100,87,72,${0.55 * k})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      // A smaller satellite disc glued beside the main one.
      blobPath(ctx, p.x - p.size * 0.55, p.y + p.size * 0.2, p.size * 0.55, seed + 7, 0.36, 0.85, p.y * 0.1);
      ctx.fillStyle = p.kind === 'dust' ? `rgba(206,172,110,${a * 0.8})` : `rgba(231,228,221,${a * 0.8})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(100,87,72,${0.4 * k})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  }
}
