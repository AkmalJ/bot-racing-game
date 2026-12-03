// coastline.js — the shore's character, in paper: a wide beach
// bulge that is a second sand sheet glued over the island's edge
// (its own shadow, its own torn outline), a rocky point of grey
// paper chunks in the north-west shallows, and the harbour cove in
// the south-west — a bite of the sea sheet showing through, with a
// cardboard jetty reaching into it. The road never moves — this is
// the land around it learning to be a place instead of an oval.
// Foam here is the same gel pen as foam-edge.js.

import { mulberry32 } from './rng.js';
import { stipple } from './grain.js';
import { gelSquiggle, paperChunk, tornPoints, tracePts, fillSheet, fibre } from './paper.js';

function foamArc(ctx, cx, cy, rx, ry, a0, a1, seed) {
  const rnd = mulberry32(seed);
  const steps = 26;
  let k = 0;
  for (let i = 0; i <= steps; i += 1) {
    if (rnd() < 0.3) continue;
    const a = a0 + (a1 - a0) * (i / steps);
    const rr = 1.0 + rnd() * 0.05;
    const px = cx + Math.cos(a) * rx * rr;
    const py = cy + Math.sin(a) * ry * rr;
    gelSquiggle(ctx, px, py, 8 + rnd() * 7, a + Math.PI / 2, seed + (k += 1), 0.6, 1.6);
  }
}

function shoreRock(ctx, x, y, r, seed) {
  paperChunk(ctx, x, y, r, seed, '#57504e', { verts: 6, squash: 0.78 });
  // A pale cut face toward the light.
  ctx.fillStyle = 'rgba(240,226,196,0.35)';
  ctx.beginPath();
  ctx.moveTo(x, y - r * 0.55);
  ctx.lineTo(x - r * 0.5, y + r * 0.08);
  ctx.lineTo(x + r * 0.08, y + r * 0.26);
  ctx.closePath(); ctx.fill();
}

export function drawCoastline(ctx) {
  // — The north-east beach: a second sand sheet glued over the
  // shore beyond Summit Sweep, torn outline and sheet shadow, with
  // fibre, a paler top scrap, and rocks standing off its tip.
  const bNoise = (() => {
    const rnd = mulberry32(2027);
    const raw = [];
    for (let i = 0; i < 24; i += 1) raw.push(rnd());
    return raw.map((v, i) => 1 + (((raw[(i + 23) % 24] + v * 2 + raw[(i + 1) % 24]) / 4) - 0.5) * 0.16);
  })();
  const beachPts = [];
  for (let i = 0; i <= 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    beachPts.push([1102 + Math.cos(a) * 88 * bNoise[i % 24], 108 + Math.sin(a) * 47 * bNoise[i % 24]]);
  }
  const beach = tornPoints(beachPts, 2.4, 2029, true);
  fillSheet(ctx, (c) => tracePts(c, beach), '#dec084', { core: true, coreAlpha: 0.4 });
  ctx.save();
  tracePts(ctx, beach);
  ctx.clip();
  fibre(ctx, 2031, 1014, 61, 176, 94, 130, 0.06);
  stipple(ctx, 818, 1014, 61, 176, 94, 120, ['rgba(120,92,50,0.32)', 'rgba(250,238,205,0.4)'], 0.7, 1.8);
  ctx.fillStyle = 'rgba(232,205,151,0.6)';
  ctx.beginPath(); ctx.ellipse(1092, 100, 62, 30, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  foamArc(ctx, 1102, 108, 91, 50, -2.75, 0.45, 4242);
  shoreRock(ctx, 1188, 84, 8, 906);
  shoreRock(ctx, 1204, 104, 6, 907);
  shoreRock(ctx, 1152, 142, 5, 908);
  // — Beach dressing (v12): the bulge was the cover's plainest
  // shape, so it gets what a beach gets — a striped paper umbrella
  // on a stick (seeded tilt, sheet shadow first, per the grammar)
  // and a teal towel scrap glued beside it, both on the dry upper
  // reach, clear of the foam line.
  ctx.fillStyle = 'rgba(30,19,10,0.25)';
  ctx.beginPath(); ctx.ellipse(1067, 97, 17, 6, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(1062, 90);
  ctx.rotate(0.1);
  ctx.strokeStyle = '#6e4f2c';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, -2); ctx.stroke();
  for (let i = 0; i < 6; i += 1) {
    const a0 = Math.PI + (i / 6) * Math.PI;
    const a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    ctx.fillStyle = i % 2 ? '#f3e9d2' : '#c8452c';
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.arc(0, -2, 17, a0, a1);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  const towel = tornPoints([[1078, 116], [1100, 113], [1103, 126], [1081, 129]], 1.1, 2033, true);
  fillSheet(ctx, (c) => tracePts(c, towel), '#2e7f86', { core: true, coreAlpha: 0.35 });

  // — The north-west rocky point: grey paper chunks standing on
  // the shore and out in the shallows.
  shoreRock(ctx, 232, 98, 15, 901);
  shoreRock(ctx, 256, 84, 10, 902);
  shoreRock(ctx, 210, 112, 9, 903);
  shoreRock(ctx, 192, 66, 7, 904);
  shoreRock(ctx, 268, 58, 6, 905);
  foamArc(ctx, 232, 92, 46, 24, 2.6, 5.6, 4243);

  // — The harbour cove: the sea sheet showing through a bite in the
  // sand, in the sea's own deeper paper, foam lapping the land side.
  ctx.fillStyle = '#25607f';
  ctx.beginPath(); ctx.ellipse(106, 488, 52, 34, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c6e8f';
  ctx.beginPath(); ctx.ellipse(100, 486, 36, 22, 0.15, 0, Math.PI * 2); ctx.fill();
  foamArc(ctx, 106, 488, 54, 36, -1.25, 1.25, 4244);
  // Jetty: a strip of brown cardboard on little posts, angling in
  // from the southern bank, its shadow on the water.
  ctx.save();
  ctx.translate(126, 504);
  ctx.rotate(-0.18);
  ctx.fillStyle = 'rgba(30,19,10,0.30)';
  ctx.fillRect(-25, 4, 56, 9);
  ctx.fillStyle = '#8a6844';
  ctx.fillRect(-28, -4, 58, 9);
  ctx.strokeStyle = 'rgba(52,34,16,0.6)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath(); ctx.moveTo(-24 + i * 10, -4); ctx.lineTo(-24 + i * 10, 5); ctx.stroke();
  }
  ctx.fillStyle = '#5f452a';
  for (const px of [-24, 24]) ctx.fillRect(px, 3, 4, 7);
  ctx.restore();
}
