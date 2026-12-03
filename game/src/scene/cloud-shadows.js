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
  // Each cloud is a small family of overlapping pools, not one
  // perfect ellipse — real cloud shadow has a lumpy edge, denser
  // where the cloud is thick, fraying where it tears.
  shadowBlob(ctx, 296, 322, 218, 136, 0.20);
  shadowBlob(ctx, 382, 288, 130, 84, 0.13);
  shadowBlob(ctx, 218, 372, 118, 76, 0.11);
  shadowBlob(ctx, 772, 104, 252, 118, 0.15);
  shadowBlob(ctx, 668, 128, 140, 78, 0.10);
  shadowBlob(ctx, 884, 84, 128, 66, 0.09);
  shadowBlob(ctx, 1006, 556, 188, 112, 0.13);
  shadowBlob(ctx, 1096, 520, 110, 68, 0.09);
}
