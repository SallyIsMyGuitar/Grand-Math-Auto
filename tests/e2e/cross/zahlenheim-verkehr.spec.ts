// LW-1: automatischer Verkehr in Zahlenheim im Browser. Im E2E-Build nur mit `?verkehr=an` aktiv (bestehende Tests bleiben
// ohne bewegte Fahrzeuge); im regulären Spiel immer an. Die Logik prüfen die Unit-Tests (tests/unit/traffic.test.ts).
import { expect, openGame, simWait, snap, test } from '../helpers';

type Car = { id: string; x: number; y: number; heading: number; speed: number };
const verkehr = (page: import('@playwright/test').Page): Promise<Car[] | null> =>
  page.evaluate(() => (window as unknown as { __gma: { verkehr(): Car[] | null } }).__gma.verkehr());

test.describe('Zahlenheim: automatischer Verkehr (LW-1)', () => {
  test('ohne ?verkehr=an kein Verkehr im E2E-Build', async ({ page }) => {
    const errors = await openGame(page, '', null);
    expect(await verkehr(page)).toBeNull();
    expect(errors).toEqual([]);
  });

  test('mit ?verkehr=an fahren 20 Verkehrsfahrzeuge, die Welt pausiert im Menü', async ({ page }) => {
    const errors = await openGame(page, '?verkehr=an', null);
    expect((await snap(page)).map.id).toBe('zahlenheim');
    const a = (await verkehr(page))!;
    expect(a).toHaveLength(20);
    await simWait(page, 3);
    const b = (await verkehr(page))!;
    const moved = b.filter((c, i) => Math.hypot(c.x - a[i]!.x, c.y - a[i]!.y) > 30).length;
    expect(moved).toBeGreaterThanOrEqual(14);
    // Menü öffnen: Simulation steht, Verkehr bewegt sich nicht.
    await page.getByTestId('menu-button').click();
    const c = (await verkehr(page))!;
    await page.waitForTimeout(500);
    expect(await verkehr(page)).toEqual(c);
    expect(errors).toEqual([]);
  });

  test('LW-2: zwölf Signalgeber an vier Ampelkreuzungen, die Farben wechseln', async ({ page }) => {
    const errors = await openGame(page, '?verkehr=an', null);
    type Head = { lane: number; color: string };
    const ampeln = (): Promise<Head[]> => page.evaluate(() => (window as unknown as { __gma: { ampeln(): Head[] } }).__gma.ampeln());
    const a = await ampeln();
    expect(a).toHaveLength(12);
    for (const h of a) expect(['green', 'yellow', 'red']).toContain(h.color);
    await simWait(page, 12);
    const b = await ampeln();
    expect(b.some((h, i) => h.color !== a[i]!.color)).toBe(true);
    expect(errors).toEqual([]);
  });

  test('Diedorf-Testfixture bleibt ohne Verkehr, auch mit ?verkehr=an', async ({ page }) => {
    const errors = await openGame(page, '?verkehr=an');
    expect(await verkehr(page)).toBeNull();
    expect(errors).toEqual([]);
  });
});
