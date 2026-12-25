// Belohnungsspiele (BS-E1, docs/spiel/BELOHNUNGSSPIELE.md): freiwillige Fahrspiele außerhalb der Mathematik, freigeschaltet über den
// XP-Stand. Hier nur Kennungen, Freischaltgrenzen und Medaillen; Strecken und Ablauf liegen in `src/belohnung/`.
// Die Reihenfolge der Liste ist Teil des Spielstandscodes (Version 3) und darf nur mit einer neuen Codeversion geändert werden.

/** Die vier Belohnungsspiele Zahlenheims in fester Reihenfolge. */
export const BELOHNUNGSSPIELE = ['zeitfahren-ortsrunde', 'zeitfahren-parkrunde', 'zeitfahren-feldwegrunde', 'parcours-acker'] as const;

/** BS-2: Plätze für Belohnungsspiele je weiterer Welt im Spielstandscode (Version 6). */
export const BELOHNUNG_PLAETZE = 4;

/**
 * BS-2: Belohnungsspiele der Welten 2 bis 4, höchstens `BELOHNUNG_PLAETZE` je Welt. Die Stelle in der Liste ist Teil des
 * Spielstandscodes: neue Spiele nur hinten anfügen, veröffentlichte nie umsortieren oder entfernen.
 */
export const WELT_BELOHNUNGEN = {
  termstadt: ['termstadt-pizzablitz', 'termstadt-blumenkurier', 'termstadt-paketrunde'],
  achsenburg: ['achsenburg-ballonjagd', 'achsenburg-traubenlese', 'achsenburg-huetchenkurs'],
  wurzelburg: ['wb-rennen-ring', 'wb-rennen-see', 'wb-rennen-burg', 'wb-gespenst'],
} as const satisfies Readonly<Record<'termstadt' | 'achsenburg' | 'wurzelburg', readonly string[]>>;

export type BelohnungsId = (typeof BELOHNUNGSSPIELE)[number] | (typeof WELT_BELOHNUNGEN)[keyof typeof WELT_BELOHNUNGEN][number];

/** Belohnungsspiele aller Welten, Zahlenheim zuerst. */
export const ALLE_BELOHNUNGEN: readonly BelohnungsId[] = [...BELOHNUNGSSPIELE, ...WELT_BELOHNUNGEN.termstadt, ...WELT_BELOHNUNGEN.achsenburg, ...WELT_BELOHNUNGEN.wurzelburg];

/** 1 Bronze, 2 Silber, 3 Gold. */
export type Medaille = 1 | 2 | 3;

export const MEDAILLE_NAME: Readonly<Record<Medaille, string>> = { 1: 'Bronze', 2: 'Silber', 3: 'Gold' };

/**
 * Freischaltung ab XP-Stand (Ranggrenzen nach S-E1, seit SR-E2 je einen Rang früher): Ortsrunde ab Rang 3 „Entdecker“, Parkrunde und
 * Parcours ab Rang 4 „Abenteurer“, Feldwegrunde ab Rang 5 „Tüftler“. Ränge sperren weiterhin keine Spielbereiche (N25): Belohnungsspiele sind
 * zusätzliche Extras, keine Bereiche der Welt (BS-E1).
 */
export const BELOHNUNG_AB_XP: Readonly<Record<BelohnungsId, number>> = {
  'zeitfahren-ortsrunde': 400,
  'zeitfahren-parkrunde': 1000,
  'zeitfahren-feldwegrunde': 2200,
  'parcours-acker': 1000,
  'termstadt-pizzablitz': 400,
  'termstadt-blumenkurier': 1000,
  'termstadt-paketrunde': 2200,
  'achsenburg-ballonjagd': 400,
  'achsenburg-traubenlese': 1000,
  'achsenburg-huetchenkurs': 2200,
  'wb-rennen-ring': 400,
  'wb-rennen-see': 1000,
  'wb-rennen-burg': 2200,
  'wb-gespenst': 1000,
};

export const BELOHNUNG_TITEL: Readonly<Record<BelohnungsId, string>> = {
  'zeitfahren-ortsrunde': 'Zeitfahren: Ortsrunde',
  'zeitfahren-parkrunde': 'Zeitfahren: Parkrunde',
  'zeitfahren-feldwegrunde': 'Zeitfahren: Feldwegrunde',
  'parcours-acker': 'Geschicklichkeitsparcours',
  'termstadt-pizzablitz': 'Kurierfahrt: Pizzablitz',
  'termstadt-blumenkurier': 'Kurierfahrt: Blumenkurier',
  'termstadt-paketrunde': 'Kurierfahrt: Paketrunde',
  'achsenburg-ballonjagd': 'Ballonjagd auf dem Jahrmarkt',
  'achsenburg-traubenlese': 'Traubenlese am Weinberg',
  'achsenburg-huetchenkurs': 'Hütchenkurs an der Messe',
  'wb-rennen-ring': 'Rennen: Großer Altstadtring',
  'wb-rennen-see': 'Rennen: Seerunde',
  'wb-rennen-burg': 'Rennen: Windpark-Rallye',
  'wb-gespenst': 'Fang Frau Schauder!',
};

export function isBelohnungsId(id: string): id is BelohnungsId {
  return (ALLE_BELOHNUNGEN as readonly string[]).includes(id);
}

export function belohnungFrei(xp: number, id: BelohnungsId): boolean {
  return xp >= BELOHNUNG_AB_XP[id];
}
