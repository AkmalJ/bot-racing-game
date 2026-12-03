// action-tags.js — mechanic maths pinned to the action itself: a
// small cream tag with a pointer, floating just clear of the car it
// describes. "BRIDGE −1.25 S" sits on the bridge car, "DRIFT · TYRES
// 62%" beside the drifting player — the number lives where it happens,
// not in a panel across the screen.

import { toScreen } from '../feel/camera.js';
import { text } from '../look/panel.js';
import { CREAM, INK, RED, FONT_UI } from '../look/palette.js';
import { towTarget } from '../feel/slipstream.js';
import { tyreLabel } from '../physics/tyre-wear.js';

function drawTag(ctx, sx, sy, head, sub) {
  ctx.font = `800 15px ${FONT_UI}`;
  const hw = ctx.measureText(head).width;
  let sw = 0;
  if (sub) {
    ctx.font = `700 11.5px ${FONT_UI}`;
    sw = ctx.measureText(sub).width;
  }
  const w = Math.max(hw, sw) + 26;
  const h = sub ? 46 : 30;
  const x = sx - w / 2;
  const y = sy - h;
  // The tag is a scrap of cream paper pinned over the action: its
  // shadow falls on the world first, then the pointer, then the tag.
  ctx.fillStyle = 'rgba(30,19,10,0.25)';
  ctx.beginPath(); ctx.roundRect(x + 3, y + 4, w, h, 7); ctx.fill();
  // Pointer first, so the panel overlaps its root.
  ctx.fillStyle = CREAM;
  ctx.beginPath();
  ctx.moveTo(sx - 6, y + h - 2);
  ctx.lineTo(sx + 6, y + h - 2);
  ctx.lineTo(sx, sy);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 7); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
  // A pin through the tag's top: a gold head with an ink rim.
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.arc(sx, y + 1, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
  text(ctx, head, sx, y + (sub ? 21 : 20), `800 15px ${FONT_UI}`, INK, 'center');
  if (sub) text(ctx, sub, sx, y + 38, `700 11.5px ${FONT_UI}`, RED, 'center');
}

/** Tags are staged in world coordinates; the camera places them. */
export function drawTags(ctx, cam, tags) {
  if (!tags) return;
  for (const tag of tags) {
    const pt = toScreen(cam, tag.x, tag.y);
    drawTag(ctx, pt.x + (tag.dx || 0), pt.y + (tag.dy || -16), tag.head, tag.sub);
  }
}

/** The tags a live race earns: a drifting player, a tow in range. */
export function buildLiveTags(race) {
  const tags = [];
  const p = race.player;
  if (p.drifting) {
    tags.push({ x: p.x, y: p.y - 22, head: `DRIFT · TYRES ${tyreLabel(p.tyres)}`, sub: 'wear +2.6%/s' });
  }
  const tow = towTarget(p, race.cars);
  if (tow && tow.inTow) {
    tags.push({ x: tow.car.x, y: tow.car.y - 22, head: `SLIPSTREAM · ${tow.car.name}`, sub: 'tow paying out' });
  }
  return tags;
}
