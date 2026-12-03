// camera.js — where the scene window sits and how the world maps into
// it. The frame is fixed: a 64 px top bar, a bottom bar from y 624, and
// on gameplay shots a 224 px timing rail at the right. The scene lives
// between them; a camera either fits the whole island (title, results)
// or zooms on one sector (the hairpin, the split) so the cars are big.

import { WORLD } from '../track/circuit-shape.js';
import { BAR_H, BOT_Y, RAIL_W } from '../look/palette.js';

/** The rectangle the world is drawn into for a shot. */
export function sceneRect(rail) {
  return { x: 0, y: BAR_H, w: rail ? 1280 - RAIL_W : 1280, h: BOT_Y - BAR_H };
}

/**
 * Build a camera for a scene rect. spec {mode:'wide'} fits the island;
 * {mode:'zoom', cx, cy, scale} centres on a world point at a scale.
 */
export function makeCamera(rect, spec) {
  if (!spec || spec.mode === 'wide') {
    const s = Math.min(rect.w / WORLD.width, rect.h / WORLD.height);
    return {
      s,
      ox: rect.x + (rect.w - WORLD.width * s) / 2,
      oy: rect.y + (rect.h - WORLD.height * s) / 2,
      rect,
    };
  }
  const s = spec.scale;
  const q = spec.squash || 1;
  return { s, q, ox: rect.x + rect.w / 2 - spec.cx * s, oy: rect.y + rect.h / 2 - spec.cy * s * q, rect };
}

/** Clip to the scene rect and map world coordinates into it. */
export function applyCamera(ctx, cam) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(cam.rect.x, cam.rect.y, cam.rect.w, cam.rect.h);
  ctx.clip();
  ctx.translate(cam.ox, cam.oy);
  ctx.scale(cam.s, cam.s * (cam.q || 1));
}

export function endCamera(ctx) {
  ctx.restore();
}

/** World → screen, for tags and light that are placed in screen space. */
export function toScreen(cam, x, y) {
  return { x: cam.ox + x * cam.s, y: cam.oy + y * cam.s * (cam.q || 1) };
}

/** The world-space bounds currently visible, for weather and sea. */
export function visibleWorld(cam) {
  const q = cam.q || 1;
  return {
    x: (cam.rect.x - cam.ox) / cam.s,
    y: (cam.rect.y - cam.oy) / (cam.s * q),
    w: cam.rect.w / cam.s,
    h: cam.rect.h / (cam.s * q),
  };
}
