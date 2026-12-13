#!/usr/bin/env node
/**
 * GRAFIK-04.2: friert die Begrenzungsrahmen (deckende Pixel ohne Schatten) aller Sprites mit Anker in
 * serie/rahmen.json ein. Nur bewusst nach Sichtprüfung aufrufen: node scripts/assets/serie/rahmen-einfrieren.mjs
 * Die Asset-Prüfung vergleicht danach jede Datei exakt mit diesen Werten (eine Lageänderung um 1 px fällt auf).
 */
import { writeFileSync, readFileSync } from 'node:fs';
import { bilder } from './bilder.mjs';

const ziel = new URL('./rahmen.json', import.meta.url);
// Manifest erst nach dem Schreiben laden (es liest rahmen.json); zuerst alle Kandidaten mit Anker sammeln.
writeFileSync(ziel, readFileSync(ziel, 'utf8'));
const { MANIFEST } = await import('./manifest.mjs');
const b = bilder();
const out = {};
for (const m of MANIFEST.filter((m) => m.anker)) {
  const img = b[m.id];
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.alpha(x, y) === 255) {
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  out[m.id] = [x0, y0, x1, y1];
}
writeFileSync(ziel, JSON.stringify(out, null, 0).replace(/\],"/g, '],\n"').replace('{', '{\n').replace(/\]\}$/, ']\n}') + '\n');
console.log(`${Object.keys(out).length} Begrenzungsrahmen eingefroren: scripts/assets/serie/rahmen.json`);
