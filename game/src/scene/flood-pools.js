// flood-pools.js — the serpent floods: from lap 4 the risen lava
// creeps out of the infield and across Cinder Switch, the lap's
// lowest corner. The pool's polygon is computed from the real path
// and the live lava level (sim/lava-rise.js owns the window; this
// module only turns it into a shape) — narrow at the window's ends,
// swallowing half the road at the apex, wider again on lap 5. In
// v8 the flood is a TORN ORANGE PAPER SHEET spreading over the
// corner: its own sheet shadow on the tarmac, a pale torn core
// along its advancing edge, a hotter orange core sheet hugging the
// lava side, and dark crust chunks cooling on top. Drawn over the
// tarmac, under the cars.

import { mainPath, pointAt, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { floodWindow } from '../sim/lava-rise.js';
import { mulberry32 } from '../look/rng.js';
import { makeNoise } from '../look/paint.js';
import { tornPoints, tracePts, fillSheet, paperChunk } from '../look/paper.js';

function latPoint(frac, lateral) {
  const p = pointAt(mainPath, frac * mainPath.length);
  return [p.x + -p.dy * lateral, p.y + p.dx * lateral];
}

/**
 * The flood polygon at a level, as two edge curves: the lava side
 * (infield edge, off the road) and the reach across the tarmac.
 * Returns null before lap 4 — there is no flood to draw.
 */
export function floodPolygon(level) {
  const w = floodWindow(level);
  if (!w) return null;
  const steps = 26;
  const lavaEdge = [];
  const reachEdge = [];
  // The reach is a noise-lobed creep, not a smooth bell: one fbm
  // field sampled along the window swells and starves the sheet's
  // advance, so the edge advances in tongues the way real lava does.
  const creep = makeNoise(4600 + level * 131);
  for (let i = 0; i <= steps; i += 1) {
    const f = w.from + (w.to - w.from) * (i / steps);
    const bell = Math.sin(Math.PI * (i / steps));
    const wobble = Math.sin(f * 620) * 5 + Math.sin(f * 173) * 3;
    lavaEdge.push(latPoint(f, TRACK_HALF_WIDTH + 14 + wobble));
    const lobed = bell * (0.24 + creep.fbm(f * 900, level * 3.7) * 1.55);
    reachEdge.push(latPoint(f, -(6 + TRACK_HALF_WIDTH * 0.72 * lobed) + wobble * 0.4));
  }
  return { lavaEdge, reachEdge, centre: latPoint(w.centre, 8) };
}

export function drawFlood(ctx, level) {
  const poly = floodPolygon(level);
  if (!poly) return;
  // The sheet's outline: lava edge out, reach edge back — then torn.
  const outline = tornPoints([...poly.lavaEdge, ...[...poly.reachEdge].reverse()], 3.6, 460 + level, true);
  fillSheet(ctx, (c) => tracePts(c, outline), '#d6540d', { dx: 4, dy: 5, shadowAlpha: 0.25, core: true, coreAlpha: 0.45 });
  // The hotter core sheet, hugging the lava side.
  const core = poly.lavaEdge.map(([x, y], i) => {
    const [rx, ry] = poly.reachEdge[i];
    return [x + (rx - x) * 0.45, y + (ry - y) * 0.45];
  });
  const coreOutline = tornPoints([...poly.lavaEdge, ...[...core].reverse()], 3.0, 480 + level, true);
  tracePts(ctx, coreOutline);
  ctx.fillStyle = '#f07c14';
  ctx.fill();
  // A thin amber centre strip where the melt runs fastest.
  const heart = poly.lavaEdge.map(([x, y], i) => {
    const [rx, ry] = poly.reachEdge[i];
    return [x + (rx - x) * 0.2, y + (ry - y) * 0.2];
  });
  const heartOutline = tornPoints([...poly.lavaEdge, ...[...heart].reverse()], 2.4, 495 + level, true);
  tracePts(ctx, heartOutline);
  ctx.fillStyle = '#ffb52e';
  ctx.fill();
  // Cooling crust chunks on the sheet, seeded so the frame is stable.
  const rnd = mulberry32(410 + level);
  for (let i = 0; i < 16; i += 1) {
    const a = poly.lavaEdge[Math.floor(rnd() * poly.lavaEdge.length)];
    const b = poly.reachEdge[Math.floor(rnd() * poly.reachEdge.length)];
    const x = a[0] + (b[0] - a[0]) * rnd();
    const y = a[1] + (b[1] - a[1]) * rnd();
    paperChunk(ctx, x, y, 3 + rnd() * 4.5, 510 + i, '#4a2812', { verts: 6, squash: 0.6 });
  }
  // Fringe tongues: little torn slivers of the sheet licking past
  // the reach edge onto dry tarmac — the flood is still spreading.
  const trnd = mulberry32(490 + level);
  for (let i = 0; i < 9; i += 1) {
    const idx = 2 + Math.floor(trnd() * (poly.reachEdge.length - 4));
    const [ex, ey] = poly.reachEdge[idx];
    const [lx, ly] = poly.lavaEdge[idx];
    let dx = ex - lx;
    let dy = ey - ly;
    const dl = Math.hypot(dx, dy) || 1;
    dx /= dl; dy /= dl;
    const reach = 7 + trnd() * 13;
    paperChunk(ctx, ex + dx * reach, ey + dy * reach, 3.5 + trnd() * 3, 540 + i, '#e85d16', { verts: 5, squash: 0.5 });
  }
  // v9 — satellite blobs: separate little scraps of lava paper
  // that have already broken off past the fringe and sit alone on
  // the dry tarmac — the flood's advance guard, detached from the
  // sheet the way a real creep throws out isolated toes.
  const srnd = mulberry32(560 + level);
  for (let i = 0; i < 5; i += 1) {
    const idx = 3 + Math.floor(srnd() * (poly.reachEdge.length - 6));
    const [ex, ey] = poly.reachEdge[idx];
    const [lx, ly] = poly.lavaEdge[idx];
    let dx = ex - lx;
    let dy = ey - ly;
    const dl = Math.hypot(dx, dy) || 1;
    dx /= dl; dy /= dl;
    const reach = 12 + srnd() * 14;
    paperChunk(ctx, ex + dx * reach, ey + dy * reach, 2 + srnd() * 2.4, 570 + i,
      i % 2 ? '#d6540d' : '#e85d16', { verts: 5, squash: 0.55 });
  }
}
