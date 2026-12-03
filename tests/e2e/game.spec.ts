import { expect, test } from '@playwright/test';
import { hold, openGame, snap, teleport } from './helpers';

test.describe('Spielinitialisierung und HUD', () => {
  test('startet ohne Fehler, rendert Canvas und zeigt die Grund-HUD', async ({ page }) => {
    const errors = await openGame(page);
    await expect(page.locator('#game canvas')).toBeVisible();
    await expect(page.getByTestId('world-label')).toContainText('Diedorf (Testkarte)');
    await expect(page.getByTestId('world-label')).toContainText('Prototyp');
    await expect(page.getByTestId('minimap')).toBeVisible();
    await expect(page.getByTestId('menu-button')).toBeVisible();
    // Keine Aktionstaste ohne Kontext
    await expect(page.getByTestId('action1')).toBeHidden();
    await expect(page.getByTestId('action2')).toBeHidden();
    const s = await snap(page);
    expect(s.mode).toBe('onFoot');
    expect(s.zoom).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });

  test('Canvas ist nicht leer (WebGL/Canvas zeichnet die Welt)', async ({ page }) => {
    await openGame(page);
    await page.waitForTimeout(300);
    const shot = await page.locator('#game canvas').screenshot();
    expect(shot.length).toBeGreaterThan(3000); // einfarbige Fläche wäre winzig
  });

  test('Zoom bleibt fest, auch bei Bewegung', async ({ page }) => {
    await openGame(page);
    const z0 = (await snap(page)).zoom;
    await hold(page, 'KeyD', 400);
    expect((await snap(page)).zoom).toBe(z0);
  });

  test('Minimap-Zeichenfläche enthält Kartenfarben', async ({ page }) => {
    await openGame(page);
    const hasContent = await page.getByTestId('minimap').evaluate((c: HTMLCanvasElement) => {
      const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
      const colors = new Set<number>();
      for (let i = 0; i < d.length; i += 4 * 17) colors.add((d[i]! << 16) | (d[i + 1]! << 8) | d[i + 2]!);
      return colors.size;
    });
    expect(hasContent).toBeGreaterThan(3);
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
    test(`${name} bewegt die Spielfigur`, async ({ page }) => {
      await openGame(page);
      const a = (await snap(page)).player;
      await hold(page, key, 300);
      const b = (await snap(page)).player;
      expect((b.x - a.x) * dx + (b.y - a.y) * dy).toBeGreaterThan(15);
    });
  }

  test('diagonale Bewegung und Stillstand nach Loslassen', async ({ page }) => {
    await openGame(page);
    await page.keyboard.down('KeyD');
    await page.keyboard.down('KeyS');
    await page.waitForTimeout(300);
    await page.keyboard.up('KeyD');
    await page.keyboard.up('KeyS');
    await page.waitForTimeout(100);
    const a = await snap(page);
    await page.waitForTimeout(300);
    const b = await snap(page);
    expect(a.player.x).toBeGreaterThan(640);
    expect(a.player.y).toBeGreaterThan(548);
    expect(b.player).toEqual(a.player);
  });

  test('Kollision: Gebäude und Kartenrand sind undurchdringlich', async ({ page }) => {
    await openGame(page);
    // Haus 01: x 60, y 350 (h 120). Von oben (Gehweg) nach unten laufen.
    await teleport(page, 140, 330);
    await hold(page, 'KeyS', 800);
    expect((await snap(page)).player.y).toBeLessThanOrEqual(350 - 8 + 0.5);
    // Kartenrand links
    await teleport(page, 40, 548);
    await hold(page, 'KeyA', 800);
    expect((await snap(page)).player.x).toBeGreaterThanOrEqual(8 - 0.5);
  });

  test('Fokusverlust setzt gehaltene Tasten zurück', async ({ page }) => {
    await openGame(page);
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(150);
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await page.waitForTimeout(100);
    const a = (await snap(page)).player;
    await page.waitForTimeout(300);
    expect((await snap(page)).player).toEqual(a);
    await page.keyboard.up('KeyD');
  });
});

test.describe('Fahrzeug', () => {
  test('Einsteigen, Fahren (Gas, Lenken, Bremsen) und Aussteigen per Tastatur', async ({ page }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await expect(page.getByTestId('action1')).toBeVisible();
    await expect(page.getByTestId('action1')).toContainText('Einsteigen');

    await page.keyboard.press('KeyE');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await expect(page.getByTestId('action1')).toContainText('Aussteigen');
    await expect(page.getByTestId('action2')).toContainText('Handbremse');

    const start = (await snap(page)).vehicles[0]!;
    await hold(page, 'KeyW', 800);
    const moved = (await snap(page)).vehicles[0]!;
    expect(moved.x).toBeGreaterThan(start.x + 20);
    expect(moved.speed).toBeGreaterThan(0);

    await page.keyboard.down('KeyW');
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(500);
    await page.keyboard.up('KeyD');
    await page.keyboard.up('KeyW');
    expect((await snap(page)).vehicles[0]!.heading).toBeGreaterThan(moved.heading);

    // Handbremse bis Stillstand (F)
    await page.keyboard.down('KeyF');
    await expect.poll(async () => Math.abs((await snap(page)).vehicles[0]!.speed), { timeout: 5000 }).toBeLessThan(5);
    await page.keyboard.up('KeyF');

    await page.keyboard.press('KeyE');
    await expect.poll(async () => (await snap(page)).mode).toBe('onFoot');
    const s = await snap(page);
    expect(Math.hypot(s.player.x - s.vehicles[0]!.x, s.player.y - s.vehicles[0]!.y)).toBeGreaterThan(15);
  });

  test('Fahrzeug kollidiert harmlos mit Kartenrand (bleibt in der Karte, fährt weiter)', async ({ page }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await page.keyboard.press('KeyE');
    await hold(page, 'KeyS', 10); // kurz anstoßen, damit Modus sicher aktiv ist
    // Rückwärts bis zum linken Rand (Fahrzeug zeigt nach Osten)
    await page.keyboard.down('KeyS');
    await page.waitForTimeout(100);
    await page.keyboard.up('KeyS');
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(7000);
    await page.keyboard.up('KeyW');
    const s = await snap(page);
    expect(s.vehicles[0]!.x).toBeLessThanOrEqual(1600 - 11);
    expect(s.vehicles[0]!.x).toBeGreaterThan(1000);
    expect(s.mode).toBe('driving');
  });
});

test.describe('Menü und Pause', () => {
  test('Esc pausiert die Welt, Weiterspielen setzt fort', async ({ page }) => {
    await openGame(page);
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu')).toBeVisible();
    expect((await snap(page)).paused).toBe(true);
    const a = (await snap(page)).player;
    await hold(page, 'KeyD', 300);
    expect((await snap(page)).player).toEqual(a);
    await page.getByTestId('menu-resume').click();
    await expect(page.getByTestId('menu')).toBeHidden();
    await hold(page, 'KeyD', 300);
    expect((await snap(page)).player.x).toBeGreaterThan(a.x + 15);
  });

  test('Menüschaltfläche öffnet das Menü', async ({ page }) => {
    await openGame(page);
    await page.getByTestId('menu-button').click();
    await expect(page.getByTestId('menu')).toBeVisible();
  });
});
