// flood-pools.js — the serpent floods: from lap 4 the risen lava
// creeps out of the infield and across Cinder Switch, the lap's lowest
// corner. The pool's polygon is computed from the real path and the
// live lava level (sim/lava-rise.js owns the window; this module only
// turns it into a shape) — narrow at the window's ends, swallowing
// half the road at the apex, wider again on lap 5. Drawn over the
// tarmac, under the cars: a molten sheet with a hot core, a cooling
// crust edge, and a wet sheen where it is still spreading.

import { mainPath, pointAt, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { floodWindow } from '../sim/lava-rise.js';
import { glowPool } from '../look/light-glow.js';
import { mulberry32 } from '../look/rng.js';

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
  const steps = 18;
  const lavaEdge = [];
  const reachEdge = [];
  for (let i = 0; i <= steps; i += 1) {
    const f = w.from + (w.to - w.from) * (i / steps);
    const bell = Math.sin(Math.PI * (i / steps));
    const wobble = Math.sin(f * 620) * 5 + Math.sin(f * 173) * 3;
    lavaEdge.push(latPoint(f, TRACK_HALF_WIDTH + 14 + wobble));
    reachEdge.push(latPoint(f, -(6 + TRACK_HALF_WIDTH * 0.72 * bell) + wobble * 0.4));
  }
  return { lavaEdge, reachEdge, centre: latPoint(w.centre, 8) };
}

function trace(ctx, pts) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
}

export function drawFlood(ctx, level) {
  const poly = floodPolygon(level);
  if (!poly) return;
  const [cx, cy] = poly.centre;
  glowPool(ctx, cx, cy, 120, '255,110,20', 0.16);
  // The molten sheet: outer body, then the hotter core hugging the lava side.
  trace(ctx, [...poly.lavaEdge, ...[...poly.reachEdge].reverse()]);
  ctx.closePath();
  ctx.fillStyle = 'rgba(194,78,10,0.92)';
  ctx.fill();
  const core = poly.lavaEdge.map(([x, y], i) => {
    const [rx, ry] = poly.reachEdge[i];
    return [x + (rx - x) * 0.45, y + (ry - y) * 0.45];
  });
  trace(ctx, [...poly.lavaEdge, ...[...core].reverse()]);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,125,22,0.85)';
  ctx.fill();
  // Cooling crust specks on the sheet, seeded so the frame is stable.
  const rnd = mulberry32(410 + level);
  ctx.fillStyle = 'rgba(52,22,10,0.55)';
  for (let i = 0; i < 14; i += 1) {
    const a = poly.lavaEdge[Math.floor(rnd() * poly.lavaEdge.length)];
    const b = poly.reachEdge[Math.floor(rnd() * poly.reachEdge.length)];
    const x = a[0] + (b[0] - a[0]) * rnd();
    const y = a[1] + (b[1] - a[1]) * rnd();
    ctx.beginPath(); ctx.ellipse(x, y, 3 + rnd() * 5, 2 + rnd() * 3, rnd() * 3, 0, Math.PI * 2); ctx.fill();
  }
  // The spreading edge: a bright wet line where lava meets dry tarmac.
  trace(ctx, poly.reachEdge);
  ctx.strokeStyle = 'rgba(255,205,110,0.8)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
}
