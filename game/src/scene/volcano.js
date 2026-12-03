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
import { drawConeShading, drawCraterRim, drawPlume } from './volcano-shading.js';
import { drawTerrainBands, drawScorch, drawFoothills, coneFootprintPath } from './volcano-terrain.js';

export function drawVolcano(ctx, t) {
  const { x, y, r } = VOLCANO;
  // Foothill apron: a wide, soft dark skirt so the cone sits IN the
  // island instead of reading as a disc pasted onto it.
  const skirt = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 1.45);
  skirt.addColorStop(0, 'rgba(52,36,22,0.5)');
  skirt.addColorStop(0.75, 'rgba(52,36,22,0.28)');
  skirt.addColorStop(1, 'rgba(52,36,22,0)');
  ctx.fillStyle = skirt;
  ctx.beginPath(); ctx.arc(x, y, r * 1.45, 0, Math.PI * 2); ctx.fill();
  // Cone base: a warm radial gradient, lit toward the crater — laid
  // on the same wobbling footprint the terrain bands use, so the
  // mountain's outline is a contour line, not a compass circle.
  const cone = ctx.createRadialGradient(x - r * 0.25, y - r * 0.2, 10, x, y, r);
  cone.addColorStop(0, '#9c6c48');
  cone.addColorStop(0.5, '#7a563c');
  cone.addColorStop(0.82, '#5b4030');
  cone.addColorStop(1, '#453122');
  ctx.fillStyle = cone;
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
    const wob = [];
    for (let i = 0; i <= 8; i += 1) wob.push(0.85 + frnd() * 0.35);
    const ribbon = (scale) => {
      const left = [];
      const right = [];
      for (let i = 0; i <= 8; i += 1) {
        const t = i / 8;
        const px = (1 - t) * (1 - t) * gx + 2 * (1 - t) * t * mx + t * t * ex;
        const py = (1 - t) * (1 - t) * gy + 2 * (1 - t) * t * my + t * t * ey;
        let tx = 2 * (1 - t) * (mx - gx) + 2 * t * (ex - mx);
        let ty = 2 * (1 - t) * (my - gy) + 2 * t * (ey - my);
        const tl = Math.hypot(tx, ty) || 1;
        tx /= tl; ty /= tl;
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
    ribbon(1.9); ctx.fillStyle = 'rgba(255,110,20,0.14)'; ctx.fill();
    ribbon(1.22); ctx.fillStyle = '#7a2408'; ctx.fill();
    ribbon(1.0); ctx.fillStyle = '#d6540d'; ctx.fill();
    ribbon(0.48); ctx.fillStyle = '#ff8c1a'; ctx.fill();
    if (seed === 61) { ribbon(0.16); ctx.fillStyle = '#ffd23f'; ctx.fill(); }
  }
  // Crust plates cooling on the flows' surfaces — each its own tone
  // and speckle, the way real crust rafts weather unevenly.
  const flowPlates = [
    [0.55, 0.17, 8, 4.6, 0.32, '#3d1e0c'], [0.79, 0.26, 6.4, 3.8, 0.32, '#54300f'],
    [0.30, 0.42, 5.6, 3.2, 1.35, '#472510'], [0.52, 0.60, 4.6, 2.8, 1.35, '#38200f'],
    [-0.34, -0.30, 5.0, 3.0, -2.25, '#4e2a10'],
  ];
  for (const [fx, fy, fw, fh, fang, ftone] of flowPlates) {
    ctx.save();
    ctx.translate(x + fx * r, y + fy * r);
    ctx.rotate(fang);
    ctx.fillStyle = ftone;
    ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.ellipse(0, 0, fw, fh, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(255,170,60,0.7)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(0, 0, fw, fh, 0, -0.5, 0.9); ctx.stroke();
    ctx.fillStyle = 'rgba(255,190,110,0.35)';
    ctx.beginPath(); ctx.arc(-fw * 0.3, -fh * 0.3, 1.1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Crater: dark bowl, broken rim, molten lake with a breathing pulse.
  ctx.fillStyle = '#33241a';
  ctx.beginPath(); ctx.ellipse(x, y, 37, 33, 0, 0, Math.PI * 2); ctx.fill();
  const pulse = 0.8 + 0.2 * Math.sin(t * 2.2);
  const lake = ctx.createRadialGradient(x, y, 2, x, y, 27);
  lake.addColorStop(0, '#ffe97a');
  lake.addColorStop(0.55, '#ff8c1a');
  lake.addColorStop(1, '#d6540d');
  ctx.fillStyle = lake;
  ctx.beginPath(); ctx.ellipse(x, y, 27 * pulse + 4, 23 * pulse + 3, 0, 0, Math.PI * 2); ctx.fill();
  // Crust plates drifting on the lake, like the river's — the crater
  // is cooling skin over melt, not a painted disc of orange.
  const crustRnd = mulberry32(606);
  const raftTones = ['#5a2c10', '#6b3a16', '#472610', '#33200f'];
  [[0.7, 15, 9.5], [2.5, 13, 7.5], [4.3, 16, 8.5], [5.6, 11, 6]].forEach(([pa, pd, ps], pi) => {
    const px = x + Math.cos(pa) * pd;
    const py = y + Math.sin(pa) * pd * 0.9;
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
