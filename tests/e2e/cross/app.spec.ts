// Browserübergreifende Tests (Chromium und WebKit): nur Standard-APIs (Tastatur, Tippen, evaluate).
// Kein CDP, keine Chromium-Flags. Läuft gegen den instrumentierten E2E-Build.
import { destroyGame, expect, frames, openGame, restartGame, simWait, snap, teleport, test } from '../helpers';

const NEUTRAL = { axisX: 0, axisY: 0, action1Held: false, action2Held: false };

test.describe('Start, Layout und HUD', () => {
  test('startet ohne Fehler, rendert Canvas und zeigt die Grund-HUD', async ({ page }) => {
    const errors = await openGame(page);
    await expect(page.locator('#game canvas')).toBeVisible();
    await expect(page.getByTestId('world-label')).toContainText('Diedorf (Testkarte)');
    await expect(page.getByTestId('world-label')).toContainText('Prototyp');
    await expect(page.getByTestId('minimap')).toBeVisible();
    await expect(page.getByTestId('menu-button')).toBeVisible();
    await expect(page.getByTestId('action1')).toBeHidden();
    await expect(page.getByTestId('action2')).toBeHidden();
    const s = await snap(page);
    expect(s.mode).toBe('onFoot');
    expect(s.zoom).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });

  test('Canvas ist nicht leer (Welt wird gezeichnet)', async ({ page }) => {
    await openGame(page);
    await expect
      .poll(async () => (await page.locator('#game canvas').screenshot()).length, { timeout: 10_000 })
      .toBeGreaterThan(3000); // einfarbige Fläche wäre winzig
  });

  test('Zoom bleibt fest, auch bei Bewegung', async ({ page, keys }) => {
    await openGame(page);
    const z0 = (await snap(page)).zoom;
    await keys.hold('KeyD', 0.5);
    expect((await snap(page)).zoom).toBe(z0);
  });

  test('Minimap-Zeichenfläche enthält Kartenfarben', async ({ page }) => {
    await openGame(page);
    const colors = await page.getByTestId('minimap').evaluate((c: HTMLCanvasElement) => {
      const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
      const set = new Set<number>();
      for (let i = 0; i < d.length; i += 4 * 17) set.add((d[i]! << 16) | (d[i + 1]! << 8) | d[i + 2]!);
      return set.size;
    });
    expect(colors).toBeGreaterThan(3);
  });
});

test.describe('Tastatursteuerung', () => {
  for (const [name, key, dx, dy] of [
    ['D', 'KeyD', 1, 0],
    ['A', 'KeyA', -1, 0],
    ['W', 'KeyW', 0, -1],
    ['S', 'KeyS', 0, 1],
    ['Pfeil rechts', 'ArrowRight', 1, 0],
    ['Pfeil oben', 'ArrowUp', 0, -1],
  ] as const) {
    test(`${name} bewegt die Spielfigur`, async ({ page, keys }) => {
      await openGame(page);
      const a = (await snap(page)).player;
      await keys.hold(key, 0.4);
      const b = (await snap(page)).player;
      expect((b.x - a.x) * dx + (b.y - a.y) * dy).toBeGreaterThan(15);
    });
  }

  test('diagonale Bewegung und Stillstand nach Loslassen', async ({ page, keys }) => {
    await openGame(page);
    const start = (await snap(page)).player;
    await keys.hold(['KeyD', 'KeyS'], 0.4);
    const a = await snap(page);
    expect(a.player.x).toBeGreaterThan(start.x + 15);
    expect(a.player.y).toBeGreaterThan(start.y + 15);
    await simWait(page, 0.3);
    expect((await snap(page)).player).toEqual(a.player);
    expect(a.input).toMatchObject(NEUTRAL);
  });
});

test.describe('Eingabe-Reset (GMA-P1-01)', () => {
  test('Fokusverlust: D halten, Blur, D-keyup entfällt, S kurz drücken – keine Bewegung nach rechts', async ({ page, keys }) => {
    await openGame(page);
    await keys.down('KeyD');
    const start = (await snap(page)).player;
    await expect.poll(async () => (await snap(page)).player.x, { timeout: 15_000 }).toBeGreaterThan(start.x + 5);

    await page.evaluate(() => window.dispatchEvent(new Event('blur'))); // KEIN keyup für D
    const afterBlur = await snap(page);
    expect(afterBlur.input).toMatchObject(NEUTRAL);

    await keys.down('KeyS');
    await expect.poll(async () => (await snap(page)).player.y, { timeout: 15_000 }).toBeGreaterThan(afterBlur.player.y + 5);
    await keys.up('KeyS');
    const afterTap = await snap(page);
    expect(afterTap.player.x).toBeCloseTo(afterBlur.player.x, 3); // D ist nicht wieder aktiv geworden
    expect(afterTap.input).toMatchObject(NEUTRAL);

    await simWait(page, 0.4);
    const rest = await snap(page);
    expect(rest.player).toEqual(afterTap.player); // neutral bleibt neutral
    expect(rest.input).toMatchObject(NEUTRAL);
  });

  test('Fahrzeugsteuerung: nach Blur wirken Gas (W) und Lenkung nicht fort', async ({ page, keys }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await keys.tap('KeyE');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');

    await keys.down('KeyW');
    await keys.down('KeyD');
    await expect.poll(async () => (await snap(page)).input.action2Held).toBe(true);
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 15_000 }).toBeGreaterThan(20);
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    expect((await snap(page)).input).toMatchObject(NEUTRAL);

    // Neue Eingabe: nur Lenken. Gas (W) darf nicht mehr wirken → Fahrzeug rollt aus.
    await keys.down('KeyA');
    await keys.up('KeyA');
    await expect.poll(async () => Math.abs((await snap(page)).vehicles[0]!.speed), { timeout: 15_000 }).toBeLessThan(1);
    expect((await snap(page)).input).toMatchObject(NEUTRAL);
  });

  test('Menü-Pause: gehaltene Taste (kein keyup) bewegt die Figur nach dem Weiterspielen nicht', async ({ page, keys }) => {
    await openGame(page);
    await keys.down('KeyD'); // bleibt während Pause und Fortsetzen physisch gedrückt
    await simWait(page, 0.2);
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu')).toBeVisible();
    expect((await snap(page)).input).toMatchObject({ ...NEUTRAL, locked: true });
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu')).toBeHidden();

    const a = (await snap(page)).player;
    await simWait(page, 0.4);
    expect((await snap(page)).player).toEqual(a); // D ist verloren (laut Spezifikation neu zu drücken)
    await keys.up('KeyD');
    await keys.hold('KeyD', 0.3); // neu gedrückt → bewegt wieder
    expect((await snap(page)).player.x).toBeGreaterThan(a.x + 10);
  });

  test('visibilitychange: Verbergen pausiert und setzt zurück; Rückkehr bewegt nichts', async ({ page, keys }) => {
    await openGame(page);
    await keys.down('KeyD');
    await simWait(page, 0.2);
    const setHidden = (hidden: boolean): Promise<void> =>
      page.evaluate((h) => {
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
        document.dispatchEvent(new Event('visibilitychange'));
      }, hidden);

    await setHidden(true);
    expect((await snap(page)).paused).toBe(true);
    expect((await snap(page)).input).toMatchObject(NEUTRAL);
    await setHidden(false); // Rückkehr: Menü bleibt offen, Eingaben bleiben neutral
    expect((await snap(page)).input).toMatchObject(NEUTRAL);
    await page.getByTestId('menu-resume').click();
    const a = (await snap(page)).player;
    await simWait(page, 0.4);
    expect((await snap(page)).player).toEqual(a);
    await keys.up('KeyD');
  });

  test('während der Pause bewegt keine Taste die Spielfigur', async ({ page, keys }) => {
    await openGame(page);
    await page.keyboard.press('Escape');
    const a = await snap(page);
    expect(a.paused).toBe(true);
    for (const key of ['KeyD', 'KeyS', 'ArrowRight', 'KeyE']) await keys.tap(key);
    await keys.down('KeyD');
    await frames(page, 15);
    await keys.up('KeyD');
    const b = await snap(page);
    expect(b.player).toEqual(a.player);
    expect(b.simSteps).toBe(a.simSteps);
    expect(b.input).toMatchObject({ ...NEUTRAL, locked: true });
  });
});

test.describe('Menü und Tastaturfokus (GMA-P1-08)', () => {
  const activeTestId = (page: import('@playwright/test').Page): Promise<string | null> =>
    page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? null);

  test('Menü mit Enter öffnen: Fokus auf „Weiterspielen“; Enter schließt und gibt den Fokus zurück', async ({ page }) => {
    await openGame(page);
    await page.getByTestId('menu-button').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('menu')).toBeVisible();
    await expect(page.getByTestId('menu-resume')).toBeFocused();
    expect((await snap(page)).paused).toBe(true);

    await page.keyboard.press('Enter');
    await expect(page.getByTestId('menu')).toBeHidden();
    await expect(page.getByTestId('menu-button')).toBeFocused();
    expect((await snap(page)).paused).toBe(false);
  });

  test('Tab und Shift+Tab bleiben im Dialog; der Hintergrund ist inert', async ({ page }) => {
    await openGame(page);
    await page.getByTestId('menu-button').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('menu-resume')).toBeFocused();
    // Fokussierbare Elemente des Menüs in DOM-Reihenfolge (u. a. Lizenzlink und „Weiterspielen“); Tab läuft zyklisch darin
    const reihenfolge = await page.evaluate(() =>
      // Ausgeblendete Bereiche (z. B. der Spielstandscode vor „Spielstand sichern“, SP-2) zählen nicht.
      [...document.querySelectorAll<HTMLElement>('[data-testid="menu"] button:not([disabled]), [data-testid="menu"] [href]')]
        .filter((e) => !e.closest('[hidden]'))
        .map((e) => e.dataset['testid'] ?? ''),
    );
    expect(reihenfolge).toContain('menu-resume');
    expect(reihenfolge.length).toBeGreaterThan(1);
    let i = reihenfolge.indexOf('menu-resume');
    for (const combo of ['Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Tab', ...reihenfolge.map(() => 'Tab'), ...reihenfolge.map(() => 'Shift+Tab')]) {
      await page.keyboard.press(combo);
      i = (i + (combo === 'Tab' ? 1 : -1) + reihenfolge.length) % reihenfolge.length;
      expect(await activeTestId(page), combo).toBe(reihenfolge[i]);
    }
    const inertCount = await page.evaluate(
      () => [...document.querySelectorAll('#hud > *')].filter((e) => (e as HTMLElement).inert).length,
    );
    expect(inertCount).toBeGreaterThan(0);
    expect(await page.evaluate(() => (document.querySelector('[data-testid="menu"]') as HTMLElement).inert)).toBe(false);
  });

  test('Escape schließt das Menü, der vorherige Fokus kehrt zurück; Escape öffnet es wieder', async ({ page }) => {
    await openGame(page);
    await page.getByTestId('menu-button').focus();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu')).toBeVisible();
    await expect(page.getByTestId('menu-resume')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu')).toBeHidden();
    await expect(page.getByTestId('menu-button')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu')).toBeVisible();
  });

  test('ohne vorherigen Fokus: Escape öffnet/schließt; nach dem Schließen ist kein Menüelement fokussiert', async ({ page }) => {
    await openGame(page);
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu-resume')).toBeFocused();
    await page.keyboard.press('Escape');
    expect(await activeTestId(page)).not.toBe('menu-resume');
  });

  test('Keine Bewegung der Spielfigur bei geöffnetem Menü (Tastatur, Tab, Enter)', async ({ page, keys }) => {
    await openGame(page);
    await page.getByTestId('menu-button').focus();
    await page.keyboard.press('Enter');
    const a = await snap(page);
    for (const k of ['KeyD', 'KeyS', 'ArrowRight', 'Tab', 'KeyE']) await keys.tap(k);
    await keys.down('KeyD');
    await frames(page, 15);
    await keys.up('KeyD');
    const b = await snap(page);
    expect(b.player).toEqual(a.player);
    expect(b.paused).toBe(true);
    // Tab hat den Fokus innerhalb des Menüs weitergereicht (Fokusfalle), nie in den Hintergrund
    expect(await page.evaluate(() => !!document.activeElement?.closest('[data-testid="menu"]'))).toBe(true);
  });

  test('Menü ist als modaler Dialog ausgezeichnet', async ({ page }) => {
    await openGame(page);
    const attrs = await page.locator('[data-testid="menu"] .menu-panel').evaluate((el) => ({
      role: el.getAttribute('role'),
      modal: el.getAttribute('aria-modal'),
      label: document.getElementById(el.getAttribute('aria-labelledby') ?? '')?.textContent,
    }));
    expect(attrs).toEqual({ role: 'dialog', modal: 'true', label: 'Menü' });
  });

  test('Menüschaltfläche (Zeiger) öffnet das Menü; „Weiterspielen“ per Klick setzt fort', async ({ page, keys }) => {
    await openGame(page);
    await page.getByTestId('menu-button').click();
    await expect(page.getByTestId('menu')).toBeVisible();
    await page.getByTestId('menu-resume').click();
    await expect(page.getByTestId('menu')).toBeHidden();
    const a = (await snap(page)).player;
    await keys.hold('KeyD', 0.3);
    expect((await snap(page)).player.x).toBeGreaterThan(a.x + 10);
  });
});

test.describe('Lebenszyklus und Listener (GMA-P1-09)', () => {
  /** Zählt aktive Listener der spielrelevanten Typen auf window/document (vor dem Seitenstart installiert). */
  const instrument = async (page: import('@playwright/test').Page): Promise<void> => {
    await page.addInitScript(() => {
      const TYPES = ['keydown', 'keyup', 'blur', 'visibilitychange', 'resize'];
      const registered = new Map<string, Set<unknown>>();
      const label = (t: EventTarget, type: string): string | null =>
        TYPES.includes(type) && (t === window || t === document) ? `${t === window ? 'window' : 'document'}:${type}` : null;
      const add = EventTarget.prototype.addEventListener;
      const remove = EventTarget.prototype.removeEventListener;
      EventTarget.prototype.addEventListener = function (this: EventTarget, type: string, fn: never, opts?: never) {
        const k = label(this, type);
        if (k && fn) registered.set(k, (registered.get(k) ?? new Set()).add(fn));
        return add.call(this, type, fn, opts);
      };
      EventTarget.prototype.removeEventListener = function (this: EventTarget, type: string, fn: never, opts?: never) {
        const k = label(this, type);
        if (k && fn) registered.get(k)?.delete(fn);
        return remove.call(this, type, fn, opts);
      };
      (window as unknown as { __listeners: () => Record<string, number> }).__listeners = () =>
        Object.fromEntries([...registered].map(([k, set]) => [k, set.size]).filter(([, n]) => n !== 0));
    });
  };
  const listeners = (page: import('@playwright/test').Page): Promise<Record<string, number>> =>
    page.evaluate(() => (window as unknown as { __listeners: () => Record<string, number> }).__listeners());

  test('Escape löst nach Beenden und Neustart genau einen Pausewechsel aus', async ({ page }) => {
    await openGame(page);
    await restartGame(page);
    await expect.poll(async () => (await snap(page)).simSteps).toBeGreaterThan(0);
    const before = (await snap(page)).pauseChanges;
    await page.keyboard.press('Escape');
    expect((await snap(page)).pauseChanges - before).toBe(1);
    expect((await snap(page)).paused).toBe(true);
    await page.keyboard.press('Escape');
    expect((await snap(page)).pauseChanges - before).toBe(2);
    expect((await snap(page)).paused).toBe(false);
    // Mehrfach neu starten: weiterhin genau ein Wechsel pro Tastendruck.
    await restartGame(page);
    await restartGame(page);
    // Zustandsbasiert warten, bis das neu gestartete Spiel läuft (Szene erzeugt, Listener angemeldet); sonst trifft Escape
    // ein noch im Aufbau befindliches Spiel (0 Wechsel) bzw. zählt eine noch nicht abgeschlossene Zwischeninstanz.
    await expect.poll(async () => (await snap(page)).simSteps).toBeGreaterThan(0);
    const mid = (await snap(page)).pauseChanges;
    await page.keyboard.press('Escape');
    expect((await snap(page)).pauseChanges - mid).toBe(1);
  });

  test('Beenden entfernt alle eigenen globalen Listener und das HUD; Neustart fügt keine doppelten hinzu', async ({ page }) => {
    await instrument(page);
    await openGame(page);
    const windowOnly = (l: Record<string, number>): Record<string, number> =>
      Object.fromEntries(Object.entries(l).filter(([k]) => k.startsWith('window:')));
    const first = windowOnly(await listeners(page));
    expect(Object.keys(first).length).toBeGreaterThan(0); // keydown, keyup, blur, resize

    await destroyGame(page);
    // Eigene Listener und HUD sind sofort weg (nicht erst im nächsten Phaser-Frame). Phasers eigener
    // window-resize-Handler (ScaleManager) wird von Phaser selbst im Folgeframe entfernt → hier ausgenommen.
    const immediate = windowOnly(await listeners(page));
    for (const key of ['window:keydown', 'window:keyup', 'window:blur']) expect(immediate[key] ?? 0, key).toBe(0);
    expect(immediate['window:resize'] ?? 0).toBeLessThanOrEqual(1);
    await expect(page.locator('#hud > *')).toHaveCount(0);
    // Phasers Aufräumen im Folgeframe: danach ist alles weg, auch die Canvas.
    await expect.poll(async () => windowOnly(await listeners(page))).toEqual({});
    await expect(page.locator('#game canvas')).toHaveCount(0);

    for (let i = 0; i < 3; i++) {
      await restartGame(page);
      await expect.poll(async () => (await snap(page)).simSteps).toBeGreaterThan(0);
      expect(windowOnly(await listeners(page))).toEqual(first);
    }
    // Menü, Anbieterdialog (GAME-03), Abenteuerbuch (SP-4) und Zwischendialog der Spezialmissionen (SM-E4): je ein Overlay,
    // nach Neustarts nie mehr.
    await expect(page.locator('.menu-overlay')).toHaveCount(4);
    await expect(page.locator('#game canvas')).toHaveCount(1);

    // document:visibilitychange: Phaser 3.90 (VisibilityHandler) entfernt seinen eigenen Handler nie
    // (Upstream, harmlos). Ob unser Handler abgebaut ist, zeigt das Verhalten: genau ein Pausewechsel.
    const before = (await snap(page)).pauseChanges;
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect((await snap(page)).pauseChanges - before).toBe(1);
  });
});
