// TagTruth hand-in (Node 22, standard library only). Copies the static site in app/ and its screenshots to the
// output folder and writes dossier.json with the kit's buildDossier, unchanged, so the gate can rebuild it byte for
// byte. Runs offline and writes the same bytes every time.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's limits, passed to buildDossier so it refuses what the scorer would refuse.
const LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function copySite(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
  const shots = join(repoRoot, 'screenshots');
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (!existsSync(shots)) return;
  for (const name of readdirSync(shots).sort()) {
    if (/^[A-Za-z0-9][\w.-]*\.(png|jpe?g)$/i.test(name)) cpSync(join(shots, name), join(outputDir, 'screenshots', name));
  }
}

copySite();
writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, LIMITS));
