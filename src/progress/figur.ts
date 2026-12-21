// FA-1: Aussehen der Spielfigur (Game Director 21.12.2026, löst N24 ab). Reine Auswahlnummern ohne Personenbezug; die
// Zuordnung zu Farben und Frisuren steht in `src/scenes/glatt/figurAussehen.ts`. Die Reihenfolge der Felder und die
// Bitbreiten sind Teil des Spielstandscodes (Version 4) und dürfen nur mit einer neuen Codeversion geändert werden.

export const FIGUR_FELDER = ['geschlecht', 'frisur', 'haut', 'haar', 'oberteil', 'hose', 'schuhe'] as const;
export type FigurFeld = (typeof FIGUR_FELDER)[number];

/** Auswahl je Feld als Index (0 bis Anzahl − 1). */
export type FigurWahl = { readonly [K in FigurFeld]: number };

/** Anzahl der Möglichkeiten je Feld. */
export const FIGUR_ANZAHL: Readonly<Record<FigurFeld, number>> = { geschlecht: 2, frisur: 8, haut: 4, haar: 6, oberteil: 8, hose: 8, schuhe: 8 };

/** Bitbreite je Feld im Spielstandscode (Version 4), zusammen 18 Bit. */
export const FIGUR_BITS: Readonly<Record<FigurFeld, number>> = { geschlecht: 1, frisur: 3, haut: 2, haar: 3, oberteil: 3, hose: 3, schuhe: 3 };

/** Bisherige feste Spielfigur: männlich, Schirmmütze, mittlerer Hautton, braunes Haar, rote Jacke, dunkle Hose und Schuhe. */
export const STANDARD_FIGUR: FigurWahl = { geschlecht: 0, frisur: 0, haut: 2, haar: 1, oberteil: 0, hose: 0, schuhe: 0 };

export function gueltigeFigur(w: FigurWahl): boolean {
  return FIGUR_FELDER.every((f) => Number.isInteger(w[f]) && w[f] >= 0 && w[f] < FIGUR_ANZAHL[f]);
}

export function gleicheFigur(a: FigurWahl | undefined, b: FigurWahl | undefined): boolean {
  const x = a ?? STANDARD_FIGUR;
  const y = b ?? STANDARD_FIGUR;
  return FIGUR_FELDER.every((f) => x[f] === y[f]);
}

/** Weicht die Figur von der Standardfigur ab? (Nur dann schreibt der Code die Version 4.) */
export function eigeneFigur(w: FigurWahl | undefined): boolean {
  return !gleicheFigur(w, STANDARD_FIGUR);
}

/** Kurzer, stabiler Schlüssel (Texturname), z. B. `0-0-2-1-0-0-0`. */
export function figurSchluessel(w: FigurWahl | undefined): string {
  const x = w ?? STANDARD_FIGUR;
  return FIGUR_FELDER.map((f) => x[f]).join('-');
}

/** Zufällige Figur (Taste „Zufall“). `zufall` liefert Werte in [0, 1). */
export function zufallsFigur(zufall: () => number = Math.random): FigurWahl {
  const out = {} as Record<FigurFeld, number>;
  for (const f of FIGUR_FELDER) out[f] = Math.min(FIGUR_ANZAHL[f] - 1, Math.floor(zufall() * FIGUR_ANZAHL[f]));
  return out;
}
