#!/usr/bin/env node
/**
 * Produktionsregression (GRAFIK-04.1.4): erzeugt alle Dateien neu und vergleicht sie mit dem eingecheckten Stand.
 * Aufruf (aus jedem Verzeichnis): node scripts/assets/regression.mjs [--nur-pixel]
 *
 * Verglichen werden alle von den Erzeugungsskripten geschriebenen Dateien: Palettendateien, native Assets unter
 * art/src/, Vorschauen, Referenzkomposition, Assetbogen und Porträtabgleich. Die Vorher-nachher-Bilder (r091_*)
 * gehören nicht dazu (vorher-nachher.mjs, braucht die Git-Historie).
 * - Standard: bytegleich und pixelgleich gefordert.
 * - --nur-pixel (CI): pixelgleich gefordert, Byteabweichungen nur gemeldet (andere zlib-/ImageMagick-Builds
 *   können dieselben Pixel anders komprimieren).
 * Danach läuft die Asset-Prüfung. Exit-Code 1 bei Abweichung oder Prüffehler, 2 ohne ImageMagick.
 * Achtung: Bei einer Abweichung bleiben die neu erzeugten Dateien im Arbeitsverzeichnis (git diff zeigt sie).
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { im } from './lib/image.mjs';
import { ROOT } from './lib/pfade.mjs';

const nurPixel = process.argv.includes('--nur-pixel');
const BEREICHE = ['art/palette', 'art/src', 'docs/zahlenheim/grafik-04/referenz'];
const AUSGENOMMEN = /(^|\/)r091_[^/]*\.png$/;

function dateien() {
  const out = [];
  const lauf = (d) => {
    if (!existsSync(d)) return;
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) lauf(p);
      else if (/\.(png|gpl)$/.test(n) && !AUSGENOMMEN.test(p)) out.push(relative(ROOT, p));
    }
  };
  BEREICHE.forEach((b) => lauf(join(ROOT, b)));
  return out.sort();
}
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
function stand() {
  const m = new Map();
  for (const f of dateien()) {
    const p = join(ROOT, f);
    const bytes = sha(readFileSync(p));
    const pixel = f.endsWith('.png') ? sha(im('convert', [p, '-depth', '8', 'rgba:-'], { maxBuffer: 1 << 28 })) : bytes;
    m.set(f, { bytes, pixel });
  }
  return m;
}

const vorher = stand();
execFileSync(process.execPath, [join(ROOT, 'scripts/assets/erzeugen.mjs')], { stdio: 'inherit' });
const nachher = stand();

const fehler = [], hinweise = [];
for (const f of new Set([...vorher.keys(), ...nachher.keys()])) {
  const a = vorher.get(f), b = nachher.get(f);
  if (!a) fehler.push(`${f}: neu erzeugt, nicht eingecheckt`);
  else if (!b) fehler.push(`${f}: eingecheckt, aber nicht mehr erzeugt`);
  else if (a.pixel !== b.pixel) fehler.push(`${f}: Pixel weichen ab`);
  else if (a.bytes !== b.bytes) (nurPixel ? hinweise : fehler).push(`${f}: Bytes weichen ab (Pixel gleich)`);
}
console.log(`Regression: ${vorher.size} Dateien verglichen (${nurPixel ? 'pixelgleich gefordert' : 'byte- und pixelgleich gefordert'}).`);
hinweise.forEach((h) => console.log(`Hinweis: ${h}`));
fehler.forEach((f) => console.log(`FEHLER: ${f}`));
let pruefung = 0;
try { execFileSync(process.execPath, [join(ROOT, 'scripts/assets/pruefen.mjs')], { stdio: ['ignore', 'ignore', 'inherit'] }); }
catch (e) { pruefung = e.status || 1; console.log('FEHLER: Asset-Prüfung nicht bestanden (node scripts/assets/pruefen.mjs)'); }
const ok = fehler.length === 0 && pruefung === 0;
console.log(ok ? 'Regression bestanden: alle Dateien reproduziert, Asset-Prüfung bestanden.' : 'Regression NICHT bestanden.');
process.exit(ok ? 0 : 1);
