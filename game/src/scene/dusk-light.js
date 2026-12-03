// dusk-light.js — the evening over the scene: a warm radial glow
// centred on the lava side of the island and a soft vignette at the
// scene edges, drawn in screen space after the world so the light
// falls on cars and tarmac alike, but never over the HUD bars.

import { toScreen } from '../feel/camera.js';

export function drawDuskLight(ctx, cam) {
  const { rect } = cam;
  const lava = toScreen(cam, 1010, 460);
  const glow = ctx.createRadialGradient(lava.x, lava.y, 10, lava.x, lava.y, rect.w * 0.55);
  glow.addColorStop(0, 'rgba(255,150,50,0.13)');
  glow.addColorStop(1, 'rgba(255,150,50,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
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
