// Aufgabenoverlay P2.3.2-D: Rückmeldungen, Hilfen, Musterlösung, Aufgabenwechsel, Abschluss, Abbruch und Gesamtabläufe.
import { testMissionDefinition } from '../../../src/testing/fixtureMissions';
import { expect, test, type Page } from '@playwright/test';
import { generateMissionTasks } from '../../../src/missions';
import { generateTask } from '../../../src/math/registry';
import { gliedereText } from '../../../src/math/generators/tausender';
import { typedCorrect, type Typed } from '../../unit/overlayTyping';
import { FAMILIES, LEVELS, api, expectOverlayOpen, fieldText, openTask, openTestView, ov, progress, taskQuery, typeKeypad } from './helpers';
import { pickAll } from './seeds';

const enter = async (page: Page, typed: Typed): Promise<void> => {
  if (typed.kind === 'number') await typeKeypad(page, typed.text);
  else if (typed.kind === 'fraction') {
    await typeKeypad(page, typed.num);
    await page.locator('[data-ov="keypad"] [data-key="fraction"]').click();
    await typeKeypad(page, typed.den);
  } else await page.locator(`[data-choice-id="${typed.id}"]`).click();
};

/** Eine bewusst falsche, aber gültige Antwort für die aktuelle Aufgabe (nur Testhilfe). */
async function enterWrong(page: Page, task: ReturnType<typeof generateTask>): Promise<void> {
  if (task.answerType === 'single_choice') {
    const wrong = (task.choices ?? []).find((c) => c.id !== task.expectedChoiceId)!;
    await page.locator(`[data-choice-id="${wrong.id}"]`).click();
  } else if (task.answerType === 'number') {
    await typeKeypad(page, String(Math.abs(task.expected.n) + 7));
    await typeKeypad(page, '3');
  } else {
    await typeKeypad(page, '1');
    await page.locator('[data-ov="keypad"] [data-key="fraction"]').click();
    await typeKeypad(page, '1');
    await page.locator('[data-ov="field-num"]').click();
    await typeKeypad(page, '3');
  }
}

const clearInput = async (page: Page, task: ReturnType<typeof generateTask>): Promise<void> => {
  if (task.answerType !== 'single_choice') await page.locator('[data-key="clear"]').click();
};

const TASK = { generator: 'M06-GEO-01', level: 1, seed: 'flow' } as const;
const openSingle = (page: Page) => openTestView(page, taskQuery(TASK.generator, TASK.level, TASK.seed));
const taskOf = () => generateTask(TASK.generator, TASK.level, TASK.seed);

test.describe('Aufgabenoverlay: Rückmeldungen (vier Validierungszustände)', () => {
  test('correct: positive Rückmeldung, Eingabe gesperrt, „Weiter“ sichtbar, kein automatischer Wechsel', async ({ page }) => {
    await openSingle(page);
    await enter(page, typedCorrect(taskOf()));
    await ov(page, 'check').click();
    await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'correct');
    await expect(ov(page, 'feedback')).toContainText('Richtig!');
    await expect(ov(page, 'check')).toBeHidden();
    await expect(ov(page, 'next')).toBeVisible();
    await expect(ov(page, 'help-button')).toBeHidden();
    await expect(ov(page, 'field-text')).toHaveClass(/locked/);
    await page.waitForTimeout(400);
    expect((await progress(page)).result).toBe('solved');
    await expect(ov(page, 'count')).toHaveText('Aufgabe 1 von 1');
  });

  test('incorrect: konstruktive Rückmeldung, weitere Versuche und Hilfe bleiben möglich', async ({ page }) => {
    await openSingle(page);
    await enterWrong(page, taskOf());
    await ov(page, 'check').click();
    await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'incorrect');
    await expect(ov(page, 'feedback')).toContainText('Noch nicht richtig');
    await expect(ov(page, 'feedback')).toContainText('Hilfe');
    await expect(ov(page, 'help-button')).toBeVisible();
    await expect(ov(page, 'next')).toBeHidden();
    expect(await progress(page)).toMatchObject({ result: 'open', incorrectAttempts: 1 });
    await clearInput(page, taskOf());
    await enter(page, typedCorrect(taskOf()));
    await ov(page, 'check').click();
    expect((await progress(page)).result).toBe('solved');
  });

  test('needs_form: Formhinweis ohne Wertung als gelöst; invalid_input: verständliche Rückmeldung ohne Fehlversuch', async ({ page }) => {
    const p = pickAll((t) => t.answerType === 'fraction' && t.requiredForm === 'fraction_reduced' && t.expected.d > 1 && t.expected.n > 0, 40)[0]!;
    await openTestView(page, taskQuery(p.generator, p.level, p.seed));
    await typeKeypad(page, String(p.task.expected.n * 3));
    await page.keyboard.press('/');
    await typeKeypad(page, String(p.task.expected.d * 3));
    await ov(page, 'check').click();
    await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'needs_form');
    await expect(ov(page, 'feedback')).toContainText('Richtig gerechnet – kürze vollständig!');
    await expect(ov(page, 'next')).toBeHidden();
    expect(await progress(page)).toMatchObject({ result: 'open', needsFormAttempts: 1, incorrectAttempts: 0 });
    await page.locator('[data-key="clear"]').click();
    await typeKeypad(page, '3/'); // Bruchvorlage ohne Nenner (BR-E1)
    await ov(page, 'check').click();
    await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'invalid_input');
    await expect(ov(page, 'feedback')).toContainText('nicht als Fehlversuch');
    expect(await progress(page)).toMatchObject({ result: 'open', needsFormAttempts: 1, incorrectAttempts: 0 });
    // Rückmeldung nicht allein über Farbe: Symbol und Text
    await expect(ov(page, 'feedback').locator('.gma-ov-fb-icon')).toHaveText(/\S/);
  });
});

test.describe('Aufgabenoverlay: Hilfekette und Musterlösung', () => {
  test('Hinweis 1 → Hinweis 2 → Musterlösung nacheinander; Freigeschaltetes bleibt; Versuche nach Hinweisen möglich', async ({ page }) => {
    const task = taskOf();
    await openSingle(page);
    await expect(ov(page, 'help-button')).toHaveText('Hilfe: Hinweis 1');
    await expect(ov(page, 'help')).toBeHidden();
    await ov(page, 'help-button').click();
    await expect(ov(page, 'hint1')).toContainText(gliedereText(task.hint1.text));
    await expect(ov(page, 'hint2')).toHaveCount(0);
    await expect(ov(page, 'help-button')).toHaveText('Hilfe: Hinweis 2');
    // Nach Hinweis 1 sind Antwortversuche möglich
    await enterWrong(page, task);
    await ov(page, 'check').click();
    expect((await progress(page)).incorrectAttempts).toBe(1);
    await ov(page, 'help-button').click();
    await expect(ov(page, 'hint1')).toBeVisible();
    await expect(ov(page, 'hint2')).toContainText(gliedereText(task.hint2.text));
    await expect(ov(page, 'solution')).toHaveCount(0);
    await expect(ov(page, 'help-button')).toHaveText('Hilfe: Musterlösung');
    await expect(ov(page, 'check')).toBeVisible();
    expect(await progress(page)).toMatchObject({ help: 2, result: 'open' });
    // Musterlösung: alle Schritte, Eingabe und Prüfen gesperrt, „Weiter“ sichtbar
    await ov(page, 'help-button').click();
    await expect(ov(page, 'hint1')).toBeVisible();
    await expect(ov(page, 'hint2')).toBeVisible();
    await expect(ov(page, 'solution').locator('li')).toHaveCount(task.solution.length);
    await expect(ov(page, 'solution').locator('.katex')).toHaveCount(task.solution.filter((s) => s.formula).length);
    await expect(ov(page, 'check')).toBeHidden();
    await expect(ov(page, 'help-button')).toBeHidden();
    await expect(ov(page, 'next')).toBeVisible();
    await expect(ov(page, 'next')).toBeFocused();
    await expect(page.locator('[data-ov="keypad"] button:not(:disabled)')).toHaveCount(0);
    const typed = await fieldText(page, 'text');
    await page.keyboard.type('12');
    await page.keyboard.press('Backspace');
    expect(await fieldText(page, 'text')).toBe(typed);
    expect(await progress(page)).toMatchObject({ help: 3, result: 'open', incorrectAttempts: 1 });
    // die Musterlösung ist lesbar: Bereich scrollt, Ende erreichbar
    await ov(page, 'left').evaluate((n) => { n.scrollTop = n.scrollHeight; });
    const last = (await ov(page, 'solution').locator('li').last().boundingBox())!;
    const left = (await ov(page, 'left').boundingBox())!;
    expect(last.y + last.height).toBeLessThanOrEqual(left.y + left.height + 1);
  });

  test('„Weiter“ nach Musterlösung führt skipTask und nextTask aus (zulässiger Skip, keine Ersatzaufgabe)', async ({ page }) => {
    await openTestView(page, `?mode=mission-lehrkraft-01-brueche&seed=skip`);
    const expectedTasks = generateMissionTasks(testMissionDefinition('mission-lehrkraft-01-brueche'), 'skip');
    await expectOverlayOpen(page);
    await expect(ov(page, 'prompt')).toHaveText(gliedereText(expectedTasks[0]!.prompt));
    for (let i = 0; i < 3; i++) await ov(page, 'help-button').click();
    const before = (await api(page, (a) => a.events())).length;
    await ov(page, 'next').click();
    await expect(ov(page, 'count')).toHaveText('Aufgabe 2 von 5');
    await expect(ov(page, 'prompt')).toHaveText(gliedereText(expectedTasks[1]!.prompt));
    const state = await api(page, (a) => a.state() as unknown as { mission: { tasks: { progress: { result: string; help: number } }[]; currentIndex: number } });
    expect(state.mission.tasks[0]!.progress).toMatchObject({ result: 'skipped', help: 3 });
    expect(state.mission.currentIndex).toBe(1);
    // skipTask und nextTask: zwei Zustandsübergänge, nicht mehr
    expect((await api(page, (a) => a.events())).length - before).toBe(2);
    expect(await api(page, (a) => a.tasksUnchanged())).toBe(true);
  });

  test('Wechsel setzt Eingabe, Rückmeldung und Hilfen zurück; „Weiter“ erst nach Abschluss der Aufgabe', async ({ page }) => {
    await openTestView(page, `?mode=mission-terminal-01-gemischt&seed=reset`);
    const tasks = generateMissionTasks(testMissionDefinition('mission-terminal-01-gemischt'), 'reset');
    await expect(ov(page, 'next')).toBeHidden();
    await ov(page, 'help-button').click();
    await enterWrong(page, tasks[0]!);
    await ov(page, 'check').click();
    await ov(page, 'help-button').click();
    await ov(page, 'help-button').click();
    await ov(page, 'next').click();
    await expect(ov(page, 'count')).toHaveText('Aufgabe 2 von 5');
    await expect(ov(page, 'feedback')).toBeEmpty();
    await expect(ov(page, 'help')).toBeHidden();
    await expect(ov(page, 'hint1')).toHaveCount(0);
    await expect(ov(page, 'next')).toBeHidden();
    await expect(ov(page, 'help-button')).toHaveText('Hilfe: Hinweis 1');
    await expect(ov(page, 'check')).toBeDisabled();
    for (const f of ['text', 'num', 'den'] as const) {
      if ((await ov(page, `field-${f}`).count()) > 0) expect(await fieldText(page, f)).toBe('');
    }
    await expect(page.locator('[aria-checked="true"]')).toHaveCount(0);
    expect(await progress(page)).toMatchObject({ index: 1, help: 0, result: 'open', incorrectAttempts: 0 });
  });

  test('schnelle Mehrfachbetätigung: Doppelklick auf Hilfe und Weiter wirkt einmal', async ({ page }) => {
    await openTestView(page, `?mode=mission-terminal-01-gemischt&seed=double`);
    await ov(page, 'help-button').dblclick();
    expect((await progress(page)).help).toBe(1);
    await ov(page, 'help-button').click();
    await ov(page, 'help-button').click();
    await ov(page, 'next').dblclick();
    expect((await progress(page)).index).toBe(1);
    expect(await progress(page)).toMatchObject({ help: 0 });
  });
});

test.describe('Aufgabenoverlay: vollständige Missionen mit dem Missionskern', () => {
  test('Mission Lehrkraft (Bruchrechnung): gemischter Verlauf, feste Reihenfolge, Abschlussübersicht, Weiterspielen', async ({ page }) => {
    const view = await openTestView(page, `?mode=mission-lehrkraft-01-brueche&seed=lauf-1`);
    const tasks = generateMissionTasks(testMissionDefinition('mission-lehrkraft-01-brueche'), 'lauf-1');
    for (let i = 0; i < tasks.length; i++) {
      await expect(ov(page, 'count')).toHaveText(`Aufgabe ${i + 1} von 5`);
      await expect(ov(page, 'prompt')).toHaveText(gliedereText(tasks[i]!.prompt));
      await expect(page.locator('[data-ov="abort"]')).toBeVisible();
      if (i === 0) {
        // selbstständig im ersten Versuch
        await enter(page, typedCorrect(tasks[i]!));
        await ov(page, 'check').click();
      } else if (i === 1) {
        // selbstständig nach Fehlversuch
        await enterWrong(page, tasks[i]!);
        await ov(page, 'check').click();
        await clearInput(page, tasks[i]!);
        await enter(page, typedCorrect(tasks[i]!));
        await ov(page, 'check').click();
      } else if (i === 2) {
        // mit Hilfe gelöst
        await ov(page, 'help-button').click();
        await enter(page, typedCorrect(tasks[i]!));
        await ov(page, 'check').click();
      } else {
        // mit Musterlösung bearbeitet
        for (let h = 0; h < 3; h++) await ov(page, 'help-button').click();
      }
      await expect(ov(page, 'next')).toBeVisible();
      await ov(page, 'next').click();
    }
    await expect(ov(page, 'summary')).toBeVisible();
    const stats = await api(page, (a) => a.state().status);
    expect(stats).toBe('completed');
    await expect(ov(page, 'stat-independent')).toHaveText('2');
    await expect(ov(page, 'stat-first')).toHaveText('1');
    await expect(ov(page, 'stat-hints')).toHaveText('1');
    await expect(ov(page, 'stat-solution')).toHaveText('2');
    await expect(ov(page, 'stat-total')).toHaveText('5');
    // keine Schulnoten, Prozentwerte, Ränge oder Punkte; XP und Stern seit MA-3 (M-E3) im Ergebnisblock
    await expect(ov(page, 'summary')).not.toContainText(/Note|%|Rang|Punkte/);
    await expect(ov(page, 'result-xp')).toHaveText('Erhaltene XP: 24'); // 10 + 5 + 5 + 2 + 2
    await expect(ov(page, 'result-first')).toHaveText('Richtig im ersten Versuch: 1 von 5');
    await expect(ov(page, 'summary')).toContainText('Bruchrechnung');
    await expect(page.locator('[data-ov="abort"]')).toBeHidden();
    // Ergebnis stimmt mit dem Missionskern überein
    const fromCore = await api(page, (a) => JSON.stringify(a.state()));
    expect(JSON.parse(fromCore).mission.tasks.map((t: { progress: { result: string } }) => t.progress.result)).toEqual(['solved', 'solved', 'solved', 'skipped', 'skipped']);
    await ov(page, 'continue').click();
    await expect(ov(page, 'root')).toHaveCount(0);
    expect(await api(page, (a) => a.state().status)).toBe('idle');
    expect(await api(page, (a) => a.events())).toContain('Rückkehr in die Spielwelt');
    expect(view.problems).toEqual([]);
  });

  test('Mission Terminal (gemischt): fünf verschiedene Familien, alle richtig, Tastatur durchgängig', async ({ page }) => {
    const view = await openTestView(page, `?mode=mission-terminal-01-gemischt&seed=lauf-2`);
    const tasks = generateMissionTasks(testMissionDefinition('mission-terminal-01-gemischt'), 'lauf-2');
    expect(new Set(tasks.map((t) => t.generatorId)).size).toBe(5);
    for (let i = 0; i < tasks.length; i++) {
      await expect(ov(page, 'prompt')).toHaveText(gliedereText(tasks[i]!.prompt));
      const typed = typedCorrect(tasks[i]!);
      if (typed.kind === 'number') await page.keyboard.type(typed.text);
      else if (typed.kind === 'fraction') await page.keyboard.type(`${typed.num}/${typed.den}`);
      else await page.locator(`[data-choice-id="${typed.id}"]`).click();
      await page.keyboard.press('Enter'); // prüfen
      await expect(ov(page, 'next')).toBeVisible();
      await page.keyboard.press('Enter'); // weiter
    }
    await expect(ov(page, 'summary')).toBeVisible();
    await expect(ov(page, 'stat-first')).toHaveText('5');
    await expect(ov(page, 'stat-independent')).toHaveText('5');
    expect(await api(page, (a) => a.tasksUnchanged())).toBe(true);
    await page.keyboard.press('Enter'); // Weiterspielen
    await expect(ov(page, 'root')).toHaveCount(0);
    expect(view.problems).toEqual([]);
  });

  test('Missionsabbruch mitten in der Mission: Ablehnen ändert nichts, Bestätigen verwendet abandonMission', async ({ page }) => {
    await openTestView(page, `?mode=mission-lehrkraft-01-brueche&seed=abbruch`);
    const tasks = generateMissionTasks(testMissionDefinition('mission-lehrkraft-01-brueche'), 'abbruch');
    await enter(page, typedCorrect(tasks[0]!));
    await ov(page, 'check').click();
    await ov(page, 'next').click();
    await enterWrong(page, tasks[1]!);
    await ov(page, 'check').click();
    await ov(page, 'help-button').click();
    const before = await api(page, (a) => JSON.stringify(a.state()));
    const prompt = await ov(page, 'prompt').textContent();
    // Ablehnen (Tastatur: Escape)
    await ov(page, 'abort').click();
    await page.keyboard.press('Tab');
    await expect(ov(page, 'confirm-abort')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(ov(page, 'confirm-stay')).toBeFocused();
    await page.keyboard.press('Escape');
    expect(await api(page, (a) => JSON.stringify(a.state()))).toBe(before);
    await expect(ov(page, 'prompt')).toHaveText(prompt!);
    // Eingaben im Hintergrund sind während der Abfrage nicht möglich
    await ov(page, 'abort').click();
    await page.keyboard.type('55');
    expect(await api(page, (a) => JSON.stringify(a.state()))).toBe(before);
    await ov(page, 'confirm-abort').click();
    expect(await api(page, (a) => a.state().status)).toBe('idle');
    await expect(ov(page, 'root')).toHaveCount(0);
    expect(await api(page, (a) => a.events())).toContain('Mission abgebrochen');
  });

  test('wiederholte Initialisierung: neue Mission beginnt vollständig neu; kein doppelter Listener', async ({ page }) => {
    await openTestView(page, `?mode=mission-terminal-01-gemischt&seed=re-1`);
    await enter(page, typedCorrect(generateMissionTasks(testMissionDefinition('mission-terminal-01-gemischt'), 're-1')[0]!));
    await ov(page, 'check').click();
    await api(page, (a) => a.reopen(8));
    await expect(ov(page, 'root')).toHaveCount(1);
    expect(await progress(page)).toMatchObject({ index: 0, result: 'open', help: 0, incorrectAttempts: 0 });
    await page.keyboard.type('4');
    const first = generateMissionTasks(testMissionDefinition('mission-terminal-01-gemischt'), 're-1')[0]!;
    if (first.answerType !== 'single_choice') expect(await fieldText(page, first.answerType === 'number' ? 'text' : 'num')).toBe('4');
    await api(page, (a) => a.close());
    await expect(ov(page, 'root')).toHaveCount(0);
  });
});

test.describe('Aufgabenoverlay: Gesamtprüfung (alle Familien, alle Stufen, vollständige Hilfekette)', () => {
  for (const family of FAMILIES) {
    test(`${family}: Hinweis 1, Hinweis 2, Musterlösung, Skip und Abschluss auf allen Stufen`, async ({ page }) => {
      const view = await openTestView(page, taskQuery(family, 1, 'x'));
      for (const level of LEVELS) {
        const seed = `gesamt-${level}`;
        const task = generateTask(family, level, seed);
        await openTask(page, family, level, seed);
        await expectOverlayOpen(page);
        // Hilfe jederzeit für eine offene Aufgabe: sofort, ohne Antwortversuch
        await ov(page, 'help-button').click();
        await expect(ov(page, 'hint1')).toContainText(gliedereText(task.hint1.text));
        await ov(page, 'help-button').click();
        await expect(ov(page, 'hint2')).toContainText(gliedereText(task.hint2.text));
        await ov(page, 'help-button').click();
        await expect(ov(page, 'solution').locator('li')).toHaveCount(task.solution.length);
        // Darstellung der Hilfen: keine Formelfehler, nichts überläuft
        await expect(page.locator('[data-formula-error]')).toHaveCount(0);
        const formulas = [task.hint1.formula, task.hint2.formula, ...task.solution.map((s) => s.formula)].filter(Boolean).length;
        await expect(ov(page, 'help').locator('.katex')).toHaveCount(formulas);
        const overflow = await ov(page, 'help').locator('.gma-ov-help-formula').evaluateAll((ns) => ns.filter((n) => n.scrollWidth > n.clientWidth + 1).length);
        expect(overflow, `${family} L${level}: Formel in der Hilfe überläuft`).toBe(0);
        // Antwortsperre
        await expect(ov(page, 'check')).toBeHidden();
        await expect(page.locator('[data-ov="keypad"] button:not(:disabled), [data-ov="choices"] button:not(:disabled)')).toHaveCount(0);
        await expect(ov(page, 'next')).toBeVisible();
        await ov(page, 'next').click();
        await expect(ov(page, 'summary')).toBeVisible();
        await expect(ov(page, 'stat-solution')).toHaveText('1');
        await expect(ov(page, 'stat-total')).toHaveText('1');
        expect(await api(page, (a) => a.tasksUnchanged())).toBe(true);
      }
      expect(view.problems).toEqual([]);
    });
  }
});

test.describe('Aufgabenoverlay: Querformatgrößen', () => {
  for (const vp of [
    { width: 1024, height: 690 },
    { width: 1180, height: 820 },
    { width: 1366, height: 1024 },
  ]) {
    test(`${vp.width}×${vp.height}: Bedienelemente erreichbar, nichts Wesentliches abgeschnitten`, async ({ page }) => {
      await page.setViewportSize(vp);
      const view = await openTestView(page, taskQuery('M05-INT-01', 1, 'x'));
      const picks = [
        pickAll((t) => t.answerType === 'number' && t.figure?.kind === 'ebene-figur', 20)[0]!,
        pickAll((t) => t.answerType === 'fraction' && t.figure?.kind === 'teilflaechen-raster', 40)[0]!,
        pickAll((t) => t.answerType === 'single_choice' && (t.choices ?? []).some((c) => c.formula) && t.generatorId === 'M06-ALG-02' && t.difficulty === 3, 40)[0]!,
        pickAll((t) => t.figure?.kind === 'zuordnungsgraph', 20)[0]!,
      ];
      for (const p of picks) {
        await openTask(page, p.generator, p.level, p.seed);
        await expectOverlayOpen(page);
        const inView = async (name: string): Promise<void> => {
          const box = await ov(page, name).boundingBox();
          expect(box, `${p.generator}: ${name} sichtbar`).not.toBeNull();
          expect(box!.x).toBeGreaterThanOrEqual(0);
          expect(box!.x + box!.width).toBeLessThanOrEqual(vp.width + 1);
          expect(box!.y).toBeGreaterThanOrEqual(0);
          expect(box!.y + box!.height).toBeLessThanOrEqual(vp.height + 1);
        };
        await inView('check');
        await inView('abort');
        if (p.task.answerType !== 'single_choice') await inView('keypad');
        // Wesentliche Inhalte sind per Scrollen erreichbar: das Ende des Aufgabenbereichs liegt im Bereich.
        const left = ov(page, 'left');
        await left.evaluate((n) => { n.scrollTop = n.scrollHeight; });
        const answer = p.task.answerType === 'single_choice' ? null : await ov(page, 'answer').boundingBox();
        const lbox = (await left.boundingBox())!;
        if (answer) {
          expect(answer.y).toBeGreaterThanOrEqual(lbox.y - 1);
          expect(answer.y + answer.height).toBeLessThanOrEqual(lbox.y + lbox.height + 1);
        }
        const overflowX = await ov(page, 'panel').evaluate((n) => n.scrollWidth > n.clientWidth + 1);
        expect(overflowX).toBe(false);
      }
      expect(view.problems).toEqual([]);
    });
  }
});
