// SP-5: Entdeckerkarte im Abenteuerbuch und temporäre Zielmarken auf der Minimap (S-E7).
import type { Page } from '@playwright/test';
import { emptyProgress, type ProgressState } from '../../../src/progress';
import type { MissionsZiel } from '../../../src/missions/ziele';
import { expect, frames, openGame, snap, teleport, test } from '../helpers';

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
    // HUD-2: Ausschnitt um die Spielfigur; Abbildung Welt → Leinwand aus data-s/-ox/-oy.
    const s = Number(canvas.dataset['s']);
    const r = Math.ceil(canvas.width / 20);
    const d = ctx.getImageData(Math.round(p.x * s - Number(canvas.dataset['ox'])) - r, Math.round(p.y * s - Number(canvas.dataset['oy'])) - r, 2 * r, 2 * r).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i]! > 200 && d[i + 1]! > 100 && d[i + 1]! < 180 && d[i + 2]! < 90) n++;
    return n;
  }, { x, y });
}

/** Anteil orangefarbener Pixel auf der ganzen Minimap (Randpfeil für Ziele außerhalb des Ausschnitts). */
async function orangeGesamt(page: Page): Promise<number> {
  return page.getByTestId('minimap').evaluate((c) => {
    const canvas = c as HTMLCanvasElement;
    const d = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i]! > 200 && d[i + 1]! > 100 && d[i + 1]! < 180 && d[i + 2]! < 90) n++;
    return n;
  });
}

test('Karte zeigt nur Entdecktes, Zielmarken erscheinen auf Minimap und Karte und verschwinden wieder', async ({ page }) => {
  const errors = await openGame(page, '', null);
  const s = emptyProgress();
  await setze(page, {
    xp: 120,
    teachers: { ...s.teachers, 'frau-bruchmann': { found: true, stars: [false, false, false] as const, special: false } },
    places: ['ort-besonderer-hinterhof', 'ort-entdeckung-marktbrunnen'],
  });

  // HUD-2: Die Minimap zeigt einen Ausschnitt um die Spielfigur – zuerst weit weg vom Ziel (Randpfeil), dann in der Nähe.
  const start = await snap(page);
  await frames(page, 3);
  const randOhne = await orangeGesamt(page);
  await ziele(page, [ZIEL]);
  await frames(page, 3);
  expect(Math.hypot(start.player.x - ZIEL.x, start.player.y - ZIEL.y)).toBeGreaterThan(1200);
  expect(await orangeGesamt(page)).toBeGreaterThan(randOhne + 3);
  await ziele(page, []);
  await teleport(page, ZIEL.x + 200, ZIEL.y + 150);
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
  // P5 (E7): Viertel und wichtige Gebäude mit Namen, dazu nur die gefundene Lehrkraft; Unentdecktes bleibt namenlos (N36).
  const namen = ((await karte.getAttribute('data-namen')) ?? '').split('|');
  expect(namen).toEqual(expect.arrayContaining(['Altstadt', 'Schulviertel', 'Gewerbegebiet', 'Sport und Freizeit', 'Grüner Ortsrand', 'Frau Bruchmann', 'Rathaus', 'Schule', 'Bauernhof']));
  expect(namen.filter((n) => /^(Herr|Frau) /.test(n))).toEqual(['Frau Bruchmann']);
  for (const geheim of ['Labor', 'Eiskeller', 'Alte Werkstatt', 'Weiher am Hofweg']) expect(namen).not.toContain(geheim);
  // Die Karte passt ohne waagrechtes Scrollen ins Buch.
  const kb = (await karte.boundingBox())!;
  expect(kb.x + kb.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  await page.keyboard.press('Escape');

  await ziele(page, []);
  await frames(page, 3);
  expect(await orangeUm(page, ZIEL.x, ZIEL.y)).toBeLessThanOrEqual(ohne);
  expect(errors).toEqual([]);
});
