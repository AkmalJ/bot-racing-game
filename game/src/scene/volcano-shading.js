// volcano-shading.js — Mt Ember's modelling: terraced shade rings so
// the cone reads as a slope and not a disc, a warm lit flank facing
// the westering sun, a dark eastern shadow flank, a broken crater rim,
// and the smoke plume — soft overlapping puffs that lean east and
// thin as they rise. volcano.js owns the lava flows and crater lake;
// this module owns the light on the mountain.

import { VOLCANO } from '../track/circuit-shape.js';
import { glowPool } from '../look/light-glow.js';

/** Terraces + flank light/shadow over the cone's base gradient. */
export function drawConeShading(ctx) {
  const { x, y, r } = VOLCANO;
  // Terraced rings: alternating soft arcs stepping down the slope.
  for (let i = 0; i < 5; i += 1) {
    const rr2 = r * (0.86 - i * 0.15);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(38,24,14,0.27)' : 'rgba(235,200,150,0.13)';
    ctx.lineWidth = 7 - i * 0.8;
    ctx.beginPath(); ctx.arc(x, y, rr2, 0.15, Math.PI * 1.75); ctx.stroke();
  }
  // Lit west flank: a warm wedge where the low sun catches the slope.
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  const lit = ctx.createLinearGradient(x - r, y, x + r * 0.4, y);
  lit.addColorStop(0, 'rgba(255,196,120,0.42)');
  lit.addColorStop(0.55, 'rgba(255,196,120,0.05)');
  lit.addColorStop(1, 'rgba(255,196,120,0)');
  ctx.fillStyle = lit;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  // Shadow east flank: the slope falls away from the sun.
  const shade = ctx.createLinearGradient(x + r * 0.2, y, x + r, y);
  shade.addColorStop(0, 'rgba(16,10,18,0)');
  shade.addColorStop(1, 'rgba(16,10,18,0.46)');
  ctx.fillStyle = shade;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  // Radial shading streaks: gullies running down from the rim.
  ctx.strokeStyle = 'rgba(30,18,10,0.16)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i += 1) {
    const a = (i / 9) * Math.PI * 2 + 0.35;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.34, y + Math.sin(a) * r * 0.34);
    ctx.lineTo(x + Math.cos(a + 0.12) * r * 0.96, y + Math.sin(a + 0.12) * r * 0.96);
    ctx.stroke();
  }
  ctx.restore();
  // The crater's own glow, spilling a little over the rim.
  glowPool(ctx, x, y, r * 0.62, '255,130,30', 0.20);
}

/** Broken rim: dark arcs with gaps, so the crater reads as rock. */
export function drawCraterRim(ctx) {
  const { x, y } = VOLCANO;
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
