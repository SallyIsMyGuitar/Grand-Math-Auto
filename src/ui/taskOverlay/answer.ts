// Antwortvertrag und Eingabelogik des Aufgabenoverlays (P2.3.2-C).
//
// Reine Funktionen ohne DOM. Die Eingabe wird nur aufbereitet (Zeichen aufnehmen, löschen, in das Validatorformat
// überführen); bewertet wird ausschließlich durch die Mathematik-Engine (über submitAnswer des Missionskerns).
// Darstellungsmetadaten stammen ausschließlich aus strukturierten Feldern (`task.params`), nie aus Aufgabentexten.

import type { AnswerType, MathTask } from '../../math/types';
import { MAX_INPUT_LENGTH } from '../../math/validation';

/** Strukturierte Darstellungsangaben zum Antwortfeld einer number-/fraction-Aufgabe. */
export interface AnswerMeta {
  /** Maßeinheit (außerhalb des Eingabefeldes anzuzeigen), sonst null. */
  readonly unit: string | null;
  /** Maßstabsangabe „1 : ?“ bzw. „? : 1“ (das Feld ersetzt das Fragezeichen), sonst null. */
  readonly scaleForm: '1:?' | '?:1' | null;
  /** true: Darstellung „L = { Eingabefeld }“ (eindeutige Lösung als Wert). */
  readonly solutionSet: boolean;
  /** Grundmenge der Gleichung (ℕ, ℤ, ℚ), sonst null. */
  readonly domain: 'N' | 'Z' | 'Q' | null;
}

/**
 * Zieleinheit laut Datenvertrag (TASK_GENERATORS.md): erster vorhandener Schlüssel unter `ziel`, `nach`, `einheit`.
 * Nur Zeichenketten sind Einheiten; `null` (z. B. Zählaufgaben) oder Nicht-Texte bedeuten: keine Einheit.
 * Single-Choice-Aufgaben haben kein Antwortfeld und damit keine Einheit.
 */
export function answerMeta(task: MathTask): AnswerMeta {
  if (task.answerType === 'single_choice') {
    return { unit: null, scaleForm: null, solutionSet: false, domain: null };
  }
  const p = task.params;
  const key = (['ziel', 'nach', 'einheit'] as const).find((k) => k in p);
  const raw = key === undefined ? null : p[key];
  const form = p['antwortform'];
  const domain = p['grundmenge'];
  return {
    unit: typeof raw === 'string' && raw.length > 0 ? raw : null,
    scaleForm: form === '1:?' || form === '?:1' ? form : null,
    solutionSet: p['loesungsmenge'] === 'wert',
    domain: domain === 'N' || domain === 'Z' || domain === 'Q' ? domain : null,
  };
}

export type FieldId = 'num' | 'den';

/**
 * Eingabezustand der aktuellen Aufgabe (je nach Antworttyp wird nur ein Teil verwendet).
 *
 * Bruchaufgaben werden wie am Schultaschenrechner im Mathe-Modus eingegeben (BR-E1): Ziffern ergeben zunächst eine
 * ganze Zahl; die Bruchtaste legt eine Bruchvorlage an (bereits getippte Ziffern werden zum Zähler). Das Vorzeichen
 * steht immer vor der ganzen Zahl bzw. vor dem Bruch, nie im Zähler oder Nenner.
 */
export interface AnswerInput {
  /** number: Eingabetext (ein Minus steht höchstens am Anfang). */
  readonly text: string;
  /** fraction: Vorzeichen vor Zahl bzw. Bruch. */
  readonly negative: boolean;
  /** fraction: true, sobald eine Bruchvorlage angelegt ist; sonst ist `num` eine ganze Zahl. */
  readonly template: boolean;
  /** fraction: Zähler (ohne Bruchvorlage: die ganze Zahl) und Nenner, nur Ziffern. */
  readonly num: string;
  readonly den: string;
  readonly active: FieldId;
  /** single_choice: gewählte Antwort-ID. */
  readonly choice: string | null;
}

export const EMPTY_INPUT: AnswerInput = { text: '', negative: false, template: false, num: '', den: '', active: 'num', choice: null };

/** Höchstlänge eines Bruchfeldes (Vorzeichen + Zähler + „/“ + Nenner bleiben unter der Validatorgrenze). */
const FRACTION_FIELD_MAX = Math.floor((MAX_INPUT_LENGTH - 2) / 2);

export type KeyAction =
  | { readonly type: 'char'; readonly ch: string }
  | { readonly type: 'backspace' }
  | { readonly type: 'clear' }
  /** Bruchtaste: Bruchvorlage anlegen bzw. in den Nenner springen. */
  | { readonly type: 'fraction' }
  | { readonly type: 'field'; readonly field: FieldId };

function appendDecimalChar(text: string, ch: string): string {
  // Minus wirkt wie die Vorzeichentaste: schaltet das Vorzeichen am Anfang um, egal wo getippt wird.
  if (ch === '-') return text.startsWith('-') ? text.slice(1) : text.length < MAX_INPUT_LENGTH ? `-${text}` : text;
  if (text.length >= MAX_INPUT_LENGTH) return text;
  if (ch >= '0' && ch <= '9' && ch.length === 1) return text + ch;
  if (ch === ',') return !text.includes(',') ? text + ',' : text;
  return text;
}

function applyFraction(input: AnswerInput, action: KeyAction): AnswerInput {
  switch (action.type) {
    case 'char': {
      if (action.ch === '-') return { ...input, negative: !input.negative };
      if (action.ch.length !== 1 || action.ch < '0' || action.ch > '9') return input;
      const field = input.template ? input.active : 'num';
      if (input[field].length >= FRACTION_FIELD_MAX) return input;
      return { ...input, [field]: input[field] + action.ch };
    }
    case 'fraction':
      if (input.template) return { ...input, active: 'den' };
      return { ...input, template: true, active: input.num === '' ? 'num' : 'den' };
    case 'field':
      return input.template ? { ...input, active: action.field } : input;
    case 'backspace': {
      if (!input.template) {
        if (input.num !== '') return { ...input, num: input.num.slice(0, -1) };
        return input.negative ? { ...input, negative: false } : input;
      }
      const field = input.active;
      if (input[field] !== '') return { ...input, [field]: input[field].slice(0, -1) };
      // Leerer Nenner: DEL löst die Bruchvorlage auf, der Zähler bleibt als ganze Zahl stehen.
      if (field === 'den') return { ...input, template: false, active: 'num' };
      // Leerer Zähler: bei ebenfalls leerem Nenner verschwindet die Vorlage, sonst nichts.
      return input.den === '' ? { ...input, template: false, active: 'num' } : input;
    }
    case 'clear':
      return { ...input, negative: false, template: false, num: '', den: '', active: 'num' };
  }
}

/** Wendet eine Tasteneingabe an. Unzulässige Zeichen werden ignoriert; es entsteht immer ein neuer Zustand. */
export function applyKey(input: AnswerInput, answerType: AnswerType, action: KeyAction): AnswerInput {
  if (answerType === 'single_choice') return input;
  if (answerType === 'fraction') return applyFraction(input, action);
  switch (action.type) {
    case 'char':
      return { ...input, text: appendDecimalChar(input.text, action.ch) };
    case 'backspace':
      return { ...input, text: input.text.slice(0, -1) };
    case 'clear':
      return { ...input, text: '' };
    default:
      return input;
  }
}

/** Übersetzt eine physische Taste (KeyboardEvent.key) in eine Eingabeaktion; null = nicht belegt. */
export function keyToAction(key: string, answerType: AnswerType): KeyAction | null {
  if (answerType === 'single_choice') return null;
  if (key.length === 1 && key >= '0' && key <= '9') return { type: 'char', ch: key };
  if (key === '-' || key === '−') return { type: 'char', ch: '-' };
  // Dezimalpunkt und -komma sind laut Validierungsvertrag gleichwertig; das Feld zeigt einheitlich das Komma.
  if ((key === ',' || key === '.') && answerType === 'number') return { type: 'char', ch: ',' };
  if (key === '/' && answerType === 'fraction') return { type: 'fraction' };
  if (key === 'Backspace') return { type: 'backspace' };
  if (key === 'Delete') return { type: 'clear' };
  if (answerType === 'fraction') {
    if (key === 'ArrowLeft' || key === 'ArrowUp') return { type: 'field', field: 'num' };
    if (key === 'ArrowRight' || key === 'ArrowDown') return { type: 'field', field: 'den' };
  }
  return null;
}

/**
 * Eingabe im Validatorformat (number: Text; fraction: ganze Zahl „[-]Zahl“ oder Bruch „[-]Zähler/Nenner“;
 * single_choice: Antwort-ID); '' = keine Eingabe. Eine unvollständige Bruchvorlage wird als „Zähler/Nenner“ mit
 * leerem Teil übergeben, damit der Validator einen Hinweis gibt (ungültige Eingabe, kein Fehlversuch).
 */
export function serialize(input: AnswerInput, answerType: AnswerType): string {
  if (answerType === 'single_choice') return input.choice ?? '';
  if (answerType === 'number') return input.text;
  const sign = input.negative ? '-' : '';
  if (!input.template) return input.num === '' ? '' : `${sign}${input.num}`;
  if (input.num === '' && input.den === '') return '';
  return `${sign}${input.num}/${input.den}`;
}

/** Anzeige mit typografischem Minuszeichen. */
export function displayText(s: string): string {
  return s.replaceAll('-', '−');
}

/** Darstellung der Antwortmöglichkeiten einer Aufgabe (einheitlich für alle Optionen). */
export type ChoiceMode =
  /** vollständige Textaussage; eine ggf. vorhandene Formel wiederholt nur den Text und wird nicht gezeigt */
  | 'text'
  /** reiner mathematischer Ausdruck: nur die KaTeX-Formel (der Text ist deren Klartextfassung) */
  | 'formula'
  /** Sachkontext (Text) und mathematische Vorschrift (Formel), beide genau einmal */
  | 'context-formula';

/** Varianten von M06-ALG-02, deren Optionen reine Terme sind; alle anderen Varianten sind vollständige Aussagen. */
const ALG02_TERM_VARIANTS: ReadonlySet<string> = new Set([
  'zusammenfassen',
  'aequivalenz-einfach',
  'ausklammern',
  'summanden-umformen',
  'ausmultiplizieren',
  'rechengesetze-kombinieren',
]);

/**
 * Deterministische Darstellungsregel nach Generator-ID und strukturierter Variante (kein Wortfilter, keine Texterkennung):
 * - M06-ALG-01, M06-ALG-03, M06-PROP-02: reine mathematische Optionen → Formel;
 * - M06-ALG-02: Termvarianten → Formel; Aussagevarianten (Rechengesetze, Fehler erkennen, Gegenbeispiel) → vollständiger Text;
 * - M06-PROP-01: `regel-zuordnen` → Sachkontext und Vorschrift; alle übrigen Varianten → vollständiger Text;
 * - alle weiteren Generatoren (M05-GRO-01, M06-PROP-03, künftige): vollständiger Text.
 * Gilt für alle Optionen einer Aufgabe gleich, damit die Darstellung nicht auf die richtige Antwort schließen lässt.
 */
export function choiceMode(generatorId: string, variant: string): ChoiceMode {
  switch (generatorId) {
    case 'M06-ALG-01':
    case 'M06-ALG-03':
    case 'M06-PROP-02':
      return 'formula';
    case 'M06-ALG-02':
      return ALG02_TERM_VARIANTS.has(variant) ? 'formula' : 'text';
    case 'M06-PROP-01':
      return variant === 'regel-zuordnen' ? 'context-formula' : 'text';
    default:
      return 'text';
  }
}

/** Welche Bestandteile einer Option im Modus angezeigt werden; fehlt die Formel, wird stets der Text gezeigt. */
export function choiceParts(mode: ChoiceMode, formula: string | null | undefined): { readonly text: boolean; readonly formula: boolean } {
  const hasFormula = typeof formula === 'string' && formula !== '';
  if (!hasFormula) return { text: true, formula: false };
  if (mode === 'text') return { text: true, formula: false };
  if (mode === 'formula') return { text: false, formula: true };
  return { text: true, formula: true };
}
