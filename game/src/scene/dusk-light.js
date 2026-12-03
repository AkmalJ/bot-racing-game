// dusk-light.js — the evening over the scene, drawn in screen space
// after the world so the light falls on cars and tarmac alike, but
// never over the HUD bars: warm pools glued to the volcano and the
// lava quarter, a cool teal shade settling in from the west, and a
// soft vignette at the scene edges. This is the pass that makes the
// shapes sit in one dusk instead of floating as flat stickers.

import { toScreen } from '../feel/camera.js';
import { glowPool } from '../look/light-glow.js';

export function drawDuskLight(ctx, cam) {
  const { rect } = cam;
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.w, rect.h);
  ctx.clip();
  // Warm pools: crater light and the lava quarter's bloom.
  const v = toScreen(cam, 513, 264);
  glowPool(ctx, v.x, v.y, rect.w * 0.42, '255,130,40', 0.13);
  const l = toScreen(cam, 950, 430);
  glowPool(ctx, l.x, l.y, rect.w * 0.3, '255,110,25', 0.11);
  // Cool shade from the west: the far side of the island cools first.
  const west = ctx.createLinearGradient(rect.x, 0, rect.x + rect.w * 0.55, 0);
  west.addColorStop(0, 'rgba(24,44,84,0.15)');
  west.addColorStop(1, 'rgba(24,44,84,0)');
  ctx.fillStyle = west;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.restore();
  // Vignette: two soft dark gradients at the scene's top and bottom.
  const top = ctx.createLinearGradient(0, rect.y, 0, rect.y + 46);
  top.addColorStop(0, 'rgba(12,8,14,0.20)');
  top.addColorStop(1, 'rgba(12,8,14,0)');
  ctx.fillStyle = top;
  ctx.fillRect(rect.x, rect.y, rect.w, 46);
  const bot = ctx.createLinearGradient(0, rect.y + rect.h - 46, 0, rect.y + rect.h);
  bot.addColorStop(0, 'rgba(12,8,14,0)');
  bot.addColorStop(1, 'rgba(12,8,14,0.20)');
  ctx.fillStyle = bot;
  ctx.fillRect(rect.x, rect.y + rect.h - 46, rect.w, 46);
}
