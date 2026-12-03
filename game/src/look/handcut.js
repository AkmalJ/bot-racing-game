// handcut.js — the hand-cut deformer: where clean geometry goes to
// become a shape a person cut out with scissors. v8 gave every
// surface the right paper MATERIAL; what stayed wrong was the
// SILHOUETTES — compass ellipses, plotter-smooth ribbons, rings a
// machine would nest. LONGTHROW's shapes are none of that: they are
// blobs a hand drew once and cut once, wobbling at LOW frequency
// (two to four broad lobes per shape — a hand drifts, it does not
// buzz) with a whisper of fine scissor jitter on top.
//
// This module owns that deformation and nothing else. It consumes
// the paths and point lists the other modules already compute — the
// sim's geometry data is never touched — and returns displaced
// copies for the DRAWING only. Everything is seeded: same seed,
// same wobble, every frame, every capture.

import { mulberry32 } from './rng.js';

/**
 * A smooth periodic low-frequency field over u ∈ [0, 1): a few
 * seeded sine harmonics (1, 2, 3 cycles per loop by default),
 * normalised to [-1, 1]. This is the "hand drift" — broad lobes,
 * no buzz. Sample it by angle/2π for rings, by path fraction for
 * ribbons and edges.
 */
export function lobeField(seed, harmonics = [1, 2, 3]) {
  const rnd = mulberry32(seed);
  const terms = harmonics.map((h) => ({ h, a: 0.45 + rnd() * 0.75, p: rnd() * Math.PI * 2 }));
  const norm = terms.reduce((s, t) => s + t.a, 0) || 1;
  return (u) => {
    const uu = ((u % 1) + 1) % 1;
    let v = 0;
    for (const t of terms) v += t.a * Math.sin(uu * Math.PI * 2 * t.h + t.p);
    return v / norm;
  };
}

/**
 * Displace a CLOSED outline radially from a centre: each point is
 * pushed in/out along its direction from (cx, cy) by the lobe field
 * sampled at its angle, plus an optional fine jitter along the same
 * ray. Points are [x, y]; returns a new list.
 */
export function wobbleRadial(pts, cx, cy, { amp = 3, seed = 1, jitter = 0, harmonics } = {}) {
  const field = lobeField(seed, harmonics);
  const rnd = mulberry32(seed * 7 + 13);
  return pts.map(([x, y]) => {
    const dx = x - cx;
    const dy = y - cy;
    const len = Math.hypot(dx, dy) || 1;
    const a = Math.atan2(dy, dx);
    const d = field(a / (Math.PI * 2)) * amp + (rnd() - 0.5) * 2 * jitter;
    return [x + (dx / len) * d, y + (dy / len) * d];
  });
}

/**
 * Displace a point list along its local normals by the lobe field
 * sampled at index fraction, plus fine jitter. For ribbons, edges
 * and sheet outlines whose "out" is a normal, not a radius. Open
 * lists keep their endpoints' displacement (they are edges, not
 * joins) unless `pinEnds` is set.
 */
export function wobbleNormals(pts, { amp = 2, seed = 1, jitter = 0, closed = true, pinEnds = false } = {}) {
  const field = lobeField(seed);
  const rnd = mulberry32(seed * 13 + 7);
  const n = pts.length;
  return pts.map(([x, y], i) => {
    const p0 = pts[closed ? (i + n - 1) % n : Math.max(0, i - 1)];
    const p1 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    let tx = p1[0] - p0[0];
    let ty = p1[1] - p0[1];
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl; ty /= tl;
    const endPin = pinEnds && !closed && (i === 0 || i === n - 1) ? 0 : 1;
    const d = (field(i / n) * amp + (rnd() - 0.5) * 2 * jitter) * endPin;
    return [x + -ty * d, y + tx * d];
  });
}

/**
 * The point list of a hand-cut ellipse: `steps` points around
 * (cx, cy), each pushed radially by the lobe field + a breath of
 * jitter, so no two arcs of it agree about the centre. The list
 * carries its angle as a third element for callers that stroke
 * arc ranges (rims, crescents).
 */
export function ellipsePts(cx, cy, rx, ry, { seed = 1, amp = 2, jitter = 0.5, steps = 40 } = {}) {
  const field = lobeField(seed);
  const rnd = mulberry32(seed * 3 + 29);
  const pts = [];
  for (let i = 0; i < steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    const d = field(i / steps) * amp + (rnd() - 0.5) * 2 * jitter;
    const rr = 1 + d / ((rx + ry) / 2);
    pts.push([cx + Math.cos(a) * rx * rr, cy + Math.sin(a) * ry * rr, a]);
  }
  return pts;
}

/** Trace (not fill) a hand-cut ellipse path on ctx. */
export function handEllipsePath(ctx, cx, cy, rx, ry, opts = {}) {
  const pts = ellipsePts(cx, cy, rx, ry, opts);
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  return pts;
}

/**
 * Trace a hand-cut rounded rectangle: the four corner radii are
 * seeded UNEVEN (a hand rounds one corner more than another), the
 * perimeter is resampled, and every point is nudged along its
 * outward direction by the lobe field + fine jitter. Amp ~1px is a
 * whisper; 2px is a scissor cut. Caller fills/strokes.
 */
export function handRRPath(ctx, x, y, w, h, r, seed, amp = 0.9) {
  const rnd = mulberry32(seed);
  const radii = [0.78 + rnd() * 0.5, 0.78 + rnd() * 0.5, 0.78 + rnd() * 0.5, 0.78 + rnd() * 0.5]
    .map((f) => Math.min(r * f, w / 2, h / 2));
  const [rTL, rTR, rBR, rBL] = radii;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const raw = [];
  const corner = (ccx, ccy, a0, rC) => {
    for (let i = 0; i <= 3; i += 1) {
      const a = a0 + (i / 3) * (Math.PI / 2);
      raw.push([ccx + Math.cos(a) * rC, ccy + Math.sin(a) * rC]);
    }
  };
  const edge = (x0, y0, x1, y1) => {
    for (let i = 1; i <= 2; i += 1) raw.push([x0 + (x1 - x0) * (i / 3), y0 + (y1 - y0) * (i / 3)]);
  };
  // Clockwise from the top-left corner.
  corner(x + rTL, y + rTL, Math.PI, rTL);
  edge(x + rTL, y, x + w - rTR, y);
  corner(x + w - rTR, y + rTR, -Math.PI / 2, rTR);
  edge(x + w, y + rTR, x + w, y + h - rBR);
  corner(x + w - rBR, y + h - rBR, 0, rBR);
  edge(x + w - rBR, y + h, x + rBL, y + h);
  corner(x + rBL, y + h - rBL, Math.PI / 2, rBL);
  edge(x, y + h - rBL, x, y + rTL);
  const field = lobeField(seed + 5);
  const jrnd = mulberry32(seed * 11 + 3);
  const pts = raw.map(([px, py], i) => {
    let dx = px - cx;
    let dy = py - cy;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    const d = field(i / raw.length) * amp + (jrnd() - 0.5) * 2 * amp * 0.45;
    return [px + dx * d, py + dy * d];
  });
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.closePath();
  return pts;
}
