// paint.js — the painterly toolkit: how a flat vector fill becomes a
// PAINTED surface. The winners' scenes are never one hex per material
// — every surface carries variation at three scales at once: LARGE
// soft mottling (one coherent noise field, so the patches gather into
// masses the way real soil and water do), MEDIUM brush patches, and
// FINE speckle. Edges are never a clean vector line: blobs are
// irregular polygons filled with a radial gradient that dies before
// the edge, so every patch feathers out. Everything here is seeded
// and pure — same seed, same painting, every frame, every capture.

import { mulberry32 } from './rng.js';

/** '#rrggbb' → [r, g, b]. */
export function rgbOf(hex) {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

/** rgba() string from a hex colour and an alpha. */
export function rgba(hex, a) {
  const [r, g, b] = rgbOf(hex);
  return `rgba(${r},${g},${b},${a})`;
}

/** A hex colour scaled toward black (f < 1) or white (f > 1). */
export function shade(hex, f) {
  const c = rgbOf(hex).map((v) => (f < 1
    ? Math.round(v * f)
    : Math.round(v + (255 - v) * (f - 1))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

/** Deterministic 2-D value noise: a hash per lattice point, smooth
 *  bilinear blending between them, and fractal octaves on top. The
 *  returned field is a pure function of (x, y) — no state, no drift. */
export function makeNoise(seed) {
  const at = (ix, iy) => {
    let h = (seed >>> 0) ^ Math.imul(ix, 0x27d4eb2d) ^ Math.imul(iy, 0x165667b1);
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
    h ^= h >>> 13;
    return (h >>> 0) / 4294967296;
  };
  function noise(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const a = at(ix, iy);
    const b = at(ix + 1, iy);
    const c = at(ix, iy + 1);
    const d = at(ix + 1, iy + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }
  function fbm(x, y, oct = 4) {
    let v = 0;
    let amp = 0.5;
    let tot = 0;
    for (let o = 0; o < oct; o += 1) {
      v += amp * noise(x, y);
      tot += amp;
      x = x * 2.03 + 13.7;
      y = y * 1.97 + 7.31;
      amp *= 0.5;
    }
    return v / tot;
  }
  return { noise, fbm };
}

/** Trace an irregular closed blob: a circle whose radius wobbles by
 *  smoothed seeded noise, so the outline is hand-drawn, never round.
 *  `squash` flattens it vertically (in the rotated frame), `rot`
 *  turns the whole blob. Caller fills/strokes the traced path. */
export function blobPath(ctx, cx, cy, r, seed, wobble = 0.3, squash = 1, rot = 0) {
  const rnd = mulberry32(seed);
  const n = 10;
  const raw = [];
  for (let i = 0; i < n; i += 1) raw.push(rnd());
  const sm = raw.map((v, i) => (raw[(i + n - 1) % n] + v * 2 + raw[(i + 1) % n]) / 4);
  ctx.beginPath();
  for (let i = 0; i <= n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + (sm[i % n] - 0.5) * 2 * wobble);
    const lx = Math.cos(a) * rr;
    const ly = Math.sin(a) * rr * squash;
    const x = cx + lx * Math.cos(rot) - ly * Math.sin(rot);
    const y = cy + lx * Math.sin(rot) + ly * Math.cos(rot);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/** A soft painted patch: an irregular blob filled with a radial
 *  gradient that fades before the wobbled edge, so the patch melts
 *  into whatever it lies on instead of sitting there as a shape. */
export function softBlob(ctx, cx, cy, r, rgb, alpha, seed, squash = 1, rot = 0) {
  blobPath(ctx, cx, cy, r, seed, 0.3, squash, rot);
  const g = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r * 1.04);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(0.68, `rgba(${rgb},${alpha * 0.72})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fill();
}

/**
 * Paint a whole material inside a clipped region, at three scales.
 * `trace(ctx)` must trace (and close) the region's path; painting is
 * clipped to it. Tones are picked by ONE shared fbm field sampled at
 * each patch centre, so dark gathers with dark and light with light
 * — coherent masses, not confetti. `tones` is a list of rgb triples
 * ordered dark → light; the field value walks the list.
 * opts: { seed, region:{x,y,w,h}, tones, scale (field frequency),
 *   large:{count,rMin,rMax,alpha}, medium:{...}, fine:{count,rMin,
 *   rMax,alpha,tones?} } — any layer may be omitted.
 */
export function paintField(ctx, trace, opts) {
  const { seed, region, tones, scale = 0.006 } = opts;
  const field = makeNoise(seed);
  const rnd = mulberry32(seed * 7 + 1);
  const toneAt = (x, y, jitter) => {
    const v = Math.min(0.999, Math.max(0, field.fbm(x * scale, y * scale) + jitter));
    return tones[Math.floor(v * tones.length)];
  };
  ctx.save();
  trace(ctx);
  ctx.clip();
  for (const layer of ['large', 'medium']) {
    const L = opts[layer];
    if (!L) continue;
    for (let i = 0; i < L.count; i += 1) {
      const x = region.x + rnd() * region.w;
      const y = region.y + rnd() * region.h;
      const r = L.rMin + rnd() * (L.rMax - L.rMin);
      const tone = toneAt(x, y, (rnd() - 0.5) * 0.22);
      softBlob(ctx, x, y, r, tone, L.alpha * (0.7 + rnd() * 0.5), seed + i * 13 + (layer === 'medium' ? 5000 : 0), 0.55 + rnd() * 0.5, rnd() * Math.PI);
    }
  }
  if (opts.fine) {
    const F = opts.fine;
    const ftones = F.tones || tones;
    for (let i = 0; i < F.count; i += 1) {
      const x = region.x + rnd() * region.w;
      const y = region.y + rnd() * region.h;
      const tone = ftones[Math.floor(rnd() * ftones.length)];
      ctx.fillStyle = `rgba(${tone},${F.alpha * (0.6 + rnd() * 0.7)})`;
      ctx.beginPath();
      ctx.arc(x, y, F.rMin + rnd() * (F.rMax - F.rMin), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Speckle in clusters: `clusters` centres scattered over the region,
 *  each shedding `per` dots that thin out with distance — scrub,
 *  gravel beds, worn patches, the way real speckle actually grows. */
export function clusterSpeckle(ctx, seed, region, clusters, per, tones, rMin = 0.7, rMax = 1.9, spread = 13, alpha = 0.5) {
  const rnd = mulberry32(seed);
  for (let c = 0; c < clusters; c += 1) {
    const cx = region.x + rnd() * region.w;
    const cy = region.y + rnd() * region.h;
    for (let i = 0; i < per; i += 1) {
      const d = (rnd() + rnd()) * 0.5 * spread;
      const a = rnd() * Math.PI * 2;
      const tone = tones[Math.floor(rnd() * tones.length)];
      ctx.fillStyle = `rgba(${tone},${alpha * (0.5 + rnd() * 0.8)})`;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, rMin + rnd() * (rMax - rMin), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Short directional strokes with a slight curve — water currents,
 *  brushed steel, wind-combed grass. `angle` is the flow direction;
 *  each stroke wanders a little around it. Clipped by the caller. */
export function streaks(ctx, seed, region, count, tones, opt = {}) {
  const { lenMin = 8, lenMax = 22, width = 1.6, angle = 0, angleVar = 0.35, alpha = 0.16 } = opt;
  const rnd = mulberry32(seed);
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i += 1) {
    const x = region.x + rnd() * region.w;
    const y = region.y + rnd() * region.h;
    const a = angle + (rnd() - 0.5) * 2 * angleVar;
    const len = lenMin + rnd() * (lenMax - lenMin);
    const bend = (rnd() - 0.5) * len * 0.3;
    const tone = tones[Math.floor(rnd() * tones.length)];
    ctx.strokeStyle = `rgba(${tone},${alpha * (0.6 + rnd() * 0.8)})`;
    ctx.lineWidth = width * (0.7 + rnd() * 0.7);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + Math.cos(a) * len * 0.5 - Math.sin(a) * bend,
      y + Math.sin(a) * len * 0.5 + Math.cos(a) * bend,
      x + Math.cos(a) * len,
      y + Math.sin(a) * len,
    );
    ctx.stroke();
  }
}

/** Distance from a point to a polyline — the banks/crackle test. */
export function distToPolyline(x, y, pts) {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy || 1;
    const u = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / len2));
    const px = ax + dx * u - x;
    const py = ay + dy * u - y;
    const d = px * px + py * py;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}

/**
 * A jittered grid of irregular plate polygons over a region — the
 * crackle unit. Each cell's corners jitter independently, so
 * neighbouring plates never quite meet: the gaps ARE the seams, and
 * whatever the caller laid underneath shows through them. Returns
 * [{cx, cy, verts:[[x,y]...]}] for the caller to fill per-plate.
 */
export function plateCells(seed, x, y, w, h, cell) {
  const rnd = mulberry32(seed);
  const cols = Math.max(1, Math.round(w / cell));
  const rows = Math.max(1, Math.round(h / cell));
  const cw = w / cols;
  const ch = h / rows;
  const cells = [];
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < cols; i += 1) {
      const cx = x + (i + 0.5) * cw;
      const cy = y + (j + 0.5) * ch;
      const hw = cw * 0.5;
      const hh = ch * 0.5;
      const corner = (ox, oy) => [
        cx + ox + (rnd() - 0.5) * cw * 0.44,
        cy + oy + (rnd() - 0.5) * ch * 0.44,
      ];
      const verts = [
        corner(-hw, -hh), corner(0, -hh - ch * 0.06), corner(hw, -hh),
        corner(hw + cw * 0.06, 0), corner(hw, hh), corner(0, hh + ch * 0.06),
        corner(-hw, hh), corner(-hw - cw * 0.06, 0),
      ];
      cells.push({ cx, cy, verts });
    }
  }
  return cells;
}

/** Fill one plate, shrunk a touch toward its centroid so the seam
 *  gap widens: `inset` 0.88 leaves a hairline, 0.78 a clear crack. */
export function fillPlate(ctx, plate, inset = 0.86) {
  ctx.beginPath();
  plate.verts.forEach(([vx, vy], i) => {
    const x = plate.cx + (vx - plate.cx) * inset;
    const y = plate.cy + (vy - plate.cy) * inset;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fill();
}
