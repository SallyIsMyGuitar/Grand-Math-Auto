#!/usr/bin/env node
/**
 * WA-1 – Erzeugt die Bilder der Weltenauswahl (Hintergrund, Kartenbilder) aus dem laufenden Spiel im glatten Stil
 * (OV-E1). Quellen landen in art/start/; die Auslieferung nach art/atlas/ übernimmt die Serienpipeline als Byte-Kopie
 * (AUSLIEFERUNG_KOPIEN). Kein Bestandteil von CI oder Build.
 *
 * Voraussetzung: `npm run build:e2e && npx vite preview --outDir dist-e2e --port 4180` (instrumentierter Build, `?stil=glatt`).
 * Aufruf: node scripts/startbilder.mjs [Zielordner = art/start] [url = http://localhost:4180]
 *
 * Die Kamera folgt der Spielfigur. Damit sie nicht im Bild steht, wird sie 220 Weltpixel rechts vom Motiv abgestellt und
 * nur die linke Bildhälfte aufgenommen (Ansicht 1600 × 720 CSS-Pixel, Zoom 2, zweifache Pixeldichte).
 */
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [, , out = 'art/start', url = 'http://localhost:4180'] = process.argv;
mkdirSync(out, { recursive: true });

/** Motive (Weltpixel, Bildmitte) und Zielgröße der WebP-Datei. */
const MOTIVE = [
  ['zh_start_hintergrund', 2600, 1990, 1520, 1440, 0.72],
  ['zh_start_welt-1', 2720, 1990, 760, 720, 0.82],
  ['zh_start_welt-2', 1000, 820, 760, 720, 0.82],
  ['zh_start_welt-3', 700, 3130, 760, 720, 0.82],
  ['zh_start_welt-4', 3200, 2860, 760, 720, 0.82],
];

const browser = await chromium.launch(process.env.GMA_CHROMIUM_PATH ? { executablePath: process.env.GMA_CHROMIUM_PATH } : {});
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 720 }, deviceScaleFactor: 2 });
  await page.goto(`${url}/?stil=glatt`);
  await page.getByTestId('welt-1').click();
  await page.getByTestId('weltenauswahl').waitFor({ state: 'hidden' });
  await page.addStyleTag({ content: '#hud { display: none !important; }' });
  for (const [name, x, y, b, h, q] of MOTIVE) {
    await page.evaluate(([px, py]) => window.__gma.teleportPlayer(px, py), [x + 220, y]);
    await page.waitForTimeout(2200);
    const png = await page.screenshot({ clip: { x: 0, y: 0, width: 760, height: 720 } });
    // WebP-Kodierung im Browser (keine zusätzliche Abhängigkeit)
    const webp = await page.evaluate(
      async ([daten, breite, hoehe, qualitaet]) => {
        const bild = new Image();
        bild.src = `data:image/png;base64,${daten}`;
        await bild.decode();
        const c = document.createElement('canvas');
        c.width = breite;
        c.height = hoehe;
        const g = c.getContext('2d');
        g.imageSmoothingQuality = 'high';
        g.drawImage(bild, 0, 0, breite, hoehe);
        return c.toDataURL('image/webp', qualitaet).split(',')[1];
      },
      [png.toString('base64'), b, h, q],
    );
    writeFileSync(join(out, `${name}.webp`), Buffer.from(webp, 'base64'));
    console.log(`${name}.webp`);
  }
} finally {
  await browser.close();
}
