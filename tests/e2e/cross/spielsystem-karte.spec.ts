// SP-5: Entdeckerkarte im Abenteuerbuch und temporäre Zielmarken auf der Minimap (S-E7).
import type { Page } from '@playwright/test';
import { emptyProgress, type ProgressState } from '../../../src/progress';
import type { MissionsZiel } from '../../../src/missions/ziele';
import { expect, frames, openGame, test } from '../helpers';

type GmaWindow = { __gma: { setzeFortschritt(s: ProgressState): void; setzeZiele(z: readonly MissionsZiel[]): void } };
const setze = (page: Page, s: ProgressState): Promise<void> => page.evaluate((st) => (window as unknown as GmaWindow).__gma.setzeFortschritt(st), s);
const ziele = (page: Page, z: readonly MissionsZiel[]): Promise<void> => page.evaluate((l) => (window as unknown as GmaWindow).__gma.setzeZiele(l), z);
test.describe.configure({ timeout: 120_000 });

const ZIEL: MissionsZiel = { id: 'test-abgabe', art: 'abgeben', x: 1200, y: 900, titel: 'Testpaket abgeben' };

/** Anteil orangefarbener Pixel der Minimap rund um eine Weltposition. */
async function orangeUm(page: Page, x: number, y: number): Promise<number> {
  return page.getByTestId('minimap').evaluate((c, p) => {
    const canvas = c as HTMLCanvasElement;
    const ctx = canvas.getContext('2d')!;
    const breite = (window as unknown as { __gma: { snapshot(): { map: { width: number } } } }).__gma.snapshot().map.width;
    const s = canvas.width / breite;
    const r = Math.ceil(canvas.width / 20);
    const d = ctx.getImageData(Math.round(p.x * s) - r, Math.round(p.y * s) - r, 2 * r, 2 * r).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i]! > 200 && d[i + 1]! > 100 && d[i + 1]! < 180 && d[i + 2]! < 90) n++;
    return n;
  }, { x, y });
}

test('Karte zeigt nur Entdecktes, Zielmarken erscheinen auf Minimap und Karte und verschwinden wieder', async ({ page }) => {
  const errors = await openGame(page, '', null);
  const s = emptyProgress();
  await setze(page, {
    xp: 120,
    teachers: { ...s.teachers, 'frau-bruchmann': { found: true, stars: [false, false, false] as const, special: false } },
    places: ['ort-besonderer-hinterhof', 'ort-entdeckung-marktbrunnen'],
  });

  await frames(page, 3);
  const ohne = await orangeUm(page, ZIEL.x, ZIEL.y);
  await ziele(page, [ZIEL]);
  await frames(page, 3);
  expect(await orangeUm(page, ZIEL.x, ZIEL.y)).toBeGreaterThan(ohne + 3);

  await page.keyboard.press('KeyB');
  await page.getByTestId('buch-tab-karte').click();
  const karte = page.getByTestId('buch-karte');
  await expect(karte).toBeVisible();
  const marken = ((await karte.getAttribute('data-marken')) ?? '').split(' ').sort();
  expect(marken).toEqual(['frau-bruchmann', 'ort-besonderer-hinterhof', 'ort-entdeckung-marktbrunnen']);
  await expect(karte).toHaveAttribute('data-ziele', '1');
  await expect(page.getByTestId('buch-legende')).toContainText('Missionsziel');
  // Die Karte passt ohne waagrechtes Scrollen ins Buch.
  const kb = (await karte.boundingBox())!;
  expect(kb.x + kb.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  await page.keyboard.press('Escape');

  await ziele(page, []);
  await frames(page, 3);
  expect(await orangeUm(page, ZIEL.x, ZIEL.y)).toBeLessThanOrEqual(ohne);
  expect(errors).toEqual([]);
});
