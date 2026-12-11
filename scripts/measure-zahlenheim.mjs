#!/usr/bin/env node
/**
 * Messskript für den Chunk-Renderer-Prototyp (ZH-05/ZH-07). Kein Bestandteil von CI oder Build.
 *
 * Voraussetzung: E2E-Build wird unter der angegebenen URL ausgeliefert (`npm run build:e2e && npx vite preview --outDir dist-e2e --port 4180`).
 * Aufruf: node scripts/measure-zahlenheim.mjs <url> [welt] [--canvas]
 *
 * Gemessen werden: berechneter Texturspeicher (Chunk-Statistik) und tatsächlich beobachteter Speicher
 * (Linux: Summe der RSS aller Chromium-Prozesse laut /proc – Annahme: kein weiterer Chromium läuft; JS-Heap laut performance.memory), jeweils vor und nach dem
 * Durchqueren der Karte, sowie Bake-Zeiten. Die Werte gelten nur für diese Umgebung (Software-Rendering im Container);
 * sie ersetzen keinen Test auf dem physischen iPad.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [, , url = 'http://localhost:4180', world = 'zahlenheim', flag] = process.argv;
const canvas = flag === '--canvas';

/** Summe der RSS aller Prozesse, deren Kommandozeile den Chromium-Ordner enthält (Browser, GPU-, Renderer-Prozesse). */
const chromiumRss = () => {
  let total = 0;
  for (const d of readdirSync('/proc').filter((n) => /^\d+$/.test(n))) {
    try {
      const cmd = readFileSync(`/proc/${d}/cmdline`, 'utf8');
      if (!cmd.includes('chromium') || !cmd.includes('chrome')) continue;
      const m = readFileSync(`/proc/${d}/status`, 'utf8').match(/VmRSS:\s+(\d+) kB/);
      if (m) total += Number(m[1]) * 1024;
    } catch { /* Prozess beendet */ }
  }
  return total;
};

const browser = await chromium.launch({
  executablePath: process.env.GMA_CHROMIUM_PATH,
  args: ['--no-sandbox', '--enable-precise-memory-info', ...(canvas ? ['--disable-webgl', '--disable-3d-apis'] : [])],
});
const page = await browser.newPage({ viewport: { width: 1180, height: 820 } });
await page.goto(`${url}/?welt=${world}`);
await page.waitForFunction(() => window.__gma?.isRunning() && window.__gma.snapshot().simSteps > 0);
const sample = async (label) => {
  await page.waitForTimeout(600);
  const s = await page.evaluate(() => {
    const snap = window.__gma.snapshot();
    return { renderer: snap.renderer, chunks: snap.chunks, textures: snap.textureKeys, heap: performance.memory?.usedJSHeapSize ?? null };
  });
  return { label, ...s, rssMB: Math.round(chromiumRss() / 1048576) };
};
const rows = [await sample('Start')];
const route = [[4800, 3600], [320, 3600], [4800, 300], [2560, 1920], [320, 320], [4800, 1920], [320, 1920], [2560, 3600], [2560, 300], [2720, 2040]];
for (const [x, y] of route) {
  await page.evaluate(([px, py]) => window.__gma.teleportPlayer(px, py), [x, y]);
  rows.push(await sample(`bei (${x}, ${y})`));
}
for (const r of rows) {
  const c = r.chunks;
  console.log(JSON.stringify({
    schritt: r.label, renderer: r.renderer, rssMB: r.rssMB, jsHeapMB: r.heap === null ? null : Math.round(r.heap / 1048576),
    texturen: r.textures,
    chunksResident: c?.resident, berechneterTexturspeicherMB: c ? Math.round((c.computedBytes / 1048576) * 10) / 10 : null,
    bakes: c?.totalBakes, spitzeResident: c?.peakResident, spitzeBedarf: c?.peakWanted, spitzeSichtbar: c?.peakVisible, spitzeVorVerdraengung: c?.peakBeforeEviction, spitzeLebendeTexturen: c?.peakLiveTextures, spitzeTexturspeicherMB: c ? Math.round(((c.peakLiveTextures * c.computedBytes) / Math.max(1, c.resident) / 1048576) * 10) / 10 : null, evictions: c?.totalEvictions, bakeLetzteMs: c ? Math.round(c.lastBakeMs * 10) / 10 : null, bakeMaxMs: c ? Math.round(c.maxBakeMs * 10) / 10 : null, bakeSummeMs: c ? Math.round(c.totalBakeMs) : null,
  }));
}
await browser.close();
