// Aufgabenoverlay P2.3.2-C: Eingabetastatur, Antwortfelder und Auswahlantworten (Touch und physische Tastatur).
import { expect, test } from '@playwright/test';
import { typedCorrect, typedRaw, type Typed } from '../../unit/overlayTyping';
import { eingeben } from './eingeben';
import { FAMILIES, LEVELS, fieldText, openTask, openTestView, ov, progress, taskQuery, typeKeypad } from './helpers';
import { pickAll } from './seeds';

const first = (pred: Parameters<typeof pickAll>[0], per = 40) => {
  const p = pickAll(pred, per)[0];
  if (!p) throw new Error('Keine passende Aufgabe gefunden');
  return p;
};

async function enter(page: import('@playwright/test').Page, typed: Typed, tap = false): Promise<void> {
  if (typed.kind === 'number') await typeKeypad(page, typed.text, tap);
  else if (typed.kind === 'fraction') {
    await typeKeypad(page, typed.num, tap);
    await page.locator('[data-ov="keypad"] [data-key="fraction"]').click();
    await typeKeypad(page, typed.den, tap);
  } else await page.locator(`[data-choice-id="${typed.id}"]`).click();
}

test.describe('Aufgabenoverlay: Übergabe an die Mathematik-Engine (alle Familien, alle Stufen)', () => {
  for (const family of FAMILIES) {
    test(`${family}: korrekt eingegebene Antworten aller Stufen werden als gelöst gewertet`, async ({ page }) => {
      const view = await openTestView(page, taskQuery(family, 1, 'x'));
      const { generateTask } = await import('../../../src/math/registry');
      for (const level of LEVELS) {
        const seed = `input-${level}`;
        await openTask(page, family, level, seed);
        const task = generateTask(family, level, seed);
        const raw = typedRaw(task);
        await eingeben(page, task, raw);
        const check = ov(page, 'check');
        await expect(check).toBeEnabled();
        await check.click();
        await expect.poll(async () => (await progress(page)).result, { message: `${family} L${level} ${raw}` }).toBe('solved');
        const p = await progress(page);
        expect(p.incorrectAttempts + p.needsFormAttempts).toBe(0);
      }
      expect(view.problems).toEqual([]);
    });
  }
});

test.describe('Aufgabenoverlay: number', () => {
  test('Bildschirmtastatur: positive und negative Zahlen, Dezimalkomma, Löschen, Leeren', async ({ page }) => {
    const p = first((t) => t.answerType === 'number' && t.expected.n < 0 && t.expected.d === 1);
    await openTestView(page, taskQuery(p.generator, p.level, p.seed));
    await typeKeypad(page, '-12,5');
    expect(await fieldText(page, 'text')).toBe('−12,5');
    await ov(page, 'keypad').locator('[data-key="backspace"]').click();
    expect(await fieldText(page, 'text')).toBe('−12,');
    await ov(page, 'keypad').locator('[data-key="clear"]').click();
    expect(await fieldText(page, 'text')).toBe('');
    await expect(ov(page, 'check')).toBeDisabled();
    // Minus schaltet das Vorzeichen am Anfang (BR-E1), nur ein Dezimalkomma
    await typeKeypad(page, '1-2,3,4');
    expect(await fieldText(page, 'text')).toBe('−12,34');
    // Richtige negative Zahl wird gewertet
    await ov(page, 'keypad').locator('[data-key="clear"]').click();
    const typed = typedCorrect(p.task);
    await enter(page, typed);
    await ov(page, 'check').click();
    expect((await progress(page)).result).toBe('solved');
  });

  test('Dezimalzahlen: Komma und Punkt werden gleichwertig behandelt (Punkt erscheint als Komma)', async ({ page }) => {
    const p = first((t) => t.answerType === 'number' && t.expected.d !== 1 && t.requiredForm === 'any');
    await openTestView(page, taskQuery(p.generator, p.level, p.seed));
    const typed = typedCorrect(p.task);
    if (typed.kind !== 'number') throw new Error('number erwartet');
    await page.keyboard.type(typed.text.replace(',', '.'));
    expect(await fieldText(page, 'text')).toBe(typed.text.replace('-', '−'));
    await page.keyboard.press('Enter');
    expect((await progress(page)).result).toBe('solved');
  });

  test('physische Tastatur: Ziffern, Minus, Backspace, Entf; Tastenwiederholung vervielfacht keine Zeichen', async ({ page }) => {
    await openTestView(page, taskQuery('M05-INT-01', 1, 'kbd'));
    await page.keyboard.type('-45');
    expect(await fieldText(page, 'text')).toBe('−45');
    await page.keyboard.press('Backspace');
    expect(await fieldText(page, 'text')).toBe('−4');
    // gehaltene Taste: Wiederholungsereignisse mit repeat=true
    await page.evaluate(() => {
      for (let i = 0; i < 10; i++) document.dispatchEvent(new KeyboardEvent('keydown', { key: '7', code: 'Digit7', repeat: i > 0, bubbles: true, cancelable: true }));
    });
    expect(await fieldText(page, 'text')).toBe('−4' + '7');
    await page.keyboard.press('Delete');
    expect(await fieldText(page, 'text')).toBe('');
    // Tasten ohne Belegung ändern nichts
    await page.keyboard.type('abc*+ ');
    expect(await fieldText(page, 'text')).toBe('');
  });

  test('Touchbedienung (Tippen) und kein iPadOS-Bildschirmtastaturfeld', async ({ browser }) => {
    const context = await browser.newContext({ hasTouch: true, viewport: { width: 1180, height: 820 } });
    const page = await context.newPage();
    await openTestView(page, taskQuery('M05-INT-01', 1, 'touch'));
    await typeKeypad(page, '27', true);
    expect(await fieldText(page, 'text')).toBe('27');
    // Kein echtes Eingabeelement: keine Bildschirmtastatur des Betriebssystems
    await expect(page.locator('[data-ov="root"] input, [data-ov="root"] textarea, [data-ov="root"] [contenteditable]')).toHaveCount(0);
    const small = await ov(page, 'keypad').locator('button').evaluateAll((bs) => bs.map((b) => Math.min(b.getBoundingClientRect().width, b.getBoundingClientRect().height)));
    expect(Math.min(...small)).toBeGreaterThanOrEqual(44);
    // Bruchaufgabe: auch Steuerkreuz, Bruchtaste und (−) sind groß genug (BR-E2)
    const pf = first((t) => t.answerType === 'fraction');
    await openTask(page, pf.generator, pf.level, pf.seed);
    const smallF = await ov(page, 'keypad').locator('button').evaluateAll((bs) => bs.map((b) => Math.min(b.getBoundingClientRect().width, b.getBoundingClientRect().height)));
    expect(Math.min(...smallF)).toBeGreaterThanOrEqual(44);
    await context.close();
  });
});

test.describe('Aufgabenoverlay: fraction', () => {
  test('Rechner-Eingabe (BR-E1): ganze Zahl ohne Vorlage, Bruchtaste legt den Bruch an, Wechsel per Tippen, Schrägstrich und Pfeiltasten', async ({ page }) => {
    const p = first((t) => t.answerType === 'fraction' && t.requiredForm === 'fraction_reduced');
    await openTestView(page, taskQuery(p.generator, p.level, p.seed));
    // Ausgangszustand: eine Zeile ohne Bruchstrich und ohne Nenner
    await expect(ov(page, 'field-num')).toHaveClass(/active/);
    await expect(ov(page, 'bar')).toBeHidden();
    await expect(ov(page, 'field-den')).toBeHidden();
    await expect(ov(page, 'answer-hint')).toContainText('Bruchtaste');
    await typeKeypad(page, '3');
    await ov(page, 'keypad').locator('[data-key="fraction"]').click();
    // Bruchvorlage: Ziffern wandern in den Zähler, Cursor im Nenner
    await expect(ov(page, 'bar')).toBeVisible();
    await expect(ov(page, 'field-den')).toHaveClass(/active/);
    expect(await fieldText(page, 'num')).toBe('3');
    const [n, b, d] = await Promise.all([ov(page, 'field-num').boundingBox(), ov(page, 'bar').boundingBox(), ov(page, 'field-den').boundingBox()]);
    expect(b!.width).toBeGreaterThan(b!.height * 5);
    expect(n!.y + n!.height).toBeLessThanOrEqual(b!.y + 1);
    expect(b!.y + b!.height).toBeLessThanOrEqual(d!.y + 1);
    await typeKeypad(page, '7');
    await page.keyboard.press('ArrowUp');
    await expect(ov(page, 'field-num')).toHaveClass(/active/);
    await page.keyboard.type('1/9');
    expect(await fieldText(page, 'num')).toBe('31');
    expect(await fieldText(page, 'den')).toBe('79');
    await ov(page, 'field-num').click();
    await expect(ov(page, 'field-num')).toHaveClass(/active/);
    await ov(page, 'keypad').locator('[data-key="down"]').click();
    await expect(ov(page, 'field-den')).toHaveClass(/active/);
    // DEL leert den Nenner und löst danach die Vorlage auf
    await ov(page, 'keypad').locator('[data-key="backspace"]').click();
    await ov(page, 'keypad').locator('[data-key="backspace"]').click();
    await ov(page, 'keypad').locator('[data-key="backspace"]').click();
    await expect(ov(page, 'field-den')).toBeHidden();
    expect(await fieldText(page, 'num')).toBe('31');
    await ov(page, 'keypad').locator('[data-key="clear"]').click();
    expect(await fieldText(page, 'num')).toBe('');
  });

  test('Tastenfeld wie am Schultaschenrechner (BR-E2): Anordnung, ausgegraute Tasten, Steuerkreuz, „=“ prüft', async ({ page }) => {
    const p = first((t) => t.answerType === 'fraction' && t.requiredForm === 'fraction_reduced' && t.expected.d > 1);
    await openTestView(page, taskQuery(p.generator, p.level, p.seed));
    type Box = { x: number; y: number; width: number; height: number };
    const box = async (k: string): Promise<Box> => (await ov(page, 'keypad').locator(`[data-key="${k}"]`).boundingBox())!;
    // Zahlenblock: 7 8 9 DEL AC in einer Reihe, darunter 4, 1, 0; „=“ unten rechts
    const [k7, k9, del, ac, k4, k0, eq] = (await Promise.all(['7', '9', 'backspace', 'clear', '4', '0', 'equals'].map(box))) as [Box, Box, Box, Box, Box, Box, Box];
    for (const k of [k9, del, ac]) expect(Math.abs(k.y - k7.y)).toBeLessThan(2);
    expect(k7.x).toBeLessThan(k9.x);
    expect(k9.x).toBeLessThan(del.x);
    expect(del.x).toBeLessThan(ac.x);
    expect(k4.y).toBeGreaterThan(k7.y);
    expect(k0.y).toBeGreaterThan(k4.y);
    expect(Math.abs(eq.x - ac.x)).toBeLessThan(2);
    expect(Math.abs(eq.y - k0.y)).toBeLessThan(2);
    // Bruchtaste über (−), beide links über dem Zahlenblock
    const [fr, mi] = (await Promise.all(['fraction', '-'].map(box))) as [Box, Box];
    expect(fr.y).toBeLessThan(mi.y);
    expect(mi.y + mi.height).toBeLessThanOrEqual(k7.y);
    // Rechenzeichen und weitere Funktionen sichtbar, aber ohne Funktion und nicht bedienbar
    for (const label of ['×', '÷', '+', 'Ans']) {
      const dead = ov(page, 'keypad').locator(`[data-key-dead="${label}"]`);
      await expect(dead).toBeVisible();
      await expect(dead).toHaveAttribute('aria-hidden', 'true');
    }
    await expect(ov(page, 'keypad').locator('[data-key-dead=","]')).toBeVisible();
    // Steuerkreuz wechselt Zähler und Nenner
    await typeKeypad(page, '1/2');
    await ov(page, 'keypad').locator('[data-key="up"]').click();
    await expect(ov(page, 'field-num')).toHaveClass(/active/);
    await ov(page, 'keypad').locator('[data-key="right"]').click();
    await expect(ov(page, 'field-den')).toHaveClass(/active/);
    await ov(page, 'keypad').locator('[data-key="left"]').click();
    await expect(ov(page, 'field-num')).toHaveClass(/active/);
    // „=“ prüft wie „Antwort prüfen“
    await ov(page, 'keypad').locator('[data-key="clear"]').click();
    await enter(page, typedCorrect(p.task));
    await ov(page, 'keypad').locator('[data-key="equals"]').click();
    await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'correct');
  });

  test('Rechner-Eingabe (BR-E1): Ergebnis 0 bzw. 1 ohne Nenner, −1/17 mit Minus vor dem Bruch (Screenshots 19.12.2026)', async ({ page }) => {
    const cases = [
      first((t) => t.answerType === 'fraction' && t.requiredForm === 'fraction_reduced' && t.expected.n === 0, 400),
      first((t) => t.answerType === 'fraction' && t.requiredForm === 'fraction_reduced' && t.expected.n === 1 && t.expected.d === 1, 400),
    ];
    for (const [i, p] of cases.entries()) {
      if (i === 0) await openTestView(page, taskQuery(p.generator, p.level, p.seed));
      else await openTask(page, p.generator, p.level, p.seed);
      await typeKeypad(page, String(p.task.expected.n));
      await ov(page, 'check').click();
      await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'correct');
    }
    const neg = first((t) => t.answerType === 'fraction' && t.requiredForm === 'fraction_reduced' && t.expected.n < 0 && t.expected.d > 1);
    await openTask(page, neg.generator, neg.level, neg.seed);
    const e = neg.task.expected;
    await typeKeypad(page, `-${Math.abs(e.n)}/${e.d}`);
    await expect(ov(page, 'sign')).toBeVisible();
    expect(await fieldText(page, 'num')).toBe(String(Math.abs(e.n)));
    // Das Minus steht links vor dem Bruch, auf Höhe des Bruchstrichs
    const [sg, bar] = await Promise.all([ov(page, 'sign').boundingBox(), ov(page, 'bar').boundingBox()]);
    expect(sg!.x + sg!.width).toBeLessThanOrEqual(bar!.x + 1);
    expect(Math.abs(sg!.y + sg!.height / 2 - (bar!.y + bar!.height / 2))).toBeLessThan(12);
    await ov(page, 'check').click();
    await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'correct');
  });

  test('negativer Bruch, kein Dezimaltrennzeichen im Bruch', async ({ page }) => {
    const p = first((t) => t.answerType === 'fraction' && t.expected.n < 0);
    await openTestView(page, taskQuery(p.generator, p.level, p.seed));
    await page.keyboard.type('-3,5/4');
    expect(await fieldText(page, 'num')).toBe('35');
    expect(await fieldText(page, 'den')).toBe('4');
    await expect(ov(page, 'sign')).toBeVisible();
    const typed = typedCorrect(p.task);
    await ov(page, 'keypad').locator('[data-key="clear"]').click();
    await expect(ov(page, 'sign')).toBeHidden();
    await enter(page, typed);
    await ov(page, 'check').click();
    expect((await progress(page)).result).toBe('solved');
  });

  test('ungekürzter Bruch bei geforderter Kürzung: needs_form (keine Wertung als gelöst), danach gekürzt: gelöst', async ({ page }) => {
    const p = first((t) => t.answerType === 'fraction' && t.requiredForm === 'fraction_reduced' && t.expected.d > 1 && t.expected.n > 0 && t.expected.d < 100);
    await openTestView(page, taskQuery(p.generator, p.level, p.seed));
    const e = p.task.expected;
    await typeKeypad(page, String(e.n * 2));
    await page.keyboard.press('/');
    await typeKeypad(page, String(e.d * 2));
    await ov(page, 'check').click();
    await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'needs_form');
    await expect(ov(page, 'feedback')).toContainText('Richtig gerechnet');
    const pr = await progress(page);
    expect(pr).toMatchObject({ result: 'open', needsFormAttempts: 1, incorrectAttempts: 0 });
    // Eingabe bleibt erhalten und ist änderbar
    expect(await fieldText(page, 'num')).toBe(String(e.n * 2));
    await ov(page, 'keypad').locator('[data-key="clear"]').click();
    await enter(page, typedCorrect(p.task));
    await ov(page, 'check').click();
    expect((await progress(page)).result).toBe('solved');
  });

  test('Brüche mit vorgegebenem Zielnenner (ungekürzt zulässig)', async ({ page }) => {
    const p = first((t) => t.requiredForm === 'fraction_denominator');
    await openTestView(page, taskQuery(p.generator, p.level, p.seed));
    // Falscher Nenner: needs_form
    const e = p.task.expected;
    await typeKeypad(page, String(e.n));
    await page.keyboard.press('/');
    await typeKeypad(page, String(e.d));
    if (e.d !== p.task.targetDenominator) {
      await ov(page, 'check').click();
      await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'needs_form');
      await ov(page, 'keypad').locator('[data-key="clear"]').click();
    } else {
      await ov(page, 'keypad').locator('[data-key="clear"]').click();
    }
    await enter(page, typedCorrect(p.task));
    await ov(page, 'check').click();
    expect((await progress(page)).result).toBe('solved');
  });
});

test.describe('Aufgabenoverlay: single_choice', () => {
  test('Antwortmöglichkeiten, genau eine Auswahl, keine Zahlentastatur, keine technischen Markierungen', async ({ page }) => {
    const p = first((t) => t.answerType === 'single_choice' && (t.choices ?? []).some((c) => c.formula));
    await openTestView(page, taskQuery(p.generator, p.level, p.seed));
    await expect(ov(page, 'keypad')).toHaveCount(0);
    const buttons = ov(page, 'choices').locator('button');
    await expect(buttons).toHaveCount(p.task.choices!.length);
    await expect(ov(page, 'check')).toBeDisabled();
    await buttons.nth(1).click();
    await expect(buttons.nth(1)).toHaveAttribute('aria-checked', 'true');
    await buttons.nth(2).click();
    await expect(ov(page, 'choices').locator('[aria-checked="true"]')).toHaveCount(1);
    await expect(buttons.nth(2)).toHaveAttribute('aria-checked', 'true');
    // Auswahl nicht allein durch Farbe: Markierung als eigenes Element sowie Rahmen/Hintergrund
    await expect(buttons.nth(2).locator('.gma-ov-choice-mark')).toBeVisible();
    // Keine Rückschlüsse auf die richtige Antwort aus dem DOM: nur ID und Rolle, keine Kennzeichnung der richtigen Antwort
    const attrs = await buttons.evaluateAll((bs) => bs.map((b) => [...b.attributes].map((a) => a.name).filter((n) => n !== 'tabindex').sort().join(',')));
    expect(new Set(attrs).size).toBe(1);
    expect(attrs[0]).toBe('aria-checked,class,data-choice-id,role,type');
    // Formeln werden mit KaTeX gesetzt
    const withFormula = p.task.choices!.filter((c) => c.formula).length;
    await expect(ov(page, 'choices').locator('.katex')).toHaveCount(withFormula);
  });

  test('Bewertung ausschließlich über die Antwort-ID; Auswahl per Tastatur (Pfeile, Enter)', async ({ page }) => {
    const p = first((t) => t.answerType === 'single_choice' && t.expectedChoiceId !== 'A');
    await openTestView(page, taskQuery(p.generator, p.level, p.seed));
    await page.keyboard.press('ArrowDown');
    await expect(ov(page, 'choices').locator('[aria-checked="true"]')).toHaveCount(1);
    const wrongId = p.task.choices!.find((c) => c.id !== p.task.expectedChoiceId)!.id;
    await ov(page, 'choices').locator(`[data-choice-id="${wrongId}"]`).click();
    await page.keyboard.press('Enter');
    await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'incorrect');
    expect(await progress(page)).toMatchObject({ result: 'open', incorrectAttempts: 1 });
    await ov(page, 'choices').locator(`[data-choice-id="${p.task.expectedChoiceId}"]`).click();
    await page.keyboard.press('Enter');
    expect((await progress(page)).result).toBe('solved');
  });

  test('Sachkontext bleibt erhalten: vollständige Textaussage ohne zusätzliche Formelzeile (T141(b))', async ({ page }) => {
    const p = first((t) => t.generatorId === 'M06-PROP-01' && t.params['art'] === 'aussage-beurteilen');
    await openTestView(page, taskQuery(p.generator, p.level, p.seed));
    for (const c of p.task.choices!) {
      const b = ov(page, 'choices').locator(`[data-choice-id="${c.id}"]`);
      await expect(b.locator('.gma-ov-choice-text')).toHaveText(c.text);
      await expect(b.locator('.katex')).toHaveCount(0);
    }
  });
});

test.describe('Aufgabenoverlay: besondere Antwortdarstellungen (strukturierte Metadaten)', () => {
  test('Maßeinheiten stehen außerhalb des Eingabefeldes; Zählaufgaben ohne Einheit zeigen keine', async ({ page }) => {
    await openTestView(page, taskQuery('M06-GEO-01', 1, 'unit'));
    const unit = ov(page, 'unit');
    await expect(unit).toHaveText('cm²');
    expect(await unit.evaluate((u) => !!u.closest('.gma-ov-field'))).toBe(false);
    await expect(ov(page, 'field-text')).not.toContainText('cm');
    const count = first((t) => t.generatorId === 'M05-GEO-02' && t.params['ziel'] === null);
    await openTask(page, count.generator, count.level, count.seed);
    await expect(ov(page, 'unit')).toHaveCount(0);
  });

  test('Geldbeträge und Prozentangaben: Einheit € bzw. % neben dem Feld, Eingabe ohne Zeichen', async ({ page }) => {
    const money = first((t) => t.generatorId === 'M06-PROP-03' && t.params['einheit'] === '€' && t.answerType === 'number');
    const percent = first((t) => t.generatorId === 'M06-PROP-03' && t.params['einheit'] === '%' && t.answerType === 'number');
    await openTestView(page, taskQuery(money.generator, money.level, money.seed));
    await expect(ov(page, 'unit')).toHaveText('€');
    await openTask(page, percent.generator, percent.level, percent.seed);
    await expect(ov(page, 'unit')).toHaveText('%');
    await enter(page, typedCorrect(percent.task));
    await ov(page, 'check').click();
    expect((await progress(page)).result).toBe('solved');
  });

  test('Maßstabsangaben 1 : ? und ? : 1 mit dem Feld an der Stelle des Fragezeichens', async ({ page }) => {
    const a = first((t) => t.params['antwortform'] === '1:?');
    const b = first((t) => t.params['antwortform'] === '?:1');
    await openTestView(page, taskQuery(a.generator, a.level, a.seed));
    await expect(ov(page, 'unit')).toHaveCount(0);
    const answerA = ov(page, 'answer');
    await expect(answerA).toContainText('1 :');
    const [t1, f1] = await Promise.all([answerA.locator('[data-ov="scale"]').boundingBox(), ov(page, 'field-text').boundingBox()]);
    expect(t1!.x).toBeLessThan(f1!.x);
    await openTask(page, b.generator, b.level, b.seed);
    const [t2, f2] = await Promise.all([ov(page, 'scale').boundingBox(), ov(page, 'field-text').boundingBox()]);
    await expect(ov(page, 'scale')).toHaveText(': 1');
    expect(t2!.x).toBeGreaterThan(f2!.x);
  });

  test('Lösungsmenge „L = { Feld }“ mit Grundmenge', async ({ page }) => {
    for (const domain of ['N', 'Z', 'Q'] as const) {
      const p = first((t) => t.params['loesungsmenge'] === 'wert' && t.params['grundmenge'] === domain, 60);
      if (domain === 'N') await openTestView(page, taskQuery(p.generator, p.level, p.seed));
      else await openTask(page, p.generator, p.level, p.seed);
      await expect(ov(page, 'set-open')).toHaveText('L = {');
      await expect(ov(page, 'set-close')).toHaveText('}');
      await expect(ov(page, 'domain').locator('.katex')).toHaveCount(1);
      expect(await ov(page, 'domain').innerHTML()).toContain(`G = \\mathbb{${domain}}`);
    }
  });
});

test.describe('Aufgabenoverlay: unvollständige und ungültige Eingaben', () => {
  test('ungültige Eingaben (invalid_input) werden nicht als Fehlversuch gezählt und erlauben weitere Eingabe', async ({ page }) => {
    await openTestView(page, taskQuery('M05-INT-01', 1, 'invalid'));
    await typeKeypad(page, '-');
    await ov(page, 'check').click();
    await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'invalid_input');
    expect(await progress(page)).toMatchObject({ result: 'open', incorrectAttempts: 0, needsFormAttempts: 0 });
    await typeKeypad(page, '5');
    expect(await fieldText(page, 'text')).toBe('−5');
  });

  test('Bruch mit fehlendem Nenner bzw. Nenner null ist ungültig, kein Fehlversuch', async ({ page }) => {
    const p = first((t) => t.answerType === 'fraction');
    await openTestView(page, taskQuery(p.generator, p.level, p.seed));
    await typeKeypad(page, '3/');
    await ov(page, 'check').click();
    await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'invalid_input');
    await expect(ov(page, 'feedback')).toContainText('Nenner fehlt');
    await typeKeypad(page, '0');
    await ov(page, 'check').click();
    await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'invalid_input');
    expect(await progress(page)).toMatchObject({ incorrectAttempts: 0, needsFormAttempts: 0 });
  });

  test('wiederholtes Prüfen derselben Antwort und gehaltene Enter-Taste zählen genau einmal', async ({ page }) => {
    const p = first((t) => t.answerType === 'number' && t.expected.n !== 7);
    await openTestView(page, taskQuery(p.generator, p.level, p.seed));
    await typeKeypad(page, '7');
    await ov(page, 'check').dblclick();
    await ov(page, 'check').click();
    expect((await progress(page)).incorrectAttempts).toBe(1);
    await page.evaluate(() => {
      for (let i = 0; i < 8; i++) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', repeat: i > 0, bubbles: true, cancelable: true }));
    });
    expect((await progress(page)).incorrectAttempts).toBe(1);
    // geänderte Antwort zählt wieder
    await typeKeypad(page, '1');
    await ov(page, 'check').click();
    expect((await progress(page)).incorrectAttempts).toBe(2);
  });

  test('richtig: Eingabe und Prüfen sind gesperrt (keine Mehrfachverarbeitung)', async ({ page }) => {
    const p = first((t) => t.answerType === 'number');
    await openTestView(page, taskQuery(p.generator, p.level, p.seed));
    await enter(page, typedCorrect(p.task));
    await ov(page, 'check').click();
    expect((await progress(page)).result).toBe('solved');
    await expect(ov(page, 'check')).toBeDisabled();
    // Nach der Lösung ist das Feld gesperrt; der Fokus liegt auf „Weiter“ (Enter dort löst bewusst „Weiter“ aus).
    const before = await fieldText(page, 'text');
    await page.keyboard.type('99');
    expect(await fieldText(page, 'text')).toBe(before);
    expect(await progress(page)).toMatchObject({ result: 'solved', incorrectAttempts: 0 });
  });
});
