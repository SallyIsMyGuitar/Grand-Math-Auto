#!/usr/bin/env node
/**
 * Rastert einen mit `planSvg` erzeugten Gesamtplan (SVG) zu PNG. Review-Hilfe, kein Bestandteil von CI, Build oder Spiel.
 * Aufruf: node scripts/plan-png.mjs <svg> <png>
 * Beispiel: GMA_PLAN_DIR=/tmp/plan npx vitest run tests/unit/world/zahlenheim-plan.test.ts &&
 *           node scripts/plan-png.mjs /tmp/plan/zahlenheim-plan.svg docs/zahlenheim/paket3-gesamtplan.png
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [, , input, output] = process.argv;
if (!input || !output) {
  console.error('Aufruf: node scripts/plan-png.mjs <svg> <png>');
  process.exit(1);
}
const svg = readFileSync(input, 'utf8');
const width = Number(svg.match(/width="(\d+)"/)?.[1] ?? 1600);
const height = Number(svg.match(/height="(\d+)"/)?.[1] ?? 1200);

const browser = await chromium.launch({ executablePath: process.env.GMA_CHROMIUM_PATH, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
await page.setContent(`<!doctype html><html><body style="margin:0;background:#000">${svg}</body></html>`);
await page.screenshot({ path: output, clip: { x: 0, y: 0, width, height } });
await browser.close();
console.log(`${output} (${width}×${height})`);
