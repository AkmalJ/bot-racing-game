// bottom-bar.js — the bottom frame bar and the spec line that runs
// along it: the game's whole inventory in one counted sentence, the
// way the winning entries sign their screenshots. Every number in it
// is a number the build actually contains.

import { CIRCUIT_KM } from '../track/circuit-shape.js';
import { DECK_HEAT_TABLE } from '../sim/lava-rise.js';
import { VENT_COUNT } from '../sim/steam-vents.js';
import { text } from '../look/panel.js';
import { CREAM, INK, INK_SOFT, FONT_UI, BOT_Y } from '../look/palette.js';
import { fibre } from '../look/paper.js';

export function drawBottomShell(ctx) {
  // The bottom strip's shadow falls UP onto the scene's lower edge.
  ctx.fillStyle = 'rgba(30,19,10,0.09)';
  ctx.fillRect(0, BOT_Y - 8, 1280, 5);
  ctx.fillStyle = 'rgba(30,19,10,0.18)';
  ctx.fillRect(0, BOT_Y - 4, 1280, 4);
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, BOT_Y, 1280, 720 - BOT_Y);
  fibre(ctx, 916, 0, BOT_Y, 1280, 720 - BOT_Y, 260, 0.05);
  ctx.fillStyle = INK;
  ctx.fillRect(0, BOT_Y, 1280, 3);
}

export function specLine() {
  return `EMBER GP · 8 DRIVERS · 5 LAPS · LAVA RISES ×4 · DECK HEAT ${DECK_HEAT_TABLE[0].toFixed(1)}→${DECK_HEAT_TABLE[4].toFixed(1)}%/S · 1 ERUPTION · PIT STOPS · 12 CORNERS · 2 ROUTES · ${VENT_COUNT} STEAM VENTS · 6 BOOST PADS · 6 CUP ROUNDS · ${CIRCUIT_KM} KM OF LAVA-SIDE TARMAC`;
}

export function drawSpecLine(ctx, y) {
  text(ctx, specLine(), 640, y || 714, `700 11.5px ${FONT_UI}`, INK_SOFT, 'center');
}
