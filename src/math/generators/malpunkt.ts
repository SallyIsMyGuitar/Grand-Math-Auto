// Malpunkt nach didaktischer Schwierigkeitsstufe (E-03d, Q08, MB-5).
// Stufe 1: zwischen Koeffizient und Variable sowie vor Klammern steht ausdrücklich ein Malpunkt („5 · x“, „3 · (x + 2)“).
// Maßgeblich ist die Stufe der Mission (GeneratorRequest.stage), nicht das Generatorniveau. Ohne Stufenangabe bleibt
// die bisherige Darstellung unverändert; die Regel für die Stufen 2 und 3 (Malpunkt weglassen, wo eindeutig) ist noch
// nicht umgesetzt. Zwischen zwei Zahlen setzen die Generatoren den Malpunkt bereits selbst.

import type { AnswerChoice, Hint, SolutionStep } from '../types';

/** KaTeX: Zahl, `{,}`-Dezimalzahl, Bruch (`}`) oder Klammer vor der Variablen x; Zahl vor einer öffnenden Klammer. */
export function malpunktKatex(formula: string): string {
  return formula
    .replace(/([\d})])\s*x(?![A-Za-z])/g, '$1 \\cdot x')
    .replace(/(?<![_\d{,])(\d+(?:\{,\}\d+)?)\s*\((?=\s*[-x\d])/g, (m, zahl: string, offset: number, all: string) =>
      // Funktionsschreibweise wie T(2) oder T_1(x) bleibt unverändert (kein Ziffernkoeffizient davor).
      /[A-Za-z]$/.test(all.slice(0, offset)) ? m : `${zahl} \\cdot (`,
    );
}

/** Klartext: wie `malpunktKatex`, mit dem Zeichen „·“. */
export function malpunktText(text: string): string {
  return text
    .replace(/(?<![A-Za-zÄÖÜäöüß])(\d+(?:,\d+)?|\))x(?![A-Za-zÄÖÜäöüß])/g, '$1 · x')
    .replace(/(?<![A-Za-zÄÖÜäöüß_\d,])(\d+(?:,\d+)?)\((?=\s*[−\-x\d])/g, '$1 · (');
}

const hint = (h: Hint): Hint => ({ text: malpunktText(h.text), formula: h.formula === null ? null : malpunktKatex(h.formula) });

/** Wendet die Regel der Stufe 1 auf alle sichtbaren Bestandteile an. */
export function malpunktStufe1<
  T extends {
    prompt: string;
    promptFormula: string | null;
    hint1: Hint;
    hint2: Hint;
    solution: readonly SolutionStep[];
    choices?: readonly AnswerChoice[] | null;
  },
>(input: T): T {
  return {
    ...input,
    prompt: malpunktText(input.prompt),
    promptFormula: input.promptFormula === null ? null : malpunktKatex(input.promptFormula),
    hint1: hint(input.hint1),
    hint2: hint(input.hint2),
    solution: input.solution.map((s) => ({ ...s, text: malpunktText(s.text), formula: s.formula === null ? null : malpunktKatex(s.formula) })),
    choices:
      input.choices === undefined || input.choices === null
        ? input.choices
        : input.choices.map((c) => ({ ...c, text: malpunktText(c.text), formula: c.formula ? malpunktKatex(c.formula) : c.formula })),
  };
}
