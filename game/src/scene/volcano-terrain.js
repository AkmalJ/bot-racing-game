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
import { softPatch } from '../look/grain.js';
import { blobPath, shade, makeNoise } from '../look/paint.js';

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
 *  more than the summit (a mountain is widest where it sprawls), a
 *  breath of high-frequency noise breaks the edge, and lower bands
 *  drift a few units north-west so the rings are never concentric. */
function terrainPath(ctx, f, seed) {
  const { x, y, r } = VOLCANO;
  const noise = edgeNoise(seed, 0.05);
  const cx = x - (1 - f) * 9;
  const cy = y - (1 - f) * 6;
  ctx.beginPath();
  for (let i = 0; i <= 48; i += 1) {
    const a = (i / 48) * Math.PI * 2;
    const rr = r * f * (1 + LOBE(a) * 0.19 * (1.25 - f * 0.55)) * noise[i % 36];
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
  { f: 1.0, fill: '#4a3320', seed: 4101 },
  { f: 0.905, fill: '#553b24', seed: 4102 },
  { f: 0.775, fill: '#63452a', seed: 4103 },
  { f: 0.685, fill: '#715231', seed: 4104 },
  { f: 0.545, fill: '#84643c', seed: 4105 },
  { f: 0.45, fill: '#957448', seed: 4106 },
  { f: 0.365, fill: '#a37c4f', seed: 4107 },
];

export function drawTerrainBands(ctx) {
  BANDS.forEach((band, bi) => {
    terrainPath(ctx, band.f, band.seed);
    ctx.fillStyle = band.fill;
    ctx.fill();
    // — The PAINTED pass for this band (look/paint.js): a flat ring
    // of one hex becomes a slope of many small brush facets — irregular
    // rock-tone polygons whose lightness follows the west sun and a
    // shared noise field — finished with scree speckle along the
    // contour. Clipped to the band, so facets never spill downhill.
    const innerF = bi + 1 < BANDS.length ? BANDS[bi + 1].f : 0.30;
    const { x, y, r } = VOLCANO;
    const cx = x - (1 - band.f) * 9;
    const cy = y - (1 - band.f) * 6;
    const field = makeNoise(4200 + bi);
    const frnd = mulberry32(4300 + bi * 7);
    ctx.save();
    terrainPath(ctx, band.f, band.seed);
    ctx.clip();
    for (let i = 0; i < 46; i += 1) {
      const a = frnd() * Math.PI * 2;
      const fr = innerF + (band.f - innerF) * (0.10 + frnd() * 0.80);
      const rr = r * fr * (1 + LOBE(a) * 0.19 * (1.25 - fr * 0.55));
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr * 0.94;
      const west = Math.max(0, -Math.cos(a));
      const nv = field.fbm(px * 0.02, py * 0.02);
      const f = 0.70 + nv * 0.58 + west * 0.16 + (frnd() - 0.5) * 0.10;
      blobPath(ctx, px, py, 8 + frnd() * 15, 4400 + bi * 100 + i, 0.42, 0.62, a + 1.2);
      ctx.fillStyle = frnd() > 0.86 ? 'rgba(111,97,86,0.6)' : shade(band.fill, f);
      ctx.globalAlpha = 0.78;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    // Brush strokes combed along the contour: short curved dabs
    // following the slope's grain, dark in the hollows, pale on the
    // shoulders — the visible hand of the painter over the facets.
    ctx.lineCap = 'round';
    for (let i = 0; i < 42; i += 1) {
      const a = frnd() * Math.PI * 2;
      const fr = innerF + (band.f - innerF) * (0.08 + frnd() * 0.84);
      const rr = r * fr * (1 + LOBE(a) * 0.19 * (1.25 - fr * 0.55));
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr * 0.94;
      const ta = a + Math.PI / 2;
      const len = 7 + frnd() * 11;
      ctx.strokeStyle = frnd() > 0.48 ? 'rgba(26,16,8,0.20)' : 'rgba(240,214,165,0.16)';
      ctx.lineWidth = 1.8 + frnd() * 1.6;
      ctx.beginPath();
      ctx.moveTo(px - Math.cos(ta) * len * 0.5, py - Math.sin(ta) * len * 0.5 * 0.94);
      ctx.quadraticCurveTo(px, py, px + Math.cos(ta) * len * 0.5, py + Math.sin(ta) * len * 0.5 * 0.94);
      ctx.stroke();
    }
    // Scree: loose grit stippled along the whole band.
    for (let i = 0; i < 110; i += 1) {
      const a = frnd() * Math.PI * 2;
      const fr = innerF + (band.f - innerF) * frnd();
      const rr = r * fr * (1 + LOBE(a) * 0.19 * (1.25 - fr * 0.55));
      ctx.fillStyle = frnd() > 0.5 ? 'rgba(30,19,10,0.4)' : 'rgba(238,214,170,0.32)';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.94, 0.7 + frnd() * 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    terrainPath(ctx, band.f, band.seed);
    ctx.strokeStyle = 'rgba(28,17,9,0.15)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // A catch of low sun on each contour's west shoulder.
    ctx.beginPath();
    ctx.ellipse(x - (1 - band.f) * 9, y - (1 - band.f) * 6, r * band.f * 0.99, r * band.f * 0.93, 0, 2.35, 4.35);
    ctx.strokeStyle = 'rgba(255,210,150,0.08)';
    ctx.lineWidth = 3;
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
  ctx.fillStyle = 'rgba(24,13,7,0.26)';
  ctx.fill();
  // Two fainter streaks carried further downwind.
  softPatch(ctx, x + r * 1.3, y + r * 0.78, r * 0.42, r * 0.17, 0.5, 'rgba(24,13,7,0.16)');
  softPatch(ctx, x + r * 1.05, y + r * 1.05, r * 0.3, r * 0.13, 0.9, 'rgba(24,13,7,0.13)');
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
    const tone = i % 2 === 0 ? 'rgba(56,38,22,0.38)' : 'rgba(76,54,31,0.33)';
    softPatch(ctx, px, py, 36 + rnd() * 30, 20 + rnd() * 15, a, tone);
  }
}
