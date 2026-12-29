// Aufgabenoverlay P2.3.2-A: Grundstruktur, Layout, KaTeX, Lebenszyklus (Testansicht des instrumentierten E2E-Builds).
import { expect, test } from '@playwright/test';
import { FAMILIES, LEVELS, api, expectOverlayOpen, openTestView, ov, taskQuery } from './helpers';

test.describe('Aufgabenoverlay: Grundstruktur', () => {
  for (const family of FAMILIES) {
    test(`${family}: alle drei Stufen zeigen Aufgabe, Formel, Kopf und Zweispaltenlayout`, async ({ page }) => {
      const view = await openTestView(page, taskQuery(family, 1, 'shell-1'));
      for (const level of LEVELS) {
        await page.goto(`/overlay-test.html${taskQuery(family, level, `shell-${level}`)}`);
        await expectOverlayOpen(page);
        await expect(ov(page, 'count')).toHaveText('Aufgabe 1 von 1');
        await expect(ov(page, 'calc')).toHaveText('Ohne Taschenrechner');
        // Keine Anzeige der Schwierigkeitsstufe im Overlay („Baumdiagramm mit 2 Stufen“ ist Aufgabeninhalt).
        await expect(ov(page, 'root')).not.toContainText(/(?<!Jahrgangs)Stufe \d|Level|Schwierigkeit/i);
        // Formeln: kein Darstellungsfehler, KaTeX-Markup vorhanden, nichts abgeschnitten.
        await expect(page.locator('[data-formula-error]')).toHaveCount(0);
        const formula = ov(page, 'formula');
        if ((await formula.count()) > 0) {
          await expect(formula.locator('.katex')).toHaveCount(1);
          const [sw, cw] = await formula.evaluate((n) => [n.scrollWidth, n.clientWidth]);
          expect(sw, `${family} L${level}: Formel überläuft`).toBeLessThanOrEqual(cw + 1);
        }
        // Zweispaltig: Aufgabe links, Eingabebereich rechts; Overlay liegt vollständig im Fenster.
        const left = (await ov(page, 'left').boundingBox())!;
        const right = (await ov(page, 'right').boundingBox())!;
        expect(right.x).toBeGreaterThanOrEqual(left.x + left.width - 1);
        const vp = page.viewportSize()!;
        const panel = (await ov(page, 'panel').boundingBox())!;
        expect(panel.x).toBeGreaterThanOrEqual(0);
        expect(panel.y).toBeGreaterThanOrEqual(0);
        expect(panel.x + panel.width).toBeLessThanOrEqual(vp.width + 1);
        expect(panel.y + panel.height).toBeLessThanOrEqual(vp.height + 1);
      }
      expect(view.problems).toEqual([]);
    });
  }
});

test.describe('Aufgabenoverlay: Lebenszyklus, Fokus, Tastatur', () => {
  test('mehrfache Initialisierung hinterlässt genau ein Overlay; Schließen räumt vollständig auf', async ({ page }) => {
    const view = await openTestView(page, taskQuery('M05-INT-01', 1, 'life'));
    await expectOverlayOpen(page);
    await api(page, (a) => a.reopen(15));
    await expect(ov(page, 'root')).toHaveCount(1);
    await api(page, (a) => a.close());
    await expect(ov(page, 'root')).toHaveCount(0);
    await api(page, (a) => a.close()); // idempotent
    expect(await api(page, (a) => a.isOpen())).toBe(false);
    expect(view.problems).toEqual([]);
  });

  test('Tastatureingaben erreichen die Spielsteuerung nicht; nach dem Schließen wieder', async ({ page }) => {
    await openTestView(page, taskQuery('M05-INT-01', 1, 'keys'));
    await expectOverlayOpen(page);
    await page.evaluate(() => {
      const w = window as unknown as { __seen: string[] };
      w.__seen = [];
      window.addEventListener('keydown', (e) => w.__seen.push(e.code));
      window.addEventListener('keyup', (e) => w.__seen.push(`up:${e.code}`));
    });
    await page.keyboard.press('KeyW');
    await page.keyboard.press('ArrowLeft');
    expect(await page.evaluate(() => (window as unknown as { __seen: string[] }).__seen)).toEqual([]);
    await api(page, (a) => a.close());
    await page.locator('body').click({ position: { x: 5, y: 5 } });
    await page.keyboard.press('KeyW');
    expect(await page.evaluate(() => (window as unknown as { __seen: string[] }).__seen)).toEqual(['KeyW', 'up:KeyW']);
  });

  test('Fokus bleibt im Overlay (Tab und Umschalt+Tab)', async ({ page }) => {
    await openTestView(page, taskQuery('M05-INT-01', 1, 'focus'));
    await expectOverlayOpen(page);
    const inside = () => page.evaluate(() => !!document.activeElement?.closest('[data-ov="root"]'));
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      expect(await inside()).toBe(true);
    }
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Shift+Tab');
      expect(await inside()).toBe(true);
    }
    await page.evaluate(() => (document.querySelector('#ov-seed') as HTMLElement).focus());
    expect(await inside()).toBe(true);
  });

  test('Missionsabbruch: Sicherheitsabfrage, Ablehnen ändert nichts, Bestätigen beendet ohne Strafe', async ({ page }) => {
    await openTestView(page, taskQuery('M05-INT-01', 1, 'abort'));
    await expectOverlayOpen(page);
    const before = await api(page, (a) => JSON.stringify(a.state()));
    await ov(page, 'abort').click();
    await expect(ov(page, 'confirm')).toBeVisible();
    await expect(ov(page, 'confirm-stay')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(ov(page, 'confirm')).toBeHidden();
    await expect(ov(page, 'abort')).toBeFocused();
    expect(await api(page, (a) => JSON.stringify(a.state()))).toBe(before);
    await ov(page, 'abort').click();
    await ov(page, 'confirm-stay').click();
    await expect(ov(page, 'confirm')).toBeHidden();
    expect(await api(page, (a) => JSON.stringify(a.state()))).toBe(before);
    await ov(page, 'abort').click();
    await ov(page, 'confirm-abort').click();
    await expect(ov(page, 'root')).toHaveCount(0);
    expect(await api(page, (a) => a.state().status)).toBe('idle');
    expect(await api(page, (a) => a.events())).toContain('Mission abgebrochen');
  });

  test('keine externen Anfragen (KaTeX lokal), Schriften werden geladen', async ({ page }) => {
    const view = await openTestView(page, taskQuery('M06-FRAC-01', 1, 'local'));
    await expectOverlayOpen(page);
    await page.evaluate(() => document.fonts.ready);
    expect(view.problems).toEqual([]);
  });
});
