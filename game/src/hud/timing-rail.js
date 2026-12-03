// timing-rail.js — the timing tower as a fixed right rail on gameplay
// shots: a solid cream column beside the scene, never over it. The
// order and gaps up top, the player's last sector and tyre state in
// the middle, and the circuit map at the bottom.

import { towerRows } from '../race/position-tower.js';
import { formatGap, formatTime } from '../race/lap-timing.js';
import { lastSplit, bestSplit, splitLabel } from '../race/sector-timing.js';
import { tyreLabel } from '../physics/tyre-wear.js';
import { drawMinimap } from './minimap.js';
import { rr, text } from '../look/panel.js';
import { CREAM, INK, INK_SOFT, GOLD, RED, FONT_UI, RAIL_W } from '../look/palette.js';

export function drawTimingRail(ctx, race) {
  const x0 = 1280 - RAIL_W;
  ctx.fillStyle = CREAM;
  ctx.fillRect(x0, 64, RAIL_W, 560);
  ctx.fillStyle = INK;
  ctx.fillRect(x0, 64, 3, 560);
  const p = race.player;
  // Tower.
  text(ctx, 'TIMING TOWER', x0 + 16, 94, `800 13px ${FONT_UI}`, RED);
  text(ctx, 'GAP', 1264, 94, `800 11px ${FONT_UI}`, INK_SOFT, 'right');
  const rows = towerRows(race.cars);
  rows.forEach((row, i) => {
    const y = 122 + i * 29;
    if (row.car === p) {
      ctx.fillStyle = 'rgba(242,193,78,0.55)';
      rr(ctx, x0 + 8, y - 20, RAIL_W - 16, 27, 5); ctx.fill();
    }
    ctx.fillStyle = row.car.color;
    ctx.fillRect(x0 + 16, y - 11, 11, 11);
    ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.strokeRect(x0 + 16, y - 11, 11, 11);
    text(ctx, `${row.pos} ${row.car.name}`, x0 + 34, y, `${row.car === p ? '800' : '600'} 14px ${FONT_UI}`, INK);
    text(ctx, row.gap === null ? 'LEADER' : formatGap(row.gap), 1264, y, `600 12px ${FONT_UI}`, INK_SOFT, 'right');
  });
  // Sector book.
  let y = 122 + 8 * 29 + 14;
  ctx.fillStyle = 'rgba(35,32,43,0.2)';
  ctx.fillRect(x0 + 16, y, RAIL_W - 32, 2);
  y += 26;
  text(ctx, 'LAST SECTOR', x0 + 16, y, `800 11px ${FONT_UI}`, INK_SOFT);
  const split = lastSplit(p.timing);
  text(ctx, split ? `${splitLabel(split)} · BEST ${bestSplit(p.timing, split.sector)?.toFixed(3) ?? '—'}` : '—', x0 + 16, y + 24, `800 14.5px ${FONT_UI}`, INK);
  // Tyres.
  y += 58;
  text(ctx, `TYRES ${tyreLabel(p.tyres)}`, x0 + 16, y, `800 11px ${FONT_UI}`, INK_SOFT);
  ctx.fillStyle = '#d8c9a3';
  rr(ctx, x0 + 16, y + 10, RAIL_W - 32, 12, 6); ctx.fill();
  ctx.fillStyle = p.tyres.wear > 45 ? '#2e9e5b' : RED;
  rr(ctx, x0 + 16, y + 10, Math.max(8, (RAIL_W - 32) * p.tyres.wear / 100), 12, 6); ctx.fill();
  text(ctx, `RACE TIME ${formatTime(race.time)}`, x0 + 16, y + 44, `700 12px ${FONT_UI}`, INK_SOFT);
  // Circuit map at the rail's foot.
  text(ctx, 'CIRCUIT MAP · GOLD = BRIDGE', x0 + 16, 512, `800 11px ${FONT_UI}`, INK_SOFT);
  drawMinimap(ctx, race, x0 + 17, 522, 0.148);
}
