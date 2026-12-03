// boats.js — the island's water traffic: a fishing boat riding at
// anchor in the harbour cove and a small launch working the west
// shore, each with its wake still spreading behind it. Dusk boats
// are silhouettes with one warm lamp — the sea is not empty, it is
// just evening.

function boat(ctx, x, y, ang, scale, lampOn) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(scale, scale);
  // Wake: two fading Vs and a foam fleck trail astern.
  ctx.strokeStyle = 'rgba(235,245,245,0.4)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-12, -3); ctx.lineTo(-30, -10);
  ctx.moveTo(-12, 3); ctx.lineTo(-30, 10);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(235,245,245,0.22)';
  ctx.beginPath();
  ctx.moveTo(-14, 0); ctx.lineTo(-40, 0);
  ctx.stroke();
  // Hull: dark wood with a pale gunwale line.
  ctx.fillStyle = 'rgba(12,10,8,0.35)';
  ctx.beginPath(); ctx.ellipse(2, 4, 17, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4c3421';
  ctx.beginPath();
  ctx.moveTo(-14, -5);
  ctx.lineTo(10, -5);
  ctx.lineTo(16, 0);
  ctx.lineTo(10, 5);
  ctx.lineTo(-14, 5);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(-14, -5, 26, 2.2);
  // Cabin and a fisherman silhouette.
  ctx.fillStyle = '#e8ddc4';
  ctx.fillRect(-4, -3.4, 8, 6.8);
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(-4, -3.4, 8, 2);
  ctx.fillStyle = '#1d1712';
  ctx.beginPath(); ctx.arc(-9, -1, 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-10.4, 0.6, 2.8, 3.6);
  if (lampOn) {
    ctx.fillStyle = 'rgba(255,190,90,0.9)';
    ctx.beginPath(); ctx.arc(6.5, -4.6, 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,170,70,0.18)';
    ctx.beginPath(); ctx.arc(6.5, -4.6, 5.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawBoats(ctx) {
  // At anchor in the cove, bow to the evening breeze.
  boat(ctx, 92, 470, 0.5, 0.92, true);
  // Working the west shore, heading south with its wake behind.
  boat(ctx, 54, 396, Math.PI / 2 + 0.15, 1.05, true);
}
