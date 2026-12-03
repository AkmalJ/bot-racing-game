// lava-river.js — the river of lava that spills from the crater to the
// sea: layered molten strokes, bright flow streaks that crawl along it,
// dark cooling crust plates, and a glow that spills onto whatever bank
// it passes. Drawn under the road; the bridge deck is drawn over it.

import { LAVA_RIVER } from '../track/circuit-shape.js';

function riverPath(ctx) {
  ctx.beginPath();
  LAVA_RIVER.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
}

export function drawLavaRiver(ctx, t) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Heat glow spilling onto the banks.
  for (const [w, c] of [[46, 'rgba(255,90,10,0.13)'], [34, 'rgba(255,110,16,0.16)']]) {
    riverPath(ctx);
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
  }
  // The molten body, hot core last.
  for (const [w, c] of [[26, '#7a2408'], [19, '#d6540d'], [10, '#ff8c1a'], [4.5, '#ffd23f']]) {
    riverPath(ctx);
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
  }
  // Flow streaks: short bright dashes crawling seaward with time.
  ctx.strokeStyle = 'rgba(255,225,150,0.85)';
  ctx.lineWidth = 2.4;
  const segs = LAVA_RIVER.length - 1;
  for (let i = 0; i < 26; i += 1) {
    const f = ((i / 26) + t * 0.03) % 1;
    const pos = f * segs;
    const k = Math.min(segs - 1, Math.floor(pos));
    const u = pos - k;
    const [ax, ay] = LAVA_RIVER[k];
    const [bx, by] = LAVA_RIVER[k + 1];
    const x = ax + (bx - ax) * u;
    const y = ay + (by - ay) * u;
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (dx / len) * 11, y + (dy / len) * 11);
    ctx.stroke();
  }
  // Cooling crust plates: dark slabs drifting on the surface.
  ctx.fillStyle = 'rgba(58,26,12,0.8)';
  for (let i = 0; i < 7; i += 1) {
    const f = ((i / 7) + t * 0.012) % 1;
    const pos = f * segs;
    const k = Math.min(segs - 1, Math.floor(pos));
    const u = pos - k;
    const x = LAVA_RIVER[k][0] + (LAVA_RIVER[k + 1][0] - LAVA_RIVER[k][0]) * u;
    const y = LAVA_RIVER[k][1] + (LAVA_RIVER[k + 1][1] - LAVA_RIVER[k][1]) * u;
    ctx.beginPath();
    ctx.ellipse(x, y, 9 + (i % 3) * 3, 5 + (i % 2) * 2, f * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}
