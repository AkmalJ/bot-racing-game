// asphalt.js — the road surface: layered tarmac strokes, a fine grain
// of short dark ticks laid along the samples, pale edge lines, the
// dashed centre line, and — the part that makes it a race track — dark
// tyre marks burned into every corner apex by a season of braking.

import { mainPath, pointAt, CORNERS, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { strokePath } from './panel.js';
import { mulberry32 } from './rng.js';

function loopPoints(lateral, steps = 110) {
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const p = pointAt(mainPath, (i / steps) * mainPath.length);
    pts.push([p.x + -p.dy * lateral, p.y + p.dx * lateral]);
  }
  return pts;
}

function arcPoints(fracFrom, fracTo, lateral) {
  const pts = [];
  const steps = 14;
  for (let i = 0; i <= steps; i += 1) {
    const f = fracFrom + (fracTo - fracFrom) * (i / steps);
    const p = pointAt(mainPath, f * mainPath.length);
    pts.push([p.x + -p.dy * lateral, p.y + p.dx * lateral]);
  }
  return pts;
}

function strokePts(ctx, pts, width, color) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function drawAsphalt(ctx) {
  // Shoulder, then two tarmac tones so the road has a lit centre.
  strokePath(ctx, mainPath, TRACK_HALF_WIDTH * 2 + 14, '#37323d');
  strokePath(ctx, mainPath, TRACK_HALF_WIDTH * 2, '#403c46');
  strokePath(ctx, mainPath, TRACK_HALF_WIDTH * 2 - 12, '#4b4653');
  // Grain: a short dark tick every few samples, alternating sides.
  ctx.strokeStyle = 'rgba(22,20,26,0.20)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const n = mainPath.samples.length;
  for (let i = 0; i < n; i += 7) {
    const p = mainPath.samples[i];
    const side = (i / 7) % 2 === 0 ? 1 : -1;
    const off = ((i * 13) % 40) - 20;
    const x = p.x + -p.dy * off;
    const y = p.y + p.dx * off;
    ctx.moveTo(x, y);
    ctx.lineTo(x + p.dx * 7 * side, y + p.dy * 7 * side);
  }
  ctx.stroke();
  // Wheel polish: two dark bands where a season of tyres has burnished
  // the surface, and a faint sheen down the middle of the road.
  for (const lat of [-14, 14]) strokePts(ctx, loopPoints(lat), 10, 'rgba(18,16,22,0.13)');
  strokePts(ctx, loopPoints(0), 30, 'rgba(255,246,225,0.05)');
  // Patch repairs: darker rectangles of newer tarmac laid across the
  // road at seeded spots, with tar seams at their edges.
  const pr = mulberry32(9182);
  for (let i = 0; i < 7; i += 1) {
    const f = 0.04 + pr() * 0.92;
    const p = pointAt(mainPath, f * mainPath.length);
    const px = -16 + pr() * 10;
    const pw = 26 + pr() * 16;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.atan2(p.dy, p.dx));
    ctx.fillStyle = 'rgba(24,22,28,0.28)';
    ctx.fillRect(px, -TRACK_HALF_WIDTH + 5, pw, TRACK_HALF_WIDTH * 2 - 10);
    ctx.fillStyle = 'rgba(10,9,12,0.35)';
    ctx.fillRect(px, -TRACK_HALF_WIDTH + 5, 2.4, TRACK_HALF_WIDTH * 2 - 10);
    ctx.restore();
  }
  // Tyre marks at the apexes: two dark arcs per corner, inside the bend.
  for (const c of CORNERS) {
    if (c.frac === 0) continue;
    for (const lat of [-16, 14]) {
      strokePts(ctx, arcPoints(c.frac - 0.022, c.frac + 0.02, lat), 11, 'rgba(16,14,19,0.20)');
    }
  }
  // Edge lines and the dashed centre line.
  for (const lat of [-(TRACK_HALF_WIDTH - 4), TRACK_HALF_WIDTH - 4]) {
    const pts = [];
    for (let i = 0; i <= 90; i += 1) {
      const p = pointAt(mainPath, (i / 90) * mainPath.length);
      pts.push([p.x + -p.dy * lat, p.y + p.dx * lat]);
    }
    strokePts(ctx, pts, 2.6, 'rgba(247,234,210,0.55)');
  }
  ctx.setLineDash([16, 22]);
  strokePath(ctx, mainPath, 3, 'rgba(247,234,210,0.42)');
  ctx.setLineDash([]);
}
