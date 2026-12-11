#!/usr/bin/env node
/**
 * Erzeugt Spielscreenshots der Welt Zahlenheim aus dem laufenden Spiel (instrumentierter E2E-Build, iPad-Querformat).
 * Review-Hilfe, kein Bestandteil von CI oder Build.
 * Voraussetzung: `npm run build:e2e && npx vite preview --outDir dist-e2e --port 4180`.
 * Aufruf: node scripts/zahlenheim-screenshots.mjs <Zielordner> [url]
 */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [, , out = 'screenshots', url = 'http://localhost:4180'] = process.argv;
mkdirSync(out, { recursive: true });

/** Orte (Weltpixel) für die Ansichten. */
const VIEWS = [
  ['01-markt-start', 2720, 2040],
  ['02-altstadt-kirchplatz', 2080, 1960],
  ['03-wohnviertel-schule', 1100, 960],
  ['04-gewerbegebiet', 3500, 900],
  ['05-freizeit-sport', 760, 2480],
  ['06-ortsrand-hof', 3300, 2860],
  ['07-ortsrand-huegel', 4000, 3000],
  ['08-ausfall-ost-bahnuebergang', 4600, 2064],
];

const browser = await chromium.launch({ executablePath: process.env.GMA_CHROMIUM_PATH, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(`${url}/?welt=zahlenheim`);
await page.waitForFunction(() => window.__gma?.isRunning() && window.__gma.snapshot().simSteps > 0);
for (const [name, x, y] of VIEWS) {
  await page.evaluate(([px, py]) => window.__gma.teleportPlayer(px, py), [x, y]);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/${name}.png` });
}
console.log(errors.length ? `Fehler: ${errors.join('; ')}` : 'ohne Seitenfehler');
await browser.close();
