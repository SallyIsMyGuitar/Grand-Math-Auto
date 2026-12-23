// Gemeinsame Testhilfe: Antworten aller Antwortformen über sichtbare Bedienelemente eingeben (GK-1).
import type { Locator, Page } from '@playwright/test';
import { gitterLage } from '../../../src/geometry/svgZusatz';
import type { MathTask } from '../../../src/math/types';
import { EIGENE_EINGABE, typedRaw } from '../../unit/overlayTyping';
import { ov } from './helpers';

/** Klick auf ein Bedienelement; im laufenden Spiel ohne Koordinatenklick, weil der auf CI-Rechnern sehr langsam ist. */
export type Klick = (ziel: Locator) => Promise<void>;
const zeigerklick: Klick = (ziel) => ziel.click();
const domKlick: Klick = (ziel) => ziel.evaluate((el) => (el as HTMLElement).click());

export const taste = (page: Page, key: string, klick = zeigerklick) => klick(page.locator(`[data-ov="keypad"] [data-key="${key}"]`));
export const zahl = async (page: Page, wert: string, klick = zeigerklick): Promise<void> => {
  for (const ch of wert) await taste(page, ch, klick);
};

/** Klickt einen Gitterpunkt an, leicht daneben: Der Tipp rastet ein. */
async function tippePunkt(page: Page, task: MathTask, x: number, y: number): Promise<void> {
  const fig = task.figure;
  if (fig?.kind !== 'geo-skizze' || fig.koordinaten === null) throw new Error('kein Koordinatensystem');
  const lage = gitterLage(fig.koordinaten);
  const svg = page.locator('[data-ov="grid"] svg');
  await svg.scrollIntoViewIfNeeded();
  const box = (await svg.boundingBox())!;
  const vb = await svg.evaluate((s) => { const b = (s as unknown as SVGSVGElement).viewBox.baseVal; return [b.x, b.y, b.width, b.height] as const; });
  const versatz = lage.u * 0.25;
  await page.mouse.click(box.x + ((lage.x(x) + versatz - vb[0]) / vb[2]) * box.width, box.y + ((lage.y(y) - versatz - vb[1]) / vb[3]) * box.height);
}

/** Gibt die Antwort `raw` (Validatorformat) nur über sichtbare Bedienelemente ein. */
export async function eingeben(page: Page, task: MathTask, raw: string, klick = zeigerklick): Promise<void> {
  switch (task.answerType) {
    case 'mixed': {
      const [g, n, d] = raw.replace('-', '').split('|');
      if (raw.startsWith('-')) await taste(page, '-', klick);
      for (const [i, w] of [g!, n!, d!].entries()) {
        await klick(ov(page, ['field-whole', 'field-num', 'field-den'][i]!));
        await zahl(page, w, klick);
      }
      return;
    }
    case 'solution_set':
      return raw === '{}' ? taste(page, 'empty_set', klick) : zahl(page, raw, klick);
    case 'fields':
      for (const [i, w] of raw.split(';').entries()) {
        await klick(ov(page, `cell-${i}`));
        await zahl(page, w, klick);
      }
      return;
    case 'order':
      for (const id of raw.split(',')) await klick(page.locator(`[data-step-id="${id}"]`));
      return;
    case 'gaps':
      for (const [i, id] of raw.split(',').entries()) {
        await klick(ov(page, `gap-${i}`));
        await klick(page.locator(`[data-card-id="${id}"]`));
      }
      return;
    case 'grid':
      for (const p of raw.split(';')) await tippePunkt(page, task, ...(p.split('|').map(Number) as [number, number]));
      return;
    case 'single_choice':
      return klick(page.locator(`[data-choice-id="${raw}"]`));
    case 'number':
    case 'fraction':
    case 'pair': {
      // „/“ ist die Bruchtaste (BR-E1), „|“ trennt die Koordinaten.
      const [a, b] = raw.split('|');
      for (const ch of a!) await taste(page, ch === '/' ? 'fraction' : ch, klick);
      if (b === undefined) return;
      await klick(ov(page, 'field-den'));
      return zahl(page, b, klick);
    }
    case 'interval': {
      const m = /^([[\]])(.+);(.+)([[\]])$/.exec(raw);
      if (!m) throw new Error(`kein Intervall: ${raw}`);
      const grenze = (w: string) => (w.endsWith('∞') ? taste(page, 'infinity', klick) : zahl(page, w, klick));
      await taste(page, m[1]!, klick);
      await grenze(m[2]!);
      await klick(ov(page, 'field-den'));
      await grenze(m[3]!);
      return taste(page, m[4]!, klick);
    }
    default:
      throw new Error(task.answerType);
  }
}

/** Gibt im laufenden Spiel die richtige Antwort ein: Zahlen, Brüche, Paare und Intervalle über die Tastatur, alles andere über Bedienelemente. */
export async function antworten(page: Page, task: MathTask): Promise<void> {
  if (task.answerType === 'single_choice') return domKlick(page.locator(`[data-choice-id="${task.expectedChoiceId}"]`));
  // Zahlenpaar und Intervall (W2-4) lassen sich wie Zahlen und Brüche tippen.
  if (EIGENE_EINGABE.has(task.answerType) && !['pair', 'interval'].includes(task.answerType)) return eingeben(page, task, typedRaw(task), domKlick);
  // Unendlich hat auf der Tastatur die Taste U; das Vorzeichen setzt der Rand selbst.
  return page.keyboard.type(typedRaw(task).replace(/-?∞/g, 'u'));
}
