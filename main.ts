// Aetherfall — Duel of the Five Lanterns: hand-in program for the card-game bounty.
// It copies the static game and its screenshots beside this file into the output
// folder (MAKEFUN_OUTPUT_DIR locally, /output in the grader) and asks the vendored
// make.fun library to summarise them into dossier.json for the judge.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const rootDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(name: string): void {
  const from = join(rootDir, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ beside main.ts`);
  cpSync(from, join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyTree('game');
copyTree('screenshots');

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
const dossierBytes = Buffer.byteLength(dossier);
console.log(`Aetherfall handed in: game, screenshots and dossier.json (${dossierBytes} bytes) written to ${outputDir}`);
