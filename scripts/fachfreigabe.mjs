// FA-1: Erzeugt die Prüfvorlagen für die fachliche Freigabe (HTML und PDF) in einen NEU anzulegenden Ordner:
// eine Vorlage je Welt (jede Aufgabenvariante einmal) und die Abnahmevorlage für Q01–Q18.
// Mit --neu entsteht nur die Vorlage der Begründungen und Ergänzungen (LA-2, LA-3).
// Mit --buch entsteht nur die Vorlage der Aufgaben aus dem Buchabgleich (BU).
// Aufruf: node scripts/fachfreigabe.mjs <neuer-ausgabeordner> [--neu | --buch]   (Chromium optional über GMA_CHROMIUM_PATH)
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2];
if (!out || existsSync(resolve(out)) || resolve(out).startsWith(join(root, 'src'))) {
  console.error('Aufruf: node scripts/fachfreigabe.mjs <neuer-ausgabeordner> [--neu | --buch] (darf noch nicht existieren, nicht in src/)');
  process.exit(2);
}
const outDir = resolve(out);
const server = await createServer({ root, logLevel: 'error', server: { middlewareMode: true }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const sheet = await server.ssrLoadModule('/src/testing/releaseSheet.ts');
  const { missionRecipes } = await server.ssrLoadModule('/src/missions/definitions.ts');
  const figuren = await Promise.all(['teachers', 'termstadt', 'welten34'].map((d) => server.ssrLoadModule(`/src/characters/${d}.ts`)));
  const alle = figuren.flatMap((m) => Object.entries(m).filter(([k]) => /(^|_)TEACHERS$|TEACHER_CHARACTERS$/.test(k)).flatMap(([, liste]) => liste));
  const lehrkraefte = new Map();
  for (const r of missionRecipes) {
    const name = alle.find((t) => t.id === r.providerId)?.displayName;
    if (!name) continue;
    for (const e of r.pool) lehrkraefte.set(e.generatorId, [...new Set([...(lehrkraefte.get(e.generatorId) ?? []), name])]);
  }
  mkdirSync(outDir, { recursive: true });
  cpSync(join(root, 'node_modules/katex/dist/katex.min.css'), join(outDir, 'katex/katex.min.css'));
  cpSync(join(root, 'node_modules/katex/dist/fonts'), join(outDir, 'katex/fonts'), { recursive: true });
  const opt = { katexCss: 'katex/katex.min.css', date: new Date().toISOString().slice(0, 10) };
  const teil = process.argv.includes('--neu') ? sheet.NEU : process.argv.includes('--buch') ? sheet.BUCH : null;
  const seiten = teil ? [] : [['abnahme-q01-q18', sheet.renderBefunde(opt)]];
  for (const w of teil ? [teil] : sheet.WELTEN) seiten.push([`freigabe-${w.id}`, sheet.renderBestand(w.titel, sheet.bestand(w.muster), lehrkraefte, opt)]);
  const exe = process.env.GMA_CHROMIUM_PATH;
  const browser = await chromium.launch(exe ? { executablePath: exe, args: ['--no-sandbox'] } : {});
  for (const [name, html] of seiten) {
    const datei = join(outDir, `${name}.html`);
    writeFileSync(datei, html, { flag: 'wx' });
    const page = await browser.newPage();
    await page.goto(`file://${datei}`);
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: join(outDir, `${name}.pdf`), format: 'A4', landscape: true, printBackground: true, margin: { top: '10mm', bottom: '12mm', left: '8mm', right: '8mm' }, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:8px;width:100%;text-align:center">Seite <span class="pageNumber"></span> von <span class="totalPages"></span></div>' });
    await page.close();
    console.log(`${name}.pdf`);
  }
  await browser.close();
} finally {
  await server.close();
}
