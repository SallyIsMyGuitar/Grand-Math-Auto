#!/usr/bin/env node
/**
 * Vorher-nachher-Vergleich GRAFIK-04.1.1 (GRAFIK-04.1.4: reproduzierbar statt Einmalbefehl; Ausgabe nach GR-54).
 * Aufruf: node scripts/assets/vorher-nachher.mjs [--ziel <neuer ordner>] – braucht die Git-Historie (Commit 202ef5d).
 * Vorher: R-09 aus 202ef5d; nachher: eingecheckter R-09-Stand aus docs/zahlenheim/grafik-04/referenz/.
 * Schreibt nur in einen neuen Ausgabeordner (vorher/ und die beiden r091_*-Bilder), nie ins Repository; der Ordner
 * bleibt erhalten. Übernahme der Bilder manuell. Abnahmebilder, keine Assets; nicht Teil der Produktionsregression.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { im, neueDatei } from './lib/image.mjs';
import { ROOT, REF, fehlerAbfangen } from './lib/pfade.mjs';
import { neuerAusgabeordner } from './lib/ausgabe.mjs';

fehlerAbfangen();
const VORHER = '202ef5d';
const i = process.argv.indexOf('--ziel');
const AUS = neuerAusgabeordner(i > 0 ? (process.argv[i + 1] ?? '') : undefined, 'gma-vn-');
mkdirSync(join(AUS, 'vorher'));
const alt = (name) => {
  const ziel = join(AUS, 'vorher', name);
  let inhalt;
  try { inhalt = execFileSync('git', ['-C', ROOT, 'show', `${VORHER}:docs/zahlenheim/grafik-04/referenz/${name}`], { stdio: ['ignore', 'pipe', 'pipe'] }); }
  catch { throw new Error(`${name} aus Commit ${VORHER} nicht lesbar (Git-Historie vollständig vorhanden?). Ausgabe erhalten: ${AUS}`); }
  neueDatei(ziel, inhalt);
  return ziel;
};
const kv = alt('r09_referenzkomposition_1x.png'), bv = alt('r09_assetbogen_1x.png');
const neu = (name) => { const p = join(AUS, name); neueDatei(p, ''); return p; }; // Platz exklusiv belegen, dann füllen
im('convert', ['(', kv, '-scale', '300%', ')', '(', '-size', '24x768', 'xc:#2E2C36', ')', '(', join(REF, 'r09_referenzkomposition_1x.png'), '-scale', '300%', ')',
  '+append', '-strip', neu('r091_vorher-nachher_komposition_3x.png')]);
im('convert', ['(', bv, '-scale', '300%', ')', '(', join(REF, 'r09_assetbogen_1x.png'), '-scale', '300%', ')',
  '-background', '#2E2C36', '-gravity', 'northwest', '-append', '-strip', neu('r091_vorher-nachher_assetbogen_3x.png')]);
console.log(`Vorher-nachher-Bilder (r091_*) geschrieben nach ${AUS}; nicht ins Repository übernommen, Ordner bleibt erhalten.`);
