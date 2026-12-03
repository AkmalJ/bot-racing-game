// kerbs.js — red-and-white kerbs on the outside of every named corner:
// short alternating segments laid along both edges of the road through
// the corner's arc, the way a real circuit paints its apexes.

import { mainPath, pointAt, CORNERS, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { mulberry32 } from './rng.js';

const RED = '#c33d38';
const WHITE = '#f2ead8';

export function drawKerbs(ctx) {
  ctx.lineCap = 'butt';
  CORNERS.forEach((c, ci) => {
    if (c.frac === 0) return; // the start line has the chequers instead
    const chip = mulberry32(7000 + ci * 31);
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
        // — The worn pass: paint is a season old. A grime wash dulls
        // every block, chips of the OTHER colour and of bare dark
        // tarmac fleck each segment, and the odd block has a patch
        // worn clean through to grey.
        ctx.beginPath();
        ctx.moveTo(a.x + -a.dy * lat, a.y + a.dx * lat);
        ctx.lineTo(b.x + -b.dy * lat, b.y + b.dx * lat);
        ctx.strokeStyle = 'rgba(28,22,18,0.13)';
        ctx.lineWidth = 7;
        ctx.stroke();
        for (let d = 0; d < 6; d += 1) {
          const u = chip();
          const px = a.x + (b.x - a.x) * u;
          const py = a.y + (b.y - a.y) * u;
          const off = (chip() - 0.5) * 5.4;
          ctx.fillStyle = chip() > 0.45 ? 'rgba(24,20,18,0.55)' : (k % 2 === 0 ? 'rgba(242,234,216,0.5)' : 'rgba(195,61,56,0.45)');
          ctx.beginPath();
          ctx.arc(px + -a.dy * off, py + a.dx * off, 0.8 + chip() * 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
        if (chip() > 0.72) {
          const u = 0.25 + chip() * 0.5;
          const px = a.x + (b.x - a.x) * u;
          const py = a.y + (b.y - a.y) * u;
          ctx.fillStyle = 'rgba(70,66,72,0.5)';
          ctx.beginPath();
          ctx.ellipse(px, py, 3.4, 2.2, Math.atan2(b.y - a.y, b.x - a.x), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  });
  ctx.lineCap = 'round';
}
