// P2: Begrüßung mit erstem Ziel in den Welten 2 bis 4 und Schutzzeit gegen einen gleichzeitigen Tastendruck. Im E2E-Build nur mit
// `?tutorial=an` (sonst liefe jeder Test in das Fenster).
import type { Page } from '@playwright/test';
import { emptyProgress, type ProgressState } from '../../../src/progress';
import { expect, frames, gebaeude, openGame, snap, teleport, test } from '../helpers';

type GmaWindow = { __gma: { setzeFortschritt(s: ProgressState): void; spezial(): { schritt: number; zielpunkt: { x: number; y: number } | null } } };
const fenster = (page: Page) => page.getByTestId('willkommen');
const leiste = (page: Page) => page.getByTestId('auftrag-leiste');
test.describe.configure({ timeout: 120_000 });

for (const [welt, name] of [
  ['termstadt', 'Termstadt'],
  ['achsenburg', 'Achsenburg'],
  ['wurzelburg', 'Wurzelburg'],
] as const) {
  test(`${name}: Begrüßung, überspringbar, erstes Ziel bleibt bis zum ersten Gespräch`, async ({ page }) => {
    const errors = await openGame(page, `?tutorial=an&welt=${welt}`, null);
    await expect(fenster(page)).toBeVisible();
    await expect(page.getByTestId('willkommen-titel')).toHaveText(`Willkommen in ${name}!`);
    await expect(page.getByTestId('willkommen-text')).toContainText('Dein erstes Ziel: Geh nach links zu Frau Bruchmann');
    expect((await snap(page)).paused).toBe(true);
    await page.keyboard.press('Escape');
    await expect(fenster(page)).toBeHidden();
    await expect(page.getByTestId('menu')).toBeHidden();
    await expect(leiste(page)).toBeVisible();
    await expect(page.getByTestId('auftrag-kopf')).toHaveText('Dein erstes Ziel');
    await expect(page.getByTestId('auftrag-text')).toContainText('mit Frau Bruchmann');

    // „nach links“ stimmt, und mit dem Gespräch ist das Ziel erreicht.
    const s = await snap(page);
    const p = s.providers.find((q) => q.id === `${welt}-frau-bruchmann`)!;
    expect(p.x).toBeLessThan(s.player.x);
    await teleport(page, p.x, p.y + 20);
    await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
    await frames(page, 3);
    await page.keyboard.press('KeyE');
    await expect(page.getByTestId('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(leiste(page)).toBeHidden();
    expect(errors).toEqual([]);
  });
}

test('E schließt die Begrüßung erst nach der Schutzzeit; nach dem Neuladen kommt sie nicht wieder', async ({ page }) => {
  await openGame(page, '?tutorial=an&welt=wurzelburg', null);
  await expect(fenster(page)).toBeVisible();
  await page.waitForTimeout(600);
  await page.keyboard.press('KeyE');
  await expect(fenster(page)).toBeHidden();
  await openGame(page, '?tutorial=an&welt=wurzelburg', null);
  await expect(leiste(page)).toBeVisible();
  await expect(fenster(page)).toBeHidden();
});

test('Zahlenheim behält Mia und zeigt kein Begrüßungsfenster', async ({ page }) => {
  await openGame(page, '?tutorial=an', null);
  await expect(page.getByTestId('tutorial')).toBeVisible();
  await expect(fenster(page)).toHaveCount(0);
});

test('Gespräch beim Annähern: E im selben Moment überspringt den Text nicht', async ({ page }) => {
  await openGame(page, '', null);
  const s = emptyProgress();
  await page.evaluate((st) => (window as unknown as GmaWindow).__gma.setzeFortschritt(st), {
    ...s,
    teachers: { ...s.teachers, 'herr-ziffer': { found: true, stars: [true, false, false] as const, special: false } },
  });
  const ziffer = (await snap(page)).providers.find((p) => p.id === 'herr-ziffer')!;
  await teleport(page, ziffer.x, ziffer.y + 20);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await frames(page, 3);
  await page.keyboard.press('KeyE');
  await page.getByTestId('dialog-spezial-start').click();
  const schule = (await gebaeude(page)).doors.find((d) => d.interiorId === 'innen-schule')!;
  const taste = { N: 'ArrowUp', S: 'ArrowDown', O: 'ArrowRight', W: 'ArrowLeft' }[schule.inward];
  await teleport(page, schule.x, schule.y);
  await frames(page, 2);
  await page.keyboard.down(taste);
  await expect.poll(async () => (await snap(page)).interiorId, { timeout: 15_000 }).toBe('innen-schule');
  await page.keyboard.up(taste);
  // E genau beim Öffnen: im Browser ausgelöst, damit die Laufzeit des Tests keine Rolle spielt.
  await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('[data-testid="spezial-gespraech"]')!;
    new MutationObserver((_, o) => {
      if (el.hidden) return;
      o.disconnect();
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', key: 'e', bubbles: true, cancelable: true }));
      el.dataset['gedrueckt'] = '1';
    }).observe(el, { attributes: true, attributeFilter: ['hidden'] });
  });
  const ziel = (await page.evaluate(() => (window as unknown as GmaWindow).__gma.spezial())).zielpunkt!;
  await teleport(page, ziel.x, ziel.y + 24);
  const text = page.getByTestId('spezial-gespraech-text');
  await expect(page.locator('[data-testid="spezial-gespraech"][data-gedrueckt="1"]')).toBeVisible({ timeout: 15_000 });
  await expect(text).toHaveText('Testgespräch in der Schule.');
  await page.waitForTimeout(600);
  await expect(text).toHaveText('Testgespräch in der Schule.');
  await page.keyboard.press('KeyE');
  await expect(text).toHaveText('Zweite Zeile im Testgespräch.');
});
