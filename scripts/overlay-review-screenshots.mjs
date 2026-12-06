// Erzeugt gezielte Nachweisbilder der Reviewfälle K01, K02, K03 und K05 (P2.3.2.1) aus dem E2E-Build.
// Voraussetzung: `npm run build:e2e` und `npx vite preview --mode e2e --port 4174 --strictPort` laufen.
// Aufruf: node scripts/overlay-review-screenshots.mjs <Zielordner>   (die Bilder werden nicht eingecheckt)
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const out = process.argv[2];
if (!out) throw new Error('Zielordner angeben');
mkdirSync(out, { recursive: true });
const base = process.env.GMA_BASE_URL ?? 'http://localhost:4174';
const browser = await chromium.launch({ executablePath: process.env.GMA_CHROMIUM_PATH || undefined, args: process.env.GMA_CHROMIUM_PATH ? ['--no-sandbox'] : [] });

async function shot(name, query, size, steps = async () => {}) {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(`${base}/overlay-test.html?mode=task&${query}`);
  await page.locator('[data-ov="root"]').waitFor();
  await steps(page);
  await page.screenshot({ path: `${out}/${name}.png` });
  await ctx.close();
}
const help3 = async (p) => { for (let i = 0; i < 3; i++) await p.locator('[data-ov="help-button"]').click(); };
const tap = async (p, t) => { for (const c of t) await p.locator(`[data-ov="keypad"] [data-key="${c}"]`).tap(); };
const ipad = { width: 1180, height: 820 };

await shot('K01-ALG-02-L1-review-2', 'generator=M06-ALG-02&level=1&seed=review-2', ipad);
await shot('K01-ALG-02-L3-review-8', 'generator=M06-ALG-02&level=3&seed=review-8', ipad);
await shot('K01-PROP-01-L3-review-0', 'generator=M06-PROP-01&level=3&seed=review-0', ipad);
await shot('K01-PROP-01-L1-review-1-regel-zuordnen', 'generator=M06-PROP-01&level=1&seed=review-1', ipad);
await shot('K02-ALG-03-L2-review-0-musterloesung', 'generator=M06-ALG-03&level=2&seed=review-0', ipad, async (p) => { await help3(p); await p.locator('[data-ov="solution"]').scrollIntoViewIfNeeded(); });
await shot('K02-PROP-01-L1-review-1-musterloesung', 'generator=M06-PROP-01&level=1&seed=review-1', ipad, async (p) => { await help3(p); });
await shot('K03-ALG-03-L3-review-0-sachgleichung', 'generator=M06-ALG-03&level=3&seed=review-0', ipad, async (p) => { await tap(p, '3'); });
await shot('K05-GEO-05-L3-review-0-1024x690', 'generator=M06-GEO-05&level=3&seed=review-0', { width: 1024, height: 690 }, async (p) => { await tap(p, '3'); await p.locator('[data-ov="check"]').tap(); });
await shot('K05-GEO-05-L3-review-0-1024x768', 'generator=M06-GEO-05&level=3&seed=review-0', { width: 1024, height: 768 }, async (p) => { await tap(p, '3'); await p.locator('[data-ov="check"]').tap(); });
await browser.close();
console.log(`Bilder in ${out}`);
