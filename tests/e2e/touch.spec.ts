import { expect, test } from '@playwright/test';
import { Touch, openGame, snap, teleport } from './helpers';

test.describe('Touch-Steuerung (iPad-Querformat, Chromium-Emulation)', () => {
  test.beforeEach(({ page }, testInfo) => {
    void page;
    test.skip(!testInfo.project.name.includes('ipad'), 'nur im Touch-Projekt');
  });

  test('Joystick und Aktionstasten sind sichtbar und groß genug (≥ 44 CSS-px)', async ({ page }) => {
    await openGame(page);
    const joy = await page.getByTestId('joystick').boundingBox();
    expect(joy!.width).toBeGreaterThanOrEqual(44);
    const menu = await page.getByTestId('menu-button').boundingBox();
    expect(menu!.height).toBeGreaterThanOrEqual(44);
    const vp = page.viewportSize()!;
    expect(joy!.x + joy!.width).toBeLessThan(vp.width / 2); // links
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    const act = await page.getByTestId('action1').boundingBox();
    expect(act!.height).toBeGreaterThanOrEqual(44);
    expect(act!.x).toBeGreaterThan(vp.width / 2); // rechts
  });

  test('Joystick bewegt die Spielfigur in alle Richtungen und stoppt beim Loslassen', async ({ page }) => {
    await openGame(page);
    const touch = await Touch.create(page);
    const b = (await page.getByTestId('joystick').boundingBox())!;
    const cx = b.x + b.width / 2;
    const cy = b.y + b.height / 2;

    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]] as const) {
      const before = (await snap(page)).player;
      await touch.start([{ x: cx, y: cy, id: 1 }]);
      await touch.move([{ x: cx + dx * 50, y: cy + dy * 50, id: 1 }]);
      await page.waitForTimeout(250);
      await touch.end();
      const after = (await snap(page)).player;
      expect((after.x - before.x) * dx + (after.y - before.y) * dy, `Richtung ${dx},${dy}`).toBeGreaterThan(10);
    }
    const stopped = (await snap(page)).player;
    await page.waitForTimeout(250);
    expect((await snap(page)).player).toEqual(stopped);
  });

  test('Aktionstaste per Tippen: Einsteigen und Aussteigen', async ({ page }) => {
    await openGame(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await page.getByTestId('action1').tap();
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await expect(page.getByTestId('action1')).toContainText('Aussteigen');
    await page.getByTestId('action1').tap();
    await expect.poll(async () => (await snap(page)).mode).toBe('onFoot');
  });

  test('Mehrfingerbedienung: Joystick gehalten + Aktionstaste getippt, Fahren mit Joystick', async ({ page }) => {
    await openGame(page);
    const touch = await Touch.create(page);
    const car = (await snap(page)).vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    const jb = (await page.getByTestId('joystick').boundingBox())!;
    const jx = jb.x + jb.width / 2;
    const jy = jb.y + jb.height / 2;
    const ab = (await page.getByTestId('action1').boundingBox())!;
    const ax = ab.x + ab.width / 2;
    const ay = ab.y + ab.height / 2;

    // Finger 1 am Joystick (leichte Auslenkung nach oben, Spielfigur läuft nach Norden)
    await touch.start([{ x: jx, y: jy, id: 1 }]);
    await touch.move([{ x: jx, y: jy - 10, id: 1 }]); // innerhalb Totzone/klein
    // Finger 2 tippt Aktionstaste, solange Finger 1 liegt
    await touch.start([{ x: jx, y: jy - 10, id: 1 }, { x: ax, y: ay, id: 2 }]);
    await touch.end([{ x: jx, y: jy - 10, id: 1 }]);
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');

    // Gas geben mit Joystick nach oben
    await touch.move([{ x: jx, y: jy - 55, id: 1 }]);
    await page.waitForTimeout(700);
    const v = (await snap(page)).vehicles[0]!;
    expect(v.speed).toBeGreaterThan(20);
    expect(v.x).toBeGreaterThan(car.x + 10);

    // Lenken: Joystick nach rechts-oben
    const h0 = v.heading;
    await touch.move([{ x: jx + 40, y: jy - 40, id: 1 }]);
    await page.waitForTimeout(500);
    expect((await snap(page)).vehicles[0]!.heading).toBeGreaterThan(h0);
    await touch.end();
  });

  test('Touch-Eingaben werden bei Pause gelöst', async ({ page }) => {
    await openGame(page);
    const touch = await Touch.create(page);
    const b = (await page.getByTestId('joystick').boundingBox())!;
    await touch.start([{ x: b.x + b.width / 2, y: b.y + b.height / 2, id: 1 }]);
    await touch.move([{ x: b.x + b.width / 2 + 50, y: b.y + b.height / 2, id: 1 }]);
    await page.waitForTimeout(150);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    const a = (await snap(page)).player;
    await page.waitForTimeout(300);
    expect((await snap(page)).player).toEqual(a);
    await touch.end();
  });
});

test.describe('Desktop ohne Touch', () => {
  test.beforeEach(({ page }, testInfo) => {
    void page;
    test.skip(testInfo.project.name.includes('ipad'), 'nur Desktop');
  });
  test('Joystick ist ohne Touchgerät ausgeblendet', async ({ page }) => {
    await openGame(page);
    await expect(page.getByTestId('joystick')).toBeHidden();
  });
});
