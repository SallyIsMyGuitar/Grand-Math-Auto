#!/usr/bin/env node
/**
 * GRAFIK-04.2: friert die Begrenzungsrahmen (deckende Pixel ohne Schatten) aller Sprites mit Anker ein. Nur bewusst
 * nach Sichtprüfung aufrufen: node scripts/assets/serie/rahmen-einfrieren.mjs --ausgabe <neue datei>
 * Geschrieben wird ausschließlich eine NEUE Datei außerhalb des Repositorys (lib/ausgabe.mjs neueAusgabedatei(),
 * neueDatei(), nie überschreibend; GR-57); serie/rahmen.json wird danach bewusst von Hand ersetzt
 * (docs/grafik/ASSET_PRODUCTION.md 13.6). Die Asset-Prüfung vergleicht jede Datei exakt mit diesen Werten (eine Lageänderung um
 * 1 px fällt auf).
 */
import { fileURLToPath } from 'node:url';
import { neueDatei } from '../lib/image.mjs';
import { neueAusgabedatei } from '../lib/ausgabe.mjs';
import { fehlerAbfangen } from '../lib/pfade.mjs';
import { bilder } from './bilder.mjs';
import { MANIFEST } from './manifest.mjs';

fehlerAbfangen();
const ai = process.argv.indexOf('--ausgabe');
const ziel = neueAusgabedatei(ai > 0 ? process.argv[ai + 1] : undefined, '--ausgabe');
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
neueDatei(ziel, JSON.stringify(out, null, 0).replace(/\],"/g, '],\n"').replace('{', '{\n').replace(/\]\}$/, ']\n}') + '\n');
console.log(`${Object.keys(out).length} Begrenzungsrahmen als neue Datei geschrieben: ${ziel}. Übernahme von Hand: cp ${ziel} ${fileURLToPath(new URL('./rahmen.json', import.meta.url))}`);
