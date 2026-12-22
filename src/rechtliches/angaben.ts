/**
 * RT-1 – Angaben für Impressum und Datenschutzhinweise (Betreiber: Stefan Späth privat, DECISIONS.md RT-E1).
 *
 * `null` heißt: noch nicht vorhanden. Eine Seite wird erst gebaut und verlinkt, wenn alle ihre Angaben vorliegen
 * (`impressumBereit`, `datenschutzBereit`); so erscheint nie ein Platzhalter in der veröffentlichten Fassung.
 * Das Repository ist öffentlich: Hier nur eintragen, was tatsächlich veröffentlicht werden soll.
 */
export interface Hosting {
  /** Name und Anschrift des Anbieters, wie sie in den Datenschutzhinweisen stehen sollen. */
  anbieter: string;
  /** Rechtliche Einordnung, z. B. Auftragsverarbeitungsvertrag oder Übermittlung in ein Drittland (ganze Sätze). */
  grundlage: string;
  /** Speicherdauer der Serverprotokolle als ganzer Satz. */
  speicherdauer: string;
}

export interface Betreiberangaben {
  name: string;
  /** Ladungsfähige Anschrift, eine Zeile je Eintrag. */
  anschrift: readonly string[] | null;
  email: string | null;
  /** Zweiter Weg für die schnelle Kontaktaufnahme, z. B. Telefonnummer. */
  zweiterKontakt: string | null;
  hosting: Hosting | null;
  /** Stand der Datenschutzhinweise, z. B. „Januar 2027“. */
  stand: string | null;
}

export const ANGABEN: Betreiberangaben = {
  name: 'Stefan Späth',
  anschrift: null,
  email: null,
  zweiterKontakt: null,
  hosting: null,
  stand: null,
};

const gefuellt = (wert: string | null): boolean => wert !== null && wert.trim() !== '';

export function impressumBereit(a: Betreiberangaben = ANGABEN): boolean {
  return gefuellt(a.name) && a.anschrift !== null && a.anschrift.length > 0 && a.anschrift.every(gefuellt) && gefuellt(a.email) && gefuellt(a.zweiterKontakt);
}

/** Die Datenschutzhinweise nennen den Verantwortlichen und verweisen auf das Impressum; sie brauchen daher auch dessen Angaben. */
export function datenschutzBereit(a: Betreiberangaben = ANGABEN): boolean {
  const h = a.hosting;
  return impressumBereit(a) && h !== null && [h.anbieter, h.grundlage, h.speicherdauer].every(gefuellt) && gefuellt(a.stand);
}
