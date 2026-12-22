// Baukasten der Generatorfamilien für Jahrgangsstufe 8 und 9 (W3-4, W4-4). Jede Familie besteht je Generatorniveau aus
// benannten Varianten; Antwortformen wie bei ZW (Z-E1): ganze Zahl, Bruch oder Auswahl. Alle Zahlen sind so gewählt, dass
// die Aufgaben ohne Taschenrechner lösbar sind. Fachlich zu prüfen, nicht freigegeben.
import type { GeneratorDefinition, Hint, SolutionStep, TaskFigure } from '../../types';
import type { RandomSource } from '../../random';
import type { ChoiceDraft } from '../helpers';
import { bruch, zwGenerator, type ZwAntwort, type ZwDraft } from '../zwHelpers';

export type Zeile = string | readonly [text: string, formel: string];
export type Variante = (r: RandomSource) => Entwurf;

export interface Entwurf {
  readonly params: Record<string, unknown>;
  readonly text: string;
  readonly formel?: string;
  readonly figur?: TaskFigure;
  readonly antwort: ZwAntwort;
  readonly tipps: readonly [Zeile, Zeile];
  readonly loesung: readonly Zeile[];
}

const zeile = (z: Zeile): SolutionStep & Hint => (typeof z === 'string' ? { text: z, formula: null } : { text: z[0], formula: z[1] });

/** In Stufe 1 steht auch vor y ein Malpunkt (E-03d); für x erledigt das `malpunktStufe1`. */
const malY = (f: string): string => f.replace(/(\d)y(?![A-Za-z])/g, '$1 \\cdot y');
function mitMalY(d: ZwDraft): ZwDraft {
  const s = <T extends { formula: string | null }>(h: T): T => (h.formula === null ? h : { ...h, formula: malY(h.formula) });
  const antwort: ZwAntwort = d.antwort.art === 'auswahl' ? { art: 'auswahl', optionen: d.antwort.optionen.map((o) => (o.formula ? { ...o, formula: malY(o.formula) } : o)) } : d.antwort;
  return { ...d, promptFormula: d.promptFormula ? malY(d.promptFormula) : null, hint1: s(d.hint1), hint2: s(d.hint2), solution: d.solution.map(s), antwort };
}

type Niveau = Readonly<Record<string, Variante>>;

export function familie(generatorId: string, topicId: string, grade: 8 | 9, niveaus: readonly [Niveau, Niveau, Niveau]): GeneratorDefinition {
  const stufe = (n: Niveau) => (r: RandomSource, request: { readonly stage?: 1 | 2 | 3 }): ZwDraft => {
    const name = r.pick(Object.keys(n));
    const e = n[name]!(r);
    const d: ZwDraft = {
      variant: name,
      params: e.params,
      prompt: e.text,
      promptFormula: e.formel ?? null,
      figure: e.figur ?? null,
      antwort: e.antwort,
      hint1: zeile(e.tipps[0]),
      hint2: zeile(e.tipps[1]),
      solution: e.loesung.map(zeile),
    };
    return request.stage === 1 ? mitMalY(d) : d;
  };
  return zwGenerator(generatorId, topicId, grade, [stufe(niveaus[0]), stufe(niveaus[1]), stufe(niveaus[2])]);
}

export const zahl = (wert: number): ZwAntwort => ({ art: 'zahl', wert: wert === 0 ? 0 : wert });
export const bruchwert = (n: number, d: number): ZwAntwort => ({ art: 'bruch', wert: bruch(n, d) });

/** Klartext einer einfachen Formel für Bildschirmleser und Eindeutigkeitsprüfung. */
export function klartext(tex: string): string {
  return tex
    .replace(/\\t?frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1) : ($2)')
    .replace(/\\sqrt\{([^{}]*)\}/g, '√($1)')
    .replace(/\^\{?(\d)\}?/g, (_m, d: string) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!)
    .replace(/_\{?(\d)\}?/g, '$1')
    .replace(/\\mathbb\{([A-Z])\}/g, '$1')
    .replace(/\\cdot/g, '·')
    .replace(/\\mid/g, '|')
    .replace(/\\emptyset/g, '∅')
    .replace(/\\setminus/g, 'ohne')
    .replace(/\\([{}])/g, '$1')
    .replace(/\\pi/g, 'π')
    .replace(/\{,\}/g, ',')
    .replace(/\\[,; ]|\\quad/g, ' ')
    .replace(/-/g, '−')
    .replace(/\s+/g, ' ')
    .trim();
}

function auswahl(richtig: ChoiceDraft, falsch: readonly ChoiceDraft[]): ZwAntwort {
  const gesehen = new Set([richtig.text]);
  const rest = falsch.filter((f) => !gesehen.has(f.text) && gesehen.add(f.text)).slice(0, 3);
  return { art: 'auswahl', optionen: [richtig, ...rest] };
}
/** Auswahl aus Texten; doppelte Optionen entfallen, höchstens drei falsche. */
export const waehleText = (richtig: string, falsch: readonly string[]): ZwAntwort =>
  auswahl({ text: richtig, correct: true }, falsch.map((text) => ({ text, correct: false })));
/** Auswahl aus Formeln. */
export const waehleFormel = (richtig: string, falsch: readonly string[]): ZwAntwort =>
  auswahl({ text: klartext(richtig), formula: richtig, correct: true }, falsch.map((f) => ({ text: klartext(f), formula: f, correct: false })));

/** Summe aus Koeffizienten und Variablenteilen, z. B. [[3, 'x^2'], [-1, 'x'], [4, '']] → 3x^2 - x + 4. */
export function summe(...glieder: readonly (readonly [number, string])[]): string {
  let out = '';
  for (const [k, v] of glieder) {
    if (k === 0) continue;
    const b = Math.abs(k);
    const kern = v === '' ? String(b) : b === 1 ? v : `${b}${v}`;
    out += out === '' ? (k < 0 ? `-${kern}` : kern) : ` ${k < 0 ? '-' : '+'} ${kern}`;
  }
  return out === '' ? '0' : out;
}
/** Zahl als zweiter Operand: negative Zahlen geklammert. */
export const kl = (n: number): string => (n < 0 ? `(${n})` : String(n));
/** Klartext einer ganzen Zahl mit typografischem Minus. */
export const z = (n: number): string => (n < 0 ? `−${-n}` : String(n));
export const ggt = (a: number, b: number): number => (b === 0 ? Math.abs(a) : ggt(b, a % b));
/** Gekürzter Bruch als KaTeX. */
export function bruchTex(n: number, d: number): string {
  const g = ggt(n, d) * (d < 0 ? -1 : 1);
  const [a, b] = [n / g, d / g];
  return b === 1 ? String(a) : `${a < 0 ? '-' : ''}\\tfrac{${Math.abs(a)}}{${b}}`;
}
/** Bruch und gekürzter Bruch („6/4 = 3/2“); ist er schon gekürzt, nur einmal. */
export const gekuerzt = (n: number, d: number): string => {
  const roh = `\\tfrac{${n}}{${d}}`;
  const kurz = bruchTex(n, d);
  return roh === kurz ? kurz : `${roh} = ${kurz}`;
};
/** Ganze Zahl aus [−max, max] ohne 0. */
export const ungleichNull = (r: RandomSource, max: number): number => r.pick([-1, 1]) * r.int(1, max);
export const cm = (n: number | string): string => `${n}\\ \\text{cm}`;
export const L = (n: number | string): string => `L = \\{${n}\\}`;
export const LEER = 'L = \\emptyset';
export const PKT = (name: string, x: number | string, y: number | string): string => `${name}(${x} \\mid ${y})`;
export const pkt = (name: string, x: number, y: number): string => `${name}(${z(x)} | ${z(y)})`;
/** Pythagoreische Tripel (Kathete, Kathete, Hypotenuse). */
export const TRIPEL = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [10, 24, 26], [20, 21, 29], [18, 24, 30], [16, 30, 34]] as const;
export function tripel(r: RandomSource): [number, number, number] {
  const [a, b, c] = r.pick(TRIPEL);
  return r.bool() ? [a, b, c] : [b, a, c];
}
