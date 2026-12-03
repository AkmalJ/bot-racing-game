// lighthouse.js — the light on the north-west rocky point: a
// little paper tower of white and red rings standing on the rock
// chunks coastline.js already scattered there, its lamp lit, and a
// flat pale beam of paper laid over the sea toward the north-west
// shipping lane. In a collage the beam is not a glow — it is one
// more translucent sheet, cut in a long wedge and glued down.

import { paperChunk } from '../look/paper.js';

export const LIGHTHOUSE = { x: 224, y: 66 };

export function drawLighthouse(ctx) {
  const { x, y } = LIGHTHOUSE;
  // The beam first: a translucent wedge of pale paper over the sea,
  // pointing out along the north-west lane.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-2.42);
  // v11: a third, wider, fainter sheet under the two below, so the
  // beam's edge feathers into the sea instead of ending on a line.
  ctx.fillStyle = 'rgba(255,236,170,0.05)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-172, -36);
  ctx.lineTo(-172, 36);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,236,170,0.13)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-150, -26);
  ctx.lineTo(-150, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,236,170,0.10)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-104, -13);
  ctx.lineTo(-104, 13);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // The rock it stands on, then the tower's rings: from directly
  // above a lighthouse is a target of paper circles.
  paperChunk(ctx, x, y + 3, 13, 977, '#57504e', { verts: 7, squash: 0.8 });
  paperChunk(ctx, x - 9, y + 6, 7, 978, '#6a625e', { verts: 6, squash: 0.8 });
  ctx.fillStyle = 'rgba(30,19,10,0.28)';
  ctx.beginPath(); ctx.arc(x + 2.5, y + 3, 9.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2f0e9';
  ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d64541';
  ctx.beginPath(); ctx.arc(x, y, 6.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2f0e9';
  ctx.beginPath(); ctx.arc(x, y, 4.2, 0, Math.PI * 2); ctx.fill();
  // The lamp, lit.
  ctx.fillStyle = '#ffb52e';
  ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,200,0.9)';
  ctx.beginPath(); ctx.arc(x - 0.8, y - 0.8, 1.1, 0, Math.PI * 2); ctx.fill();
}
