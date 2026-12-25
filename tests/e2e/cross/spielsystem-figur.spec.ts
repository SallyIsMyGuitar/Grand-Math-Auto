// FA-1/KS-1: Figurenauswahl (Ankleidezimmer) beim Neubeginn und im Menü, Speicherung im Spielstandscode (Version 4), Wechsel der Spielertextur.
// Chromium und WebKit, Desktop und iPad-Emulation. Im E2E-Build nur mit `?figur=an` und im glatten Stil (`?stil=glatt`).
import type { Page } from '@playwright/test';
import { emptyProgress, encodeProgress } from '../../../src/progress';
import { expect, spielerTexturen, test } from '../helpers';

test.describe.configure({ timeout: 90_000 });

const auswahl = (page: Page) => page.getByTestId('figurenauswahl');
const laeuft = (page: Page) =>
  page.waitForFunction(() => {
    const g = (window as unknown as { __gma?: { isRunning(): boolean; snapshot(): { simSteps: number } } }).__gma;
    return !!g && g.isRunning() && g.snapshot().simSteps > 0;
  });
const fortschritt = (page: Page) =>
  page.evaluate(() => (window as unknown as { __gma: { fortschritt(): import('../../../src/progress').ProgressState } }).__gma.fortschritt());

/** Teil in seinem Reiter antippen. */
async function waehle(page: Page, reiter: string, ...ids: string[]): Promise<void> {
  await page.getByTestId(`fa-reiter-${reiter}`).click();
  for (const id of ids) await page.getByTestId(id).click();
}

async function menue(page: Page): Promise<void> {
  await page.getByTestId('menu-button').click();
  await expect(page.getByTestId('menu')).toBeVisible();
}

test('Neubeginn: Auswahl vor dem Spiel, Wahl wirkt auf Figur und Code, Menü ändert sie', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?stil=glatt&figur=an');
  await page.getByTestId('welt-1').click();
  await expect(auswahl(page)).toBeVisible();
  await expect(page.getByTestId('fa-titel')).toHaveText('Wer bist du?');
  await expect(page.getByTestId('fa-abbrechen')).toBeHidden();
  // Standardfigur vorausgewählt.
  await expect(page.getByTestId('fa-look-0')).toHaveAttribute('aria-checked', 'true');
  await waehle(page, 'koerper');
  await expect(page.getByTestId('fa-geschlecht-0')).toHaveAttribute('aria-checked', 'true');
  await waehle(page, 'haare');
  await expect(page.getByTestId('fa-frisur-0')).toHaveAttribute('aria-checked', 'true');
  await waehle(page, 'hose');
  // Touchziele mindestens 44 × 44.
  for (const id of ['fa-schuhe-7', 'fa-schnitt-1', 'fa-reiter-kopf', 'fa-drehen', 'fa-ok', 'fa-zufall']) {
    const box = (await page.getByTestId(id).boundingBox())!;
    expect(box.height, id).toBeGreaterThanOrEqual(44);
    expect(box.width, id).toBeGreaterThanOrEqual(44);
  }

  await waehle(page, 'koerper', 'fa-geschlecht-1', 'fa-haut-0');
  await waehle(page, 'haare', 'fa-frisur-6', 'fa-haar-4');
  await waehle(page, 'hose', 'fa-hose-1', 'fa-schuhe-7');
  await waehle(page, 'oberteil', 'fa-oberteil-5');
  await expect(page.getByTestId('fa-oberteil-5')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('fa-oberteil-0')).toHaveAttribute('aria-checked', 'false');
  await expect(page.getByTestId('fa-vorschau')).toHaveAttribute('data-figur', '1-6-0-4-5-1-7');
  await page.getByTestId('fa-ok').click();

  await expect(auswahl(page)).toBeHidden();
  await laeuft(page);
  expect((await fortschritt(page)).figur).toEqual({ geschlecht: 1, frisur: 6, haut: 0, haar: 4, oberteil: 5, hose: 1, schuhe: 7 });
  expect(await spielerTexturen(page)).toEqual({ alle: ['gma-gl-spieler-1-6-0-4-5-1-7'], aktiv: 'gma-gl-spieler-1-6-0-4-5-1-7' });

  // Code mit eigener Figur: sieben Vierergruppen.
  await menue(page);
  await page.getByTestId('menu-save').click();
  await expect(page.getByTestId('save-code')).toHaveText(/^GMA(-[0-9A-HJKMNP-TV-Z]{4}){7}$/);

  // Menü: Figur ändern, abbrechen behält die Figur.
  await page.getByTestId('menu-figur').click();
  await expect(auswahl(page)).toBeVisible();
  await expect(page.getByTestId('fa-titel')).toHaveText('Figur ändern');
  await waehle(page, 'oberteil');
  await expect(page.getByTestId('fa-oberteil-5')).toHaveAttribute('aria-checked', 'true');
  await page.getByTestId('fa-oberteil-1').click();
  await page.getByTestId('fa-abbrechen').click();
  await expect(auswahl(page)).toBeHidden();
  await expect(page.getByTestId('menu')).toBeVisible();
  expect((await fortschritt(page)).figur?.oberteil).toBe(5);

  // Übernehmen tauscht die Textur aus; es bleibt genau eine Spielertextur.
  await page.getByTestId('menu-figur').click();
  await waehle(page, 'oberteil', 'fa-oberteil-1');
  await page.getByTestId('fa-ok').click();
  await expect(auswahl(page)).toBeHidden();
  expect((await fortschritt(page)).figur?.oberteil).toBe(1);
  expect(await spielerTexturen(page)).toEqual({ alle: ['gma-gl-spieler-1-6-0-4-1-1-7'], aktiv: 'gma-gl-spieler-1-6-0-4-1-1-7' });
  await expect(page.getByTestId('menu-unsaved')).toBeVisible();

  // Escape schließt nur die Auswahl (nicht das Menü).
  await page.getByTestId('menu-figur').click();
  await page.keyboard.press('Escape');
  await expect(auswahl(page)).toBeHidden();
  await expect(page.getByTestId('menu')).toBeVisible();

  // Neuladen (Tab-Sicherung): Figur bleibt, keine erneute Auswahl.
  await page.reload();
  await page.getByTestId('welt-1').click();
  await laeuft(page);
  await expect(auswahl(page)).toBeHidden();
  expect((await spielerTexturen(page)).aktiv).toBe('gma-gl-spieler-1-6-0-4-1-1-7');
  expect(errors).toEqual([]);
});

test('Standardfigur bestätigt: kurzer Code bleibt, alte Codes laden die Standardfigur ohne Auswahl', async ({ page }) => {
  await page.goto('/?stil=glatt&figur=an');
  await page.getByTestId('welt-1').click();
  await expect(auswahl(page)).toBeVisible();
  await page.getByTestId('fa-ok').click();
  await laeuft(page);
  expect((await spielerTexturen(page)).aktiv).toBe('gma-gl-spieler-0-0-2-1-0-0-0');
  await menue(page);
  await page.getByTestId('menu-save').click();
  await expect(page.getByTestId('save-code')).toHaveText(/^GMA(-[0-9A-HJKMNP-TV-Z]{4}){5}$/);

  // Code der Version 2 aus einem neuen Tab laden: keine Auswahl, Standardfigur.
  const alt = encodeProgress({ ...emptyProgress(), xp: 250 });
  const neu = await page.context().newPage();
  await neu.goto('/?stil=glatt&figur=an');
  await neu.getByTestId('wa-laden-knopf').click();
  await neu.getByTestId('wa-laden-eingabe').fill(alt);
  await neu.getByTestId('wa-laden-ok').click();
  await expect(neu.getByTestId('wa-laden-status')).toHaveText(/Spielstand geladen/);
  await neu.getByTestId('welt-1').click();
  await laeuft(neu);
  await expect(auswahl(neu)).toBeHidden();
  expect((await spielerTexturen(neu)).aktiv).toBe('gma-gl-spieler-0-0-2-1-0-0-0');
});

test('Pixel-Stil und ohne Freigabe im Testbuild: keine Auswahl, kein Menüeintrag', async ({ page }) => {
  await page.goto('/?figur=an');
  await page.getByTestId('welt-1').click();
  await laeuft(page);
  await expect(auswahl(page)).toBeHidden();
  await menue(page);
  await expect(page.getByTestId('menu-figur')).toHaveCount(0);

  const glatt = await page.context().newPage();
  await glatt.goto('/?stil=glatt');
  await glatt.getByTestId('welt-1').click();
  await laeuft(glatt);
  await expect(auswahl(glatt)).toBeHidden();
});

test('Neu beginnen (NB-1) setzt auch die Figur zurück; danach kommt die Auswahl wieder', async ({ page }) => {
  await page.goto('/?stil=glatt&figur=an');
  await page.getByTestId('welt-1').click();
  await waehle(page, 'oberteil', 'fa-oberteil-3');
  await page.getByTestId('fa-ok').click();
  await laeuft(page);
  expect((await fortschritt(page)).figur?.oberteil).toBe(3);
  await menue(page);
  await page.getByTestId('menu-neu-beginnen').click();
  await page.getByTestId('menu-neu-ja').click();
  await expect(page.getByTestId('weltenauswahl')).toBeVisible();
  await page.getByTestId('welt-1').click();
  await expect(auswahl(page)).toBeVisible();
  await waehle(page, 'oberteil');
  await expect(page.getByTestId('fa-oberteil-0')).toHaveAttribute('aria-checked', 'true');
});

test('KS-1: Looks, Rückgängig, verschlossene Teile nur zur Anprobe, Zubehör im Spiel und nach dem Laden', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?stil=glatt&figur=an');
  await page.getByTestId('welt-1').click();
  const vorschau = page.getByTestId('fa-vorschau');
  // Der Fokus liegt im Fenster (nicht in der Weltenauswahl dahinter) und bleibt bei Tab darin.
  await expect(page.getByTestId('fa-ok')).toBeFocused();
  await page.getByTestId('fa-ok').press('Tab');
  await expect(page.getByTestId('fa-drehen')).toBeFocused();
  await expect(page.getByTestId('fa-info')).toHaveText('Besondere Teile freigespielt: 0 von 11');
  await expect(page.getByTestId('fa-rueckgaengig')).toBeDisabled();
  await page.getByTestId('fa-look-1').click();
  await expect(vorschau).toHaveAttribute('data-figur', '0-0-2-1-1-4-1_0-1-8-0-3-0-0');
  await page.getByTestId('fa-look-2').click();
  await page.getByTestId('fa-rueckgaengig').click();
  await expect(page.getByTestId('fa-look-1')).toHaveAttribute('aria-checked', 'true');

  // Verschlossen: kurz an der Figur zu sehen, aber nicht gewählt; danach trägt sie wieder die eigene Auswahl.
  await waehle(page, 'kopf', 'fa-kopf-9');
  await expect(page.getByTestId('fa-info')).toHaveText('Zauberhut: Schließe eine Spezialmission ab.');
  await expect(vorschau).toHaveAttribute('data-anprobe', '0-0-2-1-1-4-1_9-1-8-0-3-0-0');
  await expect(vorschau).toHaveAttribute('data-figur', '0-0-2-1-1-4-1_0-1-8-0-3-0-0');
  await expect(page.getByTestId('fa-kopf-9')).toHaveAttribute('aria-checked', 'false');
  await expect(vorschau).toHaveAttribute('data-anprobe', '');

  // Zubehörfarbe erscheint mit dem Zubehör; Pfeiltasten wechseln in der Gruppe.
  await expect(page.getByTestId('fa-akzent-kopf-2')).toBeHidden();
  await page.getByTestId('fa-kopf-1').click();
  await page.getByTestId('fa-kopf-1').press('ArrowRight');
  await expect(page.getByTestId('fa-kopf-2')).toHaveAttribute('aria-checked', 'true');
  await page.getByTestId('fa-akzent-kopf-2').click();
  await page.getByTestId('fa-drehen').click();
  await expect(vorschau).toHaveAttribute('data-richtung', 'o');
  await page.getByTestId('fa-ok').click();
  await laeuft(page);
  const textur = 'gma-gl-spieler-0-0-2-1-1-4-1_2-1-8-0-3-0-2';
  expect(await spielerTexturen(page)).toEqual({ alle: [textur], aktiv: textur });

  await menue(page);
  await page.getByTestId('menu-save').click();
  const code = (await page.getByTestId('save-code').textContent())!;
  expect(code).toMatch(/^GMA(-[0-9A-HJKMNP-TV-Z]{4}){8}$/);
  const neu = await page.context().newPage();
  await neu.goto('/?stil=glatt&figur=an');
  await neu.getByTestId('wa-laden-knopf').click();
  await neu.getByTestId('wa-laden-eingabe').fill(code);
  await neu.getByTestId('wa-laden-ok').click();
  await expect(neu.getByTestId('wa-laden-status')).toHaveText(/Spielstand geladen/);
  await neu.getByTestId('welt-1').click();
  await laeuft(neu);
  expect((await spielerTexturen(neu)).aktiv).toBe(textur);
  expect(errors).toEqual([]);
});

test('KS-1: Einblendung meldet ein neu freigespieltes Teil, danach ist es im Menü frei', async ({ page }) => {
  await page.goto('/?stil=glatt&figur=an');
  await page.getByTestId('welt-1').click();
  await page.getByTestId('fa-ok').click();
  await laeuft(page);
  await page.evaluate((s) => (window as unknown as { __gma: { setzeFortschritt(s: unknown): void } }).__gma.setzeFortschritt(s), { ...emptyProgress(), xp: 2190 });
  await page.evaluate(() => (window as unknown as { __gma: { entdeckeOrt(id: string): void } }).__gma.entdeckeOrt('ort-besonderer-labor'));
  await expect(page.getByTestId('einblendung-text')).toHaveText('Neu für deine Figur: Raketen', { timeout: 30_000 });
  await menue(page);
  await page.getByTestId('menu-figur').click();
  await expect(page.getByTestId('fa-info')).toHaveText('Besondere Teile freigespielt: 1 von 11');
  await waehle(page, 'extras', 'fa-ruecken-6');
  await expect(page.getByTestId('fa-ruecken-6')).toHaveAttribute('aria-checked', 'true');
});
