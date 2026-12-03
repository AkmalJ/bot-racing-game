// lava-crust.js — the cooling skin of the lava river: dark crust
// plates drifting on the surface, each with one lit edge where the
// melt shows through, and the wider glow pool where the river spreads
// across the infield before it threads the serpent. The molten body
// and flow streaks live in lava-river.js; this is its surface.

import { LAVA_RIVER } from '../track/circuit-shape.js';
import { glowPool } from './light-glow.js';
import { mulberry32 } from './rng.js';
import { plateCells, fillPlate, distToPolyline, makeNoise, blobPath } from './paint.js';

function riverPoint(f) {
  const segs = LAVA_RIVER.length - 1;
  const pos = Math.min(0.999, Math.max(0, f)) * segs;
  const k = Math.floor(pos);
  const u = pos - k;
  const [ax, ay] = LAVA_RIVER[k];
  const [bx, by] = LAVA_RIVER[k + 1];
  return { x: ax + (bx - ax) * u, y: ay + (by - ay) * u, dx: bx - ax, dy: by - ay };
}

/**
 * The basalt banks: a crackle field of dark plates flanking the
 * whole river, laid before the melt so the channel cuts through
 * them. The seam bed is ember-dark near the channel and dead black
 * further out; each plate is an irregular polygon shrunk off its
 * cell, so the gaps read as cracks, and plates near the melt catch
 * a faint orange rim from the heat.
 */
export function drawBasaltBanks(ctx) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const bed = (w, c) => {
    ctx.beginPath();
    LAVA_RIVER.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
  };
  bed(150, '#17100b');
  bed(118, '#38220f');
  const field = makeNoise(8301);
  const tones = ['#2e2019', '#3a281c', '#463222', '#241a12', '#52402c'];
  for (const cell of plateCells(8302, 520, 210, 760, 450, 31)) {
    const d = distToPolyline(cell.cx, cell.cy, LAVA_RIVER);
    if (d < 21 || d > 72) continue;
    const nv = field.fbm(cell.cx * 0.015, cell.cy * 0.015);
    ctx.fillStyle = tones[Math.min(tones.length - 1, Math.floor(nv * tones.length * 1.3))];
    fillPlate(ctx, cell, 0.84);
    if (d < 36) {
      ctx.beginPath();
      cell.verts.forEach(([vx, vy], i) => {
        const x = cell.cx + (vx - cell.cx) * 0.84;
        const y = cell.cy + (vy - cell.cy) * 0.84;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.strokeStyle = 'rgba(255,110,30,0.16)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  }
}

/** The spread: where the river widens into a glowing pool mid-infield. */
export function drawLavaPool(ctx, t) {
  const p = riverPoint(0.38);
  const pulse = 0.85 + 0.15 * Math.sin(t * 1.7);
  glowPool(ctx, p.x, p.y, 86 * pulse, '255,110,20', 0.30);
  ctx.fillStyle = '#c24e0a';
  ctx.beginPath(); ctx.ellipse(p.x, p.y, 44, 25, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff8c1a';
  ctx.beginPath(); ctx.ellipse(p.x, p.y, 32, 17, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath(); ctx.ellipse(p.x - 4, p.y - 2, 15, 8, 0.5, 0, Math.PI * 2); ctx.fill();
  // Crust rafts cooling on the pool, toned like the river's plates.
  const prnd = mulberry32(850);
  for (const [ox, oy, pr, ptone] of [[-16, -6, 10, '#4a2812'], [12, 5, 8, '#38200e'], [2, -11, 6, '#5a3418']]) {
    blobPath(ctx, p.x + ox, p.y + oy, pr, 851 + Math.floor(prnd() * 40), 0.4, 0.62, 0.5);
    ctx.fillStyle = ptone;
    ctx.globalAlpha = 0.92;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

/** Drifting crust plates: angular polygons, each its own dark tone,
 *  tiling the melt so the bright gaps between them read as seams.
 *  The downstream edge of each plate is lit where fresh melt laps
 *  it. A plate keeps its seeded shape as it drifts, like real crust. */
const CRUST_TONES = ['rgba(52,22,10,0.92)', 'rgba(66,30,12,0.92)', 'rgba(40,18,8,0.94)', 'rgba(58,32,14,0.92)'];
export function drawCrust(ctx, t) {
  for (let i = 0; i < 15; i += 1) {
    const f = ((i / 15) + t * 0.011) % 1;
    const p = riverPoint(f);
    const ang = Math.atan2(p.dy, p.dx);
    const w = 11 + (i % 4) * 4.5;
    const rnd = mulberry32(900 + i * 7);
    const verts = [];
    const nv = 6;
    for (let vi = 0; vi < nv; vi += 1) {
      const va = ang + (vi / nv) * Math.PI * 2 + (rnd() - 0.5) * 0.4;
      const vr = w * (0.68 + rnd() * 0.45);
      verts.push([p.x + Math.cos(va) * vr, p.y + Math.sin(va) * vr * 0.62]);
    }
    ctx.beginPath();
    verts.forEach(([vx, vy], vi) => (vi === 0 ? ctx.moveTo(vx, vy) : ctx.lineTo(vx, vy)));
    ctx.closePath();
    ctx.fillStyle = CRUST_TONES[i % CRUST_TONES.length];
    ctx.fill();
    ctx.strokeStyle = 'rgba(18,7,2,0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
    // Lit downstream edge: the side the current pushes against.
    const dl = Math.hypot(p.dx, p.dy) || 1;
    const dxu = p.dx / dl;
    const dyu = p.dy / dl;
    let bestEdge = 0;
    let bestDot = -Infinity;
    for (let vi = 0; vi < nv; vi += 1) {
      const a = verts[vi];
      const b = verts[(vi + 1) % nv];
      const dot = ((a[0] + b[0]) / 2 - p.x) * dxu + ((a[1] + b[1]) / 2 - p.y) * dyu;
      if (dot > bestDot) { bestDot = dot; bestEdge = vi; }
    }
    const ea = verts[bestEdge];
    const eb = verts[(bestEdge + 1) % nv];
    ctx.strokeStyle = 'rgba(255,170,60,0.8)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(ea[0], ea[1]); ctx.lineTo(eb[0], eb[1]); ctx.stroke();
  }
}
