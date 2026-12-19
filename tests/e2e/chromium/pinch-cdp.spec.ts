// ZH-R23: Pinch-Zoom ist auf Spielwelt und Spielsteuerung gesperrt, in Lesekontexten (Menü, Charakterdialog, Aufgabenoverlay)
// aber möglich. Geprüft wird die tatsächliche Skalierungsänderung (`visualViewport.scale`) im Chromium-Mobilkontext mit einer
// echten Zweifingergeste: zwei Berührungspunkte über CDP `Input.dispatchTouchEvent`, die der Browser selbst als Pinch erkennt und
// gegen touch-action und Viewport-Meta prüft. Dazu je eine Positivkontrolle (die Harness zoomt auf einer neutralen Seite, der
// Lesekontext zoomt) und Negativkontrollen (Spielwelt, Spielsteuerung und eine Seite mit `maximum-scale` zoomen nicht).
// CSS-Abfragen ergänzen nur. Das echte Verhalten von Safari/iPadOS ist damit NICHT nachgewiesen (physischer iPad-Test erforderlich).
import type { Page } from '@playwright/test';
import { expect, openGame, snap, teleport, test } from '../helpers';

test.use({ isMobile: true, hasTouch: true });

const scaleOf = (page: Page): Promise<number> => page.evaluate(() => window.visualViewport?.scale ?? 1);

/** Echte Zweifinger-Spreizgeste (zwei Berührungspunkte, 16 Schritte) um (x, y). Endabstand ca. 5-mal der Startabstand. */
async function pinch(page: Page, x: number, y: number, from = 40, to = 260): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', d: number): Promise<unknown> =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x: x - d / 2, y, id: 1 }, { x: x + d / 2, y, id: 2 }],
    });
  try {
    await send('touchStart', from);
    const steps = 16;
    for (let i = 1; i <= steps; i++) {
      await send('touchMove', from + ((to - from) * i) / steps);
      await page.waitForTimeout(16);
    }
    await send('touchEnd', to);
    await page.waitForTimeout(400);
  } finally {
    await cdp.detach();
  }
}

const centre = (page: Page): { x: number; y: number } => {
  const vp = page.viewportSize()!;
  return { x: Math.round(vp.width / 2), y: Math.round(vp.height / 2) };
};

async function centreOf(page: Page, selector: string): Promise<{ x: number; y: number }> {
  const b = (await page.locator(selector).first().boundingBox())!;
  return { x: Math.round(b.x + b.width / 2), y: Math.round(b.y + b.height / 2) };
}

/** Schnittmenge der touch-action-Werte aller Vorfahren (so wertet der Browser sie aus). Nur zur Ergänzung, kein Nachweis. */
const effectiveTouchAction = (page: Page, selector: string): Promise<string[]> =>
  page.evaluate((sel) => {
    const all = new Set(['pan-x', 'pan-y', 'pinch-zoom']);
    for (let el: Element | null = document.querySelector(sel); el; el = el.parentElement) {
      const v = getComputedStyle(el).touchAction.split(/\s+/).filter(Boolean);
      if (v.includes('none')) return [];
      if (v.includes('manipulation')) continue;
      const allowed = v.includes('auto') ? null : new Set(v);
      if (allowed) for (const f of [...all]) if (!allowed.has(f)) all.delete(f);
    }
    return [...all];
  }, selector);

async function openTeacherDialog(page: Page): Promise<void> {
  await openGame(page);
  const p = (await snap(page)).providers.find((q) => q.kind === 'teacher')!;
  await teleport(page, p.x, p.y + 20);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await page.getByTestId('action1').tap();
  await expect(page.getByTestId('dialog')).toBeVisible();
}

/** Die bis HEAD `8220379` gültige Regel (ZH-R26): sperrte Gesten auf allen Schaltflächen in #hud, auch in den Lesekontexten. */
const OLD_HUD_BUTTON_RULE = '#hud button { touch-action: none; }';

/** Nur für den Test: setzt die Skalierung per CDP auf 1 zurück. Das ist KEINE Entzoomung durch die App (Safari: nur iPad-Test). */
async function cdpResetScale(page: Page): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  try {
    await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1 });
  } finally {
    await cdp.detach();
  }
  await expect.poll(() => scaleOf(page), { timeout: 10_000 }).toBeLessThanOrEqual(1.01);
}

/** Echte Einfinger-Wischgeste (CDP-Touch) von (x, y) um dy nach oben; der Browser entscheidet über Scrollen gemäß touch-action. */
async function swipeUp(page: Page, x: number, y: number, dy: number): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', yy: number): Promise<unknown> =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: yy, id: 1 }] });
  try {
    await send('touchStart', y);
    const steps = 12;
    for (let i = 1; i <= steps; i++) {
      await send('touchMove', y - (dy * i) / steps);
      await page.waitForTimeout(16);
    }
    await send('touchEnd', y - dy);
    await page.waitForTimeout(400);
  } finally {
    await cdp.detach();
  }
}

async function openTaskOverlay(page: Page): Promise<void> {
  await openTeacherDialog(page);
  await page.getByTestId('dialog-accept').tap();
  await expect(page.locator('[data-ov="root"]')).toHaveCount(1);
  await expect(page.locator('[data-ov="keypad"] .gma-ov-key').first()).toBeVisible();
}

/** Pinch mit Gestenstart auf dem Element (beide Finger beginnen innerhalb seiner Fläche). */
async function pinchOn(page: Page, selector: string): Promise<void> {
  // Das Element muss frei im Bild liegen: das Rechner-Tastenfeld (BR-E2) ist höher; bei 375 px Höhe läge die Taste sonst
  // unter dem haftenden Bereich „Antwort prüfen“. Daher an den oberen Rand der Spalte scrollen.
  await page.locator(selector).first().evaluate((el) => el.scrollIntoView({ block: 'start' }));
  const b = (await page.locator(selector).first().boundingBox())!;
  const from = Math.max(8, Math.min(30, b.width - 16));
  await pinch(page, Math.round(b.x + b.width / 2), Math.round(b.y + b.height / 2), from, from + 220);
}

/** Interaktive Elemente eines Lesekontexts, deren touch-action-Schnittmenge Pinch und vertikales Scrollen sperrt. */
const blockedInteractive = (page: Page, root: string): Promise<string[]> =>
  page.evaluate((sel) => {
    const out: string[] = [];
    const scope = document.querySelector(sel);
    if (!scope) return ['(Lesekontext fehlt)'];
    const items = scope.querySelectorAll('button, [role], [tabindex], [data-key], [data-ov^="field"]');
    for (const item of Array.from(items)) {
      const all = new Set(['pan-y', 'pinch-zoom']);
      for (let el: Element | null = item; el; el = el.parentElement) {
        const v = getComputedStyle(el).touchAction.split(/\s+/).filter(Boolean);
        if (v.includes('none')) { all.clear(); break; }
        if (v.includes('auto') || v.includes('manipulation')) continue;
        for (const f of [...all]) if (!v.includes(f)) all.delete(f);
      }
      if (all.size < 2) out.push(`${item.tagName.toLowerCase()}.${(item as HTMLElement).className}[${item.getAttribute('data-ov') ?? item.getAttribute('data-testid') ?? item.getAttribute('data-key') ?? ''}]`);
    }
    return out;
  }, root);

test.describe('ZH-R23: Pinch nur in Lesekontexten (echte Zweifingergeste, Chromium-Mobilkontext)', () => {
  test.describe.configure({ timeout: 120_000 });

  test('Positivkontrolle der Harness: eine neutrale Seite zoomt, eine mit maximum-scale nicht', async ({ page }) => {
    const html = (meta: string): string =>
      `<!doctype html><html><head><meta name="viewport" content="${meta}"></head><body style="margin:0"><p style="font-size:40px">Text</p></body></html>`;
    await page.setContent(html('width=device-width, initial-scale=1.0'));
    await pinch(page, 590, 400);
    expect(await scaleOf(page), 'neutrale Seite muss zoomen, sonst ist die Harness wirkungslos').toBeGreaterThan(1.3);
    await page.setContent(html('width=device-width, initial-scale=1.0, maximum-scale=1.0'));
    await pinch(page, 590, 400);
    expect(await scaleOf(page)).toBeLessThanOrEqual(1.01);
  });

  test('Spielwelt: Pinch ändert die Skalierung nicht', async ({ page }) => {
    await openGame(page);
    const c = centre(page);
    await pinch(page, c.x, c.y);
    expect(await scaleOf(page)).toBeLessThanOrEqual(1.01);
  });

  test('Spielsteuerung: Pinch auf dem Joystick ändert die Skalierung nicht', async ({ page }) => {
    await openGame(page);
    const j = await centreOf(page, '[data-testid="joystick"]');
    await pinch(page, j.x, j.y, 30, 120);
    expect(await scaleOf(page)).toBeLessThanOrEqual(1.01);
  });

  test('Menü: Pinch vergrößert (Positivkontrolle); danach ist die Welt weiter gesperrt', async ({ page }) => {
    await openGame(page);
    await page.getByTestId('menu-button').tap();
    await expect(page.getByTestId('menu')).toBeVisible();
    expect(await effectiveTouchAction(page, '[data-testid="menu"]')).toEqual(expect.arrayContaining(['pan-y', 'pinch-zoom']));
    const c = await centreOf(page, '[data-testid="menu"] h2');
    await pinch(page, c.x, c.y);
    await expect.poll(() => scaleOf(page), { timeout: 10_000 }).toBeGreaterThan(1.3);
    // Die Rückstellung per Viewport-Meta greift in Chromium nicht (nur in Safari prüfbar, siehe iPad-Test). Die Ansicht wird daher
    // nur für den Test per CDP zurückgesetzt (keine Entzoomung durch die App); geprüft wird, dass die Welt weiter gesperrt ist.
    await page.evaluate(() => (document.querySelector('[data-testid="menu-resume"]') as HTMLElement).click());
    await expect(page.getByTestId('menu')).toBeHidden();
    await cdpResetScale(page);
    const w = centre(page);
    await pinch(page, w.x, w.y);
    expect(await scaleOf(page)).toBeLessThanOrEqual(1.01);
  });

  test('Charakterdialog: Pinch vergrößert (Positivkontrolle)', async ({ page }) => {
    await openTeacherDialog(page);
    expect(await effectiveTouchAction(page, '[data-testid="dialog"]')).toEqual(expect.arrayContaining(['pan-y', 'pinch-zoom']));
    const c = await centreOf(page, '[data-testid="dialog-title"]');
    await pinch(page, c.x, c.y);
    await expect.poll(() => scaleOf(page), { timeout: 10_000 }).toBeGreaterThan(1.3);
  });

  test('Aufgabenoverlay: Pinch vergrößert (Positivkontrolle); nach dem Schließen ist die Spielwelt weiter gesperrt', async ({ page }) => {
    await openTaskOverlay(page);
    for (const sel of ['.gma-ov-left', '.gma-ov-right']) {
      expect(await effectiveTouchAction(page, sel), sel).toEqual(expect.arrayContaining(['pan-y', 'pinch-zoom']));
    }
    const c = await centreOf(page, '.gma-ov-left');
    await pinch(page, c.x, c.y);
    await expect.poll(() => scaleOf(page), { timeout: 10_000 }).toBeGreaterThan(1.3);
    // ZH-R27: Overlay schließen (Abbruch mit Bestätigung), Skalierung NUR für den Test per CDP zurücksetzen (keine Aussage über
    // die Entzoomung in Safari), dann muss die Spielwelt weiterhin keinen Pinch zulassen.
    await page.evaluate(() => (document.querySelector('[data-ov="abort"]') as HTMLElement).click());
    await page.evaluate(() => (document.querySelector('[data-ov="confirm-abort"]') as HTMLElement).click());
    await expect(page.locator('[data-ov="root"]')).toHaveCount(0);
    await cdpResetScale(page);
    const w = centre(page);
    await pinch(page, w.x, w.y);
    expect(await scaleOf(page)).toBeLessThanOrEqual(1.01);
  });
});

test.describe('ZH-R26: Gesten ab Schaltflächen der Lesekontexte, Sperre nur auf der Spielsteuerung (echte CDP-Gesten)', () => {
  test.describe.configure({ timeout: 120_000 });

  test('Menü: Pinch mit Gestenstart auf „Weiterspielen“ vergrößert; die Simulation bleibt pausiert; Tippen bedient weiter', async ({ page }) => {
    await openGame(page);
    await page.getByTestId('menu-button').tap();
    await expect(page.getByTestId('menu')).toBeVisible();
    const steps = (await snap(page)).simSteps;
    await pinchOn(page, '[data-testid="menu-resume"]');
    await expect.poll(() => scaleOf(page), { timeout: 10_000 }).toBeGreaterThan(1.3);
    // Ergänzend (CSS-Abfrage, kein Nachweis): kein interaktives Element des Lesekontexts sperrt Pinch oder vertikales Scrollen.
    expect(await blockedInteractive(page, '[data-testid="menu"]')).toEqual([]);
    const s = await snap(page);
    expect(s.paused).toBe(true);
    expect(s.simSteps, 'keine Simulationsschritte während des Lesekontexts').toBe(steps);
    await expect(page.getByTestId('menu')).toBeVisible(); // die Geste hat die Schaltfläche nicht ausgelöst
    await cdpResetScale(page);
    await page.getByTestId('menu-resume').tap();
    await expect(page.getByTestId('menu')).toBeHidden();
  });

  test('Charakterdialog: Pinch mit Gestenstart auf „Schließen“ vergrößert; pausiert; Schließen per Tippen funktioniert', async ({ page }) => {
    await openTeacherDialog(page);
    const steps = (await snap(page)).simSteps;
    await pinchOn(page, '[data-testid="dialog-close"]');
    await expect.poll(() => scaleOf(page), { timeout: 10_000 }).toBeGreaterThan(1.3);
    // Ergänzend (CSS-Abfrage, kein Nachweis): kein interaktives Element des Lesekontexts sperrt Pinch oder vertikales Scrollen.
    expect(await blockedInteractive(page, '[data-testid="dialog"]')).toEqual([]);
    expect((await snap(page)).simSteps).toBe(steps);
    await expect(page.getByTestId('dialog')).toBeVisible();
    await cdpResetScale(page);
    await page.getByTestId('dialog-close').tap();
    await expect(page.getByTestId('dialog')).toBeHidden();
  });

  test('Aufgabenoverlay: Pinch mit Gestenstart auf einer Tastaturtaste vergrößert; pausiert; Taste bedient weiter', async ({ page }) => {
    await openTaskOverlay(page);
    const steps = (await snap(page)).simSteps;
    await pinchOn(page, '[data-ov="keypad"] [data-key="1"]');
    await expect.poll(() => scaleOf(page), { timeout: 10_000 }).toBeGreaterThan(1.3);
    // Ergänzend (CSS-Abfrage, kein Nachweis): kein interaktives Element des Lesekontexts sperrt Pinch oder vertikales Scrollen.
    expect(await blockedInteractive(page, '[data-ov="root"]')).toEqual([]);
    expect((await snap(page)).simSteps).toBe(steps);
    await cdpResetScale(page);
    const fields = page.locator('[data-ov="root"] .gma-ov-field-text');
    const before = (await fields.allTextContents()).join('|');
    expect(before, 'die Geste hat keine Taste ausgelöst').not.toContain('1');
    await page.locator('[data-ov="keypad"] [data-key="1"]').tap();
    await expect.poll(async () => (await fields.allTextContents()).join('|')).toContain('1');
  });

  test('Aufgabenoverlay bei 850 × 375: vertikales Touch-Scrollen ab einer Aufgabentaste', async ({ page }) => {
    await page.setViewportSize({ width: 850, height: 375 });
    await openTaskOverlay(page);
    const key = page.locator('[data-ov="keypad"] [data-key="5"]');
    const col = await key.evaluate((el) => {
      const c = el.closest('.gma-ov-left, .gma-ov-right') as HTMLElement;
      c.scrollTop = 0;
      return { cls: c.className, room: c.scrollHeight - c.clientHeight };
    });
    expect(col.room, `Spalte ${col.cls} muss scrollbar sein`).toBeGreaterThan(40);
    await key.scrollIntoViewIfNeeded();
    const before = await key.evaluate((el) => (el.closest('.gma-ov-left, .gma-ov-right') as HTMLElement).scrollTop);
    const b = (await key.boundingBox())!;
    await swipeUp(page, Math.round(b.x + b.width / 2), Math.round(b.y + b.height / 2), Math.min(120, Math.round(b.y - 10)));
    const after = await key.evaluate((el) => (el.closest('.gma-ov-left, .gma-ov-right') as HTMLElement).scrollTop);
    expect(after - before, `scrollTop vorher ${before}, nachher ${after}`).toBeGreaterThan(20);
  });

  test('Spielsteuerung bleibt gesperrt: Pinch auf Menüknopf und Fahrzeugtaste ändert die Skalierung nicht', async ({ page }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await expect(page.getByTestId('action1')).toBeVisible({ timeout: 15_000 });
    expect(await effectiveTouchAction(page, '[data-testid="action1"]')).toEqual([]);
    expect(await effectiveTouchAction(page, '[data-testid="menu-button"]')).toEqual([]);
    expect(await effectiveTouchAction(page, '[data-testid="joystick"]')).toEqual([]);
    await pinchOn(page, '[data-testid="action1"]');
    expect(await scaleOf(page)).toBeLessThanOrEqual(1.01);
    await pinchOn(page, '[data-testid="menu-button"]');
    expect(await scaleOf(page)).toBeLessThanOrEqual(1.01);
  });

  test('Negativkontrolle: mit der alten Regel `#hud button { touch-action: none }` scheitern Pinch und Scrollen ab Schaltflächen', async ({ page }) => {
    await page.setViewportSize({ width: 850, height: 375 });
    await openTaskOverlay(page);
    await page.addStyleTag({ content: OLD_HUD_BUTTON_RULE });
    expect((await blockedInteractive(page, '[data-ov="root"]')).length).toBeGreaterThan(0);
    await pinchOn(page, '[data-ov="keypad"] [data-key="1"]');
    expect(await scaleOf(page), 'Pinch ab Taste mit alter Regel').toBeLessThanOrEqual(1.01);
    const key = page.locator('[data-ov="keypad"] [data-key="5"]');
    await key.evaluate((el) => { (el.closest('.gma-ov-left, .gma-ov-right') as HTMLElement).scrollTop = 0; });
    await key.scrollIntoViewIfNeeded();
    const before = await key.evaluate((el) => (el.closest('.gma-ov-left, .gma-ov-right') as HTMLElement).scrollTop);
    const b = (await key.boundingBox())!;
    await swipeUp(page, Math.round(b.x + b.width / 2), Math.round(b.y + b.height / 2), Math.min(120, Math.round(b.y - 10)));
    const after = await key.evaluate((el) => (el.closest('.gma-ov-left, .gma-ov-right') as HTMLElement).scrollTop);
    expect(after - before, 'Scrollen ab Taste mit alter Regel').toBeLessThanOrEqual(2);
  });
});
