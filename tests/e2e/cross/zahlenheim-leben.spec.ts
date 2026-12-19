// BE-1: Traktor und Tiere am Ortsrand im Browser. Im E2E-Build wie der Verkehr nur mit `?verkehr=an` aktiv. Die Logik prüfen die
// Unit-Tests (tests/unit/leben.test.ts).
import { expect, openGame, simWait, snap, teleport, test } from '../helpers';

type Leben = { traktoren: { id: string; x: number; y: number; furchen: number }[]; tiere: { id: string; art: string; x: number; y: number }[]; zug: { spitze: number; warnung: boolean } | null; voegel: { id: string; zustand: string; x: number; y: number }[] };
const leben = (page: import('@playwright/test').Page): Promise<Leben | null> =>
  page.evaluate(() => (window as unknown as { __gma: { leben(): Leben | null } }).__gma.leben());

test.describe('Zahlenheim: Leben am Ortsrand (BE-1)', () => {
  test('ohne ?verkehr=an weder Traktor noch Tiere', async ({ page }) => {
    const errors = await openGame(page, '', null);
    expect(await leben(page)).toBeNull();
    expect(errors).toEqual([]);
  });

  test('mit ?verkehr=an pflügt der Traktor, 16 Tiere sind da', async ({ page }) => {
    const errors = await openGame(page, '?verkehr=an', null);
    const a = (await leben(page))!;
    expect(a.traktoren).toHaveLength(1);
    expect(a.tiere).toHaveLength(16);
    await simWait(page, 3);
    const b = (await leben(page))!;
    expect(Math.hypot(b.traktoren[0]!.x - a.traktoren[0]!.x, b.traktoren[0]!.y - a.traktoren[0]!.y)).toBeGreaterThan(60);
    expect(errors).toEqual([]);
  });

  test('eine Kuh ist ansprechbar; Dialog mit Namen und Satz, ohne Auftrag', async ({ page, keys }) => {
    const errors = await openGame(page, '?verkehr=an', null);
    await expect(async () => {
      const kuh = (await leben(page))!.tiere.find((t) => t.art === 'kuh')!;
      await teleport(page, kuh.x - 22, kuh.y);
      await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 1_000 });
      await keys.tap('KeyL');
      await expect(page.getByTestId('dialog')).toBeVisible({ timeout: 1_000 });
    }).toPass({ timeout: 20_000 });
    expect((await snap(page)).dialogProviderId).toMatch(/^tier:kuh-/);
    await expect(page.getByTestId('dialog-title')).toHaveText(/^Kuh /);
    await expect(page.getByTestId('dialog-greeting')).toContainText('Mu');
    await expect(page.getByTestId('dialog-accept')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('BE-2: nach 15 s Spielzeit fährt der Zug auf dem Bahndamm nach Süden', async ({ page }) => {
    // 17 s Spielzeit dauern auf dem Software-WebGL-Runner unter Last länger als 20 s Echtzeit (CI 19.12.2026: ca. 50 statt
    // 60 Schritte je Sekunde). Zeitrahmen daher wie bei den anderen langen Touch-Tests erweitert; Prüfinhalt unverändert.
    test.slow();
    const errors = await openGame(page, '?verkehr=an', null);
    expect((await leben(page))!.zug).toBeNull();
    await simWait(page, 17, 60_000);
    const z = (await leben(page))!.zug!;
    expect(z).not.toBeNull();
    await simWait(page, 1);
    expect((await leben(page))!.zug!.spitze).toBeGreaterThan(z.spitze + 100);
    expect(errors).toEqual([]);
  });

  test('BE-3: ein Vogelschwarm fliegt auf, wenn die Spielfigur hingeht', async ({ page }) => {
    const errors = await openGame(page, '?verkehr=an', null);
    const s = (await leben(page))!.voegel.find((v) => v.zustand === 'sitzt')!;
    await teleport(page, s.x + 20, s.y);
    await simWait(page, 0.5);
    expect((await leben(page))!.voegel.find((v) => v.id === s.id)!.zustand).toBe('fliegt');
    expect(errors).toEqual([]);
  });
});

type Beg = { id: string; zustand: string; person: { x: number; y: number }; ziel: { x: number; y: number } };
const begebenheiten = (page: import('@playwright/test').Page): Promise<Beg[]> =>
  page.evaluate(() => (window as unknown as { __gma: { begebenheiten(): Beg[] } }).__gma.begebenheiten());
const fortschritt = (page: import('@playwright/test').Page): Promise<{ xp: number; begebenheiten?: string[] }> =>
  page.evaluate(() => (window as unknown as { __gma: { fortschritt(): { xp: number; begebenheiten?: string[] } } }).__gma.fortschritt());

test('BE-4: Lena bittet um Hilfe, Minka in der Linde, zurück zu Lena: 20 XP und Eintrag im Abenteuerbuch', async ({ page, keys }) => {
  const errors = await openGame(page, '?verkehr=an', null);
  const lena = (await begebenheiten(page)).find((b) => b.id === 'minka')!;
  const sprechen = async (): Promise<void> => {
    await expect(async () => {
      await teleport(page, lena.person.x - 24, lena.person.y);
      await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 1_000 });
      await keys.tap('KeyL');
      await expect(page.getByTestId('dialog')).toBeVisible({ timeout: 1_000 });
    }).toPass({ timeout: 20_000 });
    await expect(page.getByTestId('dialog-title')).toHaveText('Lena');
  };
  await sprechen();
  await expect(page.getByTestId('dialog-greeting')).toContainText('Minka');
  await page.getByTestId('dialog-close').click();
  await expect(page.getByTestId('einblendung-text')).toHaveText('Minka sitzt fest', { timeout: 5_000 });
  expect((await begebenheiten(page)).find((b) => b.id === 'minka')!.zustand).toBe('laeuft');

  await teleport(page, lena.ziel.x, lena.ziel.y);
  await expect.poll(async () => (await begebenheiten(page)).find((b) => b.id === 'minka')!.zustand, { timeout: 5_000 }).toBe('gefunden');
  await expect(page.getByTestId('einblendung-zusatz')).toHaveText('Zurück zu Lena', { timeout: 10_000 });

  const xp0 = (await fortschritt(page)).xp; // die Linde ist zugleich ein Entdeckungsort (eigene 20 XP)
  await sprechen();
  await expect(page.getByTestId('dialog-greeting')).toContainText('Danke');
  await page.getByTestId('dialog-close').click();
  await expect(page.getByTestId('einblendung-text')).toHaveText('Begebenheit geschafft: Minka sitzt fest', { timeout: 10_000 });
  const s = await fortschritt(page);
  expect(s.begebenheiten).toEqual(['minka']);
  expect(s.xp).toBe(xp0 + 20);

  await page.getByTestId('buch-button').click();
  await page.getByTestId('buch-tab-auszeichnungen').click();
  await expect(page.getByTestId('buch-begebenheiten-titel')).toHaveText('Begebenheiten · 1 von 6');
  await expect(page.getByTestId('buch-begebenheiten')).toContainText('★ Minka sitzt fest (Lena)');
  expect(errors).toEqual([]);
});
