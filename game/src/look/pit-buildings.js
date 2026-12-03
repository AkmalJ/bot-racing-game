// pit-buildings.js — the pit complex on the infield above the harbour
// straight: four pit boxes with coloured roofs and open fronts, and
// the lane's name lettered on the basalt above them. Crews wait here;
// nobody pits in a five-lap sprint, and the buildings say the island
// races properly.

import { text } from './panel.js';
import { CREAM, FONT_UI } from './palette.js';

const ROOFS = ['#ef476f', '#4cc9f0', '#ffd23f', '#06d6a0'];

export function drawPitBuildings(ctx, withText) {
  const y = 548;
  if (withText) text(ctx, 'PIT LANE · CREWS READY', 815, y - 12, `700 12px ${FONT_UI}`, CREAM, 'center');
  for (let i = 0; i < 4; i += 1) {
    const x = 700 + i * 58;
    ctx.fillStyle = 'rgba(15,12,10,0.3)';
    ctx.fillRect(x + 3, y + 4, 50, 26);
    ctx.fillStyle = '#3a3540';
    ctx.fillRect(x, y, 50, 26);
    ctx.fillStyle = '#191722';
    ctx.fillRect(x + 5, y + 10, 40, 16); // open front
    ctx.fillStyle = ROOFS[i];
    ctx.fillRect(x - 3, y - 6, 56, 9); // roof
  }
}
