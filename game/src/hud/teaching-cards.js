// teaching-cards.js — the four cards in the bottom bar that teach the
// game while it is being played: the one rule, the nearest rival, the
// tyre physics, and the honest reason time was lost. Staged shots pass
// their own cards; live play builds them from the race state here.

import { towerRows, gapSeconds } from '../race/position-tower.js';
import { formatGap } from '../race/lap-timing.js';
import { tyreLabel } from '../physics/tyre-wear.js';
import { gripLabel } from '../physics/ash-grip.js';
import { kmh } from '../physics/drift-model.js';
import { deckHeatRate, lavaLevelForLap, floodMetres, lavaPressurePct } from '../sim/lava-rise.js';
import { lossCard } from '../race/lost-time.js';
import { rr, text } from '../look/panel.js';
import { CREAM_DARK, INK, INK_SOFT, RED, FONT_UI } from '../look/palette.js';
import { fibre, tape } from '../look/paper.js';

export function drawTeachingCards(ctx, cards) {
  const gap = 10;
  const w = (1280 - 32 - gap * 3) / 4;
  cards.forEach((card, i) => {
    const x = 16 + i * (w + gap);
    const y = 632;
    // Paper cards taped into the bottom bar: sheet shadow first,
    // then the stock, its fibre, its ink edge, and one tape strip
    // across the top — the same grammar as the world's sheets.
    ctx.fillStyle = 'rgba(30,19,10,0.20)';
    rr(ctx, x + 3, y + 4, w, 72, 8); ctx.fill();
    ctx.fillStyle = CREAM_DARK;
    rr(ctx, x, y, w, 72, 8); ctx.fill();
    ctx.save();
    rr(ctx, x, y, w, 72, 8); ctx.clip();
    fibre(ctx, 2400 + i * 131, x, y, w, 72, 46, 0.05);
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    tape(ctx, x + w / 2, y + 1, 52, i % 2 === 0 ? -0.045 : 0.05, 11);
    text(ctx, card.kicker, x + 12, y + 18, `800 10.5px ${FONT_UI}`, RED);
    text(ctx, card.head, x + 12, y + 38, `800 16.5px ${FONT_UI}`, INK);
    text(ctx, card.sub, x + 12, y + 53, `600 11.5px ${FONT_UI}`, INK_SOFT);
    if (card.sub2) text(ctx, card.sub2, x + 12, y + 67, `600 10.5px ${FONT_UI}`, INK_SOFT);
  });
}

/** The same four cards, computed from a live race. */
export function buildLiveCards(race) {
  const p = race.player;
  const rows = towerRows(race.cars);
  const myRow = rows.findIndex((r) => r.car === p);
  const ahead = myRow > 0 ? rows[myRow - 1].car : null;
  const closing = ahead ? Math.max(0, (kmh(p) - kmh(ahead)) / 3.6) : 0;
  const rival = ahead
    ? {
      kicker: 'NEAREST RIVAL',
      head: `${ahead.name} ${formatGap(gapSeconds(ahead, p))} AHEAD`,
      sub: 'close the gap before THE SPLIT',
      sub2: `closing at ${closing.toFixed(1)} m/s in clean air`,
    }
    : { kicker: 'NEAREST RIVAL', head: 'YOU LEAD THE RACE', sub: 'the field is behind you — keep it there', sub2: 'no tow ahead — the wind is all yours' };
  const lost = lossCard(p.timing) || {
    kicker: 'WHY YOU LOST TIME', head: 'NO TIME LOST YET', sub: 'every sector at your best pace', sub2: 'clean air, clean laps — nothing given away',
  };
  const level = lavaLevelForLap(p.timing.lap);
  return [
    {
      kicker: 'ONE RULE',
      head: 'THE LAVA RISES EVERY LAP',
      sub: 'the deck burns hotter · the serpent floods on lap 4',
      sub2: `pressure ${lavaPressurePct(level)}% · flood reach ${floodMetres(level)} m`,
    },
    rival,
    {
      kicker: 'TYRES · PHYSICS',
      head: `WEAR ${tyreLabel(p.tyres)} · ${gripLabel(race.weather)}`,
      sub: `drift +2.6%/s · deck +${deckHeatRate(level).toFixed(1)}%/s${p.tyres.cool ? ' ×0.55 COOL' : ''}`,
      sub2: p.tyres.cool ? 'cool compound: the deck takes ×0.55 burn' : 'standard compound — full deck heat',
    },
    lost,
  ];
}
