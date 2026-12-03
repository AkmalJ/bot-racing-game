// pit-lane.js — the pit lane's tarmac: a paved band along the north
// edge of the harbour straight, from the entry blend to the exit
// blend, with the dashed white line that separates it from the racing
// surface. The lane's geometry is sim/pit-strategy.js's (the cars
// drive exactly this band); this module only paints it, plus the
// boxes' front apron so the lane reads as part of the pit complex.

import { mainPath, pointAt } from '../track/circuit-shape.js';
import { PIT_ENTRY_FRAC, PIT_EXIT_FRAC } from '../sim/pit-strategy.js';

function bandPoints(latFrom, latTo, steps = 40) {
  const outer = [];
  const inner = [];
  for (let i = 0; i <= steps; i += 1) {
    const f = PIT_ENTRY_FRAC - 0.012 + (PIT_EXIT_FRAC - PIT_ENTRY_FRAC + 0.024) * (i / steps);
    const p = pointAt(mainPath, f * mainPath.length);
    outer.push([p.x + -p.dy * latTo, p.y + p.dx * latTo]);
    inner.push([p.x + -p.dy * latFrom, p.y + p.dx * latFrom]);
  }
  return [...outer, ...inner.reverse()];
}

export function drawPitLane(ctx) {
  const band = bandPoints(20, 56);
  ctx.beginPath();
  band.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = '#454049';
  ctx.fill();
  // The dashed boundary line between lane and racing surface.
  ctx.strokeStyle = 'rgba(247,234,210,0.85)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  for (let i = 0; i <= 40; i += 1) {
    const f = PIT_ENTRY_FRAC - 0.012 + (PIT_EXIT_FRAC - PIT_ENTRY_FRAC + 0.024) * (i / 40);
    const p = pointAt(mainPath, f * mainPath.length);
    const x = p.x + -p.dy * 21;
    const y = p.y + p.dx * 21;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
}
