// results-table.js — the two panels of the finish screen: the race's
// final classification (times, gaps, best laps, tyres) and the Ember
// Cup standings after this round, with the points the race just paid.
// Both are computed tables, drawn in the same cream panel language.

import { panel, rr, text } from '../look/panel.js';
import { INK, INK_SOFT, RED, FONT_DISPLAY, FONT_UI } from '../look/palette.js';
import { formatTime } from '../race/lap-timing.js';
import { tyreLabel } from '../physics/tyre-wear.js';

export function drawClassification(ctx, rows, player, x, y, w) {
  const h = 52 + rows.length * 40 + 12;
  panel(ctx, x, y, w, h);
  text(ctx, 'FINAL CLASSIFICATION — EMBER GP', x + 20, y + 33, `800 17px ${FONT_DISPLAY}`, INK);
  text(ctx, 'ROUND 5', x + w - 20, y + 33, `800 12px ${FONT_UI}`, RED, 'right');
  rows.forEach((row, i) => {
    const ry = y + 62 + i * 40;
    if (row.car === player) {
      ctx.fillStyle = 'rgba(242,193,78,0.5)';
      rr(ctx, x + 10, ry - 25, w - 20, 36, 7); ctx.fill();
    }
    ctx.fillStyle = row.car.color;
    rr(ctx, x + 20, ry - 22, 25, 25, 5); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
    text(ctx, String(row.pos), x + 32.5, ry - 4, `800 15px ${FONT_UI}`, INK, 'center');
    text(ctx, row.car.name, x + 56, ry, `800 18px ${FONT_UI}`, INK);
    if (i === 0) text(ctx, 'WINNER', x + 56, ry + 15, `800 10px ${FONT_UI}`, RED);
    text(ctx, row.timeLabel, x + 300, ry, `700 16.5px ${FONT_UI}`, INK, 'right');
    text(ctx, row.gapLabel, x + 392, ry, `600 14.5px ${FONT_UI}`, INK_SOFT, 'right');
    text(ctx, `BEST ${formatTime(row.car.timing.bestLap)} · TYRES ${tyreLabel(row.car.tyres)}`, x + w - 20, ry, `600 12.5px ${FONT_UI}`, INK_SOFT, 'right');
  });
  return h;
}

export function drawCupStandings(ctx, table, carsByName, playerName, racePoints, x, y, w) {
  const h = 58 + table.length * 33 + 56;
  panel(ctx, x, y, w, h);
  text(ctx, 'EMBER CUP — STANDINGS', x + 20, y + 30, `800 16px ${FONT_DISPLAY}`, INK);
  text(ctx, 'AFTER ROUND 5 OF 6', x + 20, y + 50, `700 11px ${FONT_UI}`, INK_SOFT);
  text(ctx, 'PTS', x + w - 58, y + 30, `800 11px ${FONT_UI}`, INK_SOFT, 'right');
  text(ctx, 'R5', x + w - 20, y + 30, `800 11px ${FONT_UI}`, INK_SOFT, 'right');
  table.forEach((row, i) => {
    const ry = y + 84 + i * 33;
    const car = carsByName[row.name];
    if (row.name === playerName) {
      ctx.fillStyle = 'rgba(242,193,78,0.5)';
      rr(ctx, x + 10, ry - 20, w - 20, 29, 6); ctx.fill();
    }
    if (car) {
      ctx.fillStyle = car.color;
      ctx.fillRect(x + 20, ry - 12, 10, 10);
      ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.strokeRect(x + 20, ry - 12, 10, 10);
    }
    text(ctx, `${row.pos} ${row.name}`, x + 38, ry, `${row.name === playerName ? '800' : '600'} 14.5px ${FONT_UI}`, INK);
    text(ctx, row.wins ? `${row.wins} WIN${row.wins > 1 ? 'S' : ''}` : '—', x + 218, ry, `600 12px ${FONT_UI}`, INK_SOFT, 'center');
    text(ctx, `${row.pts}`, x + w - 58, ry, `800 16px ${FONT_UI}`, INK, 'right');
    text(ctx, `+${racePoints[row.name] || 0}`, x + w - 20, ry, `600 11px ${FONT_UI}`, INK_SOFT, 'right');
  });
  const fy = y + 84 + table.length * 33 + 22;
  text(ctx, 'NEXT: ROUND 6 · CINDER COAST FINAL — THE TITLE IS STILL OPEN', x + 20, fy, `800 11.5px ${FONT_UI}`, RED);
  return h;
}
