// BA-1, BA-2: iPad quer mit Safari-Leisten (niedrige Bildhöhe): Hauptaktionen ohne Scrollen sichtbar, Schrift und Trefferflächen groß genug.
import type { Page } from '@playwright/test';
import { expect, openGame, snap, teleport, test } from '../helpers';

test.use({ viewport: { width: 1080, height: 700 } });
test.describe.configure({ timeout: 90_000 });

/** Vollständig im Bild und nicht verdeckt. */
async function frei(page: Page, id: string): Promise<void> {
  await expect(page.getByTestId(id)).toBeInViewport({ ratio: 1 });
  const treffer = await page.getByTestId(id).evaluate((el) => {
    const r = el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
  });
  expect(treffer, `${id} verdeckt`).toBe(true);
}

/** Sichtbare Texte in Systemschrift unter 14 px und Schaltflächen unter 44 px (Links im Fließtext ausgenommen). */
const zuKlein = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const aus: string[] = [];
    const sichtbar = (e: Element): boolean => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width > 2;
    const w = document.createTreeWalker(document.querySelector('#hud')!, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const e = w.currentNode.parentElement!;
      if (!w.currentNode.textContent!.trim() || !sichtbar(e) || e.closest('.knopf-text')) continue;
      const s = getComputedStyle(e);
      if (!s.fontFamily.includes('Press Start') && parseFloat(s.fontSize) < 14) aus.push(`${s.fontSize}: ${w.currentNode.textContent!.trim().slice(0, 40)}`);
    }
    for (const b of document.querySelectorAll('#hud button')) {
      const r = b.getBoundingClientRect();
      if (sichtbar(b) && (r.width < 43.5 || r.height < 43.5)) aus.push(`${Math.round(r.width)}×${Math.round(r.height)}: ${b.textContent!.trim()}`);
    }
    return aus;
  });

test('Dialog der Lehrkraft und Menü: Hauptaktionen sichtbar, Texte und Tasten groß genug', async ({ page }) => {
  await openGame(page, '', null);
  expect(await zuKlein(page), 'Spielwelt').toEqual([]);
  const p = (await snap(page)).providers.find((q) => q.id === 'frau-bruchmann')!;
  await teleport(page, p.x, p.y + 24);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await page.getByTestId('action1').tap();
  await expect(page.getByTestId('dialog')).toBeVisible();
  await frei(page, 'dialog-accept');
  await frei(page, 'dialog-close');
  expect(await zuKlein(page), 'Dialog').toEqual([]);
  await page.getByTestId('dialog-close').tap();

  await page.getByTestId('menu-button').tap();
  await frei(page, 'menu-resume');
  await frei(page, 'menu-save');
  await expect(page.getByTestId('menu-controls-touch')).toContainText('Daumen');
  await page.getByTestId('menu-save').tap();
  await frei(page, 'save-code');
  await frei(page, 'save-copy');
  await frei(page, 'save-notiert');
  expect(await zuKlein(page), 'Menü').toEqual([]);
});

// BA-7: Befunde aus dem Durchspielen nur mit Joystick und Tippen.
const marktVerkaeufer = (page: Page): Promise<{ id: string; x: number; y: number }[]> =>
  page.evaluate(() => (window as unknown as { __gma: { markt(): { verkaeufer: { id: string; x: number; y: number }[] } } }).__gma.markt().verkaeufer);

test('Einführung: nur Frau Bruchmann wird hervorgehoben, Sprechblase verdeckt weder Einblendung noch Buchknopf', async ({ page }) => {
  await openGame(page, '?tutorial=an', null);
  const blase = page.getByTestId('tutorial');
  await expect(blase).toHaveAttribute('data-schritt', 'ankommen');
  const getrennt = async (id: string): Promise<void> => {
    const [a, b] = [(await blase.boundingBox())!, (await page.getByTestId(id).boundingBox())!];
    expect(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y, `${id} hinter der Sprechblase`).toBe(true);
  };
  await expect(page.getByTestId('einblendung')).toBeVisible();
  await getrennt('einblendung');

  await teleport(page, 2700, 1996);
  await expect(blase).toHaveAttribute('data-schritt', 'mitgehen', { timeout: 15_000 });
  // Marktstand auf dem Weg: „Sprechen“ geht, wird aber nicht empfohlen.
  const stand = (await marktVerkaeufer(page)).find((v) => v.id === 'markt-gewuerze')!;
  await teleport(page, stand.x, stand.y - 24);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await expect(page.getByTestId('action1')).not.toHaveClass(/tutorial-ziel/);
  await page.getByTestId('action1').tap();
  await expect(page.getByTestId('dialog-title')).toContainText('Frau Prise');
  await expect(page.getByTestId('dialog-accept')).not.toHaveClass(/tutorial-ziel/);
  await page.getByTestId('dialog-close').tap();

  const p = (await snap(page)).providers.find((q) => q.id === 'frau-bruchmann')!;
  await teleport(page, p.x, p.y + 24);
  await expect(page.getByTestId('action1')).toHaveClass(/tutorial-ziel/, { timeout: 15_000 });

  // Schritt „Geschenk“ nach Neuladen im selben Tab: Mia steht neben Frau Bruchmann und zeigt auf das Buch.
  await page.evaluate(() => sessionStorage.setItem('gma.tutorial', 'geschenk'));
  await page.reload();
  await page.getByTestId('welt-1').tap();
  await expect(blase).toHaveAttribute('data-schritt', 'geschenk', { timeout: 15_000 });
  await teleport(page, p.x, p.y + 24);
  await expect(blase).not.toHaveClass(/mia-blase--fern/, { timeout: 15_000 });
  await getrennt('buch-button');
  await getrennt('menu-button');
});
