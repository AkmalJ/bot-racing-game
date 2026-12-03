// trackside.js — the furniture of a working circuit, placed from the
// path itself so it always hugs the road: red-and-white tyre stacks
// guarding the corner outsides, marshal posts with a figure and a
// flag where a marshal would actually stand, sponsor boards along
// the harbour straight with the island's own brands, and the
// chequered flag on its pole at the finish. None of it touches the
// tarmac; all of it says people race here every week.

import { mainPath, pointAt, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { text } from './panel.js';
import { FONT_UI, GOLD } from './palette.js';
import { tape, tiltFor } from './paper.js';

function at(frac, lat) {
  const p = pointAt(mainPath, frac * mainPath.length);
  return { x: p.x + -p.dy * lat, y: p.y + p.dx * lat };
}

/** Where the shadow-casting furniture stands, shared with the shadow
 *  pass in look/long-shadows.js (positions from the same path math). */
export const TRACKSIDE_CASTERS = (() => {
  const out = TRACK_HALF_WIDTH + 19;
  return [
    { kind: 'tyres', ...at(0.575, out + 1) },
    { kind: 'tyres', ...at(0.128, -(out + 1)) },
    { kind: 'tyres', ...at(0.676, out + 1) },
    { kind: 'marshal', ...at(0.058, out + 3) },
    { kind: 'marshal', ...at(0.532, -(out + 3)) },
    { kind: 'marshal', x: 868, y: 524 },
    { kind: 'flag', ...at(0.0, out - 3) },
  ];
})();

/** A stack of three painted tyres, seen the way the grandstand is —
 *  as a little facade the dusk light catches. */
function tyreStack(ctx, x, y) {
  ctx.fillStyle = 'rgba(15,12,8,0.3)';
  ctx.beginPath(); ctx.ellipse(x + 2, y + 4, 11, 3.6, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 3; i += 1) {
    const ty = y - i * 5.4;
    ctx.fillStyle = i % 2 === 0 ? '#d8d2c2' : '#c23b31';
    ctx.beginPath(); ctx.ellipse(x, ty, 9.5, 5.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(20,16,14,0.85)';
    ctx.beginPath(); ctx.ellipse(x, ty, 4.4, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.20)';
    ctx.beginPath(); ctx.ellipse(x - 2, ty - 1.6, 5.5, 1.7, -0.2, 0, Math.PI * 2); ctx.fill();
  }
}

/** A marshal post: a small cream hut, a figure in orange, a flag. */
function marshalPost(ctx, x, y, flagColor) {
  ctx.fillStyle = 'rgba(15,12,8,0.3)';
  ctx.fillRect(x - 6, y + 6, 17, 4);
  ctx.fillStyle = '#efe0c3';
  ctx.fillRect(x - 7, y - 6, 15, 13);
  ctx.fillStyle = '#8c2f28';
  ctx.fillRect(x - 8.5, y - 9.5, 18, 4.5);
  // The marshal: orange overalls, pale helmet, standing at the front.
  ctx.fillStyle = '#e86a17';
  ctx.fillRect(x + 11, y - 2, 4.6, 8);
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath(); ctx.arc(x + 13.3, y - 4.4, 2.5, 0, Math.PI * 2); ctx.fill();
  // Flag on its pole, snapping in the sea breeze.
  ctx.strokeStyle = '#3a3230';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x - 4, y - 6); ctx.lineTo(x - 4, y - 21); ctx.stroke();
  ctx.fillStyle = flagColor;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 21);
  ctx.lineTo(x + 5, y - 18.4);
  ctx.lineTo(x - 4, y - 15.8);
  ctx.closePath(); ctx.fill();
}

/** A sponsor board: a little paper sign on two sticks, taped at
 *  its top corners, island brand in bold ink — readable at title
 *  scale, quiet at race scale. */
function sponsorBoard(ctx, x, y, label, stripe) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tiltFor(x, y, 0.02));
  ctx.fillStyle = 'rgba(30,19,10,0.28)';
  ctx.fillRect(-27 + 3, 8 + 3, 58, 4);
  ctx.fillStyle = '#6b5636';
  ctx.fillRect(-22, 2, 4, 8);
  ctx.fillRect(18, 2, 4, 8);
  ctx.fillStyle = '#f7ead2';
  ctx.fillRect(-30, -11, 60, 15);
  ctx.strokeStyle = '#23202b'; ctx.lineWidth = 1.6;
  ctx.strokeRect(-30, -11, 60, 15);
  ctx.fillStyle = stripe;
  ctx.fillRect(-30, -11, 60, 3);
  tape(ctx, -18, -11, 20, -0.05, 8);
  tape(ctx, 18, -11, 20, 0.06, 8);
  text(ctx, label, 0, 1.5, `800 10.5px ${FONT_UI}`, '#23202b', 'center');
  ctx.restore();
}

/** The chequered flag at the finish, on a tall pole. */
function finishFlag(ctx, x, y) {
  ctx.strokeStyle = '#2c2622';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 30); ctx.stroke();
  const s = 4.6;
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#17141c' : '#f7ead2';
      const wave = Math.sin(c * 1.1) * 1.1;
      ctx.fillRect(x + 1 + c * s, y - 30 + r * s + wave * (c / 3), s, s);
    }
  }
}

export function drawTrackside(ctx) {
  const out = TRACK_HALF_WIDTH + 19;
  // Tyre stacks on the corner outsides: the gap between deck and
  // Hairpin, the west shore at Ashfall Rise, the Switch's run-off.
  let p = at(0.575, out + 1); tyreStack(ctx, p.x, p.y);
  p = at(0.128, -(out + 1)); tyreStack(ctx, p.x, p.y);
  p = at(0.676, out + 1); tyreStack(ctx, p.x, p.y);
  // Marshal posts where a marshal would stand: inside Cinder Bend,
  // on the east shore at the Elbow, and east of the pit boxes past
  // Bridge Landing.
  p = at(0.058, out + 3); marshalPost(ctx, p.x, p.y, GOLD);
  p = at(0.532, -(out + 3)); marshalPost(ctx, p.x, p.y, '#d64541');
  p = at(0.757, out + 3); marshalPost(ctx, 868, 524, '#4cc9f0');
  // Sponsor boards along the harbour straight's south shore.
  p = at(0.83, -(out + 1)); sponsorBoard(ctx, p.x, p.y, 'MAGMA TYRES', '#d64541');
  p = at(0.86, -(out + 1)); sponsorBoard(ctx, p.x, p.y, 'EMBER OIL', GOLD);
  p = at(0.895, -(out + 1)); sponsorBoard(ctx, p.x, p.y, 'LAVA COLA', '#4cc9f0');
  // The chequered flag, infield side of the finish line.
  p = at(0.0, out - 3);
  finishFlag(ctx, p.x, p.y);
}
