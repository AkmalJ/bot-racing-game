// volcano-terrain.js — Mt Ember's ground truth: concentric elevation
// bands with hand-broken edges (no perfect circles, so the cone stops
// reading as a disc), radial gullies running downhill between pale
// ridge lines, the ash-and-scorch stain the wind drags off the crater
// to the south-east, and the foothill rubble that blends the cone's
// base into the infield. volcano.js owns the cone's base gradient,
// flows and crater; volcano-shading.js owns the light; this module
// owns the shape of the ground itself.

import { VOLCANO } from '../track/circuit-shape.js';
import { mulberry32 } from '../look/rng.js';
import { blobPath } from '../look/paint.js';
import { fibre } from '../look/paper.js';

/** Smoothed per-angle radius noise for one band: 36 values around the
 *  circle, each the average of its neighbours, so edges wobble like a
 *  contour line instead of jittering like static. */
function edgeNoise(seed, amp) {
  const rnd = mulberry32(seed);
  const raw = [];
  for (let i = 0; i < 36; i += 1) raw.push(rnd());
  return raw.map((v, i) => {
    const a = raw[(i + 35) % 36];
    const b = raw[(i + 1) % 36];
    return 1 + (((a + v * 2 + b) / 4) - 0.5) * amp;
  });
}

/** A low-frequency lobe field: seven broad swells around the circle,
 *  smoothstep-interpolated — the mountain's footprint leans and
 *  bulges like a real one instead of rippling like a pond. Shared by
 *  every band, so the contours nest the way contour lines do. */
function lobeAt(seed) {
  const rnd = mulberry32(seed);
  const ctrl = [];
  for (let i = 0; i < 7; i += 1) ctrl.push(rnd() * 2 - 1);
  return (a) => {
    const u = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const pos = (u / (Math.PI * 2)) * 7;
    const i = Math.floor(pos) % 7;
    const f = pos - Math.floor(pos);
    const s = f * f * (3 - 2 * f);
    return ctrl[i] * (1 - s) + ctrl[(i + 1) % 7] * s;
  };
}
const LOBE = lobeAt(6006);

/** v9 — each band ALSO gets its own lobe field and its own centre
 *  drift, so the rings stop nesting like a machine's contour plot:
 *  every ring was cut from its own sheet by a hand that did not
 *  check the ring below. The per-band lobes are broad (five swells)
 *  and the drifts small (a few units, never more than half the
 *  narrowest band gap), so the stack still reads as one mountain. */
const BAND_FIELDS = [0, 1, 2, 3, 4, 5, 6].map((bi) => {
  const drnd = mulberry32(9200 + bi * 41);
  return {
    lobe: lobeAt(9100 + bi * 131),
    driftX: (drnd() - 0.5) * 6.4,
    driftY: (drnd() - 0.5) * 5.2,
  };
});

/** A band's centre: the old shared north-west lean, plus the band's
 *  own seeded drift (fuller at the base, tighter at the summit). */
function bandCentre(f, bi) {
  const { x, y } = VOLCANO;
  let cx = x - (1 - f) * 9;
  let cy = y - (1 - f) * 6;
  if (bi >= 0) {
    const bf = BAND_FIELDS[bi];
    const k = 1.15 - f * 0.45;
    cx += bf.driftX * k;
    cy += bf.driftY * k;
  }
  return [cx, cy];
}

/** A band's radius at angle `a`: shared lobe + the band's own lobe
 *  + its edge noise — the one formula the path and the scree share,
 *  so the grit lands on the ring it belongs to. */
function bandRadius(a, f, bi, noise) {
  const { r } = VOLCANO;
  let rr = r * f * (1 + LOBE(a) * 0.19 * (1.25 - f * 0.55));
  if (bi >= 0) rr *= 1 + BAND_FIELDS[bi].lobe(a) * 0.085 * (1.18 - f * 0.5);
  return rr * noise[(Math.round((a / (Math.PI * 2)) * 36) % 36 + 36) % 36];
}

function bandPath(ctx, cx, cy, r, noise) {
  ctx.beginPath();
  for (let i = 0; i <= 36; i += 1) {
    const a = (i / 36) * Math.PI * 2;
    const rr = r * noise[i % 36];
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr * 0.94;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/** A terrain band's path: the shared lobe field swells the base far
 *  more than the summit (a mountain is widest where it sprawls), the
 *  band's own lobe field (v9) makes its outline disagree with its
 *  neighbours', a breath of high-frequency noise breaks the edge,
 *  and each band drifts on its own centre so the rings are never
 *  concentric. `bi` is the band index, or -1 for the shared base. */
function terrainPath(ctx, f, seed, bi = -1) {
  const noise = edgeNoise(seed, 0.055);
  const [cx, cy] = bandCentre(f, bi);
  ctx.beginPath();
  for (let i = 0; i <= 48; i += 1) {
    const a = (i / 48) * Math.PI * 2;
    const rr = bandRadius(a, f, bi, noise);
    const px = cx + Math.cos(a) * rr;
    const py = cy + Math.sin(a) * rr * 0.94;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/** The cone's footprint path at radius factor `f` — shared with
 *  volcano.js so the base fill and the terrain bands wobble together
 *  and the mountain's outline is a contour, not a compass circle. */
export function coneFootprintPath(ctx, f, seed, amp) {
  terrainPath(ctx, f, seed);
}

// Elevation bands, outer to inner: uneven steps (real contour lines
// bunch where the slope steepens and spread where it eases), each a
// touch lighter and warmer than the last.
const BANDS = [
  { f: 1.0, fill: '#6e4526', seed: 4101 },
  { f: 0.905, fill: '#7c4f2a', seed: 4102 },
  { f: 0.775, fill: '#8a5a30', seed: 4103 },
  { f: 0.685, fill: '#995f33', seed: 4104 },
  { f: 0.545, fill: '#a86a38', seed: 4105 },
  { f: 0.45, fill: '#b77540', seed: 4106 },
  { f: 0.365, fill: '#c4824a', seed: 4107 },
];

export function drawTerrainBands(ctx) {
  BANDS.forEach((band, bi) => {
    // — The PAPER pass: each band is one torn ring of coloured stock
    // stacked on the ring below. Its shadow falls down-right onto
    // the lower ring BEFORE it is laid (outer rings are already on
    // the table), then the ring itself, its fibre, and the pale
    // core line along its torn lower edge. In this grammar the
    // layered cone is not a disc problem — it is the whole point.
    ctx.save();
    ctx.translate(4, 5);
    terrainPath(ctx, band.f, band.seed, bi);
    ctx.fillStyle = 'rgba(30,19,10,0.28)';
    ctx.fill();
    ctx.restore();
    terrainPath(ctx, band.f, band.seed, bi);
    ctx.fillStyle = band.fill;
    ctx.fill();
    const innerF = bi + 1 < BANDS.length ? BANDS[bi + 1].f : 0.30;
    const { r } = VOLCANO;
    const [cx, cy] = bandCentre(band.f, bi);
    const frnd = mulberry32(4300 + bi * 7);
    ctx.save();
    terrainPath(ctx, band.f, band.seed, bi);
    ctx.clip();
    fibre(ctx, 4600 + bi, cx - r * band.f, cy - r * band.f, r * band.f * 2, r * band.f * 2, 150, 0.05);
    // Scree: loose paper grit stippled along the band.
    const screeNoise = edgeNoise(band.seed, 0.055);
    for (let i = 0; i < 90; i += 1) {
      const a = frnd() * Math.PI * 2;
      const fr = innerF + (band.f - innerF) * frnd();
      const rr = bandRadius(a, fr, bi, screeNoise);
      ctx.fillStyle = frnd() > 0.5 ? 'rgba(30,19,10,0.35)' : 'rgba(240,220,175,0.3)';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.94, 0.7 + frnd() * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // The torn core along the ring's edge.
    terrainPath(ctx, band.f, band.seed, bi);
    ctx.strokeStyle = 'rgba(253,247,231,0.30)';
    ctx.lineWidth = 1.3;
    ctx.stroke();
  });
  drawGullies(ctx);
}

/** Gullies: tapered dark channels running downhill, with pale ridge
 *  strokes between them — rain and ash have worried this slope for a
 *  long time, and it shows. Their angles cluster the way real
 *  drainage does (never evenly spaced like wheel spokes), a few run
 *  deep and the rest stay shallow, and some give up halfway down. */
function drawGullies(ctx) {
  const { x, y, r } = VOLCANO;
  const rnd = mulberry32(777);
  const ANGLES = [0.25, 0.7, 1.45, 1.7, 2.3, 2.95, 3.6, 4.05, 4.35, 5.1, 5.55, 6.0];
  ANGLES.forEach((base, i) => {
    const deep = i % 3 === 0;
    const a = base + (rnd() - 0.5) * 0.22;
    const bend = (rnd() - 0.5) * 0.8;
    const rIn = r * (0.38 + rnd() * 0.14);
    const rOut = r * (deep ? 0.94 + rnd() * 0.08 : 0.62 + rnd() * 0.3);
    const rMid = (rIn + rOut) / 2;
    const aMid = a + bend * 0.5;
    const aOut = a + bend;
    const pIn = [x + Math.cos(a) * rIn, y + Math.sin(a) * rIn * 0.94];
    const pMid = [x + Math.cos(aMid) * rMid, y + Math.sin(aMid) * rMid * 0.94];
    const pOut = [x + Math.cos(aOut) * rOut, y + Math.sin(aOut) * rOut * 0.94];
    // Tapered quad strip: narrow at the rim, wide at the foot.
    const wS = deep ? 1.8 : 1.2;
    const wM = deep ? 4.4 : 2.8;
    const wE = deep ? 7.6 : 4.6;
    const perp = (p, ang, w) => [p[0] + Math.cos(ang + Math.PI / 2) * w, p[1] + Math.sin(ang + Math.PI / 2) * w];
    const lIn = perp(pIn, a, wS); const rInP = perp(pIn, a, -wS);
    const lMid = perp(pMid, aMid, wM); const prMid = perp(pMid, aMid, -wM);
    const lOut = perp(pOut, aOut, wE); const rOutP = perp(pOut, aOut, -wE);
    ctx.fillStyle = deep ? 'rgba(28,15,7,0.44)' : 'rgba(30,17,8,0.20)';
    ctx.beginPath();
    ctx.moveTo(lIn[0], lIn[1]);
    ctx.lineTo(lMid[0], lMid[1]);
    ctx.lineTo(lOut[0], lOut[1]);
    ctx.lineTo(rOutP[0], rOutP[1]);
    ctx.lineTo(prMid[0], prMid[1]);
    ctx.lineTo(rInP[0], rInP[1]);
    ctx.closePath();
    ctx.fill();
  });
  // Ridge highlights between the gullies.
  ctx.strokeStyle = 'rgba(255,206,148,0.09)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + 0.55;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.42);
    ctx.lineTo(x + Math.cos(a + 0.06) * r * 0.92, y + Math.sin(a + 0.06) * r * 0.86);
    ctx.stroke();
  }
}

/** Scorch: the dark stain the prevailing wind drags off the crater
 *  across the south-east flank and onto the infield beyond it. */
export function drawScorch(ctx) {
  const { x, y, r } = VOLCANO;
  const cx = x + r * 0.72;
  const cy = y + r * 0.52;
  const noise = edgeNoise(5150, 0.3);
  ctx.beginPath();
  for (let i = 0; i <= 28; i += 1) {
    const a = (i / 28) * Math.PI * 2;
    const rr = noise[i % 28] || 1;
    const px = cx + Math.cos(a) * r * 0.85 * rr;
    const py = cy + Math.sin(a) * r * 0.46 * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(30,17,8,0.30)';
  ctx.fill();
  // Two fainter streaks carried further downwind: flat dark scraps.
  blobPath(ctx, x + r * 1.3, y + r * 0.78, r * 0.42, 5151, 0.34, 0.4, 0.5);
  ctx.fillStyle = 'rgba(30,17,8,0.18)';
  ctx.fill();
  blobPath(ctx, x + r * 1.05, y + r * 1.05, r * 0.3, 5152, 0.34, 0.42, 0.9);
  ctx.fillStyle = 'rgba(30,17,8,0.15)';
  ctx.fill();
}

/** Foothills: soft dark rubble patches ringing the base at uneven
 *  distances, so the cone's foot is a place, not a circle edge. */
export function drawFoothills(ctx) {
  const { x, y, r } = VOLCANO;
  const rnd = mulberry32(3141);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.3 + rnd() * 0.35;
    const d = r * (1.04 + rnd() * 0.18);
    const px = x + Math.cos(a) * d;
    const py = y + Math.sin(a) * d * 0.94;
    const tone = i % 2 === 0 ? 'rgba(70,48,26,0.4)' : 'rgba(94,66,36,0.35)';
    blobPath(ctx, px, py, 36 + rnd() * 30, 3142 + i, 0.36, 0.55, a);
    ctx.fillStyle = tone;
    ctx.fill();
  }
}
