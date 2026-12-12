// Issue #35: ungewollter Zoom auf dem iPad (Safari). Automatisch prüfbar sind nur die Schutzmaßnahmen (Gestenereignisse,
// Doppeltipp-Abbruch auf der Spielsteuerung, touch-action, keine nativen Eingabefelder); die tatsächliche Wirkung auf einem echten
// iPad ist damit NICHT nachgewiesen und bleibt ein verpflichtender physischer Test (TESTING.md).
import { expect, openGame, snap, teleport, test } from '../helpers';
import { openTestView, ov, taskQuery } from '../overlay/helpers';
import { pickAll } from '../overlay/seeds';

const touchAction = (page: import('@playwright/test').Page, selector: string): Promise<string> =>
  page.locator(selector).first().evaluate((el) => getComputedStyle(el).touchAction);

test.describe('Zoom-Schutz (Issue #35)', () => {
  test('Viewport-Meta, touch-action der Spielfläche und der Spielsteuerung', async ({ page }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await expect(page.getByTestId('action1')).toBeVisible({ timeout: 15_000 });
    const meta = await page.locator('meta[name="viewport"]').getAttribute('content');
    expect(meta).toContain('user-scalable=no'); // Safari ignoriert das; Schutz leisten touch-action und die Gestenbehandlung
    expect(meta).toContain('maximum-scale=1');
    // Spielfläche und Steuerung: kein Zoom, kein Scrollen (none); Seite insgesamt ebenfalls
    for (const sel of ['#game canvas', '[data-testid="joystick"]', '[data-testid="action1"]', '[data-testid="menu-button"]', 'body']) {
      expect(await touchAction(page, sel), sel).toBe('none');
    }
  });

  test('Pinch (Gestenereignisse) wird abgebrochen, ohne Berührungsereignisse zu beeinflussen', async ({ page }) => {
    await openGame(page);
    const result = await page.evaluate(() => {
      const out: Record<string, boolean> = {};
      for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
        const e = new Event(type, { bubbles: true, cancelable: true });
        document.body.dispatchEvent(e);
        out[type] = e.defaultPrevented;
      }
      const touch = new Event('touchstart', { bubbles: true, cancelable: true });
      document.body.dispatchEvent(touch);
      out['touchstart'] = touch.defaultPrevented;
      return out;
    });
    expect(result).toEqual({ gesturestart: true, gesturechange: true, gestureend: true, touchstart: false });
  });

  test('Doppeltipp auf die Spielsteuerung wird abgebrochen; Menüschaltflächen (click) bleiben unbeeinflusst; Negativkontrolle langsames Tippen', async ({ page }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await expect(page.getByTestId('action1')).toBeVisible({ timeout: 15_000 });
    const r = await page.evaluate(async () => {
      const tap = (sel: string): boolean => {
        const el = document.querySelector(sel)!;
        const e = new Event('touchend', { bubbles: true, cancelable: true });
        el.dispatchEvent(e);
        return e.defaultPrevented;
      };
      const wait = (ms: number): Promise<void> => new Promise((res) => setTimeout(res, ms));
      const fast = [tap('[data-testid="action1"]'), tap('[data-testid="action1"]'), tap('[data-testid="action1"]')];
      await wait(500);
      const slow = [tap('[data-testid="action1"]'), (await wait(450), tap('[data-testid="action1"]'))];
      await wait(500);
      const menu = [tap('[data-testid="menu-button"]'), tap('[data-testid="menu-button"]')];
      await wait(500);
      const canvas = [tap('#game canvas'), tap('#game canvas')];
      return { fast, slow, menu, canvas };
    });
    expect(r.fast, 'erster Tipp frei, Folgetipps abgebrochen').toEqual([false, true, true]);
    expect(r.slow, 'langsames Tippen bleibt unberührt').toEqual([false, false]);
    expect(r.menu, 'Menü-Schaltfläche (click) nie abgebrochen').toEqual([false, false]);
    expect(r.canvas, 'Spielfläche: Doppeltipp abgebrochen').toEqual([false, true]);
  });

  test('schnelles wiederholtes Betätigen der Spielsteuerung: Seite bleibt unvergrößert, Steuerung reagiert weiter', async ({ page }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await expect(page.getByTestId('action1')).toBeVisible({ timeout: 15_000 });
    await page.getByTestId('action1').tap(); // Einsteigen
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    const l = page.getByTestId('action1');
    for (let i = 0; i < 12; i++) await l.tap();
    const scale = await page.evaluate(() => window.visualViewport?.scale ?? 1);
    expect(scale).toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    expect((await snap(page)).mode).toBe('driving'); // L im Fahrzeug steigt nicht aus
    await page.getByTestId('action3').tap(); // E steigt aus
    await expect.poll(async () => (await snap(page)).mode).toBe('onFoot');
  });

  test('keine nativen Eingabefelder (kein Fokus-Zoom): Spiel und Aufgabenoverlay; vorhandene Felder müssten ≥ 16 px haben', async ({ page }) => {
    await openGame(page);
    // Prüfbereich: das Spiel bzw. das Aufgabenoverlay (die Testansicht selbst enthält Auswahlfelder der Entwicklungswerkzeuge).
    const check = (): Promise<{ count: number; small: number }> =>
      page.evaluate(() => {
        const scope = document.querySelector('[data-ov="root"]') ?? document;
        const els = [...scope.querySelectorAll('input, textarea, select, [contenteditable]:not([contenteditable="false"])')];
        return { count: els.length, small: els.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).length };
      });
    expect(await check()).toEqual({ count: 0, small: 0 });
    const fraction = pickAll((t) => t.answerType === 'fraction', 20)[0]!;
    await openTestView(page, taskQuery(fraction.generator, fraction.level, fraction.seed));
    await expect(ov(page, 'field-num')).toBeVisible();
    expect(await check()).toEqual({ count: 0, small: 0 });
    expect(await touchAction(page, '[data-ov="root"]')).toBe('manipulation');
    expect(await touchAction(page, '[data-ov="keypad"] button')).toBe('manipulation');
  });
});
