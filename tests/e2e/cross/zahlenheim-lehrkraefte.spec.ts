// ZH-20: die acht Lehrkräfte von Zahlenheim im Browser (Anbieter aus Orten und Katalog, Dialog ohne Missionsangebot, G9).
// Läuft gegen den instrumentierten E2E-Build mit der Standardwelt Zahlenheim (`openGame(page, '', null)`).
// Minimap-Sichtbarkeit: ZH-21. Darstellung und Fahrzeugverhalten folgen mit ZH-22 und ZH-23.
import { expect, openGame, simWait, snap, teleport, test } from '../helpers';

test.describe('Zahlenheim: acht Lehrkräfte als Anbieter', () => {
  test('die Karte meldet acht Lehrkräfte mit stabilen IDs und noch keine Entdeckung', async ({ page }) => {
    const errors = await openGame(page, '', null);
    const s = await snap(page);
    expect(s.map.id).toBe('zahlenheim');
    expect(s.providers.map((p) => `${p.kind}:${p.id}`).sort()).toEqual([
      'teacher:frau-bruchmann', 'teacher:frau-kubik', 'teacher:frau-mass', 'teacher:frau-zufall',
      'teacher:herr-komma', 'teacher:herr-unbekannt', 'teacher:herr-winkel', 'teacher:herr-ziffer',
    ]);
    expect(s.discoveredTeacherIds).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('Gespräch mit jeder Lehrkraft: Name und Begrüßung, „Neu entdeckt!“, kein Angebot und kein „Annehmen“', async ({ page, keys }) => {
    const errors = await openGame(page, '', null);
    const providers = (await snap(page)).providers;
    for (const p of providers) {
      await teleport(page, p.x, p.y + 20);
      await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
      await keys.tap('KeyL');
      await expect(page.getByTestId('dialog')).toBeVisible();
      expect((await snap(page)).dialogProviderId).toBe(p.id);
      await expect(page.getByTestId('dialog-title')).not.toBeEmpty();
      await expect(page.getByTestId('dialog-greeting')).not.toBeEmpty();
      await expect(page.getByTestId('dialog-discovery')).toBeVisible();
      await expect(page.getByTestId('dialog-accept')).toBeHidden();
      await expect(page.locator('.dialog-offer')).toBeHidden();
      expect(await page.getByTestId('dialog').innerText()).not.toMatch(/Vorschau|Auftrag|Mission|Aufgaben/);
      await page.getByTestId('dialog-close').click();
      await expect(page.getByTestId('dialog')).toBeHidden();
      await simWait(page, 0.2);
    }
    expect((await snap(page)).discoveredTeacherIds.sort()).toEqual(providers.map((p) => p.id).sort());
    expect(errors).toEqual([]);
  });

  test('zweites Gespräch zeigt „Neu entdeckt!“ nicht mehr', async ({ page, keys }) => {
    await openGame(page, '', null);
    const p = (await snap(page)).providers.find((q) => q.id === 'herr-winkel')!;
    await teleport(page, p.x, p.y + 20);
    await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
    await keys.tap('KeyL');
    await expect(page.getByTestId('dialog-discovery')).toBeVisible();
    await page.getByTestId('dialog-close').click();
    await simWait(page, 0.2);
    await keys.tap('KeyL');
    await expect(page.getByTestId('dialog')).toBeVisible();
    await expect(page.getByTestId('dialog-discovery')).toBeHidden();
  });
});

// ZH-21: Minimap-Sichtbarkeit nach Entdeckung (Muster aus `providers.spec.ts`: Pixel im Inneren der Raute).
const minimapPixel = (page: import('@playwright/test').Page, p: { x: number; y: number }, mapWidth: number) =>
  page.getByTestId('minimap').evaluate(
    (c: HTMLCanvasElement, a) => {
      const scale = c.width / a.mapWidth;
      const d = c.getContext('2d')!.getImageData(Math.round(a.p.x * scale), Math.round(a.p.y * scale), 1, 1).data;
      return (d[0]! << 16) | (d[1]! << 8) | d[2]!;
    },
    { p, mapWidth },
  );

test.describe('Zahlenheim: Minimap zeigt Lehrkräfte erst nach der Entdeckung (ZH-21)', () => {
  test('vor dem Gespräch ist der Standort leer, danach die goldene Raute; andere bleiben leer', async ({ page, keys }) => {
    const errors = await openGame(page, '', null);
    const s0 = await snap(page);
    const [a, b] = [s0.providers.find((p) => p.id === 'herr-winkel')!, s0.providers.find((p) => p.id === 'frau-bruchmann')!];
    expect(s0.revealedProviderIds).toEqual([]);
    const before = await minimapPixel(page, a, s0.map.width);
    expect(before).not.toBe(0xddbb65);
    expect(await minimapPixel(page, b, s0.map.width)).not.toBe(0xddbb65);

    await teleport(page, a.x, a.y + 20);
    await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
    await keys.tap('KeyL');
    await expect(page.getByTestId('dialog')).toBeVisible();
    await page.getByTestId('dialog-close').click();
    await teleport(page, a.x + 400, a.y + 400); // Spielfigurmarke nicht auf dem Standort
    await simWait(page, 0.3);

    const s1 = await snap(page);
    expect(s1.revealedProviderIds).toEqual(['herr-winkel']);
    await expect.poll(() => minimapPixel(page, a, s1.map.width)).toBe(0xddbb65);
    expect(await minimapPixel(page, b, s1.map.width)).not.toBe(0xddbb65);
    expect(errors).toEqual([]);
  });

  test('die Ansprechbarkeit hängt nicht von der Minimap ab: verborgene Lehrkraft zeigt „Sprechen“', async ({ page }) => {
    await openGame(page, '', null);
    const p = (await snap(page)).providers.find((q) => q.id === 'frau-zufall')!;
    await teleport(page, p.x, p.y + 20);
    await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
    expect((await snap(page)).revealedProviderIds).toEqual([]);
  });
});
