#!/usr/bin/env node
/**
 * GRAFIK-05 – Erprobungen und Screenshots des Vertikalschnitts im Container (Playwright, vorinstalliertes Chromium).
 * Ablauf je Profil (seit GRAFIK-06.1): Seite laden, Startbildschirm abwarten (`startbildschirmMs`), Welt 1 wählen (Tippen bzw.
 * Klicken) und bis zur vollständigen Spielbereitschaft warten (`ladezeitMs` ab der Wahl).
 * Voraussetzung: E2E-Build (`npm run build:e2e`) läuft unter der übergebenen URL, z. B.
 *   npx vite preview --outDir dist-e2e --port 4175 --strictPort &
 *   node scripts/grafik-05/messen.mjs http://localhost:4175/ docs/zahlenheim/grafik-05
 * Optional GMA_CHROMIUM_PATH (wie playwright.config.ts) für ein vorinstalliertes Chromium.
 * Alle Werte sind Container-Messwerte (Software-Rendering, headless) und KEINE Gerätemessungen. FPS, Ladezeit und
 * Speicher auf dem Schüler-iPad werden ausschließlich bei der physischen Abnahme erhoben (Prüfliste).
 */
import { chromium, webkit } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const URL = process.argv[2] ?? 'http://localhost:4175/';
const AUS = process.argv[3] ?? 'docs/zahlenheim/grafik-05';
mkdirSync(AUS, { recursive: true });

const PROFILE = [
  { name: 'chromium-webgl-ipad-quer', browser: chromium, args: [], viewport: { width: 1180, height: 820 }, dpr: 2, touch: true },
  { name: 'chromium-canvas-ipad-quer', browser: chromium, args: ['--disable-webgl', '--disable-3d-apis'], viewport: { width: 1180, height: 820 }, dpr: 2, touch: true },
  { name: 'chromium-webgl-desktop', browser: chromium, args: [], viewport: { width: 1280, height: 720 }, dpr: 1, touch: false },
  { name: 'webkit-ipad-quer', browser: webkit, args: [], viewport: { width: 1180, height: 820 }, dpr: 2, touch: true },
  // GRAFIK-05.2: WebKit mit DPR 1 und dem Viewport, in dem GRAFIK-05.1 die Verschiebung zeigte
  { name: 'webkit-1080x810-dpr1', browser: webkit, args: [], viewport: { width: 1080, height: 810 }, dpr: 1, touch: true },
];

const gma = (page, code, arg) => page.evaluate(code, arg);
const warteBild = (page, n = 3) => page.evaluate((k) => new Promise((r) => { let i = 0; const f = () => (++i >= k ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);

/** Misst Bildzeiten über `ms` Millisekunden (requestAnimationFrame). */
const bildzeiten = (page, ms) => page.evaluate((dauer) => new Promise((r) => {
  const t = []; let last = performance.now(); const ende = last + dauer;
  const f = (now) => { t.push(now - last); last = now; if (now < ende) requestAnimationFrame(f); else r(t); };
  requestAnimationFrame(f);
}), ms);

const statistik = (t) => {
  const s = [...t].sort((a, b) => a - b);
  const mittel = t.reduce((a, b) => a + b, 0) / t.length;
  return { bilder: t.length, fps: Math.round((1000 / mittel) * 10) / 10, p95ms: Math.round(s[Math.floor(s.length * 0.95)] * 10) / 10, maxms: Math.round(s[s.length - 1] * 10) / 10 };
};

const ergebnisse = [];
for (const p of PROFILE) {
  let browser;
  try {
    const exe = p.browser === chromium && process.env.GMA_CHROMIUM_PATH ? { executablePath: process.env.GMA_CHROMIUM_PATH } : {};
    browser = await p.browser.launch({ args: p.args, ...exe });
  } catch (e) {
    ergebnisse.push({ profil: p.name, fehler: `Browser nicht verfügbar: ${String(e.message).split('\n')[0]}` });
    continue;
  }
  const ctx = await browser.newContext({ viewport: p.viewport, deviceScaleFactor: p.dpr, hasTouch: p.touch });
  const page = await ctx.newPage();
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  page.on('console', (m) => m.type() === 'error' && fehler.push(m.text()));
  const t0 = Date.now();
  await page.goto(URL);
  // GRAFIK-06.1: Seit GRAFIK-06 beginnt jeder Start mit der Weltenauswahl; die Spielinstanz (und `__gma`) entsteht erst mit
  // der Wahl von Welt 1. Das Skript wählt Welt 1 und wartet auf die vollständige Spielbereitschaft: Simulation läuft,
  // Auswahl verborgen, Pixel-Art-Atlas und Weltschicht geladen, Weltname im HUD.
  const karte = page.getByTestId('welt-1');
  await karte.waitFor({ state: 'visible', timeout: 30_000 });
  const startbildschirmMs = Date.now() - t0;
  const t1 = Date.now();
  if (p.touch) await karte.tap(); else await karte.click();
  await page.getByTestId('weltenauswahl').waitFor({ state: 'hidden', timeout: 30_000 });
  await page.waitForFunction(() => {
    const g = window.__gma;
    if (!g?.isRunning() || g.snapshot().simSteps <= 0 || g.snapshot().paused) return false;
    const px = g.pixelArt();
    return px.active && px.atlas && px.welt && /Zahlenheim/.test(document.querySelector('[data-testid="world-label"]')?.textContent ?? '');
  }, null, { timeout: 30_000 });
  const ladezeitMs = Date.now() - t1;
  const nav = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return n ? { domContentLoaded: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) } : null; });
  const px = await gma(page, () => window.__gma.pixelArt());
  const s0 = await gma(page, () => window.__gma.snapshot());
  await warteBild(page, 10);
  await page.screenshot({ path: join(AUS, `${p.name}_start_e1.png`) });

  // Ruhe und Laufen (Tastatur D/S), je 4 s
  const ruhe = statistik(await bildzeiten(page, 4000));
  await page.keyboard.down('KeyA');
  const lauf = statistik(await bildzeiten(page, 4000));
  await page.keyboard.up('KeyA');
  const s1 = await gma(page, () => window.__gma.snapshot());

  // T-L4/8: diagonal laufen mit 4 und 8 Richtungen (Screenshots)
  for (const r of [4, 8]) {
    await gma(page, (x) => window.__gma.setErprobung({ richtungen: x }), r);
    await gma(page, () => window.__gma.teleportPlayer(2700, 2000));
    await page.keyboard.down('KeyW'); await page.keyboard.down('KeyD');
    await warteBild(page, 20);
    await page.screenshot({ path: join(AUS, `${p.name}_t-l${r}_diagonal.png`), clip: { x: p.viewport.width / 2 - 160, y: p.viewport.height / 2 - 110, width: 320, height: 220 } });
    await page.keyboard.up('KeyW'); await page.keyboard.up('KeyD');
  }
  await gma(page, () => window.__gma.setErprobung({ richtungen: 4 }));

  // E2: ganzzahliger Zoom
  await gma(page, () => window.__gma.teleportPlayer(2720, 2040));
  await gma(page, () => window.__gma.setErprobung({ zoom: 'E2' }));
  await warteBild(page, 30);
  const e2 = await gma(page, () => window.__gma.pixelArt());
  const rasterE2 = await gma(page, () => window.__gma.pufferRaster({ x: 0, y: 0, w: 1e5, h: 1e5 }));
  await page.screenshot({ path: join(AUS, `${p.name}_start_e2.png`) });
  await gma(page, () => window.__gma.setErprobung({ zoom: 'E1' }));
  await warteBild(page, 30);
  const rasterE1 = await gma(page, () => window.__gma.pufferRaster({ x: 0, y: 0, w: 1e5, h: 1e5 }));
  /**
   * Tatsächliche Rasterung im gesamten Zeichenpuffer (GRAFIK-05.2): gemeinsame Rasterphase beider Achsen aus der
   * Kameramatrix, Zahl der Farbgrenzen und der Grenzen außerhalb dieser Phase (nur bei ganzzahligem Zoom definiert).
   */
  const raster = (r) => ({ zoom: r.zoomWert, phase: r.phasen?.phase ?? null, grenzen: r.phasen?.grenzen ?? null, abweichungen: r.phasen?.abweichungen ?? null, kleinsteLaeufe: r.laengen.slice(0, 6) });

  // T-V32: Fahrzeug in mehreren Richtungen neben die Spielfigur stellen
  const fz = s0.vehicles[0];
  if (fz) {
    for (const k of [0, 3, 8, 13]) {
      await gma(page, (a) => window.__gma.teleportVehicle(a.id, 2660, 1990, (a.k * Math.PI) / 16), { id: fz.id, k });
      await warteBild(page, 4);
      await page.screenshot({ path: join(AUS, `${p.name}_t-v32_r${String(k).padStart(2, '0')}.png`), clip: { x: p.viewport.width / 2 - 260, y: p.viewport.height / 2 - 160, width: 320, height: 220 } });
    }
  }

  // Charakterdialog mit Porträt (Herr Winkel)
  const w = s0.providers.find((q) => q.id === 'herr-winkel');
  let dialogMitPortraet = null;
  if (w) {
    await gma(page, (a) => window.__gma.teleportPlayer(a.x, a.y + 20), w);
    await page.waitForFunction(() => document.querySelector('[data-testid="action1"]')?.textContent?.includes('Sprechen'), null, { timeout: 15_000 });
    await warteBild(page, 5);
    await page.screenshot({ path: join(AUS, `${p.name}_herr-winkel_welt.png`) });
    await page.keyboard.down('KeyL'); await warteBild(page, 3); await page.keyboard.up('KeyL');
    await page.waitForSelector('[data-testid="dialog"]:not([hidden])');
    dialogMitPortraet = await page.evaluate(() => { const i = document.querySelector('[data-testid="dialog-portrait"]'); return !!i && !i.hidden && i.complete && i.naturalWidth === 128; });
    await page.screenshot({ path: join(AUS, `${p.name}_dialog_portraet.png`) });
  }
  const s2 = await gma(page, () => window.__gma.snapshot());
  const heap = await page.evaluate(() => (performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null));
  ergebnisse.push({
    profil: p.name, renderer: s0.renderer, zoomE1: s0.zoom, zoomE2: e2.zoomWert,
    zeichenpuffer: { puffer: e2.puffer, css: e2.css, dpr: e2.dpr, geraetepixelJeWeltpixelE2: e2.geraetepixelJeWeltpixel },
    rasterE1: raster(rasterE1), rasterE2: raster(rasterE2), pixelArt: px.active, startbildschirmMs, ladezeitMs, navigation: nav,
    ruhe, lauf, spielerBewegtPx: Math.round(Math.hypot(s1.player.x - s0.player.x, s1.player.y - s0.player.y)),
    chunks: s2.chunks ? { resident: s2.chunks.resident, berechneterTexturspeicherMiB: Math.round((s2.chunks.computedBytes / 1048576) * 10) / 10, maxBakeMs: Math.round(s2.chunks.maxBakeMs * 10) / 10 } : null,
    texturen: s2.textureKeys, jsHeapMiB: heap, dialogMitPortraet, fehler,
  });
  await browser.close();
}
writeFileSync(join(AUS, 'messwerte-container.json'), `${JSON.stringify({ hinweis: 'Container-Messwerte (headless, Software-Rendering), keine Gerätemessung', url: URL, ergebnisse }, null, 2)}\n`);
console.log(JSON.stringify(ergebnisse, null, 2));
