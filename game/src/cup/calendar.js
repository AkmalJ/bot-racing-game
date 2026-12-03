// calendar.js — the Ember Cup season: six rounds over three island
// venues. Magma Isle hosts the opener's return as round 5 — the race
// this game plays — and the final goes back to Cinder Coast.

export const ROUNDS = [
  { n: 1, venue: 'BASALT BAY', name: 'BASALT BAY GP' },
  { n: 2, venue: 'CINDER COAST', name: 'CINDER COAST GP' },
  { n: 3, venue: 'MAGMA ISLE', name: 'FIRST EMBER GP' },
  { n: 4, venue: 'ASHFALL RIDGE', name: 'ASHFALL RIDGE GP' },
  { n: 5, venue: 'MAGMA ISLE', name: 'EMBER GP' },
  { n: 6, venue: 'CINDER COAST', name: 'CINDER COAST FINAL' },
];

export const THIS_ROUND = 5;

export function roundName(n) {
  const r = ROUNDS[n - 1];
  return r ? r.name : `ROUND ${n}`;
}

/** The round that follows round n (1-based), or null if n was the last. */
export function nextRound(n) {
  return n >= 1 && n < ROUNDS.length ? ROUNDS[n] : null;
}
