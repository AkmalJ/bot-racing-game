// minimap.js — the whole circuit in miniature: the main loop in ink,
// the bridge picked out in gold, and every car a dot in its own
// colour with the player's ringed. It is how a zoomed shot still
// proves the track is one recognisable circuit.

import { mainPath } from '../track/circuit-shape.js';
import { shortcutPath } from '../track/lava-bridge.js';
import { strokePath } from '../look/panel.js';
import { GOLD, INK } from '../look/palette.js';

export function drawMinimap(ctx, race, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  strokePath(ctx, mainPath, 34, INK);
  strokePath(ctx, mainPath, 22, '#8f97a3');
  strokePath(ctx, shortcutPath, 13, GOLD);
  ctx.restore();
  for (const car of race.cars) {
    const dx = x + car.x * scale;
    const dy = y + car.y * scale;
    ctx.fillStyle = car === race.player ? GOLD : car.color;
    ctx.beginPath(); ctx.arc(dx, dy, car === race.player ? 4.2 : 3.1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
  }
}
