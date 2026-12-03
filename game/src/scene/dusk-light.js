// dusk-light.js — the evening over the scene, drawn in screen space
// after the world so the light falls on cars and tarmac alike, but
// never over the HUD bars. Three layers: the GRADE (a low sun
// entering warm from the west, the east shore cooling into deep
// teal corners, an amber wash pooled around the lava side), the
// BLOOM (additive light spilling off the crater, the river and the
// bridge deck until the lava genuinely glows), and a sheet of PAPER
// GRAIN over the scene only — the cream HUD bars stay clean, and
// that contrast is the illustrated look.

import { toScreen } from '../feel/camera.js';
import { glowPool } from '../look/light-glow.js';
import { paperGrain } from '../look/grain.js';
import { VOLCANO, LAVA_RIVER } from '../track/circuit-shape.js';

export function drawDuskLight(ctx, cam) {
  const { rect } = cam;
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.w, rect.h);
  ctx.clip();
  // Warm pools: crater light and the lava quarter's bloom.
  const v = toScreen(cam, VOLCANO.x, VOLCANO.y);
  glowPool(ctx, v.x, v.y, rect.w * 0.42, '255,130,40', 0.13);
  const l = toScreen(cam, 950, 430);
  glowPool(ctx, l.x, l.y, rect.w * 0.3, '255,110,25', 0.11);
  // The low sun itself, entering from the west edge: a warm breath
  // of light over the harbour side of the island.
  glowPool(ctx, rect.x - rect.w * 0.04, rect.y + rect.h * 0.66, rect.w * 0.34, '255,176,92', 0.10);
  // BLOOM: additive spill off every molten surface — a tight hot
  // core on the crater, a chain of pools down the river, and the
  // deck's underside glow thrown onto the tarmac beside it.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glowPool(ctx, v.x, v.y, rect.w * 0.15, '255,140,40', 0.16);
  for (let i = 1; i < LAVA_RIVER.length - 1; i += 1) {
    const p = toScreen(cam, LAVA_RIVER[i][0], LAVA_RIVER[i][1]);
    glowPool(ctx, p.x, p.y, rect.w * 0.085, '255,120,30', 0.10);
  }
  const deck = toScreen(cam, 990, 400);
  glowPool(ctx, deck.x, deck.y, rect.w * 0.13, '255,110,25', 0.075);
  ctx.restore();
  // Cool shade from the west: the far side of the island cools first.
  const west = ctx.createLinearGradient(rect.x, 0, rect.x + rect.w * 0.55, 0);
  west.addColorStop(0, 'rgba(24,44,84,0.15)');
  west.addColorStop(1, 'rgba(24,44,84,0)');
  ctx.fillStyle = west;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  // Amber wash settling over the lava (east) half of the scene.
  const east = ctx.createLinearGradient(rect.x + rect.w * 0.4, 0, rect.x + rect.w, 0);
  east.addColorStop(0, 'rgba(255,140,40,0)');
  east.addColorStop(1, 'rgba(255,140,40,0.075)');
  ctx.fillStyle = east;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  // Deep teal corners: the sea darkens toward the frame's edges.
  for (const [cx, cy] of [[rect.x, rect.y], [rect.x + rect.w, rect.y], [rect.x, rect.y + rect.h], [rect.x + rect.w, rect.y + rect.h]]) {
    const g = ctx.createRadialGradient(cx, cy, rect.w * 0.05, cx, cy, rect.w * 0.36);
    g.addColorStop(0, 'rgba(6,12,26,0.17)');
    g.addColorStop(1, 'rgba(6,12,26,0)');
    ctx.fillStyle = g;
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  }
  // Paper grain over the scene only — texture you feel, not see.
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = 0.055;
  ctx.fillStyle = paperGrain(ctx);
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.restore();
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
