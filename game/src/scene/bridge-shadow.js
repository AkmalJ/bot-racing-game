// bridge-shadow.js — the deck's height, drawn before the deck itself:
// a soft shadow the bridge throws south-east onto the lava and banks
// below, the dark side face along its south-eastern edge, and two
// support struts that drop to the river banks. Without this pass the
// deck is a flat strip; with it, cars cross something tall.

import { BRIDGE_DECK } from '../track/lava-bridge.js';
import { openCurve, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';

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

export function drawBridgeShadow(ctx) {
  const pts = deckPoints();
  if (pts.length < 2) return;
  // The thrown shadow: the whole deck, offset down-light, soft and dark.
  const shifted = pts.map((p) => ({ x: p.x + 11, y: p.y + 16 }));
  strokePts(ctx, shifted, TRACK_HALF_WIDTH * 2 + 16, 'rgba(20,8,4,0.38)');
  strokePts(ctx, shifted, TRACK_HALF_WIDTH * 2 - 6, 'rgba(20,8,4,0.26)');
  // Support struts: two piers dropping from the deck to the banks,
  // drawn as tapered legs at the third-points of the span.
  ctx.strokeStyle = '#3d342a';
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

/** The side face: a dark band along the deck's south-east edge, drawn
 *  after the running surface so the deck keeps its thickness. */
export function drawBridgeFace(ctx) {
  const pts = deckPoints();
  if (pts.length < 2) return;
  // The deck runs NNE-SSW; its south-east edge faces (+nx, +ny) here.
  const face = pts.map((p) => ({ x: p.x + p.nx * (TRACK_HALF_WIDTH - 1) + 3.5, y: p.y + p.ny * (TRACK_HALF_WIDTH - 1) + 4.5 }));
  strokePts(ctx, face, 7, '#4c4438');
  const lip = pts.map((p) => ({ x: p.x + p.nx * (TRACK_HALF_WIDTH - 4) + 2, y: p.y + p.ny * (TRACK_HALF_WIDTH - 4) + 2.6 }));
  strokePts(ctx, lip, 2.2, 'rgba(240,220,180,0.5)');
}
