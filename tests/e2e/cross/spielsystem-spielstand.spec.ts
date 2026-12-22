// SP-2: Spielstandscode im Menü, Laden auf dem Startbildschirm, Tab-Sicherung beim Neuladen (S-E2, S-E3). Chromium und WebKit.
import type { Page } from '@playwright/test';
import { emptyProgress, encodeProgress, type ProgressState } from '../../../src/progress';
import { expect, openGame, waehleWelt1, test } from '../helpers';

type GmaWindow = { __gma: { fortschritt(): ProgressState; setzeFortschritt(s: ProgressState): void; isRunning(): boolean } };
const fortschritt = (page: Page): Promise<ProgressState> => page.evaluate(() => (window as unknown as GmaWindow).__gma.fortschritt());
const setze = (page: Page, s: ProgressState): Promise<void> => page.evaluate((st) => (window as unknown as GmaWindow).__gma.setzeFortschritt(st), s);
/** Zwischenablage nachgebildet (verfügbar oder gesperrt), damit der Test nicht von Browserrechten abhängt. */
const zwischenablage = (page: Page, erlaubt: boolean): Promise<unknown> =>
  page.addInitScript((ok) => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (t: string) => (ok ? ((window as unknown as { __kopiert: string }).__kopiert = t, Promise.resolve()) : Promise.reject(new Error('gesperrt'))) },
    });
  }, erlaubt);
const kopiert = (page: Page): Promise<string> => page.evaluate(() => (window as unknown as { __kopiert: string }).__kopiert);
test.describe.configure({ timeout: 120_000 });

const STAND: ProgressState = (() => {
  const s = emptyProgress();
  return {
    xp: 1234,
    teachers: { ...s.teachers, 'frau-bruchmann': { found: true, stars: [true, true, false] as const, special: true }, 'herr-winkel': { found: true, stars: [false, false, false] as const, special: false } },
    // Der Marktbrunnen liegt am Startpunkt und ist nach dem Start immer entdeckt (SP-3).
    places: ['ort-besonderer-hinterhof', 'ort-entdeckung-marktbrunnen', 'ort-entdeckung-linde'],
  };
})();

async function bereit(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as unknown as GmaWindow).__gma?.isRunning());
}

test('Menü zeigt den Code, ungesicherter Fortschritt wird markiert, Neuladen stellt den Stand wieder her', async ({ page }) => {
  await zwischenablage(page, true);
  const errors = await openGame(page, '', null);

  // Geladener Stand gilt als gesichert; eine neue Entdeckung macht ihn ungesichert.
  await setze(page, STAND);
  await page.evaluate(() => (window as unknown as { __gma: { entdeckeOrt(id: string): void } }).__gma.entdeckeOrt('ort-entdeckung-weiher'));
  const erwartet: ProgressState = { ...STAND, xp: STAND.xp + 20, places: ['ort-besonderer-hinterhof', 'ort-entdeckung-marktbrunnen', 'ort-entdeckung-weiher', 'ort-entdeckung-linde'] };
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('menu-unsaved')).toBeVisible();
  await expect(page.getByTestId('save-panel')).toBeHidden();
  await page.getByTestId('menu-save').click();
  await expect(page.getByTestId('save-panel')).toBeVisible();
  await expect(page.getByTestId('save-code')).toHaveText(encodeProgress(erwartet));
  await expect(page.getByTestId('save-copy')).toBeFocused();
  // SV-E1: Anzeigen allein sichert nichts, auch nicht nach Schließen des Menüs und Neuladen.
  await expect(page.getByTestId('menu-unsaved')).toBeVisible();
  await expect(page.getByTestId('save-status')).toContainText('Noch nicht gesichert');
  await page.getByTestId('menu-resume').click();
  await page.reload();
  await waehleWelt1(page);
  await bereit(page);
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('menu-unsaved')).toBeVisible();
  await page.getByTestId('menu-save').click();
  const box = (await page.getByTestId('save-copy').boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect((await page.getByTestId('save-notiert').boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.getByTestId('save-copy').click();
  await expect(page.getByTestId('save-status')).toContainText('Kopiert');
  expect(await kopiert(page)).toBe(encodeProgress(erwartet));
  await expect(page.getByTestId('menu-unsaved')).toBeHidden();
  await page.getByTestId('menu-resume').click();

  // Tab-Sicherung: Neuladen stellt den Stand wieder her.
  await page.reload();
  await waehleWelt1(page);
  await bereit(page);
  expect(await fortschritt(page)).toEqual(erwartet);
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('menu-unsaved')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Kopieren gesperrt: Stand bleibt ungesichert, bis der Code als notiert bestätigt ist', async ({ page }) => {
  await zwischenablage(page, false);
  const errors = await openGame(page, '', null);
  await page.evaluate(() => (window as unknown as { __gma: { entdeckeOrt(id: string): void } }).__gma.entdeckeOrt('ort-entdeckung-weiher'));
  await page.keyboard.press('Escape');
  await page.getByTestId('menu-save').click();
  await page.getByTestId('save-copy').click();
  await expect(page.getByTestId('save-status')).toContainText('Kopieren ist hier nicht möglich');
  await expect(page.getByTestId('menu-unsaved')).toBeVisible();
  await page.getByTestId('save-notiert').click();
  await expect(page.getByTestId('save-status')).toContainText('Gesichert');
  await expect(page.getByTestId('menu-unsaved')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Figur bei offenem Code geändert: Code wird erneuert und gilt wieder als ungesichert', async ({ page }) => {
  await zwischenablage(page, true);
  await openGame(page, '?stil=glatt', null);
  await page.keyboard.press('Escape');
  await page.getByTestId('menu-save').click();
  await page.getByTestId('save-copy').click();
  await expect(page.getByTestId('menu-unsaved')).toBeHidden();
  const alt = await page.getByTestId('save-code').textContent();
  await page.getByTestId('menu-figur').click();
  await page.getByTestId('fa-oberteil-3').click();
  await page.getByTestId('fa-ok').click();
  await expect(page.getByTestId('save-code')).not.toHaveText(alt!);
  await expect(page.getByTestId('save-code')).toHaveText(encodeProgress(await fortschritt(page)));
  await expect(page.getByTestId('save-status')).toContainText('Noch nicht gesichert');
  await expect(page.getByTestId('menu-unsaved')).toBeVisible();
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
  await expect(page.getByTestId('wa-laden-status')).toHaveText('Spielstand geladen: Rang 4 „Abenteurer“, 1234 XP, 2 von 24 Sternen. Wähle jetzt deine Welt.');
  await waehleWelt1(page);
  await bereit(page);
  expect(await fortschritt(page)).toEqual(STAND);
});
