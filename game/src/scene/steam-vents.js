// steam-vents.js — the drawing of sim/steam-vents.js: three
// fumaroles on the infield edge, each a cracked dark mouth in the
// basalt with a thread of paper steam above it. When the vent's
// cycle (a pure function of the race clock) says it is puffing, the
// thread becomes a stack of torn steam discs climbing and drifting
// east — the same steam the sim is busy pushing cars with, so what
// the screenshot shows is what the physics is doing.

import { ventActivity } from '../sim/steam-vents.js';
import { paperChunk, tornPoints, tracePts } from '../look/paper.js';
import { mulberry32 } from '../look/rng.js';

/** One torn steam disc: a wobbled circle of pale paper, pencil edge. */
function steamDisc(ctx, x, y, r, seed, alpha) {
  const pts = [];
  const n = 10;
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r * 0.82]);
  }
  const torn = tornPoints(pts, r * 0.30, seed, true);
  tracePts(ctx, torn);
  ctx.fillStyle = `rgba(243,239,231,${alpha})`;
  ctx.fill();
  ctx.strokeStyle = `rgba(90,84,80,${alpha * 0.55})`;
  ctx.lineWidth = 1.1;
  ctx.stroke();
}

/** The vent mouth: dark cracked paper chunks around a hot slit. */
function ventFixture(ctx, vent, seed) {
  const { x, y } = vent;
  // A scorched apron: a flat dark disc the heat has stained.
  ctx.fillStyle = 'rgba(38,30,26,0.35)';
  ctx.beginPath(); ctx.ellipse(x + 2, y + 3, 15, 10, 0.3, 0, Math.PI * 2); ctx.fill();
  paperChunk(ctx, x - 6, y + 2, 8, seed + 1, '#4a423e', { verts: 6, squash: 0.8 });
  paperChunk(ctx, x + 7, y - 2, 6.5, seed + 2, '#57504e', { verts: 5, squash: 0.85 });
  paperChunk(ctx, x + 1, y + 6, 5, seed + 3, '#3a3230', { verts: 6, squash: 0.8 });
  // The hot slit itself: a sliver of lava paper in the crack.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.5 + (seed % 5) * 0.2);
  ctx.fillStyle = '#ff7d16';
  ctx.fillRect(-5, -1.4, 10, 2.8);
  ctx.fillStyle = '#ffc46b';
  ctx.fillRect(-3, -0.8, 6, 1.6);
  ctx.restore();
}

export function drawSteamVents(ctx, race) {
  if (!race.vents) return;
  race.vents.list.forEach((vent, vi) => {
    const seed = 7300 + vi * 131;
    ventFixture(ctx, vent, seed);
    const act = ventActivity(vent, race.time);
    const rnd = mulberry32(seed + 7);
    // A permanent faint wisp, so a sleeping vent still reads as one.
    steamDisc(ctx, vent.x + 3, vent.y - 10, 5.5, seed + 11, 0.13);
    if (act <= 0.02) return;
    // The puff: four discs climbing as the bell of the cycle opens,
    // each higher, wider, fainter and a step further east — plus a
    // bright core at the mouth while the vent is really blowing, so
    // the shove the sim is applying has a visible source.
    for (let k = 0; k < 4; k += 1) {
      const f = k / 3;
      const rise = (6 + k * 12) * (0.45 + act * 0.75);
      const px = vent.x + f * 13 * act + (rnd() - 0.5) * 3;
      const py = vent.y - rise;
      const r = 7 + f * 9.5 * act + 2;
      steamDisc(ctx, px, py, r, seed + 21 + k * 7, (0.22 + act * 0.62) * (1 - f * 0.45));
    }
    if (act > 0.5) steamDisc(ctx, vent.x + 1, vent.y - 4, 6.5, seed + 55, 0.55 + act * 0.3);
  });
}
