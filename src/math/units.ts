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
// Hohlmaßes (projektseitig auf hℓ, ℓ und mℓ begrenzt, siehe DECISIONS.md;
// Ergänzung nach E-04/Q15 offen).
//
// Literzeichen (Q15, E-03f, MB-2): verbindlich ist das geschwungene ℓ (U+2113) mit mℓ und hℓ, in Klartext
// unmittelbar, in KaTeX über `\ell` (siehe `unitTex`), weil KaTeX das Zeichen in `\text{}` nicht kennt.

import type { Rational } from './types';
import { reduceExact } from './rational';
import { formatDecimalFromRational } from './formatting';

/** Größenarten des Lernbereichs 4. */
export type QuantityKind = 'geld' | 'masse' | 'laenge' | 'zeit' | 'hohlmass';

/** Alle Größenarten der Einheitentabelle: Lernbereich 4 und – seit P2.2.3 – der Flächeninhalt (M5-LB5, M6-LB3). */
export type UnitKind = QuantityKind | 'flaeche';

export interface UnitDefinition {
  readonly symbol: string;
  readonly name: string;
  /** Dativ Plural für Sätze wie „in Kilometern“ (keine allgemeine Flexion, nur diese Tabelle). */
  readonly dativ: string;
  readonly kind: UnitKind;
  /** Ganzzahliger Faktor bezogen auf die kleinste Einheit der Größenart. */
  readonly factor: number;
}

const UNIT_LIST: readonly UnitDefinition[] = [
  { symbol: 'ct', name: 'Cent', dativ: 'Cent', kind: 'geld', factor: 1 },
  { symbol: '€', name: 'Euro', dativ: 'Euro', kind: 'geld', factor: 100 },
  { symbol: 'mg', name: 'Milligramm', dativ: 'Milligramm', kind: 'masse', factor: 1 },
  { symbol: 'g', name: 'Gramm', dativ: 'Gramm', kind: 'masse', factor: 1000 },
  { symbol: 'kg', name: 'Kilogramm', dativ: 'Kilogramm', kind: 'masse', factor: 1_000_000 },
  { symbol: 't', name: 'Tonne', dativ: 'Tonnen', kind: 'masse', factor: 1_000_000_000 },
  { symbol: 'mm', name: 'Millimeter', dativ: 'Millimetern', kind: 'laenge', factor: 1 },
  { symbol: 'cm', name: 'Zentimeter', dativ: 'Zentimetern', kind: 'laenge', factor: 10 },
  { symbol: 'dm', name: 'Dezimeter', dativ: 'Dezimetern', kind: 'laenge', factor: 100 },
  { symbol: 'm', name: 'Meter', dativ: 'Metern', kind: 'laenge', factor: 1000 },
  { symbol: 'km', name: 'Kilometer', dativ: 'Kilometern', kind: 'laenge', factor: 1_000_000 },
  { symbol: 's', name: 'Sekunde', dativ: 'Sekunden', kind: 'zeit', factor: 1 },
  { symbol: 'min', name: 'Minute', dativ: 'Minuten', kind: 'zeit', factor: 60 },
  { symbol: 'h', name: 'Stunde', dativ: 'Stunden', kind: 'zeit', factor: 3600 },
  { symbol: 'd', name: 'Tag', dativ: 'Tagen', kind: 'zeit', factor: 86_400 },
  { symbol: 'mℓ', name: 'Milliliter', dativ: 'Millilitern', kind: 'hohlmass', factor: 1 },
  { symbol: 'ℓ', name: 'Liter', dativ: 'Litern', kind: 'hohlmass', factor: 1000 },
  { symbol: 'hℓ', name: 'Hektoliter', dativ: 'Hektolitern', kind: 'hohlmass', factor: 100_000 },
  // Flächeninhalt (P2.2.3): Bezugseinheit mm²; benachbarte Einheiten unterscheiden sich um den Faktor 100.
  // 1 km² = 10^12 mm² ist größer als die Rational-Grenze 10^9; Umrechnungen laufen deshalb über BigInt
  // (siehe convertQuantity), der Faktor selbst wird nie als Rational gebildet.
  { symbol: 'mm²', name: 'Quadratmillimeter', dativ: 'Quadratmillimetern', kind: 'flaeche', factor: 1 },
  { symbol: 'cm²', name: 'Quadratzentimeter', dativ: 'Quadratzentimetern', kind: 'flaeche', factor: 100 },
  { symbol: 'dm²', name: 'Quadratdezimeter', dativ: 'Quadratdezimetern', kind: 'flaeche', factor: 10_000 },
  { symbol: 'm²', name: 'Quadratmeter', dativ: 'Quadratmetern', kind: 'flaeche', factor: 1_000_000 },
  { symbol: 'a', name: 'Ar', dativ: 'Ar', kind: 'flaeche', factor: 100_000_000 },
  { symbol: 'ha', name: 'Hektar', dativ: 'Hektar', kind: 'flaeche', factor: 10_000_000_000 },
  { symbol: 'km²', name: 'Quadratkilometer', dativ: 'Quadratkilometern', kind: 'flaeche', factor: 1_000_000_000_000 },
];

/** Größenarten des Lernbereichs 4 in fester Reihenfolge (ohne Flächeninhalt; bestehende Generatoren ziehen daraus). */
export const QUANTITY_KINDS: readonly QuantityKind[] = ['geld', 'masse', 'laenge', 'zeit', 'hohlmass'];

/** Deutsche Bezeichnung einer Größenart (für Aufgabentexte). */
export const QUANTITY_KIND_NAMES: Readonly<Record<UnitKind, string>> = {
  flaeche: 'Flächeninhalt',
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

/** Einheitenname im Dativ Plural mit Zeichen, z. B. „Kilometern (km)“ (für „Gib das Ergebnis in … an“). */
export function unitInText(symbol: string): string {
  return `${getUnit(symbol).dativ} (${symbol})`;
}

/**
 * Einheitenname im Akkusativ der Mehrzahl mit Zeichen (für „in … umrechnen“): „Kilometer (km)“, „Sekunden (s)“,
 * „Tonnen (t)“, „Tage (d)“.
 */
export function unitIntoText(symbol: string): string {
  const { name, dativ } = getUnit(symbol);
  const mehrzahl = name.endsWith('e') ? dativ : name === 'Tag' ? 'Tage' : name;
  return `${mehrzahl} (${symbol})`;
}

/** Alle Einheiten einer Größenart, aufsteigend nach Faktor. */
export function unitsOf(kind: UnitKind): readonly UnitDefinition[] {
  return UNIT_LIST.filter((u) => u.kind === kind);
}

export function kindOf(symbol: string): UnitKind {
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
  // Exakte BigInt-Rechnung: value · (from.factor / to.factor), erst NACH der Kürzung gegen die
  // Rational-Grenzen geprüft. Der Faktor allein darf größer als 10^9 sein (km² → mm²: 10^12),
  // solange das gekürzte Ergebnis darstellbar ist (1000 mm² = 1/10^9 km²). Nicht darstellbare
  // Ergebnisse führen zu einem kontrollierten Fehler, nie zu einem gerundeten Wert.
  return reduceExact(
    BigInt(value.n) * BigInt(from.factor),
    BigInt(value.d) * BigInt(to.factor),
  );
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
  return `${maszzahlKatex(value)}\\ ${unitKatex(unitSymbol)}`;
}

/** Literzeichen (Q15). */
export const LITER = 'ℓ';

/**
 * KaTeX-Darstellung eines beliebigen Einheiten- oder Zählworts ohne Tabellenprüfung: aufrecht in `\text{}`; das
 * Literzeichen ℓ als `\ell` (Q15), Vorsätze aufrecht davor (mℓ → `\text{m}\ell`).
 */
export function unitTex(word: string): string {
  if (!word.includes(LITER)) return `\\text{${word}}`;
  return word
    .split(LITER)
    .map((part) => (part === '' ? '' : `\\text{${part}}`))
    .join('\\ell ')
    .trim();
}

/** KaTeX-Darstellung eines Einheitenzeichens, aufrecht; Flächeneinheiten mit Hochstellung (z. B. cm² als text-cm hoch 2). */
export function unitKatex(unitSymbol: string): string {
  getUnit(unitSymbol);
  const base = unitSymbol.replace('²', '');
  return base === unitSymbol ? unitTex(unitSymbol) : `\\text{${base}}^{2}`;
}

/** KaTeX-Darstellung einer Maßzahl (deutsches Dezimalkomma in geschweiften Klammern). */
export function maszzahlKatex(value: Rational): string {
  return maszzahlText(value).replace(',', '{,}');
}
