// SP-2: Spielstandscode im Menü, Laden auf dem Startbildschirm, Tab-Sicherung beim Neuladen (S-E2, S-E3). Chromium und WebKit.
import type { Page } from '@playwright/test';
import { emptyProgress, encodeProgress, type ProgressState } from '../../../src/progress';
import { expect, frames, openGame, snap, teleport, waehleWelt1, test } from '../helpers';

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
  // Erst mit dem ersten Simulationsschritt steht das HUD und nimmt Tasten an; `isRunning()` gilt schon beim Laden der Bilder.
  await page.waitForFunction(() => {
    const g = (window as unknown as { __gma?: { isRunning(): boolean; snapshot(): { simSteps: number } } }).__gma;
    return !!g && g.isRunning() && g.snapshot().simSteps > 0;
  });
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
  await page.getByTestId('fa-reiter-oberteil').click();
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
  await expect(page.getByTestId('wa-laden-status')).toHaveText(/stehen 4 Zeichen/);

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

// Abschlussreview S01/S02: Laden über die Weltenauswahl aus einem laufenden Spiel heraus.
type Weltstand = { aktiv: string | null; bruchmannEntdeckt: boolean };
const weltstand = (page: Page): Promise<Weltstand> =>
  page.evaluate(() => {
    const g = (window as unknown as { __gma: { spezial(): { aktiv: string | null }; snapshot(): { discoveredTeacherIds: string[] } } }).__gma;
    return { aktiv: g.spezial().aktiv, bruchmannEntdeckt: g.snapshot().discoveredTeacherIds.includes('frau-bruchmann') };
  });
const mitStern = (stern: boolean, xp: number): ProgressState => {
  const s = emptyProgress();
  return { ...s, xp, teachers: { ...s.teachers, ...(stern ? { 'frau-bruchmann': { found: true, stars: [true, false, false] as const, special: false } } : {}) }, places: ['ort-entdeckung-marktbrunnen'] };
};
async function zurAuswahl(page: Page): Promise<void> {
  await page.keyboard.press('Escape');
  await page.getByTestId('menu-worlds').click();
  await expect(page.getByTestId('weltenauswahl')).toBeVisible();
}
async function spezialmissionStarten(page: Page): Promise<void> {
  const b = (await snap(page)).providers.find((p) => p.id === 'frau-bruchmann')!;
  await teleport(page, b.x, b.y + 20);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await frames(page, 3);
  await page.keyboard.press('KeyE');
  await page.getByTestId('dialog-spezial-start').click();
  await expect.poll(() => weltstand(page)).toEqual({ aktiv: 'test-spezial-bruchmann', bruchmannEntdeckt: true });
}

for (const stern of [false, true]) {
  test(`Code ${stern ? 'mit' : 'ohne'} Stern bei laufender Spezialmission geladen: dieselbe Welt beginnt mit dem geladenen Stand`, async ({ page }) => {
    const errors = await openGame(page, '', null);
    await setze(page, mitStern(true, 20));
    await spezialmissionStarten(page);
    await zurAuswahl(page);

    // Ein abgelehnter Code lässt das laufende Spiel unberührt.
    await page.getByTestId('wa-laden-knopf').click();
    await page.getByTestId('wa-laden-eingabe').fill('GMA-1234');
    await page.getByTestId('wa-laden-ok').click();
    await waehleWelt1(page);
    await expect.poll(async () => (await snap(page)).paused).toBe(false);
    expect((await weltstand(page)).aktiv).toBe('test-spezial-bruchmann');

    const geladen = mitStern(stern, 123);
    await zurAuswahl(page);
    if (await page.getByTestId('wa-laden-form').isHidden()) await page.getByTestId('wa-laden-knopf').click();
    await page.getByTestId('wa-laden-eingabe').fill(encodeProgress(geladen));
    await page.getByTestId('wa-laden-ok').click();
    await expect(page.getByTestId('wa-laden-status')).toContainText('Spielstand geladen');
    await page.evaluate(() => void ((window as unknown as { __alt: unknown }).__alt = (window as unknown as GmaWindow).__gma));
    await waehleWelt1(page);

    // Neue Instanz (LB-1: erst nach dem Ladebildschirm), genau ein Canvas, HUD bedienbar, Fortschritt wie im Code.
    await page.waitForFunction(() => {
      const w = window as unknown as { __alt: unknown; __gma?: { snapshot(): { simSteps: number } } };
      return !!w.__gma && w.__gma !== w.__alt && w.__gma.snapshot().simSteps > 0;
    });
    expect(await weltstand(page)).toEqual({ aktiv: null, bruchmannEntdeckt: stern });
    await expect(page.locator('#game canvas')).toHaveCount(1);
    expect(await fortschritt(page)).toEqual(geladen);
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu')).toBeVisible();
    await expect(page.getByTestId('menu-spezial')).toBeHidden();
    await page.getByTestId('menu-resume').click();
    if (stern) await spezialmissionStarten(page);
    expect(errors).toEqual([]);
  });
}

test('Code während der Einführung geladen: Die Einführung läuft nicht im geladenen Stand weiter', async ({ page }) => {
  await openGame(page, '?tutorial=an', null);
  await expect(page.getByTestId('tutorial')).toHaveAttribute('data-schritt', 'ankommen');
  await zurAuswahl(page);
  await page.getByTestId('wa-laden-knopf').click();
  await page.getByTestId('wa-laden-eingabe').fill(encodeProgress(STAND));
  await page.getByTestId('wa-laden-ok').click();
  // Der Startort ist ggf. schon entdeckt und damit ungesicherter Fortschritt.
  if ((await page.getByTestId('wa-laden-status').textContent())!.includes('noch nicht gesichert')) await page.getByTestId('wa-laden-ok').click();
  await expect(page.getByTestId('wa-laden-status')).toContainText('Spielstand geladen');
  await waehleWelt1(page);
  await bereit(page);
  await expect(page.getByTestId('buch-button')).toBeVisible();
  await expect(page.getByTestId('tutorial-ueberspringen')).toBeHidden();
});

test('Bestätigung zum Ersetzen gilt nur für Code und Stand, zu denen die Warnung erschien', async ({ page }) => {
  await openGame(page, '', null);
  await setze(page, mitStern(false, 0));
  const entdecke = (id: string): Promise<void> => page.evaluate((o) => (window as unknown as { __gma: { entdeckeOrt(id: string): void } }).__gma.entdeckeOrt(o), id);
  await entdecke('ort-entdeckung-weiher');
  await zurAuswahl(page);
  const status = page.getByTestId('wa-laden-status');
  const eingabe = page.getByTestId('wa-laden-eingabe');
  const laden = page.getByTestId('wa-laden-ok');
  const code = encodeProgress(mitStern(true, 123));
  await page.getByTestId('wa-laden-knopf').click();
  await eingabe.fill(code);
  await laden.click();
  await expect(status).toContainText('noch nicht gesichert');

  // Weiterspielen, etwas entdecken, zurück: Formular zu, Warnung weg, neue Bestätigung nötig.
  await waehleWelt1(page);
  await expect.poll(async () => (await snap(page)).paused).toBe(false);
  await entdecke('ort-entdeckung-linde');
  const vorher = await fortschritt(page);
  expect(vorher.xp).toBe(40);
  await zurAuswahl(page);
  await expect(page.getByTestId('wa-laden-form')).toBeHidden();
  await page.getByTestId('wa-laden-knopf').click();
  await expect(status).toHaveText('');
  await eingabe.fill(code);
  await laden.click();
  await expect(status).toContainText('noch nicht gesichert');
  expect(await fortschritt(page)).toEqual(vorher);

  // Formular schließen und wieder öffnen verwirft die Bestätigung ebenfalls.
  await page.getByTestId('wa-laden-knopf').click();
  await page.getByTestId('wa-laden-knopf').click();
  await expect(status).toHaveText('');
  await laden.click();
  await expect(status).toContainText('noch nicht gesichert');
  expect(await fortschritt(page)).toEqual(vorher);

  // Ein anderer Code braucht eine eigene Bestätigung; erst der zweite Tipp für denselben Code lädt.
  await eingabe.fill(encodeProgress(mitStern(true, 200)));
  await expect(status).toHaveText('');
  await laden.click();
  await expect(status).toContainText('noch nicht gesichert');
  await laden.click();
  await expect(status).toContainText('200 XP');
});
