// palms.js — the island's palms, cut from paper: a brown trunk
// strip leaning with the palm's own lean, and seven fronds that are
// flat tapered LEAF CUT-OUTS (two greens, alternating) fanned around
// the crown, each turned a few degrees off its neighbour the way
// scissor-cut pieces land. A coconut pair sits under the crown.
// Each palm gets its own scale and lean from a seeded source, so
// the grove reads grown, not stamped. They stand on the infield and
// the shore aprons, never on the road. (Their shadows are drawn by
// the paper shadow pass in look/long-shadows.js.)

import { mulberry32 } from '../look/rng.js';

const PALMS = [
  [350, 430], [445, 478], [640, 455], [760, 470], [136, 374], [300, 95],
  [820, 215], [1130, 625], [365, 355], [660, 205], [520, 430],
];

const RND = mulberry32(77);
export const TREES = PALMS.map(([x, y]) => ({
  x, y,
  s: 0.8 + RND() * 0.55,
  lean: (RND() - 0.5) * 0.5,
  phase: RND() * Math.PI * 2,
}));

/** One cut frond: a tapered leaf shape from the crown, arcing out
 *  and drooping at the tip — two quadratic edges meeting at a point.
 *  `droop` varies per frond (v9): a hand cutting seven leaves does
 *  not bend them all by the same amount. */
function frond(ctx, x, y, ang, len, wid, tone, droop = 0.22) {
  const dx = Math.cos(ang);
  const dy = Math.sin(ang);
  const px = -dy;
  const py = dx;
  const tipX = x + dx * len;
  const tipY = y + dy * len + len * droop; // the droop
  const midX = x + dx * len * 0.5;
  const midY = y + dy * len * 0.5 - len * 0.1;
  ctx.fillStyle = tone;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(midX + px * wid, midY + py * wid, tipX, tipY);
  ctx.quadraticCurveTo(midX - px * wid * 0.6, midY - py * wid * 0.6 + len * 0.12, x, y);
  ctx.closePath();
  ctx.fill();
}

export function drawPalms(ctx) {
  TREES.forEach((t, ti) => {
    const { x, y, s } = t;
    // Ground litter at the base: a stippled ring of green paper
    // flecks, so the palm grows out of the collage's ground.
    const lit = mulberry32(2100 + ti * 17);
    for (let i = 0; i < 16; i += 1) {
      const a = lit() * Math.PI * 2;
      const d = lit() * 13 * s;
      ctx.fillStyle = ['rgba(96,110,46,0.55)', 'rgba(116,130,58,0.5)', 'rgba(74,92,36,0.55)'][Math.floor(lit() * 3)];
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * d, y + 4 * s + Math.sin(a) * d * 0.45, 0.8 + lit() * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Trunk: a tapered brown paper strip, leaning.
    const topX = x + (6 + t.lean * 8) * s;
    const topY = y - 9 * s;
    ctx.strokeStyle = '#7a5636';
    ctx.lineWidth = 4.4 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y + 8 * s);
    ctx.quadraticCurveTo(x + 3 * s, y, topX, topY);
    ctx.stroke();
    // Fronds: seven cut leaves, two greens alternating, each with
    // the palm's phase and a per-frond scissor wobble. v9: the
    // wobble is wider — lengths range over half again, angles
    // jitter a third of a radian, and every leaf droops by its
    // own amount, so the fan stops reading as a stamped rosette.
    const fr = mulberry32(2200 + ti * 23);
    for (let i = 0; i < 7; i += 1) {
      const a = (i / 7) * Math.PI * 2 + 0.4 + t.phase + (fr() - 0.5) * 0.3;
      frond(ctx, topX, topY, a, (15.5 + fr() * 8.5) * s, (3.4 + fr() * 1.1) * s,
        i % 2 === 0 ? '#3d8b57' : '#2f7a49', 0.13 + fr() * 0.2);
    }
    // A darker under-frond or two for depth.
    for (let i = 0; i < 3; i += 1) {
      const a = (i / 3) * Math.PI * 2 + 1.1 + t.phase + (fr() - 0.5) * 0.34;
      frond(ctx, topX, topY, a, (11 + fr() * 6.5) * s, 2.6 * s, '#256b3e', 0.16 + fr() * 0.18);
    }
    // Coconuts: two brown paper dots under the crown.
    ctx.fillStyle = '#5f452a';
    ctx.beginPath(); ctx.arc(topX - 3 * s, topY + 3 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(topX + 3 * s, topY + 4 * s, 2.6 * s, 0, Math.PI * 2); ctx.fill();
  });
}
