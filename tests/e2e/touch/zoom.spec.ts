// Issue #35: ungewollter Zoom auf dem iPad (Safari). Automatisch prüfbar sind nur die Schutzmaßnahmen (Gestenereignisse,
// Doppeltipp-Abbruch auf der Spielsteuerung, touch-action, keine nativen Eingabefelder); die tatsächliche Wirkung auf einem echten
// iPad ist damit NICHT nachgewiesen und bleibt ein verpflichtender physischer Test (TESTING.md).
import { expect, openGame, snap, teleport, teleportVehicle, test, withFrozenClock } from '../helpers';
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
    // ZH-R23: Die Meta sperrt den Zoom nicht (sonst wäre auch Lesen vergrößert unmöglich); viewport-fit=cover bleibt erhalten.
    expect(meta).toContain('viewport-fit=cover');
    expect(meta).not.toContain('user-scalable=no');
    expect(meta).not.toContain('maximum-scale');
    // Spielfläche und Steuerung: kein Zoom, kein Scrollen (none)
    for (const sel of ['#game', '#game canvas', '[data-testid="joystick"]', '[data-testid="action1"]', '[data-testid="menu-button"]']) {
      expect(await touchAction(page, sel), sel).toBe('none');
    }
    // Die Seite selbst (html, body) und die Lesekontexte sperren Pinch nicht: touch-action wird über alle Vorfahren geschnitten.
    for (const sel of ['html', 'body', '.menu-overlay']) {
      expect(await touchAction(page, sel), sel).not.toBe('none');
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

  /** Zeichnet je touchend auf, ob das Ereignis nach dem Zoom-Schutz abgebrochen (defaultPrevented) ist; Zuordnung über data-testid bzw. Tag. */
  const recordTouchEnds = (page: import('@playwright/test').Page): Promise<void> =>
    page.evaluate(() => {
      const w = window as unknown as { __ends: { target: string; prevented: boolean }[]; __endsInstalled?: boolean };
      w.__ends = [];
      if (w.__endsInstalled) return;
      w.__endsInstalled = true;
      document.addEventListener(
        'touchend',
        (e) => {
          const el = e.target as HTMLElement;
          w.__ends.push({ target: el.closest('[data-testid]')?.getAttribute('data-testid') ?? el.tagName.toLowerCase(), prevented: e.defaultPrevented });
        },
        { passive: true },
      );
    });
  const ends = (page: import('@playwright/test').Page): Promise<{ target: string; prevented: boolean }[]> =>
    page.evaluate(() => (window as unknown as { __ends: { target: string; prevented: boolean }[] }).__ends);
  /**
   * Zwei Tipps „unmittelbar nacheinander“: Die Uhr der Seite steht dabei still (`withFrozenClock`), damit die Latenz der Testwerkzeuge
   * das Zeitfenster des Doppeltipps nicht verfehlt. Das exakte Zeitfenster prüfen die Unit-Tests; hier geht es um die Wirkung am
   * echten Touch-Ereignis. Gibt zurück, ob der erste Tipp frei blieb und der zweite abgebrochen wurde.
   */
  const fastPairIsBlocked = async (page: import('@playwright/test').Page, tap: () => Promise<void>): Promise<boolean> => {
    await page.waitForTimeout(500); // frühere Tipps auf dasselbe Element liegen außerhalb des Zeitfensters (in WebKit sonst < 350 ms)
    await recordTouchEnds(page);
    await withFrozenClock(page, async () => {
      await tap();
      await tap();
    });
    const r = await ends(page);
    return r.length === 2 && !r[0]!.prevented && r[1]!.prevented;
  };
  /** Mittelpunkt eines Bedienelements; vorab lesen, damit zwischen schnellen Tipps keine Messung (Latenz) liegt. */
  const centreOf = async (page: import('@playwright/test').Page, testId: string): Promise<{ x: number; y: number }> => {
    const b = (await page.getByTestId(testId).boundingBox())!;
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  };

  test('Doppeltipp auf dasselbe Bedienelement wird abgebrochen (echte Touch-Tipps); langsames Tippen und Menü bleiben unberührt', async ({ page }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await expect(page.getByTestId('action1')).toBeVisible({ timeout: 15_000 });
    await page.getByTestId('action1').tap(); // Einsteigen; danach ist das HUD ruhig, damit die Tipps unten dicht aufeinander folgen
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await expect(page.getByTestId('action3')).toBeVisible();
    const l = await centreOf(page, 'action1');
    const tapL = (): Promise<void> => page.touchscreen.tap(l.x, l.y);
    expect(await fastPairIsBlocked(page, tapL), 'schneller zweiter Tipp auf dieselbe Taste abgebrochen').toBe(true);
    // Langsam (≥ 600 ms Abstand): nie abgebrochen, unabhängig von der Latenz.
    await page.waitForTimeout(600);
    await recordTouchEnds(page);
    await tapL();
    await page.waitForTimeout(600);
    await tapL();
    const slow = await ends(page);
    expect(slow.map((e) => e.prevented), `Tipps: ${JSON.stringify(slow)}`).toEqual([false, false]);
  });

  test('ZH-R20: die Berührungsziele der Aktionstasten bleiben beim Wechsel der Beschriftung bestehen (touchend erreicht den Zoom-Schutz)', async ({ page }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await expect(page.getByTestId('action1')).toBeVisible({ timeout: 15_000 });
    await page.getByTestId('action1').tap();
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await expect(page.getByTestId('action3')).toBeVisible();
    await page.evaluate(() => {
      const keep: Element[] = [];
      for (const id of ['action1', 'action2', 'action3']) keep.push(...document.querySelectorAll(`[data-testid="${id}"] > span`));
      (window as unknown as { __spans: Element[] }).__spans = keep;
    });
    // Beschriftungswechsel: Fahrt (L „Bremsen“, E gesperrt) und zurück in den Stillstand.
    await teleportVehicle(page, car.id, 300, 600, 0, 120);
    await expect(page.getByTestId('action1')).toContainText('Bremsen', { timeout: 10_000 });
    await expect(page.getByTestId('action3')).toHaveAttribute('aria-disabled', 'true');
    const r = await page.evaluate(() => {
      const spans = (window as unknown as { __spans: Element[] }).__spans;
      return { count: spans.length, connected: spans.filter((s) => s.isConnected).length };
    });
    // HUD-4: je Taste Tastenbuchstabe, Symbol und Beschriftung (3 × 3 Teilelemente).
    expect(r.count).toBe(9);
    expect(r.connected, 'Beschriftungselemente wurden nicht ersetzt').toBe(9);
  });

  test('ZH-R20: unabhängige Berührungen verschiedener Bedienelemente (Joystick, Taste) sind kein Doppeltipp', async ({ page }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await expect(page.getByTestId('action1')).toBeVisible({ timeout: 15_000 });
    const [j, a, m] = [await centreOf(page, 'joystick'), await centreOf(page, 'action1'), await centreOf(page, 'menu-button')];
    await recordTouchEnds(page);
    await page.touchscreen.tap(j.x, j.y);
    await page.touchscreen.tap(a.x, a.y);
    await page.touchscreen.tap(m.x, m.y); // Menü (click) wird nie abgebrochen
    const r = await ends(page);
    expect(r.map((e) => e.target), `Tipps: ${JSON.stringify(r)}`).toEqual(['joystick', 'action1', 'menu-button']);
    expect(r.map((e) => e.prevented), `Tipps: ${JSON.stringify(r)}`).toEqual([false, false, false]);
    await expect(page.getByTestId('menu')).toBeVisible();
  });

  test('ZH-R20: räumlich getrennte Tipps auf der Spielfläche sind kein Doppeltipp, nahe beieinanderliegende schon', async ({ page }) => {
    await openGame(page);
    const vp = page.viewportSize()!;
    const cx = vp.width / 2;
    const cy = vp.height / 2;
    await recordTouchEnds(page);
    await page.touchscreen.tap(cx - 150, cy);
    await page.touchscreen.tap(cx + 150, cy); // 300 px entfernt: nie ein Doppeltipp, auch bei beliebig kleiner Latenz
    const far = await ends(page);
    expect(far.map((e) => e.prevented), `Tipps: ${JSON.stringify(far)}`).toEqual([false, false]);
    await page.waitForTimeout(600);
    const near = (): Promise<void> => page.touchscreen.tap(cx, cy);
    expect(await fastPairIsBlocked(page, near), 'nahe beieinanderliegende schnelle Tipps abgebrochen').toBe(true);
  });

  test('schnelles wiederholtes Betätigen der Spielsteuerung: Seite bleibt unvergrößert, Steuerung reagiert weiter', async ({ page }) => {
    // 12 Tipps warten je auf stabile Frames; im iPad-Querformat 1366 × 1024 auf dem Software-WebGL-Runner reißt das die 30 s
    // regelmäßig (CI 17.12.2026: grün mit 21 s, sonst Abbruch beim Tippen). Dreifache Zeit, die Prüfung selbst bleibt unverändert.
    test.slow();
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
    // Einzige gewollte Ausnahme: das Codefeld „Spielstand laden“ auf dem Startbildschirm (SP-2), mit 16 px Schrift.
    const CODEFELD = '[data-testid="wa-laden-eingabe"]';
    const check = (): Promise<{ count: number; small: number }> =>
      page.evaluate((codefeld) => {
        const scope = document.querySelector('[data-ov="root"]') ?? document;
        const els = [...scope.querySelectorAll('input, textarea, select, [contenteditable]:not([contenteditable="false"])')].filter((e) => !e.matches(codefeld));
        return { count: els.length, small: els.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).length };
      }, CODEFELD);
    expect(await check()).toEqual({ count: 0, small: 0 });
    const codefeld = page.locator(CODEFELD);
    if ((await codefeld.count()) > 0) expect(await codefeld.evaluate((e) => parseFloat(getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(16);
    const fraction = pickAll((t) => t.answerType === 'fraction', 20)[0]!;
    await openTestView(page, taskQuery(fraction.generator, fraction.level, fraction.seed));
    await expect(ov(page, 'field-num')).toBeVisible();
    expect(await check()).toEqual({ count: 0, small: 0 });
    expect(await touchAction(page, '[data-ov="root"]')).toBe('manipulation');
    expect(await touchAction(page, '[data-ov="keypad"] button')).toBe('manipulation');
  });
});
