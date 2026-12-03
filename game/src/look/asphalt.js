// asphalt.js — the road surface: layered tarmac strokes, a fine grain
// of short dark ticks laid along the samples, pale edge lines, the
// dashed centre line, and — the part that makes it a race track — dark
// tyre marks burned into every corner apex by a season of braking.

import { mainPath, pointAt, CORNERS, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { strokePath } from './panel.js';
import { mulberry32 } from './rng.js';
import { blobPath } from './paint.js';
import { lobeField } from './handcut.js';
import { tracePts } from './paper.js';

/** v9 — the road's edges are hand-cut, not plotted: each edge has
 *  its own broad lobe field, so the ribbon's width BREATHES along
 *  the lap (a hand gluing a grey strip does not hold it to width).
 *  The centreline the cars follow is data and never moves — only
 *  the drawn edges wander, ±2.4 units at the widest. Kerbs import
 *  roadEdgeWobble so the glued strips ride the same wandering edge. */
const EDGE_AMP = 2.8;
const FIELD_L = lobeField(31001, [2, 3]);
const FIELD_R = lobeField(31002, [2, 3]);
export function roadEdgeWobble(u, side) {
  return (side > 0 ? FIELD_L(u) : FIELD_R(u)) * EDGE_AMP;
}

function edgeLat(u, side, base, ampScale = 1) {
  return side * base + roadEdgeWobble(u, side) * ampScale;
}

/** A filled ribbon polygon between two wobbled edge lines. */
function ribbonPath(ctx, base, ampScale, steps = 150) {
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const p = pointAt(mainPath, u * mainPath.length);
    const lat = edgeLat(u, 1, base, ampScale);
    pts.push([p.x + -p.dy * lat, p.y + p.dx * lat]);
  }
  for (let i = steps; i >= 0; i -= 1) {
    const u = i / steps;
    const p = pointAt(mainPath, u * mainPath.length);
    const lat = edgeLat(u, -1, base, ampScale);
    pts.push([p.x + -p.dy * lat, p.y + p.dx * lat]);
  }
  tracePts(ctx, pts);
}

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
  // The road is one big ribbon of warm grey paper: its sheet shadow
  // swept underneath first, then the shoulder sheet, then the
  // running sheet, then a slightly paler centre sheet — layered
  // stock, each step a real edge in the collage.
  ctx.save();
  ctx.translate(5, 6);
  strokePath(ctx, mainPath, TRACK_HALF_WIDTH * 2 + 16, 'rgba(30,19,10,0.28)');
  ctx.restore();
  // v9: the three sheets are filled ribbons between hand-cut edge
  // lines (ribbonPath), each layer's edges wandering a touch less
  // than the one below, the way stacked cuts drift apart.
  ribbonPath(ctx, TRACK_HALF_WIDTH + 7, 1);
  ctx.fillStyle = '#4a4442';
  ctx.fill();
  ribbonPath(ctx, TRACK_HALF_WIDTH, 0.92);
  ctx.fillStyle = '#5b5552';
  ctx.fill();
  ribbonPath(ctx, TRACK_HALF_WIDTH - 6, 0.8);
  ctx.fillStyle = '#655e59';
  ctx.fill();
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
  // Tyre marks at the apexes: charcoal pencil scribbles — each arc
  // drawn twice, a hair apart, so the line has a hand's wobble in it
  // instead of a plotter's smoothness.
  for (const c of CORNERS) {
    if (c.frac === 0) continue;
    for (const lat of [-16, 14]) {
      strokePts(ctx, arcPoints(c.frac - 0.022, c.frac + 0.02, lat - 1.6), 6, 'rgba(18,15,13,0.20)');
      strokePts(ctx, arcPoints(c.frac - 0.022, c.frac + 0.02, lat + 1.8), 6, 'rgba(18,15,13,0.16)');
    }
  }
  // The Serpent earns heavier rubber than anywhere else on the lap:
  // a second, darker pair of arcs laid wider through its five apexes,
  // where a season of cars has polished the racing line to a shine.
  const SERPENT = [0.483, 0.532, 0.575, 0.626, 0.676];
  for (const f of SERPENT) {
    for (const lat of [-17, 13]) {
      strokePts(ctx, arcPoints(f - 0.03, f + 0.026, lat - 2), 7, 'rgba(15,12,11,0.30)');
      strokePts(ctx, arcPoints(f - 0.03, f + 0.026, lat + 2.2), 7, 'rgba(15,12,11,0.24)');
    }
    for (const lat of [-25, 21]) {
      strokePts(ctx, arcPoints(f - 0.026, f + 0.02, lat), 8, 'rgba(15,12,11,0.15)');
    }
  }
  // Rubber marbles: the little balls of torn tyre that collect just
  // off the racing line at the Serpent's exits, on both aprons.
  const mrnd = mulberry32(4711);
  ctx.fillStyle = 'rgba(18,16,20,0.5)';
  for (const f of SERPENT) {
    for (let i = 0; i < 20; i += 1) {
      const ff = f + (mrnd() - 0.5) * 0.07;
      const lat = (mrnd() > 0.5 ? 1 : -1) * (53 + mrnd() * 21);
      const p = pointAt(mainPath, ff * mainPath.length);
      ctx.beginPath();
      ctx.arc(p.x + -p.dy * lat, p.y + p.dx * lat, 1.1 + mrnd() * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Tar cracks worrying the west climb: jagged dark seams stitched
  // across the tarmac where the hill moves in the heat.
  const crnd = mulberry32(881);
  ctx.strokeStyle = 'rgba(14,12,16,0.42)';
  ctx.lineWidth = 1.6;
  for (const f of [0.10, 0.145, 0.175]) {
    ctx.beginPath();
    for (let lat = -40; lat <= 40; lat += 10) {
      const p = pointAt(mainPath, f * mainPath.length);
      const jx = (crnd() - 0.5) * 7;
      const px = p.x + -p.dy * lat + p.dx * jx;
      const py = p.y + p.dx * lat + p.dy * jx;
      if (lat === -40) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  // — The PAINTED pass (look/paint.js): tarmac is not one material
  // poured in a day. Each corner carries its own tonal cast (some
  // resurfaced, some sun-bleached), the aggregate shows as fine
  // speckle along the whole lap, and oil has bloomed in soft dark
  // stains where cars sit and idle on the racing line.
  CORNERS.forEach((c, ci) => {
    if (c.frac === 0) return;
    const tone = ci % 2 === 0 ? 'rgba(16,15,20,0.075)' : 'rgba(214,205,185,0.055)';
    strokePts(ctx, arcPoints(c.frac - 0.032, c.frac + 0.032, 0), TRACK_HALF_WIDTH * 2 - 4, tone);
  });
  const ag = mulberry32(6001);
  for (let i = 0; i < 700; i += 1) {
    const p = mainPath.samples[Math.floor(ag() * n)];
    const lat = (ag() - 0.5) * (TRACK_HALF_WIDTH * 2 - 10);
    ctx.fillStyle = ag() > 0.42 ? 'rgba(12,11,15,0.30)' : 'rgba(205,198,182,0.20)';
    ctx.beginPath();
    ctx.arc(p.x + -p.dy * lat, p.y + p.dx * lat, 0.7 + ag() * 1.0, 0, Math.PI * 2);
    ctx.fill();
  }
  const og = mulberry32(6002);
  for (let i = 0; i < 10; i += 1) {
    const f = 0.03 + og() * 0.94;
    const p = pointAt(mainPath, f * mainPath.length);
    const lat = (og() - 0.5) * 22;
    // Oil stains as dark paper scraps, not soft digital blooms.
    blobPath(ctx, p.x + -p.dy * lat, p.y + p.dx * lat, 24 + og() * 16, 6100 + i, 0.34, 0.42, Math.atan2(p.dy, p.dx));
    ctx.fillStyle = `rgba(16,13,12,${0.10 + og() * 0.07})`;
    ctx.fill();
  }
  // Edge lines and the dashed centre line. The painted lines ride
  // the main sheet's wobbled edge, inset the same 4 units — a line
  // painted on a hand-cut strip wanders with the strip.
  for (const side of [-1, 1]) {
    const pts = [];
    for (let i = 0; i <= 90; i += 1) {
      const u = i / 90;
      const p = pointAt(mainPath, u * mainPath.length);
      const lat = side * (TRACK_HALF_WIDTH - 4) + roadEdgeWobble(u, side) * 0.92;
      pts.push([p.x + -p.dy * lat, p.y + p.dx * lat]);
    }
    strokePts(ctx, pts, 2.6, 'rgba(247,234,210,0.55)');
  }
  ctx.setLineDash([16, 22]);
  strokePath(ctx, mainPath, 3, 'rgba(247,234,210,0.42)');
  ctx.setLineDash([]);
}
