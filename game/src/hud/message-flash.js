// message-flash.js — the race's own voice during live play: when a
// lap completes or the final lap starts, the grand prix flashes a
// message, and this draws it as the same slim banner the staged shots
// use, pinned to the scene's top edge while the message lives.

import { drawEventBanner } from './event-banner.js';

export function drawMessageFlash(ctx, rect, race) {
  if (race.message && race.time < race.messageUntil) {
    drawEventBanner(ctx, rect, race.message, '');
  }
}
