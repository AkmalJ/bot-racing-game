// timing-rail.js — the timing tower as a fixed right rail on gameplay
// shots: a solid cream column beside the scene, never over it. The
// order and gaps up top, the player's last sector and tyre state in
// the middle, and the circuit map at the bottom.

import { towerRows } from '../race/position-tower.js';
import { formatGap, formatTime } from '../race/lap-timing.js';
import { lastSplit, bestSplit, splitLabel } from '../race/sector-timing.js';
import { tyreLabel } from '../physics/tyre-wear.js';
import { lavaLevelForLap } from '../sim/lava-rise.js';
import { drawLavaGauge } from './lava-gauge.js';
import { drawMinimap } from './minimap.js';
import { rr, text } from '../look/panel.js';
import { CREAM, INK, INK_SOFT, GOLD, RED, FONT_UI, RAIL_W } from '../look/palette.js';
import { fibre } from '../look/paper.js';

export function drawTimingRail(ctx, race) {
  const x0 = 1280 - RAIL_W;
  // The rail is a tall strip of cream stock pinned beside the scene:
  // its shadow falls left onto the world before the strip itself.
  ctx.fillStyle = 'rgba(30,19,10,0.10)';
  ctx.fillRect(x0 - 6, 64, 5, 560);
  ctx.fillStyle = 'rgba(30,19,10,0.18)';
  ctx.fillRect(x0 - 3, 64, 3, 560);
  ctx.fillStyle = CREAM;
  ctx.fillRect(x0, 64, RAIL_W, 560);
  fibre(ctx, 1207, x0, 64, RAIL_W, 560, 300, 0.05);
  ctx.fillStyle = INK;
  ctx.fillRect(x0, 64, 3, 560);
  const p = race.player;
  // Tower.
  text(ctx, 'TIMING TOWER', x0 + 16, 94, `800 13px ${FONT_UI}`, RED);
  text(ctx, 'TYRE', 1210, 94, `800 11px ${FONT_UI}`, INK_SOFT, 'right');
  text(ctx, 'GAP', 1264, 94, `800 11px ${FONT_UI}`, INK_SOFT, 'right');
  const rows = towerRows(race.cars);
  rows.forEach((row, i) => {
    const y = 120 + i * 27;
    if (row.car === p) {
      ctx.fillStyle = 'rgba(242,193,78,0.55)';
      rr(ctx, x0 + 8, y - 20, RAIL_W - 16, 27, 5); ctx.fill();
    }
    ctx.fillStyle = row.car.color;
    ctx.fillRect(x0 + 16, y - 11, 11, 11);
    ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.strokeRect(x0 + 16, y - 11, 11, 11);
    // The compound dot: blue for the COOL set, a hollow ring for
    // the standard — the tower reads compound at a glance.
    if (row.car.tyres.cool) {
      ctx.fillStyle = '#4cc9f0';
      ctx.beginPath(); ctx.arc(x0 + 35, y - 5, 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke();
    } else {
      ctx.strokeStyle = INK_SOFT; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(x0 + 35, y - 5, 3.6, 0, Math.PI * 2); ctx.stroke();
    }
    text(ctx, `${row.pos} ${row.car.name}`, x0 + 46, y, `${row.car === p ? '800' : '600'} 14px ${FONT_UI}`, INK);
    text(ctx, `${Math.round(row.car.tyres.wear)}%`, 1210, y, `600 11px ${FONT_UI}`, INK_SOFT, 'right');
    text(ctx, row.gap === null ? 'LEADER' : formatGap(row.gap), 1264, y, `600 12px ${FONT_UI}`, INK_SOFT, 'right');
  });
  // Sector book.
  let y = 120 + 8 * 27 + 12;
  ctx.fillStyle = 'rgba(35,32,43,0.2)';
  ctx.fillRect(x0 + 16, y, RAIL_W - 32, 2);
  y += 24;
  text(ctx, 'LAST SECTOR', x0 + 16, y, `800 11px ${FONT_UI}`, INK_SOFT);
  const split = lastSplit(p.timing);
  text(ctx, split ? `${splitLabel(split)} · BEST ${bestSplit(p.timing, split.sector)?.toFixed(3) ?? '—'}` : '—', x0 + 16, y + 22, `800 14.5px ${FONT_UI}`, INK);
  // The lava gauge: the island's pressure, in the rail like everything else.
  y = drawLavaGauge(ctx, lavaLevelForLap(p.timing.lap), x0 + 16, y + 44, RAIL_W - 32);
  // Tyres.
  y += 6;
  text(ctx, `TYRES ${tyreLabel(p.tyres)}${p.tyres.cool ? ' · COOL' : ''}`, x0 + 16, y, `800 11px ${FONT_UI}`, INK_SOFT);
  ctx.fillStyle = '#d8c9a3';
  rr(ctx, x0 + 16, y + 10, RAIL_W - 32, 12, 6); ctx.fill();
  ctx.fillStyle = p.tyres.wear > 45 ? '#2e9e5b' : RED;
  rr(ctx, x0 + 16, y + 10, Math.max(8, (RAIL_W - 32) * p.tyres.wear / 100), 12, 6); ctx.fill();
  text(ctx, `RACE TIME ${formatTime(race.time)}`, x0 + 16, y + 42, `700 12px ${FONT_UI}`, INK_SOFT);
  // Circuit map at the rail's foot.
  text(ctx, 'CIRCUIT MAP · GOLD = BRIDGE', x0 + 16, 512, `800 11px ${FONT_UI}`, INK_SOFT);
  drawMinimap(ctx, race, x0 + 17, 522, 0.148);
}
