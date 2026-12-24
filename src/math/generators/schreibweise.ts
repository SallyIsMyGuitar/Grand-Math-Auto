// Gemeinsame Schreibweisen aller Aufgabenfamilien (FA-1): wird in `buildTask` vor der Fingerprint-Bildung angewendet.
// - Eine alleinstehende negative Zahl hinter „=“, in einer Lösungsmenge oder vor „∈“ steht ohne Klammer: „42 + (−52) = −10“.
//   In einer Rechnung bleibt die Klammer: „(−8) + 13“, „3 · (−4)“.
// - Im Klartext steht das typografische Minus (−) statt des Bindestrichs.
// - Geldbeträge mit Komma haben zwei Nachkommastellen: „2,40 €“.

import type { AnswerChoice, Hint, SolutionStep, TaskFigure } from '../types';
import { MINUS } from '../formatting';

/** Geldbetrag mit genau einer Nachkommastelle, in Formeln und im Klartext. */
const GELD_KATEX = /(\{,\}\d)(?=(?:\\ |\\,)?\s*\\text\{\s*€)/g;
const GELD_TEXT = /(,\d)(?=[\s\u00a0\u202f]€)/g;

const ZAHL = String.raw`-\d+(?:\{,\}\d+)?`;
/** Hinter der Zahl folgt kein Rechenzeichen und keine Hochzahl. */
const ENDE = String.raw`(?!\s*(?:[-+:^(]|\\cdot))`;
const ERGEBNIS = new RegExp(String.raw`((?:=|\\\{)\s*)\((${ZAHL})\)${ENDE}`, 'g');
const ELEMENT = new RegExp(String.raw`^\((${ZAHL})\)(?=\s*\\(?:not)?in\b)`);

/** KaTeX: „= (-10)“ → „= -10“, „\{(-4)\}“ → „\{-4\}“, „(-4) \in G“ → „-4 \in G“. */
export function negativesErgebnisKatex(formula: string): string {
  return formula.replace(ERGEBNIS, '$1$2').replace(ELEMENT, '$1');
}

/** Klartext: Bindestrich als Vorzeichen oder Rechenzeichen durch „−“ ersetzen; Wörter und Gedankenstriche bleiben. */
export function minusText(text: string): string {
  return text
    .replace(/(^|[\s(=:;·„{|])-(?=\d)/g, `$1${MINUS}`)
    .replace(/(?<=[\d)x²³]) - (?=[\d(x])/g, ` ${MINUS} `)
    .replace(GELD_TEXT, '$10');
}

const formel = (f: string | null): string | null => (f === null ? null : negativesErgebnisKatex(f).replace(GELD_KATEX, '$10'));
const schritt = <T extends Hint | SolutionStep>(s: T): T => ({ ...s, text: minusText(s.text), formula: formel(s.formula) });

/** Wendet die gemeinsamen Schreibweisen auf alle sichtbaren Bestandteile einer Aufgabe an. */
export function schulschreibweise<
  T extends {
    prompt: string;
    promptFormula: string | null;
    hint1: Hint;
    hint2: Hint;
    solution: readonly SolutionStep[];
    choices?: readonly AnswerChoice[] | null;
    figure?: TaskFigure | null;
  },
>(input: T): T {
  return {
    ...input,
    ...(input.figure?.kind === 'tabelle' ? { figure: { ...input.figure, zeilen: input.figure.zeilen.map((z) => z.map(minusText)) } } : {}),
    prompt: minusText(input.prompt),
    promptFormula: formel(input.promptFormula),
    hint1: schritt(input.hint1),
    hint2: schritt(input.hint2),
    solution: input.solution.map(schritt),
    choices: input.choices
      ? input.choices.map((c) => ({ ...c, text: minusText(c.text), ...(c.formula ? { formula: negativesErgebnisKatex(c.formula) } : {}) }))
      : input.choices,
  };
}

/** Klartext einer einfachen Formel für Bildschirmleser und Eindeutigkeitsprüfung. */
export function klartext(tex: string): string {
  return tex
    .replace(/\\text\{([^{}]*)\}/g, '$1')
    .replace(/\\t?frac\{(\w+)\}\{(\w+)\}(?=([a-z]?))/g, (_m, z: string, n: string, danach: string) => (danach ? `(${z}/${n})` : `${z}/${n}`))
    .replace(/\\t?frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1) : ($2)')
    .replace(/\\sqrt\{([^{}]*)\}/g, '√($1)')
    .replace(/\^(?:\{(-?\d+)\}|(\d))/g, (_m, a: string | undefined, b: string | undefined) => [...(a ?? b!)].map((z) => (z === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(z)]!)).join(''))
    .replace(/_\{?(\d)\}?/g, '$1')
    .replace(/\\mathbb\{([A-Z])\}/g, '$1')
    .replace(/\\cdot/g, '·')
    .replace(/\\mid/g, '|')
    .replace(/\\emptyset/g, '∅')
    .replace(/\\setminus/g, 'ohne')
    .replace(/\\([{}])/g, '$1')
    .replace(/\\(alpha|beta|gamma|pi)/g, (_m, g: string) => ({ alpha: 'α', beta: 'β', gamma: 'γ', pi: 'π' })[g]!)
    .replace(/\\(sin|cos|tan)(?![a-z])/g, '$1')
    .replace(/\\left|\\right/g, '')
    .replace(/\{,\}/g, ',')
    .replace(/\\[,; ]|\\quad/g, ' ')
    .replace(/-/g, '−')
    .replace(/\s+/g, ' ')
    .trim();
}
