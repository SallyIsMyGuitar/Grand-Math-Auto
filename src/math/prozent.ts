// Prozentstreifen (P2.2.5 Teil B, M06-PROP-03): Datenvertrag und Prüfung.
//
// Reine, deterministische Funktionen ohne Phaser-, DOM- oder Rendererbezug. Der
// eigenständige SVG-Renderer (src/geometry/svgRenderer.ts) zeichnet dieselben
// Daten; die Layoutmaße stehen hier, damit Datenprüfung und Zeichnung nicht
// auseinanderlaufen können.
//
// Fachlicher Hintergrund: Grundlegende Inhalte Mathematik 6 (Stand 19.04.2024),
// S. 22–23 – Prozentstreifen als Veranschaulichung: der Gesamtstreifen
// entspricht 100 %, die Teilflächen sind proportional zu den Anteilen. Ist der
// Prozentsatz selbst gesucht, wäre eine maßstäbliche Teilfläche die Lösung;
// solche Aufgaben verwenden die schematische Darstellung (gleiche Breiten,
// ausdrücklich als „nicht maßstäblich“ gekennzeichnet) oder verzichten auf den
// Streifen.

import type { ProzentstreifenFigure, Rational } from './types';
import { add, eq, makeRational } from './rational';
import { maszzahlKatex, maszzahlText } from './units';

/** Der Gesamtstreifen entspricht 100 %. */
export const PROZENT_GESAMT = 100;

/** Breite des gezeichneten Streifens in Bildpunkten (Gesamtfigur ≤ 340 px). */
export const PROZENTSTREIFEN_BREITE = 300;
/** Höhe des gezeichneten Streifens in Bildpunkten. */
export const PROZENTSTREIFEN_HOEHE = 36;
/** Schriftgröße der Abschnittsbeschriftung in Bildpunkten. */
export const PROZENTSTREIFEN_SCHRIFT = 13;
/** Anteil der Schriftgröße, den ein Zeichen im Mittel einnimmt (Textbreitenschätzung). */
export const PROZENTSTREIFEN_ZEICHEN_ANTEIL = 0.58;
/** Mindestabstand zweier benachbarter Beschriftungen in Bildpunkten. */
export const PROZENTSTREIFEN_MINDESTABSTAND = 4;
/** Höchstzahl der Abschnitte eines Streifens (Lesbarkeit der Beschriftung). */
export const PROZENTSTREIFEN_MAX_ABSCHNITTE = 6;

const EPS = 1e-9;

/** Geschätzte Textbreite einer Beschriftung in Bildpunkten. */
export function prozentstreifenTextBreite(text: string, groesse: number = PROZENTSTREIFEN_SCHRIFT): number {
  return text.length * groesse * PROZENTSTREIFEN_ZEICHEN_ANTEIL;
}

/** Prozentzahl in Klartext, z. B. „15 %“ (amtliche Schreibweise: Zahl, Leerzeichen, Prozentzeichen). */
export function prozentZahlText(p: Rational): string {
  return `${maszzahlText(p)} %`;
}

/** Prozentzahl in KaTeX, z. B. „15\ \text{%}“ (Prozentzeichen aufrecht wie eine Einheit). */
export function prozentZahlKatex(p: Rational): string {
  return `${maszzahlKatex(p)}\\ \\text{\\%}`;
}

/** Alle Prozentzahlen einer Beschriftung in der Reihenfolge ihres Auftretens. */
export function prozentWerte(text: string): number[] {
  return [...text.matchAll(/(\d+(?:,\d+)?)\s*%/g)].map((treffer) =>
    Number((treffer[1] ?? '0').replace(',', '.')),
  );
}

/** Anteil eines Abschnitts als Prozentzahl (exakt, für Vergleiche). */
function anteilProzent(anteil: Rational): number {
  return (anteil.n * 100) / anteil.d;
}

/** Breiten der Abschnitte in Bildpunkten; schematisch sind alle Abschnitte gleich breit. */
export function prozentstreifenBreiten(figur: ProzentstreifenFigure): number[] {
  const anzahl = figur.abschnitte.length;
  if (anzahl === 0) {
    return [];
  }
  if (figur.darstellung === 'schematisch') {
    return figur.abschnitte.map(() => PROZENTSTREIFEN_BREITE / anzahl);
  }
  return figur.abschnitte.map((abschnitt) => (PROZENTSTREIFEN_BREITE * abschnitt.anteil.n) / abschnitt.anteil.d);
}

/**
 * Prüft die Abbildungsdaten eines Prozentstreifens. Rückgabe: Liste der Befunde;
 * leer bedeutet gültig. Geprüft werden Vollständigkeit (die Abschnitte füllen
 * den Streifen genau aus), eindeutige Markierung der gesuchten Größe, die
 * Übereinstimmung von Beschriftung und Anteil, die Lesbarkeit der Beschriftung
 * sowie der Ausschluss einer verräterischen maßstäblichen Teilfläche.
 */
export function pruefeProzentstreifenFigur(figur: ProzentstreifenFigure): string[] {
  const befunde: string[] = [];
  const abschnitte = figur.abschnitte;
  if (abschnitte.length === 0) {
    befunde.push('Prozentstreifen ohne Abschnitt.');
    return befunde;
  }
  if (abschnitte.length > PROZENTSTREIFEN_MAX_ABSCHNITTE) {
    befunde.push(`Prozentstreifen mit mehr als ${PROZENTSTREIFEN_MAX_ABSCHNITTE} Abschnitten.`);
  }
  let summe: Rational = makeRational(0, 1);
  abschnitte.forEach((abschnitt, index) => {
    const name = `Abschnitt ${index + 1}`;
    const anteil = abschnitt.anteil;
    if (!(anteil.d > 0) || !(anteil.n > 0)) {
      befunde.push(`${name}: Anteil muss positiv sein.`);
      return;
    }
    if (anteil.n > anteil.d) {
      befunde.push(`${name}: Anteil ist größer als das Ganze.`);
    }
    summe = add(summe, anteil);
    if (abschnitt.beschriftung.trim().length === 0) {
      befunde.push(`${name}: Beschriftung fehlt.`);
    }
    if (abschnitt.gesucht && !abschnitt.beschriftung.includes('?')) {
      befunde.push(`${name}: gesuchter Abschnitt ohne Fragezeichen.`);
    }
    if (!abschnitt.gesucht && abschnitt.beschriftung.includes('?')) {
      befunde.push(`${name}: Fragezeichen in einem bekannten Abschnitt.`);
    }
    for (const wert of prozentWerte(abschnitt.beschriftung)) {
      if (Math.abs(wert - anteilProzent(anteil)) > EPS) {
        befunde.push(
          `${name}: Beschriftung „${abschnitt.beschriftung}“ passt nicht zum Anteil ${anteilProzent(anteil)} %.`,
        );
      }
    }
    if (prozentstreifenTextBreite(abschnitt.beschriftung) > PROZENTSTREIFEN_BREITE) {
      befunde.push(`${name}: Beschriftung ist breiter als der ganze Streifen.`);
    }
  });
  if (!eq(summe, makeRational(1, 1))) {
    befunde.push('Die Abschnitte füllen den Gesamtstreifen nicht genau aus (Summe der Anteile ≠ 1).');
  }
  const gesucht = abschnitte.filter((abschnitt) => abschnitt.gesucht).length;
  if (gesucht > 1) {
    befunde.push('Mehr als ein gesuchter Abschnitt.');
  }
  const gesamt = figur.gesamtBeschriftung;
  const gesamtProzent = prozentWerte(gesamt);
  if (gesamtProzent.length === 0 || Math.abs((gesamtProzent[0] as number) - PROZENT_GESAMT) > EPS) {
    befunde.push('Die Gesamtbeschriftung beginnt nicht mit 100 %.');
  }
  const gesamtGesucht = gesamt.includes('?');
  if (gesucht === 0 && !gesamtGesucht) {
    befunde.push('Keine gesuchte Größe markiert.');
  }
  if (gesucht > 0 && gesamtGesucht) {
    befunde.push('Gesuchte Größe doppelt markiert.');
  }
  if (figur.darstellung === 'massstaeblich' && gesucht > 0) {
    for (const abschnitt of abschnitte.filter((eintrag) => eintrag.gesucht)) {
      if (prozentWerte(abschnitt.beschriftung).length === 0) {
        befunde.push(
          `Maßstäblicher Streifen mit gesuchtem Abschnitt „${abschnitt.beschriftung}“ ohne Prozentangabe: Die Fläche würde die Lösung verraten.`,
        );
      }
    }
  }
  return befunde;
}
