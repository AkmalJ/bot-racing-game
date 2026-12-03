// volcano-shading.js — what passes for light on a paper mountain:
// there is no gradient wash in a collage, so the cone's shading is
// the rings themselves (volcano-terrain.js). What remains here is
// the crater's depth — a dark paper crescent glued inside the bowl's
// east wall, a pale cut lip on the west rim, the broken rim arcs —
// and the smoke plume: flat torn puffs of pale grey paper, each with
// its little shadow, leaning east as they rise. The ground's shape
// lives in volcano-terrain.js; the flows and crater lake live in
// volcano.js.

import { VOLCANO } from '../track/circuit-shape.js';
import { blobPath } from '../look/paint.js';
import { ellipsePts } from '../look/handcut.js';

/** v9 — the crater does not sit on the cone's axis: a hand gluing a
 *  paper bowl onto a paper mountain puts it a few units off, and
 *  its outline is a wobbled cut, not an ellipse. volcano.js draws
 *  the bowl and lake on THIS centre with THIS outline seed, so the
 *  rim arcs below land on the same hand-cut edge. */
export const CRATER_DX = 4.5;
export const CRATER_DY = -2.5;
export const CRATER_SEED = 515;
export const CRATER_AMP = 2.3;

/** Stroke the arc range [a0, a1] of a wobbled ellipse point list. */
function strokeArcRange(ctx, pts, a0, a1) {
  ctx.beginPath();
  let pen = false;
  for (const [px, py, a] of pts) {
    if (a >= a0 && a <= a1) {
      if (!pen) { ctx.moveTo(px, py); pen = true; } else ctx.lineTo(px, py);
    }
  }
  ctx.stroke();
}

/** Flank light: in paper, none — the stacked rings carry the form.
 *  Kept as a named pass so render order stays honest. */
export function drawConeShading(ctx) {
  const { x, y, r } = VOLCANO;
  // One flat translucent shade scrap on the east flank: a piece of
  // smoke-grey tissue glued over the rings, the collage's shadow.
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r * 1.02, 0, Math.PI * 2); ctx.clip();
  blobPath(ctx, x + r * 0.52, y + r * 0.1, r * 0.62, 4211, 0.3, 1.15, 0.4);
  ctx.fillStyle = 'rgba(40,22,10,0.13)';
  ctx.fill();
  ctx.restore();
}

/** The crater's depth: an inner shadow crescent on the wall away
 *  from the light, a pale cut lip where the rim catches it, and the
 *  broken rim arcs over both — so the bowl reads as a hole in the
 *  mountain, not a sticker on it. Drawn after the lake. */
export function drawCraterRim(ctx) {
  const { x, y } = VOLCANO;
  const cx = x + CRATER_DX;
  const cy = y + CRATER_DY;
  // The bowl's hand-cut outline, shared with volcano.js's lake.
  const rim = ellipsePts(cx, cy, 37, 33, { seed: CRATER_SEED, amp: CRATER_AMP, jitter: 0.55, steps: 44 });
  // Inner shadow crescent: a dark paper sliver inside the east wall,
  // following the same wobble a few units in.
  const inner = ellipsePts(cx - 2, cy, 31, 27, { seed: CRATER_SEED, amp: CRATER_AMP * 0.85, jitter: 0.5, steps: 44 });
  ctx.strokeStyle = 'rgba(24,12,5,0.55)';
  ctx.lineWidth = 11;
  strokeArcRange(ctx, inner, 0, 1.05);
  strokeArcRange(ctx, inner, Math.PI * 2 - 1.05, Math.PI * 2);
  const inner2 = ellipsePts(cx - 4, cy, 25, 21, { seed: CRATER_SEED, amp: CRATER_AMP * 0.7, jitter: 0.45, steps: 44 });
  ctx.strokeStyle = 'rgba(24,12,5,0.3)';
  ctx.lineWidth = 6;
  strokeArcRange(ctx, inner2, 0, 0.9);
  strokeArcRange(ctx, inner2, Math.PI * 2 - 0.9, Math.PI * 2);
  // Rim light: the west lip is a pale cut edge.
  const lip = ellipsePts(cx, cy, 38, 34, { seed: CRATER_SEED, amp: CRATER_AMP, jitter: 0.55, steps: 44 });
  ctx.strokeStyle = 'rgba(253,240,205,0.7)';
  ctx.lineWidth = 2.6;
  strokeArcRange(ctx, lip, 2.35, 4.35);
  // Broken rim: dark arcs with gaps, so the crater reads as rock —
  // here, as torn dark paper chunks along the rim.
  ctx.strokeStyle = '#33200f';
  ctx.lineWidth = 7;
  for (const [a0, a1] of [[0.1, 1.5], [1.8, 3.4], [3.7, 5.1], [5.5, 6.1]]) {
    strokeArcRange(ctx, rim, a0, a1);
  }
  ctx.strokeStyle = 'rgba(255,170,80,0.55)';
  ctx.lineWidth = 2.2;
  const glow = ellipsePts(cx, cy, 33, 29, { seed: CRATER_SEED, amp: CRATER_AMP * 0.9, jitter: 0.5, steps: 44 });
  strokeArcRange(ctx, glow, 2.6, 4.4);
}

/** The plume: small torn puffs of smoke-grey paper rising and
 *  leaning east, overlapping into one column — irregular outlines,
 *  no per-puff shadow (a stack of shadowed discs reads as a toy,
 *  not smoke), thinning and greying as they go. */
export function drawPlume(ctx, t) {
  const { x, y } = VOLCANO;
  for (let i = 0; i < 9; i += 1) {
    const f = i / 9;
    const sy = y - 22 - i * 13.5;
    const sx = x + Math.sin(t * 0.6 + i * 1.3) * 5 + i * i * 1.1 + Math.sin(i * 2.4) * 4;
    const r = 7.5 + i * 3.1;
    blobPath(ctx, sx, sy, r, 4300 + i, 0.58, 0.7 + (i % 4) * 0.13, i * 0.9);
    ctx.fillStyle = `rgba(${216 - Math.round(f * 14)},${211 - Math.round(f * 14)},${202 - Math.round(f * 12)},${0.92 - f * 0.34})`;
    ctx.fill();
  }
}
