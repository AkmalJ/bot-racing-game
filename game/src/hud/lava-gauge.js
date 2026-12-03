// lava-gauge.js — the island's pressure gauge for the timing rail:
// five pips for the five laps of lava, the level the race has reached,
// and the deck burn rate that level is charging. Everything it prints
// comes from sim/lava-rise.js — the same table the tyres actually pay.

import { deckHeatRate, MAX_LAVA_LEVEL } from '../sim/lava-rise.js';
import { rr, text } from '../look/panel.js';
import { INK, INK_SOFT, RED, FONT_UI } from '../look/palette.js';

const LAVA_DEEP = '#c24e0a';
const LAVA_HOT = '#ff7d16';

/**
 * Draw the gauge at (x, y) inside a rail of the given width.
 * Returns the y just below the gauge.
 */
export function drawLavaGauge(ctx, level, x, y, w) {
  text(ctx, 'LAVA — MT EMBER RISING', x, y, `800 11px ${FONT_UI}`, RED);
  text(ctx, `LAP ${level + 1}`, x + w, y, `800 11px ${FONT_UI}`, INK, 'right');
  // v11: pips narrowed (24 → 18) — at 24 the row ran under the
  // right-aligned DECK rate text and the last pip hid behind it.
  const pipW = 18;
  const gap = 3;
  for (let i = 0; i <= MAX_LAVA_LEVEL; i += 1) {
    const px = x + i * (pipW + gap);
    if (i <= level) {
      ctx.fillStyle = i === level ? LAVA_HOT : LAVA_DEEP;
      rr(ctx, px, y + 8, pipW, 10, 3); ctx.fill();
    } else {
      ctx.fillStyle = '#d8c9a3';
      rr(ctx, px, y + 8, pipW, 10, 3); ctx.fill();
    }
  }
  text(ctx, `DECK ${deckHeatRate(level).toFixed(1)}%/S`, x + w, y + 17, `800 10.5px ${FONT_UI}`, INK_SOFT, 'right');
  return y + 26;
}
