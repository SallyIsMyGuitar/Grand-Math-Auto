// TU-1: Tutorial am Spielanfang (Mitmach-Schritte, überspringbar, im Menü erneut abrufbar, nur neues Spiel).
// Chromium und WebKit, Desktop und iPad-Emulation. Im E2E-Build nur mit `?tutorial=an`.
import type { Page } from '@playwright/test';
import { emptyProgress, encodeProgressRaw } from '../../../src/progress';
import { generateMissionTasks, getMissionDefinition } from '../../../src/missions';
import { typedCorrect } from '../../unit/overlayTyping';
import { expect, frames, openGame, snap, teleport, test } from '../helpers';

test.describe.configure({ timeout: 120_000 });
const ov = (page: Page, name: string) => page.locator(`[data-ov="${name}"]`);
const activate = (page: Page, name: string) => ov(page, name).evaluate((el) => (el as HTMLElement).click());
const tutorial = (page: Page) => page.getByTestId('tutorial');
const schritt = (page: Page, s: string) => expect(tutorial(page)).toHaveAttribute('data-schritt', s, { timeout: 15_000 });
const istTouch = (page: Page) => page.locator('#hud').evaluate((el) => el.classList.contains('touch-mode'));

test('führt durch alle sieben Schritte bis zum Spielstandscode', async ({ page }) => {
  const errors = await openGame(page, '?tutorial=an', null);
  const touch = await istTouch(page);
  await expect(tutorial(page)).toBeVisible();
  await schritt(page, 'laufen');
  await expect(page.getByTestId('tutorial-kopf')).toHaveText('Tutorial · Schritt 1 von 7');
  await expect(page.getByTestId('tutorial-text')).toContainText(touch ? 'Joystick' : 'W, A, S, D');
  if (touch) await expect(page.getByTestId('joystick')).toHaveClass(/tutorial-ziel/);
  // Touchziele mindestens 44 × 44.
  for (const id of ['tutorial-ausblenden', 'tutorial-ueberspringen']) {
    const box = (await page.getByTestId(id).boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
  }

  // 1 → 2: Weg zurücklegen (hier per Versetzen neben Frau Bruchmann).
  const p = (await snap(page)).providers.find((q) => q.id === 'frau-bruchmann')!;
  await teleport(page, p.x, p.y + 20);
  await schritt(page, 'lehrkraft');
  await expect(page.getByTestId('tutorial-text')).toContainText('Frau Bruchmann');

  // 2 → 3: Ansprechen.
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await frames(page, 3);
  await page.keyboard.press('KeyL');
  await expect(page.getByTestId('dialog')).toBeVisible();
  await schritt(page, 'annehmen');
  await expect(page.getByTestId('dialog-size-3')).toHaveClass(/tutorial-ziel/);
  await expect(page.getByTestId('dialog-accept')).toHaveClass(/tutorial-ziel/);
  // Sprechblase bleibt über dem Dialog bedienbar (nicht inert).
  expect(await tutorial(page).evaluate((el) => (el as HTMLElement).inert || !!el.closest('[inert]'))).toBe(false);

  // 3 → 4: Kurzauftrag annehmen.
  await page.getByTestId('dialog-size-3').click();
  await page.getByTestId('dialog-accept').click();
  await expect(ov(page, 'root')).toHaveCount(1);
  await schritt(page, 'aufgabe');
  await expect(tutorial(page)).toHaveClass(/tutorial-aufgabe/);
  // Ausblenden und wieder einblenden.
  await page.getByTestId('tutorial-ausblenden').click();
  await expect(page.getByTestId('tutorial-blase')).toBeHidden();
  await page.getByTestId('tutorial-tipp').click();
  await expect(page.getByTestId('tutorial-blase')).toBeVisible();

  // 4 → 5: drei Aufgaben lösen.
  const m = (await snap(page)).mission;
  const tasks = generateMissionTasks(getMissionDefinition(m.missionId!, 3), m.seed!);
  for (const task of tasks) {
    const t = typedCorrect(task);
    if (t.kind === 'number') await page.keyboard.type(t.text);
    else if (t.kind === 'fraction') await page.keyboard.type(`${t.num}/${t.den}`);
    else await page.locator(`[data-choice-id="${t.id}"]`).evaluate((el) => (el as HTMLElement).click());
    await activate(page, 'check');
    await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'correct');
    await activate(page, 'next');
  }
  await schritt(page, 'belohnung');
  await expect(page.getByTestId('tutorial-text')).toContainText('XP');

  // 5 → 6: zurück ins Spiel, Buch öffnen und schließen.
  await activate(page, 'continue');
  await schritt(page, 'buch');
  await expect(page.getByTestId('buch-button')).toHaveClass(/tutorial-ziel/);
  await page.getByTestId('buch-button').click();
  await schritt(page, 'buchAnsehen');
  await page.keyboard.press('Escape');
  await schritt(page, 'sichern');

  // 7: Menü, Spielstand sichern, Fertig.
  await expect(page.getByTestId('menu-button')).toHaveClass(/tutorial-ziel/);
  await page.getByTestId('menu-button').click();
  await schritt(page, 'sichernMenue');
  await page.getByTestId('menu-save').click();
  await schritt(page, 'code');
  await expect(page.getByTestId('tutorial-fertig')).toBeVisible();
  await page.getByTestId('tutorial-fertig').click();
  await expect(tutorial(page)).toBeHidden();
  await expect(page.locator('.tutorial-ziel')).toHaveCount(0);

  // Neuladen im selben Tab: kein erneutes Tutorial.
  await page.reload();
  await page.getByTestId('welt-1').click();
  await page.getByTestId('weltenauswahl').waitFor({ state: 'hidden' });
  await frames(page, 10);
  await expect(tutorial(page)).toBeHidden();
  expect(errors).toEqual([]);
});

test('Überspringen, Ersthinweis Fahrzeug, erneut ansehen über das Menü', async ({ page }) => {
  const errors = await openGame(page, '?tutorial=an', null);
  await schritt(page, 'laufen');
  await page.getByTestId('tutorial-ueberspringen').click();
  await expect(tutorial(page)).toBeHidden();
  await expect(page.getByTestId('einblendung-text')).toHaveText('Tutorial übersprungen');

  // Ersthinweis beim ersten Fahrzeug (neues Spiel), nur einmal.
  const car = (await snap(page)).vehicles[0]!;
  await teleport(page, car.x, car.y - 30);
  await expect(page.getByTestId('einblendung-text')).toHaveText('Ein Fahrzeug!', { timeout: 15_000 });

  await page.keyboard.press('Escape');
  await page.getByTestId('menu-tutorial').click();
  await expect(page.getByTestId('menu')).toBeHidden();
  await schritt(page, 'laufen');
  await expect(tutorial(page)).toBeVisible();

  // Weltenauswahl verbirgt die Sprechblase, Rückkehr zeigt sie wieder.
  await page.keyboard.press('Escape');
  await page.getByTestId('menu-worlds').click();
  await expect(tutorial(page)).toBeHidden();
  await page.getByTestId('welt-1').click();
  await expect(tutorial(page)).toBeVisible();
  expect(errors).toEqual([]);
});

test('kein Tutorial mit geladenem Spielstand und ohne Freigabe im E2E-Build', async ({ page }) => {
  const s = emptyProgress();
  const code = encodeProgressRaw({ ...s, xp: 120, teachers: { ...s.teachers, 'frau-bruchmann': { found: true, stars: [true, false, false], special: false } } });
  await page.addInitScript((c) => {
    if (!sessionStorage.getItem('gma.sitzung')) {
      sessionStorage.setItem('gma.sitzung', c);
      sessionStorage.setItem('gma.sitzung.gesichert', c);
    }
  }, code);
  await openGame(page, '?tutorial=an', null);
  await frames(page, 10);
  await expect(tutorial(page)).toBeHidden();
  // Menüpunkt steht trotzdem zur Verfügung.
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('menu-tutorial')).toBeVisible();

  const page2 = await page.context().newPage();
  await openGame(page2, '', null);
  await frames(page2, 10);
  await expect(page2.getByTestId('tutorial')).toHaveCount(0);
  await expect(page2.getByTestId('menu-tutorial')).toHaveCount(0);
});
