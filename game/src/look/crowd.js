// crowd.js — the grandstand on the south shore by the finish line:
// a roofed, tiered stand packed with a dotted crowd in team colours,
// a few flags snapping above the roof, and a low marshal post. The
// crowd is scattered deterministically so it never shimmers between
// frames; on the title shot this is where the island feels inhabited.

import { text } from './panel.js';
import { scatter, mulberry32 } from './rng.js';
import { CREAM, FONT_UI } from './palette.js';
import { tiltFor } from './paper.js';

const CROWD = scatter(7, 210, 0, 0, 1, 1);
/** The stand's footprint, shared with the shadow pass. */
export const GRANDSTAND = { x: 306, y: 642, w: 176, h: 44 };
const COLOURS = ['#ffd23f', '#ef476f', '#4cc9f0', '#06d6a0', '#f7ead2', '#f77f00'];
const GOLD_FLAG = '#f2c14e';
const FLAG_RND = mulberry32(31);

export function drawGrandstand(ctx) {
  const { x, y, w, h } = GRANDSTAND;
  // v9: the whole stand sits a whisper off square — a big glued
  // piece never lands perfectly level. Rotation is about its own
  // centre and under half a degree; the crowd and roof go with it.
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(tiltFor(x + w / 2, y + h / 2, 0.007));
  ctx.translate(-(x + w / 2), -(y + h / 2));
  // The stand's paper shadow, south-east at the room's offset.
  ctx.fillStyle = 'rgba(30,19,10,0.20)';
  ctx.beginPath(); ctx.ellipse(x + w / 2 + 8, y + h + 6, w / 2, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(30,19,10,0.26)';
  ctx.beginPath(); ctx.ellipse(x + w / 2 + 5, y + h + 3, w / 2, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Tiered seating: three shade steps so the rows read as rows.
  ctx.fillStyle = '#7e2a30';
  ctx.fillRect(x, y, w, h);
  // The stand's south plinth: a darker base face below the tiers,
  // so the building has a foot in the world.
  ctx.fillStyle = '#57191e';
  ctx.fillRect(x - 3, y + h, w + 6, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(x - 3, y + h, w + 6, 1.6);
  ctx.fillStyle = '#93343b';
  ctx.fillRect(x, y, w, h * 0.62);
  ctx.fillStyle = '#a83e44';
  ctx.fillRect(x, y, w, h * 0.3);
  // Crowd: heads in team colours, denser toward the middle rows.
  for (let i = 0; i < CROWD.length; i += 1) {
    const c = CROWD[i];
    ctx.fillStyle = COLOURS[i % COLOURS.length];
    ctx.beginPath();
    ctx.arc(x + 6 + c.x * (w - 12), y + 7 + c.a * (h - 13), 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  // Roof on posts, with its own shadow line over the top row.
  ctx.fillStyle = 'rgba(20,14,10,0.25)';
  ctx.fillRect(x - 6, y - 2, w + 12, 6);
  ctx.fillStyle = '#f7ead2';
  ctx.fillRect(x - 6, y - 12, w + 12, 11);
  ctx.fillStyle = '#23202b';
  ctx.fillRect(x - 6, y - 12, w + 12, 3);
  ctx.fillStyle = '#4a4238';
  for (const px of [x - 2, x + w - 2]) ctx.fillRect(px, y - 2, 4, 6);
  // Bunting strung under the roof: a sagging line of pennants in team
  // colours — race day dressing, not architecture.
  ctx.strokeStyle = 'rgba(40,30,24,0.6)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 1);
  ctx.quadraticCurveTo(x + w / 2, y + 9, x + w + 4, y + 1);
  ctx.stroke();
  for (let i = 0; i < 11; i += 1) {
    const f = (i + 0.5) / 11;
    const bx = x - 4 + (w + 8) * f;
    const by = y + 1 + Math.sin(f * Math.PI) * 4.6;
    ctx.fillStyle = COLOURS[(i * 3 + 2) % COLOURS.length];
    ctx.beginPath();
    ctx.moveTo(bx - 4.4, by);
    ctx.lineTo(bx + 4.4, by);
    ctx.lineTo(bx, by + 7.6);
    ctx.closePath(); ctx.fill();
  }
  // Flags above the roof: poles with small team-colour pennants.
  for (let i = 0; i < 5; i += 1) {
    const fx = x + 14 + i * ((w - 28) / 4);
    ctx.strokeStyle = '#3a3230';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(fx, y - 12); ctx.lineTo(fx, y - 30); ctx.stroke();
    ctx.fillStyle = COLOURS[(i * 2 + 1) % COLOURS.length];
    const flip = FLAG_RND() > 0.5 ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(fx, y - 30);
    ctx.lineTo(fx + 11 * flip, y - 26.5);
    ctx.lineTo(fx, y - 23);
    ctx.closePath(); ctx.fill();
  }
  text(ctx, 'GRANDSTAND', x + w / 2, y + h + 15, `700 11px ${FONT_UI}`, 'rgba(247,234,210,0.85)', 'center');
  ctx.restore();
}

const HAIRPIN_CROWD = scatter(19, 74, 0, 0, 1, 1);
/** The hairpin stand's footprint: a smaller two-tier stand on the
 *  infield hill west of the Serpent, facing the Ember Hairpin. */
export const HAIRPIN_STAND = { x: 888, y: 362, w: 76, h: 27 };

export function drawHairpinStand(ctx) {
  const { x, y, w, h } = HAIRPIN_STAND;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.1 + tiltFor(x, y, 0.008));
  // Paper shadow, two seating tiers, the dotted crowd.
  ctx.fillStyle = 'rgba(30,19,10,0.24)';
  ctx.beginPath(); ctx.ellipse(4, h / 2 + 7, w / 2, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7e2a30';
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = '#a83e44';
  ctx.fillRect(-w / 2, -h / 2, w, h * 0.45);
  for (let i = 0; i < HAIRPIN_CROWD.length; i += 1) {
    const c = HAIRPIN_CROWD[i];
    ctx.fillStyle = COLOURS[(i * 5 + 1) % COLOURS.length];
    ctx.beginPath();
    ctx.arc(-w / 2 + 5 + c.x * (w - 10), -h / 2 + 5 + c.a * (h - 9), 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
  // A little roof on two posts and one flag.
  ctx.fillStyle = '#f7ead2';
  ctx.fillRect(-w / 2 - 3, -h / 2 - 8, w + 6, 7);
  ctx.fillStyle = '#23202b';
  ctx.fillRect(-w / 2 - 3, -h / 2 - 8, w + 6, 2.4);
  ctx.strokeStyle = '#3a3230';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(w / 2 - 6, -h / 2 - 8); ctx.lineTo(w / 2 - 6, -h / 2 - 19); ctx.stroke();
  ctx.fillStyle = GOLD_FLAG;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 6, -h / 2 - 19); ctx.lineTo(w / 2 + 4, -h / 2 - 16.5); ctx.lineTo(w / 2 - 6, -h / 2 - 14);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
