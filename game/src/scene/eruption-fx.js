// eruption-fx.js — what the eruption looks like in paper: the
// telegraphs are PENCIL RINGS — a hand circling the impact spot
// twice in red pencil as the rock's paper shadow swells inside
// them; the rocks are grey paper chunks that streak in and stay
// where they land; the ash burst is a fall of tiny grey paper
// flecks over sector 2; and the rumble vignette warms the scene's
// edges. All state comes from sim/eruption.js; this module only
// reads it and draws.

import { TELEGRAPH_SECONDS, eruptionLive } from '../sim/eruption.js';
import { mulberry32 } from '../look/rng.js';
import { pencilEllipse, paperChunk } from '../look/paper.js';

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
  // The falling rock's paper shadow, swelling inside the rings.
  ctx.fillStyle = `rgba(30,19,10,${0.16 + 0.22 * k})`;
  ctx.beginPath(); ctx.ellipse(rock.x + 3, rock.y + 4, r, r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
  // The pencil rings: inner solid-ish, outer wider and broken.
  pencilEllipse(ctx, rock.x, rock.y, r, r * 0.62, `rgba(196,44,38,${0.45 + 0.5 * k})`, Math.round(rock.x * 3 + rock.y), 2);
  pencilEllipse(ctx, rock.x, rock.y, r * 1.55, r * 0.96, `rgba(196,44,38,${0.25 + 0.3 * k})`, Math.round(rock.x + rock.y * 5), 1.5);
}

function drawFallingRock(ctx, rock, ttl) {
  // The rock rides a steep line in from the volcano side (up-left).
  const h = ttl * 300;
  const x = rock.x - h * 0.38;
  const y = rock.y - h;
  ctx.strokeStyle = 'rgba(60,40,30,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 14, y - 20); ctx.lineTo(x, y); ctx.stroke();
  paperChunk(ctx, x, y, 8, Math.round(rock.x * 7 + rock.y), '#57504e', { verts: 6, squash: 0.85 });
  ctx.fillStyle = '#ff8c1a';
  ctx.beginPath(); ctx.arc(x + 2, y - 2, 1.8, 0, Math.PI * 2); ctx.fill();
}

function drawLandedRock(ctx, rock) {
  paperChunk(ctx, rock.x, rock.y, 11, Math.round(rock.x * 11 + rock.y * 3), '#4f443c', { verts: 7, squash: 0.8 });
  // The crack where it split on landing: a bright paper sliver.
  ctx.strokeStyle = 'rgba(255,140,40,0.6)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(rock.x - 6, rock.y - 6); ctx.lineTo(rock.x + 1, rock.y); ctx.lineTo(rock.x + 7, rock.y + 5);
  ctx.stroke();
}

/** The ash burst: a local fall of grey paper flecks over the sector. */
function drawAshBurst(ctx, eruption, t) {
  if (!eruption.burst) {
    const rnd = mulberry32(97);
    eruption.burst = Array.from({ length: 90 }, () => ({
      x: 700 + rnd() * 560, y: 90 + rnd() * 540,
      r: 1 + rnd() * 2.4, fall: 26 + rnd() * 22, ph: rnd() * Math.PI * 2,
    }));
  }
  for (const p of eruption.burst) {
    const y = 90 + ((p.y - 90 + t * p.fall) % 540);
    const x = p.x + Math.sin(t * 0.8 + p.ph) * 7;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p.ph + t * 0.7);
    ctx.fillStyle = 'rgba(226,222,214,0.75)';
    ctx.fillRect(-p.r, -p.r * 0.55, p.r * 2, p.r * 1.1);
    ctx.restore();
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
