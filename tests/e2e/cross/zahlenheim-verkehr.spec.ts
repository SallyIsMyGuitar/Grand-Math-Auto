// LW-1 bis LW-3: automatischer Verkehr, Ampeln und Fußgänger in Zahlenheim im Browser. Im E2E-Build nur mit `?verkehr=an` aktiv (bestehende Tests bleiben
// ohne bewegte Fahrzeuge); im regulären Spiel immer an. Die Logik prüfen die Unit-Tests (tests/unit/traffic.test.ts).
import { expect, openGame, simWait, snap, teleport, test } from '../helpers';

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

  test('LW-3/LW-7/W-1: 35 Fußgänger auf Gehwegen und Plätzen (davon 6 Marktbesucher), die meisten gehen', async ({ page }) => {
    const errors = await openGame(page, '?verkehr=an', null);
    type Ped = { id: string; x: number; y: number; mode: string; moving: boolean };
    const leute = (): Promise<Ped[] | null> => page.evaluate(() => (window as unknown as { __gma: { fussgaenger(): Ped[] | null } }).__gma.fussgaenger());
    const a = (await leute())!;
    expect(a).toHaveLength(35);
    expect(a.filter((p) => p.mode === 'sidewalk')).toHaveLength(23);
    await simWait(page, 4);
    const b = (await leute())!;
    const moved = b.filter((p, i) => Math.hypot(p.x - a[i]!.x, p.y - a[i]!.y) > 20).length;
    expect(moved).toBeGreaterThanOrEqual(14);
    expect(errors).toEqual([]);
  });

  test('LW-5: auf dem Fußballplatz spielen zehn Fußballer, der Ball rollt', async ({ page }) => {
    const errors = await openGame(page, '?verkehr=an', null);
    type Spiel = { spieler: { x: number; y: number }[]; ball: { x: number; y: number }; stand: [number, number] };
    const spiel = (): Promise<Spiel | null> => page.evaluate(() => (window as unknown as { __gma: { fussball(): Spiel | null } }).__gma.fussball());
    const a = (await spiel())!;
    expect(a.spieler).toHaveLength(10);
    await simWait(page, 4);
    const b = (await spiel())!;
    expect(Math.hypot(b.ball.x - a.ball.x, b.ball.y - a.ball.y)).toBeGreaterThan(20);
    expect(errors).toEqual([]);
  });

  test('LW-6: ein Fußballer ist ansprechbar; Dialog mit Mannschaft und Satz, ohne Auftrag', async ({ page, keys }) => {
    const errors = await openGame(page, '?verkehr=an', null);
    type Spiel = { spieler: { id: string; x: number; y: number }[] };
    const spiel = (): Promise<Spiel | null> => page.evaluate(() => (window as unknown as { __gma: { fussball(): Spiel | null } }).__gma.fussball());
    // Bewegtes Ziel: neben die Person stellen und sofort ansprechen; bei Pech (Person schon weiter) erneut versuchen.
    await expect(async () => {
      const torwart = (await spiel())!.spieler[0]!;
      await teleport(page, torwart.x, torwart.y + 16);
      await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 1_000 });
      await keys.tap('KeyL');
      await expect(page.getByTestId('dialog')).toBeVisible({ timeout: 1_000 });
    }).toPass({ timeout: 20_000 });
    expect((await snap(page)).dialogProviderId).toMatch(/^fussball:/);
    await expect(page.getByTestId('dialog-title')).toHaveText(/Team (Blau|Hell)/);
    await expect(page.getByTestId('dialog-greeting')).not.toBeEmpty();
    await expect(page.getByTestId('dialog-accept')).toBeHidden();
    await expect(page.locator('.dialog-offer')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('LW-7: sechs Marktverkäufer, ansprechbar, mit Auftrag (L-F1)', async ({ page, keys }) => {
    const errors = await openGame(page, '', null);
    type Markt = { verkaeufer: { id: string; x: number; y: number }[] };
    const markt = (await page.evaluate(() => (window as unknown as { __gma: { markt(): Markt } }).__gma.markt())).verkaeufer;
    expect(markt.map((v) => v.id)).toEqual(['markt-obst', 'markt-kaese', 'markt-blumen', 'markt-honig', 'markt-gewuerze', 'markt-stoffe']);
    const honig = markt.find((v) => v.id === 'markt-honig')!;
    await teleport(page, honig.x, honig.y - 20);
    await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
    await keys.tap('KeyL');
    await expect(page.getByTestId('dialog')).toBeVisible();
    expect((await snap(page)).dialogProviderId).toBe('markt-honig');
    await expect(page.getByTestId('dialog-title')).toHaveText('Imker Herr Wabe');
    await expect(page.getByTestId('dialog-offer-title')).toHaveText('Gläser, Gramm und Liter – Stufe 1');
    await expect(page.getByTestId('dialog-accept')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('Diedorf-Testfixture bleibt ohne Verkehr, auch mit ?verkehr=an', async ({ page }) => {
    const errors = await openGame(page, '?verkehr=an');
    expect(await verkehr(page)).toBeNull();
    expect(await page.evaluate(() => (window as unknown as { __gma: { fussgaenger(): unknown } }).__gma.fussgaenger())).toBeNull();
    expect(errors).toEqual([]);
  });
});
