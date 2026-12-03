// start-line.js — the finish that means something: the chequered line
// across the full road at the lap's zero point, a FINISH board on the
// apron beside it, and the three gold sector gates. Crossing the
// chequers is what ends the lap; the drawing makes that unmissable.

import { mainPath, pointAt, VOLCANO, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { gates } from '../track/checkpoint-gates.js';
import { text, textOnWorld } from './panel.js';
import { GOLD, CREAM, FONT_UI } from './palette.js';
import { tape } from './paper.js';

export function drawStartLine(ctx) {
  const start = pointAt(mainPath, 0);
  ctx.save();
  ctx.translate(start.x, start.y);
  ctx.rotate(Math.atan2(start.dy, start.dx) + Math.PI / 2);
  const sq = TRACK_HALF_WIDTH / 4;
  // The chequer strip is a glued paper band: shadow underneath.
  ctx.fillStyle = 'rgba(30,19,10,0.25)';
  ctx.fillRect(-TRACK_HALF_WIDTH + 3, -9 + 4, TRACK_HALF_WIDTH * 2, 18);
  for (let rI = 0; rI < 2; rI += 1) {
    for (let cI = -4; cI < 4; cI += 1) {
      ctx.fillStyle = (rI + cI) % 2 === 0 ? '#f5f2ea' : '#191722';
      ctx.fillRect(cI * sq, -9 + rI * 9, sq, 9);
    }
  }
  ctx.restore();
  // FINISH board on the apron, clear of the road: offset from the line
  // along whichever lateral direction points away from the volcano.
  let ox = -start.dy;
  let oy = start.dx;
  if ((start.x + ox - VOLCANO.x) * ox + (start.y + oy - VOLCANO.y) * oy < 0) { ox = -ox; oy = -oy; }
  const fx = start.x + ox * 82;
  const fy = start.y + oy * 82 + 10;
  // A paper sign on the apron: dark card, taped corners.
  ctx.fillStyle = 'rgba(30,19,10,0.28)';
  ctx.fillRect(fx - 44 + 3, fy - 13 + 4, 88, 24);
  ctx.fillStyle = '#23202b';
  ctx.fillRect(fx - 44, fy - 13, 88, 24);
  tape(ctx, fx - 30, fy - 13, 24, -0.05, 9);
  tape(ctx, fx + 30, fy - 13, 24, 0.05, 9);
  text(ctx, 'FINISH', fx, fy + 5, `800 14px ${FONT_UI}`, CREAM, 'center');
}

export function drawGates(ctx, withText) {
  for (const gate of gates) {
    ctx.save();
    ctx.translate(gate.x, gate.y);
    ctx.rotate(gate.angle + Math.PI / 2);
    ctx.fillStyle = GOLD;
    ctx.fillRect(-TRACK_HALF_WIDTH, -3, TRACK_HALF_WIDTH * 2, 6);
    ctx.restore();
    if (withText) {
      // Each gate's label goes on whichever side of its line is emptier:
      // gate 1's to the east, gate 2's below its line, gate 3's above.
      const lx = gate.sector === 1 ? gate.x + 78 : gate.x;
      const ly = gate.sector === 2 ? gate.y + TRACK_HALF_WIDTH + 20 : gate.y - TRACK_HALF_WIDTH - 9;
      textOnWorld(ctx, `GATE ${gate.sector}`, lx, ly, `700 12px ${FONT_UI}`, GOLD);
    }
  }
}
