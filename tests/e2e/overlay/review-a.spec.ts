// P2.3.2.1 Paket A: Reviewkorrekturen K01–K03, K08 und typografische Hinweise (sichtbare mathematische Darstellung).
import { expect, test, type Page } from '@playwright/test';
import { choiceMode } from '../../../src/ui/taskOverlay/answer';
import { openTestView, ov, taskQuery, typeKeypad } from './helpers';
import { pickAll, pickDistinct } from './seeds';

/** Sichtbarer Text der gesetzten Formel (KaTeX-HTML-Teil, ohne MathML/TeX-Annotation), ohne Leerraum. */
const visible = (s: string): string => s.replace(/[\s\u200b]+/g, '');
const katexVisible = async (loc: ReturnType<Page['locator']>): Promise<string[]> =>
  loc.locator('.katex-html').evaluateAll((n) => n.map((e) => (e.textContent ?? '').replace(/[\s\u200b]+/g, '')));

async function choiceInfo(page: Page) {
  return page.locator('[data-ov="choices"] .gma-ov-choice').evaluateAll((buttons) =>
    buttons.map((b) => ({
      id: (b as HTMLElement).dataset['choiceId'] ?? '',
      text: [...b.querySelectorAll('.gma-ov-choice-text')].map((e) => e.textContent ?? ''),
      formulaVisible: [...b.querySelectorAll('.gma-ov-choice-formula .katex-html')].map((e) => (e.textContent ?? '').replace(/[\s\u200b]+/g, '')),
      formulaError: b.querySelectorAll('[data-formula-error]').length,
    })),
  );
}

test.describe('K01: Auswahlantworten nach Datenvertrag', () => {
  test('M06-ALG-02 Stufe 1 review-2: vollständige Aussage genau einmal, keine zweite Formelzeile', async ({ page }) => {
    await openTestView(page, taskQuery('M06-ALG-02', 1, 'review-2'));
    const info = await choiceInfo(page);
    expect(info).toHaveLength(4);
    for (const o of info) {
      expect(o.formulaVisible, o.id).toEqual([]);
      expect(o.text, o.id).toHaveLength(1);
      expect(o.text[0], o.id).toMatch(/ gilt für alle Zahlen x\.$/);
    }
    expect(info.map((o) => o.text[0])).toContain('2 · x = x · 2 gilt für alle Zahlen x.');
  });

  test('M06-ALG-02 Stufe 3 review-8: vollständiger Vergleich in einer Darstellung', async ({ page }) => {
    await openTestView(page, taskQuery('M06-ALG-02', 3, 'review-8'));
    const info = await choiceInfo(page);
    for (const o of info) {
      expect(o.formulaVisible, o.id).toEqual([]);
      expect(o.text, o.id).toHaveLength(1);
      expect(o.text[0], o.id).toMatch(/^Für x = \d+ sind die Termwerte (verschieden|gleich): T₁\(\d+\) = \d+ und T₂\(\d+\) = \d+\.$/);
    }
  });

  test('M06-PROP-01 Stufe 3 review-0: alle vier Optionen einheitlich als vollständige Textaussage', async ({ page }) => {
    await openTestView(page, taskQuery('M06-PROP-01', 3, 'review-0'));
    const info = await choiceInfo(page);
    expect(info).toHaveLength(4);
    for (const o of info) {
      expect(o.formulaVisible, `${o.id}: keine formatbedingte Zusatzzeile`).toEqual([]);
      expect(o.text, o.id).toHaveLength(1);
    }
    const texts = info.map((o) => o.text[0]);
    expect(texts.filter((t) => /^Zu \d+ Heften gehören \d+(?:,\d{2})? €\.$/.test(t ?? ''))).toHaveLength(2);
  });

  test('M06-PROP-01 regel-zuordnen (Stufe 1 review-1): Sachkontext und Vorschrift je einmal, alle Optionen gleich aufgebaut', async ({ page }) => {
    await openTestView(page, taskQuery('M06-PROP-01', 1, 'review-1'));
    const info = await choiceInfo(page);
    for (const o of info) {
      expect(o.text, o.id).toHaveLength(1);
      expect(o.formulaVisible, o.id).toHaveLength(1);
      expect(o.formulaError).toBe(0);
      expect(o.text[0]).not.toContain('y =');
    }
    expect(info.map((o) => o.formulaVisible[0])).toContain('y=2,5⋅x');
  });

  test('reine mathematische Optionen: nur die Formel (M06-ALG-01 term-zuordnung)', async ({ page }) => {
    await openTestView(page, taskQuery('M06-ALG-01', 1, 'review-7'));
    const info = await choiceInfo(page);
    expect(info.map((o) => o.formulaVisible[0])).toEqual(['4x−7', '7x+4', '4x+28', '4x+7']);
    for (const o of info) expect(o.text, o.id).toEqual([]);
  });

  test('vollständige Textoptionen ohne Formel (M05-GRO-01)', async ({ page }) => {
    await openTestView(page, taskQuery('M05-GRO-01', 1, 'review-7'));
    const info = await choiceInfo(page);
    for (const o of info) {
      expect(o.formulaVisible, o.id).toEqual([]);
      expect(o.text, o.id).toHaveLength(1);
    }
  });

  test('jede vorhandene Single-Choice-Variante: Darstellung entspricht dem Vertrag, keine Formelfehler', async ({ page }) => {
    const all = pickAll((t) => t.answerType === 'single_choice', 30, 'k01');
    const picks = pickDistinct(all, (p) => `${p.generator}/${p.task.variant}`, 1);
    expect(picks.length).toBeGreaterThanOrEqual(30);
    await openTestView(page, taskQuery(picks[0]!.generator, picks[0]!.level, picks[0]!.seed));
    for (const p of picks) {
      await page.evaluate(([g, l, s]) => (window as unknown as { __gmaOverlay: { openTask(g: string, l: number, s: string): void } }).__gmaOverlay.openTask(g as string, l as number, s as string), [p.generator, p.level, p.seed]);
      const mode = choiceMode(p.task.generatorId, p.task.variant);
      const info = await choiceInfo(page);
      expect(info, p.task.variant).toHaveLength(p.task.choices?.length ?? -1);
      for (const o of info) {
        expect(o.formulaError, `${p.generator}/${p.task.variant}`).toBe(0);
        const hasFormula = p.task.choices?.find((c) => c.id === o.id)?.formula;
        if (mode === 'formula' && hasFormula) expect(o.text, `${p.generator}/${p.task.variant}`).toEqual([]);
        if (mode === 'text') expect(o.formulaVisible, `${p.generator}/${p.task.variant}`).toEqual([]);
        if (mode !== 'formula') expect(o.text.length, `${p.generator}/${p.task.variant}`).toBe(1);
        if (mode === 'formula' && hasFormula) expect(o.formulaVisible.length).toBe(1);
      }
    }
  });
});

async function helpAll(page: Page): Promise<void> {
  for (let i = 0; i < 3; i++) await ov(page, 'help-button').click();
  await expect(ov(page, 'solution')).toBeVisible();
}

test.describe('K02: mathematische Ausdrücke in Musterlösungen', () => {
  test('M06-ALG-03 Stufe 2 review-0: Grundmengenprüfung mit gesetztem Bruch', async ({ page }) => {
    await openTestView(page, taskQuery('M06-ALG-03', 2, 'review-0'));
    await helpAll(page);
    const sol = ov(page, 'solution');
    const text = await sol.locator('li > p').allTextContents();
    const step = text.findIndex((t) => t.startsWith('Der Wert gehört zur Grundmenge'));
    expect(step, 'Schritt der Grundmengenprüfung').toBeGreaterThanOrEqual(0);
    expect(text[step]).toBe('Der Wert gehört zur Grundmenge (G = ℚ (rationale Zahlen)):'.replace(' (rationale Zahlen)', ''));
    for (const t of text) expect(t, 'kein Schrägstrichbruch im Klartext').not.toMatch(/\d\s\/\s\d/);
    const item = sol.locator('li').nth(step);
    // gesetzter Bruch (Zähler über Nenner mit Bruchstrich) und Elementzeichen
    await expect(item.locator('.katex-html .mfrac')).toHaveCount(1);
    expect(visible(await item.locator('.katex-html').first().evaluate((e) => e.textContent ?? ''))).toBe('31∈G');
  });

  test('M06-PROP-01 Stufe 1 review-1: Zuordnungsvorschriften als gesetzte Formeln, Erläuterung als Klartext', async ({ page }) => {
    await openTestView(page, taskQuery('M06-PROP-01', 1, 'review-1'));
    await helpAll(page);
    const sol = ov(page, 'solution');
    const paragraphs = await sol.locator('li > p').allTextContents();
    for (const t of paragraphs) expect(t, 'kein TeX-Rohtext').not.toMatch(/\\|\{,\}|\{|\}/);
    const rules = await katexVisible(sol);
    expect(rules).toEqual(expect.arrayContaining(['y=2,5⋅x', 'y=30:x', 'y=2⋅x+5', 'y=120−4⋅x']));
    expect(paragraphs.some((t) => t.startsWith('Hier ist y stets das 2,5-Fache von x'))).toBe(true);
    expect(paragraphs.some((t) => t.startsWith('Für x = 0 ergibt sich y = 5'))).toBe(true);
  });

  test('M06-ALG-02 Stufe 1 review-9: mathematisches Minuszeichen im Klartext', async ({ page }) => {
    await openTestView(page, taskQuery('M06-ALG-02', 1, 'review-9'));
    await helpAll(page);
    const texts = await ov(page, 'solution').locator('li > p').allTextContents();
    const step = texts.find((t) => t.includes('nicht äquivalent'));
    expect(step).toBeDefined();
    expect(step).toContain('−');
    expect(step).not.toMatch(/\d\s-\s\d|x - \d/);
  });
});

test.describe('K03: Einheit bei Sachgleichungen', () => {
  test('M06-ALG-03 Stufe 3 review-0: Lösungsmenge ohne Einheit, Grundmenge eigenständig, Maßzahl in kg beschriftet', async ({ page }) => {
    await openTestView(page, taskQuery('M06-ALG-03', 3, 'review-0'));
    await typeKeypad(page, '3');
    const answer = ov(page, 'answer');
    await expect(ov(page, 'unit')).toHaveText('Maßzahl in kg');
    const set = answer.locator('.gma-ov-set');
    await expect(set).toHaveText('L = {3}');
    expect(await set.evaluate((n) => (n.textContent ?? '').includes('kg'))).toBe(false);
    const domain = ov(page, 'domain');
    expect((await katexVisible(domain))[0]).toBe('G=Q');
    await expect(domain.locator('.katex-html .mathbb')).toHaveCount(1);
    expect(await domain.evaluate((n) => (n.textContent ?? '').includes('kg'))).toBe(false);
    // Beschriftung über der Eingabe, Grundmenge getrennt rechts davon
    const [cap, s, d] = await Promise.all([ov(page, 'unit').boundingBox(), set.boundingBox(), domain.boundingBox()]);
    expect(cap!.y + cap!.height).toBeLessThanOrEqual(s!.y + 1);
    expect(d!.x).toBeGreaterThan(s!.x + s!.width);
    // Validator erhält weiterhin nur die Maßzahl
    await ov(page, 'check').click();
    expect((await page.evaluate(() => (window as unknown as { __gmaOverlay: { state(): { mission: { tasks: { progress: { result: string } }[] } } } }).__gmaOverlay.state().mission.tasks[0]!.progress.result))).toBe('solved');
  });

  test('Gleichungen ohne Einheit: keine Beschriftung; Lösungsmenge und Grundmenge unverändert', async ({ page }) => {
    const p = pickAll((t) => t.generatorId === 'M06-ALG-03' && t.params['loesungsmenge'] === 'wert' && !(typeof t.params['einheit'] === 'string' || typeof t.params['ziel'] === 'string'), 30, 'k03')[0];
    expect(p).toBeDefined();
    await openTestView(page, taskQuery(p!.generator, p!.level, p!.seed));
    await expect(ov(page, 'unit')).toHaveCount(0);
    await expect(ov(page, 'answer').locator('.gma-ov-set')).toContainText('L = {');
    await expect(ov(page, 'domain')).toHaveCount(1);
  });

  test('Einheitenanzeige anderer Aufgabenformate bleibt neben dem Feld', async ({ page }) => {
    await openTestView(page, taskQuery('M05-GEO-02', 1, 'review-1'));
    const unit = ov(page, 'unit');
    await expect(unit).toHaveCount(1);
    const [u, f] = await Promise.all([unit.boundingBox(), ov(page, 'field-text').boundingBox()]);
    expect(u!.x).toBeGreaterThan(f!.x);
  });
});

test.describe('K08: Prozentzeichen im TeX-Datenvertrag', () => {
  test('M06-PROP-03 Stufe 1 ov-1: Prozentzeichen und vollständige rechte Zuordnungsseite sichtbar', async ({ page }) => {
    await openTestView(page, taskQuery('M06-PROP-03', 1, 'ov-1'));
    await helpAll(page);
    const sol = ov(page, 'solution');
    const formulas = await katexVisible(sol);
    // jede Zuordnung „… % ≙ …“ ist vollständig: Zahl, Prozentzeichen und rechte Seite mit Betrag und Einheit
    // Seed ov-1 liefert seit Q13 (MB-4: Grundwert zuerst gewählt) andere Zahlen; vorher 40,00 € und 20 %
    expect(formulas).toEqual(['100%=160€', '1%=1,60€', '10%=16€']);
    expect(await sol.locator('[data-formula-error]').count()).toBe(0);
  });

  test('alle Prozentformeln der Familie M06-PROP-03 rendern vollständig (sichtbares %, rechte Seite)', async ({ page }) => {
    const picks = pickAll((t) => t.generatorId === 'M06-PROP-03' && t.solution.some((s) => (s.formula ?? '').includes('\\%')), 6, 'k08');
    expect(picks.length).toBeGreaterThan(5);
    await openTestView(page, taskQuery(picks[0]!.generator, picks[0]!.level, picks[0]!.seed));
    for (const p of picks.slice(0, 12)) {
      await page.evaluate(([g, l, s]) => (window as unknown as { __gmaOverlay: { openTask(g: string, l: number, s: string): void } }).__gmaOverlay.openTask(g as string, l as number, s as string), [p.generator, p.level, p.seed]);
      await helpAll(page);
      const formulas = await katexVisible(ov(page, 'solution'));
      // K10: genau so viele sichtbare Prozentformeln wie Lösungsschritte mit \%-Formel (auch bei fehlendem %), jede mit beiden
      // Seiten der Zuordnung (Prozentwert mit Zeichen % und Maßzahl), ohne Rohtext.
      const expectedCount = p.task.solution.filter((st) => (st.formula ?? '').includes('\\%')).length;
      const pct = formulas.filter((x) => x.includes('%'));
      expect(pct.length, `${p.level} ${p.seed}: Anzahl der Prozentformeln`).toBe(expectedCount);
      for (const f of pct) expect(f, `${p.level} ${p.seed}`).toMatch(/^(\d+(?:,\d+)?%=\d\S*|\d\S*=\d+(?:,\d+)?%)$/);
      expect(await ov(page, 'solution').locator('[data-formula-error]').count()).toBe(0);
    }
  });
});

test.describe('Typografie', () => {
  test('M05-GRO-04: Maßstab steht nicht doppelt (Aufgabensatz und Formel), Antwortformat bleibt', async ({ page }) => {
    for (const [level, seed] of [[2, 'review-1'], [3, 'review-0']] as const) {
      await openTestView(page, taskQuery('M05-GRO-04', level, seed));
      await expect(ov(page, 'formula')).toHaveCount(0);
      const scale = ov(page, 'scale');
      await expect(scale).toHaveCount(1);
      expect(await scale.textContent()).toMatch(/^(1 :|: 1)$/);
      await expect(ov(page, 'prompt')).toContainText(/Gib den Maßstab/);
    }
  });

  test('M05-GRO-04: Maßstabsaufgaben mit Aufgabenformel behalten sie', async ({ page }) => {
    const p = pickAll((t) => t.generatorId === 'M05-GRO-04' && t.params['antwortform'] === undefined && t.promptFormula !== null, 8, 'typo')[0];
    expect(p).toBeDefined();
    await openTestView(page, taskQuery(p!.generator, p!.level, p!.seed));
    await expect(ov(page, 'formula')).toHaveCount(1);
  });
});
