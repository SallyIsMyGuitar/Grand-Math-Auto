// W2-4/W2-5: Eingaben für Hochzahl, Koordinaten und Intervall über die Bildschirmtastatur; Abbildungen der Jahrgangsstufe 7.
import { expect, test, type Page } from '@playwright/test';
import { typedRaw } from '../../unit/overlayTyping';
import { expectOverlayOpen, openTask, openTestView, ov, taskQuery } from './helpers';
import { pickAll, pickDistinct } from './seeds';

const aufgaben = pickAll((t) => t.grade === 7, 12, 'w2');
const taste = (page: Page, key: string) => page.locator(`[data-ov="keypad"] [data-key="${key}"]`).click();

/** Tippt die richtige Antwort nur mit sichtbaren Tasten. */
async function tippe(page: Page, raw: string): Promise<void> {
  const m = /^([[\]])(-?[\d,]+|-∞);(-?[\d,]+|∞)([[\]])$/.exec(raw);
  const feld = async (wert: string): Promise<void> => {
    if (wert.endsWith('∞')) await taste(page, 'infinity');
    else for (const ch of wert) await taste(page, ch);
  };
  if (m) {
    await taste(page, m[1]!);
    await feld(m[2]!);
    await ov(page, 'field-den').click();
    await feld(m[3]!);
    await taste(page, m[4]!);
    return;
  }
  const [a, b] = raw.split('|');
  await feld(a!);
  if (b !== undefined) {
    await ov(page, 'field-den').click();
    await feld(b);
  }
}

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
    await tippe(page, typedRaw(p.task));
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
