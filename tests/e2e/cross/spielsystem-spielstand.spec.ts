// SP-2: Spielstandscode im Menü, Laden auf dem Startbildschirm, Tab-Sicherung beim Neuladen (S-E2, S-E3). Chromium und WebKit.
import type { Page } from '@playwright/test';
import { emptyProgress, encodeProgress, type ProgressState } from '../../../src/progress';
import { expect, openGame, waehleWelt1, test } from '../helpers';

type GmaWindow = { __gma: { fortschritt(): ProgressState; setzeFortschritt(s: ProgressState): void; isRunning(): boolean } };
const fortschritt = (page: Page): Promise<ProgressState> => page.evaluate(() => (window as unknown as GmaWindow).__gma.fortschritt());
const setze = (page: Page, s: ProgressState): Promise<void> => page.evaluate((st) => (window as unknown as GmaWindow).__gma.setzeFortschritt(st), s);
test.describe.configure({ timeout: 120_000 });

const STAND: ProgressState = (() => {
  const s = emptyProgress();
  return {
    xp: 1234,
    teachers: { ...s.teachers, 'frau-bruchmann': { found: true, stars: [true, true, false] as const, special: true }, 'herr-winkel': { found: true, stars: [false, false, false] as const, special: false } },
    places: ['ort-besonderer-hinterhof', 'ort-entdeckung-linde'],
  };
})();

async function bereit(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as unknown as GmaWindow).__gma?.isRunning());
}

test('Menü zeigt den Code, ungesicherter Fortschritt wird markiert, Neuladen stellt den Stand wieder her', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('menu')).toBeVisible();
  await expect(page.getByTestId('menu-unsaved')).toBeHidden();
  await page.getByTestId('menu-resume').click();

  // Geladener Stand gilt als gesichert; eine neue Entdeckung macht ihn ungesichert.
  await setze(page, STAND);
  await page.evaluate(() => (window as unknown as { __gma: { entdeckeOrt(id: string): void } }).__gma.entdeckeOrt('ort-entdeckung-weiher'));
  const erwartet: ProgressState = { ...STAND, xp: STAND.xp + 20, places: ['ort-besonderer-hinterhof', 'ort-entdeckung-weiher', 'ort-entdeckung-linde'] };
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('menu-unsaved')).toBeVisible();
  await expect(page.getByTestId('save-panel')).toBeHidden();
  await page.getByTestId('menu-save').click();
  await expect(page.getByTestId('save-panel')).toBeVisible();
  await expect(page.getByTestId('save-code')).toHaveText(encodeProgress(erwartet));
  await expect(page.getByTestId('menu-unsaved')).toBeHidden();
  await expect(page.getByTestId('save-copy')).toBeFocused();
  const box = (await page.getByTestId('save-copy').boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  await page.getByTestId('save-copy').click();
  await expect(page.getByTestId('save-status')).not.toHaveText('');
  await page.getByTestId('menu-resume').click();

  // Tab-Sicherung: Neuladen stellt den Stand wieder her.
  await page.reload();
  await waehleWelt1(page);
  await bereit(page);
  expect(await fortschritt(page)).toEqual(erwartet);
  expect(errors.filter((e) => !e.includes('clipboard'))).toEqual([]);
});

test('Startbildschirm: Spielstand laden mit Fehlermeldungen und erfolgreichem Laden', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('weltenauswahl')).toBeVisible();
  await expect(page.getByTestId('wa-laden-form')).toBeHidden();
  await page.getByTestId('wa-laden-knopf').click();
  await expect(page.getByTestId('wa-laden-eingabe')).toBeFocused();

  await page.getByTestId('wa-laden-eingabe').fill('GMA-1234');
  await page.getByTestId('wa-laden-ok').click();
  await expect(page.getByTestId('wa-laden-status')).toHaveText(/richtige Länge/);

  const code = encodeProgress(STAND);
  const falsch = code.slice(0, -1) + (code.endsWith('0') ? '1' : '0');
  await page.getByTestId('wa-laden-eingabe').fill(falsch);
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('wa-laden-status')).toHaveText(/stimmt nicht/);

  // Kleinschreibung ohne Bindestriche wird akzeptiert.
  await page.getByTestId('wa-laden-eingabe').fill(code.replace(/-/g, '').toLowerCase());
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('wa-laden-status')).toHaveText('Spielstand geladen: Rang 4 „Abenteurer“, 1234 XP, 2 von 24 Sternen. Wähle jetzt Welt 1.');
  await waehleWelt1(page);
  await bereit(page);
  expect(await fortschritt(page)).toEqual(STAND);
});
