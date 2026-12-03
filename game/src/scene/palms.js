// palms.js — the island's palms: a curved trunk, seven fronds with a
// droop, a coconut pair, and a soft shadow pooling at the base. They
// stand on the infield and the shore aprons, never on the road.

const PALMS = [
  [330, 300], [420, 470], [880, 300], [820, 520], [300, 90], [1010, 90],
  [150, 480], [1150, 640], [520, 250], [430, 555], [1080, 420], [210, 640],
  [622, 212], [905, 252],
];

export function drawPalms(ctx) {
  for (const [x, y] of PALMS) {
    // Shadow.
    ctx.fillStyle = 'rgba(20,16,10,0.28)';
    ctx.beginPath(); ctx.ellipse(x + 7, y + 9, 17, 6.5, 0.3, 0, Math.PI * 2); ctx.fill();
    // Trunk.
    ctx.strokeStyle = '#6e4a33';
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.quadraticCurveTo(x + 3, y, x + 6, y - 9);
    ctx.stroke();
    // Fronds.
    ctx.strokeStyle = '#2e7d4f';
    ctx.lineWidth = 3.4;
    for (let i = 0; i < 7; i += 1) {
      const a = (i / 7) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(x + 6, y - 9);
      ctx.quadraticCurveTo(
        x + 6 + Math.cos(a) * 12, y - 9 + Math.sin(a) * 11 - 5,
        x + 6 + Math.cos(a) * 19, y - 9 + Math.sin(a) * 16 + 4,
      );
      ctx.stroke();
    }
    // Coconuts.
    ctx.fillStyle = '#543822';
    ctx.beginPath(); ctx.arc(x + 3, y - 6, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 9, y - 5, 2.6, 0, Math.PI * 2); ctx.fill();
  }
}
