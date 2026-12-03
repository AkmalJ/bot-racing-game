// volcano.js — Mt Ember itself, drawn as a place and not a blob: a
// shaded cone with a lit west flank, three lava flows running down
// from the rim (the eastern one feeds the river), a glowing crater
// lake, and a smoke plume that leans away on the wind. Its name is
// lettered on the southern flank, clear of the road.

import { VOLCANO } from '../track/circuit-shape.js';
import { textOnWorld } from '../look/panel.js';
import { CREAM, FONT_UI } from '../look/palette.js';

export function drawVolcano(ctx, t) {
  const { x, y, r } = VOLCANO;
  // Cone: three nested shaded discs, light falling from the west.
  const cone = ctx.createRadialGradient(x - r * 0.35, y - r * 0.3, 10, x, y, r);
  cone.addColorStop(0, '#96684a');
  cone.addColorStop(0.55, '#77543a');
  cone.addColorStop(1, '#4e3826');
  ctx.fillStyle = cone;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  // Flank shading arcs: darker crescents on the east, a lit rim west.
  ctx.strokeStyle = 'rgba(40,26,16,0.35)';
  ctx.lineWidth = 9;
  for (const rr2 of [0.82, 0.62]) {
    ctx.beginPath(); ctx.arc(x, y, r * rr2, -0.7, 1.15); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(230,190,140,0.28)';
  ctx.beginPath(); ctx.arc(x, y, r * 0.9, Math.PI * 0.75, Math.PI * 1.35); ctx.stroke();
  // Lava flows from the rim: east (feeds the river), south, north-west.
  ctx.lineCap = 'round';
  for (const [ang, len, w] of [[0.32, 0.94, 13], [1.35, 0.8, 9], [-2.25, 0.72, 8]]) {
    const gx = x + Math.cos(ang) * r * 0.3;
    const gy = y + Math.sin(ang) * r * 0.3;
    const ex = x + Math.cos(ang) * r * len;
    const ey = y + Math.sin(ang) * r * len;
    const mx = x + Math.cos(ang + 0.22) * r * len * 0.55;
    const my = y + Math.sin(ang + 0.22) * r * len * 0.55;
    for (const [ww, cc] of [[w, '#a83c08'], [w * 0.55, '#ff7d16']]) {
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.strokeStyle = cc; ctx.lineWidth = ww; ctx.stroke();
    }
  }
  // Crater: dark rim, molten lake with a breathing pulse.
  ctx.fillStyle = '#38271a';
  ctx.beginPath(); ctx.ellipse(x, y, 37, 33, 0, 0, Math.PI * 2); ctx.fill();
  const pulse = 0.78 + 0.22 * Math.sin(t * 2.2);
  const lake = ctx.createRadialGradient(x, y, 2, x, y, 27);
  lake.addColorStop(0, '#ffd23f');
  lake.addColorStop(0.6, '#ff8c1a');
  lake.addColorStop(1, '#d6540d');
  ctx.fillStyle = lake;
  ctx.beginPath(); ctx.ellipse(x, y, 27 * pulse + 4, 23 * pulse + 3, 0, 0, Math.PI * 2); ctx.fill();
  // Smoke plume: soft discs rising and leaning east, kept low so the
  // plume stays over the island instead of drifting across the track.
  for (let i = 0; i < 6; i += 1) {
    const sy = y - 30 - i * 19;
    const sx = x + Math.sin(t * 0.7 + i * 1.4) * 8 + i * 8;
    ctx.fillStyle = `rgba(238,232,222,${0.30 - i * 0.035})`;
    ctx.beginPath(); ctx.arc(sx, sy, 11 + i * 4.5, 0, Math.PI * 2); ctx.fill();
  }
  textOnWorld(ctx, 'MT EMBER', x, y + r + 24, `800 16px ${FONT_UI}`, CREAM);
}
