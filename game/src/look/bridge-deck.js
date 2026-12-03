// bridge-deck.js — the bridge over the lava river is a strip of
// CORRUGATED CARDBOARD: tan board with drawn plank seams, fibre in
// the stock, corrugation ticks along its side face (scene/bridge-
// shadow.js), and a wide strip of TAPE hinging each end to the
// road — the collage's most honest piece of engineering. It curves,
// so every plank and rail offset uses the deck's own per-point
// normals. Cars cross on this; the deck's heat eats their tyres at
// +5.2% a second (the heat is the sim's; cardboard, bravely, holds).

import { BRIDGE_DECK } from '../track/lava-bridge.js';
import { openCurve, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { drawBridgeShadow, drawBridgeFace } from '../scene/bridge-shadow.js';
import { mulberry32 } from './rng.js';
import { tape, tiltFor } from './paper.js';
import { lobeField } from './handcut.js';

/** v9 — the deck's centreline wanders: a strip of cardboard cut by
 *  hand is never true, so every point is pushed along its normal by
 *  a broad lobe field (±1.7). bridge-shadow.js applies the SAME
 *  field (same seed, same u) to its shadow and face, so the whole
 *  span — board, shadow, corrugated edge — meanders as one piece. */
export const DECK_WOBBLE_SEED = 8183;
export function wobbleDeckPts(pts) {
  const field = lobeField(DECK_WOBBLE_SEED, [2, 3]);
  return pts.map((p, i) => {
    const u = pts.length > 1 ? i / (pts.length - 1) : 0;
    const d = field(u) * 1.7;
    return { ...p, x: p.x + p.nx * d, y: p.y + p.ny * d };
  });
}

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
  const pts = wobbleDeckPts(deckPoints());
  if (pts.length < 2) return;
  // Height first: the thrown paper shadow and support struts below.
  drawBridgeShadow(ctx);
  // Edge beams (the board's folded edges), then the cardboard
  // surface in two tan tones, with the dark wheel-worn bands every
  // crossing car has scuffed into the board.
  strokePts(ctx, pts, TRACK_HALF_WIDTH * 2 + 8, '#8a683c');
  strokePts(ctx, pts, TRACK_HALF_WIDTH * 2 - 4, '#b98f56');
  strokePts(ctx, pts, TRACK_HALF_WIDTH * 2 - 30, '#c49a62');
  for (const lat of [-14, 14]) {
    const band = pts.map((p) => ({ x: p.x + p.nx * lat, y: p.y + p.ny * lat }));
    strokePts(ctx, band, 10, 'rgba(80,55,25,0.25)');
  }
  // Cardboard fibre: short strokes combed along the board's run,
  // and a speckle of grit, so the surface is worked board.
  const brnd = mulberry32(9501);
  ctx.lineCap = 'round';
  for (let i = 0; i < 120; i += 1) {
    const p = pts[Math.floor(brnd() * pts.length)];
    const lat = (brnd() - 0.5) * (TRACK_HALF_WIDTH * 2 - 14);
    const x = p.x + p.nx * lat;
    const y = p.y + p.ny * lat;
    const len = 6 + brnd() * 13;
    ctx.strokeStyle = brnd() > 0.45 ? 'rgba(255,240,205,0.13)' : 'rgba(90,60,25,0.13)';
    ctx.lineWidth = 1.3 + brnd();
    ctx.beginPath();
    ctx.moveTo(x - -p.ny * len * 0.5, y - p.nx * len * 0.5);
    ctx.lineTo(x + -p.ny * len * 0.5, y + p.nx * len * 0.5);
    ctx.stroke();
  }
  for (let i = 0; i < 70; i += 1) {
    const p = pts[Math.floor(brnd() * pts.length)];
    const lat = (brnd() - 0.5) * (TRACK_HALF_WIDTH * 2 - 10);
    ctx.fillStyle = brnd() > 0.35 ? 'rgba(70,45,18,0.25)' : 'rgba(230,200,145,0.3)';
    ctx.beginPath();
    ctx.arc(p.x + p.nx * lat, p.y + p.ny * lat, 0.7 + brnd() * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  // Plank seams drawn across the board, following its curve —
  // pencil-dark lines where one board sheet meets the next. v9:
  // the planks are not one width (the hand cut them from scraps),
  // so the seams step irregularly, each seam's ends land a hair
  // uneven and the line itself skews a degree off square.
  ctx.strokeStyle = 'rgba(90,60,25,0.55)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  const seamRnd = mulberry32(9550);
  for (let i = 1 + Math.floor(seamRnd() * 2); i < pts.length - 1; i += 2 + Math.floor(seamRnd() * 3)) {
    const p = pts[i];
    const latA = -(TRACK_HALF_WIDTH - 5) + (seamRnd() - 0.5) * 3;
    const latB = (TRACK_HALF_WIDTH - 5) + (seamRnd() - 0.5) * 3;
    const skew = (seamRnd() - 0.5) * 3.4;
    ctx.moveTo(p.x + p.nx * latA + -p.ny * skew, p.y + p.ny * latA + p.nx * skew);
    ctx.lineTo(p.x + p.nx * latB + -p.ny * skew, p.y + p.ny * latB + p.nx * skew);
  }
  ctx.stroke();
  // Guard rails: pale paper strips riding both deck edges.
  for (const side of [-1, 1]) {
    const rail = pts.map((p) => ({ x: p.x + p.nx * side * (TRACK_HALF_WIDTH + 1), y: p.y + p.ny * side * (TRACK_HALF_WIDTH + 1) }));
    strokePts(ctx, rail, 3.4, '#f2e7cd');
  }
  // The side face, with its corrugation ticks.
  drawBridgeFace(ctx);
  // Tape hinges at both ends: wide tape strips across the board
  // where it meets the road, holding the whole span down — slapped
  // on by hand, so each sits a few degrees off the deck's line.
  for (const p of [pts[1], pts[pts.length - 2]]) {
    const ang = Math.atan2(p.ny, p.nx) + tiltFor(p.x * 3 + 1, p.y * 3, 0.085);
    tape(ctx, p.x, p.y, TRACK_HALF_WIDTH * 2 + 6, ang, 17);
  }
}
