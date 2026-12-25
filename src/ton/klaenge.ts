// TO-1/TO-4: Namen und Rangfolge aller Geräusche. Berechnet werden sie in `geraeusche/` (keine Klangdateien, keine fremden
// Aufnahmen, Z53). Bewusst kein Klang für falsche Antworten (K-K).

/** Kurze Klänge. */
export const EINZELKLAENGE = [
  // Bedienung und Erfolg
  'tipp', 'ansprechen', 'richtig', 'punkt', 'los', 'etappe', 'entdeckt', 'stern', 'geschafft', 'auszeichnung',
  // Belohnungsspiele
  'einsammeln', 'countdown', 'startschuss', 'zeitKnapp', 'medaille', 'ballon', 'gespenst',
  // Schritte je Untergrund
  'schrittStein', 'schrittGras', 'schrittKies', 'schrittHolz', 'schrittLaub',
  // Türen und Fahrzeuge
  'tuer', 'tuerLaden', 'tuerSchwer', 'autotuer', 'anlasser', 'anlasserDiesel', 'klingel', 'stoss', 'huetchen', 'hupe', 'hupeTief', 'druckluft',
  // Tiere
  'amsel', 'meise', 'spatz', 'buchfink', 'taube', 'kuckuck', 'specht', 'moewe', 'fluegel', 'kuh', 'schaf', 'ente', 'hund', 'huhn', 'frosch',
  // Orte
  'ball', 'jubel', 'platsch', 'glocke', 'hammer', 'zughorn', 'warnglocke', 'schiffshorn', 'lukas',
] as const;

/** Nahtlose Schleifen, je zwei Fassungen des Motors: im Leerlauf und unter Last. */
export const MOTORARTEN = ['klein', 'sport', 'diesel', 'lkw', 'traktor', 'roller', 'quad'] as const;
export type Motorart = (typeof MOTORARTEN)[number];
export const UMGEBUNGEN = ['wind', 'blaetter', 'fluss', 'wellen', 'brunnen', 'menge', 'zug', 'rollen', 'rollenKies', 'quietschen', 'freilauf'] as const;
export const SCHLEIFEN = [...MOTORARTEN.flatMap((m) => [`${m}Leer`, `${m}Last`] as const), ...UMGEBUNGEN] as const;

export type Einzelklang = (typeof EINZELKLAENGE)[number];
export type Schleifenklang = (typeof SCHLEIFEN)[number];
export type KlangName = Einzelklang | Schleifenklang;

/**
 * Melodische Klänge überlagern sich nicht: Ein Abschluss meldet oft Auftrag, Stern und Rang zugleich. Was innerhalb von
 * `SAMMELZEIT_MS` zusammenkommt, wird zu dem einen Klang mit dem höchsten Rang.
 */
export const RANG: Readonly<Partial<Record<Einzelklang, number>>> = {
  tipp: 0, ansprechen: 1, etappe: 2, richtig: 3, punkt: 3, los: 4, startschuss: 4, entdeckt: 5, stern: 6, medaille: 7, geschafft: 7, auszeichnung: 8,
};
export const SAMMELZEIT_MS = 40;

export interface Klangart {
  /** Faktor zur eingestellten Lautheit des Klangs. */
  readonly laut?: number;
  /** Abspieltempo (Tonhöhe), 1 = unverändert. */
  readonly tempo?: number;
  /** -1 links bis 1 rechts. */
  readonly seite?: number;
}

/** Tonleiter ohne Halbtöne: Serien (richtige Lösungen, Etappen, Gesammeltes) steigen Stufe um Stufe; `n` beginnt bei 0. */
const LEITER = [0, 2, 4, 7, 9, 12] as const;
export const stufe = (n: number): number => 2 ** (LEITER[Math.min(Math.max(0, n), LEITER.length - 1)]! / 12);
/** So lange tritt die Musik hinter die großen Erfolgsklänge zurück (s). */
export const MUSIK_LEISER: Readonly<Partial<Record<Einzelklang, number>>> = { entdeckt: 1.6, stern: 1.8, medaille: 2.4, geschafft: 3, auszeichnung: 4.2 };
