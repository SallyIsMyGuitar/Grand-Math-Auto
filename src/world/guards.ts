import type { Rect } from './types';

/** Gemeinsame Typwächter der Kartenprüfung (v1 und WorldSpec v2). */
export type Rec = Record<string, unknown>;

export const isRec = (v: unknown): v is Rec => typeof v === 'object' && v !== null && !Array.isArray(v);
export const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
/** Pflichttext: nicht leer und nicht nur Whitespace. */
export const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

/** Prüft ein Rechteck {x, y, w, h}: endliche Zahlen, Breite und Höhe größer 0. Meldet Fehler mit Label. */
/** Obergrenze für Beträge von Koordinaten und Maßen in Kartendaten (Weltgrenze liegt weit darunter). */
export const MAX_COORDINATE = 1_000_000;

export function checkRect(r: unknown, label: string, errors: string[]): r is Rect {
  if (!isRec(r)) {
    errors.push(`${label}: Objekt erwartet`);
    return false;
  }
  if (![r['x'], r['y'], r['w'], r['h']].every(isNum)) {
    errors.push(`${label}: x, y, w, h müssen endliche Zahlen sein`);
    return false;
  }
  if ((r['w'] as number) <= 0 || (r['h'] as number) <= 0) {
    errors.push(`${label}: Breite und Höhe müssen größer als 0 sein`);
    return false;
  }
  // Unplausibel große Werte (z. B. 1e300) würden die Ableitung und die Kollisionsindizes ausbremsen; sie sind ohnehin
  // außerhalb jeder Karte (ZH-R06).
  if ([r['x'], r['y'], r['w'], r['h']].some((v) => Math.abs(v as number) > MAX_COORDINATE)) {
    errors.push(`${label}: Koordinaten und Maße dürfen höchstens ±${MAX_COORDINATE} px betragen`);
    return false;
  }
  return true;
}

