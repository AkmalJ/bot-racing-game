// sky-bits.js — the two small things in the air over the sea: a
// pair of paper gulls riding the wind off the west shore, and the
// island's little paper plane doing a slow circuit of the east
// coast with a pennant banner strung behind it. Cut-paper shapes
// with the room's shadow, kept over the water and out of the race's
// way — dressing, not traffic.

import { tiltFor } from '../look/paper.js';

function gull(ctx, x, y, s, seed) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tiltFor(x, y, 0.2));
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(30,19,10,0.18)';
  ctx.beginPath(); ctx.ellipse(3, 5, 9, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2c2622';
  ctx.lineWidth = 1.9;
  ctx.lineCap = 'round';
  // Two wing arcs meeting at the body — the oldest bird in drawing.
  ctx.beginPath();
  ctx.moveTo(-9, 1.5);
  ctx.quadraticCurveTo(-4.5, -3.5, 0, 0.5);
  ctx.quadraticCurveTo(4.5, -3.5, 9, 1.5);
  ctx.stroke();
  ctx.restore();
}

function plane(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.5 + tiltFor(x, y, 0.05));
  // The banner first: a cream strip on a string, three pennants.
  ctx.strokeStyle = 'rgba(40,30,24,0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-6, 2); ctx.quadraticCurveTo(-24, 8, -40, 5); ctx.stroke();
  const cols = ['#ef476f', '#ffd23f', '#4cc9f0'];
  for (let i = 0; i < 3; i += 1) {
    const bx = -16 - i * 9;
    const by = 5.5 + Math.sin(i * 0.9) * 1.6;
    ctx.fillStyle = cols[i];
    ctx.beginPath();
    ctx.moveTo(bx - 3.4, by); ctx.lineTo(bx + 3.4, by); ctx.lineTo(bx, by + 6);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(247,234,210,0.95)';
  ctx.fillRect(-41, 3.4, 34, 3.4);
  // The dart itself: a folded paper triangle with a shadow crease.
  ctx.fillStyle = 'rgba(30,19,10,0.20)';
  ctx.beginPath(); ctx.moveTo(4, 3); ctx.lineTo(15, 6); ctx.lineTo(3, 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f7ead2';
  ctx.beginPath();
  ctx.moveTo(14, 0); ctx.lineTo(-7, -4.5); ctx.lineTo(-2, 0); ctx.lineTo(-7, 4.5);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(120,100,70,0.5)';
  ctx.beginPath();
  ctx.moveTo(14, 0); ctx.lineTo(-2, 0); ctx.lineTo(-7, 4.5);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawSkyBits(ctx) {
  gull(ctx, 148, 128, 1.15, 1);
  gull(ctx, 96, 196, 0.9, 2);
  plane(ctx, 1152, 178);
}
