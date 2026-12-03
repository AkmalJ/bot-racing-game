// buoys.js — the racing buoy line around Magma Isle: little red,
// white and gold paper buoys riding the swell just off the shore,
// marking the water the way the kerbs mark the road. Each is a
// two-tone paper disc with its own shadow and a gel-pen glint, and
// one of them stands guard where the lava river meets the sea.

import { gelSquiggle } from '../look/paper.js';

/** Placed by measurement, v11: every buoy stands at least 124
 *  units from the racing line, which puts it a clear 13+ units
 *  beyond the sand sheet's widest wobble — in open sea, clear of
 *  the sand, the rocks and the boats' lanes. (The v10 list claimed
 *  this but a probe showed most of the ring at 80–99 units: on the
 *  apron, not in the water. The two north-strip buoys were dropped
 *  — that sea is a 25-unit strip with no honest room for a mark;
 *  its corners are covered by the NW and NE buoys instead.) */
export const BUOYS = [
  [128, 180], [93, 294], [82, 433], [122, 575], // the west line
  [215, 24], [950, 40], // the north corners
  [1075, 42], [1262, 229], [1280, 377], [1261, 567], // the east line ([1075,42] also clears the NE beach bulge sheet, which reaches past the shore outline there)
  [951, 700], [1150, 672], // the south line
  [60, 560], // the harbour mark
];

const PAINTS = ['#d64541', '#f2f0e9', '#f2c14e'];

function buoy(ctx, x, y, i) {
  // Shadow first, then the two-tone paper cap and its glint.
  ctx.fillStyle = 'rgba(30,19,10,0.30)';
  ctx.beginPath(); ctx.ellipse(x + 2.5, y + 3.5, 6.4, 3.4, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PAINTS[i % PAINTS.length];
  ctx.beginPath(); ctx.arc(x, y, 5.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PAINTS[(i + 1) % PAINTS.length];
  ctx.beginPath(); ctx.arc(x, y, 5.2, 0, Math.PI * 0.55, Math.PI * 1.45); ctx.fill();
  ctx.fillStyle = '#2c2622';
  ctx.beginPath(); ctx.arc(x, y - 1, 1.5, 0, Math.PI * 2); ctx.fill();
  gelSquiggle(ctx, x - 7, y + 6, 9, 0.15, 6600 + i, 0.5, 1.3);
}

export function drawBuoys(ctx) {
  BUOYS.forEach(([x, y], i) => buoy(ctx, x, y, i));
}
