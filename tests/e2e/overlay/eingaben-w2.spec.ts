// W2-4/W2-5: Eingaben für Hochzahl, Koordinaten und Intervall über die Bildschirmtastatur; Abbildungen der Jahrgangsstufe 7.
import { expect, test } from '@playwright/test';
import { typedRaw } from '../../unit/overlayTyping';
import { eingeben } from './eingeben';
import { expectOverlayOpen, openTask, openTestView, ov, taskQuery } from './helpers';
import { pickAll, pickDistinct } from './seeds';

const aufgaben = pickAll((t) => t.grade === 7, 12, 'w2');

test('Hochzahl, Vektor, Punkt und Intervall: richtige Antwort nur mit der Bildschirmtastatur', async ({ page }) => {
  test.slow();
  const wahl = pickDistinct(
    aufgaben.filter((p) => ['pair', 'interval'].includes(p.task.answerType) || 'hochzahlBasis' in p.task.params),
    (p) => `${p.task.answerType} ${p.task.expectedPair?.form ?? ''} ${p.task.variant}`,
  );
  const { problems } = await openTestView(page, taskQuery(wahl[0]!.generator, wahl[0]!.level, wahl[0]!.seed));
  for (const p of wahl) {
    const ort = `${p.generator} L${p.level} ${p.seed}`;
    await openTask(page, p.generator, p.level, p.seed);
    await expectOverlayOpen(page);
    await eingeben(page, p.task, typedRaw(p.task));
    await ov(page, 'check').click();
    await expect(ov(page, 'feedback'), ort).toHaveAttribute('data-state', 'correct');
  }
  expect(problems).toEqual([]);
});

test('Jahrgangsstufe 7: jede Variante ohne Überlauf und ohne Fehlermeldung', async ({ page }) => {
  test.slow();
  const wahl = pickDistinct(aufgaben, (p) => `${p.generator} ${p.level} ${p.task.variant}`);
  const { problems } = await openTestView(page, taskQuery(wahl[0]!.generator, wahl[0]!.level, wahl[0]!.seed));
  for (const p of wahl) {
    const ort = `${p.generator} L${p.level} ${p.seed} ${p.task.variant}`;
    await openTask(page, p.generator, p.level, p.seed);
    await expectOverlayOpen(page);
    const breit = await ov(page, 'root').evaluate((root) =>
      [...root.querySelectorAll<HTMLElement>('[data-ov="figure"], [data-ov="prompt"], [data-ov="formula"], [data-choice-id]')].filter((n) => n.scrollWidth > n.clientWidth + 1).map((n) => n.dataset['ov'] ?? 'choice'),
    );
    expect(breit, ort).toEqual([]);
    await expect(page.locator('[data-ov="root"] .katex-error'), ort).toHaveCount(0);
  }
  expect(problems).toEqual([]);
});
