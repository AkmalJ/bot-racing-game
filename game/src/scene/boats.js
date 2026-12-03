// boats.js — the island's water traffic, cut from paper: a fishing
// boat riding at anchor in the harbour cove and a small launch
// working the west shore, each a little brown-paper hull with a
// cream cabin, a gel-pen wake spreading behind it, and one warm
// lamp dot — paper boats on a paper sea.

import { gelSquiggle } from '../look/paper.js';

function boat(ctx, x, y, ang, scale, lampOn) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(scale, scale);
  // Wake: two gel-pen Vs astern.
  gelSquiggle(ctx, -21, -6, 17, 0.5, 6101, 0.55, 1.5);
  gelSquiggle(ctx, -21, 6, 17, -0.5, 6102, 0.55, 1.5);
  gelSquiggle(ctx, -26, 0, 15, 0, 6103, 0.35, 1.3);
  // The hull's paper shadow on the water.
  ctx.fillStyle = 'rgba(30,19,10,0.28)';
  ctx.beginPath(); ctx.ellipse(3, 5, 17, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  // Hull: brown paper with a paler gunwale strip.
  ctx.fillStyle = '#6b4a2c';
  ctx.beginPath();
  ctx.moveTo(-14, -5);
  ctx.lineTo(10, -5);
  ctx.lineTo(16, 0);
  ctx.lineTo(10, 5);
  ctx.lineTo(-14, 5);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a6844';
  ctx.fillRect(-14, -5, 26, 2.2);
  // Cabin and a fisherman silhouette.
  ctx.fillStyle = '#efe6cf';
  ctx.fillRect(-4, -3.4, 8, 6.8);
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(-4, -3.4, 8, 2);
  ctx.fillStyle = '#241a10';
  ctx.beginPath(); ctx.arc(-9, -1, 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-10.4, 0.6, 2.8, 3.6);
  if (lampOn) {
    ctx.fillStyle = '#ffb52e';
    ctx.beginPath(); ctx.arc(6.5, -4.6, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

/** The harbour ferry: a longer hull, two cabin blocks, a funnel,
 *  and a wake that takes a while to settle — it crosses the west
 *  on its way between the mainland and the cove. */
function ferry(ctx, x, y, ang) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  // The wake: a fan of gel-pen Vs trailing well astern.
  for (let i = 0; i < 5; i += 1) {
    gelSquiggle(ctx, -34 - i * 13, -5 - i * 2.2, 16 - i, 0.42, 6201 + i, 0.5 - i * 0.07, 1.5);
    gelSquiggle(ctx, -34 - i * 13, 5 + i * 2.2, 16 - i, -0.42, 6211 + i, 0.5 - i * 0.07, 1.5);
  }
  gelSquiggle(ctx, -30, 0, 20, 0, 6221, 0.4, 1.4);
  ctx.fillStyle = 'rgba(30,19,10,0.28)';
  ctx.beginPath(); ctx.ellipse(3, 5, 30, 9, 0, 0, Math.PI * 2); ctx.fill();
  // Hull: dark red paper, a pale waterline strip, a square stern.
  ctx.fillStyle = '#7e2a30';
  ctx.beginPath();
  ctx.moveTo(-26, -7); ctx.lineTo(16, -7); ctx.lineTo(27, 0); ctx.lineTo(16, 7); ctx.lineTo(-26, 7);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2f0e9';
  ctx.fillRect(-26, -7, 44, 2.4);
  // Two cabin blocks and the funnel.
  ctx.fillStyle = '#efe6cf';
  ctx.fillRect(-16, -4.6, 13, 9.2);
  ctx.fillRect(2, -4.6, 11, 9.2);
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(-16, -4.6, 13, 2); ctx.fillRect(2, -4.6, 11, 2);
  ctx.fillStyle = '#23202b';
  ctx.fillRect(-24, -3, 5, 6);
  ctx.fillStyle = '#d64541';
  ctx.fillRect(-24, -3, 5, 2);
  ctx.fillStyle = '#ffb52e';
  ctx.beginPath(); ctx.arc(20, -5.4, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawBoats(ctx) {
  // At anchor in the cove, bow to the breeze.
  boat(ctx, 92, 470, 0.5, 0.92, true);
  // Working the west shore, heading south with its wake behind.
  boat(ctx, 54, 396, Math.PI / 2 + 0.15, 1.05, true);
  // The ferry crossing the west, bow north for the mainland.
  ferry(ctx, 128, 290, -Math.PI / 2 + 0.1);
  // A launch running down the east coast, outside the buoy line.
  boat(ctx, 1224, 320, Math.PI / 2 - 0.12, 1.0, true);
  // A fisherman anchored in the south bight, lamp on.
  boat(ctx, 1080, 668, -2.2, 0.95, true);
}
