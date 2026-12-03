// trackside.js — the furniture of a working circuit, placed from the
// path itself so it always hugs the road: red-and-white tyre stacks
// guarding the corner outsides, marshal posts with a figure and a
// flag where a marshal would actually stand, sponsor boards along
// the harbour straight with the island's own brands, and the
// chequered flag on its pole at the finish. None of it touches the
// tarmac; all of it says people race here every week.

import { mainPath, pointAt, TRACK_HALF_WIDTH, VOLCANO } from '../track/circuit-shape.js';
import { text } from './panel.js';
import { FONT_UI, GOLD } from './palette.js';
import { tape, tiltFor } from './paper.js';
import { mulberry32 } from './rng.js';

function at(frac, lat) {
  const p = pointAt(mainPath, frac * mainPath.length);
  return { x: p.x + -p.dy * lat, y: p.y + p.dx * lat };
}

/** The infield side of a path point: whichever normal points at
 *  the volcano. Tyre walls and infield furniture key off this, so
 *  they hug the inside of any corner without hand-tuned signs. */
function infieldPoint(frac, dist) {
  const p = pointAt(mainPath, frac * mainPath.length);
  const a = { x: p.x + -p.dy * dist, y: p.y + p.dx * dist };
  const b = { x: p.x - -p.dy * dist, y: p.y - p.dx * dist };
  const da = Math.hypot(a.x - VOLCANO.x, a.y - VOLCANO.y);
  const db = Math.hypot(b.x - VOLCANO.x, b.y - VOLCANO.y);
  return da < db ? a : b;
}

/** One painted tyre of a wall, lying flat the way walls are built. */
function wallTyre(ctx, x, y, red, seed) {
  const rnd = mulberry32(seed);
  const ox = (rnd() - 0.5) * 1.8;
  ctx.fillStyle = 'rgba(15,12,8,0.28)';
  ctx.beginPath(); ctx.ellipse(x + ox + 1.5, y + 2.5, 9, 4.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = red ? '#c23b31' : '#d8d2c2';
  ctx.beginPath(); ctx.ellipse(x + ox, y, 9.2, 5, (rnd() - 0.5) * 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(20,16,14,0.85)';
  ctx.beginPath(); ctx.ellipse(x + ox, y, 4.2, 2.1, 0, 0, Math.PI * 2); ctx.fill();
}

/** A tyre wall along the inside of a corner: a run of single tyres
 *  following the road's own curve, just off the tarmac's edge. */
function tyreWall(ctx, f0, f1, seedBase) {
  const step = 8.5 / mainPath.length;
  let i = 0;
  for (let f = f0; f <= f1; f += step) {
    const p = infieldPoint(f, TRACK_HALF_WIDTH + 9);
    wallTyre(ctx, p.x, p.y, i % 2 === 0, seedBase + i * 7);
    i += 1;
  }
}

/** A lone flag pole with a team-colour pennant, snapping in the
 *  same breeze as the marshal flags. */
function flagPole(ctx, x, y, color) {
  ctx.fillStyle = 'rgba(15,12,8,0.28)';
  ctx.fillRect(x + 2, y - 1, 10, 3);
  ctx.strokeStyle = '#2c2622';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(x, y + 1); ctx.lineTo(x, y - 27); ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - 27);
  ctx.lineTo(x + 12, y - 23.5);
  ctx.lineTo(x, y - 20);
  ctx.closePath(); ctx.fill();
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
 *  as a little facade the dusk light catches. v9: the tyres were
 *  dropped, not placed — each sits a hair off the one below and
 *  turned a few degrees, seeded per stack. */
function tyreStack(ctx, x, y, seed = 0) {
  const rnd = mulberry32(6100 + seed * 17);
  ctx.fillStyle = 'rgba(15,12,8,0.3)';
  ctx.beginPath(); ctx.ellipse(x + 2, y + 4, 11, 3.6, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 3; i += 1) {
    const ty = y - i * 5.4;
    const ox = (rnd() - 0.5) * 2.6;
    const rot = (rnd() - 0.5) * 0.17;
    ctx.fillStyle = i % 2 === 0 ? '#d8d2c2' : '#c23b31';
    ctx.beginPath(); ctx.ellipse(x + ox, ty, 9.5, 5.2, rot, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(20,16,14,0.85)';
    ctx.beginPath(); ctx.ellipse(x + ox, ty, 4.4, 2.2, rot, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.20)';
    ctx.beginPath(); ctx.ellipse(x + ox - 2, ty - 1.6, 5.5, 1.7, rot - 0.2, 0, Math.PI * 2); ctx.fill();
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
function sponsorBoard(ctx, x, y, label, stripe, seed = 0) {
  // v9: boards are cut per sign, not stamped — the tilt is a touch
  // drunker per board. v11: the board is cut to FIT its brand — the
  // width is the measured ink plus a margin, so no label ever spills
  // past the board's edge into its neighbour (the old fixed width
  // let CINDER COFFEE and MAGMA TYRES overflow into the next sign).
  const brnd = mulberry32(6300 + seed * 29);
  ctx.font = `800 10.5px ${FONT_UI}`;
  const bw = Math.max(56, Math.ceil(ctx.measureText(label).width) + 18) + (brnd() - 0.5) * 4;
  const hw = bw / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tiltFor(x, y, 0.034));
  ctx.fillStyle = 'rgba(30,19,10,0.28)';
  ctx.fillRect(-hw + 3 + 3, 8 + 3, bw - 2, 4);
  ctx.fillStyle = '#6b5636';
  ctx.fillRect(-hw + 8, 2, 4, 8);
  ctx.fillRect(hw - 12, 2, 4, 8);
  ctx.fillStyle = '#f7ead2';
  ctx.fillRect(-hw, -11, bw, 15);
  ctx.strokeStyle = '#23202b'; ctx.lineWidth = 1.6;
  ctx.strokeRect(-hw, -11, bw, 15);
  ctx.fillStyle = stripe;
  ctx.fillRect(-hw, -11, bw, 3);
  tape(ctx, -hw + 12, -11, 20, -0.05, 8);
  tape(ctx, hw - 12, -11, 20, 0.06, 8);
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
  let p = at(0.575, out + 1); tyreStack(ctx, p.x, p.y, 1);
  p = at(0.128, -(out + 1)); tyreStack(ctx, p.x, p.y, 2);
  p = at(0.676, out + 1); tyreStack(ctx, p.x, p.y, 3);
  // Marshal posts where a marshal would stand: inside Cinder Bend,
  // on the east shore at the Elbow, and east of the pit boxes past
  // Bridge Landing.
  p = at(0.058, out + 3); marshalPost(ctx, p.x, p.y, GOLD);
  p = at(0.532, -(out + 3)); marshalPost(ctx, p.x, p.y, '#d64541');
  p = at(0.757, out + 3); marshalPost(ctx, 868, 524, '#4cc9f0');
  // Sponsor boards along the harbour straight's south shore: an
  // even rhythm (0.044 of a lap apart), brands alternating, and
  // the row stops clear of the helipad's new home by Bridge
  // Landing. v11 reorganised this row — the old spacing put two
  // MAGMA TYRES boards close enough to collide.
  p = at(0.788, -(out + 1)); sponsorBoard(ctx, p.x, p.y, 'MAGMA TYRES', '#d64541', 1);
  p = at(0.832, -(out + 1)); sponsorBoard(ctx, p.x, p.y, 'EMBER OIL', GOLD, 2);
  p = at(0.876, -(out + 1)); sponsorBoard(ctx, p.x, p.y, 'LAVA COLA', '#4cc9f0', 3);
  // The other shores, v11: the old north row (three boards in 0.06
  // of a lap, wedged between the Crater Crest and Summit Sweep
  // signs and the gold flag pole) was the busiest 200 units in the
  // game. Now the north straight carries ONE board with air around
  // it, the NE shore — empty before — takes two, and BASALT BANK
  // moved to the west climb, the emptiest shore of all. Every
  // board stands clear of every corner sign.
  p = at(0.318, -(out + 1)); sponsorBoard(ctx, p.x, p.y, 'CINDER COFFEE', '#c23b31', 5);
  p = at(0.415, -(out + 1)); sponsorBoard(ctx, p.x, p.y, 'EMBER OIL', GOLD, 6);
  p = at(0.452, -(out + 1)); sponsorBoard(ctx, p.x, p.y, 'MAGMA TYRES', '#d64541', 8);
  p = at(0.10, -(out + 1)); sponsorBoard(ctx, p.x, p.y, 'BASALT BANK', '#2ec4b6', 4);
  p = at(0.16, -(out + 1)); sponsorBoard(ctx, p.x, p.y, 'LAVA COLA', '#4cc9f0', 7);
  // Tyre walls on the insides of the three corners that bite:
  // Cinder Bend (stopping before the steam vent's ground), the
  // Ember Hairpin, and the flooded Cinder Switch.
  tyreWall(ctx, 0.040, 0.064, 7100);
  tyreWall(ctx, 0.558, 0.594, 7200);
  tyreWall(ctx, 0.652, 0.698, 7300);
  // Flag poles: gold over the Summit shore, red on the Split's infield.
  p = at(0.341, -(out + 2)); flagPole(ctx, p.x, p.y, GOLD);
  p = at(0.483, out + 2); flagPole(ctx, p.x, p.y, '#d64541');
  // The chequered flag, infield side of the finish line.
  p = at(0.0, out - 3);
  finishFlag(ctx, p.x, p.y);
}
