// Issue #26: Der Bestätigungsdialog „Mission wirklich abbrechen?“ lag auf dem iPad hinter dem Antwortbereich (sticky, z-index 1).
// Prüfung der Stapelreihenfolge am gerenderten Ergebnis (document.elementFromPoint) in den Zuständen aus dem Issue:
// Eingabefeld fokussiert, Rückmeldung sichtbar, Hinweis geöffnet. Läuft in Chromium (Desktop, iPad-Emulation) und WebKit.
import { expect, test, type Page } from '@playwright/test';
import { openTestView, ov, taskQuery, typeKeypad } from './helpers';
import { pickAll } from './seeds';

const fraction = pickAll((t) => t.answerType === 'fraction' && t.requiredForm === 'fraction_reduced' && t.expected.d > 1, 40)[0];
if (!fraction) throw new Error('Keine Bruchaufgabe „vollständig kürzen“ gefunden');

interface Probe {
  /** Hintergrundelemente (data-ov), deren Mittelpunkt vom Dialog überdeckt sein muss. */
  covered: { name: string; topmost: string }[];
  /** Beide Dialogschaltflächen: oberstes Element an Mitte und vier inneren Ecken gehört zur Schaltfläche. */
  buttons: { name: string; hits: boolean[]; inViewport: boolean }[];
  /** Alle Elemente im Dialog sind im sichtbaren Bereich. */
  boxInViewport: boolean;
}

/** Misst im Browser: Was liegt an den Prüfpunkten tatsächlich oben? (Ergebnis der Stapelreihenfolge, unabhängig vom CSS-Wortlaut.) */
async function probe(page: Page): Promise<Probe> {
  return page.evaluate(() => {
    const root = document.querySelector('[data-ov="root"]')!;
    const confirm = root.querySelector('[data-ov="confirm"]')!;
    // `inert` nimmt den Hintergrund aus dem Hit-Test, ändert aber nichts an der Malreihenfolge (die im Issue sichtbare Verdeckung):
    // für die Messung der Stapelreihenfolge kurz entfernen und danach wiederherstellen.
    const panel = root.querySelector('[data-ov="panel"]')!;
    const wasInert = panel.hasAttribute('inert');
    panel.removeAttribute('inert');
    const top = (x: number, y: number): Element | null => document.elementFromPoint(x, y);
    const names = ['dock', 'field-num', 'field-den', 'answer', 'feedback', 'check', 'help', 'help-button', 'keypad', 'abort', 'left', 'right'];
    const covered: { name: string; topmost: string }[] = [];
    for (const name of names) {
      const el = root.querySelector(`[data-ov="${name}"]`);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const x = Math.min(Math.max(r.left + r.width / 2, 1), innerWidth - 1);
      const y = Math.min(Math.max(r.top + r.height / 2, 1), innerHeight - 1);
      const t = top(x, y);
      covered.push({ name, topmost: t && confirm.contains(t) ? 'confirm' : (t?.getAttribute('data-ov') ?? t?.className?.toString() ?? '?') });
    }
    const buttons = ['confirm-stay', 'confirm-abort'].map((name) => {
      const b = root.querySelector(`[data-ov="${name}"]`)!;
      const r = b.getBoundingClientRect();
      const pts: [number, number][] = [
        [r.left + r.width / 2, r.top + r.height / 2],
        [r.left + 4, r.top + 4], [r.right - 4, r.top + 4], [r.left + 4, r.bottom - 4], [r.right - 4, r.bottom - 4],
      ];
      return {
        name,
        hits: pts.map(([x, y]) => {
          const t = top(x, y);
          return !!t && b.contains(t);
        }),
        inViewport: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
      };
    });
    const box = root.querySelector('.gma-ov-confirm-box')!.getBoundingClientRect();
    if (wasInert) panel.setAttribute('inert', '');
    return { covered, buttons, boxInViewport: box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight };
  });
}

function expectDialogOnTop(p: Probe, label: string): void {
  expect(p.covered.length, `${label}: es gibt Hintergrundelemente zu prüfen`).toBeGreaterThan(3);
  for (const c of p.covered) expect(c.topmost, `${label}: ${c.name} liegt über dem Dialog`).toBe('confirm');
  for (const b of p.buttons) {
    expect(b.hits, `${label}: ${b.name} vollständig oben`).toEqual([true, true, true, true, true]);
    expect(b.inViewport, `${label}: ${b.name} im sichtbaren Bereich`).toBe(true);
  }
  expect(p.boxInViewport, `${label}: Dialogfläche im sichtbaren Bereich`).toBe(true);
}

/** Zustände aus dem Issue: Eingabefeld fokussiert, Rückmeldung sichtbar, Hinweis geöffnet. */
const STATES: { name: string; prepare: (page: Page) => Promise<void> }[] = [
  { name: 'Eingabefeld fokussiert', prepare: async (page) => void (await ov(page, 'field-num').click()) },
  {
    name: 'Rückmeldung sichtbar',
    prepare: async (page) => {
      await typeKeypad(page, '1');
      await ov(page, 'keypad').locator('[data-key="fraction"]').click();
      await typeKeypad(page, '1');
      await ov(page, 'check').click();
      await expect(ov(page, 'feedback')).not.toBeEmpty();
    },
  },
  {
    name: 'Hinweis geöffnet',
    prepare: async (page) => {
      await ov(page, 'help-button').click();
      await expect(ov(page, 'help')).not.toBeEmpty();
    },
  },
  {
    name: 'Rückmeldung und Hinweis zugleich',
    prepare: async (page) => {
      await typeKeypad(page, '1');
      await ov(page, 'keypad').locator('[data-key="fraction"]').click();
      await typeKeypad(page, '1');
      await ov(page, 'check').click();
      await ov(page, 'help-button').click();
      await expect(ov(page, 'help')).not.toBeEmpty();
    },
  },
];

const SIZES = [
  { width: 1024, height: 768 },
  { width: 1024, height: 640 },
  { width: 820, height: 560 },
];

test.describe('Issue #26: Abbruchdialog liegt über allen Aufgabeninhalten', () => {
  for (const size of SIZES) {
    for (const state of STATES) {
      test(`${state.name} (${size.width}×${size.height}): Dialog ganz oben, beide Schaltflächen vollständig bedienbar`, async ({ page }) => {
        await page.setViewportSize(size);
        await openTestView(page, taskQuery(fraction.generator, fraction.level, fraction.seed));
        await state.prepare(page);
        await ov(page, 'abort').click();
        await expect(ov(page, 'confirm')).toBeVisible();
        expectDialogOnTop(await probe(page), state.name);
      });
    }
  }

  test('Hintergrundinteraktion gesperrt: Klick auf Feld, Taste und Hinweis ändern bei offenem Dialog nichts; Fokus bleibt im Dialog', async ({ page }) => {
    await openTestView(page, taskQuery(fraction.generator, fraction.level, fraction.seed));
    await typeKeypad(page, '1');
    await ov(page, 'abort').click();
    await expect(ov(page, 'confirm-stay')).toBeFocused();
    const before = await page.evaluate(() => document.querySelector('[data-ov="root"]')!.innerHTML);
    // Klick auf die Mitte der Hintergrundelemente trifft den Dialog, nicht das Element dahinter.
    for (const name of ['field-num', 'help-button', 'check']) {
      const r = (await ov(page, name).boundingBox())!;
      await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
    }
    await page.keyboard.type('7');
    await expect(ov(page, 'confirm')).toBeVisible();
    expect(await page.evaluate(() => document.querySelector('[data-ov="root"]')!.innerHTML)).toBe(before);
    // Tab bleibt im Dialog
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement?.closest('[data-ov="confirm"]'))).toBe(true);
    }
  });

  test('beide Schaltflächen sind bedienbar: „Weiter bearbeiten“ schließt, „Mission abbrechen“ beendet', async ({ page }) => {
    await openTestView(page, taskQuery(fraction.generator, fraction.level, fraction.seed));
    await typeKeypad(page, '1');
    await ov(page, 'abort').click();
    await ov(page, 'confirm-stay').click(); // echter Klick am Hit-Test: scheitert, wenn etwas davor liegt
    await expect(ov(page, 'confirm')).toBeHidden();
    await ov(page, 'abort').click();
    await ov(page, 'confirm-abort').click();
    await expect(ov(page, 'root')).toHaveCount(0);
  });

  test('Negativkontrolle: mit dem früheren CSS (z-index auto, kein eigener Stapelkontext) erkennt die Prüfung den verdeckten Dialog', async ({ page }) => {
    await openTestView(page, taskQuery(fraction.generator, fraction.level, fraction.seed));
    await page.addStyleTag({ content: '.gma-ov-confirm { z-index: auto !important; } .gma-ov-panel { isolation: auto !important; z-index: auto !important; }' });
    await typeKeypad(page, '1');
    await ov(page, 'keypad').locator('[data-key="fraction"]').click();
    await typeKeypad(page, '1');
    await ov(page, 'check').click();
    await ov(page, 'abort').click();
    await expect(ov(page, 'confirm')).toBeVisible();
    const p = await probe(page);
    const hidden = p.covered.filter((c) => c.topmost !== 'confirm');
    expect(hidden.length, 'ohne die Korrektur liegt mindestens ein Aufgabenelement über dem Dialog').toBeGreaterThan(0);
  });
});
