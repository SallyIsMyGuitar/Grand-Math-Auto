// Gemeinsame Helfer der Geometrie-Generatoren (P2.2.3, M5-LB5 und M6-LB3).
// Größenangaben, Umrechnungsketten und Aufgabenbau. Alle mathematischen Werte sind exakt
// rational; Gleitkommazahlen kommen nur in den Koordinaten der Abbildungen vor (geometry.ts).

import type {
  GeneratorRequest,
  Hint,
  MathTask,
  Rational,
  SolutionStep,
  TaskFigure,
  TaskParamValue,
} from '../types';
import { fromInteger, makeRational, mul } from '../rational';
import { convertQuantity, getUnit, maszzahlKatex, maszzahlText, unitKatex } from '../units';
import { MINUS } from '../formatting';
import { buildTask } from './helpers';
import { pruefeEbeneFigur, r6, ratToNumber } from '../geometry';

export const TOPIC_M5_GEO = 'RS-M5-LB5';
export const TOPIC_M6_GEO = 'RS-M6-LB3';

/** Ganze Zahl als exakter Wert. */
export const R = (n: number): Rational => fromInteger(n);

/** Dezimalzahl mit höchstens drei Nachkommastellen als exakter Wert (2,5 → 5/2). */
export function D(x: number): Rational {
  return makeRational(Math.round(x * 1000), 1000);
}

export const num = ratToNumber;

/** Größenangabe: exakter Wert mit Einheitenzeichen. */
export interface Ang {
  readonly v: Rational;
  readonly u: string;
}

export function ang(v: number | Rational, u: string): Ang {
  getUnit(u);
  return { v: typeof v === 'number' ? D(v) : v, u };
}

/** Wert in einer anderen Einheit derselben Größenart (exakt). */
export function inU(a: Ang, u: string): Rational {
  return convertQuantity(a.v, a.u, u);
}

/** Koordinate: Länge in der Einheit `u0` als Gleitkommazahl (auf 6 Stellen gerundet). */
export function coord(a: Ang, u0: string): number {
  return r6(num(inU(a, u0)));
}

/** Klartext „8 cm“ bzw. „40 cm²“. */
export function qt(a: Ang): string {
  return `${maszzahlText(a.v)} ${a.u}`;
}

/** KaTeX „8\ \text{cm}“ bzw. „40\ \text{cm}^{2}“. */
export function qk(a: Ang): string {
  return `${maszzahlKatex(a.v)}\\ ${unitKatex(a.u)}`;
}

export const zt = (v: Rational): string => maszzahlText(v);
export const zk = (v: Rational): string => maszzahlKatex(v);

/** Hälfte eines exakten Werts. */
export function halb(v: Rational): Rational {
  return mul(v, makeRational(1, 2));
}

export const HALB_KATEX = '\\tfrac{1}{2}';

/** Einheitenzeichen im Dativ („Quadratzentimetern (cm²)“) für Zieleinheiten in Aufgabentexten. */
export function einheitText(u: string): string {
  const unit = getUnit(u);
  return `${unit.dativ} (${u})`;
}

/** Quadrat der Längeneinheit als Flächeneinheit (cm → cm²). */
export function flaecheVon(laenge: string): string {
  const unit = `${laenge}²`;
  getUnit(unit);
  return unit;
}

/** Gleichungskette aus Gliedern. */
export function kette(...glieder: string[]): string {
  return glieder.join(' = ');
}

export function gesamtSatz(text: string): SolutionStep {
  return { text, formula: null };
}

// ---------------------------------------------------------------------------
// Einheitenumrechnung als Kette (exakt, schulüblich)
// ---------------------------------------------------------------------------

const FLAECHEN_LEITER = ['mm²', 'cm²', 'dm²', 'm²', 'a', 'ha', 'km²'] as const;

/** Faktor einer einzelnen Stufe (Längen: unmittelbar, Flächen: schrittweise mit 100). */
function einzelKette(wert: Rational, von: string, nach: string): string {
  const ziel = convertQuantity(wert, von, nach);
  const faktor = convertQuantity(R(1), von, nach);
  const start = `${zk(wert)}\\ ${unitKatex(von)}`;
  const ende = `${zk(ziel)}\\ ${unitKatex(nach)}`;
  if (faktor.d === 1) {
    return `${start} = ${zk(wert)} \\cdot ${faktor.n}\\ ${unitKatex(nach)} = ${ende}`;
  }
  const teiler = convertQuantity(R(1), nach, von);
  return `${start} = (${zk(wert)} : ${teiler.n})\\ ${unitKatex(nach)} = ${ende}`;
}

/**
 * Umrechnungskette „x E1 = … = y E2“. Flächeneinheiten werden über die Leiter
 * mm² – cm² – dm² – m² – a – ha – km² in Schritten mit dem Faktor 100 umgerechnet
 * (Zwischenwerte stehen in der Kette), Längeneinheiten in einem Schritt.
 */
export function umrechnungsKette(wert: Rational, von: string, nach: string): string {
  const i = (FLAECHEN_LEITER as readonly string[]).indexOf(von);
  const j = (FLAECHEN_LEITER as readonly string[]).indexOf(nach);
  if (i < 0 || j < 0 || Math.abs(i - j) <= 1) {
    return einzelKette(wert, von, nach);
  }
  const schritt = i < j ? 1 : -1;
  const teile: string[] = [];
  let aktuell = wert;
  let einheit = von;
  for (let k = i; k !== j; k += schritt) {
    const naechste = FLAECHEN_LEITER[k + schritt] as string;
    const einzel = einzelKette(aktuell, einheit, naechste);
    // Erste Kette komplett, danach ohne das wiederholte Anfangsglied.
    teile.push(teile.length === 0 ? einzel : einzel.slice(einzel.indexOf('=') + 2));
    aktuell = convertQuantity(aktuell, einheit, naechste);
    einheit = naechste;
  }
  return teile.join(' = ');
}

/** Rechenschritt „Umrechnen“ mit Text und Kette. */
export function umrechnungsSchritt(wert: Rational, von: string, nach: string, text: string): SolutionStep {
  return { text, formula: umrechnungsKette(wert, von, nach) };
}

// ---------------------------------------------------------------------------
// Aufgabenbau
// ---------------------------------------------------------------------------

export interface GeoDraft {
  readonly variant: string;
  readonly params: Record<string, TaskParamValue | readonly TaskParamValue[]>;
  readonly prompt: string;
  readonly promptFormula: string | null;
  readonly figure: TaskFigure | null;
  readonly ergebnis: Rational;
  readonly hint1: Hint;
  readonly hint2: Hint;
  readonly solution: readonly SolutionStep[];
}

/**
 * Baut die Aufgabe aus dem Entwurf: numerische Antwort (`integer`, sonst `any` ohne Rundung),
 * Prüfung der Figur und der Parser-Darstellbarkeit des Ergebnisses. Die Zieleinheit steht
 * strukturiert in `params.ziel`.
 */
export function baueGeoAufgabe(
  generatorId: string,
  topicId: string,
  grade: 5 | 6,
  request: GeneratorRequest,
  draft: GeoDraft,
): MathTask {
  const text = maszzahlText(draft.ergebnis);
  if (text.replace(MINUS, '-').replace(',', '.').length > 20 || draft.ergebnis.n <= 0) {
    throw new Error(`Ergebnis ${text} nicht als Schüleraufgabe geeignet`);
  }
  const ziel = draft.params['ziel'];
  if (ziel !== null && ziel !== undefined && typeof ziel !== 'string') {
    throw new Error('params.ziel muss ein Einheitenzeichen sein');
  }
  if (typeof ziel === 'string') {
    getUnit(ziel);
  }
  if (draft.figure !== null && draft.figure.kind === 'ebene-figur') {
    const fehler = pruefeEbeneFigur(draft.figure);
    if (fehler.length > 0) {
      throw new Error(`Figur ungültig (${draft.variant}): ${fehler.join('; ')}`);
    }
  }
  return buildTask({
    generatorId,
    topicId,
    grade,
    request,
    variant: draft.variant,
    params: draft.params,
    prompt: draft.prompt,
    promptFormula: draft.promptFormula,
    figure: draft.figure,
    answerType: 'number',
    expected: draft.ergebnis,
    requiredForm: draft.ergebnis.d === 1 ? 'integer' : 'any',
    targetDenominator: null,
    hint1: draft.hint1,
    hint2: draft.hint2,
    solution: draft.solution,
  });
}

// ---------------------------------------------------------------------------
// Gemeinsame Rechenschritte der Flächenaufgaben (M6-LB3)
// ---------------------------------------------------------------------------

/** Längeneinheit, in der eine Flächeneinheit „gemessen“ wird (m² → m). */
export function laengeVon(flaechenEinheit: string): string {
  const u = flaechenEinheit.replace('²', '');
  getUnit(u);
  return u;
}

/**
 * Rechnet eine Größenangabe in die Zieleinheit um und liefert den dazugehörigen Rechenschritt
 * (leer, wenn die Einheit schon passt).
 */
export function angleiche(a: Ang, u: string, text: string): { wert: Ang; schritte: SolutionStep[] } {
  if (a.u === u) {
    return { wert: a, schritte: [] };
  }
  return { wert: { v: inU(a, u), u }, schritte: [umrechnungsSchritt(a.v, a.u, u, text)] };
}
