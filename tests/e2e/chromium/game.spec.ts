// Spiellogik im Browser (Tastatur). Läuft in Chromium-Projekten gegen den instrumentierten E2E-Build.
// Zeitangaben sind SPIELZEIT (ausgeführte 1/60-s-Schritte), nicht Echtzeit: lange Frames holen bewusst weniger nach.
import { type Snapshot, expect, openGame, resetStats, simWait, snap, teleport, teleportVehicle, test } from '../helpers';

test.describe('Renderer', () => {
  test('der tatsächlich verwendete Renderer entspricht dem Projekt (WebGL bzw. erzwungener Canvas-Fallback)', async ({ page }, testInfo) => {
    await openGame(page);
    const expected = testInfo.project.name.includes('canvas') ? 'canvas' : 'webgl';
    testInfo.annotations.push({ type: 'renderer', description: (await snap(page)).renderer });
    expect((await snap(page)).renderer).toBe(expected);
  });
});

test.describe('Kollision der Spielfigur', () => {
  test('Gebäude sind undurchdringlich', async ({ page, keys }) => {
    await openGame(page);
    await teleport(page, 140, 330); // Gehweg über Haus 01 (y 350)
    await keys.hold('KeyS', 1);
    expect((await snap(page)).player.y).toBeLessThanOrEqual(350 - 8 + 0.5);
  });

  test('Kartenrand ist undurchdringlich', async ({ page, keys }) => {
    await openGame(page);
    await teleport(page, 40, 548);
    await keys.hold('KeyA', 1);
    const x = (await snap(page)).player.x;
    expect(x).toBeGreaterThanOrEqual(8 - 0.5);
    expect(x).toBeLessThan(10);
  });
});

test.describe('Fahrzeug', () => {
  test('Einsteigen, Fahren (Gas, Lenken, Bremsen) und Aussteigen per Tastatur', async ({ page, keys }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await expect(page.getByTestId('action1')).toContainText('Einsteigen');

    await keys.tap('KeyE');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await expect(page.getByTestId('action1')).toContainText('Aussteigen');
    await expect(page.getByTestId('action2')).toContainText('Handbremse');

    const start = (await snap(page)).vehicles[0]!;
    await keys.hold('KeyW', 1);
    const moved = (await snap(page)).vehicles[0]!;
    expect(moved.x).toBeGreaterThan(start.x + 20);
    expect(moved.speed).toBeGreaterThan(0);

    await keys.hold(['KeyW', 'KeyD'], 0.6);
    expect((await snap(page)).vehicles[0]!.heading).toBeGreaterThan(moved.heading);

    // Handbremse bis Stillstand (F)
    await keys.down('KeyF');
    await expect.poll(async () => Math.abs((await snap(page)).vehicles[0]!.speed), { timeout: 15_000 }).toBeLessThan(5);
    await keys.up('KeyF');

    await keys.tap('KeyE');
    await expect.poll(async () => (await snap(page)).mode).toBe('onFoot');
    const s = await snap(page);
    expect(Math.hypot(s.player.x - s.vehicles[0]!.x, s.player.y - s.vehicles[0]!.y)).toBeGreaterThan(15);
  });

  test('Regression Review: Einsteigen durch einen Zaun ist nicht möglich (Fahrzeug 1060/849, Figur 1060/878)', async ({ page, keys }) => {
    await openGame(page);
    await teleportVehicle(page, 'auto-01', 1060, 849, 0); // Zaun der Testkarte: x 1000–1120, y 860–868
    await teleport(page, 1060, 878);
    await expect(page.getByTestId('action1')).toBeHidden(); // kein „Einsteigen“-Angebot
    await keys.tap('KeyE');
    await simWait(page, 0.3);
    const s = await snap(page);
    expect(s.mode).toBe('onFoot');
    expect(s.activeVehicleId).toBeNull();
    expect(s.actions).toEqual([]);

    // Von der freien Seite des Fahrzeugs (oberhalb) funktioniert es.
    await teleport(page, 1060, 849 - 30);
    await expect(page.getByTestId('action1')).toContainText('Einsteigen');
    await keys.tap('KeyE');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
  });

  test('Kartenrand: Kontakt nachgewiesen, Fahrzeug bleibt in der Karte und reagiert auf Gegenlenken', async ({ page, keys }) => {
    await openGame(page);
    const map = (await snap(page)).map;
    // Auf freier Straße nahe dem Ostrand starten (Fahrzeug blickt nach Osten).
    await teleportVehicle(page, 'auto-01', map.width - 150, 600, 0);
    await teleport(page, map.width - 150, 570);
    await keys.tap('KeyE');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await resetStats(page);

    // 1) Volles Gas in den Rand: Kontakt muss tatsächlich stattfinden.
    await keys.down('KeyW');
    await expect
      .poll(async () => (await snap(page)).obstacleContacts, { timeout: 20_000, message: 'Kollisionskontakt mit dem Kartenrand' })
      .toBeGreaterThan(5);
    await simWait(page, 1); // weiter in die Wand drücken
    const pressing = await snap(page);
    const frontLimit = map.width - 22; // Fahrzeugmitte + halbe Länge ≤ Innenkante des Randes
    expect(pressing.extremes.maxX).toBeLessThanOrEqual(frontLimit + 0.5);
    expect(pressing.vehicles[0]!.x).toBeLessThanOrEqual(frontLimit + 0.5);
    expect(pressing.vehicles[0]!.x).toBeGreaterThan(frontLimit - 15); // tatsächlich am Rand angekommen
    expect(pressing.mode).toBe('driving');
    expect(Number.isFinite(pressing.vehicles[0]!.heading)).toBe(true);

    // 2) Gegensteuern: Gas weg, rückwärts fahren → Fahrzeug löst sich vom Rand.
    await keys.up('KeyW');
    await keys.down('KeyS');
    await expect
      .poll(async () => (await snap(page)).vehicles[0]!.x, { timeout: 20_000, message: 'Fahrzeug fährt vom Rand weg' })
      .toBeLessThan(pressing.vehicles[0]!.x - 25);
    expect((await snap(page)).vehicles[0]!.speed).toBeLessThan(0);
    await keys.up('KeyS');

    // 3) Danach wieder normal lenkbar: Gas + Lenken ändert den Kurs.
    const h0 = (await snap(page)).vehicles[0]!.heading;
    await keys.hold(['KeyW', 'KeyA'], 0.5);
    expect((await snap(page)).vehicles[0]!.heading).toBeLessThan(h0);
  });

  test('Handbremse: Bremsweg deutlich kürzer als freies Ausrollen aus gleicher Geschwindigkeit', async ({ page, keys }) => {
    await openGame(page);
    const X0 = 300;
    const Y0 = 600; // freie Straße, > 150 px geradeaus
    await teleportVehicle(page, 'auto-01', X0, Y0, 0);
    await teleport(page, X0, Y0 - 30);
    await keys.tap('KeyE');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');

    // Beide Messungen starten schrittgenau identisch: Die Handbremse wird VOR dem Start gehalten (Fahrzeug steht),
    // Teleport mit Startgeschwindigkeit und Start-Snapshot erfolgen synchron in einem einzigen Browseraufruf
    // (kein Simulationsschritt dazwischen). Das Ende wird im Browser pro Frame erkannt; Playwright-Abfragen
    // (Round-Trips) fügen weder Schritte hinzu noch verfälschen sie die Messung.
    const runOut = async (handbrake: boolean): Promise<{ distance: number; steps: number }> => {
      await teleportVehicle(page, 'auto-01', X0, Y0, 0, 0);
      if (handbrake) await keys.down('KeyF');
      try {
        await expect.poll(async () => (await snap(page)).input.action2Held).toBe(handbrake);
        return await page.evaluate(
          ({ x0, y0 }) =>
            new Promise<{ distance: number; steps: number }>((resolve, reject) => {
              const g = (window as unknown as {
                __gma: { snapshot(): Snapshot; teleportVehicle(id: string, x: number, y: number, h: number, speed: number): void };
              }).__gma;
              g.teleportVehicle('auto-01', x0, y0, 0, 150);
              const steps0 = g.snapshot().simSteps;
              const t0 = performance.now();
              const check = (): void => {
                const s = g.snapshot();
                if (Math.abs(s.vehicles[0]!.speed) < 0.5) resolve({ distance: s.vehicles[0]!.x - x0, steps: s.simSteps - steps0 });
                else if (performance.now() - t0 > 20_000) reject(new Error('Fahrzeug kam nicht zum Stillstand'));
                else requestAnimationFrame(check);
              };
              requestAnimationFrame(check);
            }),
          { x0: X0, y0: Y0 },
        );
      } finally {
        if (handbrake) await keys.up('KeyF');
      }
    };

    const coast = await runOut(false);
    const brake = await runOut(true);
    // Erwartung laut Fahrmodell: Ausrollen ≈ 100 px / 1,4 s, Handbremse ≈ 18 px / 0,25 s.
    expect(coast.distance).toBeGreaterThan(60);
    expect(brake.distance).toBeGreaterThan(0);
    expect(brake.distance).toBeLessThan(coast.distance * 0.5);
    expect(brake.steps).toBeLessThan(coast.steps * 0.5);
  });
});

test.describe('Menü und Pause', () => {
  test('Esc pausiert die Welt, Weiterspielen setzt fort', async ({ page, keys }) => {
    await openGame(page);
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu')).toBeVisible();
    expect((await snap(page)).paused).toBe(true);
    const a = (await snap(page)).player;
    await keys.down('KeyD');
    await expect.poll(async () => (await snap(page)).input.locked).toBe(true);
    await keys.up('KeyD');
    expect((await snap(page)).player).toEqual(a);
    await page.getByTestId('menu-resume').click();
    await expect(page.getByTestId('menu')).toBeHidden();
    await keys.hold('KeyD', 0.4);
    expect((await snap(page)).player.x).toBeGreaterThan(a.x + 15);
  });
});
