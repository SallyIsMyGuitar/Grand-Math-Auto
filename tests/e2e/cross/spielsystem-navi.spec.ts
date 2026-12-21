// ZW-E1: Navi der Spezialmissionen im Spiel – Auftragsleiste, Navi-Pfeil und Weg in ein Gebäude allein mit der Tastatur,
// ohne Teleport ans Ziel. Testraummission (nur E2E-Build). Chromium und WebKit.
import type { Page } from '@playwright/test';
import { emptyProgress, type ProgressState } from '../../../src/progress';
import { expect, frames, openGame, snap, teleport, test } from '../helpers';

type Navi = { richtung: { x: number; y: number } | null; route: number; weglaenge: number | null; tueren: { x: number; y: number }[] } | null;
type Spezial = { aktiv: string | null; schritt: number; navi: Navi; gespraech: { sprecher: string } | null };
type GmaWindow = { __gma: { setzeFortschritt(s: ProgressState): void; spezial(): Spezial } };
const spezial = (page: Page): Promise<Spezial> => page.evaluate(() => (window as unknown as GmaWindow).__gma.spezial());
test.describe.configure({ timeout: 150_000 });

/** Hält die Pfeiltasten in Richtung des Navi-Pfeils, bis `fertig` gilt (höchstens `sekunden` Echtzeit). */
async function folgeDemPfeil(page: Page, fertig: () => Promise<boolean>, sekunden = 60): Promise<void> {
  const gehalten = new Set<string>();
  const halte = async (tasten: string[]): Promise<void> => {
    for (const t of [...gehalten]) if (!tasten.includes(t)) { await page.keyboard.up(t); gehalten.delete(t); }
    for (const t of tasten) if (!gehalten.has(t)) { await page.keyboard.down(t); gehalten.add(t); }
  };
  const ende = Date.now() + sekunden * 1000;
  try {
    while (Date.now() < ende) {
      if (await fertig()) return;
      const r = (await spezial(page)).navi?.richtung;
      const tasten: string[] = [];
      if (r) {
        if (r.x > 0.38) tasten.push('ArrowRight');
        if (r.x < -0.38) tasten.push('ArrowLeft');
        if (r.y > 0.38) tasten.push('ArrowDown');
        if (r.y < -0.38) tasten.push('ArrowUp');
      }
      await halte(tasten);
      await frames(page, 2);
    }
    throw new Error('Ziel mit dem Navi-Pfeil nicht erreicht');
  } finally {
    await halte([]);
  }
}

test('Navi: Auftragsleiste bleibt sichtbar, Pfeil führt zu Fuß ins Gebäude zur Person, Leiste öffnet die Karte', async ({ page }) => {
  const errors = await openGame(page, '', null);
  const s = emptyProgress();
  await page.evaluate((st) => (window as unknown as GmaWindow).__gma.setzeFortschritt(st), { ...s, teachers: { ...s.teachers, 'herr-ziffer': { found: true, stars: [true, false, false] as const, special: false } } });
  await expect(page.getByTestId('auftrag-leiste')).toBeHidden();
  const ziffer = (await snap(page)).providers.find((p) => p.id === 'herr-ziffer')!;
  await teleport(page, ziffer.x, ziffer.y + 20);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await frames(page, 3);
  await page.keyboard.press('KeyE');
  await page.getByTestId('dialog-spezial-start').click();
  await expect(page.getByTestId('dialog')).toBeHidden();

  // Leiste mit Titel, Schritt und Auftrag; Navi mit Route, Pfeil und Marke an der Schultür.
  await expect(page.getByTestId('auftrag-leiste')).toBeVisible();
  await expect(page.getByTestId('auftrag-kopf')).toHaveText('Testraummission · Schritt 1 von 2');
  await expect(page.getByTestId('auftrag-text')).toHaveText('Sprich mit dem Hausmeister in der Schule.');
  await expect.poll(async () => (await spezial(page)).navi?.route ?? 0).toBeGreaterThan(1);
  const n = (await spezial(page)).navi!;
  expect(n.richtung).not.toBeNull();
  expect(n.tueren).toHaveLength(1);

  // Nur dem Pfeil folgen: durch die Tür in die Schule und bis zum Hausmeister (Zwischendialog).
  await folgeDemPfeil(page, async () => (await spezial(page)).gespraech !== null);
  expect((await snap(page)).interiorId).toBe('innen-schule');
  await page.getByTestId('spezial-gespraech-weiter').click();
  await page.getByTestId('spezial-gespraech-weiter').click(); // SG-1: zweite Zeile der Szene
  await expect(page.getByTestId('auftrag-kopf')).toHaveText('Testraummission · Schritt 2 von 2');

  // Nächstes Ziel liegt in einem anderen Gebäude: Der Pfeil zeigt zuerst aus der Schule hinaus.
  await folgeDemPfeil(page, async () => (await snap(page)).interiorId === null, 30);

  // Tippen auf die Leiste öffnet das Abenteuerbuch auf der Karte.
  await page.getByTestId('auftrag-leiste').click();
  await expect(page.getByTestId('buch')).toBeVisible();
  await expect(page.getByTestId('buch-tab-karte')).toHaveAttribute('aria-selected', 'true');
  await page.getByTestId('buch-schliessen').click();

  // Abbruch: Leiste und Pfeil verschwinden.
  await page.keyboard.press('Escape');
  await page.getByTestId('menu-spezial-abbrechen').click();
  await expect(page.getByTestId('auftrag-leiste')).toBeHidden();
  await expect.poll(async () => (await spezial(page)).navi).toBeNull();
  expect(errors).toEqual([]);
});
