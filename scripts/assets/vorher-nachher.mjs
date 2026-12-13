#!/usr/bin/env node
/**
 * Vorher-nachher-Vergleich GRAFIK-04.1.1 (GRAFIK-04.1.4: reproduzierbar statt Einmalbefehl).
 * Aufruf: node scripts/assets/vorher-nachher.mjs – braucht die Git-Historie (Commit 202ef5d, Stand GRAFIK-04.1).
 * Vorher: R-09 aus 202ef5d; nachher: aktueller R-09-Stand aus docs/zahlenheim/grafik-04/referenz/.
 * Abnahmebilder, keine Assets; nicht Teil der Produktionsregression.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { im } from './lib/image.mjs';
import { ROOT, REF } from './lib/pfade.mjs';

const VORHER = '202ef5d';
const tmp = mkdtempSync(join(tmpdir(), 'gma-vn-'));
const alt = (name) => {
  const ziel = join(tmp, name);
  try {
    writeFileSync(ziel, execFileSync('git', ['-C', ROOT, 'show', `${VORHER}:docs/zahlenheim/grafik-04/referenz/${name}`]));
  } catch {
    console.error(`Fehler: ${name} aus Commit ${VORHER} nicht lesbar (Git-Historie vollständig vorhanden?).`);
    process.exit(1);
  }
  return ziel;
};
const kv = alt('r09_referenzkomposition_1x.png'), bv = alt('r09_assetbogen_1x.png');
im('convert', ['(', kv, '-scale', '300%', ')', '(', '-size', '24x768', 'xc:#2E2C36', ')', '(', join(REF, 'r09_referenzkomposition_1x.png'), '-scale', '300%', ')',
  '+append', '-strip', join(REF, 'r091_vorher-nachher_komposition_3x.png')]);
im('convert', ['(', bv, '-scale', '300%', ')', '(', join(REF, 'r09_assetbogen_1x.png'), '-scale', '300%', ')',
  '-background', '#2E2C36', '-gravity', 'northwest', '-append', '-strip', join(REF, 'r091_vorher-nachher_assetbogen_3x.png')]);
rmSync(tmp, { recursive: true });
console.log('Vorher-nachher-Bilder geschrieben (r091_*).');
