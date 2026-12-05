// Visuelle Stichprobenprüfung der Geometrie-Abbildungen (P2.2.3) mit Chromium (Playwright).
// Nicht Teil von CI oder Build. Aufruf:
//   node scripts/geometry-visual-check.mjs [Ausgabeordner]
// Öffnet docs/abnahme/P2.2.3-geometrie-vorschau.html in drei Fensterbreiten (iPad quer, iPad hoch,
// schmales Fenster), prüft für jede Abbildung, dass
//   - alle Beschriftungen (text-Elemente) vollständig im sichtbaren Bild liegen,
//   - sich keine zwei Beschriftungen überlappen,
//   - die Beschriftungen mindestens 11 CSS-Pixel hoch dargestellt werden (Lesbarkeit),
//   - keine Skripte im Dokument sind,
// und speichert Screenshots der Abbildungen (deviceScaleFactor 2) im Ausgabeordner.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const datei = resolve('docs/abnahme/P2.2.3-geometrie-vorschau.html');
const ausgabe = resolve(process.argv[2] ?? 'visual-check');
mkdirSync(ausgabe, { recursive: true });

const breiten = [
  { name: 'ipad-quer', width: 1180, height: 820 },
  { name: 'ipad-hoch', width: 820, height: 1180 },
  { name: 'schmal', width: 390, height: 844 },
];

// GMA_CHROMIUM: optionaler Pfad zu einem vorhandenen Chromium (wenn die Playwright-Version einen anderen Build erwartet).
const browser = await chromium.launch({ executablePath: process.env.GMA_CHROMIUM || undefined });
let probleme = 0;
for (const b of breiten) {
  const page = await browser.newPage({ viewport: { width: b.width, height: b.height }, deviceScaleFactor: 2 });
  await page.goto(pathToFileURL(datei).href);
  const bericht = await page.evaluate(() => {
    const out = [];
    const skripte = document.querySelectorAll('script').length;
    document.querySelectorAll('section.aufgabe').forEach((sec, i) => {
      const svg = sec.querySelector('svg');
      if (!svg) return;
      const r = svg.getBoundingClientRect();
      const texte = [...svg.querySelectorAll('text')].map((t) => ({ t: t.textContent, r: t.getBoundingClientRect() }));
      const f = [];
      for (const x of texte) {
        if (x.r.left < r.left - 0.5 || x.r.right > r.right + 0.5 || x.r.top < r.top - 0.5 || x.r.bottom > r.bottom + 0.5) f.push(`„${x.t}“ ragt aus dem Bild`);
        if (x.r.height < 11) f.push(`„${x.t}“ zu klein (${x.r.height.toFixed(1)} px)`);
      }
      for (let a = 0; a < texte.length; a++) {
        for (let c = a + 1; c < texte.length; c++) {
          const p = texte[a].r;
          const q = texte[c].r;
          const w = Math.min(p.right, q.right) - Math.max(p.left, q.left);
          const h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
          if (w > 1 && h > 1) f.push(`„${texte[a].t}“ überlappt „${texte[c].t}“`);
        }
      }
      out.push({ i, hoehe: Math.round(r.height), breite: Math.round(r.width), f });
    });
    return { skripte, out };
  });
  if (bericht.skripte !== 0) {
    probleme += 1;
    console.log(`${b.name}: Skripte im Dokument: ${bericht.skripte}`);
  }
  for (const e of bericht.out) {
    if (e.f.length > 0) {
      probleme += e.f.length;
      console.log(`${b.name} Abbildung ${e.i}: ${e.f.join('; ')}`);
    }
  }
  const n = bericht.out.length;
  for (let i = 0; i < n; i++) {
    await page.locator(`#b${i} .abb`).screenshot({ path: `${ausgabe}/${b.name}-${String(i).padStart(2, '0')}.png` });
  }
  console.log(`${b.name}: ${n} Abbildungen geprüft, Screenshots in ${ausgabe}`);
  await page.close();
}
await browser.close();
if (probleme > 0) {
  console.log(`${probleme} Auffälligkeiten`);
  process.exit(1);
}
console.log('Keine Auffälligkeiten.');
