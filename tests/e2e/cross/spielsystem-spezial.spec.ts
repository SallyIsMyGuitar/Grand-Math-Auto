// SP-6: Zugangsrätsel (Eiskeller) und Schrittmotor der Spezialmissionen mit allen Schrittarten (Testspezialmission nur im
// E2E-Build). Chromium und WebKit.
import type { Page } from '@playwright/test';
import { emptyProgress, type ProgressState } from '../../../src/progress';
import type { MissionsZiel } from '../../../src/missions/ziele';
import { expect, frames, gebaeude, openGame, snap, teleport, test } from '../helpers';

type Spezial = {
  aktiv: string | null;
  schritt: number;
  ziele: readonly MissionsZiel[];
  gegenstaende: readonly { x: number; y: number }[];
  zielpunkt: { x: number; y: number; raum?: string } | null;
  gesperrteRaeume: string[];
  gespraech: { sprecher: string; text: string } | null;
};
type GmaWindow = { __gma: { fortschritt(): ProgressState; setzeFortschritt(s: ProgressState): void; spezial(): Spezial; orte(): { id: string; x: number; y: number }[] } };
const fortschritt = (page: Page): Promise<ProgressState> => page.evaluate(() => (window as unknown as GmaWindow).__gma.fortschritt());
const spezial = (page: Page): Promise<Spezial> => page.evaluate(() => (window as unknown as GmaWindow).__gma.spezial());
const ort = async (page: Page, id: string): Promise<{ x: number; y: number }> =>
  (await page.evaluate(() => (window as unknown as GmaWindow).__gma.orte())).find((o) => o.id === id)!;
const ov = (page: Page, name: string) => page.locator(`[data-ov="${name}"]`);
const activate = (page: Page, name: string) => ov(page, name).evaluate((el) => (el as HTMLElement).click());
test.describe.configure({ timeout: 150_000 });

/** Alle Aufgaben der offenen Folge mit Musterlösung bearbeiten und zurück in die Welt. */
async function aufgabenBearbeiten(page: Page, anzahl: number): Promise<void> {
  await expect(ov(page, 'root')).toHaveCount(1);
  for (let i = 0; i < anzahl; i++) {
    for (let h = 0; h < 3; h++) await activate(page, 'help-button');
    await activate(page, 'next');
  }
  await expect(ov(page, 'summary')).toBeVisible();
}

async function weiter(page: Page): Promise<void> {
  await activate(page, 'continue');
  await expect(ov(page, 'root')).toHaveCount(0);
  await expect.poll(async () => (await snap(page)).paused).toBe(false);
}

test('Zugangsrätsel am Eiskeller: drei Aufgaben ohne Größenwahl, danach Ort entdeckt (+50 XP), Tür nicht mehr ansprechbar', async ({ page }) => {
  const errors = await openGame(page, '', null);
  const tuer = await ort(page, 'ort-besonderer-unterirdisch');
  const xp0 = (await fortschritt(page)).xp;
  await teleport(page, tuer.x, tuer.y + 24);
  await expect(page.getByTestId('action1')).toContainText('Untersuchen', { timeout: 15_000 });
  await frames(page, 3);
  await page.keyboard.press('KeyE');
  await expect(page.getByTestId('dialog')).toBeVisible();
  await expect(page.getByTestId('dialog-title')).toHaveText('Alte Kellertür');
  await expect(page.getByTestId('dialog-offer-title')).toHaveText('Das Kellerschloss');
  await expect(page.getByTestId('dialog-sizes')).toBeHidden();
  await expect(page.getByTestId('dialog-offer-count')).toHaveText('');
  await expect(page.getByTestId('dialog-spezial')).toBeHidden();
  await expect(page.getByTestId('dialog-accept')).toHaveText('Rätsel lösen');
  await page.getByTestId('dialog-accept').click();
  expect((await snap(page)).mission).toMatchObject({ status: 'active', missionId: 'zugang-ort-besonderer-unterirdisch', taskCount: 3 });
  await aufgabenBearbeiten(page, 3);
  await expect(ov(page, 'result-zweck')).toHaveText('Rätsel gelöst! Der Weg ist frei.');
  await weiter(page);

  const nach = await fortschritt(page);
  expect(nach.places).toContain('ort-besonderer-unterirdisch');
  expect(nach.xp - xp0).toBe(50);
  await teleport(page, tuer.x + 200, tuer.y);
  await frames(page, 3);
  await teleport(page, tuer.x, tuer.y + 24);
  await frames(page, 5);
  expect((await snap(page)).actions.map((a) => a.label)).not.toContain('Untersuchen');
  expect(errors).toEqual([]);
});

test('Spezialmission: Angebot nach erstem Stern, alle Schrittarten in der Welt, Aufgaben öffnen sich am Ziel, 100 XP am Ende', async ({ page }) => {
  const errors = await openGame(page, '', null);
  const s = emptyProgress();
  const bruchmann = (await snap(page)).providers.find((p) => p.id === 'frau-bruchmann')!;
  const zurLehrkraft = async (): Promise<void> => {
    await teleport(page, bruchmann.x, bruchmann.y + 20);
    await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
    await frames(page, 3);
    await page.keyboard.press('KeyE');
    await expect(page.getByTestId('dialog')).toBeVisible();
  };

  // Ohne Stern: Hinweis statt Start.
  await page.evaluate((st) => (window as unknown as GmaWindow).__gma.setzeFortschritt(st), { ...s, teachers: { ...s.teachers, 'frau-bruchmann': { found: true, stars: [false, false, false] as const, special: false } } });
  await zurLehrkraft();
  await expect(page.getByTestId('dialog-spezial')).toBeVisible();
  await expect(page.getByTestId('dialog-spezial-start')).toBeHidden();
  await page.getByTestId('dialog-close').click();

  await page.evaluate((st) => (window as unknown as GmaWindow).__gma.setzeFortschritt(st), { ...s, teachers: { ...s.teachers, 'frau-bruchmann': { found: true, stars: [true, false, false] as const, special: false } } });
  await zurLehrkraft();
  await expect(page.getByTestId('dialog-spezial-titel')).toHaveText('Spezialmission: Testspezialmission');
  await page.getByTestId('dialog-spezial-start').click();
  await expect(page.getByTestId('dialog')).toBeHidden();
  expect(await spezial(page)).toMatchObject({ aktiv: 'test-spezial-bruchmann', schritt: 0, ziele: [{ art: 'abholen' }] });
  // Die Einblendung wartet ggf. hinter „Neuer Ort entdeckt: Marktbrunnen“ vom Spielstart.
  await expect(page.getByTestId('einblendung-text')).toHaveText('Spezialmission: Testspezialmission', { timeout: 10_000 });

  // Liefern: Abholen, dann Abgeben.
  const brunnen = await ort(page, 'ort-entdeckung-marktbrunnen');
  await teleport(page, brunnen.x + 120, brunnen.y);
  await frames(page, 3);
  await teleport(page, brunnen.x, brunnen.y + 10);
  await expect.poll(async () => (await spezial(page)).ziele[0]?.art).toBe('abgeben');
  const uhr = await ort(page, 'ort-entdeckung-kirchturmuhr');
  await teleport(page, uhr.x, uhr.y + 10);
  await expect.poll(async () => (await spezial(page)).schritt).toBe(1);

  // Suchen: Suchkreis, sichtbarer Gegenstand, Fund beim Hinkommen.
  const such = await spezial(page);
  expect(such.ziele[0]).toMatchObject({ art: 'suchen', radius: 200 });
  const g = such.gegenstaende[0]!;
  await teleport(page, g.x, g.y + 10);
  await expect.poll(async () => (await spezial(page)).schritt).toBe(2);

  // Erkunden, danach Rätsel am selben Ort: Aufgaben öffnen sich von selbst.
  const labor = await ort(page, 'ort-mission-laboreingang');
  await teleport(page, labor.x, labor.y + 10);
  await expect(ov(page, 'root')).toHaveCount(1, { timeout: 15_000 });
  expect((await spezial(page)).schritt).toBe(3);
  await aufgabenBearbeiten(page, 1);
  await expect(ov(page, 'result-zweck')).toHaveText('Schritt geschafft!');
  await weiter(page);
  await expect.poll(async () => (await spezial(page)).schritt).toBe(4);

  // Menü zeigt den laufenden Schritt.
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('menu-spezial-schritt')).toHaveText('Schritt 5 von 5: Geh zurück zu Frau Bruchmann.');
  await page.getByTestId('menu-resume').click();

  // Mathematik bei der Lehrkraft: Ankunft öffnet die Aufgaben; Abschluss bucht 100 XP und die Spezialmission.
  const xp0 = (await fortschritt(page)).xp;
  await teleport(page, bruchmann.x, bruchmann.y + 30);
  await expect(ov(page, 'root')).toHaveCount(1, { timeout: 15_000 });
  await aufgabenBearbeiten(page, 1);
  await weiter(page);
  const p = await fortschritt(page);
  expect(p.teachers['frau-bruchmann'].special).toBe(true);
  expect(p.xp - xp0).toBe(100);
  expect(await spezial(page)).toMatchObject({ aktiv: null, ziele: [] });

  // Danach nicht erneut startbar.
  await teleport(page, bruchmann.x + 150, bruchmann.y);
  await frames(page, 3);
  await zurLehrkraft();
  await expect(page.getByTestId('dialog-spezial-text')).toHaveText('Erledigt. Danke für deine Hilfe!');
  await expect(page.getByTestId('dialog-spezial-start')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Spezialmission abbrechen im Menü: Ziele verschwinden, Neustart bei der Lehrkraft möglich', async ({ page }) => {
  const errors = await openGame(page, '', null);
  const s = emptyProgress();
  await page.evaluate((st) => (window as unknown as GmaWindow).__gma.setzeFortschritt(st), { ...s, teachers: { ...s.teachers, 'frau-bruchmann': { found: true, stars: [true, false, false] as const, special: false } } });
  const bruchmann = (await snap(page)).providers.find((p) => p.id === 'frau-bruchmann')!;
  await teleport(page, bruchmann.x, bruchmann.y + 20);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await frames(page, 3);
  await page.keyboard.press('KeyE');
  await page.getByTestId('dialog-spezial-start').click();
  expect((await spezial(page)).aktiv).toBe('test-spezial-bruchmann');

  await page.keyboard.press('Escape');
  await expect(page.getByTestId('menu-spezial')).toBeVisible();
  await page.getByTestId('menu-spezial-abbrechen').click();
  await expect(page.getByTestId('menu')).toBeHidden();
  expect(await spezial(page)).toMatchObject({ aktiv: null, ziele: [] });
  expect((await fortschritt(page)).teachers['frau-bruchmann'].special).toBe(false);

  await page.keyboard.press('KeyE');
  await expect(page.getByTestId('dialog')).toBeVisible();
  await expect(page.getByTestId('dialog-spezial-start')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Weitere Geschichte (GE-1): Angebot nach der Spezialmission, 50 XP, danach erledigt', async ({ page }) => {
  const errors = await openGame(page, '', null);
  const s = emptyProgress();
  // Ort schon entdeckt, damit nur die Geschichte XP bringt.
  await page.evaluate((st) => (window as unknown as GmaWindow).__gma.setzeFortschritt(st), {
    ...s, places: ['ort-entdeckung-marktbrunnen'], teachers: { ...s.teachers, 'frau-kubik': { found: true, stars: [true, false, false] as const, special: true } },
  });
  const kubik = (await snap(page)).providers.find((p) => p.id === 'frau-kubik')!;
  const ansprechen = async (): Promise<void> => {
    await teleport(page, kubik.x, kubik.y + 20);
    await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
    await frames(page, 3);
    await page.keyboard.press('KeyE');
    await expect(page.getByTestId('dialog')).toBeVisible();
  };
  await ansprechen();
  await expect(page.getByTestId('dialog-spezial-titel')).toHaveText('Geschichte: Testgeschichte');
  await expect(page.getByTestId('dialog-spezial-start')).toHaveText('Geschichte starten');
  await page.getByTestId('dialog-spezial-start').click();
  const xp0 = (await fortschritt(page)).xp;
  const brunnen = await ort(page, 'ort-entdeckung-marktbrunnen');
  await teleport(page, brunnen.x, brunnen.y + 10);
  await expect(page.getByTestId('spezial-gespraech-mission')).toHaveText('Geschichte geschafft: Testgeschichte');
  await page.getByTestId('spezial-gespraech-weiter').click();
  await expect.poll(async () => (await fortschritt(page)).geschichten).toEqual(['zh-torte']);
  expect((await fortschritt(page)).xp - xp0).toBe(50);
  // Erfolgsanimation abwarten, dann ist die Geschichte erledigt.
  await expect.poll(async () => (await snap(page)).paused, { timeout: 15_000 }).toBe(false);
  await ansprechen();
  await expect(page.getByTestId('dialog-spezial-text')).toHaveText('Erledigt. Danke für deine Hilfe!');
  await expect(page.getByTestId('dialog-spezial-start')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Spezialmission in Innenräumen: Marke vor der Tür, Zwischendialog bei der Person, Labor nur während des Schritts offen', async ({ page }) => {
  const errors = await openGame(page, '', null);
  const s = emptyProgress();
  await page.evaluate((st) => (window as unknown as GmaWindow).__gma.setzeFortschritt(st), { ...s, teachers: { ...s.teachers, 'herr-ziffer': { found: true, stars: [true, false, false] as const, special: false } } });
  expect((await spezial(page)).gesperrteRaeume).toEqual(['innen-alte-werkstatt', 'innen-eiskeller', 'innen-labor']);
  const ziffer = (await snap(page)).providers.find((p) => p.id === 'herr-ziffer')!;
  await teleport(page, ziffer.x, ziffer.y + 20);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await frames(page, 3);
  await page.keyboard.press('KeyE');
  await expect(page.getByTestId('dialog-spezial-titel')).toHaveText('Spezialmission: Testraummission');
  await page.getByTestId('dialog-spezial-start').click();
  await expect(page.getByTestId('dialog')).toBeHidden();

  const { doors, interiors } = await gebaeude(page);
  const schule = doors.find((d) => d.interiorId === 'innen-schule')!;
  const sp = await spezial(page);
  // Marke auf Minimap und Karte vor der Außentür, Ziel selbst im Raum.
  expect(sp.ziele[0]).toMatchObject({ art: 'erkunden', x: schule.x, y: schule.y });
  expect(sp.zielpunkt?.raum).toBe('innen-schule');

  // Hineinlaufen, zur Person: Zwischendialog pausiert, „Weiter“ führt zum nächsten Schritt.
  const key = { N: 'ArrowUp', S: 'ArrowDown', O: 'ArrowRight', W: 'ArrowLeft' }[schule.inward];
  await teleport(page, schule.x, schule.y);
  await frames(page, 2);
  await page.keyboard.down(key);
  await expect.poll(async () => (await snap(page)).interiorId, { timeout: 15_000 }).toBe('innen-schule');
  await page.keyboard.up(key);
  await teleport(page, sp.zielpunkt!.x, sp.zielpunkt!.y + 24);
  await expect(page.getByTestId('spezial-gespraech')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId('spezial-gespraech-sprecher')).toHaveText('Hausmeister Herr Besen');
  await expect(page.getByTestId('spezial-gespraech-text')).toHaveText('Testgespräch in der Schule.');
  expect((await snap(page)).paused).toBe(true);
  // SG-1: Szene mit zwei Zeilen; erst nach der zweiten geht der Schritt weiter.
  await page.getByTestId('spezial-gespraech-weiter').click();
  await expect(page.getByTestId('spezial-gespraech-sprecher')).toHaveText('Herr Ziffer');
  await expect(page.getByTestId('spezial-gespraech-text')).toHaveText('Zweite Zeile im Testgespräch.');
  await expect(page.getByTestId('spezial-gespraech-portrait')).toBeVisible();
  expect((await spezial(page)).schritt).toBe(0);
  await page.waitForTimeout(600); // P2: Schutzzeit nach dem Öffnen
  await page.keyboard.press('KeyE'); // TB-E1: E führt das Gespräch weiter wie „Weiter“
  await expect(page.getByTestId('spezial-gespraech')).toBeHidden();
  await expect.poll(async () => (await spezial(page)).schritt).toBe(1);

  // Schule verlassen (Innentür).
  const ausgang = interiors.find((i) => i.id === 'innen-schule')!.exit;
  await teleport(page, ausgang.x, ausgang.y - 4);
  await frames(page, 2);
  await page.keyboard.down('ArrowDown');
  await expect.poll(async () => (await snap(page)).interiorId, { timeout: 15_000 }).toBeNull();
  await page.keyboard.up('ArrowDown');
  // Das Labor ist für diesen Schritt offen: hineinlaufen, Aufgaben starten bei der Person.
  expect((await spezial(page)).gesperrteRaeume).toEqual(['innen-alte-werkstatt', 'innen-eiskeller']);
  const labor = doors.find((d) => d.interiorId === 'innen-labor')!;
  const lkey = { N: 'ArrowUp', S: 'ArrowDown', O: 'ArrowRight', W: 'ArrowLeft' }[labor.inward];
  await teleport(page, labor.x, labor.y);
  await frames(page, 2);
  await page.keyboard.down(lkey);
  await expect.poll(async () => (await snap(page)).interiorId, { timeout: 15_000 }).toBe('innen-labor');
  await page.keyboard.up(lkey);
  const ziel = (await spezial(page)).zielpunkt!;
  await teleport(page, ziel.x, ziel.y + 24);
  await expect(ov(page, 'root')).toHaveCount(1, { timeout: 15_000 });
  await aufgabenBearbeiten(page, 1);
  await activate(page, 'continue');
  await expect(ov(page, 'root')).toHaveCount(0);
  // SG-1: Finale nach der Ergebnisübersicht, erst danach gilt die Mission als abgeschlossen.
  await expect(page.getByTestId('mission-erfolg')).toBeHidden();
  await expect(page.getByTestId('spezial-gespraech')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId('spezial-gespraech-mission')).toHaveText('Spezialmission geschafft: Testraummission');
  await expect(page.getByTestId('spezial-gespraech-text')).toHaveText('Testfinale, erste Zeile.');
  expect((await fortschritt(page)).teachers['herr-ziffer'].special).toBe(false);
  expect((await spezial(page)).ziele).toEqual([]);
  await page.getByTestId('spezial-gespraech-weiter').click();
  await expect(page.getByTestId('spezial-gespraech-text')).toHaveText('Testfinale, zweite Zeile.');
  await page.getByTestId('spezial-gespraech-weiter').click();
  await expect(page.getByTestId('spezial-gespraech')).toBeHidden();
  await expect.poll(async () => (await fortschritt(page)).teachers['herr-ziffer'].special).toBe(true);
  // EA-1: Erfolgsanimation erst nach dem Finale, nicht nach den Aufgabenschritten.
  await expect(page.getByTestId('mission-erfolg-titel')).toHaveText('Testraummission');
  await expect(page.getByTestId('mission-erfolg-xp')).toHaveText('+100 XP');
  // SG-1: Rückblick im Abenteuerbuch nach dem Abschluss (Text der produktiven Mission von Herrn Ziffer).
  await page.keyboard.press('KeyB');
  await page.getByTestId('buch-tab-lehrkraefte').click();
  await expect(page.getByTestId('buch-rueckblick-herr-ziffer')).toContainText('mit Minus statt mit Plus');
  await expect(page.getByTestId('buch-rueckblick-frau-bruchmann')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('buch')).toBeHidden();
  // Nach dem Abschluss ist das Labor wieder verschlossen (die Spielfigur kann den Raum verlassen).
  expect((await spezial(page)).gesperrteRaeume).toEqual(['innen-alte-werkstatt', 'innen-eiskeller', 'innen-labor']);
  expect(errors).toEqual([]);
});
