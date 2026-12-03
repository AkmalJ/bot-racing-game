// volcano-shading.js — Mt Ember's light: a warm lit flank facing the
// westering sun, a dark eastern shadow flank, the broken crater rim
// with its inner shadow crescent and lit lip, and the smoke plume —
// soft overlapping puffs that lean east and thin as they rise. The
// ground's shape (bands, gullies, scorch) lives in volcano-terrain.js;
// the flows and crater lake live in volcano.js.

import { VOLCANO } from '../track/circuit-shape.js';
import { glowPool } from '../look/light-glow.js';

/** Flank light and shadow over the terrain bands. */
export function drawConeShading(ctx) {
  const { x, y, r } = VOLCANO;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r * 1.24, 0, Math.PI * 2); ctx.clip();
  // Facets: broad alternating light and shade wedges running from
  // the rim to the foot — the low-poly mountain trick that makes a
  // flat-shaded cone read as slopes instead of rings. Their angles
  // lean with the sun: the west faces catch more light.
  for (let i = 0; i < 10; i += 1) {
    const a0 = (i / 10) * Math.PI * 2 + 0.18;
    const a1 = ((i + 1) / 10) * Math.PI * 2 + 0.18;
    const mid = (a0 + a1) / 2;
    const westness = Math.max(0, -Math.cos(mid));
    const litFacet = i % 2 === 0;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, r * 1.16, a0, a1);
    ctx.closePath();
    ctx.fillStyle = litFacet
      ? `rgba(255,204,138,${0.028 + westness * 0.04})`
      : 'rgba(18,9,4,0.038)';
    ctx.fill();
  }
  // Lit west flank: a warm wash where the low sun catches the slope.
  const lit = ctx.createLinearGradient(x - r, y, x + r * 0.4, y);
  lit.addColorStop(0, 'rgba(255,196,120,0.30)');
  lit.addColorStop(0.55, 'rgba(255,196,120,0.04)');
  lit.addColorStop(1, 'rgba(255,196,120,0)');
  ctx.fillStyle = lit;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  glowPool(ctx, x - r * 0.55, y - r * 0.05, r * 0.95, '255,190,110', 0.10);
  // Shadow east flank: the slope falls away from the sun.
  const shade = ctx.createLinearGradient(x + r * 0.2, y, x + r, y);
  shade.addColorStop(0, 'rgba(16,10,18,0)');
  shade.addColorStop(1, 'rgba(16,10,18,0.46)');
  ctx.fillStyle = shade;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
  // The crater's own glow, spilling a little over the rim.
  glowPool(ctx, x, y, r * 0.62, '255,130,30', 0.20);
}

/** The crater's depth: an inner shadow crescent on the wall away
 *  from the sun, a lit lip where the sun catches the rim, and the
 *  broken rim arcs over both — so the bowl reads as a hole in the
 *  mountain, not a sticker on it. Drawn after the lake. */
export function drawCraterRim(ctx) {
  const { x, y } = VOLCANO;
  // Inner shadow crescent: the east wall of the bowl, in shade.
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, y, 37, 33, 0, 0, Math.PI * 2); ctx.clip();
  ctx.strokeStyle = 'rgba(14,6,3,0.52)';
  ctx.lineWidth = 12;
  ctx.beginPath(); ctx.ellipse(x - 2, y, 31, 27, 0, -1.05, 1.05); ctx.stroke();
  // A softer second step deeper into the bowl.
  ctx.strokeStyle = 'rgba(14,6,3,0.28)';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(x - 4, y, 25, 21, 0, -0.9, 0.9); ctx.stroke();
  ctx.restore();
  // Rim light: the west lip catches the low sun.
  ctx.strokeStyle = 'rgba(255,196,110,0.65)';
  ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.ellipse(x, y, 38, 34, 0, 2.35, 4.35); ctx.stroke();
  // Broken rim: dark arcs with gaps, so the crater reads as rock.
  ctx.strokeStyle = '#2e1f14';
  ctx.lineWidth = 7;
  for (const [a0, a1] of [[0.1, 1.5], [1.8, 3.4], [3.7, 5.1], [5.5, 6.1]]) {
    ctx.beginPath(); ctx.ellipse(x, y, 37, 33, 0, a0, a1); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,170,80,0.5)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(x, y, 33, 29, 0, 2.6, 4.4); ctx.stroke();
}

/** The plume: soft puffs rising and leaning east, thinning as they go. */
export function drawPlume(ctx, t) {
  const { x, y } = VOLCANO;
  for (let i = 0; i < 8; i += 1) {
    const f = i / 8;
    const sy = y - 26 - i * 17;
    const sx = x + Math.sin(t * 0.6 + i * 1.3) * 7 + i * i * 1.35;
    const r = 10 + i * 5.2;
    const g = ctx.createRadialGradient(sx, sy, r * 0.15, sx, sy, r);
    g.addColorStop(0, `rgba(240,235,226,${0.40 - f * 0.22})`);
    g.addColorStop(1, 'rgba(240,235,226,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
  }
}
