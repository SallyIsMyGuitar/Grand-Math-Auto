// Gemeinsame Helfer der Generatorfamilien der Jahrgangsstufe 7 (W2-5, Termstadt, docs/mathe/CURRICULUM_TERMSTADT.md).
// Nur Inhalte, die in den Wahlpflichtfächergruppen I und II/III vorkommen (N23, W-E2); alle Aufgaben ohne Taschenrechner.

import type { GeneratorDefinition, GeneratorRequest, Hint, Rational, SolutionStep } from '../../types';
import type { RandomSource } from '../../random';
import { formatDecimalFromRational } from '../../formatting';
import { makeRational } from '../../rational';
import { optionen, satz, waehle, zwGenerator, type ZwDraft, type ZwStufe } from '../zwHelpers';

export { optionen, punkt, satz, skizze, waehle, z, zk } from '../zwHelpers';
export type { ZwDraft } from '../zwHelpers';

/** Themen-IDs nach den Lernbereichen des Fachlehrplans 7 II/III (in I teils anders nummeriert). */
export const LB7 = {
  potenzen: 'RS-M7-LB1',
  parallelverschiebung: 'RS-M7-LB2',
  ortslinien: 'RS-M7-LB3',
  terme: 'RS-M7-LB4',
  proportionalitaeten: 'RS-M7-LB5',
  daten: 'RS-M7-LB6',
} as const;

export function m07(id: string, topic: string, stufen: readonly [ZwStufe, ZwStufe, ZwStufe]): GeneratorDefinition {
  return zwGenerator(id, topic, 7, stufen);
}

/** Wählt eine der Aufgabenarten eines Niveaus gleichverteilt. */
export function eine(...arten: readonly ((rand: RandomSource, request: GeneratorRequest) => ZwDraft)[]): ZwStufe {
  return (rand, request) => rand.pick(arten)(rand, request);
}

export const r = (n: number, d = 1): Rational => makeRational(n, d);

export const tip = (text: string, formula: string | null = null): Hint => ({ text, formula });

export const schritt = (text: string, formula: string): SolutionStep => ({ text, formula });

/** Zahl in Dezimalschreibweise (Klartext, typografisches Minus). */
export function dez(x: Rational): string {
  const s = formatDecimalFromRational(x);
  if (s === null) throw new Error(`Keine endliche Dezimalzahl: ${x.n}/${x.d}`);
  return s;
}

/** Zahl in Dezimalschreibweise als KaTeX. */
export const dezK = (x: Rational): string => dez(x).replace('\u2212', '-').replace(',', '{,}');

/** Bruch oder ganze Zahl als KaTeX, ohne Klammern um negative Werte. */
export function bruchK(x: Rational): string {
  return x.d === 1 ? String(x.n) : `${x.n < 0 ? '-' : ''}\\tfrac{${Math.abs(x.n)}}{${x.d}}`;
}

/** KaTeX einer ganzen Zahl, negative Werte in Klammern. */
export const kl = (n: number): string => (n < 0 ? `(${n})` : String(n));

/** Potenz als KaTeX; negative ganzzahlige Basis in Klammern. */
export const pot = (basis: number | string, hoch: number | string): string => `${typeof basis === 'number' ? kl(basis) : basis}^{${hoch}}`;

/** Vorzeichenbehafteter Summand hinter einem Term: „+ 3“ bzw. „- 3“. */
export const plus = (n: number): string => (n < 0 ? `- ${-n}` : `+ ${n}`);

/** Zeilenvektor bzw. Punktkoordinaten als KaTeX. */
export const vektorK = (x: number | string, y: number | string): string => `\\begin{pmatrix} ${x} \\\\ ${y} \\end{pmatrix}`;
export const punktK = (name: string, x: number | string, y: number | string): string => `${name}(${x} \\mid ${y})`;
export const punktT = (name: string, x: number, y: number): string => `${name}(${x < 0 ? '\u2212' : ''}${Math.abs(x)} | ${y < 0 ? '\u2212' : ''}${Math.abs(y)})`;

/** Koeffizient vor einer Variablen: Stufe 1 mit Malpunkt (E-03d); Koeffizient ±1 wird nicht geschrieben. */
export function koeff(k: number, variable: string, request: GeneratorRequest): string {
  if (k === 1) return variable;
  if (k === -1) return `-${variable}`;
  return `${k}${request.stage === 1 ? ' \\cdot ' : ''}${variable}`;
}

/** Eine Aussage mit kurzer Begründung (richtig) bzw. Berichtigung (falsch). */
export type Aussage = readonly [text: string, begruendung: string];

/** Auswahlaufgabe: genau eine wahre (oder genau eine falsche) Aussage unter vier. */
export function aussagen(
  rand: RandomSource,
  a: { variant: string; thema: string; wahr: readonly Aussage[]; falsch: readonly Aussage[]; gesucht: 'wahr' | 'falsch'; hint1: string; hint2: string },
): ZwDraft {
  const [ziel, rest] = a.gesucht === 'wahr' ? [a.wahr, a.falsch] : [a.falsch, a.wahr];
  const richtig = rand.pick(ziel);
  const andere = waehle(rand, rest, 3);
  return {
    variant: a.variant,
    params: { gesucht: a.gesucht, aussage: richtig[0], andere: andere.map((x) => x[0]) },
    prompt: `${a.thema} Wähle die ${a.gesucht === 'wahr' ? 'richtige' : 'falsche'} Aussage aus.`,
    antwort: { art: 'auswahl', optionen: optionen(richtig[0], andere.map((x) => x[0])) },
    hint1: tip(a.hint1),
    hint2: tip(a.hint2),
    solution: [
      satz(`${a.gesucht === 'wahr' ? 'Richtig' : 'Falsch'} ist: „${richtig[0]}“ ${richtig[1]}`),
      ...(a.gesucht === 'wahr' ? andere.map((x) => satz(`Falsch: „${x[0]}“ ${x[1]}`)) : [satz('Die drei anderen Aussagen sind richtig.')]),
    ],
  };
}
