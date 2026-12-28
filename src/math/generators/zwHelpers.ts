// Gemeinsame Helfer der Familien von Herrn Winkel und Frau Zufall (ZW-1 bis ZW-3).
// Antwortformen nach Entscheidung Z-E1: nur Zahl, Bruch und Auswahl (keine Koordinatenpaar-, Sortier- oder Gittereingabe).

import type { Eingabe, ExpectedInterval, ExpectedPair, GeneratorDefinition, GeneratorRequest, GeoPunkt, GeoSkizzeFigure, Grade, Hint, MathTask, Rational, Schaetzgroesse, SolutionStep, TaskFigure, TaskParamValue } from '../types';
import type { RandomSource } from '../random';
import { createRandom } from '../random';
import { fromInteger, makeRational } from '../rational';
import { buildTask, choiceSet, levelOrThrow, shuffle, type ChoiceDraft } from './helpers';
import { klartext } from './schreibweise';

export type ZwAntwort =
  | { readonly art: 'zahl'; readonly wert: number }
  /** Endliche Dezimalzahl, z. B. ein Radius von 3,5 cm. */
  | { readonly art: 'dezimal'; readonly wert: Rational }
  | { readonly art: 'bruch'; readonly wert: Rational }
  | { readonly art: 'auswahl'; readonly optionen: readonly ChoiceDraft[]; /** Reihenfolge behalten, wenn die Optionen selbst benannt sind („Zeile 1“). */ readonly geordnet?: boolean }
  // Antwortformen der Jahrgangsstufe 7 (W2-4, W2-5)
  /** Vollständig gekürzter Bruch oder ganze Zahl. */
  | { readonly art: 'gekuerzt'; readonly wert: Rational }
  /** Hochzahl an der angegebenen Basis (KaTeX). */
  | { readonly art: 'hochzahl'; readonly basis: string; readonly wert: number }
  | { readonly art: 'paar'; readonly paar: ExpectedPair }
  | { readonly art: 'intervall'; readonly intervall: ExpectedInterval }
  // Eingabeformen des Grundwissenskatalogs (GK-1)
  | { readonly art: 'gemischt'; readonly wert: Rational }
  | { readonly art: 'loesungsmenge'; readonly wert: Rational | null }
  | { readonly art: 'gitter'; readonly punkte: readonly { readonly x: number; readonly y: number }[] }
  | { readonly art: 'felder'; readonly zeilen: Extract<Eingabe, { art: 'felder' }>['zeilen']; readonly werte: readonly Rational[] }
  /** Schritte in einer richtigen Reihenfolge; `weitere` nennt gleichwertige Reihenfolgen als Indexlisten. */
  | { readonly art: 'reihenfolge'; readonly schritte: readonly { readonly text: string; readonly formel?: string }[]; readonly weitere?: readonly (readonly number[])[] }
  /** Begründung mit Lücken: `richtig` belegt die Lücken mit Bausteinnummern, `weitere` nennt andere schlüssige Belegungen. */
  | { readonly art: 'luecken'; readonly zeilen: Extract<Eingabe, { art: 'luecken' }>['zeilen']; readonly bausteine: readonly { readonly text: string; readonly formel?: string }[]; readonly richtig: readonly number[]; readonly weitere?: readonly (readonly number[])[] }
  | { readonly art: 'schaetzung'; readonly beispiel: Rational; readonly min: Rational; readonly max: Rational; readonly groesse: Schaetzgroesse }
  | { readonly art: 'gegenbeispiel'; readonly beispiel: number; readonly term1: readonly number[]; readonly term2: readonly number[]; readonly grundmenge: 'N' | 'Z' | 'Q'; readonly mehrAls?: number };

export interface ZwDraft {
  readonly variant: string;
  /** Parameter; verschachtelte Listen werden als JSON-Text abgelegt (Parametervertrag ist flach). */
  readonly params: Record<string, unknown>;
  readonly prompt: string;
  readonly promptFormula?: string | null;
  readonly figure?: TaskFigure | null;
  readonly antwort: ZwAntwort;
  readonly hint1: Hint;
  readonly hint2: Hint;
  readonly solution: readonly SolutionStep[];
}

export type ZwStufe = (rand: RandomSource, request: GeneratorRequest) => ZwDraft;

/** Generatorfamilie aus drei Niveau-Funktionen; Zufallsquellen getrennt für Inhalt und Auswahlreihenfolge. */
export function zwGenerator(generatorId: string, topicId: string, grade: Grade, stufen: readonly [ZwStufe, ZwStufe, ZwStufe]): GeneratorDefinition {
  const generate = (request: GeneratorRequest): MathTask => {
    const level = levelOrThrow(request.level);
    const rand = createRandom(`${generatorId}|L${level}|${request.seed}`);
    const d = stufen[level - 1]!(rand, request);
    const basis = {
      generatorId,
      topicId,
      grade,
      request,
      variant: d.variant,
      params: flachParams(d.params),
      prompt: d.prompt,
      promptFormula: d.promptFormula ?? null,
      figure: d.figure ?? null,
      targetDenominator: null,
      hint1: d.hint1,
      hint2: d.hint2,
      solution: d.solution,
    };
    if (d.antwort.art === 'auswahl') {
      const gewaehlt = choiceSet(d.antwort.optionen, createRandom(`${generatorId}|Auswahl|L${level}|${request.seed}`), d.antwort.geordnet);
      return buildTask({
        ...basis,
        answerType: 'single_choice',
        expected: fromInteger(gewaehlt.expectedIndex),
        requiredForm: 'any',
        choices: gewaehlt.choices,
        expectedChoiceId: gewaehlt.expectedChoiceId,
      });
    }
    if (d.antwort.art === 'bruch') {
      return buildTask({ ...basis, answerType: 'fraction', expected: d.antwort.wert, requiredForm: 'any' });
    }
    if (d.antwort.art === 'gekuerzt') {
      return buildTask({ ...basis, answerType: 'fraction', expected: d.antwort.wert, requiredForm: 'fraction_reduced' });
    }
    if (d.antwort.art === 'dezimal') {
      return buildTask({ ...basis, answerType: 'number', expected: d.antwort.wert, requiredForm: d.antwort.wert.d === 1 ? 'integer' : 'any' });
    }
    if (d.antwort.art === 'hochzahl') {
      const params = { ...basis.params, hochzahlBasis: d.antwort.basis };
      return buildTask({ ...basis, params, answerType: 'number', expected: fromInteger(d.antwort.wert), requiredForm: 'integer' });
    }
    if (d.antwort.art === 'paar') {
      return buildTask({ ...basis, answerType: 'pair', expected: d.antwort.paar.x, requiredForm: 'any', expectedPair: d.antwort.paar });
    }
    if (d.antwort.art === 'intervall') {
      const i = d.antwort.intervall;
      return buildTask({ ...basis, answerType: 'interval', expected: i.links ?? i.rechts ?? fromInteger(0), requiredForm: 'any', expectedInterval: i });
    }
    const a = d.antwort;
    const frei = { ...basis, requiredForm: 'any' as const };
    switch (a.art) {
      case 'gemischt':
        return buildTask({ ...frei, answerType: 'mixed', expected: a.wert });
      case 'loesungsmenge':
        return buildTask({ ...frei, answerType: 'solution_set', expected: a.wert ?? fromInteger(0), eingabe: { art: 'loesungsmenge', wert: a.wert } });
      case 'gitter':
        return buildTask({ ...frei, answerType: 'grid', expected: fromInteger(a.punkte[0]!.x), eingabe: { art: 'gitter', punkte: a.punkte } });
      case 'felder':
        return buildTask({ ...frei, answerType: 'fields', expected: a.werte[0]!, eingabe: { art: 'felder', zeilen: a.zeilen, werte: a.werte } });
      case 'reihenfolge': {
        const n = a.schritte.length;
        const richtig = Array.from({ length: n }, (_, i) => i);
        const rs = createRandom(`${generatorId}|Reihenfolge|L${level}|${request.seed}`);
        let lage = shuffle(richtig, rs);
        // Die Anzeige beginnt nie schon in einer zulässigen Reihenfolge.
        const zulaessig = [richtig, ...(a.weitere ?? [])];
        while (zulaessig.some((w) => w.every((v, i) => v === lage[i]))) lage = shuffle(richtig, rs);
        const id = (index: number): string => 'ABCDEF'[lage.indexOf(index)]!;
        return buildTask({
          ...frei,
          answerType: 'order',
          expected: fromInteger(0),
          eingabe: { art: 'reihenfolge', schritte: lage.map((index) => ({ id: id(index), ...a.schritte[index]! })), zulaessig: zulaessig.map((w) => w.map(id).join(',')) },
        });
      }
      case 'luecken': {
        const lage = shuffle(a.bausteine.map((_, i) => i), createRandom(`${generatorId}|Karten|L${level}|${request.seed}`));
        const id = (index: number): string => 'ABCDEFGH'[lage.indexOf(index)]!;
        return buildTask({
          ...frei,
          answerType: 'gaps',
          expected: fromInteger(0),
          eingabe: { art: 'luecken', zeilen: a.zeilen, bausteine: lage.map((index) => ({ id: id(index), ...a.bausteine[index]! })), zulaessig: [a.richtig, ...(a.weitere ?? [])].map((w) => w.map(id).join(',')) },
        });
      }
      case 'schaetzung':
        return buildTask({ ...frei, answerType: 'number', expected: a.beispiel, eingabe: { art: 'bereich', min: a.min, max: a.max, groesse: a.groesse } });
      case 'gegenbeispiel':
        return buildTask({ ...frei, answerType: 'number', expected: fromInteger(a.beispiel), eingabe: { art: 'gegenbeispiel', term1: a.term1, term2: a.term2, grundmenge: a.grundmenge, ...(a.mehrAls === undefined ? {} : { mehrAls: a.mehrAls }) } });
      default:
        return buildTask({ ...basis, answerType: 'number', expected: fromInteger(a.wert), requiredForm: 'integer' });
    }
  };
  return { generatorId, topicId, grade, generate };
}

function flachParams(p: Record<string, unknown>): Record<string, TaskParamValue | readonly TaskParamValue[]> {
  const out: Record<string, TaskParamValue | readonly TaskParamValue[]> = {};
  for (const [k, v] of Object.entries(p)) {
    if (Array.isArray(v) && v.some((x) => Array.isArray(x) || (x !== null && typeof x === 'object'))) out[k] = JSON.stringify(v);
    else out[k] = v as TaskParamValue | readonly TaskParamValue[];
  }
  return out;
}

/** Wählt k verschiedene Elemente in zufälliger Reihenfolge. */
export function waehle<T>(rand: RandomSource, items: readonly T[], k: number): T[] {
  const rest = [...items];
  const out: T[] = [];
  while (out.length < k && rest.length > 0) {
    const i = rand.int(0, rest.length - 1);
    out.push(rest.splice(i, 1)[0] as T);
  }
  return out;
}

/** Eine richtige Option und bis zu drei falsche (verschiedene Texte), als Auswahlentwurf. Ist der Text selbst die Formel, wird er in Klartext übertragen (Vorlesefunktion). */
export function optionen(richtig: string, falsch: readonly string[], formeln?: { richtig?: string; falsch?: readonly string[] }): ChoiceDraft[] {
  const alsText = (t: string, f: string | undefined): string => (t === f ? klartext(t) : t);
  return [
    { text: alsText(richtig, formeln?.richtig), correct: true, ...(formeln?.richtig ? { formula: formeln.richtig } : {}) },
    ...falsch.map((t, i) => ({ text: alsText(t, formeln?.falsch?.[i]), correct: false, ...(formeln?.falsch?.[i] ? { formula: formeln.falsch[i] } : {}) })),
  ];
}

export function bruch(n: number, d: number): Rational {
  return makeRational(n, d);
}

/** Leere Geometrieskizze zum Ergänzen. */
export function skizze(teil: Partial<Omit<GeoSkizzeFigure, 'kind'>>): GeoSkizzeFigure {
  return {
    kind: 'geo-skizze',
    punkte: teil.punkte ?? [],
    linien: teil.linien ?? [],
    polygone: teil.polygone ?? [],
    kreise: teil.kreise ?? [],
    boegen: teil.boegen ?? [],
    winkel: teil.winkel ?? [],
    streckenText: teil.streckenText ?? [],
    koordinaten: teil.koordinaten ?? null,
    raster: teil.raster ?? false,
  };
}

export function punkt(name: string, x: number, y: number, beschriftet = true): GeoPunkt {
  return { name, x: Math.round(x * 1e6) / 1e6, y: Math.round(y * 1e6) / 1e6, beschriftet };
}

/** Ganze Zahl mit typografischem Minus. */
export function z(n: number): string {
  return n < 0 ? `\u2212${-n}` : String(n);
}

/** KaTeX einer ganzen Zahl. */
export function zk(n: number): string {
  return n < 0 ? `-${-n}` : String(n);
}

export function satz(text: string): SolutionStep {
  return { text, formula: null };
}
