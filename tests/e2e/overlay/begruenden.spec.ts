// AF19c und LA-1: Begründungen mit Lücken und Ergänzungen 7 bis 9 nur mit sichtbaren Bedienelementen; keine Überläufe.
import { expect, test } from '@playwright/test';
import { typedRaw } from '../../unit/overlayTyping';
import { eingeben } from './eingeben';
import { expectOverlayOpen, openTask, openTestView, ov, progress, taskQuery } from './helpers';
import { pickAll, pickDistinct } from './seeds';

const wahl = pickDistinct(pickAll((t) => /-(BEG|ERG)-/.test(t.generatorId), 20, 'beg'), (p) => `${p.generator} ${p.level} ${p.task.variant}`);
const luecken = wahl.find((p) => p.generator === 'M06-BEG-01' && p.level === 1)!;

test('jede Variante: ohne Überlauf, richtige Antwort nur mit sichtbaren Bedienelementen', async ({ page }) => {
  test.slow();
  const { problems } = await openTestView(page, taskQuery(luecken.generator, luecken.level, luecken.seed));
  const befunde: string[] = [];
  for (const p of wahl) {
    const ort = `${p.generator} L${p.level} ${p.seed} ${p.task.variant}`;
    await openTask(page, p.generator, p.level, p.seed);
    await expectOverlayOpen(page);
    const breit = await ov(page, 'root').evaluate((root) => [
      ...[...root.querySelectorAll<HTMLElement>('[data-ov="figure"], [data-ov="prompt"], [data-ov="formula"], [data-ov="template"], [data-ov="gaps"], [data-ov="cards"], [data-choice-id]')]
        .filter((n) => n.scrollWidth > n.clientWidth + 1)
        .map((n) => n.dataset['ov'] ?? 'Auswahl'),
      ...(root.querySelector('.katex-error') ? ['katex-error'] : []),
    ]);
    if (breit.length > 0) befunde.push(`${ort}: ${breit.join(', ')}`);
    await expect(ov(page, 'check'), ort).toBeDisabled();
    await eingeben(page, p.task, typedRaw(p.task));
    await ov(page, 'check').click();
    await expect(ov(page, 'feedback'), ort).toHaveAttribute('data-state', 'correct');
  }
  expect(befunde).toEqual([]);
  expect(problems).toEqual([]);
});

test('Begründung mit der Tastatur; falsche Belegung zählt als Fehlversuch und bleibt änderbar', async ({ page }) => {
  await openTestView(page, taskQuery(luecken.generator, luecken.level, luecken.seed));
  await expect(ov(page, 'gap-0')).toBeFocused();
  const richtig = typedRaw(luecken.task).split(',');
  const falsch = [richtig[1]!, richtig[0]!, ...richtig.slice(2)];
  for (const id of falsch) await page.keyboard.press(id.toLowerCase());
  await ov(page, 'check').click();
  await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'incorrect');
  expect(await progress(page)).toMatchObject({ incorrectAttempts: 1 });
  await ov(page, 'clear-picks').click();
  await expect(ov(page, 'check')).toBeDisabled();
  for (const id of richtig) await page.keyboard.press(id.toLowerCase());
  await ov(page, 'check').click();
  await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'correct');
  await expect(ov(page, 'gap-0')).toBeDisabled();
});
