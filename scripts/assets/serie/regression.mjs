#!/usr/bin/env node
/**
 * Produktionsregression der Serie GRAFIK-04.2 (Ablauf wie scripts/assets/regression.mjs). Verändert keine
 * eingecheckten Dateien. Aufruf (aus jedem Verzeichnis): node scripts/assets/serie/regression.mjs [--nur-pixel]
 *
 * 1. Zwei vollständige Erzeugungen aus leeren, isolierten Zielordnern (serie/erzeugen.mjs --ziel A bzw. B).
 * 2. A und B müssen bytegleich sein (Determinismus).
 * 3. A muss mit dem eingecheckten Bestand übereinstimmen: gleiche Dateimenge in art/serie und
 *    docs/zahlenheim/grafik-04-2 (ohne README, Prompt, Prüfbericht), byte- und pixelgleich
 *    (--nur-pixel: Byteabweichungen nur gemeldet, z. B. bei anderen zlib-/ImageMagick-Builds).
 * 4. Asset-Prüfung auf A.
 * 5. Eingecheckter Bestand vor und nach dem Lauf unverändert.
 * Exit-Code 0 bestanden, 1 Abweichung, 2 ohne ImageMagick.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { im } from '../lib/image.mjs';
import { ROOT, fehlerAbfangen } from '../lib/pfade.mjs';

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

const tmp = mkdtempSync(join(tmpdir(), 'gma-regression-'));
const A = join(tmp, 'A'), B = join(tmp, 'B');
const fehler = [], hinweise = [];
try {
  const repoVorher = stand(ROOT, true);
  for (const z of [A, B]) execFileSync(process.execPath, [join(ROOT, 'scripts/assets/serie/erzeugen.mjs'), '--ziel', z], { stdio: ['ignore', 'ignore', 'inherit'] });
  const a = stand(A, true), b = stand(B, true);
  const ab = vergleiche(a, b, 'Lauf A', 'Lauf B', false);
  const ar = vergleiche(a, repoVorher, 'Lauf A', 'Repository', nurPixel);
  fehler.push(...ab.fehler, ...ar.fehler); hinweise.push(...ab.hinweise, ...ar.hinweise);
  try { execFileSync(process.execPath, [join(ROOT, 'scripts/assets/pruefen.mjs'), '--manifest', 'serie', '--ziel', A], { stdio: ['ignore', 'ignore', 'inherit'] }); }
  catch { fehler.push('Asset-Prüfung auf Lauf A nicht bestanden'); }
  const repoNachher = stand(ROOT, true);
  fehler.push(...vergleiche(repoVorher, repoNachher, 'Repository vorher', 'Repository nachher', false).fehler.map((f) => `Repository verändert: ${f}`));
  console.log(`Regression: ${a.size} erzeugte Dateien je Lauf, ${repoVorher.size} eingecheckte Dateien verglichen (${nurPixel ? 'Repository pixelgleich' : 'byte- und pixelgleich'}; Lauf A/B bytegleich).`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
hinweise.forEach((h) => console.log(`Hinweis: ${h}`));
fehler.forEach((f) => console.log(`FEHLER: ${f}`));
console.log(fehler.length ? 'Regression NICHT bestanden.' : 'Regression bestanden: zwei Läufe aus leeren Zielordnern bytegleich, identisch mit dem eingecheckten Serienbestand, Asset-Prüfung bestanden, Repository unverändert.');
process.exit(fehler.length ? 1 : 0);
