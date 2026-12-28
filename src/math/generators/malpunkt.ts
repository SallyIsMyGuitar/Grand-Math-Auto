// Malpunkt nach didaktischer Schwierigkeitsstufe (E-03d, Q08, MB-5).
// Stufe 1: zwischen Koeffizient und Variable sowie vor Klammern steht ausdrücklich ein Malpunkt („5 · x“, „3 · (x + 2)“).
// Maßgeblich ist die Stufe der Mission (GeneratorRequest.stage), nicht das Generatorniveau. Ohne Stufenangabe bleibt
// die bisherige Darstellung unverändert. Stufen 2 und 3 (MS-1): Malpunkt zwischen Koeffizient und Variable sowie vor
// einer Klammer mit Variable weglassen („5x“, „3(x + 2)“). Zwischen zwei Zahlen bleibt er immer, auch vor einer geklammerten
// Zahl („3 · (−4)“).

import type { AnswerChoice, Eingabe, Hint, SolutionStep } from '../types';
import { mapEingabe } from '../eingabe';

/** KaTeX: Zahl, `{,}`-Dezimalzahl, Bruch (`}`) oder Klammer vor der Variablen x; Zahl vor einer öffnenden Klammer. */
export function malpunktKatex(formula: string): string {
  return formula
    // `\begin{pmatrix} x_S`, `\text{ für } x`: Hinter dem Kopf einer Umgebung und hinter Text steht kein Koeffizient.
    // `{}x`: Eine leere Gruppe trennt zwei Faktoren und ist kein Koeffizient.
    .replace(/(\d|\)|(?<!\{|\\(?:begin|end|text)\{[^{}]*)\})\s*x(?![A-Za-z])/g, '$1 \\cdot x')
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
    eingabe?: Eingabe | undefined;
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
    ...(input.eingabe === undefined ? {} : { eingabe: mapEingabe(input.eingabe, malpunktText, malpunktKatex) }),
  };
}

/** Steht in der Klammer ab `open` (Index der öffnenden Klammer) bis zur passenden schließenden eine Variable x? */
function klammerMitVariable(all: string, open: number): boolean {
  let tiefe = 0;
  for (let i = open; i < all.length; i++) {
    const c = all[i];
    if (c === '(') tiefe++;
    else if (c === ')') {
      tiefe--;
      if (tiefe === 0) return /(?<![A-Za-z\\])x(?![A-Za-z])/.test(all.slice(open, i));
    }
  }
  return false;
}

/**
 * Teilformeln, die durch das Weglassen zur bloßen Wiederholung werden („3x = 3x“ aus „3 \\cdot x = 3x“), entfallen in
 * einer Aufzählung mit `,\\;`; eine allein stehende Formel bleibt erhalten.
 */
function ohneLeereGleichungen(formula: string): string {
  const teile = formula.split(',\\; ');
  const leer = (t: string): boolean => {
    const seiten = t.split(' = ');
    return seiten.length === 2 && seiten[0]!.trim() === seiten[1]!.trim();
  };
  const rest = teile.filter((t) => !leer(t));
  return rest.length > 0 && rest.length < teile.length ? rest.join(',\\; ') : formula;
}

/** KaTeX, Stufen 2 und 3: „5 \\cdot x“ → „5x“, „3 \\cdot (x + 2)“ → „3(x + 2)“; Zahl mal Zahl bleibt. */
export function ohneMalpunktKatex(formula: string): string {
  return ohneLeereGleichungen(ohneMalpunkt(formula));
}

function ohneMalpunkt(formula: string): string {
  return formula
    .replace(/(\d|\})\s*\\cdot\s*x(?![A-Za-z])/g, '$1x')
    .replace(/(?<![_\d{,])(\d+(?:\{,\}\d+)?)\s*\\cdot\s*(?=\()/g, (m, zahl: string, offset: number, all: string) =>
      klammerMitVariable(all, offset + m.length) ? zahl : m,
    );
}

/** Klartext, Stufen 2 und 3: wie `ohneMalpunktKatex` mit dem Zeichen „·“. */
export function ohneMalpunktText(text: string): string {
  return text
    .replace(/(?<![A-Za-zÄÖÜäöüß])(\d+(?:,\d+)?)\s*·\s*x(?![A-Za-zÄÖÜäöüß])/g, '$1x')
    .replace(/(?<![A-Za-zÄÖÜäöüß_\d,])(\d+(?:,\d+)?)\s*·\s*(?=\()/g, (m, zahl: string, offset: number, all: string) =>
      klammerMitVariable(all, offset + m.length) ? zahl : m,
    );
}

const hintOhne = (h: Hint): Hint => ({ text: ohneMalpunktText(h.text), formula: h.formula === null ? null : ohneMalpunktKatex(h.formula) });

/** Wendet die Regel der Stufen 2 und 3 auf alle sichtbaren Bestandteile an. */
export function malpunktStufe23<
  T extends {
    prompt: string;
    promptFormula: string | null;
    hint1: Hint;
    hint2: Hint;
    solution: readonly SolutionStep[];
    choices?: readonly AnswerChoice[] | null;
    eingabe?: Eingabe | undefined;
  },
>(input: T): T {
  return {
    ...input,
    prompt: ohneMalpunktText(input.prompt),
    promptFormula: input.promptFormula === null ? null : ohneMalpunktKatex(input.promptFormula),
    hint1: hintOhne(input.hint1),
    hint2: hintOhne(input.hint2),
    solution: input.solution.map((s) => ({ ...s, text: ohneMalpunktText(s.text), formula: s.formula === null ? null : ohneMalpunktKatex(s.formula) })),
    choices:
      input.choices === undefined || input.choices === null
        ? input.choices
        : input.choices.map((c) => ({ ...c, text: ohneMalpunktText(c.text), formula: c.formula ? ohneMalpunktKatex(c.formula) : c.formula })),
    ...(input.eingabe === undefined ? {} : { eingabe: mapEingabe(input.eingabe, ohneMalpunktText, ohneMalpunktKatex) }),
  };
}
