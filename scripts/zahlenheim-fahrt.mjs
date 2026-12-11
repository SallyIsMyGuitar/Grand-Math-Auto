#!/usr/bin/env node
/**
 * Erzeugt eine Aufnahme WÄHREND DER FAHRT in Zahlenheim (instrumentierter E2E-Build, iPad-Querformat-Emulation).
 * Die Spielfigur wird nur zum Fahrzeug gesetzt (Teleport zum Einsteigen); eingestiegen wird per Taste L, gefahren per
 * gehaltener Gastaste P mit der regulären Fahrphysik. Aufgezeichnet werden Modus, Position und Geschwindigkeit.
 * Review-Hilfe, kein Bestandteil von CI oder Build.
 * Voraussetzung: `npm run build:e2e && npx vite preview --outDir dist-e2e --port 4180`.
 * Aufruf: node scripts/zahlenheim-fahrt.mjs <Zielordner> [Fahrzeug-ID] [url]
 */
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { auswerten, endprobe, messeFahrt } from './lib/fahrt-statistik.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [, , out = 'screenshots', vehicleId, url = 'http://localhost:4180'] = process.argv;
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.GMA_CHROMIUM_PATH, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(`${url}/?welt=zahlenheim`);
await page.waitForFunction(() => window.__gma?.isRunning() && window.__gma.snapshot().simSteps > 0);
const snap = () => page.evaluate(() => window.__gma.snapshot());

const first = await snap();
const car = (vehicleId ? first.vehicles.find((v) => v.id === vehicleId) : first.vehicles[0]);
if (!car) throw new Error('Fahrzeug nicht gefunden');
// Ausgangslage: Fahrzeug im Stand (Geschwindigkeit 0) auf der freien Bahnhofstraße (Mittellinie y = 2064), Spielfigur daneben,
// damit „Einsteigen“ angeboten wird. Nur diese Aufstellung ist ein Teleport; Beschleunigung und Fahrt laufen über die
// reguläre Fahrphysik mit gehaltener Gastaste.
await page.evaluate(([id]) => window.__gma.teleportVehicle(id, 3400, 2064, 0, 0), [car.id]);
await page.evaluate(([x, y]) => window.__gma.teleportPlayer(x, y), [3400, 2034]);
await page.waitForTimeout(500);
await page.keyboard.press('KeyL');
await page.waitForFunction(() => window.__gma.snapshot().mode === 'driving');
const startPose = (await snap()).vehicles.find((v) => v.id === car.id);

const vehicleOf = async () => {
  const s = await snap();
  const v = s.vehicles.find((c) => c.id === car.id);
  return { simSteps: s.simSteps, mode: s.mode, x: v.x, y: v.y, heading: v.heading, speed: v.speed, renderer: s.renderer };
};
const startXY = { x: startPose.x, y: startPose.y };
await page.keyboard.down('KeyP');
const run = await messeFahrt({
  snap: vehicleOf,
  sleep: (ms) => page.waitForTimeout(ms),
  now: () => Date.now(),
  screenshot: () => page.screenshot({ path: `${out}/paket3-24-fahrt.png` }),
  startPose: startXY,
});
await page.keyboard.up('KeyP');
// Endprobe: auch wenn die Zeitschleife direkt nach der Aufnahme endet, gehen Nachprobe und Endposition in die Statistik ein (ZH-R12).
const end = await vehicleOf();
endprobe(run, end, () => Date.now());
const samples = run.proben;
const shot = run.aufnahme;
const stats = auswerten(startXY, samples);
const result = {
  fahrzeug: car.id,
  startPose: { x: Math.round(startPose.x), y: Math.round(startPose.y) },
  aufnahme: shot,
  ...stats,
  moduswaehrendAufnahme: shot ? 'driving' : null,
  renderer: end.renderer,
  hinweis: 'Container, Software-Rendering; Geschwindigkeit in Weltpixeln pro Sekunde laut Spielzustand; keine iPad-Werte. Statistik aus allen Proben (Vorprobe, Nachprobe, Endprobe) ohne Doppelzählung; zurueckgelegtPx = Weg entlang der Proben, luftlinieStartEndePx = Luftlinie Start–Endposition.',
  proben: samples,
  seitenfehler: errors,
};
writeFileSync(`${out}/paket3-24-fahrt.json`, JSON.stringify(result, null, 1));
console.log(JSON.stringify({ ...result, proben: `${samples.length} Proben` }));
await browser.close();
if (!shot) { console.error('Keine Aufnahme bei Geschwindigkeit ≥ 150 entstanden'); process.exit(1); }
