// island.js — the land itself: a sand apron that follows the circuit,
// the dark basalt infield inside the loop — mottled with old flow
// tongues, cinder speckle and dry tufts so it never reads as one flat
// fill — and a warm light pool where the lava side faces the evening.
// The infield is one filled polygon of the track samples, so it always
// matches the road. The foam line itself lives in foam-edge.js.

import { mainPath, VOLCANO, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { strokePath } from './panel.js';
import { scatter, mulberry32 } from './rng.js';
import { softPatch, dashScatter } from './grain.js';
import { glowPool } from './light-glow.js';

const SPECKLES = scatter(41, 320, 200, 60, 880, 580);
// Mottled soil patches: [x, y, rx, ry, rot, tone] — three basalt tones.
const PATCHES = [
  [400, 420, 120, 52, 0.4, 'rgba(66,50,34,0.68)'], [700, 470, 140, 58, -0.2, 'rgba(110,88,60,0.52)'],
  [880, 300, 110, 48, 0.7, 'rgba(68,52,36,0.62)'], [330, 250, 90, 44, -0.5, 'rgba(110,88,60,0.46)'],
  [620, 560, 130, 40, 0.1, 'rgba(66,50,34,0.58)'], [980, 470, 90, 60, 0.9, 'rgba(110,88,60,0.42)'],
  [520, 180, 100, 40, 0.2, 'rgba(66,50,34,0.52)'], [1080, 350, 80, 70, 0.3, 'rgba(68,52,36,0.52)'],
];
// Old lava-flow tongues: dark elongated tongues running off the cone.
const TONGUES = [
  [610, 350, 95, 17, 0.5], [655, 415, 80, 14, 1.0], [455, 385, 70, 13, 2.2],
  [590, 300, 75, 12, -0.15], [700, 330, 66, 11, 0.35],
];

function infieldPath(ctx) {
  ctx.beginPath();
  mainPath.samples.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
}

export function drawIsland(ctx) {
  // Sand body: three layered strokes widen the island under the road.
  strokePath(ctx, mainPath, TRACK_HALF_WIDTH * 2 + 112, '#c2a266');
  strokePath(ctx, mainPath, TRACK_HALF_WIDTH * 2 + 90, '#d3af74');
  strokePath(ctx, mainPath, TRACK_HALF_WIDTH * 2 + 64, '#8a7a5c');
  // Sand grain: stipple laid along the road samples at apron offsets,
  // so it only ever lands on the sand ring itself.
  const sg = mulberry32(2024);
  const n = mainPath.samples.length;
  for (let i = 0; i < 420; i += 1) {
    const p = mainPath.samples[Math.floor(sg() * n)];
    const side = sg() > 0.5 ? 1 : -1;
    const off = 52 + sg() * 52;
    ctx.fillStyle = sg() > 0.5 ? 'rgba(90,72,44,0.35)' : 'rgba(240,220,170,0.4)';
    ctx.beginPath();
    ctx.arc(p.x + -p.dy * off * side, p.y + p.dx * off * side, 0.8 + sg() * 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Basalt infield: fill the loop polygon.
  infieldPath(ctx);
  ctx.fillStyle = '#5a4632';
  ctx.fill();
  ctx.save();
  infieldPath(ctx);
  ctx.clip();
  // Mottled patches and flow tongues first — the big tonal variation.
  for (const [x, y, rx, ry, rot, tone] of PATCHES) softPatch(ctx, x, y, rx, ry, rot, tone);
  for (const [x, y, rx, ry, rot] of TONGUES) softPatch(ctx, x, y, rx, ry, rot, 'rgba(38,28,20,0.5)');
  // Cinder speckle.
  for (const s of SPECKLES) {
    ctx.fillStyle = `rgba(28,22,16,${s.a * 0.5})`;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  // Dry tufts: little olive strokes clustered on the open ground.
  dashScatter(ctx, 733, 260, 380, 220, 180, 60, 'rgba(112,124,58,0.5)', 3, 6, 1.5);
  dashScatter(ctx, 734, 560, 420, 260, 200, 60, 'rgba(112,124,58,0.45)', 3, 6, 1.5);
  dashScatter(ctx, 735, 900, 240, 200, 160, 50, 'rgba(112,124,58,0.4)', 3, 6, 1.5);
  // Warm light pooling on the ground east of the volcano, where the
  // lava side of the island faces the evening.
  glowPool(ctx, VOLCANO.x + 300, VOLCANO.y + 120, 300, '255,130,40', 0.15);
  ctx.restore();
}
