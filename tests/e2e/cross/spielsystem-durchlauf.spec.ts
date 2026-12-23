// D02: Kurzer Durchlauf nur über die Oberfläche: gehen, ansprechen, falsche Antwort, Hinweis, Ergebnis, Weltenwechsel, Code notieren,
// in einem neuen Tab laden und weiterspielen. Ergänzt `tests/unit/durchspielbar.test.ts`, der alle Inhalte ohne Oberfläche
// durchspielt. Kein Teleport, kein gesetzter Fortschritt; `window.__gma` wird nur gelesen (Position, Missionsseed). Die richtigen
// Antworten kommen vom Generator: Fehler in Musterlösungen findet dieser Test nicht.
import type { Page } from '@playwright/test';
import type { MathTask } from '../../../src/math/types';
import { generateMissionTasks, getMissionDefinition } from '../../../src/missions';
import { eingeben, antworten } from '../overlay/eingeben';
import { expect, frames, snap, test, type Keys } from '../helpers';

test.describe.configure({ timeout: 180_000 });
const ov = (page: Page, name: string) => page.locator(`[data-ov="${name}"]`);
const klick = (page: Page, name: string) => ov(page, name).evaluate((el) => (el as HTMLElement).click());

async function betreten(page: Page, karte: 'welt-1' | 'welt-2', name: string): Promise<void> {
  await page.getByTestId(karte).click();
  await expect(page.getByTestId('weltenauswahl')).toBeHidden();
  await page.waitForFunction(() => (window as any).__gma?.isRunning() && (window as any).__gma.snapshot().simSteps > 0);
  await expect(page.getByTestId('world-label')).toContainText(name);
}

/** Geht mit den Pfeiltasten zur Lehrkraft (vom Startplatz aus ohne Umweg erreichbar) und spricht sie an. */
async function hingehenUndAnsprechen(page: Page, keys: Keys, id: string): Promise<void> {
  const gehalten = new Set<string>();
  const halte = async (tasten: string[]): Promise<void> => {
    for (const t of [...gehalten]) if (!tasten.includes(t)) { await keys.up(t); gehalten.delete(t); }
    for (const t of tasten) if (!gehalten.has(t)) { await keys.down(t); gehalten.add(t); }
  };
  const ziel = (await snap(page)).providers.find((p) => p.id === id)!;
  await expect.poll(async () => {
    const { player } = await snap(page);
    const dx = ziel.x - player.x, dy = ziel.y - player.y;
    if (Math.hypot(dx, dy) < 36) { await halte([]); return true; }
    await halte([...(Math.abs(dx) > 8 ? [dx > 0 ? 'ArrowRight' : 'ArrowLeft'] : []), ...(Math.abs(dy) > 8 ? [dy > 0 ? 'ArrowDown' : 'ArrowUp'] : [])]);
    return false;
  }, { timeout: 60_000, intervals: [50], message: `zu Fuß bis ${id}` }).toBe(true);
  await expect(page.getByTestId('action1')).toContainText('Sprechen');
  await frames(page, 3);
  await page.keyboard.press('KeyE');
  await expect(page.getByTestId('dialog')).toBeVisible();
  expect((await snap(page)).dialogProviderId).toBe(id);
}

async function kurzauftrag(page: Page): Promise<MathTask[]> {
  await page.getByTestId('dialog-size-3').click();
  await page.getByTestId('dialog-accept').click();
  await expect(ov(page, 'root')).toHaveCount(1);
  const m = (await snap(page)).mission;
  return generateMissionTasks(getMissionDefinition(m.missionId!, 3), m.seed!);
}

/** Eine falsche Antwort in gültiger Form (Antwortformen der hier gespielten Aufträge). */
function falsch(task: MathTask): string {
  if (task.answerType === 'single_choice') return task.choices!.find((c) => c.id !== task.expectedChoiceId)!.id;
  if (task.answerType === 'number') return '98765';
  if (task.answerType === 'fraction') return '987/1';
  if (task.answerType === 'mixed') return '987|1|2';
  throw new Error(`${task.answerType}: keine falsche Antwort hinterlegt`);
}

async function richtig(page: Page, task: MathTask): Promise<void> {
  await antworten(page, task);
  await klick(page, 'check');
  await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'correct');
  await klick(page, 'next');
}

/** Öffnet das Abenteuerbuch, liest XP und Stand je Welt und schließt es wieder. */
async function buch(page: Page): Promise<{ xp: string; zahlenheim: string; termstadt: string }> {
  await page.keyboard.press('KeyB');
  await expect(page.getByTestId('buch')).toBeVisible();
  const text = async (id: string) => (await page.getByTestId(id).allTextContents()).join();
  const stand = { xp: await text('buch-xp'), zahlenheim: await text('buch-zahlen'), termstadt: await text('buch-zahlen-termstadt') };
  await page.getByTestId('buch-schliessen').click();
  await expect(page.getByTestId('buch')).toBeHidden();
  return stand;
}

test('Durchlauf über die Oberfläche: Fehlversuch, Hinweis, Weltenwechsel, Code in neuem Tab', async ({ page, keys, context }) => {
  const errors: string[] = [];
  const beobachte = (p: Page) => p.on('pageerror', (e) => errors.push(e.message));
  beobachte(page);
  await page.goto('/');
  await betreten(page, 'welt-1', 'Zahlenheim');

  // Zahlenheim: Aufgabe 1 erst falsch, dann richtig; Aufgabe 2 mit Hinweis; Aufgabe 3 sofort richtig → 5 + 5 + 10 XP und ein Stern (SR-E1).
  await hingehenUndAnsprechen(page, keys, 'frau-bruchmann');
  const [a, b, c] = await kurzauftrag(page);
  await eingeben(page, a!, falsch(a!), (z) => z.evaluate((el) => (el as HTMLElement).click()));
  await klick(page, 'check');
  await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'incorrect');
  if (a!.answerType !== 'single_choice') await page.locator('[data-ov="keypad"] [data-key="clear"]').evaluate((el) => (el as HTMLElement).click());
  await richtig(page, a!);
  await klick(page, 'help-button');
  await expect(ov(page, 'hint1')).toBeVisible();
  await richtig(page, b!);
  await richtig(page, c!);
  await expect(ov(page, 'result-first')).toHaveText('Richtig im ersten Versuch: 1 von 3');
  await expect(ov(page, 'result-xp')).toHaveText('Erhaltene XP: 20');
  await expect(ov(page, 'result-star')).toHaveAttribute('data-star', 'yes');
  await klick(page, 'continue');
  await expect(ov(page, 'root')).toHaveCount(0);
  const nachWelt1 = await buch(page);
  expect(nachWelt1.zahlenheim).toMatch(/Lehrkräfte gefunden: 1 von 8.*Sterne: 1 von 24/);

  // Weltenwechsel: Der Stand gilt weiter; in Termstadt gibt es einen Stern.
  await page.keyboard.press('Escape');
  await page.getByTestId('menu-worlds').click();
  await betreten(page, 'welt-2', 'Termstadt');
  await hingehenUndAnsprechen(page, keys, 'termstadt-frau-bruchmann');
  for (const task of await kurzauftrag(page)) await richtig(page, task);
  await expect(ov(page, 'result-star')).toHaveAttribute('data-star', 'yes');
  await klick(page, 'continue');
  await expect(ov(page, 'root')).toHaveCount(0);
  const ende = await buch(page);
  expect(ende.zahlenheim).toBe(nachWelt1.zahlenheim);
  expect(ende.termstadt).toMatch(/Lehrkräfte gefunden: 1 von 12.*Sterne: 1 von 36/);

  // Code notieren und in einem neuen Tab laden (eigener Sitzungsspeicher, wie auf einem anderen Gerät).
  await page.keyboard.press('Escape');
  await page.getByTestId('menu-save').click();
  const code = (await page.getByTestId('save-code').textContent())!;
  await page.getByTestId('save-notiert').click();
  await expect(page.getByTestId('menu-unsaved')).toBeHidden();
  await page.close();
  const neu = await context.newPage();
  beobachte(neu);
  await neu.goto('/');
  await neu.getByTestId('wa-laden-knopf').click();
  await neu.getByTestId('wa-laden-eingabe').fill(code);
  await neu.getByTestId('wa-laden-ok').click();
  await expect(neu.getByTestId('wa-laden-status')).toContainText('Spielstand geladen');
  await betreten(neu, 'welt-2', 'Termstadt');
  expect(await buch(neu)).toEqual(ende);
  expect(errors).toEqual([]);
});
