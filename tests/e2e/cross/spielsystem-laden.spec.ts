// LB-1: Ladebildschirm beim Öffnen der Seite (Bytes des Programms) und beim Betreten einer Welt.
import type { Page } from '@playwright/test';
import { expect, test } from '../helpers';

/** Zeichnet jeden sichtbaren Stand des Ladebildschirms auf (Text und Prozentwert). */
const aufzeichnen = (page: Page): Promise<void> =>
  page.evaluate(() => {
    const el = document.getElementById('laden')!;
    const w = window as unknown as { __staende: [string, number][] };
    w.__staende = [];
    new MutationObserver(() => {
      if (!el.hidden) w.__staende.push([el.querySelector('[data-laden="text"]')!.textContent!, Number(el.querySelector('[role="progressbar"]')!.getAttribute('aria-valuenow'))]);
    }).observe(el, { subtree: true, childList: true, attributes: true });
  });
const staende = (page: Page): Promise<[string, number][]> => page.evaluate(() => (window as unknown as { __staende: [string, number][] }).__staende);

test('Beim Öffnen steht der Ladebildschirm, bis das Programm da ist', async ({ page }) => {
  let freigeben = (): void => {};
  const halt = new Promise<void>((r) => (freigeben = r));
  await page.route(/\/assets\/.*\.js$/, async (route) => {
    await halt;
    await route.continue();
  });
  await page.goto('/');
  await expect(page.getByTestId('laden')).toBeVisible();
  await expect(page.getByRole('progressbar', { name: 'Ladefortschritt' })).toHaveAttribute('aria-valuenow', '0');
  await aufzeichnen(page);
  freigeben();
  await expect(page.getByTestId('weltenauswahl')).toBeVisible();
  await expect(page.getByTestId('laden')).toBeHidden();
  const werte = (await staende(page)).map(([, p]) => p);
  expect(Math.max(...werte)).toBe(90); // alle Bytes empfangen: Größen aus dem Build passen zur Übertragung
  expect(werte).toEqual([...werte].sort((a, b) => a - b));
});

test('Ist das Programm nicht erreichbar, erscheint eine Meldung mit „Neu laden“', async ({ page }) => {
  await page.route(/\/assets\/.*\.js$/, (route) => route.abort());
  await page.goto('/');
  await expect(page.getByTestId('laden')).toContainText('konnte nicht geladen werden');
  await page.unroute(/\/assets\/.*\.js$/);
  await page.getByRole('button', { name: 'Neu laden' }).click();
  await expect(page.getByTestId('weltenauswahl')).toBeVisible();
});

test('Beim Betreten und Wechseln einer Welt läuft der Balken bis zum ersten Bild der Welt', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  for (const [karte, name] of [['welt-1', 'Zahlenheim'], ['welt-3', 'Achsenburg']] as const) {
    await expect(page.getByTestId('weltenauswahl')).toBeVisible();
    await aufzeichnen(page);
    await page.getByTestId(karte).click();
    await expect(page.getByTestId('world-label')).toContainText(name);
    await expect(page.getByTestId('laden')).toBeHidden();
    const s = await staende(page);
    expect(new Set(s.map(([t]) => t))).toEqual(new Set([`${name} wird geladen`]));
    const werte = s.map(([, p]) => p);
    expect(werte).toEqual([...werte].sort((a, b) => a - b));
    expect(werte.at(-1)).toBe(70);
    await page.keyboard.press('Escape');
    await page.getByTestId('menu-worlds').click();
  }
  // Rückkehr in dieselbe Welt: Es wird nichts geladen, also auch nichts angezeigt.
  await aufzeichnen(page);
  await page.getByTestId('welt-3').click();
  await expect(page.getByTestId('menu-button')).toBeVisible();
  expect(await staende(page)).toEqual([]);
  expect(errors).toEqual([]);
});
