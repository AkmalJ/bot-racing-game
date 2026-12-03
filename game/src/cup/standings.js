// standings.js — the Ember Cup table. Results are finishing orders
// (driver names, first home first); the table adds the points and
// breaks ties by countback — wins, then seconds, then thirds — the
// way a real championship does. The four rounds before this one are
// the season's history; this race is added live when it finishes.

import { pointsFor } from './points-table.js';

export const DRIVER_NAMES = ['YOU', 'VESK', 'ORIN', 'TALO', 'MIRA', 'JUNIPER', 'SOLA', 'BRAM'];

// The season before the Ember GP, round by round, first home first.
export const PRIOR_RESULTS = [
  ['VESK', 'TALO', 'YOU', 'MIRA', 'JUNIPER', 'ORIN', 'BRAM', 'SOLA'],
  ['YOU', 'VESK', 'MIRA', 'TALO', 'ORIN', 'JUNIPER', 'SOLA', 'BRAM'],
  ['TALO', 'YOU', 'VESK', 'ORIN', 'MIRA', 'BRAM', 'JUNIPER', 'SOLA'],
  ['VESK', 'MIRA', 'YOU', 'TALO', 'JUNIPER', 'SOLA', 'ORIN', 'BRAM'],
];

export function createCup() {
  return { results: PRIOR_RESULTS.map((r) => [...r]) };
}

/** Record one finished race: an array of driver names, first home first. */
export function addResult(cup, orderNames) {
  cup.results.push([...orderNames]);
  return cup;
}

function tally(cup, name) {
  let pts = 0;
  const places = [0, 0, 0, 0, 0, 0, 0, 0];
  for (const result of cup.results) {
    const idx = result.indexOf(name);
    if (idx === -1) continue;
    pts += pointsFor(idx + 1);
    places[idx] += 1;
  }
  return { name, pts, places, wins: places[0] };
}

function byCountback(a, b) {
  if (b.pts !== a.pts) return b.pts - a.pts;
  for (let i = 0; i < 8; i += 1) {
    if (b.places[i] !== a.places[i]) return b.places[i] - a.places[i];
  }
  return a.name.localeCompare(b.name);
}

/** The championship table, best first, positions stamped on. */
export function standingsTable(cup) {
  return DRIVER_NAMES.map((n) => tally(cup, n)).sort(byCountback)
    .map((row, i) => ({ ...row, pos: i + 1 }));
}

/** Points gap from a driver to the one place above them (null if leading). */
export function gapAbove(table, name) {
  const i = table.findIndex((r) => r.name === name);
  if (i <= 0) return null;
  return table[i - 1].pts - table[i].pts;
}
