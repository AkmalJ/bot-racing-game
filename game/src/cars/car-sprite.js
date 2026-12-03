// car-sprite.js — one racing car, drawn properly: a soft shadow, four
// tyres poking out of the arches, a liveried body with its stripe, a
// dark cockpit with a pale windshield, a rear wing, and the driver's
// number big on the nose. The player gets the gold YOU marker pinned
// above the car, clear of the bodywork.

import { liveryFor } from './liveries.js';
import { rr, text } from '../look/panel.js';
import { GOLD, INK, FONT_UI } from '../look/palette.js';
import { mulberry32 } from '../look/rng.js';

export function drawCar(ctx, car, isPlayer) {
  ctx.save();
  ctx.translate(car.x, car.y);
  // Shadow first, unrotated, so it always falls the same way.
  ctx.fillStyle = 'rgba(10,8,14,0.38)';
  ctx.beginPath(); ctx.ellipse(3, 5, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.rotate(car.angle);
  if (car.boost > 0) {
    ctx.fillStyle = 'rgba(76,201,240,0.75)';
    ctx.beginPath();
    ctx.moveTo(-17, -4); ctx.lineTo(-30 - Math.random() * 7, 0); ctx.lineTo(-17, 4);
    ctx.closePath(); ctx.fill();
  }
  // Tyres, with pale hubs so the wheels read at screenshot scale.
  for (const [tx, ty] of [[-12, -12], [-12, 9], [9, -12], [9, 9]]) {
    ctx.fillStyle = '#17141c';
    rr(ctx, tx, ty, 9, 4.6, 2); ctx.fill();
    ctx.fillStyle = 'rgba(230,225,210,0.7)';
    ctx.beginPath(); ctx.arc(tx + 4.5, ty + 2.3, 1.2, 0, Math.PI * 2); ctx.fill();
  }
  // Rear wing, with the shadow it throws on the tail.
  ctx.fillStyle = 'rgba(8,6,10,0.22)';
  rr(ctx, -16.6, -8.6, 5.5, 22, 2); ctx.fill();
  ctx.fillStyle = car.dark;
  rr(ctx, -18, -11, 5.5, 22, 2); ctx.fill();
  // Body and livery stripe.
  ctx.fillStyle = car.dark;
  rr(ctx, -16, -10.5, 33, 21, 7); ctx.fill();
  ctx.fillStyle = car.color;
  rr(ctx, -14.5, -9, 30, 18, 6); ctx.fill();
  const liv = liveryFor(car.driverIndex);
  ctx.fillStyle = liv.stripe;
  if (liv.style === 'centre') ctx.fillRect(-14, -2.6, 29, 5.2);
  else if (liv.style === 'twin') { ctx.fillRect(-14, -7.4, 29, 3.6); ctx.fillRect(-14, 3.8, 29, 3.6); }
  else ctx.fillRect(-14, 4.6, 29, 4.4);
  // Paint texture: metallic flake stippled through the colour coat
  // (clipped to the bodywork) and the panel shut-lines a real shell
  // carries — a door line behind the cockpit, a bonnet seam ahead
  // of it. Seeded per driver, so every car wears its own paint.
  ctx.save();
  rr(ctx, -14.5, -9, 30, 18, 6);
  ctx.clip();
  const flake = mulberry32(3100 + car.driverIndex * 7);
  for (let i = 0; i < 30; i += 1) {
    ctx.fillStyle = flake() > 0.4 ? 'rgba(255,255,255,0.20)' : 'rgba(10,8,14,0.16)';
    ctx.beginPath();
    ctx.arc(-14 + flake() * 29, -8.5 + flake() * 17, 0.5 + flake() * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(10,8,14,0.22)';
  ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.moveTo(1.5, -8.6); ctx.lineTo(1.5, 8.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8.5, -7.6); ctx.lineTo(8.5, 7.6); ctx.stroke();
  ctx.restore();
  // Body shading over the paint: a lit top plane, a shaded lower
  // flank — the car reads shaped, not stickered.
  rr(ctx, -13, -8.2, 27, 6.4, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fill();
  rr(ctx, -13, 3.4, 27, 5.2, 4);
  ctx.fillStyle = 'rgba(8,8,14,0.16)';
  ctx.fill();
  // Cockpit and windshield, with a roof panel catching the dusk and
  // a glint down the glass.
  ctx.fillStyle = car.dark;
  rr(ctx, -4, -6.4, 11, 12.8, 3.4); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  rr(ctx, -3.2, -4.6, 5.6, 9.2, 2.2); ctx.fill();
  ctx.fillStyle = '#bfe9f7';
  rr(ctx, 3.2, -5.2, 5.4, 10.4, 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  rr(ctx, 6.9, -5.2, 1.7, 10.4, 1); ctx.fill();
  // Number disc on the nose.
  ctx.fillStyle = '#f7ead2';
  ctx.beginPath(); ctx.arc(11.5, 0, 5.6, 0, Math.PI * 2); ctx.fill();
  text(ctx, String(car.driverIndex + 1), 11.5, 3.6, `800 9.5px ${FONT_UI}`, INK, 'center');
  // Dusk lamps: a warm glow pooling off the nose, twin headlights,
  // and red tails — at this hour every car runs lit.
  ctx.fillStyle = 'rgba(255,200,110,0.16)';
  ctx.beginPath(); ctx.ellipse(19, 0, 7.5, 8.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,150,0.95)';
  for (const ly of [-6.2, 6.2]) { ctx.beginPath(); ctx.arc(16.6, ly, 1.7, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,64,44,0.9)';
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
