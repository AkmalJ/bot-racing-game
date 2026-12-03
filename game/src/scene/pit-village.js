// pit-village.js — the working village inside the circuit: the
// teams live here on race weekend. Tents in driver colours with
// their flags, two transporters parked along the west climb, an
// observation tower watching the whole island, a crane standing by
// the bridge landing, the safety car waiting in the serpent's
// infield pocket, a helipad painted on the south shore — and the
// bare ground between them filled with the rock and scrub fields
// that were always there, scattered by rejection sampling so
// nothing ever lands on the road, the river or a building.

import { mainPath, LAVA_RIVER, VOLCANO } from '../track/circuit-shape.js';
import { fillSheet, tracePts, tornPoints, paperChunk, tape, tiltFor, pencilEllipse } from '../look/paper.js';
import { mulberry32 } from '../look/rng.js';
import { text, rr } from '../look/panel.js';
import { FONT_UI, INK } from '../look/palette.js';

function distToPath(x, y) {
  let d = Infinity;
  for (const p of mainPath.samples) d = Math.min(d, Math.hypot(p.x - x, p.y - y));
  return d;
}
function distToRiver(x, y) {
  let d = Infinity;
  for (let i = 0; i < LAVA_RIVER.length - 1; i += 1) {
    const [ax, ay] = LAVA_RIVER[i];
    const [bx, by] = LAVA_RIVER[i + 1];
    const vx = bx - ax;
    const vy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)));
    d = Math.min(d, Math.hypot(x - (ax + vx * t), y - (ay + vy * t)));
  }
  return d;
}

/** Buildings and vents the scatter must keep off. */
const KEEP_OFF = [
  [330, 300, 34], [352, 348, 34], [322, 396, 34], [470, 430, 34], // tents
  [338, 234, 40], [486, 468, 40], // transporters
  [428, 356, 34], // tower
  [838, 452, 44], [872, 500, 32], // crane, safety car
  [265, 384, 30], [524, 164, 30], [1039, 493, 32], // steam vents
  [716, 522, 150], // the pit boxes row
];

/** Seeded scatter over a zone, rejected against road/river/fixtures. */
function scatterFill(seed, zone, count) {
  const rnd = mulberry32(seed);
  const out = [];
  let guard = 0;
  while (out.length < count && guard < count * 60) {
    guard += 1;
    const x = zone.x + rnd() * zone.w;
    const y = zone.y + rnd() * zone.h;
    if (distToPath(x, y) < 60) continue;
    if (distToRiver(x, y) < 38) continue;
    if (Math.hypot(x - VOLCANO.x, y - VOLCANO.y) < 130) continue;
    if (KEEP_OFF.some(([kx, ky, kr]) => Math.hypot(x - kx, y - ky) < kr)) continue;
    out.push({ x, y, r: 2.2 + rnd() * 3.6, seed: Math.floor(rnd() * 1e6) });
  }
  return out;
}

const WEST_FIELD = scatterFill(811, { x: 282, y: 168, w: 128, h: 330 }, 44);
const CENTRE_FIELD = scatterFill(813, { x: 580, y: 392, w: 150, h: 96 }, 24);

/** A team tent: a coloured sheet roof with a ridge, a door flap,
 *  guy ropes, and the team's flag on a pole beside it. */
function tent(ctx, x, y, color, seed) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tiltFor(x, y, 0.05));
  const w = 36;
  const h = 25;
  const pts = tornPoints([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], 1.1, seed, true);
  fillSheet(ctx, (c) => tracePts(c, pts), color, { core: true, coreAlpha: 0.35 });
  // The ridge and the two roof planes.
  ctx.strokeStyle = 'rgba(30,20,12,0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-w / 2 + 3, 0); ctx.lineTo(w / 2 - 3, 0); ctx.stroke();
  ctx.fillStyle = 'rgba(255,250,235,0.20)';
  ctx.fillRect(-w / 2 + 3, -h / 2 + 2, w - 6, h / 2 - 3);
  // Door flap on the south face.
  ctx.fillStyle = 'rgba(24,18,14,0.55)';
  ctx.fillRect(-5, h / 2 - 8, 10, 7);
  // Guy ropes: four ticks out to their pegs.
  ctx.strokeStyle = 'rgba(40,30,20,0.5)';
  ctx.lineWidth = 1;
  for (const [gx, gy] of [[-w / 2, -h / 2], [w / 2, -h / 2], [-w / 2, h / 2], [w / 2, h / 2]]) {
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx * 1.35, gy * 1.45); ctx.stroke();
  }
  ctx.restore();
  // The team flag, east of the tent.
  ctx.strokeStyle = '#3a3230';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x + 24, y + 8); ctx.lineTo(x + 24, y - 14); ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x + 24, y - 14); ctx.lineTo(x + 35, y - 11); ctx.lineTo(x + 24, y - 8);
  ctx.closePath(); ctx.fill();
}

/** A race transporter: a team-liveried trailer — the team's colour
 *  worn loud, EMBER GP lettered across the roof, a chequer strip
 *  closing the rear — behind a matching cab. (It used to be a cream
 *  box with a thin stripe and read, at cover distance, as a bus;
 *  the livery, the lettering and the chequer are what make it a
 *  racing truck instead.) */
function transporter(ctx, x, y, ang, stripe, seed) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang + tiltFor(x, y, 0.02));
  ctx.fillStyle = 'rgba(30,19,10,0.28)';
  ctx.fillRect(-26 + 4, -9 + 5, 58, 20);
  // Wheels: dark pieces tucked at the body's edges, the way the
  // race cars wear theirs — bogies under the trailer, one pair
  // under the cab.
  ctx.fillStyle = '#17141c';
  for (const [wx, wy] of [[-23, -11], [-23, 7.8], [-14, -11], [-14, 7.8], [19, -11], [19, 7.8]]) {
    rr(ctx, wx, wy, 7.5, 3.4, 1.6); ctx.fill();
  }
  // Trailer: the dark under-piece, then the team's colour, then
  // the pale cut edge — the race cars' paper grammar at truck size.
  ctx.fillStyle = '#23202b';
  rr(ctx, -29, -10.5, 42, 21, 3); ctx.fill();
  ctx.fillStyle = stripe;
  rr(ctx, -28, -9.5, 40, 19, 2.5); ctx.fill();
  ctx.strokeStyle = 'rgba(253,247,231,0.5)';
  ctx.lineWidth = 1;
  rr(ctx, -28, -9.5, 40, 19, 2.5); ctx.stroke();
  // The chequer strip closing the rear of the trailer.
  for (let r = 0; r < 2; r += 1) {
    for (let i = 0; i < 5; i += 1) {
      ctx.fillStyle = (i + r) % 2 === 0 ? '#17141c' : '#f7ead2';
      ctx.fillRect(-28 + i * 1.9, -9.5 + r * 9.5, 1.9, 9.5);
    }
  }
  // Roof pods: two pale air-con boxes riding the roof.
  ctx.fillStyle = 'rgba(247,234,210,0.85)';
  rr(ctx, -18, -7.6, 7, 4.2, 1.5); ctx.fill();
  rr(ctx, 3, -7.6, 7, 4.2, 1.5); ctx.fill();
  // The name across the roof, in cream, with its gold rule.
  text(ctx, 'EMBER GP', -7.5, 5.4, `800 10px ${FONT_UI}`, '#f7ead2', 'center');
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-19, 7.3, 23, 1.6);
  // Cab: charcoal with the team's colour on its roof, a pale-blue
  // windshield at the front and amber lamps.
  ctx.fillStyle = '#23202b';
  rr(ctx, 13, -9.5, 17, 19, 3); ctx.fill();
  ctx.fillStyle = stripe;
  rr(ctx, 15.5, -6.8, 9, 13.6, 2); ctx.fill();
  ctx.fillStyle = '#9fc6d8';
  rr(ctx, 25.5, -6.4, 3.6, 12.8, 1.6); ctx.fill();
  ctx.fillStyle = '#ffd98f';
  for (const ly of [-6.8, 6.8]) { ctx.beginPath(); ctx.arc(29.6, ly, 1.5, 0, Math.PI * 2); ctx.fill(); }
  tape(ctx, -8, -9.5, 18, 0.04, 7);
  ctx.restore();
}

/** The observation tower: a scaffold square with a roofed cab. */
function tower(ctx, x, y) {
  ctx.fillStyle = 'rgba(30,19,10,0.30)';
  ctx.beginPath(); ctx.ellipse(x + 6, y + 8, 24, 10, 0.2, 0, Math.PI * 2); ctx.fill();
  // Legs splayed to a platform.
  ctx.strokeStyle = '#6b5636';
  ctx.lineWidth = 3;
  for (const [lx, ly] of [[-13, -11], [13, -11], [-13, 11], [13, 11]]) {
    ctx.beginPath(); ctx.moveTo(x + lx * 1.25, y + ly * 1.25); ctx.lineTo(x + lx * 0.7, y + ly * 0.7); ctx.stroke();
  }
  // Platform + cab.
  ctx.fillStyle = '#8a6844';
  ctx.fillRect(x - 16, y - 14, 32, 28);
  ctx.fillStyle = '#efe6cf';
  ctx.fillRect(x - 11, y - 9, 22, 18);
  ctx.fillStyle = '#9fc6d8';
  ctx.fillRect(x - 11, y - 9, 22, 6);
  // Roof: two paper planes meeting at a ridge.
  ctx.fillStyle = '#c23b31';
  ctx.beginPath(); ctx.moveTo(x - 18, y - 12); ctx.lineTo(x, y - 20); ctx.lineTo(x + 18, y - 12); ctx.lineTo(x, y - 8); ctx.closePath(); ctx.fill();
  // The observer: one dark dot in the cab.
  ctx.fillStyle = '#241a10';
  ctx.beginPath(); ctx.arc(x + 3, y + 2, 2.6, 0, Math.PI * 2); ctx.fill();
}

/** The recovery crane by the bridge landing, jib over the infield. */
function crane(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.62);
  ctx.fillStyle = 'rgba(30,19,10,0.28)';
  ctx.fillRect(-12 + 4, -8 + 5, 30, 17);
  // Base + cab.
  ctx.fillStyle = '#e8a13a';
  ctx.fillRect(-13, -8, 24, 16);
  ctx.fillStyle = '#3a3540';
  ctx.fillRect(2, -6, 9, 12);
  // The jib: a long tapered arm with a counterweight behind.
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(6, -3); ctx.lineTo(74, -1.2); ctx.lineTo(74, 1.2); ctx.lineTo(6, 3);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#57504e';
  ctx.fillRect(-20, -5, 8, 10);
  ctx.strokeStyle = 'rgba(35,32,43,0.65)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 5; i += 1) {
    const fx = 14 + i * 13;
    ctx.beginPath(); ctx.moveTo(fx, -2.6 + i * 0.25); ctx.lineTo(fx + 6, 2.4 - i * 0.25); ctx.stroke();
  }
  // Hook line and the load: a spare tyre stack on a pallet.
  ctx.strokeStyle = 'rgba(35,32,43,0.8)';
  ctx.beginPath(); ctx.moveTo(66, 0); ctx.lineTo(66, 15); ctx.stroke();
  ctx.fillStyle = '#8a6844';
  ctx.fillRect(58, 15, 17, 4);
  ctx.fillStyle = '#c23b31';
  ctx.beginPath(); ctx.ellipse(66, 12.5, 7.5, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#17141c';
  ctx.beginPath(); ctx.ellipse(66, 12.5, 3.4, 1.8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** The safety car, parked nose-out in the serpent's pocket. */
function safetyCar(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.42 + tiltFor(x, y, 0.02));
  ctx.fillStyle = 'rgba(30,19,10,0.28)';
  ctx.beginPath(); ctx.ellipse(3, 4, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2f0e9';
  ctx.beginPath(); ctx.roundRect(-19, -8, 38, 16, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(35,32,43,0.55)';
  ctx.lineWidth = 1.1; ctx.stroke();
  ctx.fillStyle = '#f77f00';
  ctx.fillRect(-19, -2.4, 38, 4.8);
  ctx.fillStyle = '#9fc6d8';
  ctx.beginPath(); ctx.roundRect(-6, -6, 13, 12, 3); ctx.fill();
  // The light bar: amber and red paper lamps.
  ctx.fillStyle = '#ffb52e';
  ctx.fillRect(-4, -3.4, 5, 6.8);
  ctx.fillStyle = '#d63a2e';
  ctx.fillRect(2, -3.4, 5, 6.8);
  ctx.restore();
}

/** The helipad: paint, not furniture — pencil rings and a bold H. */
function helipad(ctx, x, y) {
  pencilEllipse(ctx, x, y, 17, 15, 'rgba(247,234,210,0.85)', 551, 2.4);
  pencilEllipse(ctx, x, y, 12.5, 11, 'rgba(247,234,210,0.5)', 553, 1.4);
  text(ctx, 'H', x, y + 6.5, `800 17px ${FONT_UI}`, 'rgba(247,234,210,0.9)', 'center');
}

export function drawPitVillage(ctx) {
  // Ground scatter first: scrub clusters and loose rock, so the
  // buildings sit in a landscape, not on a blank sheet.
  for (const s of [...WEST_FIELD, ...CENTRE_FIELD]) {
    if (s.seed % 3 === 0) {
      paperChunk(ctx, s.x, s.y, s.r + 1.5, s.seed, '#6a625e', { verts: 5, squash: 0.8 });
    } else {
      const rnd = mulberry32(s.seed);
      ctx.fillStyle = 'rgba(46,94,52,0.75)';
      for (let k = 0; k < 5; k += 1) {
        ctx.beginPath();
        ctx.arc(s.x + (rnd() - 0.5) * 9, s.y + (rnd() - 0.5) * 7, 1.6 + rnd() * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  transporter(ctx, 338, 234, -0.52, '#ef476f', 1);
  transporter(ctx, 486, 468, 0.12, '#4cc9f0', 2);
  tent(ctx, 330, 300, '#ef476f', 421);
  tent(ctx, 352, 348, '#4cc9f0', 423);
  tent(ctx, 322, 396, '#ffd23f', 425);
  tent(ctx, 470, 430, '#2ec4b6', 427);
  tower(ctx, 428, 356);
  crane(ctx, 838, 452);
  safetyCar(ctx, 872, 500);
  // v11: the helipad moved east along the south shore — its old
  // spot sat directly under the sponsor row, so the boards hid the
  // ring's top half. By Bridge Landing it has the apron to itself.
  helipad(ctx, 905, 664);
}
