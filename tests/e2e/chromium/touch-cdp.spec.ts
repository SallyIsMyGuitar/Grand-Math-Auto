// Chromium-spezifisch: echte Touch-Ereignisse über das Chrome DevTools Protocol (CDPSession).
// WebKit/Safari bietet kein CDP, daher läuft diese Datei dort bewusst nicht (playwright.config.ts).
// Natives Mehrfinger-Verhalten von iPadOS (Systemgesten, Palm Rejection, Safari-Overlays) bleibt dem
// Test auf einem echten iPad vorbehalten (TESTING.md, iPad-Checkliste).
import type { Page } from '@playwright/test';
import { captureNextStep, expect, frames, freezeFrames, openGame, simWait, snap, teleport, teleportVehicle, test, type Touch } from '../helpers';

// Zustandsbasiert: erst auf tatsächliche Sichtbarkeit warten (HUD-Elemente erscheinen verzögert, z. B. die
// Aktionstaste nach dem Teleportieren), dann die Bounding-Box lesen. Budget großzügig für Software-WebGL.
const center = async (page: Page, testId: string): Promise<{ x: number; y: number }> => {
  await expect(page.getByTestId(testId)).toBeVisible({ timeout: 15_000 });
  const b = (await page.getByTestId(testId).boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};

/** Merkt sich die pointerId des letzten pointerdown auf einem Element (für lostpointercapture-Tests). */
const trackPointerId = (page: Page, testId: string): Promise<void> =>
  page.getByTestId(testId).evaluate((el) => {
    el.addEventListener('pointerdown', (e) => ((window as unknown as { __pid: number }).__pid = (e as PointerEvent).pointerId));
  });

async function holdJoystickRight(page: Page, touch: Touch): Promise<void> {
  const j = await center(page, 'joystick');
  await touch.start([{ x: j.x, y: j.y, id: 1 }]);
  await touch.move([{ x: j.x + 50, y: j.y, id: 1 }]);
  await expect.poll(async () => (await snap(page)).input.axisX, { timeout: 15_000 }).toBeGreaterThan(0.5);
}

test.describe('Touch-Steuerung per CDP (Chromium-Emulation, kein echtes iPad)', () => {
  // Testbudget 90 s: Obergrenze je Test, KEINE Summe garantierter Wartezeiten. Die längste Wartekette (Mehrfingertest) kann
  // theoretisch länger sein (Spielstart ≤ 30 s, zweimal Sichtbarkeit je ≤ 15 s, Einsteigen 5 s, Geschwindigkeit/Wegstrecke ≤ 20 s,
  // Lenken ≤ 15 s = 100 s) – dann bricht das Testbudget zuerst ab. Im Normalfall enden die Tests nach wenigen Sekunden, da alle
  // Wartepunkte zustandsbasiert sind; das Budget deckt nur langsames Software-WebGL ab und wurde nicht erhöht.
  test.describe.configure({ timeout: 90_000 });

  test('Joystick bewegt die Spielfigur in alle Richtungen und stoppt beim Loslassen', async ({ page, touch }) => {
    await openGame(page);
    const j = await center(page, 'joystick');
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]] as const) {
      const before = (await snap(page)).player;
      await touch.start([{ x: j.x, y: j.y, id: 1 }]);
      await touch.move([{ x: j.x + dx * 50, y: j.y + dy * 50, id: 1 }]);
      await expect
        .poll(async () => {
          const p = (await snap(page)).player;
          return (p.x - before.x) * dx + (p.y - before.y) * dy;
        }, { timeout: 15_000, message: `Richtung ${dx},${dy}` })
        .toBeGreaterThan(10);
      await touch.end();
    }
    expect((await snap(page)).input.axisX).toBe(0);
    const stopped = (await snap(page)).player;
    await simWait(page, 0.3);
    expect((await snap(page)).player).toEqual(stopped);
  });

  test('Mehrfingerbedienung: Joystick (nur Lenken), P-Taste (Gas) und L-Taste (Bremse) gleichzeitig; Aussteigen (E) erst nach neuem Tipp', async ({ page, touch }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    const j = await center(page, 'joystick');
    const lower = await center(page, 'action1'); // untere Taste (L)

    await page.getByTestId('action1').tap(); // Einsteigen (L)
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await touch.start([{ x: j.x, y: j.y, id: 1 }]);

    // Joystick nur nach oben: keine Beschleunigung (vertikal ohne Wirkung im Fahrzeug).
    await touch.move([{ x: j.x, y: j.y - 55, id: 1 }]);
    await expect.poll(async () => (await snap(page)).input.axisY).toBeLessThan(-0.5);
    await simWait(page, 0.5);
    expect((await snap(page)).vehicles[0]!.speed).toBe(0);

    // Obere Taste (P) mit zweitem Finger halten: beschleunigen.
    await expect(page.getByTestId('action2')).toContainText('Beschleunigen');
    const upper = await center(page, 'action2');
    await touch.start([{ x: upper.x, y: upper.y, id: 3 }]);
    // Geschwindigkeit UND Wegstrecke gemeinsam abwarten (Beschleunigungsphase); Grenzwerte: speed > 20, x > Start + 5.
    await expect
      .poll(
        async () => {
          const v = (await snap(page)).vehicles[0]!;
          return v.speed > 20 && v.x > car.x + 5;
        },
        { timeout: 20_000, message: 'Fahrzeug erreicht Geschwindigkeit > 20 und Wegstrecke > 5' },
      )
      .toBe(true);

    // Gleichzeitig lenken (Joystick rechts) und beschleunigen.
    const h0 = (await snap(page)).vehicles[0]!.heading;
    await touch.move([{ x: j.x + 50, y: j.y - 20, id: 1 }]);
    await expect.poll(async () => (await snap(page)).vehicles[0]!.heading, { timeout: 15_000 }).toBeGreaterThan(h0);
    await expect(page.getByTestId('action1')).toContainText('Bremsen');

    // Dritter Finger auf der unteren Taste (L): Bremse hat Vorrang trotz gehaltenem P und Lenkung.
    await touch.start([{ x: lower.x, y: lower.y, id: 4 }]);
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 20_000 }).toBe(0);
    await simWait(page, 0.5);
    expect((await snap(page)).mode).toBe('driving'); // gehaltene Bremse steigt nie aus
    expect((await snap(page)).vehicles[0]!.speed).toBe(0);
    await expect(page.getByTestId('action3')).toContainText('Aussteigen');
    await expect(page.getByTestId('action3')).toHaveAttribute('aria-disabled', 'false');

    // Bremse loslassen (P hält weiter): kein Ausstieg, das Fahrzeug beschleunigt wieder.
    await touch.end([4]);
    await expect.poll(async () => (await snap(page)).input.action1Held).toBe(false);
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed).toBeGreaterThan(5);
    expect((await snap(page)).mode).toBe('driving');

    // Alle Finger weg, ausrollen; erst ein neuer, bewusster Tipp steigt aus.
    await touch.end();
    await expect.poll(async () => (await snap(page)).input).toMatchObject({ axisX: 0, axisY: 0, action1Held: false, action2Held: false });
    await expect(page.getByTestId('action3')).toHaveAttribute('aria-disabled', 'false', { timeout: 20_000 }); // Stillstand: speed === 0
    expect((await snap(page)).vehicles[0]!.speed).toBe(0);
    expect((await snap(page)).mode).toBe('driving');
    const exit = await center(page, 'action3');
    await touch.start([{ x: exit.x, y: exit.y, id: 5 }]);
    await touch.end();
    await expect.poll(async () => (await snap(page)).mode).toBe('onFoot');
  });

  test('Rückwärtsgang per Touch (EXT-01): L nach Stillstand gehalten + Joystick lenkt gleichzeitig; E in Fahrt wirkungslos; Pause löst L', async ({ page, touch }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await page.getByTestId('action1').tap(); // Einsteigen
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await teleportVehicle(page, car.id, 300, 600, 0, 0);
    const lower = await center(page, 'action1');
    const j = await center(page, 'joystick');
    const exit = await center(page, 'action3');

    await touch.start([{ x: lower.x, y: lower.y, id: 1 }]); // L halten
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 20_000 }).toBeLessThan(-10);
    const h0 = (await snap(page)).vehicles[0]!.heading;
    await touch.start([{ x: j.x, y: j.y, id: 2 }]); // zweiter Finger: Joystick
    await touch.move([{ x: j.x + 50, y: j.y, id: 2 }]);
    await expect.poll(async () => (await snap(page)).vehicles[0]!.heading, { timeout: 15_000 }).not.toBeCloseTo(h0, 3);
    expect((await snap(page)).vehicles[0]!.speed).toBeGreaterThanOrEqual(-90 - 1e-6);

    // Dritter Finger auf E während der Rückwärtsfahrt: gesperrt, kein Ausstieg.
    await touch.start([{ x: exit.x, y: exit.y, id: 3 }]);
    await touch.end([3]);
    await simWait(page, 0.3);
    expect((await snap(page)).mode).toBe('driving');

    // Pause: alle Tasten werden gelöst; nach dem Fortsetzen fährt das Fahrzeug nicht weiter rückwärts.
    await page.keyboard.press('Escape');
    await expect.poll(async () => (await snap(page)).paused).toBe(true);
    expect((await snap(page)).input).toMatchObject({ action1Held: false, action3Held: false, axisX: 0, locked: true });
    await page.keyboard.press('Escape');
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 15_000 }).toBe(0);
    await touch.end();
    expect((await snap(page)).input).toMatchObject({ action1Held: false, action3Held: false });
    expect((await snap(page)).mode).toBe('driving');
  });

  test('Touch-Eingaben werden bei Pause gelöst; der noch aufliegende Finger bewegt nach dem Fortsetzen nichts', async ({ page, touch }) => {
    await openGame(page);
    await holdJoystickRight(page, touch);
    await page.keyboard.press('Escape');
    expect((await snap(page)).input).toMatchObject({ axisX: 0, axisY: 0, locked: true });
    await page.keyboard.press('Escape');
    const a = (await snap(page)).player;
    await touch.move([{ x: (await center(page, 'joystick')).x + 50, y: (await center(page, 'joystick')).y, id: 1 }]);
    await simWait(page, 0.4);
    expect((await snap(page)).player).toEqual(a); // Finger liegt noch, ist aber „verloren“
    expect((await snap(page)).input.axisX).toBe(0);
    await touch.end();
  });

  test('pointercancel (touchCancel) löst den Joystick', async ({ page, touch }) => {
    await openGame(page);
    await holdJoystickRight(page, touch);
    await touch.cancel();
    await expect.poll(async () => (await snap(page)).input.axisX).toBe(0);
    const a = (await snap(page)).player;
    await simWait(page, 0.4);
    expect((await snap(page)).player).toEqual(a);
  });

  test('lostpointercapture löst den Joystick', async ({ page, touch }) => {
    await openGame(page);
    await trackPointerId(page, 'joystick');
    await holdJoystickRight(page, touch);
    await page.getByTestId('joystick').evaluate((el) => el.releasePointerCapture((window as unknown as { __pid: number }).__pid));
    // Laut Spezifikation wird die Aufhebung beim nächsten Zeigerereignis verarbeitet → Finger minimal bewegen.
    const j = await center(page, 'joystick');
    await touch.move([{ x: j.x + 51, y: j.y, id: 1 }]);
    await expect.poll(async () => (await snap(page)).input.axisX).toBe(0);
    const a = (await snap(page)).player;
    await simWait(page, 0.4);
    expect((await snap(page)).player).toEqual(a);
  });

  test('Obere Aktionstaste (P, Beschleunigen): pointercancel und lostpointercapture lösen sie', async ({ page, touch }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await page.getByTestId('action1').tap();
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await trackPointerId(page, 'action2');

    const b = await center(page, 'action2');
    await touch.start([{ x: b.x, y: b.y, id: 3 }]);
    await expect.poll(async () => (await snap(page)).input.action2Held).toBe(true);
    await touch.cancel();
    await expect.poll(async () => (await snap(page)).input.action2Held).toBe(false);

    await touch.start([{ x: b.x, y: b.y, id: 3 }]);
    await expect.poll(async () => (await snap(page)).input.action2Held).toBe(true);
    await touch.move([{ x: b.x + 3, y: b.y + 3, id: 3 }]); // Capture wird erst beim nächsten Zeigerereignis wirksam
    await page.getByTestId('action2').evaluate((el) => el.releasePointerCapture((window as unknown as { __pid: number }).__pid));
    await touch.move([{ x: b.x + 6, y: b.y + 6, id: 3 }]); // nächstes Zeigerereignis verarbeitet die Aufhebung
    await expect.poll(async () => (await snap(page)).input.action2Held).toBe(false);
  });

  test('R01: abgebrochener Tipp (pointerdown + touchCancel vor dem nächsten Simulationsschritt) wechselt kein Fahrzeug', async ({ page, touch }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    const b = await center(page, 'action1');
    // Verzögerter Simulationsschritt (wie im Codex-Nachreview): Bildanforderungen werden angehalten, bis der Tipp vorbei ist.
    await page.evaluate(() => {
      const w = window as unknown as { __held: FrameRequestCallback[] | null; __raf: typeof requestAnimationFrame };
      w.__raf = window.requestAnimationFrame.bind(window);
      w.__held = [];
      window.requestAnimationFrame = (cb) => (w.__held!.push(cb), w.__held!.length);
    });
    const resume = (): Promise<void> =>
      page.evaluate(() => {
        const w = window as unknown as { __held: FrameRequestCallback[] | null; __raf: typeof requestAnimationFrame };
        window.requestAnimationFrame = w.__raf;
        const held = w.__held ?? [];
        w.__held = null;
        for (const cb of held) w.__raf(cb);
      });
    try {
      await touch.start([{ x: b.x, y: b.y, id: 1 }]);
      await touch.cancel();
    } finally {
      await resume();
    }
    const steps = (await snap(page)).simSteps;
    await simWait(page, 0.5);
    expect((await snap(page)).simSteps).toBeGreaterThan(steps);
    expect((await snap(page)).mode).toBe('onFoot');
    // Gegenprobe: ein regulärer Tipp danach funktioniert weiterhin genau einmal.
    await touch.start([{ x: b.x, y: b.y, id: 2 }]);
    await touch.end();
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
  });

  test('R01 (Phase 1.3): gültiger Tipp, dann abgebrochener Tipp vor demselben Simulationsschritt – der gültige Tipp bleibt', async ({ page, touch }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    const b = await center(page, 'action1');
    await page.evaluate(() => {
      const w = window as unknown as { __held: FrameRequestCallback[] | null; __raf: typeof requestAnimationFrame };
      w.__raf = window.requestAnimationFrame.bind(window);
      w.__held = [];
      window.requestAnimationFrame = (cb) => (w.__held!.push(cb), w.__held!.length);
    });
    try {
      await touch.start([{ x: b.x, y: b.y, id: 1 }]);
      await touch.end();
      await touch.start([{ x: b.x, y: b.y, id: 2 }]);
      await touch.cancel();
    } finally {
      await page.evaluate(() => {
        const w = window as unknown as { __held: FrameRequestCallback[] | null; __raf: typeof requestAnimationFrame };
        window.requestAnimationFrame = w.__raf;
        const held = w.__held ?? [];
        w.__held = null;
        for (const cb of held) w.__raf(cb);
      });
    }
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    // Die Flanke wurde genau einmal konsumiert: das Fahrzeug wird nicht sofort wieder verlassen.
    const steps = (await snap(page)).simSteps;
    await simWait(page, 0.5);
    expect((await snap(page)).simSteps).toBeGreaterThan(steps);
    expect((await snap(page)).mode).toBe('driving');
  });

  test('gehaltene untere Taste (L, Bremse) wird bei Pause gelöst und löst danach keinen Ausstieg aus', async ({ page, touch }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await page.getByTestId('action1').tap();
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    const b = await center(page, 'action1'); // Sichtbarkeit abwarten, bevor die Simulation angehalten wird

    // Startgeschwindigkeit und Berührung laufen in einem angehaltenen Simulationszustand ab: zwischen dem Setzen der
    // Geschwindigkeit und dem Touch vergeht keine Simulationszeit (kein Abbremsen bis zum Stillstand dazwischen).
    const resume = await freezeFrames(page);
    let firstStep;
    try {
      const frozen = (await snap(page)).simSteps;
      await teleportVehicle(page, 'auto-01', 300, 600, 0, 150);
      const moving = (await snap(page)).vehicles[0]!;
      expect(moving.speed).toBe(150);
      await touch.start([{ x: b.x, y: b.y, id: 3 }]);
      await expect.poll(async () => (await snap(page)).input.action1Held).toBe(true);
      expect((await snap(page)).simSteps).toBe(frozen); // bis hierher ist keine Simulationszeit vergangen
      firstStep = await captureNextStep(page);
    } finally {
      await resume();
    }

    // Nach dem ersten Simulationsschritt: weiterhin im Fahrzeug (L in Fahrt bremst, steigt nicht aus).
    const afterStep = await firstStep.evaluate(({ result }) => result);
    await firstStep.dispose();
    expect(afterStep.mode).toBe('driving');
    expect(afterStep.activeVehicleId).toBe('auto-01');
    expect(afterStep.vehicles[0]!.x).toBeGreaterThan(300);
    expect(afterStep.vehicles[0]!.speed).toBeGreaterThan(0);
    expect(afterStep.vehicles[0]!.speed).toBeLessThan(150);

    // Pause: Eingabe wird gelöst, nach dem Fortsetzen löst der noch aufliegende Finger nichts aus.
    await page.keyboard.press('Escape');
    const paused = await snap(page);
    expect(paused.paused).toBe(true);
    expect(paused.input).toMatchObject({ action1Held: false, locked: true });
    await frames(page);
    expect((await snap(page)).simSteps).toBe(paused.simSteps);
    await page.keyboard.press('Escape');
    await expect.poll(async () => (await snap(page)).simSteps).toBeGreaterThan(paused.simSteps);
    await expect.poll(async () => (await snap(page)).vehicles[0]!.speed, { timeout: 20_000 }).toBe(0);
    const resumed = await snap(page);
    expect(resumed.mode).toBe('driving');
    expect(resumed.input).toMatchObject({ action1Held: false, locked: false });
    await touch.end();
    await simWait(page, 0.4);
    const end = await snap(page);
    expect(end.mode).toBe('driving');
    expect(end.input.action1Held).toBe(false);
  });

  test('R02: Lenkwert hängt nur vom horizontalen Joystick-Versatz ab (dx = 50 px bei dy = 0 und dy = 80 px)', async ({ page, touch }) => {
    await openGame(page);
    const j = await center(page, 'joystick');
    await touch.start([{ x: j.x, y: j.y, id: 1 }]);
    await touch.move([{ x: j.x + 50, y: j.y, id: 1 }]);
    await expect.poll(async () => (await snap(page)).input.steer, { timeout: 15_000 }).toBeGreaterThan(0.7);
    const flat = (await snap(page)).input.steer;
    await touch.move([{ x: j.x + 50, y: j.y + 80, id: 1 }]);
    await expect.poll(async () => (await snap(page)).input.axisY, { timeout: 15_000 }).toBeGreaterThan(0.5);
    expect((await snap(page)).input.steer).toBe(flat);
    await touch.move([{ x: j.x, y: j.y + 80, id: 1 }]); // rein vertikal
    await expect.poll(async () => (await snap(page)).input.axisX, { timeout: 15_000 }).toBeCloseTo(0, 5);
    expect((await snap(page)).input.steer).toBe(0);
    await touch.end();
    await expect.poll(async () => (await snap(page)).input).toMatchObject({ axisX: 0, axisY: 0, steer: 0 });
  });

  test('gehaltene Aktionstaste wird beim Öffnen des Menüs gelöst', async ({ page, touch }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await page.getByTestId('action1').tap();
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    const b = await center(page, 'action2');
    await touch.start([{ x: b.x, y: b.y, id: 3 }]);
    await expect.poll(async () => (await snap(page)).input.action2Held).toBe(true);
    await page.keyboard.press('Escape');
    expect((await snap(page)).input).toMatchObject({ action2Held: false, locked: true });
    await page.keyboard.press('Escape');
    expect((await snap(page)).input.action2Held).toBe(false);
  });
});
