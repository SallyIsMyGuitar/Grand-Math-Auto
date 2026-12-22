#!/usr/bin/env node
/**
 * Produktionsregression der Serie GRAFIK-04.2 (Ablauf wie scripts/assets/regression.mjs; Ausgabeordner nach GR-54).
 * Verändert keine eingecheckten Dateien und löscht nichts. Aufruf (aus jedem Verzeichnis): node scripts/assets/serie/regression.mjs [--nur-pixel]
 *
 * 1. Zwei vollständige, unabhängige Erzeugungen in jeweils neue Ausgabeordner A und B (serie/erzeugen.mjs --ziel)
 *    unterhalb eines neuen Regressionsordners <tmp>/gma-regression-XXXXXX.
 * 2. A und B müssen bytegleich sein (Determinismus).
 * 3. A muss mit dem eingecheckten Bestand übereinstimmen: gleiche Dateimenge in art/serie und
 *    docs/zahlenheim/grafik-04-2 (ohne README, Prompt, Prüfbericht), byte- und pixelgleich; GIF-Abweichungen werden
 *    nach Pixeln, Frame-Verzögerungen und reinen Bytes unterschieden (vergleich.mjs)
 *    (--nur-pixel: Byteabweichungen nur gemeldet, z. B. bei anderen zlib-/ImageMagick-Builds; Exit 0 möglich, der
 *    Abschlusssatz nennt die Byteabweichungen ausdrücklich). Der Pixelvergleich und die Werkzeugversion stehen in eigenen Zeilen. Getrennte Statuszeilen für Lauf A/B und Lauf A/Bestand (GR-56).
 * 4. Vollständige Ausgabevalidierung auf A (pruefen.mjs --manifest serie --ausgabe: Sollbestand 432 Dateien, GR-57).
 * 5. Eingecheckter Bestand vor und nach dem Lauf unverändert.
 * Der Regressionsordner bleibt zur Sichtung erhalten; sein Pfad wird ausgegeben (manuelle Bereinigung).
 * Exit-Code 0 bestanden, 1 Abweichung, 2 ohne ImageMagick.
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { REFERENZ_IMAGEMAGICK, im } from '../lib/image.mjs';
import { anzahl, merkmale, status, vergleiche } from './vergleich.mjs';
import { ROOT, fehlerAbfangen } from '../lib/pfade.mjs';
import { neuerAusgabeordner } from '../lib/ausgabe.mjs';

const BEREICHE = ['art/serie', 'art/atlas', 'docs/zahlenheim/grafik-04-2'];
const NICHT_ERZEUGT = /(^|\/)[^/]*\.md$/;

fehlerAbfangen();
const nurPixel = process.argv.includes('--nur-pixel');

function dateien(basis) {
  const out = [];
  const lauf = (d) => {
    if (!existsSync(d)) return;
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) lauf(p);
      else { const r = relative(basis, p); if (!NICHT_ERZEUGT.test(r)) out.push(r); }
    }
  };
  BEREICHE.forEach((b) => lauf(join(basis, b)));
  return out.sort();
}
function stand(basis) {
  const m = new Map();
  for (const f of dateien(basis)) m.set(f, merkmale(join(basis, f)));
  return m;
}

const version = /ImageMagick (\S+)/.exec(String(im('convert', ['-version'], { encoding: 'utf8' })))?.[1] ?? 'unbekannt'; // Vorprüfung vor dem Anlegen (GR-55)
im('identify', ['-version'], { stdio: 'ignore' });
const tmp = neuerAusgabeordner(undefined, 'gma-regression-');
const A = join(tmp, 'A'), B = join(tmp, 'B');
const fehler = [], hinweise = [];
let ab = null, ar = null;
try {
  const repoVorher = stand(ROOT);
  for (const z of [A, B]) {
    try { execFileSync(process.execPath, [join(ROOT, 'scripts/assets/serie/erzeugen.mjs'), '--ziel', z], { encoding: 'utf8', stdio: ['ignore', 'ignore', 'pipe'] }); }
    catch (e) { throw new Error(`Erzeugung nach ${z} fehlgeschlagen: ${String(e.stderr || e.message).trim()}`); }
  }
  const a = stand(A), b = stand(B);
  ab = vergleiche(a, b, 'Lauf A', 'Lauf B', false);
  ar = vergleiche(a, repoVorher, 'Lauf A', 'Repository', nurPixel);
  fehler.push(...ab.fehler, ...ar.fehler); hinweise.push(...ab.hinweise, ...ar.hinweise);
  try { execFileSync(process.execPath, [join(ROOT, 'scripts/assets/pruefen.mjs'), '--manifest', 'serie', '--ziel', A, '--ausgabe'], { stdio: ['ignore', 'ignore', 'inherit'] }); }
  catch { fehler.push('Ausgabevalidierung auf Lauf A nicht bestanden'); }
  const repoNachher = stand(ROOT);
  fehler.push(...vergleiche(repoVorher, repoNachher, 'Repository vorher', 'Repository nachher', false).fehler.map((f) => `Repository verändert: ${f}`));
  console.log(`Regression${nurPixel ? ' (--nur-pixel: Byteabweichungen zum Repository nur gemeldet)' : ''}: ${a.size} bzw. ${b.size} erzeugte Dateien, ${repoVorher.size} eingecheckte Dateien verglichen.`);
  console.log(`ImageMagick ${version}, Referenz für Bytegleichheit ${REFERENZ_IMAGEMAGICK}${version === REFERENZ_IMAGEMAGICK ? '' : ' (ABWEICHEND: reine Byteabweichungen sind hier kein Befund am Bestand)'}.`);
  console.log(`Pixel und Verzögerungen gegenüber dem eingecheckten Serienbestand: ${ar.n.menge || ar.n.pixel ? 'ABWEICHEND' : 'gleich'}.`);
  console.log(`Lauf A gegenüber Lauf B: ${status(ab)}.`);
  console.log(`Lauf A gegenüber dem eingecheckten Serienbestand: ${status(ar)}.`);
} catch (e) {
  fehler.unshift(`Regression abgebrochen: ${e.message}`);
}
hinweise.forEach((h) => console.log(`Hinweis: ${h}`));
fehler.forEach((f) => console.log(`FEHLER: ${f}`));
// Abschlusssatz nur mit tatsächlich geprüften Aussagen (GR-56)
if (fehler.length) console.log('Regression NICHT bestanden.');
else if (ar.n.bytes) console.log(`Regression im Modus --nur-pixel bestanden, NICHT bytegleich: Lauf A/B bytegleich; Lauf A pixel- und verzögerungsgleich zum eingecheckten Serienbestand, aber ${anzahl(ar.n.bytes)} mit Byteabweichung; Ausgabevalidierung bestanden, Repository unverändert. Verbindlicher Reproduzierbarkeitsnachweis bleibt der strikte Lauf ohne --nur-pixel.`);
else console.log('Regression bestanden: zwei Läufe in neuen Ausgabeordnern bytegleich, identisch mit dem eingecheckten Serienbestand, Ausgabevalidierung bestanden, Repository unverändert.');
console.log(`Ausgaben erhalten (manuell entfernen, wenn nicht mehr benötigt): ${tmp}`);
process.exit(fehler.length ? 1 : 0);
