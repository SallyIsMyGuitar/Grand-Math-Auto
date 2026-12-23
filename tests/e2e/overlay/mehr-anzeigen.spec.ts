// BA-8: Reicht eine Abbildung bei niedriger Bildhöhe unter das Antwortfeld, zeigt eine Taste das an und führt hin.
import { expect, test } from '@playwright/test';
import { openTestView, ov, taskQuery } from './helpers';

test.use({ viewport: { width: 1080, height: 700 } });

test('verdeckte Abbildung: „Mehr anzeigen“ blättert bis zum Ende und verschwindet', async ({ page }) => {
  await openTestView(page, taskQuery('M07-VEK-01', 1, 'a'));
  const mehr = ov(page, 'mehr');
  await expect(mehr).toBeVisible();
  expect((await mehr.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await mehr.click();
  await expect(mehr).toBeHidden();
  const [bild, dock] = [(await ov(page, 'figure').boundingBox())!, (await ov(page, 'dock').boundingBox())!];
  expect(bild.y + bild.height).toBeLessThanOrEqual(dock.y + 1);
});

test('passt alles ins Bild, erscheint keine Taste; freigeschaltete Hilfen lösen sie aus, wenn sie verdeckt sind', async ({ page }) => {
  await openTestView(page, taskQuery('M06-FRAC-01', 1, 'a'));
  await expect(ov(page, 'mehr')).toBeHidden();
  await openTestView(page, taskQuery('M06-GEO-06', 3, 'c'));
  await ov(page, 'help-button').click();
  await ov(page, 'left').evaluate((el) => el.scrollTo(0, 0));
  await expect(ov(page, 'mehr')).toBeVisible();
});
