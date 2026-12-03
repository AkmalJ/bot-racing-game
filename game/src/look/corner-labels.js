// corner-labels.js — the twelve corner names, and since the
// density pass they are no longer lettered flat on the apron:
// each name stands on its own little paper sign — a cream board
// on a stick, taped at the top, planted outside the corner on the
// side away from the volcano. A circuit you can navigate by its
// signs is a circuit that feels run by people.

import { mainPath, pointAt, VOLCANO, CORNERS, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { rr, text } from './panel.js';
import { CREAM, INK, FONT_UI } from './palette.js';
import { tape, tiltFor } from './paper.js';

function cornerSign(ctx, name, x, y) {
  ctx.font = `800 11px ${FONT_UI}`;
  const w = ctx.measureText(name).width + 18;
  const h = 19;
  // The stick, planted a little downhill of the board.
  ctx.strokeStyle = '#4a3a26';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.lineTo(x - 2, y + 13); ctx.stroke();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tiltFor(x, y, 0.035));
  // Sheet shadow, board, ink edge, tape.
  ctx.fillStyle = 'rgba(30,19,10,0.25)';
  rr(ctx, -w / 2 + 3, -h / 2 + 4, w, h, 3); ctx.fill();
  ctx.fillStyle = CREAM;
  rr(ctx, -w / 2, -h / 2, w, h, 3); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
  tape(ctx, 0, -h / 2 + 1, 24, 0.03, 7);
  text(ctx, name, 0, 4, `800 11px ${FONT_UI}`, INK, 'center');
  ctx.restore();
}

export function drawCornerLabels(ctx) {
  for (const c of CORNERS) {
    const p = pointAt(mainPath, c.frac * mainPath.length);
    let dx = p.x - VOLCANO.x;
    let dy = p.y - VOLCANO.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    const lx = p.x + dx * (TRACK_HALF_WIDTH + 27);
    const ly = p.y + dy * (TRACK_HALF_WIDTH + 27);
    cornerSign(ctx, c.name, lx, ly);
  }
}
