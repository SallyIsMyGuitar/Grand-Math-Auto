/**
 * Kennungen der vier Welten in fester Reihenfolge (W2-2). Sie sind zugleich Schlüssel des Kartenregisters
 * (`src/world/maps/index.ts`) und `WorldSpec.id` der jeweiligen Karte.
 */
export const WELT_IDS = ['zahlenheim', 'termstadt', 'achsenburg', 'wurzelburg'] as const;
/** Anzeigenamen der Spielwelten (GDD 4.1). */
export const WELT_NAMEN = { zahlenheim: 'Zahlenheim', termstadt: 'Termstadt', achsenburg: 'Achsenburg', wurzelburg: 'Wurzelburg' } as const;

export type WeltId = (typeof WELT_IDS)[number];

/** Gehört die Karte zu einer der vier Spielwelten (nicht zu einer Testkarte)? */
export function istSpielwelt(id: string | undefined): id is WeltId {
  return id !== undefined && (WELT_IDS as readonly string[]).includes(id);
}

const FLAECHE_ZAHLENHEIM = 5120 * 3840;

/**
 * Faktor für die Zahl der Verkehrsfahrzeuge und Fußgänger einer Karte: Wurzel des Flächenverhältnisses zu Zahlenheim, damit
 * größere Welten belebter sind, der Rechenaufwand aber langsamer wächst als die Fläche. Zahlenheim: genau 1.
 */
export function belebungsFaktor(breite: number, hoehe: number): number {
  return Math.sqrt((breite * hoehe) / FLAECHE_ZAHLENHEIM);
}
