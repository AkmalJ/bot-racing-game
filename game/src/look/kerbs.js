// kerbs.js — red-and-white kerbs on the outside of every named
// corner: alternating strips of red and white paper glued along
// both edges of the road through the corner's arc. Each strip is
// its own little rectangle, turned a degree off its neighbour and
// a hair out of line — glued by hand, not printed — with its own
// tiny shadow and a few paper flecks where the season has worn it.

import { mainPath, pointAt, CORNERS, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { mulberry32 } from './rng.js';
import { tiltFor } from './paper.js';
import { roadEdgeWobble } from './asphalt.js';

const RED = '#c23b31';
const WHITE = '#f2ead8';

export function drawKerbs(ctx) {
  CORNERS.forEach((c, ci) => {
    if (c.frac === 0) return; // the start line has the chequers instead
    const chip = mulberry32(7000 + ci * 31);
    for (const side of [-1, 1]) {
      const segs = 8;
      for (let k = 0; k < segs; k += 1) {
        // v9: each strip is its own cut — its window along the arc
        // is nudged, its length varies (some strips overlap their
        // neighbour, some leave a hair of a gap), and its line
        // rides the road's own hand-cut edge wobble.
        const nudge = (chip() - 0.5) * 0.0016;
        const f0 = c.frac - 0.02 + (k / segs) * 0.04 + nudge;
        const f1 = c.frac - 0.02 + ((k + 1) / segs) * 0.04 + nudge;
        const fm = (f0 + f1) / 2;
        const lat = side * (TRACK_HALF_WIDTH + 3) + roadEdgeWobble(fm, side) * 0.92 + (chip() - 0.5) * 1.1;
        const a = pointAt(mainPath, f0 * mainPath.length);
        const b = pointAt(mainPath, f1 * mainPath.length);
        const ax = a.x + -a.dy * lat;
        const ay = a.y + a.dx * lat;
        const bx = b.x + -b.dy * lat;
        const by = b.y + b.dx * lat;
        const mx = (ax + bx) / 2;
        const my = (ay + by) / 2;
        const len = (Math.hypot(bx - ax, by - ay) + 1.6) * (0.86 + chip() * 0.3);
        const ang = Math.atan2(by - ay, bx - ax) + tiltFor(mx, my, 0.048);
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(ang);
        // The strip's shadow, then the strip itself.
        ctx.fillStyle = 'rgba(30,19,10,0.22)';
        ctx.fillRect(-len / 2 + 1.6, -3.4 + 2.2, len, 7.4);
        ctx.fillStyle = k % 2 === 0 ? RED : WHITE;
        ctx.fillRect(-len / 2, -3.7, len, 7.4);
        // Wear flecks: pinpricks of the other colour and of bare
        // dark stock, the way paper scuffs.
        for (let d = 0; d < 4; d += 1) {
          const px = (chip() - 0.5) * (len - 3);
          const py = (chip() - 0.5) * 5;
          ctx.fillStyle = chip() > 0.45 ? 'rgba(24,20,18,0.4)' : (k % 2 === 0 ? 'rgba(242,234,216,0.5)' : 'rgba(194,59,49,0.4)');
          ctx.beginPath();
          ctx.arc(px, py, 0.7 + chip() * 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  });
}
