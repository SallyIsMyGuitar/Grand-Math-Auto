// TU-2: Einführung mit Mia (überspringbar, im Menü erneut abrufbar, nur neues Spiel).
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

/** Aufgaben des ersten Auftrags richtig lösen (Overlay offen), bis vor „Weiter“ der letzten Aufgabe. */
async function aufgabenLoesen(page: Page): Promise<void> {
  const m = (await snap(page)).mission;
  const tasks = generateMissionTasks(getMissionDefinition(m.missionId!, 3), m.seed!);
  for (const [i, task] of tasks.entries()) {
    // Eine Zeile zur Eingabe, nur bis zur ersten richtigen Antwort.
    await expect(ov(page, 'einstieg')).toHaveCount(i === 0 ? 1 : 0);
    if (i === 0) await expect(ov(page, 'answer-hint')).toHaveCount(0);
    const t = typedCorrect(task);
    if (t.kind === 'number') await page.keyboard.type(t.text);
    else if (t.kind === 'fraction') await page.keyboard.type(`${t.num}/${t.den}`);
    else await page.locator(`[data-choice-id="${t.id}"]`).evaluate((el) => (el as HTMLElement).click());
    await activate(page, 'check');
    await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'correct');
    await expect(ov(page, 'einstieg')).toHaveCount(0);
    if (i < tasks.length - 1) await activate(page, 'next');
  }
}

test('Mia führt vom Brunnen zum ersten Auftrag, schenkt das Buch und erklärt den Code', async ({ page }) => {
  const errors = await openGame(page, '?tutorial=an', null);
  const touch = await istTouch(page);
  await expect(tutorial(page)).toBeVisible();
  await schritt(page, 'ankommen');
  if (touch) await expect(page.getByTestId('joystick')).toHaveClass(/tutorial-ziel/);
  else await expect(page.getByTestId('tutorial-lauftasten')).toBeVisible();
  // Das Buch gibt es noch nicht, auch nicht über die Taste.
  await expect(page.getByTestId('buch-button')).toBeHidden();
  await page.keyboard.press('KeyB');
  await frames(page, 3);
  await expect(page.getByTestId('buch')).toBeHidden();
  const box = (await page.getByTestId('tutorial-ueberspringen').boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);

  // Zu Mia: Sie läuft voraus, wartet und kommt bei Frau Bruchmann an.
  await teleport(page, 2700, 1996);
  await schritt(page, 'mitgehen');
  await expect(page.getByTestId('tutorial-text')).toContainText('Ich bin Mia');
  const p = (await snap(page)).providers.find((q) => q.id === 'frau-bruchmann')!;
  await teleport(page, p.x, p.y + 24);
  await expect(page.getByTestId('tutorial-text')).toContainText('Das ist Frau Bruchmann', { timeout: 20_000 });

  // Erster Auftrag: nur dieser, ohne Stufen, Größen und Spezialmission; nichts liegt über dem Dialog.
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await frames(page, 3);
  await page.keyboard.press('KeyE');
  await expect(page.getByTestId('dialog')).toBeVisible();
  await expect(page.getByTestId('dialog-title')).toHaveText('Frau Bruchmann');
  await expect(page.getByTestId('dialog-greeting')).toContainText('Du bist neu hier?');
  await expect(page.getByTestId('dialog-offer-title')).toHaveText('Dein erster Auftrag');
  await expect(page.getByTestId('dialog-offer-text')).toHaveText('Bruchrechnung · 3 Aufgaben');
  for (const id of ['dialog-stages', 'dialog-stage-hint', 'dialog-sizes', 'dialog-spezial']) await expect(page.getByTestId(id)).toBeHidden();
  await expect(tutorial(page)).toBeHidden();
  await expect(page.getByTestId('dialog-accept')).toHaveClass(/tutorial-ziel/);
  await page.getByTestId('dialog-accept').click();
  await expect(ov(page, 'root')).toHaveCount(1);
  await aufgabenLoesen(page);

  // Zurück in der Stadt: XP erst jetzt im Statusblock, Mia freut sich.
  const xpVorher = await page.getByTestId('rang-xp').textContent();
  // Abschluss und Rückkehr ohne Bild dazwischen (langsames Gerät): Der Abschluss darf nicht verloren gehen.
  await page.evaluate(() => {
    for (const name of ['next', 'continue']) document.querySelector<HTMLElement>(`[data-ov="${name}"]`)!.click();
  });
  // Erst die Erfolgsanimation (EA-1), dann spricht Mia.
  await expect(page.getByTestId('mission-erfolg')).toBeVisible();
  await expect(tutorial(page)).toBeHidden();
  await schritt(page, 'freuen');
  await expect(page.getByTestId('mission-erfolg')).toBeHidden();
  await expect(page.getByTestId('rang-xp')).not.toHaveText(xpVorher!);
  await expect(page.getByTestId('rang-anzeige')).toHaveClass(/tutorial-ziel/);
  await expect(page.getByTestId('buch-button')).toBeHidden();
  if (touch) await page.getByTestId('tutorial-weiter').click();
  else await page.keyboard.press('Enter');

  // Buch als Geschenk.
  await schritt(page, 'geschenk');
  await expect(page.getByTestId('buch-button')).toBeVisible();
  await expect(page.getByTestId('buch-button')).toHaveClass(/tutorial-ziel/);
  await page.getByTestId('buch-button').click();
  await expect(tutorial(page)).toBeHidden();
  await page.keyboard.press('Escape');

  // Spielstandscode und Abschied.
  await schritt(page, 'code');
  await expect(tutorial(page)).toBeVisible();
  await page.getByTestId('menu-button').click();
  await expect(page.getByTestId('menu-save')).toHaveClass(/tutorial-ziel/);
  await page.getByTestId('menu-save').click();
  await expect(page.getByTestId('save-copy')).toHaveClass(/tutorial-ziel/);
  await page.getByTestId('menu-resume').click();
  await schritt(page, 'abschied');
  await expect(page.getByTestId('tutorial-text')).toContainText('Stufe 2');
  await page.getByTestId('tutorial-weiter').click();
  await expect(tutorial(page)).toBeHidden();
  await expect(page.getByTestId('tutorial-ueberspringen')).toBeHidden();
  await expect(page.locator('.tutorial-ziel')).toHaveCount(0);

  // Ab dem zweiten Gespräch: der gewohnte Dialog mit Stufen und Größen.
  await teleport(page, p.x, p.y + 24);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await frames(page, 3);
  await page.keyboard.press('KeyE');
  await expect(page.getByTestId('dialog-sizes')).toBeVisible();
  await expect(page.getByTestId('dialog-stages')).toBeVisible();
  await page.getByTestId('dialog-close').click();

  // Neuladen im selben Tab: keine erneute Einführung, das Buch bleibt.
  await page.reload();
  await page.getByTestId('welt-1').click();
  await page.getByTestId('weltenauswahl').waitFor({ state: 'hidden' });
  await frames(page, 10);
  await expect(tutorial(page)).toBeHidden();
  await expect(page.getByTestId('buch-button')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Überspringen gibt sofort alles frei; Mia gibt am Brunnen Tipps; erneut ansehen über das Menü', async ({ page }) => {
  const errors = await openGame(page, '?tutorial=an', null);
  await schritt(page, 'ankommen');
  await page.getByTestId('tutorial-ueberspringen').click();
  await expect(tutorial(page)).toBeHidden();
  await expect(page.getByTestId('einblendung-text')).toHaveText('Einführung übersprungen');
  await expect(page.getByTestId('buch-button')).toBeVisible();

  // Mia ansprechen: Tipp im gewöhnlichen Dialog.
  await teleport(page, 2700, 1972);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await frames(page, 3);
  await page.keyboard.press('KeyE');
  await expect(page.getByTestId('dialog-title')).toHaveText('Mia');
  await expect(page.getByTestId('dialog-greeting')).toContainText('gelben Pfeil');
  await page.getByTestId('dialog-close').click();

  // Alle Auswahlmöglichkeiten sind beim ersten Gespräch da.
  const p = (await snap(page)).providers.find((q) => q.id === 'frau-bruchmann')!;
  await teleport(page, p.x, p.y + 24);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await frames(page, 3);
  await page.keyboard.press('KeyE');
  await expect(page.getByTestId('dialog-sizes')).toBeVisible();
  await page.getByTestId('dialog-close').click();

  // Ersthinweis beim ersten Fahrzeug (neues Spiel).
  const car = (await snap(page)).vehicles[0]!;
  await teleport(page, car.x, car.y - 30);
  await expect(page.getByTestId('einblendung-text')).toHaveText('Ein Fahrzeug!', { timeout: 15_000 });

  // Wiederholen weit weg vom Markt: Mia kommt zur Spielfigur, das Buch bleibt.
  await page.keyboard.press('Escape');
  await page.getByTestId('menu-tutorial').click();
  await expect(page.getByTestId('menu')).toBeHidden();
  await expect(tutorial(page)).toBeVisible();
  await schritt(page, 'mitgehen');
  await expect(page.getByTestId('buch-button')).toBeVisible();

  // Weltenauswahl verbirgt die Sprechblase, Rückkehr zeigt sie wieder.
  await page.keyboard.press('Escape');
  await page.getByTestId('menu-worlds').click();
  await expect(tutorial(page)).toBeHidden();
  await page.getByTestId('welt-1').click();
  await expect(tutorial(page)).toBeVisible();
  expect(errors).toEqual([]);
});

test('keine Einführung mit geladenem Spielstand und ohne Freigabe im E2E-Build', async ({ page }) => {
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
