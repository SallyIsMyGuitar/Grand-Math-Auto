// Klickfehler aus dem Spieltest aller Welten (KW-5): Unsichtbare Teile einer Formel ragen über die Schaltfläche hinaus und dürfen
// der Antwort darüber oder darunter keinen Klick wegnehmen.
import { expect, test } from '@playwright/test';
import { openTask, openTestView, ov, taskQuery } from './helpers';
import { pickAll, pickDistinct } from './seeds';

test.use({ viewport: { width: 1180, height: 820 } });

test('jede Stelle einer Antwort wählt diese Antwort, auch bei Formeln mit Hochzahlen und Brüchen', async ({ page }) => {
  test.slow();
  const wahl = pickDistinct(pickAll((t) => /[\^_]|frac/.test(JSON.stringify([t.choices, t.eingabe])), 6, 'treffer'), (p) => `${p.generator} ${p.task.answerType}`, 2);
  expect(wahl.length).toBeGreaterThan(20);
  expect(new Set(wahl.map((p) => p.task.answerType)).size).toBeGreaterThan(1);
  await openTestView(page, taskQuery(wahl[0]!.generator, wahl[0]!.level, wahl[0]!.seed));
  await page.evaluate(() => document.fonts.ready);
  const befunde: string[] = [];
  for (const p of wahl) {
    await openTask(page, p.generator, p.level, p.seed);
    // Geprüft wird an jedem Formelteil: Liegt er über einer anderen Schaltfläche, muss dort trotzdem sie getroffen werden.
    const falsch = await ov(page, 'right').evaluate((rechts) => {
      const tasten = [...rechts.querySelectorAll('button')];
      const treffer: string[] = [];
      for (const b of tasten) for (const teil of b.querySelectorAll('*')) for (const r of teil.getClientRects()) for (const y of [r.top, r.top + r.height / 2, r.bottom]) {
        const x = r.left + r.width / 2;
        const ziel = tasten.find((t) => { const q = t.getBoundingClientRect(); return t !== b && x > q.left + 1 && x < q.right - 1 && y > q.top + 1 && y < q.bottom - 1; });
        if (ziel && document.elementFromPoint(x, y)?.closest('button') === b) treffer.push(`${b.textContent?.slice(0, 20)} über ${ziel.textContent?.slice(0, 20)}`);
      }
      return [...new Set(treffer)];
    });
    if (falsch.length) befunde.push(`${p.generator} ${p.level} ${p.seed}: ${falsch.join('; ')}`);
  }
  expect(befunde).toEqual([]);
});
