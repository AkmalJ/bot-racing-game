// crowd.js — the grandstand by the finish line: a roofed stand packed
// with a dotted crowd in team colours, and a low marshal post. The
// crowd is scattered deterministically so it never shimmers between
// frames; on the title shot this is where the island feels inhabited.

import { text } from './panel.js';
import { scatter } from './rng.js';
import { CREAM, FONT_UI } from './palette.js';

const CROWD = scatter(7, 150, 0, 0, 1, 1);
const COLOURS = ['#ffd23f', '#ef476f', '#4cc9f0', '#06d6a0', '#f7ead2', '#f77f00'];

export function drawGrandstand(ctx) {
  const x = 84;
  const y = 588;
  const w = 142;
  const h = 48;
  // Shadow, stand body, roof.
  ctx.fillStyle = 'rgba(15,12,10,0.35)';
  ctx.fillRect(x + 4, y + 5, w, h);
  ctx.fillStyle = '#8a2f35';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#f7ead2';
  ctx.fillRect(x - 5, y - 10, w + 10, 13);
  ctx.fillStyle = '#23202b';
  ctx.fillRect(x - 5, y - 10, w + 10, 3);
  // Crowd: five rows of heads in team colours.
  for (let i = 0; i < CROWD.length; i += 1) {
    const c = CROWD[i];
    ctx.fillStyle = COLOURS[i % COLOURS.length];
    ctx.beginPath();
    ctx.arc(x + 6 + c.x * (w - 12), y + 8 + c.a * (h - 14), 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, 'GRANDSTAND', x + w / 2, y + h + 15, `700 11px ${FONT_UI}`, 'rgba(247,234,210,0.85)', 'center');
}
