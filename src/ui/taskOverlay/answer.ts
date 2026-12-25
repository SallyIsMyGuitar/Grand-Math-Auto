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
  /** Hochzahl-Eingabe (W2-4): KaTeX der Basis, an der das Feld als Hochzahl steht, sonst null. */
  readonly powerBase: string | null;
  /** Grundmenge der Gleichung (ℕ, ℤ, ℚ), sonst null. */
  readonly domain: 'N' | 'Z' | 'Q' | null;
}

/**
 * Zieleinheit laut Datenvertrag (docs/mathe/TASK_GENERATORS.md): erster vorhandener Schlüssel unter `ziel`, `nach`, `einheit`.
 * Nur Zeichenketten sind Einheiten; `null` (z. B. Zählaufgaben) oder Nicht-Texte bedeuten: keine Einheit.
 * Single-Choice-Aufgaben haben kein Antwortfeld und damit keine Einheit.
 */
export function answerMeta(task: MathTask): AnswerMeta {
  if (task.answerType === 'single_choice') {
    return { unit: null, scaleForm: null, solutionSet: false, powerBase: null, domain: null };
  }
  const p = task.params;
  const key = (['ziel', 'nach', 'einheit'] as const).find((k) => k in p);
  const raw = key === undefined ? null : p[key];
  const form = p['antwortform'];
  const base = p['hochzahlBasis'];
  const domain = p['grundmenge'];
  return {
    unit: typeof raw === 'string' && raw.length > 0 ? raw : null,
    scaleForm: form === '1:?' || form === '?:1' ? form : null,
    solutionSet: p['loesungsmenge'] === 'wert' || task.answerType === 'solution_set',
    powerBase: typeof base === 'string' && base !== '' ? base : null,
    domain: domain === 'N' || domain === 'Z' || domain === 'Q' ? domain : null,
  };
}

export type FieldId = 'whole' | 'num' | 'den';

export type Bracket = '[' | ']';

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
  /**
   * fraction: Zähler (ohne Bruchvorlage: die ganze Zahl) und Nenner, nur Ziffern;
   * pair: x- und y-Koordinate; interval: linker und rechter Rand (Zahl, „-∞“ oder „∞“).
   */
  readonly num: string;
  readonly den: string;
  readonly active: FieldId;
  /** interval: linke und rechte Klammer, null = noch nicht gewählt. */
  readonly open: Bracket | null;
  readonly close: Bracket | null;
  /** single_choice: gewählte Antwort-ID. */
  readonly choice: string | null;
  /** mixed: ganze Zahl (nur Ziffern); `template` true = reiner Bruch statt gemischter Zahl. */
  readonly whole: string;
  /** fields: Inhalt je Feld (fehlende Einträge = leer) und Nummer des aktiven Felds; gaps: Baustein-ID je Lücke. */
  readonly cells: readonly string[];
  readonly cell: number;
  /** order: IDs in gewählter Reihenfolge; grid: gesetzte Punkte „x|y“. */
  readonly picks: readonly string[];
}

export const EMPTY_INPUT: AnswerInput = { text: '', negative: false, template: false, num: '', den: '', active: 'num', open: null, close: null, choice: null, whole: '', cells: [], cell: 0, picks: [] };

/** Leere Lösungsmenge im Validatorformat. */
export const EMPTY_SET = '{}';

/** Leere Eingabe einer Aufgabe: Anzahl der Felder und Startfeld nach der Antwortform. */
export function emptyInput(task: MathTask): AnswerInput {
  if (task.answerType === 'mixed') return { ...EMPTY_INPUT, active: 'whole' };
  if (task.answerType === 'fields' && task.eingabe?.art === 'felder') return { ...EMPTY_INPUT, cells: task.eingabe.werte.map(() => '') };
  if (task.answerType === 'gaps' && task.eingabe?.art === 'luecken') return { ...EMPTY_INPUT, cells: task.eingabe.zulaessig[0]!.split(',').map(() => '') };
  return EMPTY_INPUT;
}

/** Höchstlänge eines Bruchfeldes (Vorzeichen + Zähler + „/“ + Nenner bleiben unter der Validatorgrenze). */
const FRACTION_FIELD_MAX = Math.floor((MAX_INPUT_LENGTH - 2) / 2);
/** Höchstlängen der Felder einer gemischten Zahl und einer Vorlage mit mehreren Feldern. */
const MIXED_FIELD_MAX = 9;
const CELL_MAX = 12;

export type KeyAction =
  | { readonly type: 'char'; readonly ch: string }
  | { readonly type: 'backspace' }
  | { readonly type: 'clear' }
  /** Bruchtaste: Bruchvorlage anlegen bzw. in den Nenner springen. */
  | { readonly type: 'fraction' }
  | { readonly type: 'field'; readonly field: FieldId }
  /** Klammer des aktiven Intervallrands setzen. */
  | { readonly type: 'bracket'; readonly bracket: Bracket }
  /** Unendlich als aktiven Intervallrand setzen (links −∞, rechts ∞). */
  | { readonly type: 'infinity' }
  /** Ein Feld weiter bzw. zurück (gemischte Zahl, mehrere Felder). */
  | { readonly type: 'step'; readonly delta: 1 | -1 }
  /** Bestimmtes Feld einer Vorlage mit mehreren Feldern. */
  | { readonly type: 'cell'; readonly index: number }
  /** Leere Lösungsmenge wählen. */
  | { readonly type: 'empty_set' }
  /** Schritt (order) oder Gitterpunkt (grid) setzen bzw. wieder entfernen; `max` begrenzt die Anzahl der Punkte. */
  | { readonly type: 'pick'; readonly id: string; readonly max?: number };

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
    default:
      return input;
  }
}

/** Zwei Zahlenfelder: Koordinaten (`pair`) oder Intervallränder (`interval`); jedes Feld nimmt Vorzeichen und Komma an. */
function applyTwoFields(input: AnswerInput, interval: boolean, action: KeyAction): AnswerInput {
  const field = input.active;
  const value = input[field];
  switch (action.type) {
    case 'char':
      if (value.endsWith('∞') || (action.ch !== '-' && value.length >= FRACTION_FIELD_MAX)) return input;
      return { ...input, [field]: appendDecimalChar(value, action.ch) };
    case 'field':
      return { ...input, active: action.field };
    case 'bracket':
      return interval ? { ...input, [field === 'num' ? 'open' : 'close']: action.bracket } : input;
    case 'infinity':
      return interval ? { ...input, [field]: field === 'num' ? '-∞' : '∞' } : input;
    case 'backspace':
      if (value.endsWith('∞')) return { ...input, [field]: '' };
      if (value !== '') return { ...input, [field]: value.slice(0, -1) };
      if (interval && input[field === 'num' ? 'open' : 'close'] !== null) return { ...input, [field === 'num' ? 'open' : 'close']: null };
      return field === 'den' ? { ...input, active: 'num' } : input;
    case 'clear':
      return { ...input, num: '', den: '', open: null, close: null, active: 'num' };
    default:
      return input;
  }
}

/** Gemischte Zahl (AF18): Vorzeichen vor der ganzen Zahl, drei Ziffernfelder; die Bruchtaste schaltet auf einen reinen Bruch um. */
function applyMixed(input: AnswerInput, action: KeyAction): AnswerInput {
  const felder: readonly FieldId[] = input.template ? ['num', 'den'] : ['whole', 'num', 'den'];
  const i = felder.indexOf(input.active);
  switch (action.type) {
    case 'char': {
      if (action.ch === '-') return { ...input, negative: !input.negative };
      if (action.ch.length !== 1 || action.ch < '0' || action.ch > '9' || input[input.active].length >= MIXED_FIELD_MAX) return input;
      return { ...input, [input.active]: input[input.active] + action.ch };
    }
    case 'fraction':
      return input.template ? { ...input, template: false, active: 'whole' } : { ...input, template: true, whole: '', active: 'num' };
    case 'field':
      return felder.includes(action.field) ? { ...input, active: action.field } : input;
    case 'step':
      return { ...input, active: felder[Math.min(felder.length - 1, Math.max(0, i + action.delta))]! };
    case 'backspace':
      if (input[input.active] !== '') return { ...input, [input.active]: input[input.active].slice(0, -1) };
      if (i > 0) return { ...input, active: felder[i - 1]! };
      return input.negative ? { ...input, negative: false } : input;
    case 'clear':
      return { ...input, negative: false, template: false, whole: '', num: '', den: '', active: 'whole' };
    default:
      return input;
  }
}

/** Mehrere Felder (AF08): jedes Feld nimmt Vorzeichen und Komma an. */
function applyCells(input: AnswerInput, action: KeyAction): AnswerInput {
  const n = input.cells.length;
  const i = input.cell;
  const wert = input.cells[i] ?? '';
  const setze = (neu: string): AnswerInput => ({ ...input, cells: input.cells.map((c, k) => (k === i ? neu : c)) });
  switch (action.type) {
    case 'char':
      return action.ch !== '-' && wert.length >= CELL_MAX ? input : setze(appendDecimalChar(wert, action.ch));
    case 'step':
      return { ...input, cell: Math.min(n - 1, Math.max(0, i + action.delta)) };
    case 'cell':
      return action.index >= 0 && action.index < n ? { ...input, cell: action.index } : input;
    case 'backspace':
      return wert !== '' ? setze(wert.slice(0, -1)) : { ...input, cell: Math.max(0, i - 1) };
    case 'clear':
      return { ...input, cells: input.cells.map(() => ''), cell: 0 };
    default:
      return input;
  }
}

/** Lücken einer Begründung (AF19c): Ein Baustein füllt die aktive Lücke und steht nur an einer Stelle; danach folgt die nächste leere Lücke. */
function applyGaps(input: AnswerInput, action: KeyAction): AnswerInput {
  if (action.type === 'char') return input;
  if (action.type === 'backspace' && input.cells[input.cell] !== '') return { ...input, cells: input.cells.map((c, k) => (k === input.cell ? '' : c)) };
  if (action.type !== 'pick') return applyCells(input, action);
  // Erneutes Antippen eines verwendeten Bausteins nimmt ihn aus seiner Lücke.
  const alt = input.cells.indexOf(action.id);
  if (alt >= 0) return { ...input, cells: input.cells.map((c, k) => (k === alt ? '' : c)), cell: alt };
  const cells = input.cells.map((c, k) => (k === input.cell ? action.id : c));
  const n = cells.length;
  const naechste = cells.map((_, k) => (input.cell + 1 + k) % n).find((k) => cells[k] === '');
  return { ...input, cells, cell: naechste ?? input.cell };
}

/** Schritte ordnen (AF09) und Gitterpunkte setzen (AF07): erneutes Antippen nimmt die Wahl zurück. */
function applyPicks(input: AnswerInput, action: KeyAction): AnswerInput {
  switch (action.type) {
    case 'pick': {
      if (input.picks.includes(action.id)) return { ...input, picks: input.picks.filter((p) => p !== action.id) };
      const picks = [...input.picks, action.id];
      // Beim Gitter ersetzt ein weiterer Punkt den ältesten, sobald alle gesetzt sind.
      return { ...input, picks: action.max === undefined ? picks : picks.slice(-action.max) };
    }
    case 'backspace':
      return { ...input, picks: input.picks.slice(0, -1) };
    case 'clear':
      return { ...input, picks: [] };
    default:
      return input;
  }
}

/** Wendet eine Tasteneingabe an. Unzulässige Zeichen werden ignoriert; es entsteht immer ein neuer Zustand. */
export function applyKey(input: AnswerInput, answerType: AnswerType, action: KeyAction): AnswerInput {
  if (answerType === 'single_choice') return input;
  if (answerType === 'fraction') return applyFraction(input, action);
  if (answerType === 'pair' || answerType === 'interval') return applyTwoFields(input, answerType === 'interval', action);
  if (answerType === 'mixed') return applyMixed(input, action);
  if (answerType === 'fields') return applyCells(input, action);
  if (answerType === 'gaps') return applyGaps(input, action);
  if (answerType === 'order' || answerType === 'grid') return applyPicks(input, action);
  if (answerType === 'solution_set') {
    if (action.type === 'empty_set') return { ...input, text: input.text === EMPTY_SET ? '' : EMPTY_SET };
    if (input.text === EMPTY_SET && (action.type === 'char' || action.type === 'backspace')) input = { ...input, text: '' };
  }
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
  if (key === 'Backspace') return { type: 'backspace' };
  if (key === 'Delete') return { type: 'clear' };
  if (answerType === 'order' || answerType === 'grid') return null;
  if (answerType === 'gaps') {
    // Bausteine tragen Buchstaben; Pfeiltasten wechseln die Lücke.
    if (/^[a-h]$/i.test(key)) return { type: 'pick', id: key.toUpperCase() };
    if (key === 'ArrowLeft' || key === 'ArrowUp') return { type: 'step', delta: -1 };
    if (key === 'ArrowRight' || key === 'ArrowDown') return { type: 'step', delta: 1 };
    return null;
  }
  if (key.length === 1 && key >= '0' && key <= '9') return { type: 'char', ch: key };
  if (key === '-' || key === '−') return { type: 'char', ch: '-' };
  // Dezimalpunkt und -komma sind laut Validierungsvertrag gleichwertig; das Feld zeigt einheitlich das Komma.
  if ((key === ',' || key === '.') && answerType !== 'fraction' && answerType !== 'mixed') return { type: 'char', ch: ',' };
  if (key === '/' && answerType === 'fraction') return { type: 'fraction' };
  // Gemischte Zahl: „/“ geht wie beim Schreiben ins nächste Feld.
  if (key === '/' && answerType === 'mixed') return { type: 'step', delta: 1 };
  if ((key === 'l' || key === 'L') && answerType === 'solution_set') return { type: 'empty_set' };
  if (answerType === 'mixed' || answerType === 'fields') {
    if (key === 'ArrowLeft' || key === 'ArrowUp') return { type: 'step', delta: -1 };
    if (key === 'ArrowRight' || key === 'ArrowDown' || key === ';') return { type: 'step', delta: 1 };
    return null;
  }
  if (answerType === 'solution_set') return null;
  if (answerType === 'interval') {
    if (key === '[' || key === ']') return { type: 'bracket', bracket: key };
    if (key === 'u' || key === 'U') return { type: 'infinity' };
  }
  if ((key === ';' && answerType === 'interval') || ((key === '|' || key === ';') && answerType === 'pair')) return { type: 'field', field: 'den' };
  if (answerType !== 'number') {
    if (key === 'ArrowLeft' || key === 'ArrowUp') return { type: 'field', field: 'num' };
    if (key === 'ArrowRight' || key === 'ArrowDown') return { type: 'field', field: 'den' };
  }
  return null;
}

/**
 * Eingabe im Validatorformat (number: Text; fraction: ganze Zahl „[-]Zahl“ oder Bruch „[-]Zähler/Nenner“;
 * pair: „x|y“; interval: „[a;b]“; single_choice: Antwort-ID); '' = keine Eingabe. Eine unvollständige Bruchvorlage wird als „Zähler/Nenner“ mit
 * leerem Teil übergeben, damit der Validator einen Hinweis gibt (ungültige Eingabe, kein Fehlversuch).
 */
export function serialize(input: AnswerInput, answerType: AnswerType): string {
  if (answerType === 'single_choice') return input.choice ?? '';
  if (answerType === 'number' || answerType === 'solution_set') return input.text;
  if (answerType === 'mixed') {
    if (input.whole === '' && input.num === '' && input.den === '') return '';
    const vz = input.negative ? '-' : '';
    return input.template ? `${vz}${input.num}/${input.den}` : `${vz}${input.whole}|${input.num}|${input.den}`;
  }
  if (answerType === 'fields') return input.cells.length === 0 || input.cells.includes('') ? '' : input.cells.join(';');
  if (answerType === 'gaps') return input.cells.length === 0 || input.cells.includes('') ? '' : input.cells.join(',');
  if (answerType === 'order') return input.picks.join(',');
  if (answerType === 'grid') return input.picks.join(';');
  // Zahlenpaar und Intervall: erst vollständig prüfbar, fehlende Teile lassen die Prüftaste gesperrt.
  if (answerType === 'pair') return input.num === '' || input.den === '' ? '' : `${input.num}|${input.den}`;
  if (answerType === 'interval') {
    return input.open === null || input.close === null || input.num === '' || input.den === '' ? '' : `${input.open}${input.num};${input.den}${input.close}`;
  }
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
 * - Jahrgangsstufen 7 bis 9 (M07-…, M08-…, M09-…) und Grundwissenskatalog (M05-GW-…, M06-GW-…): Formel, sofern die Option eine hat, sonst Text;
 * - alle weiteren Generatoren (M05-GRO-01, M06-PROP-03, künftige): vollständiger Text.
 * Gilt für alle Optionen einer Aufgabe gleich, damit die Darstellung nicht auf die richtige Antwort schließen lässt.
 */
export function choiceMode(generatorId: string, variant: string): ChoiceMode {
  if (/^M0([789]-|[56]-GW-)/.test(generatorId)) return 'formula';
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
