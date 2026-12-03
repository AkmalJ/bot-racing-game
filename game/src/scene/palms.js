// palms.js — the island's palms: a curved trunk, seven fronds with a
// droop, a coconut pair, and a long dusk shadow stretching east from
// the base. Each palm gets its own scale and lean from a seeded source,
// so the grove reads grown, not stamped. They stand on the infield and
// the shore aprons, never on the road.

import { mulberry32 } from '../look/rng.js';
import { clusterSpeckle } from '../look/paint.js';

const PALMS = [
  [350, 430], [445, 478], [640, 455], [760, 470], [150, 350], [300, 95],
  [820, 215], [1130, 625], [365, 355], [660, 205], [520, 430],
];

const RND = mulberry32(77);
export const TREES = PALMS.map(([x, y]) => ({
  x, y,
  s: 0.8 + RND() * 0.55,
  lean: (RND() - 0.5) * 0.5,
  phase: RND() * Math.PI * 2,
}));

export function drawPalms(ctx) {
  TREES.forEach((t, i) => {
    const { x, y, s } = t;
    // (The palm's long dusk shadow is drawn by the shadow pass in
    // look/long-shadows.js, before the grove itself.)
    // Ground litter at the base: a stippled ring of multi-green
    // scrub and fallen-frond flecks, so the palm grows out of
    // painted ground instead of sitting on a flat fill.
    clusterSpeckle(ctx, 2100 + i * 17, { x: x - 15 * s, y: y - 4 * s, w: 30 * s, h: 14 * s }, 3, 7,
      ['74,96,40', '96,116,52', '52,74,32', '140,124,70'], 0.7, 1.7, 9 * s, 0.5);
    // Trunk, leaning with the palm's own lean.
    ctx.strokeStyle = '#6e4a33';
    ctx.lineWidth = 4.4 * s;
    ctx.beginPath();
    ctx.moveTo(x, y + 8 * s);
    ctx.quadraticCurveTo(x + 3 * s, y, x + (6 + t.lean * 8) * s, y - 9 * s);
    ctx.stroke();
    const topX = x + (6 + t.lean * 8) * s;
    const topY = y - 9 * s;
    // Fronds.
    ctx.strokeStyle = '#2e7d4f';
    ctx.lineWidth = 3.4 * s;
    for (let i = 0; i < 7; i += 1) {
      const a = (i / 7) * Math.PI * 2 + 0.4 + t.phase;
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.quadraticCurveTo(
        topX + Math.cos(a) * 12 * s, topY + Math.sin(a) * 11 * s - 5 * s,
        topX + Math.cos(a) * 19 * s, topY + Math.sin(a) * 16 * s + 4 * s,
      );
      ctx.stroke();
    }
    // A second, darker frond pass for depth.
    ctx.strokeStyle = 'rgba(24,84,46,0.65)';
    ctx.lineWidth = 2.2 * s;
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2 + 1.1 + t.phase;
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.quadraticCurveTo(
        topX + Math.cos(a) * 10 * s, topY + Math.sin(a) * 9 * s - 3 * s,
        topX + Math.cos(a) * 15 * s, topY + Math.sin(a) * 13 * s + 5 * s,
      );
      ctx.stroke();
    }
    // Coconuts.
    ctx.fillStyle = '#543822';
    ctx.beginPath(); ctx.arc(topX - 3 * s, topY + 3 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(topX + 3 * s, topY + 4 * s, 2.6 * s, 0, Math.PI * 2); ctx.fill();
  });
}
