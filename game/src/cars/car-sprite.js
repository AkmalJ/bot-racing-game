// car-sprite.js — one racing car, CUT FROM PAPER: a coloured body
// piece with the pale cut edge showing all round it, a darker wing
// piece behind, a pale-blue windshield piece, a white paper number
// roundel, and the whole car turned a degree off true the way a
// glued piece lands. It throws the same paper shadow as every other
// sheet (plus the shadow pass in look/long-shadows.js underneath).
// The player gets the gold YOU marker pinned above the car, clear
// of the bodywork.

import { liveryFor } from './liveries.js';
import { rr, text } from '../look/panel.js';
import { GOLD, INK, FONT_UI } from '../look/palette.js';
import { tiltFor } from '../look/paper.js';
import { handRRPath } from '../look/handcut.js';
import { mulberry32 } from '../look/rng.js';

export function drawCar(ctx, car, isPlayer) {
  ctx.save();
  ctx.translate(car.x, car.y);
  // Paper shadow first, unrotated, at the room's offset.
  ctx.fillStyle = 'rgba(30,19,10,0.20)';
  ctx.beginPath(); ctx.ellipse(6, 8, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(30,19,10,0.26)';
  ctx.beginPath(); ctx.ellipse(4, 5, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
  // The car's own degree of scissor-tilt, seeded by the driver.
  ctx.rotate(car.angle + tiltFor(car.driverIndex * 37 + 5, car.driverIndex * 91 + 3, 0.028));
  if (car.boost > 0) {
    // A torn sliver of cyan paper for the boost flame.
    ctx.fillStyle = '#3fb6dd';
    ctx.beginPath();
    ctx.moveTo(-17, -4); ctx.lineTo(-29, 0); ctx.lineTo(-17, 4);
    ctx.closePath(); ctx.fill();
  }
  // Tyres: dark paper pieces poking out of the arches, pale hubs.
  for (const [tx, ty] of [[-12, -12], [-12, 9], [9, -12], [9, 9]]) {
    ctx.fillStyle = '#241f22';
    rr(ctx, tx, ty, 9, 4.6, 2); ctx.fill();
    ctx.fillStyle = 'rgba(240,235,220,0.8)';
    ctx.beginPath(); ctx.arc(tx + 4.5, ty + 2.3, 1.2, 0, Math.PI * 2); ctx.fill();
  }
  // v9 — every piece of the car is HAND-CUT: the rounded-rect
  // outlines go through look/handcut.js, so each corner is rounded
  // by a different amount and each edge drifts a whisper off true,
  // seeded per driver — no two cars are the same cut, and none of
  // them is a plotter's rounded rectangle any more.
  const cut = 5000 + car.driverIndex * 137;
  // Rear wing piece, behind the body.
  ctx.fillStyle = car.dark;
  handRRPath(ctx, -18, -11, 5.5, 22, 2, cut + 1, 0.55); ctx.fill();
  // Body: the dark under-piece first (it IS the cut edge's shadow
  // side), then the colour piece a hair smaller, then the pale cut
  // line stroked around the colour so the scissor edge shows.
  ctx.fillStyle = car.dark;
  handRRPath(ctx, -16, -10.5, 33, 21, 7, cut + 2, 0.85); ctx.fill();
  ctx.fillStyle = car.color;
  handRRPath(ctx, -14.5, -9, 30, 18, 6, cut + 3, 0.8); ctx.fill();
  ctx.strokeStyle = 'rgba(253,247,231,0.55)';
  ctx.lineWidth = 1.1;
  handRRPath(ctx, -14.5, -9, 30, 18, 6, cut + 3, 0.8); ctx.stroke();
  // Livery stripe: another paper strip glued across the body.
  const liv = liveryFor(car.driverIndex);
  ctx.fillStyle = liv.stripe;
  if (liv.style === 'centre') ctx.fillRect(-14, -2.6, 29, 5.2);
  else if (liv.style === 'twin') { ctx.fillRect(-14, -7.4, 29, 3.6); ctx.fillRect(-14, 3.8, 29, 3.6); }
  else ctx.fillRect(-14, 4.6, 29, 4.4);
  // Cockpit piece and the pale-blue windshield piece.
  ctx.fillStyle = car.dark;
  handRRPath(ctx, -4, -6.4, 11, 12.8, 3.4, cut + 4, 0.5); ctx.fill();
  ctx.fillStyle = '#bfe0ea';
  handRRPath(ctx, 3.2, -5.2, 5.4, 10.4, 2, cut + 5, 0.45); ctx.fill();
  ctx.strokeStyle = 'rgba(253,247,231,0.5)';
  ctx.lineWidth = 0.9;
  handRRPath(ctx, 3.2, -5.2, 5.4, 10.4, 2, cut + 5, 0.45); ctx.stroke();
  // Number roundel: a white paper disc with the number inked on —
  // v9: cut by hand, so it is a touch oval and sits a hair off the
  // spot a compass would have put it.
  const rrnd = mulberry32(cut + 6);
  const rcx = 11.5 + (rrnd() - 0.5) * 1.1;
  const rcy = (rrnd() - 0.5) * 1.1;
  ctx.fillStyle = '#faf3e0';
  ctx.beginPath(); ctx.ellipse(rcx, rcy, 5.6 * (1 + (rrnd() - 0.5) * 0.14), 5.6 * (1 + (rrnd() - 0.5) * 0.14), (rrnd() - 0.5) * 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(35,32,43,0.35)';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  text(ctx, String(car.driverIndex + 1), rcx, rcy + 3.6, `800 9.5px ${FONT_UI}`, INK, 'center');
  // Lamps: flat paper dots — headlights pale amber, tails red.
  ctx.fillStyle = '#ffd98f';
  for (const ly of [-6.2, 6.2]) { ctx.beginPath(); ctx.arc(16.6, ly, 1.7, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#e0483a';
  for (const ly of [-6.2, 6.2]) { ctx.beginPath(); ctx.arc(-17.6, ly, 1.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  if (isPlayer) {
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.moveTo(car.x, car.y - 32);
    ctx.lineTo(car.x - 7.5, car.y - 43);
    ctx.lineTo(car.x + 7.5, car.y - 43);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, 'YOU', car.x, car.y - 47, `800 13.5px ${FONT_UI}`, GOLD, 'center');
  }
}
