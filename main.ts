// Ember GP — hand-in program (Node 22, standard library only).
//
// The game itself is the static site in game/ (open game/index.html in a
// desktop browser; it plays fully offline). This program's one job is to
// package an entry: copy game/ and screenshots/ into the output directory
// and write dossier.json there with the vendored make.fun library, so the
// sealed scorer can rebuild and compare the exact same bytes.
//
// Run it the way the grader does, or locally with an output override:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';
import { buildSimSummaryText } from './tools/sim-summary.js';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The output directory itself is never deleted (in the grader it is a
// mount point); only the two payload folders are refreshed inside it.
mkdirSync(outDir, { recursive: true });
cpSync(join(repoDir, 'game'), join(outDir, 'game'), { recursive: true });
// The dossier carries the systems' proof sheet: a fresh exhibition
// race is simulated right here and its summary written over the
// committed copy, so the numbers in the dossier are always the sim's
// current truth (deterministic — same seed, same bytes, every run).
//
// cpSync preserves the source file modes, and in the grader the sealed
// sources arrive read-only (files 0444 in 0555 dirs) — overwriting the
// copied summary then throws EACCES for any non-root runner. Make the
// copy writable before overwriting it; if it is somehow absent, make
// its folder writable so the write can create it instead. (The output
// directory itself is a mount point and is never removed.)
const summaryPath = join(outDir, 'game/src/sim-summary.js');
if (existsSync(summaryPath)) {
  chmodSync(summaryPath, 0o644);
} else {
  chmodSync(dirname(summaryPath), 0o755);
}
writeFileSync(summaryPath, buildSimSummaryText(7));
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer's gate: at most 4 screenshots of at most 256 KiB,
// at most 993 game files totalling 48 MiB, no game path over 1000 bytes,
// and the dossier's source text capped at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
