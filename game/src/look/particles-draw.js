// particles-draw.js — draws the shared particle pool, in paper:
// drift smoke is a cluster of torn white-grey paper puffs (three
// overlapping wobbled circles, never a soft gradient), off-track
// dust is tan paper flecks, and the deck sparks are tiny orange
// paper slivers. The feel modules own the physics; this owns the
// look.

import { blobPath } from './paint.js';
import { mulberry32 } from './rng.js';

// drawSpeedFx — speed you can see in a frozen frame, drawn in the
// collage's own materials: torn cream-and-gold streaks streaming
// off the tail, dark skid strips laid by a drifting car's rear
// tyres, and paper scraps kicked up at the wheels. It draws only
// for a car carrying the `streaks` flag (the screenshot stagings
// set it on the fast cars), so the calm frames stay calm. Seeded
// per driver: the same car throws the same streaks every frame.
export function drawSpeedFx(ctx, car) {
  if (!car.streaks) return;
  const rnd = mulberry32(9100 + car.driverIndex * 131);
  const reach = Math.min(58, 26 + Math.max(0, car.speed - 170) * 0.3);
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.angle);
  if (car.drifting) {
    // Skid marks: two dark torn strips trailing the rear tyres,
    // bowed a touch outward the way a sliding car lays them.
    ctx.fillStyle = 'rgba(38,32,30,0.30)';
    for (const side of [-1, 1]) {
      const y0 = side * 8.5;
      const len = reach * (0.82 + rnd() * 0.2);
      ctx.beginPath();
      ctx.moveTo(-13, y0 - 1.7);
      ctx.quadraticCurveTo(-13 - len * 0.55, y0 + side * 2.6 - 1.7, -13 - len, y0 + side * 4.6 - 1.4);
      ctx.lineTo(-13 - len, y0 + side * 4.6 + 1.4);
      ctx.quadraticCurveTo(-13 - len * 0.55, y0 + side * 2.6 + 1.7, -13, y0 + 1.7);
      ctx.closePath(); ctx.fill();
    }
  }
  // Speed streaks: three tapered paper slivers off the tail —
  // cream, gold, and one in the car's own colour.
  const cols = ['rgba(253,247,231,0.72)', 'rgba(242,193,78,0.62)', null];
  for (let i = 0; i < 3; i += 1) {
    const off = (i - 1) * 6.4 + (rnd() - 0.5) * 2.4;
    const len = reach * (0.72 + rnd() * 0.5);
    const wdt = 1.6 + rnd() * 1.5;
    ctx.fillStyle = cols[i] || car.color;
    if (!cols[i]) ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.moveTo(-17, off - wdt);
    ctx.lineTo(-17 - len, off + (rnd() - 0.5) * 3);
    ctx.lineTo(-17, off + wdt);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Paper scraps at the rear wheels: tiny cut flecks, kicked back.
  for (let i = 0; i < 4; i += 1) {
    const sx = -19 - rnd() * reach * 0.55;
    const sy = (rnd() - 0.5) * 17;
    const sz = 1.6 + rnd() * 2.2;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(rnd() * 2.4);
    ctx.fillStyle = i % 2 ? 'rgba(231,220,190,0.85)' : 'rgba(206,172,110,0.8)';
    ctx.fillRect(-sz / 2, -sz / 3, sz, sz * 0.66);
    ctx.restore();
  }
  ctx.restore();
}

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
      // own position so it doesn't crawl between frames. v9: each
      // puff's wobble and squash are its own (a pile of cut discs
      // is never twice the same shape), and some puffs carry a
      // second, smaller satellite on the other side.
      const seed = Math.round(p.x * 3 + p.y * 5);
      const prnd = mulberry32(seed + 11);
      const wob = 0.3 + prnd() * 0.28;
      const sq = 0.72 + prnd() * 0.26;
      const a = (p.kind === 'dust' ? 0.42 : 0.5) * k;
      blobPath(ctx, p.x, p.y, p.size, seed, wob, sq, p.x * 0.1);
      ctx.fillStyle = p.kind === 'dust' ? `rgba(206,172,110,${a})` : `rgba(231,228,221,${a})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(100,87,72,${0.55 * k})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      // A smaller satellite disc glued beside the main one.
      blobPath(ctx, p.x - p.size * 0.55, p.y + p.size * 0.2, p.size * 0.55, seed + 7, wob + 0.05, 0.85, p.y * 0.1);
      ctx.fillStyle = p.kind === 'dust' ? `rgba(206,172,110,${a * 0.8})` : `rgba(231,228,221,${a * 0.8})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(100,87,72,${0.4 * k})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      if (prnd() < 0.45) {
        blobPath(ctx, p.x + p.size * 0.6, p.y - p.size * 0.25, p.size * 0.38, seed + 19, wob, 0.8, p.x * 0.07);
        ctx.fillStyle = p.kind === 'dust' ? `rgba(206,172,110,${a * 0.65})` : `rgba(231,228,221,${a * 0.65})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(100,87,72,${0.32 * k})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }
}
