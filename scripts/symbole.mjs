// IC-1: erzeugt die PNG-Symbole für Browser-Tab und Homebildschirm aus den SVG-Quellen (Aufruf: node scripts/symbole.mjs).
// Nur nach einer Änderung der SVG-Dateien nötig; die Ergebnisse liegen eingecheckt in art/symbol/.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const pfad = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const SYMBOLE = [
  // Kleine Fassung ohne Rechenzeichen, Ecken durchsichtig
  { quelle: 'art/symbol/favicon.svg', ziel: 'art/symbol/favicon-32.png', groesse: 32, durchsichtig: true },
  // Homebildschirm: vollflächig ohne Transparenz, das System rundet die Ecken selbst ab
  { quelle: 'art/symbol/symbol.svg', ziel: 'art/symbol/apple-touch-icon.png', groesse: 180, durchsichtig: false },
  { quelle: 'art/symbol/symbol.svg', ziel: 'art/symbol/icon-192.png', groesse: 192, durchsichtig: false },
];

const browser = await chromium.launch(process.env.CHROMIUM_PFAD ? { executablePath: process.env.CHROMIUM_PFAD } : {});
for (const { quelle, ziel, groesse, durchsichtig } of SYMBOLE) {
  const seite = await browser.newPage({ viewport: { width: groesse, height: groesse } });
  const bild = `data:image/svg+xml;base64,${readFileSync(pfad(quelle)).toString('base64')}`;
  await seite.setContent(`<style>body{margin:0}img{display:block}</style><img src="${bild}" width="${groesse}" height="${groesse}">`);
  await seite.screenshot({ path: pfad(ziel), omitBackground: durchsichtig });
  await seite.close();
}
await browser.close();
