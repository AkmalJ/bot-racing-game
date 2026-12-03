// pit-buildings.js — the pit complex on the infield above the harbour
// straight: four pit boxes with coloured roofs, open fronts and tiny
// crew silhouettes waiting in the shade, and the lane's name lettered
// on the basalt above them. Since the volcano woke up the crews earn
// their keep: the lane in front of these boxes (look/pit-lane.js) is
// where a stop for COOL tyres is won or lost.

import { text } from './panel.js';
import { CREAM, FONT_UI } from './palette.js';
import { tiltFor } from './paper.js';

const BUNTING_COLOURS = ['#ef476f', '#ffd23f', '#4cc9f0', '#06d6a0', '#f77f00'];

/** Bunting strung across the pit lane on two poles south of the
 *  boxes: race-day dressing over the lane the stops are made in. */
function drawLaneBunting(ctx) {
  const y = 552;
  ctx.strokeStyle = '#3a3230';
  ctx.lineWidth = 2;
  for (const px of [592, 840]) {
    ctx.beginPath(); ctx.moveTo(px, y + 12); ctx.lineTo(px, y - 4); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(40,30,24,0.6)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(592, y - 4);
  ctx.quadraticCurveTo(716, y + 12, 840, y - 4);
  ctx.stroke();
  for (let i = 0; i < 13; i += 1) {
    const f = (i + 0.5) / 13;
    const bx = 592 + (840 - 592) * f;
    const by = y - 4 + Math.sin(f * Math.PI) * 8.5;
    ctx.fillStyle = BUNTING_COLOURS[i % BUNTING_COLOURS.length];
    ctx.beginPath();
    ctx.moveTo(bx - 4, by);
    ctx.lineTo(bx + 4, by);
    ctx.lineTo(bx, by + 7);
    ctx.closePath(); ctx.fill();
  }
}

const ROOFS = ['#ef476f', '#4cc9f0', '#ffd23f', '#06d6a0'];
const CREWS = [3, 2, 4, 2]; // silhouettes per box
/** The four boxes' footprints, shared with the shadow pass. */
export const PIT_BOXES = ROOFS.map((_, i) => ({ x: 600 + i * 58, y: 522, w: 50, h: 26 }));

export function drawPitBuildings(ctx, withText) {
  drawLaneBunting(ctx);
  const y = 522;
  if (withText) text(ctx, 'PIT LANE · CREWS READY', 716, y - 12, `700 12px ${FONT_UI}`, CREAM, 'center');
  for (let i = 0; i < 4; i += 1) {
    const x = 600 + i * 58;
    // v9: each box was glued down separately — a whisper of tilt
    // per box, about its own centre, so the row stops reading as
    // one stamped strip of four identical units.
    ctx.save();
    ctx.translate(x + 25, y + 13);
    ctx.rotate(tiltFor(x * 3 + i, y, 0.011));
    ctx.translate(-(x + 25), -(y + 13));
    // Dusk shadow, then the ground slab the box stands on — its
    // south face, so the building sits IN the world, not on it.
    ctx.fillStyle = 'rgba(15,12,10,0.32)';
    ctx.fillRect(x + 4, y + 5, 50, 26);
    ctx.fillStyle = '#241f2b';
    ctx.fillRect(x - 2, y + 25, 54, 6);
    ctx.fillStyle = '#3a3540';
    ctx.fillRect(x, y, 50, 26);
    ctx.fillStyle = '#14111a';
    ctx.fillRect(x + 5, y + 10, 40, 16); // open front
    // Crew silhouettes: head + shoulders dots standing in the opening.
    ctx.fillStyle = '#0b0910';
    for (let k = 0; k < CREWS[i]; k += 1) {
      const cx = x + 12 + k * 10;
      ctx.beginPath(); ctx.arc(cx, y + 17, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx - 2.6, y + 19, 5.2, 7);
    }
    // The lit interior: a pale paper window where the crew works.
    ctx.fillStyle = 'rgba(255,214,130,0.35)';
    ctx.fillRect(x + 5, y + 10, 40, 16);
    // Roof with a thin lit edge.
    ctx.fillStyle = ROOFS[i];
    ctx.fillRect(x - 3, y - 6, 56, 9);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x - 3, y - 6, 56, 2);
    ctx.restore();
  }
}
