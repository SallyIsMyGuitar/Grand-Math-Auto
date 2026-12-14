#!/usr/bin/env node
/**
 * Produktionsregression (GRAFIK-04.1.4, GRAFIK-R01/R08; Ausgabeordner nach GR-54). Verändert keine eingecheckten
 * Dateien und löscht nichts.
 * Aufruf (aus jedem Verzeichnis): node scripts/assets/regression.mjs [--nur-pixel]
 *
 * 1. Zwei vollständige, unabhängige Erzeugungen in jeweils neue Ausgabeordner A und B (erzeugen.mjs --ziel)
 *    unterhalb eines neuen Regressionsordners <tmp>/gma-regression-XXXXXX.
 * 2. A und B müssen bytegleich sein (Determinismus).
 * 3. A muss mit dem eingecheckten, freigegebenen Bestand übereinstimmen: gleiche Dateimenge in art/palette,
 *    art/src und der Referenz (ohne nicht erzeugte Dateien r091_*, Prüfbericht), byte- und pixelgleich
 *    (--nur-pixel: Byteabweichungen nur gemeldet, z. B. bei anderen zlib-/ImageMagick-Builds).
 * 4. Vollständige Ausgabevalidierung auf A (pruefen.mjs --ausgabe: Asset-Prüfung und Sollbestand, GR-55).
 * 5. Eingecheckter Bestand vor und nach dem Lauf unverändert.
 * Der Regressionsordner bleibt zur Sichtung erhalten; sein Pfad wird ausgegeben (manuelle Bereinigung).
 * Exit-Code 0 bestanden, 1 Abweichung, 2 ohne ImageMagick (Vorprüfung vor dem Anlegen des Regressionsordners).
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { im } from './lib/image.mjs';
import { ROOT, BEREICHE, NICHT_ERZEUGT, fehlerAbfangen } from './lib/pfade.mjs';
import { neuerAusgabeordner } from './lib/ausgabe.mjs';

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
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
function stand(basis, mitPixel) {
  const m = new Map();
  for (const f of dateien(basis)) {
    const p = join(basis, f);
    const bytes = sha(readFileSync(p));
    const pixel = mitPixel && f.endsWith('.png') ? sha(im('convert', [p, '-depth', '8', 'rgba:-'], { maxBuffer: 1 << 28 })) : bytes;
    m.set(f, { bytes, pixel });
  }
  return m;
}
function vergleiche(a, b, nameA, nameB, pixelReicht) {
  const fehler = [], hinweise = [];
  for (const f of new Set([...a.keys(), ...b.keys()])) {
    const x = a.get(f), y = b.get(f);
    if (!x) fehler.push(`${f}: nur in ${nameB}`);
    else if (!y) fehler.push(`${f}: nur in ${nameA}`);
    else if (x.pixel !== y.pixel) fehler.push(`${f}: Pixel ${nameA} ≠ ${nameB}`);
    else if (x.bytes !== y.bytes) (pixelReicht ? hinweise : fehler).push(`${f}: Bytes ${nameA} ≠ ${nameB} (Pixel gleich)`);
  }
  return { fehler, hinweise };
}

im('convert', ['-version'], { stdio: 'ignore' }); // Vorprüfung vor dem Anlegen (GR-55)
im('identify', ['-version'], { stdio: 'ignore' });
const ordner = neuerAusgabeordner(undefined, 'gma-regression-');
const A = join(ordner, 'A'), B = join(ordner, 'B');
const fehler = [], hinweise = [];
try {
  const repoVorher = stand(ROOT, true);
  for (const z of [A, B]) {
    try { execFileSync(process.execPath, [join(ROOT, 'scripts/assets/erzeugen.mjs'), '--ziel', z], { encoding: 'utf8', stdio: ['ignore', 'ignore', 'pipe'] }); }
    catch (e) { throw new Error(`Erzeugung nach ${z} fehlgeschlagen: ${String(e.stderr || e.message).trim()}`); }
  }
  const a = stand(A, true), b = stand(B, true);
  const ab = vergleiche(a, b, 'Lauf A', 'Lauf B', false);
  const ar = vergleiche(a, repoVorher, 'Lauf A', 'Repository', nurPixel);
  fehler.push(...ab.fehler, ...ar.fehler); hinweise.push(...ab.hinweise, ...ar.hinweise);
  try { execFileSync(process.execPath, [join(ROOT, 'scripts/assets/pruefen.mjs'), '--ziel', A, '--ausgabe'], { stdio: ['ignore', 'ignore', 'inherit'] }); }
  catch { fehler.push('Ausgabevalidierung auf Lauf A nicht bestanden'); }
  const repoNachher = stand(ROOT, true);
  fehler.push(...vergleiche(repoVorher, repoNachher, 'Repository vorher', 'Repository nachher', false).fehler.map((f) => `Repository verändert: ${f}`));
  console.log(`Regression: ${a.size} erzeugte Dateien je Lauf, ${repoVorher.size} eingecheckte Dateien verglichen (${nurPixel ? 'Repository pixelgleich' : 'byte- und pixelgleich'}; Lauf A/B bytegleich).`);
} catch (e) {
  fehler.unshift(`Regression abgebrochen: ${e.message}`);
}
hinweise.forEach((h) => console.log(`Hinweis: ${h}`));
fehler.forEach((f) => console.log(`FEHLER: ${f}`));
console.log(fehler.length ? 'Regression NICHT bestanden.' : 'Regression bestanden: zwei Läufe in neuen Ausgabeordnern bytegleich, identisch mit dem freigegebenen Bestand, Ausgabevalidierung bestanden, Repository unverändert.');
console.log(`Ausgaben erhalten (manuell entfernen, wenn nicht mehr benötigt): ${ordner}`);
process.exit(fehler.length ? 1 : 0);
