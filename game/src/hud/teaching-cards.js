// teaching-cards.js — the four cards in the bottom bar that teach the
// game while it is being played: the one rule, the nearest rival, the
// tyre physics, and the honest reason time was lost. Staged shots pass
// their own cards; live play builds them from the race state here.

import { towerRows, gapSeconds } from '../race/position-tower.js';
import { formatGap } from '../race/lap-timing.js';
import { tyreLabel } from '../physics/tyre-wear.js';
import { gripLabel } from '../physics/ash-grip.js';
import { deckHeatRate, lavaLevelForLap } from '../sim/lava-rise.js';
import { lossCard } from '../race/lost-time.js';
import { rr, text } from '../look/panel.js';
import { CREAM_DARK, INK, INK_SOFT, RED, FONT_UI } from '../look/palette.js';

export function drawTeachingCards(ctx, cards) {
  const gap = 10;
  const w = (1280 - 32 - gap * 3) / 4;
  cards.forEach((card, i) => {
    const x = 16 + i * (w + gap);
    const y = 632;
    ctx.fillStyle = CREAM_DARK;
    rr(ctx, x, y, w, 64, 8); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, card.kicker, x + 12, y + 19, `800 10.5px ${FONT_UI}`, RED);
    text(ctx, card.head, x + 12, y + 41, `800 16.5px ${FONT_UI}`, INK);
    text(ctx, card.sub, x + 12, y + 58, `600 11.5px ${FONT_UI}`, INK_SOFT);
  });
}

/** The same four cards, computed from a live race. */
export function buildLiveCards(race) {
  const p = race.player;
  const rows = towerRows(race.cars);
  const myRow = rows.findIndex((r) => r.car === p);
  const ahead = myRow > 0 ? rows[myRow - 1].car : null;
  const rival = ahead
    ? { kicker: 'NEAREST RIVAL', head: `${ahead.name} ${formatGap(gapSeconds(ahead, p))} AHEAD`, sub: 'close the gap before THE SPLIT' }
    : { kicker: 'NEAREST RIVAL', head: 'YOU LEAD THE RACE', sub: 'the field is behind you — keep it there' };
  const lost = lossCard(p.timing) || {
    kicker: 'WHY YOU LOST TIME', head: 'NO TIME LOST YET', sub: 'every sector at your best pace',
  };
  const level = lavaLevelForLap(p.timing.lap);
  return [
    { kicker: 'ONE RULE', head: 'THE LAVA RISES EVERY LAP', sub: 'the deck burns hotter · the serpent floods on lap 4' },
    rival,
    {
      kicker: 'TYRES · PHYSICS',
      head: `WEAR ${tyreLabel(p.tyres)} · ${gripLabel(race.weather)}`,
      sub: `drift +2.6%/s · deck +${deckHeatRate(level).toFixed(1)}%/s${p.tyres.cool ? ' ×0.55 COOL' : ''}`,
    },
    lost,
  ];
}
