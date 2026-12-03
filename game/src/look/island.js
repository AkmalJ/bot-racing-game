// island.js — the land itself: a sand apron that follows the circuit,
// a pale foam line where the sand meets the sea, and the dark basalt
// infield inside the loop, speckled with cinders. The infield is one
// filled polygon of the track samples, so it always matches the road.

import { mainPath, VOLCANO, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { strokePath } from './panel.js';
import { scatter } from './rng.js';

const SPECKLES = scatter(41, 260, 240, 90, 800, 540);
const FOAM = scatter(97, 46, 0, 0, 1, 1); // per-fleck jitter

export function drawIsland(ctx) {
  // Sand body: three layered strokes widen the island under the road.
  strokePath(ctx, mainPath, TRACK_HALF_WIDTH * 2 + 128, '#c8a76a');
  strokePath(ctx, mainPath, TRACK_HALF_WIDTH * 2 + 104, '#d9b77c');
  strokePath(ctx, mainPath, TRACK_HALF_WIDTH * 2 + 78, '#8a7a5c');
  // Foam flecks along the outer shoreline: offset away from the island's
  // centre (the volcano), so they always land on the sea side of the sand.
  ctx.fillStyle = 'rgba(247,234,210,0.5)';
  const n = mainPath.samples.length;
  for (let i = 0; i < FOAM.length; i += 1) {
    const p = mainPath.samples[Math.floor((i / FOAM.length) * n)];
    let dx = p.x - VOLCANO.x;
    let dy = p.y - VOLCANO.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    const r = TRACK_HALF_WIDTH + 60 + FOAM[i].r * 8;
    ctx.beginPath();
    ctx.arc(p.x + dx * r, p.y + dy * r, 1.6 + FOAM[i].r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Basalt infield: fill the loop polygon, then speckle it with cinders.
  ctx.beginPath();
  mainPath.samples.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.fillStyle = '#57493a';
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (const s of SPECKLES) {
    ctx.fillStyle = `rgba(30,24,18,${s.a * 0.5})`;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
