// FB-E1: Tor der Spielfigur beim Fußballspiel – erstes Tor einmalig 30 XP und Auszeichnung „Volltreffer“, weitere Tore nur
// Einblendung; Eintrag im Abenteuerbuch.
import type { Page } from '@playwright/test';
import type { ProgressState } from '../../../src/progress';
import { expect, openGame, teleport, test } from '../helpers';

type GmaWindow = { __gma: { fortschritt(): ProgressState; setzeBall(x: number, y: number): void; fussball(): { stand: [number, number] } | null } };
const fortschritt = (page: Page): Promise<ProgressState> => page.evaluate(() => (window as unknown as GmaWindow).__gma.fortschritt());
const stand = async (page: Page): Promise<number> =>
  page.evaluate(() => {
    const s = (window as unknown as GmaWindow).__gma.fussball()!.stand;
    return s[0] + s[1];
  });
test.describe.configure({ timeout: 120_000 });

/** Fußballplatz Zahlenheim; Tor Ost auf der Torlinie x = 1152 − 22, Mitte y = 2128. */
const TOR_OST = { x: 1130, y: 2128 };

/** Ball 50 px vor das Osttor legen und die Spielfigur dahinter stellen; sie stößt ihn ins Tor (bei Störung erneut). */
async function torSchiessen(page: Page): Promise<void> {
  const vorher = await stand(page);
  await expect(async () => {
    await page.evaluate(({ x, y }) => (window as unknown as GmaWindow).__gma.setzeBall(x, y), { x: TOR_OST.x - 50, y: TOR_OST.y });
    await teleport(page, TOR_OST.x - 64, TOR_OST.y);
    await expect.poll(() => stand(page), { timeout: 2_000 }).toBeGreaterThan(vorher);
  }).toPass({ timeout: 30_000 });
}

test('erstes Tor: 30 XP, Volltreffer und Einblendung; zweites Tor nur „Tor!“; Eintrag im Abenteuerbuch', async ({ page }) => {
  const errors = await openGame(page, '?verkehr=an', null);
  const xp0 = (await fortschritt(page)).xp;

  await torSchiessen(page);
  await expect(page.getByTestId('einblendung-text')).toHaveText('Tor! Auszeichnung „Volltreffer“', { timeout: 15_000 });
  await expect(page.getByTestId('einblendung-zusatz')).toHaveText('+30 XP');
  const s1 = await fortschritt(page);
  expect(s1.volltreffer).toBe(true);
  expect(s1.xp).toBe(xp0 + 30);

  await torSchiessen(page);
  await expect(page.getByTestId('einblendung-text')).toHaveText('Tor!', { timeout: 15_000 });
  expect((await fortschritt(page)).xp).toBe(xp0 + 30);

  await page.getByTestId('buch-button').click();
  await page.getByTestId('buch-tab-auszeichnungen').click();
  await expect(page.getByTestId('buch-volltreffer')).toHaveAttribute('data-erreicht', 'ja');
  await expect(page.getByTestId('buch-volltreffer')).toHaveText('★ Volltreffer: Tor beim Fußballspiel geschossen');
  expect(errors).toEqual([]);
});
