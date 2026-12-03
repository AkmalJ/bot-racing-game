// corner-labels.js — the twelve corner names, lettered on the apron
// outside each corner so the map shot reads like a real circuit map.
// Each label sits off the road on the side away from the volcano, in
// small cream caps with a dark outline; nothing is lettered on tarmac.

import { mainPath, pointAt, VOLCANO, CORNERS, TRACK_HALF_WIDTH } from '../track/circuit-shape.js';
import { textOnWorld } from './panel.js';
import { CREAM, FONT_UI } from './palette.js';

export function drawCornerLabels(ctx) {
  for (const c of CORNERS) {
    if (c.frac === 0) continue; // start/finish has its own board
    const p = pointAt(mainPath, c.frac * mainPath.length);
    let dx = p.x - VOLCANO.x;
    let dy = p.y - VOLCANO.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    const lx = p.x + dx * (TRACK_HALF_WIDTH + 24);
    const ly = p.y + dy * (TRACK_HALF_WIDTH + 24) + 4;
    textOnWorld(ctx, c.name, lx, ly, `800 12.5px ${FONT_UI}`, CREAM);
  }
}
