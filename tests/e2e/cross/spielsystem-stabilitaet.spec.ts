// ST-1 bis ST-3 im ausgelieferten glatten Stil: Verlust und Rückkehr des WebGL-Kontexts, Hinweis bei Stillstand, gesperrte Tab-Sicherung.
import type { Page } from '@playwright/test';
import { encodeProgress, type ProgressState } from '../../../src/progress';
import { expect, frames, openGame, simWait, snap, teleport, test } from '../helpers';

type Fenster = { __gma: { fortschritt(): ProgressState; grafikspeicher(): { texturen: number; gpuMB: number; canvasMB: number } }; __kontext: WEBGL_lose_context | null };
test.describe.configure({ timeout: 120_000 });

const kontextMerken = (page: Page): Promise<unknown> =>
  page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, art: string, ...rest: unknown[]) {
      const c = (original as (...a: unknown[]) => RenderingContext | null).call(this, art, ...rest);
      if (c && art.includes('webgl')) (window as unknown as Fenster).__kontext = (c as WebGLRenderingContext).getExtension('WEBGL_lose_context');
      return c;
    } as typeof original;
  });

test('Nach Verlust und Rückkehr des WebGL-Kontexts sieht die Welt aus wie vorher', async ({ page }) => {
  await kontextMerken(page);
  const errors = await openGame(page, '?stil=glatt', null);
  test.skip((await snap(page)).renderer !== 'webgl', 'nur mit WebGL');
  await page.getByTestId('menu-button').click();
  await frames(page, 5);
  // Nur die Spielwelt vergleichen: Einblendungen und Anzeigen im HUD laufen in Echtzeit weiter.
  const bild = (): Promise<Buffer> => page.screenshot({ style: '#hud, #hud * { visibility: hidden !important; }' });
  const vorher = await bild();
  await page.evaluate(() => (window as unknown as Fenster).__kontext!.loseContext());
  // Bleibt der Kontext weg, erscheint der Hinweis mit dem Code; mit der Rückkehr verschwindet er von selbst.
  await expect(page.getByTestId('stillstand')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId('stillstand-code')).toHaveText(encodeProgress(await page.evaluate(() => (window as unknown as Fenster).__gma.fortschritt())));
  await page.evaluate(() => (window as unknown as Fenster).__kontext!.restoreContext());
  await expect(page.getByTestId('stillstand')).toHaveCount(0, { timeout: 15_000 });
  await frames(page, 5);
  expect((await bild()).equals(vorher)).toBe(true);
  expect(errors).toEqual([]);
});

test('Bleibt die Bildschleife stehen, führt der Hinweis zum Neuladen mit unverändertem Stand', async ({ page }) => {
  const errors = await openGame(page, '?stil=glatt', null);
  await simWait(page, 0.5);
  const stand = await page.evaluate(() => (window as unknown as Fenster).__gma.fortschritt());
  await page.evaluate(() => void (window.requestAnimationFrame = () => 0));
  await expect(page.getByTestId('stillstand')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId('stillstand-neu')).toBeFocused();
  await Promise.all([page.waitForEvent('load'), page.getByTestId('stillstand-neu').click()]);
  await page.getByTestId('welt-1').click();
  await page.waitForFunction(() => (window as unknown as Fenster).__gma !== undefined);
  expect(await page.evaluate(() => (window as unknown as Fenster).__gma.fortschritt())).toEqual(stand);
  expect(errors).toEqual([]);
});

test('Die Welt belegt außerhalb der Grafikkarte höchstens 60 MB für Texturen, auch nach einer Rundfahrt', async ({ page }) => {
  const errors = await openGame(page, '?stil=glatt', null);
  test.skip((await snap(page)).renderer !== 'webgl', 'nur mit WebGL');
  const { width, height } = (await snap(page)).map;
  for (const [x, y] of [[0.15, 0.15], [0.5, 0.15], [0.85, 0.5], [0.5, 0.85], [0.15, 0.85]] as const) {
    await teleport(page, width * x, height * y);
    await simWait(page, 0.4);
  }
  const s = await page.evaluate(() => (window as unknown as Fenster).__gma.grafikspeicher());
  expect(s.canvasMB).toBeLessThan(60);
  expect(s.gpuMB).toBeLessThan(150);
  expect(errors).toEqual([]);
});

test('Ohne Tab-Sicherung weist das Menü darauf hin', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('voll', 'QuotaExceededError');
    };
  });
  await openGame(page, '', null);
  await page.getByTestId('menu-button').click();
  await expect(page.getByTestId('menu-unsaved')).toContainText('beim Neuladen nicht behalten');
});
