// press-enter.js — the one call to action, as a gold pill: on the
// title bar's bottom strip and under the results. One shape, one
// place in the hierarchy, used everywhere the game asks for a key.

import { pill, text } from '../look/panel.js';
import { GOLD, INK, FONT_UI } from '../look/palette.js';

export function drawPressEnter(ctx, cx, cy, label) {
  const w = 340;
  const h = 42;
  pill(ctx, cx - w / 2, cy - h / 2, w, h, GOLD);
  text(ctx, label, cx, cy + 6, `800 16.5px ${FONT_UI}`, INK, 'center');
}
