// Strukturierte Eingabeformen des Grundwissenskatalogs (GK-1): Hilfen, die mehrere Module gemeinsam brauchen.
// Reine Funktionen ohne DOM. Bewertet wird ausschließlich in validation.ts.

import type { Eingabe, FeldTeil } from './types';

/** Wendet Textregeln (Malpunkt, Tausendergliederung) auf alle sichtbaren Bestandteile einer Eingabestruktur an. */
export function mapEingabe(e: Eingabe, text: (s: string) => string, formel: (s: string) => string): Eingabe {
  const teil = (t: FeldTeil): FeldTeil => ('formel' in t ? { formel: formel(t.formel) } : 'text' in t ? { text: text(t.text) } : t);
  const karte = <T extends { readonly text: string; readonly formel?: string }>(s: T): T => ({ ...s, text: text(s.text), ...(s.formel ? { formel: formel(s.formel) } : {}) });
  if (e.art === 'felder') return { ...e, zeilen: e.zeilen.map((z) => z.map(teil)) };
  if (e.art === 'reihenfolge') return { ...e, schritte: e.schritte.map(karte) };
  if (e.art === 'luecken') return { ...e, zeilen: e.zeilen.map((z) => z.map(teil)), bausteine: e.bausteine.map(karte) };
  return e;
}

/** Sichtbarer Teil der Eingabestruktur für den Fingerprint; Lösungen und Akzeptanzregeln gehören nicht dazu. */
export function sichtbareEingabe(e: Eingabe | null | undefined): unknown {
  if (e === null || e === undefined) return undefined;
  if (e.art === 'felder') return { art: e.art, zeilen: e.zeilen };
  if (e.art === 'reihenfolge') return { art: e.art, schritte: e.schritte };
  // Dieselbe Begründung mit anders gemischten Bausteinen ist dieselbe Aufgabe.
  if (e.art === 'luecken') return { art: e.art, zeilen: e.zeilen, bausteine: e.bausteine.map((b) => b.formel ?? b.text).sort() };
  return undefined;
}
