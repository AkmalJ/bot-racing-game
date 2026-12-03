// gantry.js — the start gantry over the finish line: two posts on the
// aprons, a truss across the road, and five start-light pods hanging
// from it. On the title shot the grid waits under it; on the results
// shot it frames the parked field. The pods glow red — the race is
// always about to start on Magma Isle.

import { mainPath, pointAt, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';

/** The two gantry post feet, shared with the shadow pass. */
export function gantryPosts() {
  const start = pointAt(mainPath, 0);
  const nx = -start.dy;
  const ny = start.dx;
  return [-1, 1].map((side) => ({
    x: start.x + nx * side * (TRACK_HALF_WIDTH + 9),
    y: start.y + ny * side * (TRACK_HALF_WIDTH + 9),
  }));
}

export function drawGantry(ctx) {
  const start = pointAt(mainPath, 0);
  const nx = -start.dy;
  const ny = start.dx;
  const post = (side) => ({
    x: start.x + nx * side * (TRACK_HALF_WIDTH + 9),
    y: start.y + ny * side * (TRACK_HALF_WIDTH + 9),
  });
  const a = post(-1);
  const b = post(1);
  // Post shadows, then the posts themselves.
  ctx.fillStyle = 'rgba(15,12,10,0.3)';
  for (const p of [a, b]) { ctx.beginPath(); ctx.ellipse(p.x + 4, p.y + 5, 8, 4, 0.4, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = '#2c2833';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  // Truss cross-bracing: a lighter line offset toward the line's back.
  ctx.strokeStyle = 'rgba(247,234,210,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const bx = -start.dx * 5;
  const by = -start.dy * 5;
  ctx.moveTo(a.x + bx, a.y + by); ctx.lineTo(b.x + bx, b.y + by);
  ctx.stroke();
  // Posts caps.
  ctx.fillStyle = '#2c2833';
  for (const p of [a, b]) { ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2); ctx.fill(); }
  // Five light pods hanging along the truss, all red: dark paper
  // housings with flat red paper lamps and a pale cut dot.
  for (let i = -2; i <= 2; i += 1) {
    const px = start.x + nx * i * 17;
    const py = start.y + ny * i * 17;
    ctx.fillStyle = '#2c2622';
    ctx.beginPath(); ctx.arc(px, py, 6.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d63a2e';
    ctx.beginPath(); ctx.arc(px, py, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,235,220,0.75)';
    ctx.beginPath(); ctx.arc(px - 1.2, py - 1.2, 1.4, 0, Math.PI * 2); ctx.fill();
  }
}
