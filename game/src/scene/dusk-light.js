// dusk-light.js — what is left of the evening in a paper world:
// almost nothing, and that is the point. Paper doesn't glow and a
// collage has no sunset grade — the v5 bloom, the additive pools
// and the teal corners are GONE. What survives is one very subtle
// warm wash over the lava half of the scene (a sheet of amber
// tissue laid over that corner of the board, nothing more) and the
// paper grain over the scene only — the cream HUD bars stay clean,
// and that contrast is the illustrated look. Drawn in screen space
// after the world, never over the HUD.

import { paperGrain } from '../look/grain.js';

export function drawDuskLight(ctx, cam) {
  const { rect } = cam;
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.w, rect.h);
  ctx.clip();
  // Amber tissue over the lava (east) half: barely there.
  const east = ctx.createLinearGradient(rect.x + rect.w * 0.45, 0, rect.x + rect.w, 0);
  east.addColorStop(0, 'rgba(255,150,50,0)');
  east.addColorStop(1, 'rgba(255,150,50,0.05)');
  ctx.fillStyle = east;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  // Paper grain over the scene only — texture you feel, not see.
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = paperGrain(ctx);
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.restore();
  ctx.restore();
}
