#!/usr/bin/env node
/**
 * Vorher-nachher-Vergleich GRAFIK-04.1.1 (GRAFIK-04.1.4: reproduzierbar statt Einmalbefehl; Ausgabe nach GR-54).
 * Aufruf: node scripts/assets/vorher-nachher.mjs [--ziel <neuer ordner>] – braucht die Git-Historie (Commit 202ef5d).
 * Vorher: R-09 aus 202ef5d; nachher: eingecheckter R-09-Stand aus docs/zahlenheim/grafik-04/referenz/.
 * Schreibt nur in einen neuen Ausgabeordner (vorher/ und die beiden r091_*-Bilder), nie ins Repository; der Ordner
 * bleibt erhalten. Übernahme der Bilder manuell. Abnahmebilder, keine Assets; nicht Teil der Produktionsregression.
 */
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { im, neueDatei } from './lib/image.mjs';
import { ROOT, REF, fehlerAbfangen } from './lib/pfade.mjs';
import { neuerAusgabeordner } from './lib/ausgabe.mjs';

fehlerAbfangen();
const VORHER = '202ef5d';
const i = process.argv.indexOf('--ziel');
// 1. Vorprüfung und alle Bilder im Speicher (GR-55): ImageMagick und Git-Historie vor dem Anlegen des Ordners
im('convert', ['-version'], { stdio: 'ignore' });
const alt = (name) => {
  try { return execFileSync('git', ['-C', ROOT, 'show', `${VORHER}:docs/zahlenheim/grafik-04/referenz/${name}`], { stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }); }
  catch { throw new Error(`${name} aus Commit ${VORHER} nicht lesbar (Git-Historie vollständig vorhanden?); nichts angelegt.`); }
};
const kv = alt('r09_referenzkomposition_1x.png'), bv = alt('r09_assetbogen_1x.png');
// ImageMagick liest das Vorher-Bild von stdin und gibt das fertige PNG über stdout aus; es öffnet keine Zieldatei.
const bild = (vorher, args) => im('convert', args, { input: vorher, maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'pipe'] });
const komposition = bild(kv, ['(', 'png:-', '-scale', '300%', ')', '(', '-size', '24x768', 'xc:#2E2C36', ')', '(', join(REF, 'r09_referenzkomposition_1x.png'), '-scale', '300%', ')',
  '+append', '-strip', 'PNG:-']);
const bogen = bild(bv, ['(', 'png:-', '-scale', '300%', ')', '(', join(REF, 'r09_assetbogen_1x.png'), '-scale', '300%', ')',
  '-background', '#2E2C36', '-gravity', 'northwest', '-append', '-strip', 'PNG:-']);

// 2. Neuer Ausgabeordner, dann ausschließlich neue Dateien über neueDatei()
const AUS = neuerAusgabeordner(i > 0 ? (process.argv[i + 1] ?? '') : undefined, 'gma-vn-');
try {
  neueDatei(join(AUS, 'vorher', 'r09_referenzkomposition_1x.png'), kv);
  neueDatei(join(AUS, 'vorher', 'r09_assetbogen_1x.png'), bv);
  neueDatei(join(AUS, 'r091_vorher-nachher_komposition_3x.png'), komposition);
  neueDatei(join(AUS, 'r091_vorher-nachher_assetbogen_3x.png'), bogen);
} catch (e) { throw new Error(`${e.message}. Ausgabe erhalten: ${AUS}`); }
console.log(`Vorher-nachher-Bilder (r091_*) geschrieben nach ${AUS}; nicht ins Repository übernommen, Ordner bleibt erhalten.`);
