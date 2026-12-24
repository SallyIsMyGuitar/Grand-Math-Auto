import type { HerdenSpec } from '../../../../leben/tiere';

/**
 * AL – Kulissen Achsenburgs (Game Director 24.12.2026): Fahrgeschäfte, Stände und Kleinteile, die einen Platz lebendig machen.
 * Hier stehen nur Lage und Standfläche; gezeichnet und bewegt werden sie in `src/scenes/leben/kulissenView.ts`. Feste
 * Kulissen kommen als Ausstattung `kulisse` in die Kartenquelle und damit in Kollision und Wegeprüfung.
 */
export const STANDFLAECHE = {
  // Jahrmarkt und Messe (AL-1); null = begehbar
  kettenkarussell: [112, 112],
  schiffschaukel: [148, 44],
  autoscooter: [236, 132],
  kasse: [30, 24],
  ballons: null,
  stehtisch: [16, 14],
  imbiss: [62, 32],
  fahne: [6, 6],
  bogenpfosten: [10, 10],
  torbogen: null,
  pavillon: [68, 46],
  teppich: null,
  drehbuehne: [96, 96],
} as const satisfies Record<string, readonly [number, number] | null>;

export type KulissenArt = keyof typeof STANDFLAECHE;

export interface Kulisse {
  readonly art: KulissenArt;
  /** Mitte der Standfläche (Weltpixel). */
  readonly x: number;
  readonly y: number;
  /** Farb- oder Formvariante, je Art gedeutet. */
  readonly v: number;
}

export interface Belebung {
  readonly kulissen: readonly Kulisse[];
  readonly personen: readonly HerdenSpec[];
}

export const kulisse = (art: KulissenArt, x: number, y: number, v = 0): Kulisse => ({ art, x, y, v });

/** Torbogen mit Schrift: zwei feste Pfosten, das Banner hängt über den Köpfen. */
export const bogen = (x: number, y: number, v: number): Kulisse[] => [kulisse('bogenpfosten', x - 78, y), kulisse('bogenpfosten', x + 78, y), kulisse('torbogen', x, y, v)];

export const NORD = -Math.PI / 2;
export const SUED = Math.PI / 2;
export const WEST = Math.PI;
export const OST = 0;

/** Stehende Person mit fester Blickrichtung (Schlange, Verkauf, Publikum). */
export const steht = (id: string, x: number, y: number, blick: number): HerdenSpec => ({ id, art: 'statist', anzahl: 1, gebiet: { x: x - 7, y: y - 7, w: 14, h: 14 }, blick });
