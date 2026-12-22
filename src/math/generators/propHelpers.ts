// Gemeinsame Bausteine der Proportionalitäts-Generatoren (P2.2.5, M06-PROP-01/02).
//
// Fachliche Grundlage: Grundlegende Inhalte Mathematik 6 (Stand 19.04.2024),
// S. 21–22: verhältnis- bzw. quotientengleiche Zuordnungen, Proportionalitäts-
// faktor k = P : W, Ursprungshalbgerade, Dreisatz und Verhältnisgleichung.
// Schreibweisen nach dem Zeichenkatalog (≙ „entspricht“, echter Bruchstrich,
// deutsches Dezimalkomma).

import type { Rational, SolutionStep } from '../types';
import { div, fromInteger } from '../rational';
import { maszzahlKatex, maszzahlText, quantityKatex } from '../units';
import { geldText } from './groHelpers';

/** Themen-ID des Lernbereichs 6 „Direkte Proportionalität“ (Jahrgangsstufe 6). */
export const PROP_TOPIC_ID = 'RS-M6-LB6';

/** Dreisatzzeichen „entspricht“ (Zeichenkatalog S. 3, KaTeX). */
export const ENTSPRICHT = '\\;\\widehat{=}\\;';

/** Zahl ohne Einheit in Klartext (deutsches Dezimalkomma, ohne überflüssige Nullen). */
export function zahlText(wert: Rational): string {
  return maszzahlText(wert);
}

/** Zahl ohne Einheit in KaTeX (Dezimalkomma in geschweiften Klammern). */
export function zahlKatex(wert: Rational): string {
  return maszzahlKatex(wert);
}

/** Geldbetrag in Klartext mit zwei Nachkommastellen und Eurozeichen. */
export function euroText(wert: Rational): string {
  return `${geldText(wert)} €`;
}

/** Geldbetrag in KaTeX mit zwei Nachkommastellen und aufrechtem Eurozeichen. */
export function euroKatex(wert: Rational): string {
  return `${geldText(wert).replace(',', '{,}')}\\ \\text{€}`;
}

/** Größenangabe in Klartext; Geldbeträge stets mit zwei Nachkommastellen. */
export function angabeText(wert: Rational, einheit: string): string {
  return einheit === '€' ? euroText(wert) : `${zahlText(wert)} ${einheit}`;
}

/** Größenangabe in KaTeX; Geldbeträge stets mit zwei Nachkommastellen. */
export function angabeKatex(wert: Rational, einheit: string): string {
  return einheit === '€' ? euroKatex(wert) : quantityKatex(wert, einheit);
}

/** Wert einer Einheit beim Dreisatz (Division durch die Anzahl > 0). */
export function wertJeEinheit(gesamt: Rational, anzahl: number): Rational {
  return div(gesamt, fromInteger(anzahl));
}

/** Dreisatzzeile „a <Zählwort> ≙ b Betrag“ in KaTeX. */
export function dreisatzZeile(
  anzahl: number,
  betrag: Rational,
  zaehlwort: string,
  einheit: string,
): string {
  return `${anzahl}\\ \\text{${zaehlwort}}${ENTSPRICHT}${angabeKatex(betrag, einheit)}`;
}

/**
 * Vollständiger Dreisatz als Musterlösung: gegebene Zeile, Herunterrechnen auf
 * eine Einheit, Hochrechnen auf die gesuchte Anzahl, Antwortsatz.
 */
export function dreisatzLoesung(input: {
  readonly anzahl1: number;
  readonly betrag1: Rational;
  readonly anzahl2: number;
  readonly betrag2: Rational;
  readonly singular: string;
  readonly plural: string;
  readonly einheit: string;
  readonly antwort: string;
}): SolutionStep[] {
  const je = wertJeEinheit(input.betrag1, input.anzahl1);
  return [
    {
      text: 'Gegeben:',
      formula: `${input.anzahl1}\\ \\text{${input.plural}}${ENTSPRICHT}${angabeKatex(input.betrag1, input.einheit)}`,
    },
    {
      text: `Beide Seiten durch ${input.anzahl1} teilen, um den Wert für 1 ${input.singular} zu erhalten:`,
      formula: `1\\ \\text{${input.singular}}${ENTSPRICHT}${angabeKatex(je, input.einheit)}`,
    },
    {
      text: `Beide Seiten mit ${input.anzahl2} vervielfachen:`,
      formula: `${input.anzahl2}\\ \\text{${input.plural}}${ENTSPRICHT}${angabeKatex(input.betrag2, input.einheit)}`,
    },
    { text: input.antwort, formula: null },
  ];
}

/** Quotient y : x als Proportionalitätsfaktor (x ≠ 0 vorausgesetzt). */
export function quotient(y: Rational, x: number): Rational {
  return div(y, fromInteger(x));
}
