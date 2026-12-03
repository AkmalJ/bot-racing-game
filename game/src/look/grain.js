// grain.js — deterministic surface grain: seeded stipple dots and
// short strokes laid inside a rect or the caller's current clip. Real
// surfaces are never one flat colour; every big fill in the game gets
// a pass of this so light and texture break it up. All scatter comes
// from mulberry32, so a staged frame never wobbles between captures.

import { mulberry32 } from './rng.js';

/** Stipple: `count` tiny dots in a rect, colours cycled from `tones`. */
export function stipple(ctx, seed, x, y, w, h, count, tones, rMin = 0.7, rMax = 2.1) {
  const rnd = mulberry32(seed);
  for (let i = 0; i < count; i += 1) {
    ctx.fillStyle = tones[i % tones.length];
    ctx.beginPath();
    ctx.arc(x + rnd() * w, y + rnd() * h, rMin + rnd() * (rMax - rMin), 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Strokes: `count` short dashes at random angles — grass tufts, foam
 *  flecks, water sparkle, depending on the caller's colours/lengths. */
export function dashScatter(ctx, seed, x, y, w, h, count, color, lenMin = 4, lenMax = 10, width = 1.6) {
  const rnd = mulberry32(seed);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  for (let i = 0; i < count; i += 1) {
    const px = x + rnd() * w;
    const py = y + rnd() * h;
    const a = rnd() * Math.PI * 2;
    const len = lenMin + rnd() * (lenMax - lenMin);
    ctx.moveTo(px, py);
    ctx.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len);
  }
  ctx.stroke();
}

/** Soft patch: one big low-alpha ellipse — the mottling unit for soil,
 *  basalt and worn tarmac. */
export function softPatch(ctx, x, y, rx, ry, rot, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

let grainPattern = null;
/** A tileable paper-grain pattern, generated once from a seeded
 *  source so every frame (and every staged capture) gets the same
 *  sheet of paper. The dusk pass lays it over the scene only. */
export function paperGrain(ctx) {
  if (grainPattern) return grainPattern;
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  const img = g.createImageData(256, 256);
  const rnd = mulberry32(99);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 112 + Math.floor(rnd() * 72);
    img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  grainPattern = ctx.createPattern(c, 'repeat');
  return grainPattern;
}
