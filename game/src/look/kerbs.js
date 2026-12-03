// kerbs.js — red-and-white kerbs on the outside of every named corner:
// short alternating segments laid along both edges of the road through
// the corner's arc, the way a real circuit paints its apexes.

import { mainPath, pointAt, CORNERS, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';

const RED = '#c33d38';
const WHITE = '#f2ead8';

export function drawKerbs(ctx) {
  ctx.lineCap = 'butt';
  for (const c of CORNERS) {
    if (c.frac === 0) continue; // the start line has the chequers instead
    for (const side of [-1, 1]) {
      const lat = side * (TRACK_HALF_WIDTH + 3);
      const segs = 8;
      for (let k = 0; k < segs; k += 1) {
        const f0 = c.frac - 0.02 + (k / segs) * 0.04;
        const f1 = c.frac - 0.02 + ((k + 1) / segs) * 0.04;
        const a = pointAt(mainPath, f0 * mainPath.length);
        const b = pointAt(mainPath, f1 * mainPath.length);
        ctx.beginPath();
        ctx.moveTo(a.x + -a.dy * lat, a.y + a.dx * lat);
        ctx.lineTo(b.x + -b.dy * lat, b.y + b.dx * lat);
        ctx.strokeStyle = k % 2 === 0 ? RED : WHITE;
        ctx.lineWidth = 7;
        ctx.stroke();
      }
    }
  }
  ctx.lineCap = 'round';
}
