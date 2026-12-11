// Interne Kartenwahl und Welten (ZH-02, ZH-03, ZH-05, ZH-07). Browserübergreifend (Chromium, Canvas-Fallback, WebKit-Emulation).
// Läuft gegen den instrumentierten E2E-Build, der als einziger `?welt=…` auswertet (F1, geändert 11.12.2026: kein öffentlicher
// URL-Parameter) und zusätzlich die synthetische Testwelt `fixture-kanaele` enthält.
import { kanaeleSpec } from '../../../src/testing/fixtures/kanaeleFixture';
import { deriveBarrier } from '../../../src/world/spec/derive';
import { destroyGame, expect, openGame, resetStats, restartGame, simWait, snap, teleport, teleportVehicle, test } from '../helpers';

const south = deriveBarrier(kanaeleSpec.barriers!.find((b) => b.id === 'fx-sperre-s')!);
if (typeof south === 'string') throw new Error(south);
const posts = south.posts;
const gapCenter = (posts[2]!.x + posts[2]!.w + posts[3]!.x) / 2;
const postCenter = posts[4]!.x + posts[4]!.w / 2;

test.describe('Kartenwahl', () => {
  for (const query of ['', '?other=1']) {
    test(`"${query || '(ohne Parameter)'}" lädt die Standardwelt Zahlenheim ohne Hinweis`, async ({ page }) => {
      const errors = await openGame(page, query, null);
      const s = await snap(page);
      expect(s.map).toMatchObject({ id: 'zahlenheim', width: 5120, height: 3840 });
      expect(s.chunks).not.toBeNull();
      await expect(page.getByTestId('world-label')).toContainText('Zahlenheim');
      await expect(page.getByTestId('world-notice')).toHaveCount(0);
      expect(errors).toEqual([]);
    });
  }

  for (const query of ['?welt=diedorf', '?welt=DIEDORF']) {
    test(`"${query}" lädt die technische Testfixture Diedorf ohne Chunk-Renderer`, async ({ page }) => {
      const errors = await openGame(page, query);
      const s = await snap(page);
      expect(s.map).toMatchObject({ id: 'diedorf-testkarte', width: 1600, height: 1200 });
      expect(s.chunks).toBeNull();
      await expect(page.getByTestId('world-label')).toContainText('Diedorf (Testkarte)');
      await expect(page.getByTestId('world-notice')).toHaveCount(0);
      expect(errors).toEqual([]);
    });
  }

  for (const [query, hint] of [
    ['?welt=unbekannt', 'Unbekannte Welt'],
    ['?welt=', 'leer'],
    ['?welt=a&welt=b', 'mehrfach'],
    [`?welt=${'x'.repeat(80)}`, 'zu lang'],
    ['?welt=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E', 'Unbekannte Welt'],
  ] as const) {
    test(`ungültig (${query.slice(0, 30)}): Rückfall auf Zahlenheim mit Hinweis`, async ({ page }) => {
      const errors = await openGame(page, query);
      expect((await snap(page)).map.id).toBe('zahlenheim');
      const notice = page.getByTestId('world-notice');
      await expect(notice).toBeVisible();
      await expect(notice).toContainText(hint);
      await expect(page.locator('#hud img')).toHaveCount(0); // Parameter wird nie als HTML eingefügt
      expect(errors).toEqual([]);
    });
  }
});

test.describe('Zahlenheim mit Chunk-Renderer', () => {
  test('lädt 5120 × 3840, Start (2720, 2040), Chunks begrenzt, Canvas nicht leer', async ({ page }) => {
    const errors = await openGame(page, '?welt=zahlenheim');
    const s = await snap(page);
    expect(s.map).toMatchObject({ id: 'zahlenheim', width: 5120, height: 3840 });
    expect(s.player.x).toBeCloseTo(2720, 0);
    expect(s.player.y).toBeCloseTo(2040, 0);
    expect(s.chunks).not.toBeNull();
    const c = s.chunks!;
    expect(c.resident).toBeGreaterThan(0);
    expect(c.resident).toBeLessThanOrEqual(c.maxChunks);
    expect(c.textureCount).toBe(c.resident);
    expect(c.overLimitSteps).toBe(0);
    await expect(page.getByTestId('world-label')).toContainText('Zahlenheim');
    await expect.poll(async () => (await page.locator('#game canvas').screenshot()).length, { timeout: 10_000 }).toBeGreaterThan(1500);
    expect(errors).toEqual([]);
  });

  test('Bewegung über die Karte: Cache bleibt begrenzt, Chunks werden verdrängt, Texturen lecken nicht', async ({ page }) => {
    const errors = await openGame(page, '?welt=fixture-kanaele');
    const base = await snap(page);
    const baseTextures = base.textureKeys;
    for (const [x, y] of [[4800, 3600], [320, 3600], [4800, 300], [2560, 1920], [320, 320], [4800, 1920], [320, 1920], [2560, 3600], [2560, 300]] as const) {
      await teleport(page, x, y);
      await simWait(page, 0.4);
      const c = (await snap(page)).chunks!;
      expect(c.resident).toBeLessThanOrEqual(c.maxChunks);
      expect(c.textureCount).toBe(c.resident);
    }
    const end = (await snap(page)).chunks!;
    expect(end.totalBakes).toBeGreaterThan(end.maxChunks);
    expect(end.totalEvictions).toBeGreaterThan(0);
    expect(end.peakResident).toBeLessThanOrEqual(end.maxChunks);
    // Tatsächlicher Bedarf (nicht durch die Obergrenze gedeckelt, ZH-R10): sichtbare und benötigte Chunks passen ins Limit.
    expect(end.peakVisible).toBeGreaterThan(0);
    expect(end.peakVisible).toBeLessThanOrEqual(end.peakWanted);
    expect(end.peakWanted).toBeLessThanOrEqual(end.maxChunks);
    expect(end.overLimitSteps).toBe(0);
    expect((await snap(page)).textureKeys).toBeLessThanOrEqual(baseTextures + end.maxChunks);
    expect(errors).toEqual([]);
  });

  test('Neustart und Zerstören geben alle Chunk-Texturen frei', async ({ page, browserName }, testInfo) => {
    // Phasers WebAudio-Manager wirft beim Zerstören des Spiels in WebKit gelegentlich InvalidStateError (AudioContext bereits
    // geschlossen). Das ist Phaser-Teardown ohne Bezug zur Karte (in CI beobachtet). Geduldet wird es deshalb eng begrenzt:
    // nur in WebKit, nur dieser Wortlaut, nur in den beiden Teardown-Fenstern (Neustart, Zerstören) und höchstens zweimal je
    // Fenster. Fehler beim Laden und im Normalbetrieb sowie jeder andere Fehler bleiben in allen Browsern ein Testfehler.
    const audioTeardown = /^(pageerror|console): .*InvalidStateError: (AudioDestinationNode is not initialized|Context is closed)/;
    const tolerated: string[] = [];
    const strictOf = (window: string[]): string[] => {
      const rest: string[] = [];
      for (const e of window) {
        if (browserName === 'webkit' && audioTeardown.test(e)) tolerated.push(e);
        else rest.push(e);
      }
      return rest;
    };

    const errors = await openGame(page, '?welt=fixture-kanaele');
    const before = await snap(page);
    expect(errors, 'Fehler beim Laden (nichts wird geduldet)').toEqual([]);

    // Fenster 1: Neustart (zerstört und erzeugt das Phaser-Spiel neu).
    const restartFrom = errors.length;
    await restartGame(page);
    await expect.poll(async () => (await snap(page)).chunks?.resident ?? 0).toBeGreaterThan(0);
    const after = await snap(page);
    expect(after.map.id).toBe('fixture-kanaele');
    // Chunk-Texturen hängen vom Vorab-Backen ab; verglichen werden die übrigen Texturen (Leck → Anzahl wächst).
    expect(after.textureKeys - after.chunks!.textureCount).toBe(before.textureKeys - before.chunks!.textureCount);
    expect(strictOf(errors.slice(restartFrom)), 'Fehler beim Neustart').toEqual([]);

    // Fenster 2: Zerstören.
    const destroyFrom = errors.length;
    await destroyGame(page);
    expect(await page.evaluate(() => (window as unknown as { __gma: { isRunning(): boolean } }).__gma.isRunning())).toBe(false);
    await expect(page.locator('#game canvas')).toHaveCount(0);
    expect(strictOf(errors.slice(destroyFrom)), 'Fehler beim Zerstören').toEqual([]);

    // Nachläufer: auch nach dem Zerstören tritt kein anderer Fehler mehr auf.
    const settled = errors.length;
    await page.waitForTimeout(250);
    expect(strictOf(errors.slice(settled)), 'Nachläufer nach dem Zerstören').toEqual([]);

    // Die Duldung ist begrenzt und wird sichtbar gemacht (nicht stillschweigend).
    expect(tolerated.length, 'geduldete Teardown-Fehler (höchstens 2 je Fenster)').toBeLessThanOrEqual(4);
    if (tolerated.length > 0) testInfo.annotations.push({ type: 'webkit-audio-teardown', description: `${tolerated.length} geduldet: ${tolerated[0]}` });
  });
});

test.describe('Kollisionskanäle im Browser (Testwelt fixture-kanaele)', () => {
  test('Spielfigur passt durch die Pollerlücke, wird aber von einem Poller aufgehalten', async ({ page, keys }) => {
    await openGame(page, '?welt=fixture-kanaele');
    await teleport(page, gapCenter, 470);
    await keys.hold('KeyW', 2);
    expect((await snap(page)).player.y).toBeLessThan(380);
    await teleport(page, postCenter, 470);
    await keys.hold('KeyW', 2);
    expect((await snap(page)).player.y).toBeGreaterThan(416);
  });

  test('Fahrzeug dringt auch durch die Pollerlücke nicht in die autofreie Zone ein', async ({ page, keys }) => {
    await openGame(page, '?welt=fixture-kanaele');
    await teleportVehicle(page, 'fx-auto-1', gapCenter, 580, -Math.PI / 2, 0);
    await teleport(page, gapCenter - 26, 580);
    await keys.tap('KeyL');
    await expect.poll(async () => (await snap(page)).mode, { message: 'Einsteigen' }).toBe('driving');
    await resetStats(page);
    await keys.hold('KeyP', 3);
    const s = await snap(page);
    expect(s.extremes.minY).toBeGreaterThan(416); // Mittelpunkt bleibt südlich der Sperrlinie
    expect(s.obstacleContacts).toBeGreaterThan(0); // und stößt tatsächlich an
  });

  test('Fußgängersperre hält nur die Spielfigur, Fahrzeugsperre nur das Fahrzeug', async ({ page, keys }) => {
    await openGame(page, '?welt=fixture-kanaele');
    // Zu Fuß: x=1760 blockiert, x=1904 nicht.
    await teleport(page, 1700, 640);
    await keys.hold('KeyD', 1.6);
    expect((await snap(page)).player.x).toBeLessThan(1760);
    await teleport(page, 1850, 640);
    await keys.hold('KeyD', 1.6);
    expect((await snap(page)).player.x).toBeGreaterThan(1930);
    // Mit dem Auto: x=1760 offen, x=1904 blockiert.
    await teleportVehicle(page, 'fx-auto-2', 1650, 640, 0, 0);
    await teleport(page, 1650, 640 + 28);
    await keys.tap('KeyL');
    await expect.poll(async () => (await snap(page)).mode, { message: 'Einsteigen' }).toBe('driving');
    await resetStats(page);
    await keys.hold('KeyP', 3);
    const s = await snap(page);
    expect(s.extremes.maxX).toBeGreaterThan(1790);
    expect(s.extremes.maxX).toBeLessThan(1904);
  });
});
