// panel.js — the shared drawing primitives: rounded rects, the
// cream PAPER card with its ink border, layered sheet shadow, fibre
// grain and tape on its top corners, one text helper with the game's
// baseline conventions, and a filled pill. Every HUD module builds
// on these so padding and borders stay identical everywhere — and
// every card reads as a piece of the same collage as the world.

import { CREAM, INK } from './palette.js';
import { fibre, tape } from './paper.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function panel(ctx, x, y, w, h, fill) {
  // The sheet shadow: two passes, wide-and-faint then tight, so the
  // card floats over the scene the way every sheet in the world does.
  ctx.fillStyle = 'rgba(30,19,10,0.14)';
  rr(ctx, x + 6, y + 8, w, h, 11); ctx.fill();
  ctx.fillStyle = 'rgba(30,19,10,0.28)';
  rr(ctx, x + 3, y + 4, w, h, 10); ctx.fill();
  ctx.fillStyle = fill || CREAM;
  rr(ctx, x, y, w, h, 10); ctx.fill();
  // Fibre inside the card stock, clipped to the card.
  ctx.save();
  rr(ctx, x, y, w, h, 10);
  ctx.clip();
  fibre(ctx, Math.round(x * 3 + y * 7), x, y, w, h, Math.round((w * h) / 2600), 0.05);
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  rr(ctx, x, y, w, h, 10); ctx.stroke();
  // Tape on the top corners of any card wide enough to hold it —
  // the collage's loose ends are all taped down.
  if (w >= 150) {
    tape(ctx, x + 26, y + 1, 44, -0.06);
    tape(ctx, x + w - 26, y + 1, 44, 0.05);
  }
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
  ctx.fillStyle = 'rgba(30,19,10,0.16)';
  rr(ctx, x + 4, y + 6, w, h, h / 2); ctx.fill();
  ctx.fillStyle = 'rgba(30,19,10,0.26)';
  rr(ctx, x + 2, y + 3, w, h, h / 2); ctx.fill();
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, h / 2); ctx.fill();
  ctx.save();
  rr(ctx, x, y, w, h, h / 2);
  ctx.clip();
  fibre(ctx, Math.round(x * 5 + y * 3), x, y, w, h, Math.round((w * h) / 2400), 0.06);
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  rr(ctx, x, y, w, h, h / 2); ctx.stroke();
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
