// Tausendergliederung (Q03, E-03e, K-P; MS-3): ganzzahlige Stellen ab fünf Stellen in Dreiergruppen gliedern.
// Klartext: schmales geschütztes Leerzeichen U+202F (10 000; 123 456). KaTeX: schmaler Abstand `\,` (kein Umbruch
// innerhalb der Zahl). Zahlen mit höchstens vier ganzzahligen Stellen bleiben ungegliedert (1000; 2500). Nachkommastellen
// werden nicht gegliedert. Angewendet in `buildTask` auf alle sichtbaren Bestandteile; Eingaben ohne Gliederung bleiben
// zulässig (die Validierung vergleicht Werte, keine Texte).

import type { AnswerChoice, Eingabe, Hint, SolutionStep, TaskFigure } from '../types';
import { mapEingabe } from '../eingabe';

export const SCHMALES_LEERZEICHEN = '\u202f';

const gruppiere = (ziffern: string, trenner: string): string =>
  ziffern.length < 5 ? ziffern : ziffern.replace(/\B(?=(\d{3})+(?!\d))/g, trenner);

/** Klartext: ganzzahlige Ziffernfolgen ab fünf Stellen gliedern; nicht nach Komma oder Buchstaben (Nachkommastellen, Kennungen). */
export function gliedereText(text: string): string {
  return text.replace(/(?<![\d,.A-Za-z_\u202f])\d{5,}(?!\d)/g, (z) => gruppiere(z, SCHMALES_LEERZEICHEN));
}

/** KaTeX: wie `gliedereText`, Trenner `\,`; nicht nach `{,}` (Nachkommastellen). */
export function gliedereKatex(formula: string): string {
  return formula.replace(/(?<![\d,}A-Za-z_\\])\d{5,}(?!\d)/g, (z) => gruppiere(z, '\\,'));
}

const hint = (h: Hint): Hint => ({ text: gliedereText(h.text), formula: h.formula === null ? null : gliedereKatex(h.formula) });

/** Wendet die Gliederung auf alle sichtbaren Bestandteile an (Text, Formeln, Antwortoptionen, Tabellenabbildungen). */
export function tausenderGliederung<
  T extends {
    prompt: string;
    promptFormula: string | null;
    hint1: Hint;
    hint2: Hint;
    solution: readonly SolutionStep[];
    choices?: readonly AnswerChoice[] | null;
    eingabe?: Eingabe | undefined;
    figure?: TaskFigure | null;
  },
>(input: T): T {
  const figure =
    input.figure && input.figure.kind === 'tabelle'
      ? { ...input.figure, spalten: input.figure.spalten.map(gliedereText), zeilen: input.figure.zeilen.map((z) => z.map(gliedereText)) }
      : input.figure;
  return {
    ...input,
    prompt: gliedereText(input.prompt),
    promptFormula: input.promptFormula === null ? null : gliedereKatex(input.promptFormula),
    hint1: hint(input.hint1),
    hint2: hint(input.hint2),
    solution: input.solution.map((s) => ({ ...s, text: gliedereText(s.text), formula: s.formula === null ? null : gliedereKatex(s.formula) })),
    choices:
      input.choices === undefined || input.choices === null
        ? input.choices
        : input.choices.map((c) => ({ ...c, text: gliedereText(c.text), formula: c.formula ? gliedereKatex(c.formula) : c.formula })),
    ...(input.eingabe === undefined ? {} : { eingabe: mapEingabe(input.eingabe, gliedereText, gliedereKatex) }),
    ...(input.figure === undefined ? {} : { figure }),
  };
}
