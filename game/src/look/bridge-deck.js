// bridge-deck.js — the steel deck over the lava river: a heat glow
// underneath, timber-brown edge beams, a grated steel running surface
// with cross-planks, and pale guard rails. The deck curves, so every
// plank and rail offset uses the deck's own per-point normals. Cars
// cross on this; the deck's heat eats their tyres at +5.2% a second.

import { BRIDGE_DECK } from '../track/lava-bridge.js';
import { openCurve, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { drawBridgeShadow, drawBridgeFace } from '../scene/bridge-shadow.js';
import { mulberry32 } from './rng.js';

/** Deck centreline points with a unit normal each, along the bridge curve. */
function deckPoints() {
  const raw = openCurve(BRIDGE_DECK, 22);
  return raw.map(([x, y], i) => {
    const a = raw[Math.max(0, i - 1)];
    const b = raw[Math.min(raw.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    return { x, y, nx: -dy / len, ny: dx / len };
  });
}

function strokePts(ctx, pts, width, color) {
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function drawBridgeDeck(ctx, t) {
  const pts = deckPoints();
  if (pts.length < 2) return;
  // Height first: the thrown shadow and support struts underneath.
  drawBridgeShadow(ctx);
  // Heat glow bleeding out from under the deck.
  const pulse = 0.75 + 0.25 * Math.sin(t * 2.4);
  strokePts(ctx, pts, TRACK_HALF_WIDTH * 2 + 30, `rgba(255,110,20,${0.28 * pulse})`);
  // Edge beams, then the steel surface in two darker tones, with the
  // wheel-polish bands every crossing car has burnished into it.
  strokePts(ctx, pts, TRACK_HALF_WIDTH * 2 + 8, '#6b4a2a');
  strokePts(ctx, pts, TRACK_HALF_WIDTH * 2 - 4, '#4c4438');
  strokePts(ctx, pts, TRACK_HALF_WIDTH * 2 - 30, '#59503f');
  for (const lat of [-14, 14]) {
    const band = pts.map((p) => ({ x: p.x + p.nx * lat, y: p.y + p.ny * lat }));
    strokePts(ctx, band, 10, 'rgba(22,17,12,0.28)');
  }
  // Brushed steel: short strokes combed along the deck's run and a
  // speckle of grit and rust flecks, so the surface is worked metal,
  // not a flat fill (look/paint.js technique, deck-local scatter).
  const brnd = mulberry32(9501);
  ctx.lineCap = 'round';
  for (let i = 0; i < 110; i += 1) {
    const p = pts[Math.floor(brnd() * pts.length)];
    const lat = (brnd() - 0.5) * (TRACK_HALF_WIDTH * 2 - 14);
    const x = p.x + p.nx * lat;
    const y = p.y + p.ny * lat;
    const len = 6 + brnd() * 13;
    ctx.strokeStyle = brnd() > 0.45 ? 'rgba(226,216,192,0.10)' : 'rgba(16,12,9,0.13)';
    ctx.lineWidth = 1.3 + brnd();
    ctx.beginPath();
    ctx.moveTo(x - -p.ny * len * 0.5, y - p.nx * len * 0.5);
    ctx.lineTo(x + -p.ny * len * 0.5, y + p.nx * len * 0.5);
    ctx.stroke();
  }
  for (let i = 0; i < 90; i += 1) {
    const p = pts[Math.floor(brnd() * pts.length)];
    const lat = (brnd() - 0.5) * (TRACK_HALF_WIDTH * 2 - 10);
    ctx.fillStyle = brnd() > 0.35 ? 'rgba(14,11,8,0.28)' : 'rgba(196,120,60,0.30)';
    ctx.beginPath();
    ctx.arc(p.x + p.nx * lat, p.y + p.ny * lat, 0.7 + brnd() * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  // Cross-planks: seams across the deck, following its curve.
  ctx.strokeStyle = 'rgba(24,20,16,0.5)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let i = 1; i < pts.length - 1; i += 3) {
    const p = pts[i];
    ctx.moveTo(p.x - p.nx * (TRACK_HALF_WIDTH - 5), p.y - p.ny * (TRACK_HALF_WIDTH - 5));
    ctx.lineTo(p.x + p.nx * (TRACK_HALF_WIDTH - 5), p.y + p.ny * (TRACK_HALF_WIDTH - 5));
  }
  ctx.stroke();
  // Guard rails riding both deck edges.
  for (const side of [-1, 1]) {
    const rail = pts.map((p) => ({ x: p.x + p.nx * side * (TRACK_HALF_WIDTH + 1), y: p.y + p.ny * side * (TRACK_HALF_WIDTH + 1) }));
    strokePts(ctx, rail, 3.4, '#e8ddc4');
  }
  // The side face last, so the deck keeps its thickness over the lava.
  drawBridgeFace(ctx);
}
