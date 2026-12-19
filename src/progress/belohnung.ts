// Belohnungsspiele (BS-E1, BELOHNUNGSSPIELE.md): freiwillige Fahrspiele außerhalb der Mathematik, freigeschaltet über den
// XP-Stand. Hier nur Kennungen, Freischaltgrenzen und Medaillen; Strecken und Ablauf liegen in `src/belohnung/`.
// Die Reihenfolge der Liste ist Teil des Spielstandscodes (Version 3) und darf nur mit einer neuen Codeversion geändert werden.

/** Die vier Belohnungsspiele Zahlenheims in fester Reihenfolge. */
export const BELOHNUNGSSPIELE = ['zeitfahren-ortsrunde', 'zeitfahren-parkrunde', 'zeitfahren-feldwegrunde', 'parcours-acker'] as const;

export type BelohnungsId = (typeof BELOHNUNGSSPIELE)[number];

/** 1 Bronze, 2 Silber, 3 Gold. */
export type Medaille = 1 | 2 | 3;

export const MEDAILLE_NAME: Readonly<Record<Medaille, string>> = { 1: 'Bronze', 2: 'Silber', 3: 'Gold' };

/**
 * Freischaltung ab XP-Stand (Ranggrenzen nach S-E1): Ortsrunde ab Rang 4 „Abenteurer“, Parkrunde und Parcours ab Rang 5
 * „Tüftler“, Feldwegrunde ab Rang 6 „Knobler“. Ränge sperren weiterhin keine Spielbereiche (N25): Belohnungsspiele sind
 * zusätzliche Extras, keine Bereiche der Welt (BS-E1).
 */
export const BELOHNUNG_AB_XP: Readonly<Record<BelohnungsId, number>> = {
  'zeitfahren-ortsrunde': 1000,
  'zeitfahren-parkrunde': 2200,
  'zeitfahren-feldwegrunde': 4000,
  'parcours-acker': 2200,
};

export const BELOHNUNG_TITEL: Readonly<Record<BelohnungsId, string>> = {
  'zeitfahren-ortsrunde': 'Zeitfahren: Ortsrunde',
  'zeitfahren-parkrunde': 'Zeitfahren: Parkrunde',
  'zeitfahren-feldwegrunde': 'Zeitfahren: Feldwegrunde',
  'parcours-acker': 'Geschicklichkeitsparcours',
};

export function isBelohnungsId(id: string): id is BelohnungsId {
  return (BELOHNUNGSSPIELE as readonly string[]).includes(id);
}

export function belohnungFrei(xp: number, id: BelohnungsId): boolean {
  return xp >= BELOHNUNG_AB_XP[id];
}
