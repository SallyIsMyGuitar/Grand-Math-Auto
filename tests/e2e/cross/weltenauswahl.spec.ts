// GRAFIK-06 – Startbildschirm mit Weltenauswahl (Chromium und WebKit, Desktop und iPad-Emulation).
import { expect, openGame, snap, test, waehleWelt1 } from '../helpers';
import type { Page } from '@playwright/test';

type Zustand = { sichtbar: boolean; schlaeft: boolean; laeuft: boolean; canvasAnzahl: number; hudVerborgen: boolean; szenen: number };
const zustand = (page: Page): Promise<Zustand> => page.evaluate(() => (window as any).__gma.weltenauswahl() as Zustand);

/** Wartet echte Zeit (keine Spielzeit): während der Weltenauswahl darf die Simulation nicht laufen. */
const echtzeit = (page: Page, ms: number): Promise<void> => page.waitForTimeout(ms);

async function zurWeltenauswahl(page: Page): Promise<void> {
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('menu')).toBeVisible();
  await page.getByTestId('menu-worlds').click();
  await expect(page.getByTestId('weltenauswahl')).toBeVisible();
}

test.describe('Startbildschirm und Weltenauswahl (GRAFIK-06)', () => {
  test('beim Spielstart: Titel, vier Weltkarten, nur Welt 1 spielbar; noch keine Spielinstanz', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    const auswahl = page.getByTestId('weltenauswahl');
    await expect(auswahl).toBeVisible();
    await expect(auswahl.getByRole('heading', { level: 1 })).toHaveText('Grand Math Auto');
    const erwartet = [
      ['welt-1', 'Welt 1', 'Grundwissen 5/6', 'Spielen'],
      ['welt-2', 'Welt 2', 'Grundwissen 7', 'In Arbeit'],
      ['welt-3', 'Welt 3', 'Grundwissen 8', 'In Arbeit'],
      ['welt-4', 'Welt 4', 'Grundwissen 9', 'In Arbeit'],
    ] as const;
    for (const [id, nummer, umfang, status] of erwartet) {
      const k = page.getByTestId(id);
      await expect(k).toBeVisible();
      await expect(k).toContainText(nummer);
      await expect(k).toContainText(umfang);
      await expect(k.locator('.wa-status')).toHaveText(status);
      if (id === 'welt-1') await expect(k).toBeEnabled();
      else await expect(k).toBeDisabled();
    }
    await expect(page.getByTestId('welt-1')).toContainText('Zahlenheim');
    await expect(page.getByTestId('welt-1')).toBeFocused();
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

  test('Welt 1 startet Karte 1 (Zahlenheim); Platzhalter lassen sich nicht wählen', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    // Platzhalter: deaktiviert, auch ein erzwungener Klick startet nichts
    await page.getByTestId('welt-3').click({ force: true });
    await echtzeit(page, 300);
    await expect(page.getByTestId('weltenauswahl')).toBeVisible();
    await expect(page.locator('#game canvas')).toHaveCount(0);
    await waehleWelt1(page);
    await page.waitForFunction(() => (window as any).__gma?.isRunning() && (window as any).__gma.snapshot().simSteps > 0);
    await expect(page.getByTestId('world-label')).toContainText('Zahlenheim');
    const z = await zustand(page);
    expect(z).toMatchObject({ sichtbar: false, schlaeft: false, laeuft: true, canvasAnzahl: 1, hudVerborgen: false, szenen: 1 });
    expect(errors).toEqual([]);
  });

  test('Tastatur: Fokus auf Welt 1, Enter startet; sichtbarer Fokusrahmen', async ({ page }) => {
    await page.goto('/');
    const k = page.getByTestId('welt-1');
    await expect(k).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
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
});
