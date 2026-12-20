// P2.3.2.1 Paket B: Reviewkorrekturen K04–K07 (Enter-Autorepeat, Sichtbarkeit, Fokus-Falle, Pfeiltasten) mit echten
// Tastatur- und Touchereignissen des Browsers.
import { expect, test, type Page } from '@playwright/test';
import { typedCorrect } from '../../unit/overlayTyping';
import { api, fieldText, openTestView, ov, progress, taskQuery, typeKeypad } from './helpers';
import { pickAll, pickDistinct } from './seeds';

const tapKeys = async (page: Page, text: string): Promise<void> => {
  const touch = (await page.evaluate(() => navigator.maxTouchPoints)) > 0;
  await typeKeypad(page, text, touch);
};
const press = async (page: Page, key: string, repeats: number): Promise<void> => {
  await page.keyboard.down(key);
  for (let i = 0; i < repeats; i++) await page.keyboard.down(key); // Playwright setzt für die bereits gedrückte Taste autoRepeat
};
const stateOf = (page: Page) => api(page, (a) => a.state().status);
const events = (page: Page) => api(page, (a) => a.events());

test.describe('K04: Enter-Autorepeat wird zentral behandelt', () => {
  test('gehaltenes Enter auf dem letzten „Weiter“ öffnet die Abschlussübersicht, löst aber „Weiterspielen“ nicht aus', async ({ page }) => {
    await openTestView(page, taskQuery('M05-INT-01', 1, 'review-0'));
    const typed = typedCorrect((await api(page, (a) => a.state() as unknown as { mission: { tasks: { task: never }[] } })).mission.tasks[0]!.task);
    expect(typed.kind).toBe('number');
    await tapKeys(page, typed.kind === 'number' ? typed.text : '');
    await ov(page, 'check').click();
    await expect(ov(page, 'next')).toBeFocused();
    await press(page, 'Enter', 6);
    await expect(ov(page, 'summary')).toBeVisible();
    await expect(ov(page, 'continue')).toBeFocused();
    expect(await stateOf(page)).toBe('completed');
    await page.keyboard.up('Enter');
    // erst ein bewusster neuer Druck löst „Weiterspielen“ aus
    await page.keyboard.press('Enter');
    await expect(ov(page, 'root')).toHaveCount(0);
    expect(await events(page)).toEqual(expect.arrayContaining([expect.stringMatching(/Weiterspielen|returnToWorld|Rückkehr/i)]));
  });

  test('gehaltenes Enter bestätigt nach Fokuswechsel keinen Missionsabbruch; neuer Druck wirkt', async ({ page }) => {
    await openTestView(page, taskQuery('M05-INT-01', 1, 'review-0'));
    await page.keyboard.down('Enter'); // leeres Feld: keine Aktion
    await ov(page, 'abort').click();
    await expect(ov(page, 'confirm')).toBeVisible();
    await expect(ov(page, 'confirm-stay')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(ov(page, 'confirm-abort')).toBeFocused();
    await press(page, 'Enter', 5);
    await expect(ov(page, 'confirm')).toBeVisible();
    expect(await stateOf(page)).toBe('active');
    await page.keyboard.up('Enter');
    await page.keyboard.press('Enter');
    await expect(ov(page, 'root')).toHaveCount(0);
    expect(await stateOf(page)).toBe('idle');
  });

  test('gehaltenes Enter schließt die Sicherheitsabfrage auf „Weiter bearbeiten“ nicht', async ({ page }) => {
    await openTestView(page, taskQuery('M05-INT-01', 1, 'review-0'));
    await page.keyboard.down('Enter'); // Taste wird bereits gehalten, bevor die Abfrage erscheint
    await ov(page, 'abort').click();
    await expect(ov(page, 'confirm-stay')).toBeFocused();
    for (let i = 0; i < 5; i++) await page.keyboard.down('Enter');
    await expect(ov(page, 'confirm')).toBeVisible();
    await page.keyboard.up('Enter');
    await page.keyboard.press('Enter'); // bewusst: „Weiter bearbeiten“
    await expect(ov(page, 'confirm')).toBeHidden();
    expect(await stateOf(page)).toBe('active');
  });

  test('gehaltenes Enter über einen Aufgabenwechsel hinweg löst keine weitere Aktion aus', async ({ page }) => {
    await openTestView(page, '?mode=mission-lehrkraft-01-brueche&seed=lauf-1');
    const first = (await api(page, (a) => a.state() as unknown as { mission: { tasks: { task: never }[] } })).mission.tasks[0]!.task;
    const typed = typedCorrect(first);
    if (typed.kind === 'number') await tapKeys(page, typed.text);
    else if (typed.kind === 'fraction') {
      await tapKeys(page, typed.num);
      await page.locator('[data-ov="keypad"] [data-key="fraction"]').click();
      await tapKeys(page, typed.den);
    } else await page.locator(`[data-choice-id="${typed.id}"]`).click();
    await ov(page, 'check').click();
    await expect(ov(page, 'next')).toBeFocused();
    await press(page, 'Enter', 6);
    await expect(ov(page, 'count')).toHaveText('Aufgabe 2 von 5');
    expect(await progress(page)).toMatchObject({ index: 1, result: 'open', help: 0, incorrectAttempts: 0, needsFormAttempts: 0 });
    await page.keyboard.up('Enter');
  });
});

/** Liegt das Element vollständig im sichtbaren Ausschnitt des Fensters und der scrollbaren Aufgabenspalte? */
async function fullyVisible(page: Page, name: string): Promise<boolean> {
  return page.evaluate((n) => {
    const e = document.querySelector(`[data-ov="${n}"]`) as HTMLElement | null;
    const left = document.querySelector('[data-ov="left"]') as HTMLElement | null;
    if (!e || !left) return false;
    const r = e.getBoundingClientRect();
    const l = left.getBoundingClientRect();
    return r.height > 0 && r.top >= l.top - 1 && r.bottom <= l.bottom + 1 && r.top >= -1 && r.bottom <= window.innerHeight + 1;
  }, name);
}

const SIZES = [
  { width: 1024, height: 690 },
  { width: 1024, height: 768 },
  { width: 1366, height: 1024 },
] as const;

test.describe('K05: Eingabe und Rückmeldung bleiben im sichtbaren Ausschnitt', () => {
  for (const size of SIZES) {
    test(`M06-GEO-05 Stufe 3 review-0 bei ${size.width}×${size.height}: Antwortfeld und Rückmeldung ohne Scrollen sichtbar`, async ({ page }) => {
      await page.setViewportSize(size);
      await openTestView(page, taskQuery('M06-GEO-05', 3, 'review-0'));
      // aus der Startposition (scrollTop = 0)
      expect(await ov(page, 'left').evaluate((n) => n.scrollTop)).toBe(0);
      await expect.poll(() => fullyVisible(page, 'answer')).toBe(true);
      await tapKeys(page, '3');
      await expect.poll(() => fullyVisible(page, 'answer')).toBe(true);
      expect(await fieldText(page, 'text')).toBe('3');
      await ov(page, 'check').tap().catch(() => ov(page, 'check').click());
      await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'incorrect');
      await expect.poll(() => fullyVisible(page, 'feedback')).toBe(true);
      // ungültige Eingabe
      await page.locator('[data-key="clear"]').click();
      await tapKeys(page, '-');
      await ov(page, 'check').click();
      await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'invalid_input');
      await expect.poll(() => fullyVisible(page, 'feedback')).toBe(true);
      // Ziffern verursachen keinen Scrollsprung
      const before = await ov(page, 'left').evaluate((n) => n.scrollTop);
      await page.locator('[data-key="clear"]').click();
      await tapKeys(page, '12');
      expect(await ov(page, 'left').evaluate((n) => n.scrollTop)).toBe(before);
    });

    test(`needs_form und correct bei ${size.width}×${size.height}: Rückmeldung sichtbar`, async ({ page }) => {
      await page.setViewportSize(size);
      const p = pickAll((t) => t.answerType === 'fraction' && t.requiredForm === 'fraction_reduced' && t.expected.d > 1 && t.expected.n > 0, 40)[0]!;
      await openTestView(page, taskQuery(p.generator, p.level, p.seed));
      await tapKeys(page, String(p.task.expected.n * 3));
      await page.locator('[data-ov="keypad"] [data-key="fraction"]').click();
      await tapKeys(page, String(p.task.expected.d * 3));
      await ov(page, 'check').click();
      await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'needs_form');
      await expect.poll(() => fullyVisible(page, 'feedback')).toBe(true);
      await page.locator('[data-key="clear"]').click();
      await tapKeys(page, String(p.task.expected.n));
      await page.locator('[data-ov="keypad"] [data-key="fraction"]').click();
      await tapKeys(page, String(p.task.expected.d));
      await ov(page, 'check').click();
      await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'correct');
      await expect.poll(() => fullyVisible(page, 'feedback')).toBe(true);
    });

    test(`lange Aufgaben und Musterlösungen bei ${size.width}×${size.height}: neue Hilfe und Rückmeldung erreichbar`, async ({ page }) => {
      await page.setViewportSize(size);
      const longTasks = pickDistinct(pickAll((t) => t.figure !== null && t.answerType === 'number', 4, 'k05'), (p) => `${p.generator}/${p.level}`, 1).slice(0, 14);
      expect(longTasks.length).toBeGreaterThan(8);
      await openTestView(page, taskQuery(longTasks[0]!.generator, longTasks[0]!.level, longTasks[0]!.seed));
      for (const t of longTasks) {
        await page.evaluate(([g, l, s]) => (window as unknown as { __gmaOverlay: { openTask(g: string, l: number, s: string): void } }).__gmaOverlay.openTask(g as string, l as number, s as string), [t.generator, t.level, t.seed]);
        const label = `${t.generator} L${t.level} ${t.seed}`;
        expect(await fullyVisible(page, 'answer'), `${label}: Antwortfeld`).toBe(true);
        await tapKeys(page, '7');
        await ov(page, 'check').click();
        await expect(ov(page, 'feedback')).toHaveAttribute('data-state', /incorrect|correct/);
        expect(await fullyVisible(page, 'feedback'), `${label}: Rückmeldung`).toBe(true);
        for (let i = 1; i <= 3; i++) {
          if (await ov(page, 'help-button').isHidden()) break;
          await ov(page, 'help-button').click();
          const id = i === 3 ? 'solution' : `hint${i}`;
          // Beginn der neuen Hilfe liegt im sichtbaren Ausschnitt der Spalte (zwischen Oberkante und dem haftenden Antwortbereich)
          const ok = await page.evaluate((n) => {
            const c = document.querySelector(`[data-ov="${n}"]`) as HTMLElement | null;
            const left = document.querySelector('[data-ov="left"]') as HTMLElement;
            const dock = document.querySelector('[data-ov="dock"]') as HTMLElement;
            if (!c) return false;
            const r = c.getBoundingClientRect();
            return r.top >= left.getBoundingClientRect().top - 1 && r.top < dock.getBoundingClientRect().top;
          }, id);
          expect(ok, `${label}: ${id} beginnt sichtbar`).toBe(true);
        }
        expect(await fullyVisible(page, 'dock'), `${label}: Antwortbereich`).toBe(true);
      }
    });
  }
});

test.describe('K06: Fokus-Falle im Missionsabschluss', () => {
  test('Fokus wird in die Abschlussübersicht zurückgeholt; Tab und neuer Enter-Druck wirken', async ({ page }) => {
    await openTestView(page, taskQuery('M05-INT-01', 1, 'review-0'));
    for (let i = 0; i < 3; i++) await ov(page, 'help-button').click();
    await ov(page, 'next').click();
    await expect(ov(page, 'summary')).toBeVisible();
    await expect(ov(page, 'continue')).toBeFocused();
    // Fokus gezielt auf ein Element außerhalb des Overlays setzen
    await page.evaluate(() => (document.querySelector('#ov-seed') as HTMLElement).focus());
    await expect(ov(page, 'continue')).toBeFocused();
    expect(await page.evaluate(() => !!document.activeElement?.closest('[data-ov="root"]'))).toBe(true);
    // Tab bleibt im Dialog
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('[data-ov="root"]'))).toBe(true);
    await page.keyboard.press('Enter');
    await expect(ov(page, 'root')).toHaveCount(0);
    expect(await stateOf(page)).toBe('idle');
  });

  test('Fokus-Rückholung auch in der Aufgabenansicht und in der Sicherheitsabfrage', async ({ page }) => {
    await openTestView(page, taskQuery('M05-INT-01', 1, 'review-0'));
    await page.evaluate(() => (document.querySelector('#ov-seed') as HTMLElement).focus());
    expect(await page.evaluate(() => !!document.activeElement?.closest('[data-ov="root"]'))).toBe(true);
    await ov(page, 'abort').click();
    await page.evaluate(() => (document.querySelector('#ov-seed') as HTMLElement).focus());
    await expect(ov(page, 'confirm-stay')).toBeFocused();
  });
});

test.describe('K07: Pfeiltasten in der Auswahlgruppe', () => {
  const selected = (page: Page) => page.locator('[data-ov="choices"] [aria-checked="true"]').evaluateAll((n) => n.map((e) => (e as HTMLElement).dataset['choiceId']));
  const focusedId = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset['choiceId'] ?? null);

  test('M05-GRO-01 Stufe 1 review-0: aus der fokussierten Option A ergibt Pfeil hoch D und Pfeil runter B', async ({ page }) => {
    await openTestView(page, taskQuery('M05-GRO-01', 1, 'review-0'));
    expect(await focusedId(page)).toBe('A');
    await page.keyboard.press('ArrowUp');
    expect(await selected(page)).toEqual(['D']);
    expect(await focusedId(page)).toBe('D');
    await openTestView(page, taskQuery('M05-GRO-01', 1, 'review-0'));
    expect(await focusedId(page)).toBe('A');
    await page.keyboard.press('ArrowDown');
    expect(await selected(page)).toEqual(['B']);
    expect(await focusedId(page)).toBe('B');
  });

  test('Umlauf am Anfang und Ende, genau eine Auswahl, keine Antwortübermittlung', async ({ page }) => {
    await openTestView(page, taskQuery('M05-GRO-01', 1, 'review-0'));
    for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown']) {
      await page.keyboard.press(key);
      expect(await selected(page)).toHaveLength(1);
    }
    expect(await selected(page)).toEqual(['A']);
    await page.keyboard.press('ArrowUp');
    expect(await selected(page)).toEqual(['D']);
    await page.keyboard.press('ArrowDown');
    expect(await selected(page)).toEqual(['A']);
    expect(await progress(page)).toMatchObject({ result: 'open', incorrectAttempts: 0, needsFormAttempts: 0 });
  });

  test('bereits ausgewählte Option ist der Ausgangspunkt', async ({ page }) => {
    await openTestView(page, taskQuery('M05-GRO-01', 1, 'review-0'));
    await page.locator('[data-choice-id="C"]').click();
    await page.keyboard.press('ArrowDown');
    expect(await selected(page)).toEqual(['D']);
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    expect(await selected(page)).toEqual(['B']);
    expect(await focusedId(page)).toBe('B');
  });
});
