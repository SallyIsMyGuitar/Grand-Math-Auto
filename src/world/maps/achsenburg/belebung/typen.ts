import type { HerdenSpec } from '../../../../leben/tiere';

/**
 * AL – Kulissen Achsenburgs (Game Director 24.12.2026): Fahrgeschäfte, Stände und Kleinteile, die einen Platz lebendig machen.
 * Hier stehen nur Lage und Standfläche; gezeichnet und bewegt werden sie in `src/scenes/leben/kulissenAchsenburg.ts`. Feste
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
  // Altstadt und Bahnhof (AL-2)
  achsenstein: [48, 40],
  marktbude: [54, 34],
  kisten: [12, 18],
  cafetisch: [40, 22],
  terrasse: null,
  strassenmusik: null,
  wegweiser: [6, 6],
  wimpel: null,
  fontaene: null,
  kiosk: [66, 44],
  uhr: [8, 8],
  taxi: [24, 48],
  koffer: [20, 12],
  beet: [84, 24],
  // Burgberg und Weinberge (AL-3)
  zelt: [54, 32],
  schmiede: [62, 36],
  ziehbrunnen: [38, 28],
  lagerfeuer: [26, 18],
  stroh: [26, 16],
  muenzfernrohr: [12, 10],
  picknick: [50, 34],
  drachen: null,
  traubenwagen: [56, 28],
  vogelscheuche: [6, 6],
  festtisch: [62, 28],
  saftbar: [64, 26],
  faesser: [44, 22],
  // Park, Sport und Baggersee (AL-4)
  ententeich: null,
  eiswagen: [52, 30],
  spielflaeche: null,
  scheinwerfer: [14, 10],
  publikum: null,
  tor: null,
  tribuene: [152, 40],
  spielstand: [60, 8],
  sonnenschirm: [44, 30],
  wachturm: [26, 16],
  volleyball: [8, 92],
  sandburg: [30, 16],
  badebucht: null,
  kieshaufen: null,
  bagger: [56, 42],
  kipper: [66, 32],
  // Gitterviertel und Gewerbe (AL-5)
  huepfspiel: null,
  tischtennis: [38, 22],
  vorgarten: null,
  waescheleine: null,
  freischach: null,
  palette: [28, 20],
  gabelstapler: [56, 24],
  mosaik: null,
  pflanztisch: [60, 22],
  einkaufswagen: [48, 14],
} as const satisfies Record<string, readonly [number, number] | null>;

/** Hängt über den Köpfen und darf deshalb auch über einer Fahrbahn sein. */
export const HAENGT: readonly string[] = ['torbogen', 'wimpel'];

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
