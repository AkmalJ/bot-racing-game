// paper.js — the paper-collage toolkit: how every surface in the
// game became a piece of cut or torn paper on a kraft desk. One
// grammar, shared by the world and the HUD alike:
//
//   · every sheet floats: a soft shadow, offset down-right (the one
//     light in the room), is drawn BEFORE the sheet it belongs to;
//   · torn edges are irregular (seeded jitter, never a compass line)
//     and show a pale paper core just inside the cut;
//   · the paper itself is fibrous: tiny light/dark fibre strokes
//     seeded per sheet, so no fill is ever one flat digital hex;
//   · pieces sit a degree or two off true, the way glued paper does;
//   · tape — translucent, fibre-streaked — holds the loose corners.
//
// Everything is seeded and pure: same seed, same sheet, every frame,
// every capture. No gradients that glow, no bloom: in a paper world
// brightness is a colour choice, not a lighting effect.

import { mulberry32 } from './rng.js';

/** The one shadow colour of the room: warm, soft, never black. */
export const PAPER_SHADOW = 'rgba(30,19,10,0.30)';
export const PAPER_CORE = 'rgba(253,247,231,0.65)';

/**
 * Jitter a point list into a hand-torn edge: each point nudged along
 * its local normal by smoothed seeded noise, so the edge wobbles
 * like torn fibre instead of buzzing like static. Points are [x, y].
 * The list is treated as closed when `closed` is true (the default
 * for sheet outlines); open ribbons pass false.
 */
export function tornPoints(pts, amp, seed, closed = true) {
  const rnd = mulberry32(seed);
  const n = pts.length;
  const raw = [];
  for (let i = 0; i < n; i += 1) raw.push(rnd() * 2 - 1);
  const sm = raw.map((v, i) => {
    const a = raw[(i + n - 1) % n];
    const b = raw[(i + 1) % n];
    return (a + v * 2 + b) / 4;
  });
  return pts.map(([x, y], i) => {
    const p0 = pts[(i + n - 1) % n];
    const p1 = pts[(i + 1) % n];
    let tx = p1[0] - p0[0];
    let ty = p1[1] - p0[1];
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl; ty /= tl;
    const j = sm[i] * amp;
    // Open ribbons keep their ends pinned (they join other sheets).
    const endPin = !closed && (i === 0 || i === n - 1) ? 0 : 1;
    return [x + -ty * j * endPin, y + tx * j * endPin];
  });
}

/** Trace a point list as a closed path (no fill/stroke). */
export function tracePts(ctx, pts) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
}

/**
 * Fill a traced path as a paper sheet: its soft offset shadow first
 * (two passes — a wide faint one, a tighter darker one — so the edge
 * of the shadow is soft the way a real cast shadow is), then the
 * sheet itself, then optionally the pale core line just inside the
 * torn edge. `trace(ctx)` must trace and close the path.
 */
export function fillSheet(ctx, trace, fill, opts = {}) {
  const dx = opts.dx ?? 5;
  const dy = opts.dy ?? 6;
  if (opts.shadow !== false) {
    ctx.save();
    ctx.translate(dx + 3, dy + 4);
    trace(ctx);
    ctx.fillStyle = 'rgba(30,19,10,0.13)';
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(dx, dy);
    trace(ctx);
    ctx.fillStyle = `rgba(30,19,10,${opts.shadowAlpha ?? 0.26})`;
    ctx.fill();
    ctx.restore();
  }
  trace(ctx);
  ctx.fillStyle = fill;
  ctx.fill();
  if (opts.core) {
    trace(ctx);
    ctx.strokeStyle = `rgba(253,247,231,${opts.coreAlpha ?? 0.5})`;
    ctx.lineWidth = opts.coreWidth ?? 1.5;
    ctx.stroke();
  }
}

/**
 * Stroke a traced ribbon as a paper strip: the strip's shadow swept
 * underneath first (same path, offset, dark), then the strip itself.
 * `trace(ctx)` traces the centreline path (open or closed).
 */
export function strokeSheet(ctx, trace, width, color, opts = {}) {
  if (opts.shadow !== false) {
    ctx.save();
    ctx.translate(opts.dx ?? 5, opts.dy ?? 6);
    trace(ctx);
    ctx.strokeStyle = `rgba(30,19,10,${opts.shadowAlpha ?? 0.22})`;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }
  trace(ctx);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

/**
 * Paper fibre: `count` tiny strokes scattered in a rect — half pale,
 * half dark, all short and near-horizontal the way laid paper fibres
 * run. The caller clips to the sheet first; this just fills a rect
 * region of fibre. Density is the material's identity: dense for
 * kraft and cardboard, sparse for smooth coloured stock.
 */
export function fibre(ctx, seed, x, y, w, h, count, alpha = 0.055) {
  const rnd = mulberry32(seed);
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i += 1) {
    const px = x + rnd() * w;
    const py = y + rnd() * h;
    const len = 2 + rnd() * 4.5;
    const a = (rnd() - 0.5) * 0.7;
    ctx.strokeStyle = rnd() > 0.5
      ? `rgba(255,252,240,${alpha * (0.6 + rnd() * 0.8)})`
      : `rgba(24,16,8,${alpha * (0.6 + rnd() * 0.8)})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len);
    ctx.stroke();
  }
}

/**
 * A strip of translucent tape, centred at (cx, cy), `w` long, turned
 * `ang` radians: warm amber, slightly torn ends, fibre streaks along
 * its length, and two faint fold lines. It reads at HUD scale and at
 * world scale (the bridge's hinges are this, bigger).
 */
export function tape(ctx, cx, cy, w, ang = 0, h = 13) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  const rnd = mulberry32(Math.round(cx * 7 + cy * 13 + w));
  ctx.beginPath();
  const hw = w / 2;
  ctx.moveTo(-hw, -h / 2 + (rnd() - 0.5) * 2);
  ctx.lineTo(hw, -h / 2 + (rnd() - 0.5) * 2);
  ctx.lineTo(hw - (rnd() * 2), h / 2 + (rnd() - 0.5) * 2);
  ctx.lineTo(-hw + (rnd() * 2), h / 2 + (rnd() - 0.5) * 2);
  ctx.closePath();
  ctx.fillStyle = 'rgba(240,217,155,0.52)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,252,238,0.5)';
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 4; i += 1) {
    const fy = -h / 2 + 2.5 + i * (h - 5) / 3;
    ctx.beginPath();
    ctx.moveTo(-hw + 3, fy + (rnd() - 0.5));
    ctx.lineTo(hw - 3, fy + (rnd() - 0.5));
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * A gel-pen squiggle: a short wavy white line, the way a hand draws
 * foam and sparkle on blue paper. Seeded phase, so it never shimmers.
 */
export function gelSquiggle(ctx, x, y, len, ang, seed, alpha = 0.75, width = 1.7) {
  const rnd = mulberry32(seed);
  const ph = rnd() * Math.PI * 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.strokeStyle = `rgba(250,253,250,${alpha})`;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const steps = 6;
  for (let i = 0; i <= steps; i += 1) {
    const px = -len / 2 + (i / steps) * len;
    const py = Math.sin(ph + (i / steps) * Math.PI * 2.2) * 1.9;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * A pencil ring: two thin strokes of the same ellipse, the second
 * offset a hair and drawn with a broken dash — a hand circling a
 * spot twice because once wasn't clear enough. Used for eruption
 * telegraphs and any other "marked by hand" circle.
 */
export function pencilEllipse(ctx, x, y, rx, ry, color, seed, width = 1.8) {
  const rnd = mulberry32(seed);
  for (let pass = 0; pass < 2; pass += 1) {
    const ox = (rnd() - 0.5) * 2.2;
    const oy = (rnd() - 0.5) * 2.2;
    ctx.strokeStyle = color;
    ctx.lineWidth = width - pass * 0.5;
    ctx.setLineDash([rx * (1.1 + rnd() * 0.9), rx * 0.22]);
    ctx.lineDashOffset = rnd() * rx;
    ctx.beginPath();
    ctx.ellipse(x + ox, y + oy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

/**
 * A small paper offcut: an irregular scrap polygon in `fill`, with
 * the standard sheet shadow and core edge — the loose bits of the
 * collage (rocks, crust plates, crowd dots' bigger cousins, landed
 * eruption boulders). `verts` is a count around radius `r`.
 */
export function paperChunk(ctx, x, y, r, seed, fill, opts = {}) {
  const rnd = mulberry32(seed);
  const n = opts.verts ?? 6;
  const squash = opts.squash ?? 0.8;
  const rot = opts.rot ?? (rnd() - 0.5) * 0.6;
  const pts = [];
  for (let i = 0; i < n; i += 1) {
    // v9: wider scissor variance — chunks were still a touch
    // regular, their vertices near-equally spaced and sized.
    const a = rot + (i / n) * Math.PI * 2 + (rnd() - 0.5) * 0.52;
    const d = r * (0.64 + rnd() * 0.55);
    pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d * squash]);
  }
  fillSheet(ctx, (c) => tracePts(c, pts), fill, {
    dx: 3, dy: 4, shadowAlpha: 0.24, core: opts.core ?? false,
  });
  return pts;
}

/** A tiny rotation for a placed piece, seeded by its position —
 *  glued paper is never quite square. ±1.2° by default. */
export function tiltFor(x, y, amp = 0.021) {
  const rnd = mulberry32(Math.round(x * 31 + y * 57) + 11);
  return (rnd() - 0.5) * 2 * amp;
}
