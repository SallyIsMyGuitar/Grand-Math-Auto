// ZH-20: die acht Lehrkräfte von Zahlenheim im Browser (Anbieter aus Orten und Katalog, Dialog ohne Missionsangebot, G9).
// Läuft gegen den instrumentierten E2E-Build mit der Standardwelt Zahlenheim (`openGame(page, '', null)`).
// Darstellung, Minimap-Sichtbarkeit und Fahrzeugverhalten folgen mit ZH-21 bis ZH-23.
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
