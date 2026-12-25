// GRAFIK-06 – Startbildschirm mit Weltenauswahl (Chromium und WebKit, Desktop und iPad-Emulation).
import { expect, openGame, snap, test, waehleWelt1 } from '../helpers';
import type { Page } from '@playwright/test';
import { discoverTeacher, emptyProgress, encodeProgress } from '../../../src/progress';

type Zustand = { sichtbar: boolean; schlaeft: boolean; laeuft: boolean; canvasAnzahl: number; hudVerborgen: boolean; szenen: number };
const zustand = (page: Page): Promise<Zustand> => page.evaluate(() => (window as any).__gma.weltenauswahl() as Zustand);

/** Wartet echte Zeit (keine Spielzeit): während der Weltenauswahl darf die Simulation nicht laufen. */
const echtzeit = (page: Page, ms: number): Promise<void> => page.waitForTimeout(ms);

/** Fokus liegt in der Weltenauswahl (nicht auf BODY, nicht in Spiel oder HUD). */
const fokusInAuswahl = (page: Page): Promise<string | null> =>
  page.evaluate(() => {
    const a = document.activeElement;
    return a && a !== document.body && a.closest('[data-testid="weltenauswahl"]') ? (a.getAttribute('data-testid') ?? a.tagName) : null;
  });

/** Protokolliert jeden Fokuswechsel außerhalb der Auswahl, solange sie sichtbar ist (auch kurzzeitige Austritte). */
const fokusProtokoll = async (page: Page): Promise<void> => {
  await page.addInitScript(() => {
    const w = window as unknown as { __fokusAussen: string[] };
    w.__fokusAussen = [];
    const sichtbar = () => !(document.getElementById('start')?.hidden ?? true);
    document.addEventListener('focusin', (e) => {
      const t = e.target as Element;
      if (sichtbar() && !t.closest?.('[data-testid="weltenauswahl"]')) w.__fokusAussen.push(t.getAttribute?.('data-testid') ?? t.tagName);
    }, true);
    document.addEventListener('focusout', (e) => {
      if (sichtbar() && (e as FocusEvent).relatedTarget === null) {
        // Fokusverlust auf das Dokument: erst nach der Ereignisrunde prüfen (Wiederherstellung durch die Fokusfalle)
        setTimeout(() => {
          if (sichtbar() && document.activeElement === document.body) w.__fokusAussen.push('BODY');
        }, 0);
      }
    }, true);
  });
};
const fokusAussen = (page: Page): Promise<string[]> => page.evaluate(() => (window as unknown as { __fokusAussen: string[] }).__fokusAussen);

/** Wählbare Welten in Kartenreihenfolge (Stand des Kartenregisters). */
const OFFENE_WELTEN = ['welt-1', 'welt-2', 'welt-3', 'welt-4'] as const;

/** Prüft jedes einzelne Tab und Shift+Tab: der Fokus bleibt nach jedem Tastendruck in der Auswahl. */
async function pruefeFokusfalle(page: Page): Promise<void> {
  await expect(page.getByTestId('welt-1')).toBeFocused();
  // Bedienbar sind die wählbaren Welten und „Spielstand laden“ (SP-2) und die Rechtslinks (RT-1); Platzhalter sind deaktiviert. Der Fokus läuft im Kreis.
  const kreis = [...OFFENE_WELTEN, 'wa-laden-knopf', 'wa-ton-musik', 'wa-ton-geraeusche', 'wa-datenschutz', 'wa-lizenzen'];
  const folge: [string, string][] = [
    ...[...kreis.slice(1), kreis[0]!].map((ziel): [string, string] => ['Tab', ziel]),
    ...[...kreis].reverse().map((ziel): [string, string] => ['Shift+Tab', ziel]),
  ];
  for (const [taste, ziel] of folge) {
    await page.keyboard.press(taste);
    expect(await fokusInAuswahl(page), taste).toBe(ziel);
  }
  // Spielwelt und HUD sind gesperrt: auch ein gezielter Fokusversuch landet nicht außerhalb.
  const gesperrt = await page.evaluate(() => {
    const ziel = document.querySelector<HTMLElement>('#hud button, #game canvas');
    ziel?.focus();
    return { game: (document.getElementById('game') as HTMLElement).inert, hud: (document.getElementById('hud') as HTMLElement).inert };
  });
  expect(gesperrt).toEqual({ game: true, hud: true });
  expect(await fokusInAuswahl(page)).toBe('welt-1');
  expect(await fokusAussen(page)).toEqual([]);
}

async function zurWeltenauswahl(page: Page): Promise<void> {
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('menu')).toBeVisible();
  await page.getByTestId('menu-worlds').click();
  await expect(page.getByTestId('weltenauswahl')).toBeVisible();
}

test.describe('Startbildschirm und Weltenauswahl (GRAFIK-06)', () => {
  test('beim Spielstart: Titel, vier spielbare Weltkarten; noch keine Spielinstanz', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    const auswahl = page.getByTestId('weltenauswahl');
    await expect(auswahl).toBeVisible();
    await expect(auswahl.getByRole('heading', { level: 1 })).toHaveText('Grand Math Auto');
    const erwartet = [
      ['welt-1', 'Welt 1', 'Grundwissen 5/6', 'Spielen'],
      ['welt-2', 'Welt 2', 'Grundwissen 5–7', 'Spielen'],
      ['welt-3', 'Welt 3', 'Grundwissen 5–8', 'Spielen'],
      ['welt-4', 'Welt 4', 'Grundwissen 5–9', 'Spielen'],
    ] as const;
    for (const [id, nummer, umfang, status] of erwartet) {
      const k = page.getByTestId(id);
      await expect(k).toBeVisible();
      await expect(k).toContainText(nummer);
      await expect(k).toContainText(umfang);
      await expect(k.locator('.wa-status')).toHaveText(status);
      if ((OFFENE_WELTEN as readonly string[]).includes(id)) await expect(k).toBeEnabled();
      else await expect(k).toBeDisabled();
    }
    await expect(page.getByTestId('welt-1')).toContainText('Zahlenheim');
    await expect(page.getByTestId('welt-1')).toBeFocused();
    // LP-2: Jede Karte zeigt die Lehrkräfte ihrer Welt, vor dem ersten Fund alle grau; alle Bilder geladen und innerhalb der Karte
    for (const [id, anzahl] of [['welt-1', 8], ['welt-2', 12], ['welt-3', 16], ['welt-4', 20]] as const) {
      const reihe = page.getByTestId(id).getByTestId('wa-lehrkraefte');
      await expect(reihe.locator('img[data-gefunden="nein"]')).toHaveCount(anzahl);
      await expect(reihe).toContainText(`0 von ${anzahl} Lehrkräften gefunden`);
      await expect.poll(() => reihe.locator('img').evaluateAll((b) => b.every((i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0))).toBe(true);
      const rand = (await page.getByTestId(id).boundingBox())!;
      const zeile = (await reihe.locator('.wa-portraets').boundingBox())!;
      expect(zeile.x + zeile.width).toBeLessThanOrEqual(rand.x + rand.width);
      expect(zeile.y + zeile.height).toBeLessThanOrEqual(rand.y + rand.height);
    }
    // Kartenbilder aus dem glatten Stil (WA-1)
    for (const n of [1, 2, 3, 4]) {
      expect(await page.locator(`.wa-bild-${n}`).evaluate((e) => getComputedStyle(e).backgroundImage)).toMatch(/zh_start_welt-\d[^/]*\.webp/);
    }
    // Keine Spielinstanz, keine Simulation vor der Wahl
    await echtzeit(page, 400);
    await expect(page.locator('#game canvas')).toHaveCount(0);
    expect(await page.evaluate(() => '__gma' in window)).toBe(false);
    // Große Touchflächen: jede Karte mindestens 44 × 44 CSS-Pixel
    for (const [id] of erwartet) {
      const box = (await page.getByTestId(id).boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    expect(errors).toEqual([]);
  });

  test('LP-2: gefundene Lehrkräfte sind farbig, unbekannte grau, je Welt getrennt; der Stand folgt dem Spielstand', async ({ page }) => {
    let stand = emptyProgress();
    for (const id of ['herr-ziffer', 'frau-zufall', 'termstadt-herr-ziffer', 'wurzelburg-frau-strahl']) stand = discoverTeacher(stand, id).state;
    await page.goto('/');
    await page.getByTestId('wa-laden-knopf').click();
    await page.getByTestId('wa-laden-eingabe').fill(encodeProgress(stand));
    await page.getByTestId('wa-laden-ok').click();
    await expect(page.getByTestId('wa-laden-status')).toContainText('Spielstand geladen');
    const erwartet = { 'welt-1': [2, 8], 'welt-2': [1, 12], 'welt-3': [0, 16], 'welt-4': [1, 20] } as const;
    for (const [id, [gefunden, gesamt]] of Object.entries(erwartet)) {
      const k = page.getByTestId(id);
      await expect(k.locator('img[data-gefunden="ja"]')).toHaveCount(gefunden);
      await expect(k.locator('img[data-gefunden="nein"]')).toHaveCount(gesamt - gefunden);
      await expect(k).toContainText(`${gefunden} von ${gesamt} Lehrkräften gefunden`);
      await expect(k).toHaveAttribute('aria-label', new RegExp(`${gefunden} von ${gesamt} Lehrkräften gefunden$`));
    }
    const filter = (id: string): Promise<string> => page.locator(`[data-lehrkraft="${id}"]`).evaluate((e) => getComputedStyle(e).filter);
    expect(await filter('herr-ziffer')).toBe('none');
    expect(await filter('achsenburg-herr-ziffer')).toContain('grayscale');
  });

  test('Welt 1 startet Karte 1 (Zahlenheim)', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await waehleWelt1(page);
    await page.waitForFunction(() => (window as any).__gma?.isRunning() && (window as any).__gma.snapshot().simSteps > 0);
    await expect(page.getByTestId('world-label')).toContainText('Zahlenheim');
    const z = await zustand(page);
    expect(z).toMatchObject({ sichtbar: false, schlaeft: false, laeuft: true, canvasAnzahl: 1, hudVerborgen: false, szenen: 1 });
    expect(errors).toEqual([]);
  });

  for (const [id, name, ortsteil] of [['welt-2', 'Termstadt', 'Altstadt'], ['welt-3', 'Achsenburg', 'Altstadt am Ursprung'], ['welt-4', 'Wurzelburg', 'Altstadt']] as const) {
    test(`${name} ist begehbar: Start über die Weltenauswahl, die Spielfigur läuft über den Startplatz`, async ({ page, keys }) => {
      test.slow();
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto('/');
      await page.getByTestId(id).click();
      await page.waitForFunction(() => (window as any).__gma?.isRunning() && (window as any).__gma.snapshot().simSteps > 0);
      await expect(page.getByTestId('world-label')).toContainText(name);
      await expect(page.locator('#hud')).toContainText(ortsteil);
      const vorher = await snap(page);
      await keys.down('KeyD');
      await page.waitForFunction((s0) => (window as any).__gma.snapshot().simSteps > s0 + 60, vorher.simSteps);
      await keys.up('KeyD');
      expect((await snap(page)).player.x).toBeGreaterThan(vorher.player.x + 40);
      // Zurück zur Auswahl und in Welt 1: Es bleibt bei einer Spielinstanz.
      await zurWeltenauswahl(page);
      await expect(page.getByTestId(id)).toBeFocused();
      await waehleWelt1(page);
      await expect(page.getByTestId('world-label')).toContainText('Zahlenheim');
      await expect(page.locator('#game canvas')).toHaveCount(1);
      expect(errors).toEqual([]);
    });
  }

  test('Tastatur: Fokus auf Welt 1, Enter startet; sichtbarer Fokusrahmen', async ({ page }) => {
    await page.goto('/');
    const k = page.getByTestId('welt-1');
    await expect(k).toBeFocused();
    const rahmen = await k.evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(rahmen).not.toBe('none');
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('weltenauswahl')).toBeHidden();
    await page.waitForFunction(() => (window as any).__gma?.isRunning() && (window as any).__gma.snapshot().simSteps > 0);
  });

  test('Rückkehr über das Pausemenü: Simulation ruht, Spielstand bleibt; erneuter Start setzt dieselbe Instanz fort', async ({ page, keys }) => {
    const errors = await openGame(page, '', null);
    // Spielstand verändern: einige Schritte nach rechts laufen
    await keys.down('KeyD');
    await page.waitForFunction((s0) => (window as any).__gma.snapshot().simSteps > s0 + 30, (await snap(page)).simSteps);
    await keys.up('KeyD');
    const vorher = await snap(page);
    const pausenVorher = vorher.pauseChanges;

    await zurWeltenauswahl(page);
    await expect(page.getByTestId('welt-1')).toBeFocused();
    const z = await zustand(page);
    expect(z).toMatchObject({ sichtbar: true, schlaeft: true, laeuft: false, hudVerborgen: true, canvasAnzahl: 1, szenen: 1 });
    await expect(page.getByTestId('menu')).toBeHidden();
    // Keine Simulation während der Auswahl; Escape und Bewegungstasten wirken nicht
    const s1 = await snap(page);
    await page.keyboard.press('Escape');
    await keys.down('KeyD');
    await echtzeit(page, 600);
    await keys.up('KeyD');
    const s2 = await snap(page);
    expect(s2.simSteps).toBe(s1.simSteps);
    expect(s2.player).toEqual(s1.player);
    await expect(page.getByTestId('weltenauswahl')).toBeVisible();

    // Erneuter Start: dieselbe Welt, derselbe Spielstand, keine zweite Instanz
    await waehleWelt1(page);
    await page.waitForFunction((n) => (window as any).__gma.snapshot().simSteps > n + 5, s2.simSteps);
    const nachher = await snap(page);
    expect(nachher.player.x).toBeCloseTo(vorher.player.x, 6);
    expect(nachher.player.y).toBeCloseTo(vorher.player.y, 6);
    expect(nachher.paused).toBe(false);
    expect(await zustand(page)).toMatchObject({ sichtbar: false, schlaeft: false, laeuft: true, hudVerborgen: false, canvasAnzahl: 1, szenen: 1 });
    await expect(page.getByTestId('menu-button')).toBeVisible();
    // Genau ein Pausenwechsel über setPaused (Menü auf); das Fortsetzen aus der Weltenauswahl läuft über das HUD selbst
    expect(nachher.pauseChanges - pausenVorher).toBe(1);
    // Steuerung wirkt wieder genau einmal: Escape öffnet das Menü, erneutes Escape schließt es
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu')).toBeHidden();
    expect((await snap(page)).pauseChanges - pausenVorher).toBe(3);
    expect(errors).toEqual([]);
  });

  test('mehrfacher Wechsel: keine doppelten Szenen, Canvas oder Listener; Laufen wirkt unverändert', async ({ page, keys }) => {
    const errors = await openGame(page, '', null);
    for (let i = 0; i < 3; i++) {
      await zurWeltenauswahl(page);
      await waehleWelt1(page);
    }
    expect(await zustand(page)).toMatchObject({ canvasAnzahl: 1, szenen: 1, laeuft: true, hudVerborgen: false });
    await expect(page.getByTestId('menu-button')).toHaveCount(1);
    // Eine Bewegung je Schritt wie ohne Wechsel (doppelte Tastatur-Listener würden die Eingabe nicht verdoppeln, aber
    // doppelte Szenen würden zwei Simulationen laufen lassen): Schrittzahl und Weg passen zueinander.
    const a = await snap(page);
    await keys.down('KeyD');
    await page.waitForFunction((s0) => (window as any).__gma.snapshot().simSteps > s0 + 60, a.simSteps);
    await keys.up('KeyD');
    const b = await snap(page);
    expect(b.player.x).toBeGreaterThan(a.player.x);
    expect(errors).toEqual([]);
  });
  test('Fokusfalle beim Spielstart: einzelnes Tab und einzelnes Shift+Tab verlassen die Auswahl nie (GRAFIK-06.1)', async ({ page }) => {
    await fokusProtokoll(page);
    await page.goto('/');
    await expect(page.getByTestId('weltenauswahl')).toBeVisible();
    await pruefeFokusfalle(page);
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('weltenauswahl')).toBeHidden();
    await page.waitForFunction(() => (window as any).__gma?.isRunning() && (window as any).__gma.snapshot().simSteps > 0);
    expect(await page.evaluate(() => [document.getElementById('game')!.inert, document.getElementById('hud')!.inert])).toEqual([false, false]);
  });

  test('Fokusfalle bei der Rückkehr; tastaturgesteuertes Fortsetzen stellt den Fokus wie „Weiterspielen“ her (GRAFIK-06.1)', async ({ page, keys }) => {
    await fokusProtokoll(page);
    const errors = await openGame(page, '', null);
    // Menü per Tastatur über „Menü“ öffnen: der Fokus vor der Pause liegt auf „Menü“
    await page.getByTestId('menu-button').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('menu')).toBeVisible();
    await expect(page.getByTestId('menu-resume')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('menu-save')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('menu-worlds')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('weltenauswahl')).toBeVisible();
    await pruefeFokusfalle(page);
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('weltenauswahl')).toBeHidden();
    await expect(page.getByTestId('menu-button')).toBeFocused();
    expect((await snap(page)).paused).toBe(false);

    // Menü per Escape (kein Fokus vor der Pause): nach dem Fortsetzen liegt der Fokus definiert auf dem Dokument,
    // die Tastatur steuert das Spiel.
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu-resume')).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab'); // „Spielstand sichern“ steht vor „Zur Weltenauswahl“ (BA-1)
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('weltenauswahl')).toBeVisible();
    await expect(page.getByTestId('welt-1')).toBeFocused();
    await page.keyboard.press(' ');
    await expect(page.getByTestId('weltenauswahl')).toBeHidden();
    await page.waitForFunction(() => (window as any).__gma.snapshot().paused === false);
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
    const a = await snap(page);
    await keys.down('KeyD');
    await page.waitForFunction((s0) => (window as any).__gma.snapshot().simSteps > s0 + 20, a.simSteps);
    await keys.up('KeyD');
    expect((await snap(page)).player.x).toBeGreaterThan(a.player.x);
    expect(await fokusAussen(page)).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('Beenden in der Weltenauswahl: Canvas sofort entfernt, Neustart mit genau einem Canvas, auch schnell wiederholt (GRAFIK-06.1)', async ({ page }) => {
    // Listener auf window zählen (vor dem Seitenstart installiert).
    await page.addInitScript(() => {
      const TYPES = ['keydown', 'keyup', 'blur', 'resize'];
      const reg = new Map<string, Set<unknown>>();
      const add = EventTarget.prototype.addEventListener;
      const rem = EventTarget.prototype.removeEventListener;
      EventTarget.prototype.addEventListener = function (this: EventTarget, type: string, fn: never, o?: never) {
        if (this === window && TYPES.includes(type) && fn) reg.set(type, (reg.get(type) ?? new Set()).add(fn));
        return add.call(this, type, fn, o);
      };
      EventTarget.prototype.removeEventListener = function (this: EventTarget, type: string, fn: never, o?: never) {
        if (this === window && fn) reg.get(type)?.delete(fn);
        return rem.call(this, type, fn, o);
      };
      (window as any).__fensterListener = () => Object.fromEntries([...reg].map(([k, v]) => [k, v.size]).filter(([, n]) => n !== 0));
    });
    const fenster = (): Promise<Record<string, number>> => page.evaluate(() => (window as any).__fensterListener());
    const laeuft = () => page.waitForFunction(() => (window as any).__gma?.isRunning() && (window as any).__gma.snapshot().simSteps > 0);
    const errors = await openGame(page, '', null);
    const erste = await fenster();
    expect(Object.keys(erste).length).toBeGreaterThan(0);

    await zurWeltenauswahl(page);
    expect((await zustand(page)).schlaeft).toBe(true);
    // Beenden der schlafenden Instanz: im selben Aufruf (ohne weiteres Bild) sind Canvas und Phaser-Listener entfernt.
    const sofort = await page.evaluate(() => {
      (window as any).__gma.destroy();
      return { canvas: document.querySelectorAll('#game canvas').length, hud: document.querySelectorAll('#hud > *').length, fenster: (window as any).__fensterListener() };
    });
    expect(sofort).toEqual({ canvas: 0, hud: 0, fenster: {} });
    await echtzeit(page, 500);
    await expect(page.locator('#game canvas')).toHaveCount(0);
    expect(await fenster()).toEqual({});
    await expect(page.getByTestId('weltenauswahl')).toBeVisible();

    // Neustart über Welt 1: genau ein Canvas, eine Szene, Listener wie beim ersten Start
    await waehleWelt1(page);
    await laeuft();
    await expect(page.locator('#game canvas')).toHaveCount(1);
    expect(await zustand(page)).toMatchObject({ canvasAnzahl: 1, szenen: 1, laeuft: true });
    expect(await fenster()).toEqual(erste);

    // Schnelle Wiederholung: Auswahl, Beenden und sofortiger Neustart ohne Wartezeit dazwischen
    for (let i = 0; i < 3; i++) {
      await zurWeltenauswahl(page);
      await page.evaluate(() => (window as any).__gma.destroy());
      await page.getByTestId('welt-1').click();
      await laeuft();
      expect(await zustand(page)).toMatchObject({ canvasAnzahl: 1, szenen: 1, laeuft: true, sichtbar: false });
      expect(await fenster()).toEqual(erste);
    }
    // Eingaben wirken genau einmal (keine verwaisten Instanzen)
    const vor = (await snap(page)).pauseChanges;
    await page.keyboard.press('Escape');
    expect((await snap(page)).pauseChanges - vor).toBe(1);
    await page.keyboard.press('Escape');
    expect((await snap(page)).pauseChanges - vor).toBe(2);
    expect(errors).toEqual([]);
  });
});
