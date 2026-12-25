import type { Rect } from '../world/types';
import { KULISSEN_TERMSTADT, STATISTEN_TERMSTADT, WIMPEL_TERMSTADT } from './kulissenTermstadt';
import { STATISTEN_WURZELBURG } from './statistenWurzelburg';

/**
 * TB – Kulissen: Marktstände, Tische, Buden und Fahrgeschäfte, die einen Ort beleben, dazu Personen mit festem Platz.
 * Reine Daten ohne Mathematik und ohne Interaktion. Feste Kulissen werden als Ausstattung `kulisse` in die Kartenquelle
 * übernommen (Kollision, Erreichbarkeitsprüfung); gezeichnet werden alle in `src/scenes/leben/kulissenView.ts`.
 */
export type KulisseArt = 'stand' | 'cafetisch' | 'biertisch' | 'buecherkiste' | 'teppich' | 'beet' | 'troedel' | 'brunnenspiel' | 'mast'
  // Volksfest (TB-2); Riesenrad und Karussell bewegt `wahrzeichen.ts`
  | 'riesenrad' | 'karussell' | 'kettenkarussell' | 'schiffschaukel' | 'bude' | 'festzelt' | 'festweg' | 'festschild'
  // Bahnhofsviertel (TB-3)
  | 'gepaeck' | 'fahrplan' | 'bahnsteiglinie' | 'taxistand' | 'taxi' | 'schach' | 'picknick'
  // Badesee und Stadion (TB-4)
  | 'strandtuch' | 'sonnenschirm' | 'sandburg' | 'hochsitz' | 'eiswagen' | 'volleyball' | 'volleyballnetz' | 'tribuene'
  // Neubausiedlung (TB-5); den Baukran bewegt `wahrzeichen.ts`
  | 'baukran' | 'rohbau' | 'bagger' | 'erdhaufen' | 'mischer' | 'bauzaun' | 'tischtennis' | 'huepfkasten'
  // Gewerbehafen und Burgberg (TB-6)
  | 'fischstand' | 'fischkisten' | 'gabelstapler' | 'lastwagen' | 'poller' | 'ritterzelt' | 'lagerfeuer' | 'banner';

interface ArtWerte {
  /** Sichtbare Fläche (px). */
  readonly w: number;
  readonly h: number;
  /** Hindernis für Spielfigur und Fahrzeuge? */
  readonly fest: boolean;
}

export const KULISSE_WERTE: Readonly<Record<KulisseArt, ArtWerte>> = {
  stand: { w: 48, h: 28, fest: true },
  cafetisch: { w: 24, h: 24, fest: true },
  biertisch: { w: 56, h: 30, fest: true },
  buecherkiste: { w: 32, h: 14, fest: true },
  beet: { w: 64, h: 28, fest: true },
  teppich: { w: 60, h: 34, fest: false },
  troedel: { w: 44, h: 28, fest: false },
  /** Holzmast für Lichterketten. */
  mast: { w: 8, h: 8, fest: true },
  riesenrad: { w: 248, h: 248, fest: true },
  karussell: { w: 160, h: 160, fest: true },
  kettenkarussell: { w: 176, h: 176, fest: true },
  schiffschaukel: { w: 152, h: 96, fest: true },
  bude: { w: 72, h: 44, fest: true },
  festzelt: { w: 184, h: 112, fest: true },
  /** Gekiester Weg (Boden); Größe je Kulisse. */
  festweg: { w: 100, h: 60, fest: false },
  festschild: { w: 104, h: 26, fest: false },
  gepaeck: { w: 24, h: 18, fest: false },
  fahrplan: { w: 34, h: 10, fest: true },
  /** Weiße Linie an der Bahnsteigkante. */
  bahnsteiglinie: { w: 4, h: 880, fest: false },
  taxistand: { w: 176, h: 36, fest: false },
  taxi: { w: 44, h: 22, fest: true },
  schach: { w: 64, h: 64, fest: false },
  picknick: { w: 44, h: 36, fest: false },
  strandtuch: { w: 20, h: 32, fest: false },
  sonnenschirm: { w: 8, h: 8, fest: false },
  sandburg: { w: 32, h: 26, fest: false },
  hochsitz: { w: 26, h: 26, fest: true },
  eiswagen: { w: 64, h: 34, fest: true },
  /** Spielfeld aus Sand; der Ball fliegt übers Netz. */
  volleyball: { w: 112, h: 208, fest: false },
  volleyballnetz: { w: 112, h: 6, fest: true },
  tribuene: { w: 224, h: 44, fest: true },
  baukran: { w: 36, h: 36, fest: true },
  rohbau: { w: 136, h: 84, fest: true },
  bagger: { w: 60, h: 34, fest: true },
  erdhaufen: { w: 48, h: 36, fest: true },
  mischer: { w: 26, h: 24, fest: true },
  bauzaun: { w: 96, h: 6, fest: true },
  tischtennis: { w: 44, h: 26, fest: true },
  huepfkasten: { w: 92, h: 28, fest: false },
  fischstand: { w: 48, h: 28, fest: true },
  fischkisten: { w: 34, h: 22, fest: true },
  gabelstapler: { w: 46, h: 24, fest: true },
  lastwagen: { w: 112, h: 36, fest: true },
  /** Poller mit Tauwerk an der Kaikante. */
  poller: { w: 12, h: 12, fest: true },
  ritterzelt: { w: 52, h: 46, fest: true },
  lagerfeuer: { w: 26, h: 24, fest: true },
  banner: { w: 16, h: 30, fest: false },
  /** Wasserspiel über einem vorhandenen Brunnen. */
  brunnenspiel: { w: 52, h: 52, fest: false },
};

export interface Kulisse {
  readonly art: KulisseArt;
  /** Mitte (Weltpixel). */
  readonly x: number;
  readonly y: number;
  /** Abweichende Größe (nur Wege). */
  readonly w?: number;
  readonly h?: number;
  /** Farb- bzw. Warenvariante. */
  readonly v?: number;
}

/** Person mit festem Platz: verkauft, sitzt, musiziert. Blickrichtung in Himmelsrichtungen. */
export interface Statist {
  readonly x: number;
  readonly y: number;
  readonly blick: 'n' | 'o' | 's' | 'w';
  readonly look: number;
  /** Kind: etwas kleiner gezeichnet. */
  readonly kind?: true;
  readonly tut?: 'geige' | 'akkordeon' | 'ballons' | 'fahne' | 'helm' | 'ritterhelm';
  /** EZ-4: Die Person ist schon Teil einer Kulisse oder bewegten Szene; hier zählt nur ihr Platz zum Ansprechen. */
  readonly gezeichnet?: true;
}

/** Wimpelkette von Hauswand zu Hauswand. */
export interface Wimpel {
  readonly von: readonly [number, number];
  readonly bis: readonly [number, number];
}

export const KULISSEN: Readonly<Record<string, readonly Kulisse[]>> = { termstadt: KULISSEN_TERMSTADT };
export const STATISTEN: Readonly<Record<string, readonly Statist[]>> = { termstadt: STATISTEN_TERMSTADT, wurzelburg: STATISTEN_WURZELBURG };
export const WIMPEL: Readonly<Record<string, readonly Wimpel[]>> = { termstadt: WIMPEL_TERMSTADT };

export const STATIST_RADIUS = 6;

export function kulisseRect(k: Kulisse): Rect {
  const { w = KULISSE_WERTE[k.art].w, h = KULISSE_WERTE[k.art].h } = k;
  return { x: k.x - w / 2, y: k.y - h / 2, w, h };
}

/** Flächen der festen Kulissen einer Welt (für die Kartenquelle). */
export const festeKulissen = (welt: string): Rect[] => (KULISSEN[welt] ?? []).filter((k) => KULISSE_WERTE[k.art].fest).map(kulisseRect);
