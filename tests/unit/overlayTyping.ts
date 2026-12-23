// Testhilfe: die Antwort, die ein Schüler für eine Aufgabe tippen würde (ohne Bewertungslogik).
import { formatDecimalFromRational } from '../../src/math/formatting';
import { expandTo, isInteger } from '../../src/math/rational';
import type { MathTask, Rational } from '../../src/math/types';

export type Typed =
  | { readonly kind: 'number'; readonly text: string }
  | { readonly kind: 'fraction'; readonly num: string; readonly den: string }
  | { readonly kind: 'choice'; readonly id: string };

export function typedCorrect(task: MathTask): Typed {
  if (task.answerType === 'single_choice') return { kind: 'choice', id: task.expectedChoiceId as string };
  const e = task.expected;
  if (!['number', 'fraction'].includes(task.answerType)) throw new Error(`${task.answerType}: typedRaw verwenden`);
  if (task.answerType === 'number') {
    const s = formatDecimalFromRational(e);
    if (s === null) throw new Error('nicht als Dezimalzahl darstellbar');
    return { kind: 'number', text: s.replaceAll('−', '-') };
  }
  if (task.requiredForm === 'fraction_denominator') {
    const f = expandTo(e, task.targetDenominator as number);
    return { kind: 'fraction', num: String(f.n), den: String(f.d) };
  }
  return { kind: 'fraction', num: String(e.n), den: isInteger(e) ? '1' : String(e.d) };
}

/** Als Zeichenfolge im Validatorformat (nur für die Unit-Tests). */
export function typedString(t: Typed): string {
  return t.kind === 'number' ? t.text : t.kind === 'fraction' ? `${t.num}/${t.den}` : t.id;
}

/** Richtige Antwort im Validatorformat für alle Antworttypen einschließlich Zahlenpaar und Intervall (W2-4). */
export function typedRaw(task: MathTask): string {
  const dez = (r: Rational): string => {
    const s = formatDecimalFromRational(r);
    if (s === null) throw new Error('nicht als Dezimalzahl darstellbar');
    return s.replaceAll('−', '-');
  };
  if (task.answerType === 'pair') return `${dez(task.expectedPair!.x)}|${dez(task.expectedPair!.y)}`;
  if (task.answerType === 'interval') {
    const i = task.expectedInterval!;
    return `${i.linksDabei ? '[' : ']'}${i.links ? dez(i.links) : '-∞'};${i.rechts ? dez(i.rechts) : '∞'}${i.rechtsDabei ? ']' : '['}`;
  }
  if (task.answerType === 'mixed') {
    const { n, d } = task.expected;
    const b = Math.abs(n);
    return `${n < 0 ? '-' : ''}${Math.floor(b / d)}|${b % d}|${d}`;
  }
  const e = task.eingabe;
  if (e?.art === 'loesungsmenge') return e.wert === null ? '{}' : dez(e.wert);
  if (e?.art === 'gitter') return e.punkte.map((p) => `${p.x}|${p.y}`).join(';');
  if (e?.art === 'felder') return e.werte.map(dez).join(';');
  if (e?.art === 'reihenfolge' || e?.art === 'luecken') return e.zulaessig[0]!;
  return typedString(typedCorrect(task));
}

/** Antwortformen, deren Tastaturlogik in eigenen Tests geprüft wird (W2-4, GK-1). */
export const EIGENE_EINGABE: ReadonlySet<string> = new Set(['pair', 'interval', 'mixed', 'solution_set', 'grid', 'fields', 'order', 'gaps']);
