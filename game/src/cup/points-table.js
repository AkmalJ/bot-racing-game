// points-table.js — the Ember Cup scoring: 10 for a win down to 1 for
// eighth, nothing for a DNF. The table is the whole law; the standings
// module does the adding and the countback.

export const POINTS = [10, 8, 6, 5, 4, 3, 2, 1];

export function pointsFor(pos) {
  return POINTS[pos - 1] || 0;
}

/** The table as one line of copy, e.g. "POINTS 10-8-6-5-4-3-2-1". */
export function pointsLine() {
  return `POINTS ${POINTS.join('-')}`;
}
