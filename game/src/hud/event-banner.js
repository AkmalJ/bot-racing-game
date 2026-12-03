// event-banner.js — the one overlay allowed inside the scene: a slim
// cream banner pinned to the scene's top edge, naming the system the
// shot is about, with its numbers in the subline. It never wanders
// into the middle of the frame and never covers a car.

import { panel, text } from '../look/panel.js';
import { INK, INK_SOFT, GOLD, RED, FONT_DISPLAY, FONT_UI } from '../look/palette.js';

// drawCoverTitle — the cover shot's title treatment: one big sheet
// of the collage pinned at the scene's top-left, over the sea and
// the island's shoulder, never over the road. The game's name is
// set in display serif at cover size with the gold rule under it,
// the one rule in red beneath that, and the staged moment's own
// numbers as the subline. Staged covers only — a live race never
// wears it; the live title screen has the masthead instead.
export function drawCoverTitle(ctx, rect, cover) {
  ctx.font = `800 46px ${FONT_DISPLAY}`;
  const tw = ctx.measureText(cover.title).width;
  ctx.font = `800 13px ${FONT_UI}`;
  const rw = ctx.measureText(cover.rule).width;
  let sw = 0;
  if (cover.sub) {
    ctx.font = `600 12.5px ${FONT_UI}`;
    sw = ctx.measureText(cover.sub).width;
  }
  const w = Math.max(tw, rw, sw) + 44;
  const h = 118;
  const x = rect.x + 14;
  const y = rect.y + 10;
  panel(ctx, x, y, w, h);
  text(ctx, cover.title, x + 22, y + 52, `800 46px ${FONT_DISPLAY}`, INK);
  ctx.fillStyle = GOLD;
  ctx.fillRect(x + 24, y + 62, Math.max(120, tw * 0.62), 5);
  text(ctx, cover.rule, x + 22, y + 87, `800 13px ${FONT_UI}`, RED);
  if (cover.sub) text(ctx, cover.sub, x + 22, y + 107, `600 12.5px ${FONT_UI}`, INK_SOFT);
}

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
