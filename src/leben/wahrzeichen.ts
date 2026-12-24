import type { WorldSpecV2 } from '../world/spec/types';
import { dachRect, RIESENRAD_HOEHER } from '../world/spec/buildingPaint';
import type { Rect } from '../world/types';
import { KULISSEN } from './kulissen';

/**
 * IM-1 – Bewegte Wahrzeichen der Welten 2 bis 4: Karussells, Riesenrad, Windräder, Mühlrad, Kräne, Leuchtturm und Förderband.
 * Reine Darstellung über den vorhandenen Gebäuden und Wasserflächen: Kollision, Wege und Kartendaten bleiben unverändert.
 * Alles hängt nur von den Simulationsschritten ab (kein Zufall) und steht in Pausen still.
 */
export type WahrzeichenArt = 'karussell' | 'riesenrad' | 'windrad' | 'muehlrad' | 'kran' | 'leuchtfeuer' | 'foerderband';

export interface Wahrzeichen {
  readonly id: string;
  readonly art: WahrzeichenArt;
  /** Drehpunkt (Weltpixel); beim Förderband der obere Anfang. */
  readonly x: number;
  readonly y: number;
  /** Halbmesser bzw. Länge des Auslegers, Lichtkegels oder Bands (Weltpixel). */
  readonly r: number;
  /** Versatz in Simulationsschritten, damit gleichartige Wahrzeichen nicht im Gleichtakt laufen. */
  readonly versatz: number;
  /** Hauptfarbe (Dach des Gebäudes). */
  readonly farbe: number;
  /** Kran: Winkel (rad) zum Aufnehmen und Absetzen; Förderband: Winkel des Bands in `von`. */
  readonly von: number;
  readonly nach: number;
}

/** Schritte (1/60 s) je Umdrehung. Der Leuchtturm braucht die zwölf Sekunden aus dem Ortstext (`ort-wurzelburg-laternenraum`). */
export const UMLAUF = { karussell: 14 * 60, riesenrad: 48 * 60, windrad: 7 * 60, muehlrad: 11 * 60, leuchtfeuer: 12 * 60 } as const;

/** Winkel (rad, 0 bis 2π) eines gleichmäßig drehenden Wahrzeichens. */
export function drehwinkel(art: keyof typeof UMLAUF, steps: number): number {
  const u = UMLAUF[art];
  return (((steps % u) + u) % u) / u * 2 * Math.PI;
}

/** Phasen des Krans in Schritten: aufnehmen, hinüberschwenken, absetzen, leer zurück. */
const KRAN = { halt: 150, schwenk: 420 } as const;
export const KRAN_UMLAUF = 2 * (KRAN.halt + KRAN.schwenk);

export interface KranStand {
  readonly winkel: number;
  /** Hängt eine Last am Haken? */
  readonly last: boolean;
  /** Seil: 0 = Last oben, 1 = am Boden. */
  readonly seil: number;
}

const weich = (t: number): number => t * t * (3 - 2 * t);

export function kranStand(steps: number, von: number, nach: number): KranStand {
  const t = ((steps % KRAN_UMLAUF) + KRAN_UMLAUF) % KRAN_UMLAUF;
  const { halt, schwenk } = KRAN;
  /** In der ersten Hälfte des Halts senkt sich der Haken, in der zweiten hebt er sich. */
  const senken = (q: number): number => Math.sin((q / halt) * Math.PI);
  if (t < halt) return { winkel: von, last: t >= halt / 2, seil: senken(t) };
  if (t < halt + schwenk) return { winkel: von + (nach - von) * weich((t - halt) / schwenk), last: true, seil: 0 };
  if (t < 2 * halt + schwenk) return { winkel: nach, last: t < halt * 1.5 + schwenk, seil: senken(t - halt - schwenk) };
  return { winkel: nach + (von - nach) * weich((t - 2 * halt - schwenk) / schwenk), last: false, seil: 0 };
}

/** Schwenkbereich der Kräne je Kennung; ohne Eintrag schwenkt ein Kran von West nach Süd. */
const KRAN_WINKEL: Readonly<Record<string, readonly [number, number]>> = {
  // Über Norden vom Kai (Westen) zum Schiff (Osten)
  'termstadt-hafenkran-1': [-Math.PI, -0.15],
  'termstadt-hafenkran-2': [-Math.PI * 1.05, -0.3],
};

/** Alle bewegten Wahrzeichen einer Karte, abgeleitet aus Gebäuden, Ausstattung und Gelände der Kartenquelle. */
export function wahrzeichenVon(spec: WorldSpecV2): Wahrzeichen[] {
  const out: Wahrzeichen[] = [];
  const neu = (id: string, art: WahrzeichenArt, x: number, y: number, r: number, farbe = 0, von = 0, nach = 0): void => {
    out.push({ id, art, x, y, r, farbe, von, nach, versatz: out.length * 137 });
  };
  for (const b of spec.buildings ?? []) {
    const s = b.style;
    if (!s) continue;
    const d = dachRect(b.rect);
    const [cx, cy] = [d.x + d.w / 2, d.y + d.h / 2];
    if (s.features?.includes('rondell')) neu(b.id, 'karussell', cx, cy, Math.min(d.w, d.h) / 2 - 2, s.roofColor);
    if (s.features?.includes('riesenrad')) neu(b.id, 'riesenrad', cx, cy - RIESENRAD_HOEHER, Math.min(d.w, d.h) / 2 - 38, s.roofColor);
    if (s.features?.includes('windrad')) neu(b.id, 'windrad', cx, cy, 84, s.roofColor);
    if (s.features?.includes('kran')) neu(b.id, 'kran', cx, cy, 118, s.roofColor, -Math.PI * 0.9, Math.PI * 0.42);
    if (s.features?.includes('leuchtfeuer')) neu(b.id, 'leuchtfeuer', cx, cy, 420);
    if (s.features?.includes('foerderband')) {
      const halde = spec.terrain?.find((t) => t.id === 'gelaende-kieshaufen-2')?.rect;
      if (halde) {
        const [zx, zy] = [halde.x + halde.w * 0.4, halde.y + halde.h * 0.45];
        const [ax, ay] = [d.x - 4, cy - 14];
        neu(b.id, 'foerderband', ax, ay, Math.hypot(zx - ax, zy - ay), 0, Math.atan2(zy - ay, zx - ax));
      }
    }
  }
  for (const d of spec.decorations ?? []) {
    const [cx, cy] = [d.rect.x + d.rect.w / 2, d.rect.y + d.rect.h / 2];
    if (d.kind === 'muehlrad') neu(d.id, 'muehlrad', cx, cy, Math.min(d.rect.w, d.rect.h) * 0.36 + 3);
    if (d.kind === 'hafenkran') {
      const [von, nach] = KRAN_WINKEL[d.id] ?? [Math.PI, Math.PI / 2];
      neu(d.id, 'kran', cx, cy, 104, 0xf8b425, von, nach);
    }
  }
  // TB: Fahrgeschäfte des Volksfests, Baukran der Neubausiedlung
  for (const [i, q] of (KULISSEN[spec.id] ?? []).entries()) {
    if (q.art === 'riesenrad') neu(`kulisse-${i}`, 'riesenrad', q.x, q.y - 14, 92, 0x8e5cc4);
    // Vom Container im Norden zu den Paletten im Westen; so schwenkt der Ausleger nicht über Frau Kehrwert
    if (q.art === 'baukran') neu(`kulisse-${i}`, 'kran', q.x, q.y, 118, 0xf8b425, -Math.PI * 0.58, -Math.PI * 0.99);
    if (q.art === 'karussell') neu(`kulisse-${i}`, 'karussell', q.x, q.y, 74, 0xdc3132);
  }
  return out;
}

/** Fläche, in der ein Wahrzeichen sichtbar sein kann (nur dort wird gezeichnet). */
export function wahrzeichenRahmen(w: Wahrzeichen): Rect {
  const m = w.r + 34;
  return { x: w.x - m, y: w.y - m, w: 2 * m, h: 2 * m };
}
