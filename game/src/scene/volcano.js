// volcano.js — Mt Ember itself, drawn as a place and not a blob: a
// shaded cone with terraced slopes and gullies (volcano-shading.js),
// three lava flows running down from the rim — the eastern one feeds
// the river — a glowing crater lake inside a broken rim, and a soft
// smoke plume leaning east. Its name is lettered on the southern
// flank, clear of the road.

import { VOLCANO } from '../track/circuit-shape.js';
import { textOnWorld } from '../look/panel.js';
import { CREAM, FONT_UI } from '../look/palette.js';
import { drawConeShading, drawCraterRim, drawPlume } from './volcano-shading.js';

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
  // Cone base: a warm radial gradient, lit toward the crater.
  const cone = ctx.createRadialGradient(x - r * 0.25, y - r * 0.2, 10, x, y, r);
  cone.addColorStop(0, '#9c6c48');
  cone.addColorStop(0.5, '#7a563c');
  cone.addColorStop(0.82, '#5b4030');
  cone.addColorStop(1, '#453122');
  ctx.fillStyle = cone;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  // Terraces, flank light and shadow, gullies, crater glow.
  drawConeShading(ctx);
  // Lava flows from the rim: east (feeds the river), south, north-west.
  // Each runs a dark cooling edge under a bright molten core.
  ctx.lineCap = 'round';
  for (const [ang, len, w] of [[0.32, 0.98, 13], [1.35, 0.82, 9], [-2.25, 0.74, 8]]) {
    const gx = x + Math.cos(ang) * r * 0.3;
    const gy = y + Math.sin(ang) * r * 0.3;
    const ex = x + Math.cos(ang) * r * len;
    const ey = y + Math.sin(ang) * r * len;
    const mx = x + Math.cos(ang + 0.22) * r * len * 0.55;
    const my = y + Math.sin(ang + 0.22) * r * len * 0.55;
    for (const [ww, cc] of [[w + 3.5, '#7a2408'], [w, '#d6540d'], [w * 0.5, '#ff8c1a']]) {
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.strokeStyle = cc; ctx.lineWidth = ww; ctx.stroke();
    }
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
  drawCraterRim(ctx);
  textOnWorld(ctx, 'MT EMBER', x, y + r + 24, `800 16px ${FONT_UI}`, CREAM);
}

/** The smoke plume, drawn as its own pass after the road: the plume
 *  rises behind the north straight, and painting it with the cone
 *  would bury its top under the tarmac. */
export function drawVolcanoPlume(ctx, t) {
  drawPlume(ctx, t);
}
