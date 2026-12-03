// coastline.js — the shore's character, drawn over the sand apron
// island.js lays down: a harbour cove bitten into the south-west
// shore with a wooden jetty, a wide beach bulge swelling off the
// north-east, and a rocky point in the north-west with shallows
// rocks standing in the water. The road never moves — this is the
// land around it learning to be a place instead of an oval. Foam
// lines are redrawn along each new edge so the water still meets
// the land honestly.

import { mulberry32 } from './rng.js';
import { stipple } from './grain.js';
import { softBlob } from './paint.js';

function foamArc(ctx, cx, cy, rx, ry, a0, a1, seed) {
  const rnd = mulberry32(seed);
  ctx.strokeStyle = 'rgba(240,246,240,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const steps = 26;
  for (let i = 0; i <= steps; i += 1) {
    if (rnd() < 0.3) continue;
    const a = a0 + (a1 - a0) * (i / steps);
    const rr = 1.0 + rnd() * 0.05;
    const px = cx + Math.cos(a) * rx * rr;
    const py = cy + Math.sin(a) * ry * rr;
    const tx = -Math.sin(a);
    const ty = Math.cos(a);
    const half = 4 + rnd() * 6;
    ctx.moveTo(px - tx * half, py - ty * half);
    ctx.lineTo(px + tx * half, py + ty * half);
  }
  ctx.stroke();
}

function shoreRock(ctx, x, y, r, seed) {
  const rnd = mulberry32(seed);
  ctx.fillStyle = 'rgba(15,20,20,0.35)';
  ctx.beginPath(); ctx.ellipse(x + 2, y + r * 0.5, r * 1.05, r * 0.32, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3f3831';
  ctx.beginPath();
  const n = 6;
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2 + rnd() * 0.5;
    const d = r * (0.7 + rnd() * 0.45);
    const px = x + Math.cos(a) * d;
    const py = y + Math.sin(a) * d * 0.78;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(226,196,150,0.28)';
  ctx.beginPath();
  ctx.moveTo(x, y - r * 0.55);
  ctx.lineTo(x - r * 0.5, y + r * 0.08);
  ctx.lineTo(x + r * 0.08, y + r * 0.26);
  ctx.closePath(); ctx.fill();
}

export function drawCoastline(ctx) {
  // — The north-east beach: a wide sand bulge swelling off the shore
  // beyond Summit Sweep. Its edge is a wobbling contour in the
  // island's own sand tones — a beach, not a pancake — with grain,
  // its own foam line, and rocks standing off its tip.
  const bNoise = (() => {
    const rnd = mulberry32(2027);
    const raw = [];
    for (let i = 0; i < 24; i += 1) raw.push(rnd());
    return raw.map((v, i) => 1 + (((raw[(i + 23) % 24] + v * 2 + raw[(i + 1) % 24]) / 4) - 0.5) * 0.16);
  })();
  ctx.beginPath();
  for (let i = 0; i <= 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    const px = 1102 + Math.cos(a) * 88 * bNoise[i % 24];
    const py = 108 + Math.sin(a) * 47 * bNoise[i % 24];
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = '#c2a266';
  ctx.fill();
  ctx.save();
  ctx.clip();
  stipple(ctx, 818, 1014, 61, 176, 94, 150, ['rgba(90,72,44,0.30)', 'rgba(240,220,170,0.36)'], 0.7, 1.8);
  ctx.fillStyle = 'rgba(211,175,116,0.55)';
  ctx.beginPath(); ctx.ellipse(1092, 100, 62, 30, -0.2, 0, Math.PI * 2); ctx.fill();
  // Dune shading: wind-built rises and hollows across the beach —
  // soft light and shade patches so the sand has form, not just fill.
  const drnd = mulberry32(2028);
  for (let i = 0; i < 9; i += 1) {
    const dx = 1030 + drnd() * 140;
    const dy = 70 + drnd() * 70;
    softBlob(ctx, dx, dy, 16 + drnd() * 22, drnd() > 0.5 ? '238,214,160' : '150,118,70', 0.16, 2030 + i, 0.5, drnd() * 3);
  }
  ctx.restore();
  foamArc(ctx, 1102, 108, 91, 50, -2.75, 0.45, 4242);
  shoreRock(ctx, 1188, 84, 8, 906);
  shoreRock(ctx, 1204, 104, 6, 907);

  // — The north-west rocky point: dark rocks standing on the shore
  // and out in the shallows, where the island shrugs into the sea.
  shoreRock(ctx, 232, 98, 15, 901);
  shoreRock(ctx, 256, 84, 10, 902);
  shoreRock(ctx, 210, 112, 9, 903);
  shoreRock(ctx, 192, 66, 7, 904);
  shoreRock(ctx, 268, 58, 6, 905);
  foamArc(ctx, 232, 92, 46, 24, 2.6, 5.6, 4243);

  // — The harbour cove: a bite of sea cut into the south-west shore,
  // deep water in the middle, foam lapping the land side, and a
  // wooden jetty reaching in from the southern bank.
  ctx.fillStyle = '#1d5766';
  ctx.beginPath(); ctx.ellipse(106, 488, 52, 34, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#173f4b';
  ctx.beginPath(); ctx.ellipse(100, 486, 36, 22, 0.15, 0, Math.PI * 2); ctx.fill();
  // Harbour water is painted too: a lit drift across the cove mouth
  // and a deep patch under the jetty's shade.
  softBlob(ctx, 118, 478, 26, '90,160,165', 0.20, 2041, 0.55, 0.4);
  softBlob(ctx, 92, 496, 20, '8,24,32', 0.25, 2042, 0.6, 0.2);
  foamArc(ctx, 106, 488, 54, 36, -1.25, 1.25, 4244);
  // Jetty: weathered planks on posts, angling into the cove.
  ctx.save();
  ctx.translate(126, 504);
  ctx.rotate(-0.18);
  ctx.fillStyle = 'rgba(15,12,8,0.3)';
  ctx.fillRect(-26, 2, 56, 9);
  ctx.fillStyle = '#6e5136';
  ctx.fillRect(-28, -4, 58, 9);
  ctx.strokeStyle = 'rgba(30,20,12,0.55)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath(); ctx.moveTo(-24 + i * 10, -4); ctx.lineTo(-24 + i * 10, 5); ctx.stroke();
  }
  ctx.fillStyle = '#4a3520';
  for (const px of [-24, 24]) ctx.fillRect(px, 3, 4, 7);
  ctx.restore();
}
