// GK-1 bis GK-6: Eingaben des Grundwissenskatalogs nur mit sichtbaren Bedienelementen; Abbildungen ohne Überlauf.
import { expect, test, type Page } from '@playwright/test';
import { gitterLage } from '../../../src/geometry/svgZusatz';
import type { MathTask } from '../../../src/math/types';
import { typedRaw } from '../../unit/overlayTyping';
import { expectOverlayOpen, openTask, openTestView, ov, progress, taskQuery } from './helpers';
import { pickAll, pickDistinct } from './seeds';

const aufgaben = pickAll((t) => t.generatorId.includes('-GW-'), 12, 'gk');
const taste = (page: Page, key: string) => page.locator(`[data-ov="keypad"] [data-key="${key}"]`).click();
const zahl = async (page: Page, wert: string): Promise<void> => {
  for (const ch of wert) await taste(page, ch);
};

/** Klickt einen Gitterpunkt an, leicht daneben: Der Tipp rastet ein. */
async function tippePunkt(page: Page, task: MathTask, x: number, y: number): Promise<void> {
  const fig = task.figure;
  if (fig?.kind !== 'geo-skizze' || fig.koordinaten === null) throw new Error('kein Koordinatensystem');
  const lage = gitterLage(fig.koordinaten);
  const svg = page.locator('[data-ov="grid"] svg');
  await svg.scrollIntoViewIfNeeded();
  const box = (await svg.boundingBox())!;
  const vb = await svg.evaluate((s) => { const b = (s as unknown as SVGSVGElement).viewBox.baseVal; return [b.x, b.y, b.width, b.height] as const; });
  const versatz = lage.u * 0.25;
  await page.mouse.click(box.x + ((lage.x(x) + versatz - vb[0]) / vb[2]) * box.width, box.y + ((lage.y(y) - versatz - vb[1]) / vb[3]) * box.height);
}

/** Gibt die Antwort `raw` (Validatorformat) nur über sichtbare Bedienelemente ein. */
async function eingeben(page: Page, task: MathTask, raw: string): Promise<void> {
  switch (task.answerType) {
    case 'mixed': {
      const [g, n, d] = raw.replace('-', '').split('|');
      if (raw.startsWith('-')) await taste(page, '-');
      for (const [i, w] of [g!, n!, d!].entries()) {
        await ov(page, ['field-whole', 'field-num', 'field-den'][i]!).click();
        await zahl(page, w);
      }
      return;
    }
    case 'solution_set':
      return raw === '{}' ? taste(page, 'empty_set') : zahl(page, raw);
    case 'fields':
      for (const [i, w] of raw.split(';').entries()) {
        await ov(page, `cell-${i}`).click();
        await zahl(page, w);
      }
      return;
    case 'order':
      for (const id of raw.split(',')) await page.locator(`[data-step-id="${id}"]`).click();
      return;
    case 'grid':
      for (const p of raw.split(';')) await tippePunkt(page, task, ...(p.split('|').map(Number) as [number, number]));
      return;
    default:
      throw new Error(task.answerType);
  }
}

test('neue Eingabeformen: richtige Antwort nur mit sichtbaren Bedienelementen', async ({ page }) => {
  test.slow();
  const wahl = pickDistinct(
    aufgaben.filter((p) => ['mixed', 'solution_set', 'fields', 'order', 'grid'].includes(p.task.answerType)),
    (p) => `${p.generator} ${p.task.variant} ${p.task.eingabe?.art === 'loesungsmenge' && p.task.eingabe.wert === null ? 'leer' : ''}`,
  );
  expect(new Set(wahl.map((p) => p.task.answerType)).size).toBe(5);
  const { problems } = await openTestView(page, taskQuery(wahl[0]!.generator, wahl[0]!.level, wahl[0]!.seed));
  for (const p of wahl) {
    const ort = `${p.generator} L${p.level} ${p.seed} ${p.task.variant}`;
    await openTask(page, p.generator, p.level, p.seed);
    await expectOverlayOpen(page);
    await expect(ov(page, 'check'), ort).toBeDisabled();
    await eingeben(page, p.task, typedRaw(p.task));
    await ov(page, 'check').click();
    await expect(ov(page, 'feedback'), ort).toHaveAttribute('data-state', 'correct');
  }
  expect(problems).toEqual([]);
});

test('gemischte Zahl: wertgleicher unechter Bruch führt zum Formhinweis und zählt nicht als Fehler', async ({ page }) => {
  const p = aufgaben.find((a) => a.task.answerType === 'mixed' && a.task.expected.n > 0)!;
  await openTestView(page, taskQuery(p.generator, p.level, p.seed));
  await taste(page, 'fraction');
  await expect(ov(page, 'field-whole')).toBeHidden();
  await zahl(page, String(p.task.expected.n));
  await ov(page, 'field-den').click();
  await zahl(page, String(p.task.expected.d));
  await ov(page, 'check').click();
  await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'needs_form');
  expect(await progress(page)).toMatchObject({ incorrectAttempts: 0, needsFormAttempts: 1 });
});

test('Antippgitter lässt sich mit der Tastatur bedienen', async ({ page }) => {
  const p = aufgaben.find((a) => a.task.eingabe?.art === 'gitter' && a.task.eingabe.punkte.length === 1)!;
  const { x, y } = p.task.eingabe!.art === 'gitter' ? p.task.eingabe!.punkte[0]! : { x: 0, y: 0 };
  await openTestView(page, taskQuery(p.generator, p.level, p.seed));
  await ov(page, 'grid').focus();
  for (let i = 0; i < Math.abs(x); i++) await page.keyboard.press(x > 0 ? 'ArrowRight' : 'ArrowLeft');
  for (let i = 0; i < Math.abs(y); i++) await page.keyboard.press(y > 0 ? 'ArrowUp' : 'ArrowDown');
  await page.keyboard.press(' ');
  await ov(page, 'check').click();
  await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'correct');
});

test('Grundwissenskatalog: jede Variante ohne Überlauf und ohne Fehlermeldung', async ({ page }) => {
  test.slow();
  const wahl = pickDistinct(aufgaben, (p) => `${p.generator} ${p.level} ${p.task.variant}`);
  const { problems } = await openTestView(page, taskQuery(wahl[0]!.generator, wahl[0]!.level, wahl[0]!.seed));
  const befunde: string[] = [];
  for (const p of wahl) {
    await openTask(page, p.generator, p.level, p.seed);
    await expectOverlayOpen(page);
    const breit = await ov(page, 'root').evaluate((root) => [
      ...[...root.querySelectorAll<HTMLElement>('[data-ov="figure"], [data-ov="prompt"], [data-ov="formula"], [data-ov="template"], [data-ov="grid"], [data-choice-id], [data-step-id]')]
        .filter((n) => n.scrollWidth > n.clientWidth + 1)
        .map((n) => n.dataset['ov'] ?? 'Auswahl'),
      ...(root.querySelector('.katex-error') ? ['katex-error'] : []),
    ]);
    if (breit.length > 0) befunde.push(`${p.generator} L${p.level} ${p.seed} ${p.task.variant}: ${breit.join(', ')}`);
  }
  expect(befunde).toEqual([]);
  expect(problems).toEqual([]);
});
