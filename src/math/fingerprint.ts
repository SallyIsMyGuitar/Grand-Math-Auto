// Inhaltsbezogener Aufgabenfingerprint (P2.2.1.1).
//
// Identifiziert den dem Schüler tatsächlich präsentierten Aufgabeninhalt und die
// geforderte Antwortform: Aufgabentext, Aufgabenausdruck (KaTeX), Abbildungsdaten,
// Antworttyp, Darstellungsform, Zielnenner und – bei Single-Choice-Aufgaben – die
// präsentierten Antwortmöglichkeiten.
// NICHT enthalten: Seed, Generator-ID, Schwierigkeitsstufe, interne Variantenbezeichnung,
// Hinweise, Musterlösung, Kennungen der richtigen Antwort (nur Anzeigetexte und deren
// Reihenfolge zählen). Keine symbolische Äquivalenzprüfung: „3 + 5“ und „5 + 3“
// sind verschiedene Aufgaben. Hash: FNV-ähnlich über der kanonischen JSON-Darstellung
// (Objektschlüssel sortiert), 16 Hex-Zeichen.

import type { AnswerChoice, Eingabe, TaskFigure } from './types';
import { sichtbareEingabe } from './eingabe';
import { makeRational } from './rational';

export interface FingerprintContent {
  readonly prompt: string;
  readonly promptFormula: string | null;
  readonly figure: TaskFigure | null;
  readonly answerType: string;
  readonly requiredForm: string;
  readonly targetDenominator: number | null;
  /**
   * Antwortmöglichkeiten in Präsentationsreihenfolge (sonst null). Zulässig sind
   * Anzeigetexte oder vollständige Antwortmöglichkeiten. In den Hash gehen die
   * Anzeigetexte ein; außerdem die mathematische Formel (`formula`) genau dann,
   * wenn eine Antwortmöglichkeit sie trägt (P2.2.4). Antwortmöglichkeiten ohne
   * `formula` fließen unverändert nur über ihren Anzeigetext ein – alle
   * bisherigen Fingerprints bleiben dadurch unverändert (kein pauschales
   * neues Null-Feld). Ein fehlendes Feld zählt wie null.
   */
  readonly choices?:
    | readonly (string | AnswerChoice | { readonly text: string; readonly formula: string })[]
    | null;
  /** Eingabestruktur (GK-1); nur ihr sichtbarer Teil geht in den Hash ein, und nur, wenn es ihn gibt. */
  readonly eingabe?: Eingabe | null;
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    // Prototypfreies Objekt: auch ein Schlüssel „__proto__“ bleibt ein gewöhnlicher Schlüssel.
    const result: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
    for (const key of Object.keys(record).sort()) {
      result[key] = canonicalize(record[key]);
    }
    return result;
  }
  return value;
}

/**
 * Feldauswahl des Fingerprints: AUSSCHLIESSLICH der präsentierte Aufgabeninhalt.
 * Zusätzliche Eigenschaften des übergebenen Objekts (z. B. seed, variant,
 * Lösung, gespeicherter Fingerprint einer vollständigen MathTask) dürfen
 * nicht in den Hash einfließen – daher explizite Auswahl statt Typ-Annahme.
 */
function choiceTexts(
  choices:
    | readonly (string | AnswerChoice | { readonly text: string; readonly formula: string })[]
    | null
    | undefined,
): readonly unknown[] | null {
  if (choices === null || choices === undefined) {
    return null;
  }
  return choices.map((choice) => {
    if (typeof choice === 'string') {
      return choice;
    }
    if ('figure' in choice && choice.figure !== undefined) {
      return { text: choice.text, figure: choice.figure };
    }
    if (choice.formula !== undefined && choice.formula !== null) {
      return { text: choice.text, formula: choice.formula };
    }
    return choice.text;
  });
}

/**
 * Normalisierung nicht präsentierter Abbildungsdaten (K07): Bei einem schematischen
 * Prozentstreifen sind alle Abschnitte gleich breit gezeichnet; der Datenwert `anteil` ist
 * dann nicht sichtbar und geht nur als gleicher Anteil 1/n in den Fingerprint ein.
 * Beschriftungen, Darstellungsart, Gesuchtkennzeichen und bei maßstäblichen Streifen
 * die Anteile (sichtbare Breiten) bleiben unverändert. Alle übrigen Abbildungen
 * werden nicht angefasst – bisherige Fingerprints ändern sich dadurch nicht.
 */
function praesentierteFigur(figure: TaskFigure | null): TaskFigure | null {
  if (figure !== null && figure.kind === 'prozentstreifen' && figure.darstellung === 'schematisch') {
    const gleicherAnteil = makeRational(1, figure.abschnitte.length);
    return {
      ...figure,
      abschnitte: figure.abschnitte.map((abschnitt) => ({ ...abschnitt, anteil: gleicherAnteil })),
    };
  }
  return figure;
}

function pickContent(content: FingerprintContent): Record<string, unknown> {
  const eingabe = sichtbareEingabe(content.eingabe);
  return {
    prompt: content.prompt,
    promptFormula: content.promptFormula,
    figure: praesentierteFigur(content.figure),
    answerType: content.answerType,
    requiredForm: content.requiredForm,
    targetDenominator: content.targetDenominator,
    choices: choiceTexts(content.choices),
    ...(eingabe === undefined ? {} : { eingabe }),
  };
}

/** Kanonische JSON-Darstellung des Aufgabeninhalts (nur die sieben Inhaltsfelder, Schlüsselreihenfolge sortiert). */
export function canonicalContentJson(content: FingerprintContent): string {
  return JSON.stringify(canonicalize(pickContent(content)));
}

export function taskFingerprint(content: FingerprintContent): string {
  const json = canonicalContentJson(content);
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < json.length; i++) {
    h1 ^= json.charCodeAt(i);
    h1 = Math.imul(h1, 16777619);
    h2 = (h2 + json.charCodeAt(i) * (i + 1)) | 0;
    h2 = Math.imul(h2 ^ (h2 >>> 13), 1274126177);
  }
  const hex = (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
  return hex.toUpperCase();
}
