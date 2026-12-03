// sea.js — the water around Magma Isle, as the collage's bottom
// layer: the scene sits on a KRAFT DESK (warm brown board, dense
// fibre, a few darker scuffs), and the sea is one big sheet of blue
// construction paper laid on it — torn edges all round, its shadow
// on the desk, darker torn wave-strips glued across it, and white
// gel-pen squiggles for the sparkle a hand adds last. Drawn in
// screen space before the camera transform, so the stage framing is
// the same in every shot: wide or zoomed, you are looking at a
// paper world pinned to a board.

import { mulberry32 } from './rng.js';
import { fibre, tornPoints, tracePts, fillSheet, gelSquiggle } from './paper.js';
import { wobbleNormals } from './handcut.js';

const SEA_PAPER = '#2c6e8f';
const SEA_DEEP = '#25607f';
const SEA_LIT = '#3a7fa6';
const KRAFT = '#a1763f';

/** The sea sheet's outline: the scene rect, inset a hand's width,
 *  sampled along its perimeter so the torn edge can wobble. v9: the
 *  perimeter first drifts on a broad lobe field (±5 along its
 *  normals — the sheet was cut to the desk, not measured to it),
 *  then the finer torn jitter goes on top. */
function sheetPoints(rect) {
  const pts = [];
  const inset = 11;
  const step = 64;
  for (let x = rect.x + inset; x < rect.x + rect.w - inset; x += step) pts.push([x, rect.y + inset]);
  pts.push([rect.x + rect.w - inset, rect.y + inset]);
  for (let y = rect.y + inset; y < rect.y + rect.h - inset; y += step) pts.push([rect.x + rect.w - inset, y]);
  pts.push([rect.x + rect.w - inset, rect.y + rect.h - inset]);
  for (let x = rect.x + rect.w - inset; x > rect.x + inset; x -= step) pts.push([x, rect.y + rect.h - inset]);
  pts.push([rect.x + inset, rect.y + rect.h - inset]);
  for (let y = rect.y + rect.h - inset; y > rect.y + inset; y -= step) pts.push([rect.x + inset, y]);
  const drifted = wobbleNormals(pts, { amp: 5, seed: 1205, closed: true });
  return tornPoints(drifted, 4.2, 1201, true);
}

/** Torn wave strips: short wavy ribbons of a second blue, glued
 *  across the sheet in broken runs with gaps between them — the
 *  collage's way of drawing currents. Full-width unbroken bands
 *  would read as ruled lines, so no strip spans the whole sea. */
function waveStrip(ctx, rect, seed, yFrac, tone, alpha) {
  const rnd = mulberry32(seed);
  const runs = 3;
  for (let run = 0; run < runs; run += 1) {
    const x0 = rect.x - 10 + (rect.w + 20) * ((run + rnd() * 0.14) / runs);
    const x1 = rect.x - 10 + (rect.w + 20) * ((run + 0.55 + rnd() * 0.2) / runs);
    const y = rect.y + rect.h * yFrac + (rnd() - 0.5) * 22;
    const top = [];
    const bot = [];
    const steps = 5;
    for (let i = 0; i <= steps; i += 1) {
      const x = x0 + (x1 - x0) * (i / steps);
      const wob = Math.sin(i * 1.7 + seed + run * 2.1) * 8 + (rnd() - 0.5) * 7;
      top.push([x, y + wob]);
      bot.push([x, y + wob + 13 + rnd() * 12]);
    }
    const pts = tornPoints([...top, ...bot.reverse()], 2.2, seed + run * 7 + 5, true);
    ctx.save();
    ctx.globalAlpha = alpha;
    tracePts(ctx, pts);
    ctx.fillStyle = tone;
    ctx.fill();
    ctx.restore();
  }
}

export function drawSea(ctx, rect) {
  // The desk: flat kraft board with dense fibre and scuff marks.
  ctx.fillStyle = KRAFT;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  const scuff = mulberry32(1199);
  ctx.fillStyle = 'rgba(70,45,20,0.10)';
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.ellipse(rect.x + scuff() * rect.w, rect.y + scuff() * rect.h, 30 + scuff() * 70, 14 + scuff() * 26, scuff() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  fibre(ctx, 1200, rect.x, rect.y, rect.w, rect.h, 700, 0.075);
  // The sea sheet itself, torn edges out, shadow on the desk.
  const sheet = sheetPoints(rect);
  fillSheet(ctx, (c) => tracePts(c, sheet), SEA_PAPER, { dx: 6, dy: 7, shadowAlpha: 0.30, core: true, coreAlpha: 0.35 });
  // Inside the sheet: fibre, then the glued wave strips, clipped
  // to the sheet so no strip ever crosses the torn edge.
  ctx.save();
  tracePts(ctx, sheet);
  ctx.clip();
  fibre(ctx, 1203, rect.x, rect.y, rect.w, rect.h, 520, 0.05);
  waveStrip(ctx, rect, 1211, 0.16, SEA_DEEP, 0.55);
  waveStrip(ctx, rect, 1212, 0.38, SEA_LIT, 0.35);
  waveStrip(ctx, rect, 1213, 0.55, SEA_DEEP, 0.5);
  waveStrip(ctx, rect, 1214, 0.74, SEA_DEEP, 0.55);
  waveStrip(ctx, rect, 1215, 0.88, SEA_LIT, 0.3);
  // Gel-pen sparkle: sparse white squiggles, the hand's last pass.
  const sp = mulberry32(1216);
  for (let i = 0; i < 30; i += 1) {
    gelSquiggle(ctx, rect.x + 20 + sp() * (rect.w - 40), rect.y + 16 + sp() * (rect.h - 32),
      9 + sp() * 13, (sp() - 0.5) * 0.5, 1300 + i, 0.5, 1.5);
  }
  ctx.restore();
}
