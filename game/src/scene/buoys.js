// buoys.js — the racing buoy line around Magma Isle: little red,
// white and gold paper buoys riding the swell just off the shore,
// marking the water the way the kerbs mark the road. Each is a
// two-tone paper disc with its own shadow and a gel-pen glint, and
// one of them stands guard where the lava river meets the sea.

import { gelSquiggle } from '../look/paper.js';

/** Hand-placed off the probed shore: every buoy sits in open sea,
 *  clear of the sand, the rocks and the boats' lanes. */
export const BUOYS = [
  [128, 180], [118, 300], [126, 430], [150, 560], // the west line
  [420, 30], [700, 26], [950, 40], [1050, 120], // the north line
  [1238, 240], [1246, 400], [1230, 540], // the east line
  [700, 700], [950, 694], [1150, 672], // the south line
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
