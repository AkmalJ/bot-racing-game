// bridge-shadow.js — the deck's height, drawn before the deck itself:
// a soft shadow the bridge throws south-east onto the lava and banks
// below, the dark side face along its south-eastern edge, and two
// support struts that drop to the river banks. Without this pass the
// deck is a flat strip; with it, cars cross something tall.

import { BRIDGE_DECK } from '../track/lava-bridge.js';
import { openCurve, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { lobeField } from '../look/handcut.js';

function deckPoints() {
  const raw = openCurve(BRIDGE_DECK, 22);
  const pts = raw.map(([x, y], i) => {
    const a = raw[Math.max(0, i - 1)];
    const b = raw[Math.min(raw.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    return { x, y, nx: -dy / len, ny: dx / len };
  });
  // v9: the same hand-cut meander the deck itself uses (seed 8183,
  // ±1.7 along the normal — mirrored here because bridge-deck.js
  // imports this module, not the other way round), so the shadow
  // and the corrugated face wander WITH the board they belong to.
  const field = lobeField(8183, [2, 3]);
  return pts.map((p, i) => {
    const u = pts.length > 1 ? i / (pts.length - 1) : 0;
    const d = field(u) * 1.7;
    return { ...p, x: p.x + p.nx * d, y: p.y + p.ny * d };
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

export function drawBridgeShadow(ctx) {
  const pts = deckPoints();
  if (pts.length < 2) return;
  // The thrown shadow: the whole span as a paper shadow, offset
  // down-right at the room's one offset, onto the lava below.
  const shifted = pts.map((p) => ({ x: p.x + 8, y: p.y + 11 }));
  strokePts(ctx, shifted, TRACK_HALF_WIDTH * 2 + 16, 'rgba(30,19,10,0.20)');
  strokePts(ctx, shifted, TRACK_HALF_WIDTH * 2 - 6, 'rgba(30,19,10,0.24)');
  // Support struts: two cardboard piers dropping from the deck to
  // the banks, at the third-points of the span.
  ctx.strokeStyle = '#7c5c33';
  ctx.lineCap = 'round';
  for (const f of [0.32, 0.68]) {
    const p = pts[Math.floor(f * (pts.length - 1))];
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + 7, p.y + 15);
    ctx.stroke();
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(p.x + 7, p.y + 14);
    ctx.lineTo(p.x + 9, p.y + 19);
    ctx.stroke();
  }
}

/** The side face: the board's corrugated edge along its south-east
 *  side — a darker tan band with the corrugation ticks drawn in,
 *  so the span reads as thick board, not a printed strip. */
export function drawBridgeFace(ctx) {
  const pts = deckPoints();
  if (pts.length < 2) return;
  // The deck runs NNE-SSW; its south-east edge faces (+nx, +ny) here.
  const face = pts.map((p) => ({ x: p.x + p.nx * (TRACK_HALF_WIDTH - 1) + 3.5, y: p.y + p.ny * (TRACK_HALF_WIDTH - 1) + 4.5 }));
  strokePts(ctx, face, 7, '#8a683c');
  // Corrugation ticks: short dark strokes across the face, spaced
  // along the span — the fluting of the cardboard, drawn in pencil.
  ctx.strokeStyle = 'rgba(70,45,16,0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 1; i < face.length; i += 1) {
    const p = face[i];
    ctx.moveTo(p.x - p.nx * 3, p.y - p.ny * 3);
    ctx.lineTo(p.x + p.nx * 3, p.y + p.ny * 3);
  }
  ctx.stroke();
  const lip = pts.map((p) => ({ x: p.x + p.nx * (TRACK_HALF_WIDTH - 4) + 2, y: p.y + p.ny * (TRACK_HALF_WIDTH - 4) + 2.6 }));
  strokePts(ctx, lip, 2.2, 'rgba(250,238,205,0.55)');
}
