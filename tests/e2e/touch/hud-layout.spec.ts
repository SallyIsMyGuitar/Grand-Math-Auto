// ZH-R19: Menü, Minimap, Joystick und alle drei Aktionstasten (E, P, L) dürfen sich in keiner unterstützten Querformatgröße
// überlappen. Geprüft wird nicht nur die Geometrie (Rechtecke), sondern der tatsächliche Treffer (elementFromPoint) und das Tippen
// mit echten Touch-Koordinaten: Ein Tipp auf „Menü“ darf nie eine Aktionstaste auslösen (z. B. Aussteigen).
import type { Locator, Page } from '@playwright/test';
import { expect, openGame, simWait, snap, teleport, teleportVehicle, test } from '../helpers';

/** Unterstützte Querformatgrößen: kleines iPhone-Querformat bis großes iPad-Querformat. */
export const LANDSCAPE_SIZES = [
  { width: 568, height: 320 },
  { width: 640, height: 360 },
  { width: 667, height: 375 },
  { width: 812, height: 375 },
  { width: 844, height: 390 },
  { width: 932, height: 430 },
  { width: 1024, height: 768 },
  { width: 1180, height: 820 },
  { width: 1366, height: 1024 },
] as const;

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Mindestabstand zwischen zwei Bedienelementen (px): kein Berühren, damit ein Tippen am Rand nicht das Nachbarelement trifft. */
const CLEARANCE = 4;
const overlaps = (a: Box, b: Box, m = CLEARANCE): boolean =>
  a.x < b.x + b.width + m && b.x < a.x + a.width + m && a.y < b.y + b.height + m && b.y < a.y + a.height + m;

const NAMES = ['world-label', 'minimap', 'menu-button', 'joystick', 'action1', 'action2', 'action3'] as const;
type Name = (typeof NAMES)[number];

async function boxes(page: Page): Promise<Record<Name, Box>> {
  const out = {} as Record<Name, Box>;
  for (const n of NAMES) {
    const b = await page.getByTestId(n).boundingBox();
    expect(b, n).not.toBeNull();
    out[n] = b!;
  }
  return out;
}

/** Fünf Messpunkte im Element (Mitte und vier Ecken, 8 px eingerückt): der oberste Treffer muss zum Element gehören. */
async function hitsItself(page: Page, testId: string): Promise<boolean[]> {
  return page.evaluate((id) => {
    const el = document.querySelector(`[data-testid="${id}"]`) as HTMLElement;
    const r = el.getBoundingClientRect();
    const inset = 8; // innerhalb der Eckenrundung (Radius ≤ 14 px)
    const pts: [number, number][] = [
      [r.x + r.width / 2, r.y + r.height / 2],
      [r.x + inset, r.y + inset],
      [r.right - inset, r.y + inset],
      [r.x + inset, r.bottom - inset],
      [r.right - inset, r.bottom - inset],
    ];
    return pts.map(([x, y]) => {
      const top = document.elementFromPoint(x, y);
      return top !== null && el.contains(top);
    });
  }, testId);
}

async function enterVehicle(page: Page): Promise<void> {
  const car = (await snap(page)).vehicles[0]!;
  await teleport(page, car.x, car.y - 30);
  await expect(page.getByTestId('action1')).toBeVisible({ timeout: 15_000 });
  await page.getByTestId('action1').tap();
  await expect.poll(async () => (await snap(page)).mode).toBe('driving');
  await expect(page.getByTestId('action3')).toBeVisible();
  await expect(page.getByTestId('action2')).toBeVisible();
}

async function expectSeparated(page: Page, label: string): Promise<void> {
  const b = await boxes(page);
  for (let i = 0; i < NAMES.length; i++) {
    for (let j = i + 1; j < NAMES.length; j++) {
      expect(overlaps(b[NAMES[i]!], b[NAMES[j]!]), `${label}: ${NAMES[i]} überlappt ${NAMES[j]}`).toBe(false);
    }
  }
  for (const n of ['menu-button', 'action1', 'action2', 'action3'] as const) {
    expect(await hitsItself(page, n), `${label}: Treffer ${n}`).toEqual([true, true, true, true, true]);
    expect(b[n].height, `${label}: Höhe ${n}`).toBeGreaterThanOrEqual(44);
    expect(b[n].x, `${label}: ${n} links im Bild`).toBeGreaterThanOrEqual(0);
    expect(b[n].y, `${label}: ${n} oben im Bild`).toBeGreaterThanOrEqual(0);
  }
  const vp = page.viewportSize()!;
  for (const n of NAMES) {
    expect(b[n].x + b[n].width, `${label}: ${n} rechts im Bild`).toBeLessThanOrEqual(vp.width + 0.5);
    expect(b[n].y + b[n].height, `${label}: ${n} unten im Bild`).toBeLessThanOrEqual(vp.height + 0.5);
  }
}

const centre = async (loc: Locator): Promise<{ x: number; y: number }> => {
  const b = (await loc.boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};

test.describe('HUD-Layout im Querformat (ZH-R19)', () => {
  for (const size of LANDSCAPE_SIZES) {
    test(`${size.width} × ${size.height}: Menü, Minimap, Joystick und E/P/L überlappen nicht (Stillstand und Fahrt)`, async ({ page }) => {
      // Größtes iPad-Querformat: Auf dem Software-WebGL-Runner dauert ein Frame mit Verkehr so lange, dass Playwrights
      // Bild-Synchronisation (boundingBox/tap) die 30 s regelmäßig reißt (CI 17.12.2026: 19–21 s grün, sonst Abbruch). Dreifache Zeit.
      if (size.width >= 1366) test.slow();
      await page.setViewportSize(size);
      await openGame(page);
      await enterVehicle(page);
      await expectSeparated(page, 'Stillstand');

      // Fahrt: Beschriftungen wechseln (E gesperrt, L „Bremsen“), das Layout bleibt.
      const car = (await snap(page)).vehicles[0]!;
      await teleportVehicle(page, car.id, 300, 600, 0, 120);
      await expect(page.getByTestId('action1')).toContainText('Bremsen', { timeout: 10_000 });
      await expectSeparated(page, 'Fahrt');
    });
  }

  for (const size of [LANDSCAPE_SIZES[0], LANDSCAPE_SIZES[2], LANDSCAPE_SIZES[5]]) {
    test(`${size.width} × ${size.height}: Tippen auf „Menü“ öffnet das Menü und steigt nie aus; Tippen auf E steigt im Stillstand aus`, async ({ page }) => {
      await page.setViewportSize(size);
      await openGame(page);
      await enterVehicle(page);
      const menu = await centre(page.getByTestId('menu-button'));
      await page.touchscreen.tap(menu.x, menu.y);
      await expect(page.getByTestId('menu')).toBeVisible();
      expect((await snap(page)).mode).toBe('driving');
      await page.getByTestId('menu-resume').tap();
      await expect(page.getByTestId('menu')).toBeHidden();
      await simWait(page, 0.2);
      expect((await snap(page)).mode).toBe('driving');

      const exit = await centre(page.getByTestId('action3'));
      await page.touchscreen.tap(exit.x, exit.y);
      await expect.poll(async () => (await snap(page)).mode).toBe('onFoot');
    });
  }
});
