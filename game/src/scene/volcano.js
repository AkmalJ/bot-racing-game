// volcano.js — Mt Ember itself, drawn as a place and not a blob: a
// cone whose ground is modelled by volcano-terrain.js (irregular
// elevation bands, gullies, scorch, foothills), lit by
// volcano-shading.js, with three lava flows running down from the
// rim — the eastern one feeds the river — and a glowing crater lake
// with its own crust plates inside a broken, shadowed rim. Its name
// is lettered on the southern flank, clear of the road.

import { VOLCANO } from '../track/circuit-shape.js';
import { textOnWorld } from '../look/panel.js';
import { CREAM, FONT_UI } from '../look/palette.js';
import { mulberry32 } from '../look/rng.js';
import { blobPath } from '../look/paint.js';
import { drawConeShading, drawCraterRim, drawPlume, CRATER_DX, CRATER_DY, CRATER_SEED, CRATER_AMP } from './volcano-shading.js';
import { handEllipsePath } from '../look/handcut.js';
import { drawTerrainBands, drawScorch, drawFoothills, coneFootprintPath } from './volcano-terrain.js';

export function drawVolcano(ctx, t) {
  const { x, y, r } = VOLCANO;
  // Foothill apron: a wide dark paper skirt under the cone — the
  // bottom sheet of the mountain stack, torn edge out, so the cone
  // sits IN the island's collage instead of floating over it.
  blobPath(ctx, x, y, r * 1.24, 4098, 0.14, 0.94, 0.2);
  ctx.fillStyle = 'rgba(74,50,28,0.42)';
  ctx.fill();
  // Cone base: one flat sheet of the darkest ring stock, laid on
  // the same wobbling footprint the terrain bands use, so the
  // mountain's outline is a contour line, not a compass circle.
  // Its shadow is the bands' job (each ring shadows the next).
  ctx.fillStyle = '#6e4526';
  coneFootprintPath(ctx, 1.05, 4099, 0.17);
  ctx.fill();
  // The ground itself: elevation bands with broken contour edges and
  // gullies, then the light on them, then the scorch the wind drags
  // south-east, then the foothill rubble softening the base.
  drawTerrainBands(ctx);
  drawConeShading(ctx);
  drawScorch(ctx);
  drawFoothills(ctx);
  // Lava flows from the rim: east (feeds the river), south, north-west.
  // Each is a filled ribbon sampled along its curve — wide where it
  // spills, narrow where it thins, edges wobbling — because a stroked
  // round-cap line reads as a pipe and a ribbon reads as melt.
  for (const [ang, len, w, seed] of [[0.32, 0.98, 13, 61], [1.35, 0.82, 9, 62], [-2.25, 0.74, 8, 63]]) {
    const gx = x + Math.cos(ang) * r * 0.3;
    const gy = y + Math.sin(ang) * r * 0.3;
    const ex = x + Math.cos(ang) * r * len;
    const ey = y + Math.sin(ang) * r * len;
    const mx = x + Math.cos(ang + 0.22) * r * len * 0.55;
    const my = y + Math.sin(ang + 0.22) * r * len * 0.55;
    const frnd = mulberry32(seed);
    const wobRaw = [];
    for (let i = 0; i <= 8; i += 1) wobRaw.push(0.85 + frnd() * 0.35);
    // v9: the width wobble is SMOOTHED (a flow swells and thins in
    // reaches, not per segment) and the whole ribbon MEANDERS —
    // each sample pushed sideways by a slow seeded wave that grows
    // downhill, the way a hand draws a stream without a ruler.
    const wob = wobRaw.map((v, i) => {
      const a = wobRaw[Math.max(0, i - 1)];
      const b = wobRaw[Math.min(8, i + 1)];
      return (a + v * 2 + b) / 4;
    });
    const meanderPhase = frnd() * Math.PI * 2;
    const meanderAmp = 2.6 + frnd() * 1.6;
    const ribbon = (scale) => {
      const left = [];
      const right = [];
      for (let i = 0; i <= 8; i += 1) {
        const t = i / 8;
        const bx = (1 - t) * (1 - t) * gx + 2 * (1 - t) * t * mx + t * t * ex;
        const by = (1 - t) * (1 - t) * gy + 2 * (1 - t) * t * my + t * t * ey;
        let tx = 2 * (1 - t) * (mx - gx) + 2 * t * (ex - mx);
        let ty = 2 * (1 - t) * (my - gy) + 2 * t * (ey - my);
        const tl = Math.hypot(tx, ty) || 1;
        tx /= tl; ty /= tl;
        const meander = Math.sin(t * 4.4 + meanderPhase) * meanderAmp * t;
        const px = bx + -ty * meander;
        const py = by + tx * meander;
        const profile = 0.5 + 0.62 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62);
        const hw = w * profile * wob[i] * scale;
        left.push([px + -ty * hw, py + tx * hw]);
        right.push([px - -ty * hw, py - tx * hw]);
      }
      ctx.beginPath();
      left.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      right.reverse().forEach(([px, py]) => ctx.lineTo(px, py));
      ctx.closePath();
    };
    // The flow's paper shadow, then its torn strips: deep red
    // underlay, orange body, amber core — glued paper, not glow.
    ctx.save();
    ctx.translate(3.5, 4.5);
    ribbon(1.06); ctx.fillStyle = 'rgba(30,19,10,0.25)'; ctx.fill();
    ctx.restore();
    ribbon(1.22); ctx.fillStyle = '#8f2812'; ctx.fill();
    ribbon(1.0); ctx.fillStyle = '#e85d16'; ctx.fill();
    ribbon(0.48); ctx.fillStyle = '#ffb52e'; ctx.fill();
    if (seed === 61) { ribbon(0.16); ctx.fillStyle = '#ffd94d'; ctx.fill(); }
  }
  // Crust plates cooling on the flows' surfaces — each its own tone
  // and speckle, the way real crust rafts weather unevenly.
  const flowPlates = [
    [0.55, 0.17, 8, 4.6, 0.32, '#3d1e0c'], [0.79, 0.26, 6.4, 3.8, 0.32, '#54300f'],
    [0.30, 0.42, 5.6, 3.2, 1.35, '#472510'], [0.52, 0.60, 4.6, 2.8, 1.35, '#38200f'],
    [-0.34, -0.30, 5.0, 3.0, -2.25, '#4e2a10'],
  ];
  flowPlates.forEach(([fx, fy, fw, fh, fang, ftone], pi) => {
    ctx.save();
    ctx.translate(x + fx * r, y + fy * r);
    ctx.rotate(fang);
    ctx.fillStyle = ftone;
    ctx.globalAlpha = 0.9;
    blobPath(ctx, 0, 0, fw, 640 + pi * 7, 0.38, fh / fw, 0);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(255,170,60,0.7)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(0, 0, fw, fh, 0, -0.5, 0.9); ctx.stroke();
    ctx.fillStyle = 'rgba(255,190,110,0.35)';
    ctx.beginPath(); ctx.arc(-fw * 0.3, -fh * 0.3, 1.1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
  // Crater: a dark paper bowl, and the lake as three flat torn
  //  discs of melt — deep red, orange, amber heart — breathing a
  //  little with the mountain's pulse. v9: the bowl sits OFF the
  //  cone's axis (CRATER_DX/DY, shared with the rim pass) and every
  //  disc is a hand-cut outline, not an ellipse — no two arcs of
  //  the rim agree about where the centre is.
  const ccx = x + CRATER_DX;
  const ccy = y + CRATER_DY;
  ctx.fillStyle = '#3a2415';
  handEllipsePath(ctx, ccx, ccy, 37, 33, { seed: CRATER_SEED, amp: CRATER_AMP, jitter: 0.55, steps: 44 });
  ctx.fill();
  const pulse = 0.8 + 0.2 * Math.sin(t * 2.2);
  ctx.fillStyle = '#c94a10';
  handEllipsePath(ctx, ccx, ccy, 29 * pulse + 4, 25 * pulse + 3, { seed: CRATER_SEED + 1, amp: 1.9, jitter: 0.5, steps: 40 });
  ctx.fill();
  ctx.fillStyle = '#f07c14';
  handEllipsePath(ctx, ccx, ccy, 21 * pulse + 3, 17 * pulse + 2, { seed: CRATER_SEED + 2, amp: 1.6, jitter: 0.45, steps: 36 });
  ctx.fill();
  ctx.fillStyle = '#ffb52e';
  handEllipsePath(ctx, ccx, ccy, 11 * pulse + 2, 9 * pulse + 1, { seed: CRATER_SEED + 3, amp: 1.1, jitter: 0.4, steps: 28 });
  ctx.fill();
  // Crust plates drifting on the lake, like the river's — the crater
  // is cooling skin over melt, not a painted disc of orange.
  const crustRnd = mulberry32(606);
  const raftTones = ['#5a2c10', '#6b3a16', '#472610', '#33200f'];
  [[0.7, 15, 9.5], [2.5, 13, 7.5], [4.3, 16, 8.5], [5.6, 11, 6]].forEach(([pa, pd, ps], pi) => {
    const px = ccx + Math.cos(pa) * pd;
    const py = ccy + Math.sin(pa) * pd * 0.9;
    const verts = 5 + Math.floor(crustRnd() * 2);
    ctx.beginPath();
    for (let vi = 0; vi <= verts; vi += 1) {
      const va = (vi / verts) * Math.PI * 2 + crustRnd() * 0.3;
      const vr = ps * (0.7 + crustRnd() * 0.45);
      const vx = px + Math.cos(va) * vr;
      const vy = py + Math.sin(va) * vr * 0.72;
      if (vi === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fillStyle = raftTones[pi % raftTones.length];
    ctx.fill();
    // Weathering speckle on the raft's top face.
    ctx.fillStyle = 'rgba(255,196,120,0.30)';
    for (let si = 0; si < 4; si += 1) {
      ctx.beginPath();
      ctx.arc(px + (crustRnd() - 0.5) * ps * 1.1, py + (crustRnd() - 0.5) * ps * 0.7, 0.8 + crustRnd(), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,190,90,0.5)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(px, py, ps * 0.92, 3.4, 5.1);
    ctx.stroke();
  });
  drawCraterRim(ctx);
  textOnWorld(ctx, 'MT EMBER', x, y + r + 24, `800 16px ${FONT_UI}`, CREAM);
}

/** The smoke plume, drawn as its own pass after the road: the plume
 *  rises behind the north straight, and painting it with the cone
 *  would bury its top under the tarmac. */
export function drawVolcanoPlume(ctx, t) {
  drawPlume(ctx, t);
}
