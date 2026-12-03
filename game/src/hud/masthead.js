// masthead.js — the title shot's top bar: the game's name set big in
// serif at the left, the hook line in red at the centre, and the cup
// context at the right. The scene below it stays completely clear —
// the volcano and the bridge are the picture, not a panel.

import { CIRCUIT_KM } from '../track/circuit-shape.js';
import { text } from '../look/panel.js';
import { INK, INK_SOFT, GOLD, RED, FONT_DISPLAY, FONT_UI } from '../look/palette.js';
import { drawBarShell } from './top-bar.js';

export function drawMasthead(ctx) {
  drawBarShell(ctx);
  text(ctx, 'EMBER GP', 18, 43, `800 34px ${FONT_DISPLAY}`, INK);
  ctx.fillStyle = GOLD;
  ctx.fillRect(20, 50, 148, 4);
  text(ctx, 'THE VOLCANO IS WAKING UP — EVERY LAP THE LAVA RISES, THE BRIDGE BURNS HOTTER, THE SERPENT FLOODS', 640, 40, `800 12.5px ${FONT_UI}`, RED, 'center');
  text(ctx, 'EMBER CUP · ROUND 5 OF 6', 1264, 28, `800 14px ${FONT_UI}`, INK, 'right');
  text(ctx, `MAGMA ISLE · ${CIRCUIT_KM} KM · CUT FROM PAPER`, 1264, 50, `700 12px ${FONT_UI}`, INK_SOFT, 'right');
}

/** The results screen's bar: what happened, and where it leaves the cup. */
export function drawResultsBar(ctx) {
  drawBarShell(ctx);
  text(ctx, 'RACE COMPLETE — FINAL CLASSIFICATION', 18, 41, `800 23px ${FONT_DISPLAY}`, INK);
  text(ctx, 'EMBER CUP · AFTER ROUND 5 OF 6', 1264, 28, `800 14px ${FONT_UI}`, INK, 'right');
  text(ctx, 'ONE ROUND LEFT · CINDER COAST FINAL', 1264, 50, `700 12px ${FONT_UI}`, INK_SOFT, 'right');
}
