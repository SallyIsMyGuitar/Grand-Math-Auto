// MA-5: Erzeugt die fachliche Prüfvorlage je Rezept (druckbares HTML, optional PDF) in einen NEU anzulegenden Ordner.
// Aufruf: node scripts/pruefvorlage.mjs <neuer-ausgabeordner> [rezept-id …] [--pdf]
// Ohne Rezept-ID: alle Rezepte des produktiven Katalogs. Bestehende Ordner werden nicht überschrieben.
// --pdf druckt zusätzlich mit Playwright (Chromium; Pfad optional über GMA_CHROMIUM_PATH).
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const pdf = args.includes('--pdf');
const [out, ...ids] = args.filter((a) => a !== '--pdf');
if (!out) {
  console.error('Aufruf: node scripts/pruefvorlage.mjs <neuer-ausgabeordner> [rezept-id …] [--pdf]');
  process.exit(2);
}
const outDir = resolve(out);
if (existsSync(outDir)) {
  console.error(`Ausgabeordner existiert bereits: ${outDir} (bitte einen neuen Ordner angeben)`);
  process.exit(2);
}
if (outDir.startsWith(join(root, 'src'))) {
  console.error('Ausgabe nicht innerhalb von src/');
  process.exit(2);
}

const server = await createServer({ root, logLevel: 'error', server: { middlewareMode: true }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const sheet = await server.ssrLoadModule('/src/testing/reviewSheet.ts');
  const defs = await server.ssrLoadModule('/src/missions/definitions.ts');
  const recipes = ids.length ? ids.map((id) => defs.getMissionRecipe(id)) : defs.missionRecipes;
  mkdirSync(outDir, { recursive: true });
  cpSync(join(root, 'node_modules/katex/dist/katex.min.css'), join(outDir, 'katex/katex.min.css'));
  cpSync(join(root, 'node_modules/katex/dist/fonts'), join(outDir, 'katex/fonts'), { recursive: true });
  const date = new Date().toISOString().slice(0, 10);
  const files = [];
  for (const recipe of recipes) {
    const items = sheet.selectReviewTasks(recipe);
    const html = sheet.renderReviewSheet(recipe, items, { katexCss: 'katex/katex.min.css', date });
    const file = join(outDir, `pruefvorlage-${recipe.id}.html`);
    writeFileSync(file, html, { flag: 'wx' });
    files.push(file);
    console.log(`${recipe.id}: ${items.length} Aufgaben → ${file}`);
  }
  if (pdf) {
    const { chromium } = await import('playwright');
    const exe = process.env.GMA_CHROMIUM_PATH;
    const browser = await chromium.launch(exe ? { executablePath: exe, args: ['--no-sandbox'] } : {});
    for (const file of files) {
      const page = await browser.newPage();
      await page.goto(`file://${file}`);
      await page.evaluate(() => document.fonts.ready);
      const target = file.replace(/\.html$/, '.pdf');
      await page.pdf({ path: target, format: 'A4', landscape: true, printBackground: true, margin: { top: '10mm', bottom: '10mm', left: '8mm', right: '8mm' } });
      console.log(`PDF → ${target}`);
    }
    await browser.close();
  }
} finally {
  await server.close();
}
