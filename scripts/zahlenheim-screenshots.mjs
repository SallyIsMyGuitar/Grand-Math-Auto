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

/** Orte (Weltpixel) für die Ansichten (Paket 3: Bebauung, Landmarken, Ausstattung, Orte). */
const VIEWS = [
  ['paket3-01-markt-start', 2720, 2040],
  ['paket3-02-marktstaende-brunnen', 2660, 1980],
  ['paket3-03-baeckerei-eisdiele', 2620, 1860],
  ['paket3-04-rathaus', 2600, 1620],
  ['paket3-05-kirche-kirchplatz', 2080, 1970],
  ['paket3-06-altstadt-nordgasse', 2100, 1490],
  ['paket3-07-schule-schulhof', 1100, 960],
  ['paket3-08-bibliothek-garten', 1848, 800],
  ['paket3-09-supermarkt-baumarkt', 2950, 1020],
  ['paket3-10-gewerbe-hallen', 3700, 745],
  ['paket3-11-tankstelle-werkstatt', 3650, 1500],
  ['paket3-12-vereinsheim-sporthalle', 900, 2300],
  ['paket3-13-fussballplatz', 750, 2100],
  ['paket3-14-freibad', 700, 3150],
  ['paket3-15-bauernhof-hofweg', 3300, 2660],
  ['paket3-16-aussichtshuegel', 3960, 2900],
  ['paket3-17-labor-waldlichtung', 4520, 3160],
  ['paket3-18-ortsrand-weiher', 3600, 2900],
  // Korrekturen ZH-R01 bis ZH-R11
  ['paket3-19-spielplatz', 1848, 1216],
  ['paket3-20-tankstelle-vorfeld', 3840, 1912],
  ['paket3-21-trainingsfeld', 750, 2640],
  ['paket3-22-brueckenstrasse-wendeflaeche', 440, 1760],
  ['paket3-23-laboreingang-bibliotheksgarten', 1992, 760],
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
