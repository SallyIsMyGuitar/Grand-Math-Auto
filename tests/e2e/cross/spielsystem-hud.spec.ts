// HUD-1 bis HUD-5: Statusblock (Rang, XP, Ortsteil), Minimap-Tipp, Tacho, Auftragsleiste mit Entfernung und Einklappen.
import type { Page } from '@playwright/test';
import { emptyProgress, type ProgressState } from '../../../src/progress';
import { expect, frames, openGame, snap, teleport, test } from '../helpers';

type GmaWindow = { __gma: { setzeFortschritt(s: ProgressState): void } };
const setze = (page: Page, s: ProgressState): Promise<void> => page.evaluate((st) => (window as unknown as GmaWindow).__gma.setzeFortschritt(st), s);
test.describe.configure({ timeout: 120_000 });

test('Statusblock: Rang, XP-Balken, „+XP“ und Ortsteil mit Einblendung beim Wechsel', async ({ page }) => {
  const errors = await openGame(page, '', null);
  // Marktbrunnen am Start als bereits entdeckt setzen, sonst kämen dessen 20 XP dazu.
  const s = { ...emptyProgress(), places: ['ort-entdeckung-marktbrunnen'] };
  await setze(page, { ...s, xp: 120 });
  const rang = page.getByTestId('rang-anzeige');
  await expect(rang).toBeVisible();
  await expect(page.getByTestId('rang-nummer')).toHaveText('2');
  await expect(page.getByTestId('rang-titel')).toHaveText('Spurensucher');
  await expect(page.getByTestId('rang-xp')).toHaveText('120 / 400 XP');
  await setze(page, { ...s, xp: 140 });
  await expect(page.getByTestId('rang-plus')).toHaveText('+20 XP');
  await expect(page.getByTestId('rang-xp')).toHaveText('140 / 400 XP');

  // Start am Marktplatz: Altstadt (ohne Einblendung beim ersten Erscheinen); Schule: Schulviertel mit Einblendung.
  await expect(page.getByTestId('world-label')).toContainText('Zahlenheim');
  await expect(page.getByTestId('ortsteil')).toHaveText('Altstadt');
  await expect(page.getByTestId('ortsteil-banner')).toBeHidden();
  await teleport(page, 1200, 900);
  await expect(page.getByTestId('ortsteil')).toHaveText('Schulviertel');
  await expect(page.getByTestId('ortsteil-banner')).toHaveText('Schulviertel');
  await expect(page.getByTestId('ortsteil-banner')).toBeVisible();
  await expect(page.getByTestId('ortsteil-banner')).toBeHidden({ timeout: 6000 });
  expect(errors).toEqual([]);
});

test('Minimap antippen öffnet die Karte im Abenteuerbuch', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await page.getByTestId('minimap').click();
  await expect(page.getByTestId('buch')).toBeVisible();
  await expect(page.getByTestId('buch-tab-karte')).toHaveAttribute('aria-selected', 'true');
  expect(errors).toEqual([]);
});

test('Tacho nur im Fahrzeug, zeigt km/h', async ({ page }) => {
  const errors = await openGame(page, '', null);
  await expect(page.getByTestId('tacho')).toBeHidden();
  const car = (await snap(page)).vehicles[0]!;
  await teleport(page, car.x, car.y - 30);
  await expect(page.getByTestId('action1')).toContainText('Einsteigen', { timeout: 15_000 });
  await page.keyboard.press('KeyE');
  await expect.poll(async () => (await snap(page)).mode).toBe('driving');
  await expect(page.getByTestId('tacho')).toBeVisible();
  await expect(page.getByTestId('tacho-wert')).toHaveText('0');
  await page.keyboard.down('KeyW');
  await expect.poll(async () => Number(await page.getByTestId('tacho-wert').textContent())).toBeGreaterThan(5);
  await page.keyboard.up('KeyW');
  const wert = Number(await page.getByTestId('tacho-wert').textContent());
  expect(wert).toBeLessThanOrEqual(50);
  expect(errors).toEqual([]);
});

test('Auftragsleiste: Entfernung zum Ziel, einklappen und wieder aufklappen', async ({ page }) => {
  const errors = await openGame(page, '', null);
  const s = emptyProgress();
  await setze(page, { ...s, teachers: { ...s.teachers, 'herr-ziffer': { found: true, stars: [true, false, false] as const, special: false } } });
  const ziffer = (await snap(page)).providers.find((p) => p.id === 'herr-ziffer')!;
  await teleport(page, ziffer.x, ziffer.y + 20);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await frames(page, 3);
  await page.keyboard.press('KeyE');
  await page.getByTestId('dialog-spezial-start').click();
  await expect(page.getByTestId('auftrag-leiste')).toBeVisible();
  await expect(page.getByTestId('auftrag-entfernung')).toHaveText(/^(noch \d+0 m|gleich da)$/);
  await page.getByTestId('auftrag-einklappen').click();
  await expect(page.getByTestId('auftrag-text')).toBeHidden();
  await expect(page.getByTestId('auftrag-kopf')).toBeVisible();
  await expect(page.getByTestId('auftrag-einklappen')).toHaveAttribute('aria-expanded', 'false');
  await page.getByTestId('auftrag-einklappen').click();
  await expect(page.getByTestId('auftrag-text')).toBeVisible();
  expect(errors).toEqual([]);
});
