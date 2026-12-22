// Gemeinsame Helfer der Größen-Generatoren (P2.2.2, Lernbereich 4).

import type { QuantityKind } from '../units';
import { unitsOf } from '../units';

export interface ConversionPair {
  /** Größere Einheit (kleinerer Faktor), z. B. kg. */
  readonly gross: string;
  /** Kleinere Einheit, z. B. g. */
  readonly klein: string;
  /** Ganzzahlige Umrechnungszahl größer → kleiner, z. B. 1000. */
  readonly faktor: number;
}

/**
 * Zulässige Einheitenpaare einer Größenart: ganzzahlige Umrechnungszahl
 * zwischen 10 und 1000 (deckt alle amtlichen Umrechnungszahlen dieses
 * Lehrplanabschnitts ab und hält die Zahlen ohne Taschenrechner handhabbar).
 */
const PAIR_CACHE = new Map<QuantityKind, readonly ConversionPair[]>();

export function conversionPairs(kind: QuantityKind): readonly ConversionPair[] {
  const cached = PAIR_CACHE.get(kind);
  if (cached) {
    return cached;
  }
  const units = unitsOf(kind);
  const pairs: ConversionPair[] = [];
  for (const gross of units) {
    for (const klein of units) {
      if (gross.factor <= klein.factor) {
        continue;
      }
      if (gross.factor % klein.factor !== 0) {
        continue;
      }
      const faktor = gross.factor / klein.factor;
      if (faktor < 10 || faktor > 1000) {
        continue;
      }
      pairs.push({ gross: gross.symbol, klein: klein.symbol, faktor });
    }
  }
  PAIR_CACHE.set(kind, pairs);
  return pairs;
}

/** Alle Teiler von `faktor` aus der Liste der zulässigen Dezimalnenner. */
export function decimalDivisors(faktor: number): number[] {
  return [100, 50, 25, 20, 10, 5, 4, 2].filter((d) => faktor % d === 0);
}

/** Größter Teiler aus {2, 4, 8}, der `faktor` teilt (für endliche Dezimalzahlen). */
export function terminatingDivisor(faktor: number): number {
  for (const d of [8, 4, 2]) {
    if (faktor % d === 0) {
      return d;
    }
  }
  return 1;
}

/** Geldbetrag in Sachtexten: ganze Euro ohne, sonst zwei Nachkommastellen, z. B. „8“ und „2,50“ (nur Darstellung, keine Eingabeform). */
export function geldText(wert: { readonly n: number; readonly d: number }): string {
  const cent = Math.round((wert.n * 100) / wert.d);
  const euro = Math.floor(cent / 100);
  return cent % 100 === 0 ? String(euro) : `${euro},${String(cent % 100).padStart(2, '0')}`;
}
