// Strukturierte Eingabeformen des Grundwissenskatalogs (GK-1): Hilfen, die mehrere Module gemeinsam brauchen.
// Reine Funktionen ohne DOM. Bewertet wird ausschließlich in validation.ts.

import type { Eingabe, FeldTeil } from './types';

/** Wendet Textregeln (Malpunkt, Tausendergliederung) auf alle sichtbaren Bestandteile einer Eingabestruktur an. */
export function mapEingabe(e: Eingabe, text: (s: string) => string, formel: (s: string) => string): Eingabe {
  if (e.art === 'felder') {
    const teil = (t: FeldTeil): FeldTeil => ('formel' in t ? { formel: formel(t.formel) } : 'text' in t ? { text: text(t.text) } : t);
    return { ...e, zeilen: e.zeilen.map((z) => z.map(teil)) };
  }
  if (e.art === 'reihenfolge') {
    return { ...e, schritte: e.schritte.map((s) => ({ ...s, text: text(s.text), ...(s.formel ? { formel: formel(s.formel) } : {}) })) };
  }
  return e;
}

/** Sichtbarer Teil der Eingabestruktur für den Fingerprint; Lösungen und Akzeptanzregeln gehören nicht dazu. */
export function sichtbareEingabe(e: Eingabe | null | undefined): unknown {
  if (e === null || e === undefined) return undefined;
  if (e.art === 'felder') return { art: e.art, zeilen: e.zeilen };
  if (e.art === 'reihenfolge') return { art: e.art, schritte: e.schritte };
  return undefined;
}
