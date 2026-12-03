// run-sim-summary.mjs — regenerate the committed game/src/sim-summary.js
// from a fresh exhibition race. Run from the repo root:
//   node tools/run-sim-summary.mjs
import { writeFileSync } from 'node:fs';
import { buildSimSummaryText } from './sim-summary.js';

const text = buildSimSummaryText(7);
writeFileSync(new URL('../game/src/sim-summary.js', import.meta.url), text);
console.log(`wrote game/src/sim-summary.js (${text.length} bytes)`);
