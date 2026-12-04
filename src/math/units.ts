// Zentrale Umrechnungstabelle der Größen (P2.2.2, Lernbereich 4 Jahrgangsstufe 5).
//
// Bewusst klein: nur die Größenarten und Einheiten, die dieses Paket braucht.
// Grundlage: Grundlegende Inhalte Mathematik 5 (Stand 23.04.2025), Abschnitt
// „Größen und Maßstab“, S. 6–7. Jede Einheit hat einen ganzzahligen Faktor
// bezogen auf die kleinste Einheit ihrer Größenart; Umrechnungen laufen deshalb
// ausschließlich über exakte ganzzahlige Verhältnisse (keine Gleitkommazahlen).
//
// Nicht enthalten: Kalenderjahr und Monat (unterschiedlich lange Zeiträume,
// laut Entwicklungsauftrag ausgeschlossen), Deziliter und Zentiliter des
// Hohlmaßes (projektseitig auf hl, l und ml begrenzt, siehe DECISIONS.md).

import type { Rational } from './types';
import { div, makeRational, mul } from './rational';
import { formatDecimalFromRational } from './formatting';

/** Größenarten des Lernbereichs 4. */
export type QuantityKind = 'geld' | 'masse' | 'laenge' | 'zeit' | 'hohlmass';

export interface UnitDefinition {
  readonly symbol: string;
  readonly name: string;
  readonly kind: QuantityKind;
  /** Ganzzahliger Faktor bezogen auf die kleinste Einheit der Größenart. */
  readonly factor: number;
}

const UNIT_LIST: readonly UnitDefinition[] = [
  { symbol: 'ct', name: 'Cent', kind: 'geld', factor: 1 },
  { symbol: '€', name: 'Euro', kind: 'geld', factor: 100 },
  { symbol: 'mg', name: 'Milligramm', kind: 'masse', factor: 1 },
  { symbol: 'g', name: 'Gramm', kind: 'masse', factor: 1000 },
  { symbol: 'kg', name: 'Kilogramm', kind: 'masse', factor: 1_000_000 },
  { symbol: 't', name: 'Tonne', kind: 'masse', factor: 1_000_000_000 },
  { symbol: 'mm', name: 'Millimeter', kind: 'laenge', factor: 1 },
  { symbol: 'cm', name: 'Zentimeter', kind: 'laenge', factor: 10 },
  { symbol: 'dm', name: 'Dezimeter', kind: 'laenge', factor: 100 },
  { symbol: 'm', name: 'Meter', kind: 'laenge', factor: 1000 },
  { symbol: 'km', name: 'Kilometer', kind: 'laenge', factor: 1_000_000 },
  { symbol: 's', name: 'Sekunde', kind: 'zeit', factor: 1 },
  { symbol: 'min', name: 'Minute', kind: 'zeit', factor: 60 },
  { symbol: 'h', name: 'Stunde', kind: 'zeit', factor: 3600 },
  { symbol: 'd', name: 'Tag', kind: 'zeit', factor: 86_400 },
  { symbol: 'ml', name: 'Milliliter', kind: 'hohlmass', factor: 1 },
  { symbol: 'l', name: 'Liter', kind: 'hohlmass', factor: 1000 },
  { symbol: 'hl', name: 'Hektoliter', kind: 'hohlmass', factor: 100_000 },
];

/** Alle Größenarten in fester Reihenfolge. */
export const QUANTITY_KINDS: readonly QuantityKind[] = ['geld', 'masse', 'laenge', 'zeit', 'hohlmass'];

/** Deutsche Bezeichnung einer Größenart (für Aufgabentexte). */
export const QUANTITY_KIND_NAMES: Readonly<Record<QuantityKind, string>> = {
  geld: 'Geld',
  masse: 'Masse',
  laenge: 'Länge',
  zeit: 'Zeit',
  hohlmass: 'Hohlmaß',
};

const BY_SYMBOL: ReadonlyMap<string, UnitDefinition> = new Map(UNIT_LIST.map((u) => [u.symbol, u]));

/** Einheit zu einem Einheitenzeichen; unbekannte Zeichen werfen einen Fehler. */
export function getUnit(symbol: string): UnitDefinition {
  const unit = BY_SYMBOL.get(symbol);
  if (!unit) {
    throw new Error(`Unbekannte Einheit: ${symbol}`);
  }
  return unit;
}

/** Alle Einheiten einer Größenart, aufsteigend nach Faktor. */
export function unitsOf(kind: QuantityKind): readonly UnitDefinition[] {
  return UNIT_LIST.filter((u) => u.kind === kind);
}

export function kindOf(symbol: string): QuantityKind {
  return getUnit(symbol).kind;
}

/**
 * Ganzzahliges Umrechnungsverhältnis kleiner → größer, z. B. g → kg = 1000.
 * Größenartfremde Einheiten werden abgelehnt.
 */
export function conversionFactor(fromSymbol: string, toSymbol: string): number {
  const from = getUnit(fromSymbol);
  const to = getUnit(toSymbol);
  if (from.kind !== to.kind) {
    throw new Error(`Größenarten passen nicht zusammen: ${fromSymbol} und ${toSymbol}`);
  }
  if (from.factor % to.factor !== 0) {
    throw new Error(`Kein ganzzahliges Verhältnis: ${fromSymbol} und ${toSymbol}`);
  }
  return from.factor / to.factor;
}

/**
 * Rechnet einen exakten Wert zwischen zwei Einheiten derselben Größenart um.
 * Ergebnis ist exakt und kanonisch; größenartfremde Einheiten werden abgelehnt.
 */
export function convertQuantity(value: Rational, fromSymbol: string, toSymbol: string): Rational {
  const from = getUnit(fromSymbol);
  const to = getUnit(toSymbol);
  if (from.kind !== to.kind) {
    throw new Error(`Größenarten passen nicht zusammen: ${fromSymbol} und ${toSymbol}`);
  }
  if (from.symbol === to.symbol) {
    return value;
  }
  return div(mul(value, makeRational(from.factor, 1)), makeRational(to.factor, 1));
}

/** Exakte Maßzahl als deutscher Dezimaltext; nicht endliche Dezimalzahlen werfen einen Fehler. */
export function maszzahlText(value: Rational): string {
  const text = formatDecimalFromRational(value);
  if (text === null) {
    throw new Error('Maßzahl ist keine endliche Dezimalzahl.');
  }
  return text;
}

/** Sichtbare Größenangabe „Maßzahl Maßeinheit“ mit Leerzeichen (amtliche Schreibweise). */
export function quantityText(value: Rational, unitSymbol: string): string {
  getUnit(unitSymbol);
  return `${maszzahlText(value)} ${unitSymbol}`;
}

/** KaTeX-Darstellung einer Größenangabe, z. B. „2{,}5\ \text{kg}“. */
export function quantityKatex(value: Rational, unitSymbol: string): string {
  getUnit(unitSymbol);
  return `${maszzahlKatex(value)}\\ \\text{${unitSymbol}}`;
}

/** KaTeX-Darstellung einer Maßzahl (deutsches Dezimalkomma in geschweiften Klammern). */
export function maszzahlKatex(value: Rational): string {
  return maszzahlText(value).replace(',', '{,}');
}
