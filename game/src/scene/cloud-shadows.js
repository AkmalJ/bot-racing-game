// cloud-shadows.js — the shadows of clouds that are never seen:
// two or three large, soft, dark pools drifting over the island,
// cooling whatever they cross — road, infield, water's edge. Drawn
// late in the world pass so they fall on everything at once; in the
// staged stills they are parked where they add the most depth — one
// over the west infield, one clipping the north sweep, one settling
// on the bridge landing. This is the cheapest "the scene is alive"
// cue a top-down world can buy.

import { shadowBlob } from '../look/light-glow.js';

export function drawCloudShadows(ctx) {
  shadowBlob(ctx, 296, 322, 218, 136, 0.20);
  shadowBlob(ctx, 772, 104, 252, 118, 0.15);
  shadowBlob(ctx, 1006, 556, 188, 112, 0.13);
}
