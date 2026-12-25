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
    // Stehend: E „Aussteigen“ (oben), W „Beschleunigen“ (Mitte), S „Rückwärts“ (unten); feste Positionen (Aussteigen über Gas über Bremse; auf Touch im Daumenbogen, HUD-4).
    await expect(page.getByTestId('action3')).toContainText('Aussteigen');
    await expect(page.getByTestId('action2')).toContainText('Beschleunigen');
    await expect(page.getByTestId('action1')).toContainText('Rückwärts');
    const top = (await page.getByTestId('action3').boundingBox())!;
    const upper = (await page.getByTestId('action2').boundingBox())!;
    const lower = (await page.getByTestId('action1').boundingBox())!;
    if (await page.locator('#hud.touch-mode').count()) {
      // HUD-4 (Touch): Daumenbogen – E über L, P links neben L.
      expect(top.y + top.height).toBeLessThanOrEqual(lower.y);
      expect(upper.x + upper.width).toBeLessThanOrEqual(lower.x);
    } else {
      expect(top.y + top.height).toBeLessThanOrEqual(upper.y);
      expect(upper.y + upper.height).toBeLessThanOrEqual(lower.y);
    }

    // TB-E1: Tastenbeschriftung am Rechner L/W/S.
    await expect(page.getByTestId('action3')).toContainText('L');
    await expect(page.getByTestId('action2')).toContainText('W');
    await expect(page.getByTestId('action1')).toContainText('S');
    const start = (await snap(page)).vehicles[0]!;

    // W halten: beschleunigen; Beschriftung der unteren Taste wechselt auf „Bremsen“.
    await keys.down('KeyW');
    await expect(page.getByTestId('action1')).toContainText('Bremsen', { timeout: 10_000 });
    await simWait(page, 0.5);
    const moved = (await snap(page)).vehicles[0]!;
    expect(moved.x).toBeGreaterThan(start.x + 20);
    expect(moved.speed).toBeGreaterThan(0);

    // Lenken und Beschleunigen gleichzeitig (D lenkt rechts).
    await keys.hold('KeyD', 0.3);
    expect((await snap(page)).vehicles[0]!.heading).toBeGreaterThan(moved.heading);
    await keys.up('KeyW');
    // Freie Strecke mit sicherer Fahrt (unabhängig von der Dauer der bisherigen Schritte): Bremse wird in Fahrt gedrückt.
    await teleportVehicle(page, 'auto-01', 300, 600, 0, 150);

    // Bremse (S gehalten) bis Stillstand: kein Ausstieg durch Halten, E wird erst im Stillstand freigegeben.
    await keys.tap('KeyE'); // E in Fahrt: wirkungslos, nicht vorgemerkt
    await expect(page.getByTestId('action3')).toHaveAttribute('aria-disabled', 'true');
    await keys.down('KeyS');
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 15_000 }).toBeLessThanOrEqual(0);
    await keys.up('KeyS');
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 15_000 }).toBe(0);
    expect((await snap(page)).mode).toBe('driving');
    await expect(page.getByTestId('action3')).toHaveAttribute('aria-disabled', 'false');

    // Erneute bewusste Betätigung von E im Stillstand: Aussteigen.
    await keys.tap('KeyE');
    await expect.poll(async () => (await snap(page)).mode).toBe('onFoot');
    const s = await snap(page);
    expect(Math.hypot(s.player.x - s.vehicles[0]!.x, s.player.y - s.vehicles[0]!.y)).toBeGreaterThan(15);
  });

  test('Rückwärtsgang (EXT-01): S nach dem Stillstand weiter gehalten fährt rückwärts, begrenzt; Loslassen stoppt; kein Ausstieg', async ({ page, keys }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await keys.tap('KeyE');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await teleportVehicle(page, car.id, 300, 600, 0, 0);
    await keys.down('KeyS');
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 15_000 }).toBeLessThan(-10);
    await expect(page.getByTestId('action1')).toContainText('Rückwärts');
    await simWait(page, 1.2);
    const v = (await snap(page)).vehicles[0]!;
    expect(v.x).toBeLessThan(300 - 20); // entgegen der Fahrtrichtung (Kurs 0 = nach rechts)
    expect(v.speed).toBeGreaterThanOrEqual(-90 - 1e-6); // begrenzt auf maxReverse
    expect((await snap(page)).mode).toBe('driving');
    await keys.up('KeyS');
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 15_000 }).toBe(0);
    expect((await snap(page)).mode).toBe('driving');
  });

  test('Altzustände (EXT-01): beim Einsteigen gehaltene Bremse fährt nicht rückwärts; E vor dem Einsteigen steigt nicht aus', async ({ page, keys }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await keys.down('Space'); // Bremse zu Fuß gehalten (ohne Wirkung, ohne Bewegung)
    await keys.down('KeyE'); // Einsteigen; E bleibt gehalten
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await simWait(page, 1.2);
    expect((await snap(page)).vehicles[0]!.speed).toBe(0); // gehaltene Bremse: keine Rückwärtsfahrt
    expect((await snap(page)).mode).toBe('driving'); // gehaltenes E: kein Ausstieg im Einsteigeschritt
    await keys.up('Space');
    await keys.up('KeyE');
    await teleportVehicle(page, car.id, 300, 600, 0, 0);
    await keys.down('KeyS'); // bewusster neuer Druck
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 15_000 }).toBeLessThan(-10);
    await keys.up('KeyS');
  });

  test('Pause und Eingabe-Reset (EXT-01): gehaltenes S fährt nach der Pause nicht weiter rückwärts, E wird verworfen', async ({ page, keys }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await keys.tap('KeyE');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await teleportVehicle(page, car.id, 300, 600, 0, 0);
    await keys.down('KeyS');
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 15_000 }).toBeLessThan(-10);
    await page.keyboard.press('Escape'); // Pause setzt die Eingabe zurück
    await expect.poll(async () => (await snap(page)).paused).toBe(true);
    expect((await snap(page)).input).toMatchObject({ action1Held: false, action3Held: false, locked: true });
    await page.keyboard.press('Escape');
    await expect.poll(async () => (await snap(page)).paused).toBe(false);
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 15_000 }).toBe(0); // S ist verloren: ausrollen bis 0
    await keys.up('KeyS');
    expect((await snap(page)).mode).toBe('driving');
  });

  test('Tastatur-Autorepeat von S und E löst keinen Ausstieg aus; Bremse hat Vorrang vor W', async ({ page, keys }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await keys.tap('KeyE');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await teleportVehicle(page, 'auto-01', 300, 600, 0, 150);
    await keys.down('KeyS');
    // Autorepeat: wiederholte keydown-Ereignisse mit repeat=true bei gehaltener Taste.
    await page.evaluate(() => {
      for (let i = 0; i < 30; i++) {
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyS', repeat: true, cancelable: true }));
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', repeat: true, cancelable: true }));
      }
    });
    await keys.down('KeyW'); // Bremse hat Vorrang
    await expect.poll(async () => Math.abs((await snap(page)).vehicles[0]!.speed), { timeout: 15_000 }).toBeLessThan(0.5);
    await simWait(page, 0.5);
    expect((await snap(page)).mode).toBe('driving');
    expect(Math.abs((await snap(page)).vehicles[0]!.speed)).toBeLessThan(0.5); // trotz gehaltenem W
    await keys.up('KeyW');
    await keys.up('KeyS');
  });

  test('TB-E7: zu Fuß wirken F, K, S und Leertaste nicht als Interaktion, L steigt ein und aus; das Menü nennt die neue Belegung', async ({ page, keys }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await expect(page.getByTestId('action1')).toContainText('Einsteigen');
    await expect(page.getByTestId('action1').locator('.action-key')).toHaveText('L');
    for (const k of ['KeyF', 'KeyK', 'KeyS', 'Space']) await keys.tap(k);
    await simWait(page, 0.4);
    expect((await snap(page)).mode).toBe('onFoot');
    await keys.tap('KeyL');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await keys.tap('KeyL');
    await expect.poll(async () => (await snap(page)).mode).toBe('onFoot');
    await page.keyboard.press('Escape');
    const steuerung = page.getByTestId('menu-controls');
    await expect(steuerung).toContainText('L: Sprechen, Einsteigen, Aussteigen');
    await expect(steuerung).toContainText('W Gas, S Bremsen');
    await expect(steuerung).toContainText('O: Karte · P: Buch · Esc oder I: Menü');
    await page.keyboard.press('Escape');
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

  test('Kartenrand: Kontakt nachgewiesen, Fahrzeug löst sich per Gas und Gegenlenken tatsächlich vom Rand', async ({ page, keys }) => {
    // Randkontakt, Wegfahren und erneuter Stillstand brauchen bei Software-WebGL mehrere Zustands-Wartephasen.
    test.setTimeout(90_000);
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

    // 2) Gegenlenken bei gehaltenem Gas (ohne Rückwärtsgang): Das Fahrzeug löst sich tatsächlich vom Rand.
    await keys.down('KeyA');
    await expect
      .poll(async () => (await snap(page)).vehicles[0]!.x, { timeout: 30_000, message: 'Fahrzeug fährt vom Rand weg' })
      .toBeLessThan(pressing.vehicles[0]!.x - 60);
    const away = await snap(page);
    expect(away.mode).toBe('driving');
    expect(away.extremes.maxX).toBeLessThanOrEqual(map.width - 11 + 0.5); // gedreht: halbe Fahrzeugbreite bis zum Rand
    await keys.up('KeyA');
    await keys.up('KeyW');

    // 3) Danach wieder normal lenkbar: Gas + Lenken ändert den Kurs.
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 20_000 }).toBe(0);
    const h0 = (await snap(page)).vehicles[0]!.heading;
    await keys.down('KeyW');
    await keys.hold('KeyA', 0.5);
    await keys.up('KeyW');
    expect((await snap(page)).vehicles[0]!.heading).toBeLessThan(h0);
  });

  test('Kartenecke: Fahrzeug manövriert sich per Gas und Lenken tatsächlich aus der Nordostecke heraus', async ({ page, keys }) => {
    test.setTimeout(90_000);
    await openGame(page);
    const map = (await snap(page)).map;
    const cornerDist = (v: { x: number; y: number }): number => Math.hypot(map.width - v.x, v.y);
    // Einsteigen an der Ausgangsposition, dann auf freie Fläche nahe der Nordostecke setzen, Blick nach Nordosten (−45°).
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await keys.tap('KeyE');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await teleportVehicle(page, 'auto-01', map.width - 150, 150, -Math.PI / 4);
    await resetStats(page);

    // 1) In die Ecke fahren: Kontakt und Nähe zur Ecke nachweisen.
    await keys.down('KeyW');
    await expect
      .poll(async () => (await snap(page)).obstacleContacts, { timeout: 20_000, message: 'Kollisionskontakt in der Ecke' })
      .toBeGreaterThan(5);
    await expect
      .poll(async () => cornerDist((await snap(page)).vehicles[0]!), { timeout: 20_000, message: 'Fahrzeug steckt in der Ecke' })
      .toBeLessThan(90);
    const stuck = (await snap(page)).vehicles[0]!;

    // 2) Gegenlenken (nach links) bei gehaltenem Gas: Das Fahrzeug fährt tatsächlich aus der Ecke heraus.
    await keys.down('KeyA');
    await expect
      .poll(async () => cornerDist((await snap(page)).vehicles[0]!), { timeout: 30_000, message: 'Fahrzeug verlässt die Ecke' })
      .toBeGreaterThan(cornerDist(stuck) + 60);
    const out = await snap(page);
    expect(out.mode).toBe('driving');
    expect(out.extremes.maxX).toBeLessThanOrEqual(map.width - 11 + 0.5);
    expect(out.extremes.minY).toBeGreaterThanOrEqual(11 - 0.5);
    await keys.up('KeyA');
    await keys.up('KeyW');
  });

  test('R04: W zu Fuß gehalten und mit E eingestiegen – das Fahrzeug fährt nicht an; erst nach Loslassen und neuem Druck', async ({ page, keys }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await expect(page.getByTestId('action1')).toContainText('Einsteigen');
    await keys.down('KeyW');
    await keys.tap('KeyE');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await simWait(page, 0.8);
    expect((await snap(page)).vehicles[0]!.speed).toBe(0); // W wird weiter gehalten
    await keys.up('KeyW');
    await simWait(page, 0.1);
    expect((await snap(page)).vehicles[0]!.speed).toBe(0);
    await keys.down('KeyW');
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 20_000 }).toBeGreaterThan(20);
    await keys.up('KeyW');
  });

  test('Bremse (S): Bremsweg deutlich kürzer als freies Ausrollen aus gleicher Geschwindigkeit', async ({ page, keys }) => {
    await openGame(page);
    const X0 = 300;
    const Y0 = 600; // freie Straße, > 150 px geradeaus
    await teleportVehicle(page, 'auto-01', X0, Y0, 0);
    await teleport(page, X0, Y0 - 30);
    await keys.tap('KeyE');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');

    // Beide Messungen starten schrittgenau identisch: Teleport mit Startgeschwindigkeit, Drücken von S (nur Bremse
    // mit Brake, bei Speed 150 kein Ausstieg) und Start-Snapshot erfolgen synchron in einem einzigen Browseraufruf
    // (kein Simulationsschritt dazwischen). Das Ende wird im Browser pro Frame erkannt; Playwright-Abfragen
    // (Round-Trips) fügen weder Schritte hinzu noch verfälschen sie die Messung.
    const runOut = async (handbrake: boolean): Promise<{ distance: number; steps: number }> => {
      await teleportVehicle(page, 'auto-01', X0, Y0, 0, 0);
      try {
        return await page.evaluate(
          ({ x0, y0, brake }) =>
            new Promise<{ distance: number; steps: number }>((resolve, reject) => {
              const g = (window as unknown as {
                __gma: { snapshot(): Snapshot; teleportVehicle(id: string, x: number, y: number, h: number, speed: number): void };
              }).__gma;
              const key = (type: 'keydown' | 'keyup'): void => void window.dispatchEvent(new KeyboardEvent(type, { code: 'KeyS', cancelable: true }));
              g.teleportVehicle('auto-01', x0, y0, 0, 150);
              if (brake) key('keydown');
              const steps0 = g.snapshot().simSteps;
              const t0 = performance.now();
              const check = (): void => {
                const s = g.snapshot();
                if (Math.abs(s.vehicles[0]!.speed) < 0.5) {
                  if (brake) key('keyup');
                  resolve({ distance: s.vehicles[0]!.x - x0, steps: s.simSteps - steps0 });
                } else if (performance.now() - t0 > 20_000) reject(new Error('Fahrzeug kam nicht zum Stillstand'));
                else requestAnimationFrame(check);
              };
              requestAnimationFrame(check);
            }),
          { x0: X0, y0: Y0, brake: handbrake },
        );
      } finally {
        await keys.releaseAll();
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
