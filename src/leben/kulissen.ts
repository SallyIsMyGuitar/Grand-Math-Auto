import type { Rect } from '../world/types';
import { KULISSEN_TERMSTADT, STATISTEN_TERMSTADT, WIMPEL_TERMSTADT } from './kulissenTermstadt';

/**
 * TB – Kulissen: Marktstände, Tische, Buden und Fahrgeschäfte, die einen Ort beleben, dazu Personen mit festem Platz.
 * Reine Daten ohne Mathematik und ohne Interaktion. Feste Kulissen werden als Ausstattung `kulisse` in die Kartenquelle
 * übernommen (Kollision, Erreichbarkeitsprüfung); gezeichnet werden alle in `src/scenes/leben/kulissenView.ts`.
 */
export type KulisseArt = 'stand' | 'cafetisch' | 'biertisch' | 'buecherkiste' | 'teppich' | 'beet' | 'troedel' | 'brunnenspiel' | 'mast';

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
  /** Wasserspiel über einem vorhandenen Brunnen. */
  brunnenspiel: { w: 52, h: 52, fest: false },
};

export interface Kulisse {
  readonly art: KulisseArt;
  /** Mitte (Weltpixel). */
  readonly x: number;
  readonly y: number;
  /** Farb- bzw. Warenvariante. */
  readonly v?: number;
}

/** Person mit festem Platz: verkauft, sitzt, musiziert. Blickrichtung in Himmelsrichtungen. */
export interface Statist {
  readonly x: number;
  readonly y: number;
  readonly blick: 'n' | 'o' | 's' | 'w';
  readonly look: number;
  readonly tut?: 'geige' | 'akkordeon';
}

/** Wimpelkette von Hauswand zu Hauswand. */
export interface Wimpel {
  readonly von: readonly [number, number];
  readonly bis: readonly [number, number];
}

export const KULISSEN: Readonly<Record<string, readonly Kulisse[]>> = { termstadt: KULISSEN_TERMSTADT };
export const STATISTEN: Readonly<Record<string, readonly Statist[]>> = { termstadt: STATISTEN_TERMSTADT };
export const WIMPEL: Readonly<Record<string, readonly Wimpel[]>> = { termstadt: WIMPEL_TERMSTADT };

export const STATIST_RADIUS = 6;

export function kulisseRect(k: Kulisse): Rect {
  const { w, h } = KULISSE_WERTE[k.art];
  return { x: k.x - w / 2, y: k.y - h / 2, w, h };
}

/** Flächen der festen Kulissen einer Welt (für die Kartenquelle). */
export const festeKulissen = (welt: string): Rect[] => (KULISSEN[welt] ?? []).filter((k) => KULISSE_WERTE[k.art].fest).map(kulisseRect);
