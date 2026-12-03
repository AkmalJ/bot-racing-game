// eruption-fx.js — what the eruption looks like: telegraph shadow
// circles that swell on the tarmac in the second before a rock lands,
// the rocks themselves streaking in, the dark boulders they leave
// behind, an ash burst over sector 2 while the fall lasts, and the
// rumble vignette at the scene's edges. All state comes from
// sim/eruption.js; this module only reads it and draws.

import { TELEGRAPH_SECONDS, eruptionLive } from '../sim/eruption.js';
import { mulberry32 } from '../look/rng.js';

/** Seconds until a rock lands, on the eruption's own clock. */
function timeToLand(eruption, rock) {
  const elapsed = eruption.phase === 'telegraph'
    ? eruption.t
    : TELEGRAPH_SECONDS + eruption.t;
  return rock.landAt - elapsed;
}

function drawTelegraph(ctx, rock, ttl) {
  const k = Math.max(0, Math.min(1, 1 - ttl / 1.2));
  const r = 9 + 13 * k;
  ctx.fillStyle = `rgba(20,10,8,${0.18 + 0.25 * k})`;
  ctx.beginPath(); ctx.ellipse(rock.x, rock.y, r, r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `rgba(214,69,65,${0.35 + 0.55 * k})`;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(rock.x, rock.y, r, r * 0.62, 0, 0, Math.PI * 2); ctx.stroke();
  // The outer warning ring: readable at screenshot distance.
  ctx.strokeStyle = `rgba(214,69,65,${0.22 + 0.3 * k})`;
  ctx.lineWidth = 1.6;
  ctx.setLineDash([6, 5]);
  ctx.beginPath(); ctx.ellipse(rock.x, rock.y, r * 1.55, r * 0.96, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
}

function drawFallingRock(ctx, rock, ttl) {
  // The rock rides a steep line in from the volcano side (up-left).
  const h = ttl * 300;
  const x = rock.x - h * 0.38;
  const y = rock.y - h;
  ctx.strokeStyle = 'rgba(60,40,30,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 14, y - 20); ctx.lineTo(x, y); ctx.stroke();
  ctx.fillStyle = '#2c2019';
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 3); ctx.lineTo(x - 2, y - 7); ctx.lineTo(x + 7, y - 5);
  ctx.lineTo(x + 9, y + 4); ctx.lineTo(x + 1, y + 7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,140,40,0.85)';
  ctx.beginPath(); ctx.arc(x + 2, y - 2, 1.8, 0, Math.PI * 2); ctx.fill();
}

function drawLandedRock(ctx, rock) {
  ctx.fillStyle = 'rgba(15,10,8,0.35)';
  ctx.beginPath(); ctx.ellipse(rock.x + 3, rock.y + 4, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#33241a';
  ctx.beginPath();
  ctx.moveTo(rock.x - 11, rock.y + 5); ctx.lineTo(rock.x - 6, rock.y - 8);
  ctx.lineTo(rock.x + 3, rock.y - 11); ctx.lineTo(rock.x + 11, rock.y - 2);
  ctx.lineTo(rock.x + 8, rock.y + 6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,140,40,0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(rock.x - 6, rock.y - 8); ctx.lineTo(rock.x + 1, rock.y - 1); ctx.lineTo(rock.x + 8, rock.y + 6);
  ctx.stroke();
}

/** The ash burst: a local fall of grey motes over the eruption sector. */
function drawAshBurst(ctx, eruption, t) {
  if (!eruption.burst) {
    const rnd = mulberry32(97);
    eruption.burst = Array.from({ length: 90 }, () => ({
      x: 700 + rnd() * 560, y: 90 + rnd() * 540,
      r: 1 + rnd() * 2.4, fall: 26 + rnd() * 22, ph: rnd() * Math.PI * 2,
    }));
  }
  ctx.fillStyle = 'rgba(232,228,220,0.7)';
  for (const p of eruption.burst) {
    const y = 90 + ((p.y - 90 + t * p.fall) % 540);
    const x = p.x + Math.sin(t * 0.8 + p.ph) * 7;
    ctx.beginPath(); ctx.arc(x, y, p.r, 0, Math.PI * 2); ctx.fill();
  }
}

/** World-space pass: rocks, telegraphs and the ash burst. */
export function drawEruptionFx(ctx, race, t) {
  const e = race.eruption;
  if (!e) return;
  const live = eruptionLive(e);
  if (live) drawAshBurst(ctx, e, t);
  for (const rock of e.rocks) {
    if (rock.landed) { drawLandedRock(ctx, rock); continue; }
    if (!live) continue;
    const ttl = timeToLand(e, rock);
    if (ttl < 1.2) drawTelegraph(ctx, rock, ttl);
    if (ttl >= 0 && ttl < 0.45) drawFallingRock(ctx, rock, ttl);
  }
}

/** Screen-space pass: the ground is shaking — a warm pulse at the edges. */
export function drawEruptionVignette(ctx, race, rect, t) {
  const e = race.eruption;
  if (!e || !eruptionLive(e)) return;
  const a = 0.10 + 0.05 * Math.sin(t * 22) + 0.04 * Math.sin(t * 37);
  ctx.fillStyle = `rgba(120,30,10,${Math.max(0.04, a)})`;
  const b = 14;
  ctx.fillRect(rect.x, rect.y, rect.w, b);
  ctx.fillRect(rect.x, rect.y + rect.h - b, rect.w, b);
  ctx.fillRect(rect.x, rect.y, b, rect.h);
  ctx.fillRect(rect.x + rect.w - b, rect.y, b, rect.h);
}
