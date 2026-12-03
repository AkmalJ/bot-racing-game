// event-banner.js — the one overlay allowed inside the scene: a slim
// cream banner pinned to the scene's top edge, naming the system the
// shot is about, with its numbers in the subline. It never wanders
// into the middle of the frame and never covers a car.

import { panel, text } from '../look/panel.js';
import { INK, INK_SOFT, FONT_DISPLAY, FONT_UI } from '../look/palette.js';

export function drawEventBanner(ctx, rect, title, sub) {
  ctx.font = `800 19.5px ${FONT_DISPLAY}`;
  const tw = ctx.measureText(title).width;
  let sw = 0;
  if (sub) {
    ctx.font = `600 12.5px ${FONT_UI}`;
    sw = ctx.measureText(sub).width;
  }
  const w = Math.min(rect.w - 24, Math.max(tw, sw) + 48);
  const h = sub ? 58 : 42;
  const x = rect.x + (rect.w - w) / 2;
  const y = rect.y + 10;
  panel(ctx, x, y, w, h);
  text(ctx, title, rect.x + rect.w / 2, y + (sub ? 26 : 28), `800 19.5px ${FONT_DISPLAY}`, INK, 'center');
  if (sub) text(ctx, sub, rect.x + rect.w / 2, y + 48, `600 12.5px ${FONT_UI}`, INK_SOFT, 'center');
}
