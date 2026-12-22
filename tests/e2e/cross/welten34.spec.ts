// W3-5 bis W4-7 – Achsenburg und Wurzelburg: Auftrag bei einer neuen Lehrkraft, Stern, freigeschaltete Spezialmission.
import { expect, frames, snap, teleport, test } from '../helpers';
import { generateMissionTasks, getMissionDefinition } from '../../../src/missions';
import { typedRaw } from '../../unit/overlayTyping';

for (const [karte, id, name, titel, spezial] of [
  ['welt-3', 'achsenburg-herr-binom', 'Achsenburg', 'Binomische Formeln', 'Zwölf Fliesen fehlen'],
  ['welt-4', 'wurzelburg-frau-wurzel', 'Wurzelburg', 'Quadratwurzeln', 'Der quadratische Schatz'],
] as const) {
  test(`${name}: Auftrag annehmen, drei Aufgaben lösen, Stern und Spezialmission im Abenteuerbuch`, async ({ page }) => {
    test.setTimeout(120_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await page.getByTestId(karte).click();
    await page.getByTestId('weltenauswahl').waitFor({ state: 'hidden' });
    await page.waitForFunction(() => (window as any).__gma?.isRunning() && (window as any).__gma.snapshot().simSteps > 0);
    await expect(page.getByTestId('world-label')).toContainText(name);
    const ov = (n: string) => page.locator(`[data-ov="${n}"]`);
    const p = (await snap(page)).providers.find((q) => q.id === id)!;
    await teleport(page, p.x, p.y + 20);
    await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
    await frames(page, 3);
    await page.keyboard.press('KeyE');
    await expect(page.getByTestId('dialog-offer-title')).toHaveText(`${titel} – Stufe 1`);
    // PP-1: Platzhalter-Porträt der neuen Lehrkraft geladen
    await expect.poll(() => page.getByTestId('dialog-portrait').evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth === 128)).toBe(true);
    await page.getByTestId('dialog-size-3').click();
    await page.getByTestId('dialog-accept').click();
    await expect(ov('root')).toHaveCount(1);
    const m = (await snap(page)).mission;
    expect(m.missionId).toBe(`${id}-s1`);
    for (const task of generateMissionTasks(getMissionDefinition(m.missionId!, 3), m.seed!)) {
      if (task.answerType === 'single_choice') await page.locator(`[data-choice-id="${task.expectedChoiceId}"]`).evaluate((el) => (el as HTMLElement).click());
      else await page.keyboard.type(typedRaw(task));
      await ov('check').evaluate((el) => (el as HTMLElement).click());
      await expect(ov('feedback')).toHaveAttribute('data-state', 'correct');
      await ov('next').evaluate((el) => (el as HTMLElement).click());
    }
    await expect(ov('root')).toContainText('Stern');
    await ov('continue').evaluate((el) => (el as HTMLElement).click());
    await page.getByTestId('buch-button').click();
    await expect(page.getByTestId(`buch-zahlen-${name.toLowerCase()}`)).toContainText('Sterne: 1 von');
    await page.getByRole('tab', { name: 'Lehrkräfte' }).click();
    await expect(page.locator(`[data-testid="buch-lehrkraft-${id.split('-').slice(1).join('-')}"]`)).toContainText(`„${spezial}“: freigeschaltet`);
    expect(errors).toEqual([]);
  });
}
