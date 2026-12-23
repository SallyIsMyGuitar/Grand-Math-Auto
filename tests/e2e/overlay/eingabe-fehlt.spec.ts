// BA-3: „=“ ohne vollständige Eingabe zeigt einen Hinweis, zählt nicht als Versuch und verschwindet beim Tippen.
import { expect, test } from '@playwright/test';
import { openTestView, ov, progress, taskQuery, typeKeypad } from './helpers';

test('„=“ ohne Eingabe: Hinweis statt Stille, kein Fehlversuch', async ({ page }) => {
  await openTestView(page, taskQuery('M06-FRAC-01', 1, 'a'));
  await page.locator('[data-key="equals"]').click();
  await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'incomplete');
  await expect(ov(page, 'feedback')).toContainText('Hier fehlt noch etwas.');
  expect(await progress(page)).toMatchObject({ result: 'open', help: 0, incorrectAttempts: 0, needsFormAttempts: 0 });
  await typeKeypad(page, '7');
  await expect(ov(page, 'feedback')).toBeHidden();
  await page.locator('[data-key="equals"]').click();
  await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'incorrect');
  expect((await progress(page)).incorrectAttempts).toBe(1);
});
