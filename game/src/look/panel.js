// panel.js — the shared drawing primitives: rounded rects, the cream
// panel with its ink border and soft shadow, one text helper with the
// game's baseline conventions, and a filled pill. Every HUD module
// builds on these so padding and borders stay identical everywhere.

import { CREAM, INK } from './palette.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = 'rgba(20,16,26,0.35)';
  rr(ctx, x + 3, y + 4, w, h, 10); ctx.fill();
  ctx.fillStyle = fill || CREAM;
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
}

export function text(ctx, str, x, y, font, color, align) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

/** Outlined text for labels that sit on the world itself. */
export function textOnWorld(ctx, str, x, y, font, color, align) {
  ctx.font = font;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(24,18,12,0.75)';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function pill(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, h / 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
}

/** Stroke a whole path's samples as one polyline. */
export function strokePath(ctx, path, width, color, closed) {
  ctx.beginPath();
  const n = path.samples.length;
  for (let i = 0; i < n; i += 1) {
    const p = path.samples[i];
    if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
  }
  if (closed !== false) ctx.closePath();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.stroke();
}
