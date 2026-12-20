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

    await keys.tap('KeyL');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    // Stehend: E „Aussteigen“ (oben), P „Beschleunigen“ (Mitte), L „Rückwärts“ (unten); feste Positionen (E über P über L; auf Touch im Daumenbogen, HUD-4).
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

    // W/S (Pfeil hoch/runter) beschleunigen nicht mehr.
    const start = (await snap(page)).vehicles[0]!;
    await keys.hold('KeyW', 0.5);
    expect((await snap(page)).vehicles[0]!.speed).toBe(0);

    // P halten: beschleunigen; Beschriftung der unteren Taste wechselt auf „Bremsen“.
    await keys.down('KeyP');
    await expect(page.getByTestId('action1')).toContainText('Bremsen', { timeout: 10_000 });
    await simWait(page, 0.5);
    const moved = (await snap(page)).vehicles[0]!;
    expect(moved.x).toBeGreaterThan(start.x + 20);
    expect(moved.speed).toBeGreaterThan(0);

    // Lenken und Beschleunigen gleichzeitig (D lenkt rechts).
    await keys.hold('KeyD', 0.3);
    expect((await snap(page)).vehicles[0]!.heading).toBeGreaterThan(moved.heading);
    await keys.up('KeyP');
    // Freie Strecke mit sicherer Fahrt (unabhängig von der Dauer der bisherigen Schritte): Bremse wird in Fahrt gedrückt.
    await teleportVehicle(page, 'auto-01', 300, 600, 0, 150);

    // Bremse (L gehalten) bis Stillstand: kein Ausstieg durch Halten, E wird erst im Stillstand freigegeben.
    await keys.tap('KeyE'); // E in Fahrt: wirkungslos, nicht vorgemerkt
    await expect(page.getByTestId('action3')).toHaveAttribute('aria-disabled', 'true');
    await keys.down('KeyL');
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 15_000 }).toBeLessThanOrEqual(0);
    await keys.up('KeyL');
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 15_000 }).toBe(0);
    expect((await snap(page)).mode).toBe('driving');
    await expect(page.getByTestId('action3')).toHaveAttribute('aria-disabled', 'false');

    // Erneute bewusste Betätigung von E im Stillstand: Aussteigen.
    await keys.tap('KeyE');
    await expect.poll(async () => (await snap(page)).mode).toBe('onFoot');
    const s = await snap(page);
    expect(Math.hypot(s.player.x - s.vehicles[0]!.x, s.player.y - s.vehicles[0]!.y)).toBeGreaterThan(15);
  });

  test('Rückwärtsgang (EXT-01): L nach dem Stillstand weiter gehalten fährt rückwärts, begrenzt; Loslassen stoppt; kein Ausstieg', async ({ page, keys }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await keys.tap('KeyL');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await teleportVehicle(page, car.id, 300, 600, 0, 0);
    await keys.down('KeyL');
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 15_000 }).toBeLessThan(-10);
    await expect(page.getByTestId('action1')).toContainText('Rückwärts');
    await simWait(page, 1.2);
    const v = (await snap(page)).vehicles[0]!;
    expect(v.x).toBeLessThan(300 - 20); // entgegen der Fahrtrichtung (Kurs 0 = nach rechts)
    expect(v.speed).toBeGreaterThanOrEqual(-90 - 1e-6); // begrenzt auf maxReverse
    expect((await snap(page)).mode).toBe('driving');
    await keys.up('KeyL');
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 15_000 }).toBe(0);
    expect((await snap(page)).mode).toBe('driving');
  });

  test('Altzustände (EXT-01): beim Einsteigen gehaltenes L fährt nicht rückwärts; E vor dem Einsteigen steigt nicht aus', async ({ page, keys }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await keys.down('KeyE'); // zu Fuß ohne Wirkung, bleibt gehalten
    await keys.down('KeyL'); // Einsteigen mit gehaltenem L
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await simWait(page, 1.2);
    expect((await snap(page)).vehicles[0]!.speed).toBe(0); // gehaltenes L: keine Rückwärtsfahrt
    expect((await snap(page)).mode).toBe('driving'); // gehaltenes E: kein Ausstieg
    await keys.up('KeyL');
    await keys.up('KeyE');
    await teleportVehicle(page, car.id, 300, 600, 0, 0);
    await keys.down('KeyL'); // bewusster neuer Druck
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 15_000 }).toBeLessThan(-10);
    await keys.up('KeyL');
  });

  test('Pause und Eingabe-Reset (EXT-01): gehaltenes L fährt nach der Pause nicht weiter rückwärts, E wird verworfen', async ({ page, keys }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await keys.tap('KeyL');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await teleportVehicle(page, car.id, 300, 600, 0, 0);
    await keys.down('KeyL');
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 15_000 }).toBeLessThan(-10);
    await page.keyboard.press('Escape'); // Pause setzt die Eingabe zurück
    await expect.poll(async () => (await snap(page)).paused).toBe(true);
    expect((await snap(page)).input).toMatchObject({ action1Held: false, action3Held: false, locked: true });
    await page.keyboard.press('Escape');
    await expect.poll(async () => (await snap(page)).paused).toBe(false);
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 15_000 }).toBe(0); // L ist verloren: ausrollen bis 0
    await keys.up('KeyL');
    expect((await snap(page)).mode).toBe('driving');
  });

  test('Tastatur-Autorepeat von L löst keinen Ausstieg aus; Bremse hat Vorrang vor P', async ({ page, keys }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await keys.tap('KeyL');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await teleportVehicle(page, 'auto-01', 300, 600, 0, 150);
    await keys.down('KeyL');
    // Autorepeat: wiederholte keydown-Ereignisse mit repeat=true bei gehaltener Taste.
    await page.evaluate(() => {
      for (let i = 0; i < 30; i++) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyL', repeat: true, cancelable: true }));
    });
    await keys.down('KeyP'); // Bremse hat Vorrang
    await expect.poll(async () => Math.abs((await snap(page)).vehicles[0]!.speed), { timeout: 15_000 }).toBeLessThan(0.5);
    await simWait(page, 0.5);
    expect((await snap(page)).mode).toBe('driving');
    expect(Math.abs((await snap(page)).vehicles[0]!.speed)).toBeLessThan(0.5); // trotz gehaltenem P
    await keys.up('KeyP');
    await keys.up('KeyL');
  });

  test('zu Fuß wirken E, F, P ohne Fahrzeug nicht und das Menü nennt L/P/E', async ({ page, keys }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await expect(page.getByTestId('action1')).toContainText('Einsteigen');
    await expect(page.getByTestId('action1')).toContainText('L');
    await keys.tap('KeyE');
    await keys.tap('KeyF');
    await simWait(page, 0.4);
    expect((await snap(page)).mode).toBe('onFoot'); // E steigt nicht ein (E ist nur im Fahrzeug belegt)
    await keys.tap('KeyP'); // P zu Fuß: ohne Wirkung
    await simWait(page, 0.2);
    expect((await snap(page)).mode).toBe('onFoot');
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu')).toContainText('P: Beschleunigen');
    await expect(page.getByTestId('menu')).toContainText('L: Einsteigen, im Fahrzeug Bremsen');
    await expect(page.getByTestId('menu')).toContainText('E: Aussteigen (nur im Stillstand)');
    await page.keyboard.press('Escape');
  });

  test('Regression Review: Einsteigen durch einen Zaun ist nicht möglich (Fahrzeug 1060/849, Figur 1060/878)', async ({ page, keys }) => {
    await openGame(page);
    await teleportVehicle(page, 'auto-01', 1060, 849, 0); // Zaun der Testkarte: x 1000–1120, y 860–868
    await teleport(page, 1060, 878);
    await expect(page.getByTestId('action1')).toBeHidden(); // kein „Einsteigen“-Angebot
    await keys.tap('KeyL');
    await simWait(page, 0.3);
    const s = await snap(page);
    expect(s.mode).toBe('onFoot');
    expect(s.activeVehicleId).toBeNull();
    expect(s.actions).toEqual([]);

    // Von der freien Seite des Fahrzeugs (oberhalb) funktioniert es.
    await teleport(page, 1060, 849 - 30);
    await expect(page.getByTestId('action1')).toContainText('Einsteigen');
    await keys.tap('KeyL');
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
    await keys.tap('KeyL');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await resetStats(page);

    // 1) Volles Gas in den Rand: Kontakt muss tatsächlich stattfinden.
    await keys.down('KeyP');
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
    await keys.up('KeyP');

    // 3) Danach wieder normal lenkbar: Gas + Lenken ändert den Kurs.
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 20_000 }).toBe(0);
    const h0 = (await snap(page)).vehicles[0]!.heading;
    await keys.down('KeyP');
    await keys.hold('KeyA', 0.5);
    await keys.up('KeyP');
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
    await keys.tap('KeyL');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await teleportVehicle(page, 'auto-01', map.width - 150, 150, -Math.PI / 4);
    await resetStats(page);

    // 1) In die Ecke fahren: Kontakt und Nähe zur Ecke nachweisen.
    await keys.down('KeyP');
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
    await keys.up('KeyP');
  });

  test('R04: P zu Fuß gehalten und mit L eingestiegen – das Fahrzeug fährt nicht an; erst nach Loslassen und neuem Druck', async ({ page, keys }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await expect(page.getByTestId('action1')).toContainText('Einsteigen');
    await keys.down('KeyP');
    await keys.tap('KeyL');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await simWait(page, 0.8);
    expect((await snap(page)).vehicles[0]!.speed).toBe(0); // P wird weiter gehalten
    await keys.up('KeyP');
    await simWait(page, 0.1);
    expect((await snap(page)).vehicles[0]!.speed).toBe(0);
    await keys.down('KeyP');
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 20_000 }).toBeGreaterThan(20);
    await keys.up('KeyP');
  });

  test('Bremse (L): Bremsweg deutlich kürzer als freies Ausrollen aus gleicher Geschwindigkeit', async ({ page, keys }) => {
    await openGame(page);
    const X0 = 300;
    const Y0 = 600; // freie Straße, > 150 px geradeaus
    await teleportVehicle(page, 'auto-01', X0, Y0, 0);
    await teleport(page, X0, Y0 - 30);
    await keys.tap('KeyL');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');

    // Beide Messungen starten schrittgenau identisch: Teleport mit Startgeschwindigkeit, Drücken von L (nur Bremse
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
              const key = (type: 'keydown' | 'keyup'): void => void window.dispatchEvent(new KeyboardEvent(type, { code: 'KeyL', cancelable: true }));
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
