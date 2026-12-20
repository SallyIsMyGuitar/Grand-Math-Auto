// OV-E1: Darstellungsstil Zahlenheim. Der E2E-Build zeigt standardmäßig den Pixel-Stil (bestehende Pixelprüfungen);
// `?stil=glatt` prüft den glatten Stil (Vorschlag A): Chunks 512 px, Lehrkräfte und Fußgänger als Figuren, keine Fehler.
import { expect, frames, openGame, simWait, snap, teleport, test } from '../helpers';

test.describe('Zahlenheim: Darstellungsstil', () => {
  test('glatter Stil startet ohne Fehler, backt 512-px-Chunks und zeigt alle acht Lehrkräfte', async ({ page }) => {
    const errors = await openGame(page, '?welt=zahlenheim&stil=glatt', null);
    await teleport(page, 2720, 2040);
    await frames(page, 10);
    const s = await snap(page);
    expect(s.chunks?.chunkSize).toBe(512);
    expect(s.chunks?.textureCount).toBeGreaterThan(0);
    expect(s.figures).toHaveLength(8);
    await simWait(page, 1);
    expect(errors).toEqual([]);
  });

  test('glatter Stil mit Verkehr: Fahrzeuge (FZ-1) fahren ohne Fehler', async ({ page }) => {
    const errors = await openGame(page, '?welt=zahlenheim&stil=glatt&verkehr=an', null);
    await teleport(page, 2720, 2040);
    const vorher = await page.evaluate(() => (window as unknown as { __gma: { verkehr(): { x: number; y: number }[] } }).__gma.verkehr());
    expect(vorher.length).toBeGreaterThan(0);
    await simWait(page, 1);
    const nachher = await page.evaluate(() => (window as unknown as { __gma: { verkehr(): { x: number; y: number }[] } }).__gma.verkehr());
    expect(nachher.some((c, i) => c.x !== vorher[i]!.x || c.y !== vorher[i]!.y)).toBe(true);
    expect(errors).toEqual([]);
  });

  test('ohne Parameter bleibt im E2E-Build der Pixel-Stil (1024-px-Chunks)', async ({ page }) => {
    const errors = await openGame(page, '?welt=zahlenheim', null);
    const s = await snap(page);
    expect(s.chunks?.chunkSize).toBe(1024);
    expect(errors).toEqual([]);
  });
});
