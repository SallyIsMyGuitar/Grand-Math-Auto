// TO-1: Geräusche – AudioContext erst nach einer Bedienung, Schalter auf dem Startbildschirm und im Menü, Einstellung im Tab.
import { audioContextCount, expect, installAudioProbe, openGame, test } from '../helpers';

test('Ton entsteht erst nach einer Bedienung, bleibt eine Instanz und lässt sich abschalten', async ({ page }) => {
  await installAudioProbe(page);
  await page.goto('/?ton=an');
  await page.getByTestId('welt-1').waitFor({ state: 'visible' });
  expect(await audioContextCount(page), 'vor der ersten Bedienung').toBe(0);

  const errors = await openGame(page, '?ton=an');
  expect(await audioContextCount(page), 'nach der Wahl der Welt').toBe(1);
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(600);
  await page.keyboard.up('KeyD');

  await page.keyboard.press('Escape');
  const schalter = page.getByTestId('menu-ton-geraeusche');
  await expect(schalter).toHaveText('Geräusche: an');
  await schalter.click();
  await expect(schalter).toHaveText('Geräusche: aus');
  expect(await audioContextCount(page)).toBe(1);

  // Neu laden: Die Einstellung gilt weiter, ausgeschaltet entsteht kein AudioContext.
  errors.push(...(await openGame(page, '?ton=an')));
  expect(await audioContextCount(page), 'ausgeschaltet').toBe(0);
  expect(errors).toEqual([]);
});

test('Schalter auf dem Startbildschirm', async ({ page }) => {
  await page.goto('/');
  const schalter = page.getByTestId('wa-ton-geraeusche');
  await expect(schalter).toHaveText('Geräusche: an');
  await schalter.click();
  await expect(schalter).toHaveText('Geräusche: aus');
  await page.reload();
  await expect(schalter).toHaveText('Geräusche: aus');
});
