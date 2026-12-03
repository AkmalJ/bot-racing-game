// top-bar.js — the race HUD's top frame bar: lap and position on the
// left, the clocks in the middle, weather and tyres next, and the big
// speed readout at the right. One cream bar, ink dividers, nothing
// floating over the road — everything a driver needs in one glance.

import { sectorOf } from '../track/checkpoint-gates.js';
import { CORNERS } from '../track/circuit-shape.js';
import { formatTime, TOTAL_LAPS } from '../race/lap-timing.js';
import { positionOf } from '../race/position-tower.js';
import { kmh } from '../physics/drift-model.js';
import { tyreLabel } from '../physics/tyre-wear.js';
import { gripLabel } from '../physics/ash-grip.js';
import { lavaLabel, lavaLevelForLap, lavaPressurePct } from '../sim/lava-rise.js';
import { text } from '../look/panel.js';
import { CREAM, INK, INK_SOFT, RED, FONT_UI } from '../look/palette.js';
import { fibre } from '../look/paper.js';

function divider(ctx, x) {
  ctx.fillStyle = 'rgba(35,32,43,0.25)';
  ctx.fillRect(x, 10, 2, 44);
}

export function drawBarShell(ctx) {
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, 1280, 64);
  // The bar is a long strip of the same cream stock as the cards:
  // fibre through it, and the strip's own shadow falling a few px
  // onto the scene below its ink edge.
  fibre(ctx, 515, 0, 0, 1280, 64, 210, 0.05);
  ctx.fillStyle = INK;
  ctx.fillRect(0, 62, 1280, 3);
  ctx.fillStyle = 'rgba(30,19,10,0.20)';
  ctx.fillRect(0, 65, 1280, 4);
  ctx.fillStyle = 'rgba(30,19,10,0.09)';
  ctx.fillRect(0, 69, 1280, 5);
}

export function drawTopBar(ctx, race) {
  drawBarShell(ctx);
  const p = race.player;
  const frac = p.progress - Math.floor(p.progress);
  const corner = CORNERS.reduce((acc, c) => (frac >= c.frac ? c : acc), CORNERS[CORNERS.length - 1]);
  // Lap + position.
  text(ctx, `LAP ${Math.min(p.timing.lap, TOTAL_LAPS)}/${TOTAL_LAPS}`, 16, 29, `800 25px ${FONT_UI}`, INK);
  text(ctx, `POS ${positionOf(race.cars, p)}/8 · SECTOR ${sectorOf(frac)} · ${corner.name}`, 16, 53, `700 12px ${FONT_UI}`, INK_SOFT);
  divider(ctx, 300);
  // Clocks.
  text(ctx, formatTime(race.time), 318, 29, `800 25px ${FONT_UI}`, INK);
  text(ctx, `BEST ${formatTime(p.timing.bestLap)} · LAST ${formatTime(p.timing.lastLap)}`, 318, 53, `700 12px ${FONT_UI}`, INK_SOFT);
  divider(ctx, 622);
  // Weather + tyres.
  const w = race.weather;
  text(ctx, w && w.kind === 'ashfall' ? 'ASHFALL' : 'CLEAR · DUSK', 640, 29, `800 17px ${FONT_UI}`, w && w.kind === 'ashfall' ? RED : INK);
  const lavaLevel = lavaLevelForLap(p.timing.lap);
  text(ctx, `${gripLabel(w)} · TYRES ${tyreLabel(p.tyres)} · ${lavaLabel(lavaLevel)} · PRESSURE ${lavaPressurePct(lavaLevel)}%`, 640, 53, `700 12px ${FONT_UI}`, INK_SOFT);
  divider(ctx, 946);
  // Speed, the biggest number on the bar.
  text(ctx, 'SPEED', 1264, 18, `800 10.5px ${FONT_UI}`, INK_SOFT, 'right');
  text(ctx, `${kmh(p)}`, 1180, 54, `800 40px ${FONT_UI}`, INK, 'right');
  text(ctx, 'KM/H', 1264, 54, `800 13px ${FONT_UI}`, RED, 'right');
}
