// Belohnungsspiele in Zahlenheim (BS-E1, docs/spiel/BELOHNUNGSSPIELE.md): drei Zeitfahrstrecken und ein Geschicklichkeitsparcours.
// Reine Daten in Weltpixeln der Karte Zahlenheim. Strecken laufen nur über Straßen und Feldwege, der Parcours liegt auf dem
// Acker Süd. Freischaltung und Medaillen: `src/progress/belohnung.ts`.

import type { VehicleKind } from '../entities/vehicle';
import type { BelohnungsId } from '../progress/belohnung';

export interface Punkt {
  readonly x: number;
  readonly y: number;
}

/** Durchfahrring bzw. Tor: zählt, sobald der Fahrzeugmittelpunkt höchstens `r` px vom Mittelpunkt entfernt ist. */
export interface Ring extends Punkt {
  readonly r: number;
}

export interface Pose extends Punkt {
  /** Fahrtrichtung in Radiant (0 = Osten, π/2 = Süden). */
  readonly heading: number;
}

interface SpielBasis {
  readonly id: BelohnungsId;
  readonly fahrzeug: VehicleKind;
  /** Streckenposten (ansprechbar zu Fuß) neben dem Start. */
  readonly posten: Punkt;
  readonly postenName: string;
  /** Ortsangabe für Dialog und Abenteuerbuch. */
  readonly ort: string;
  /** Dort steht das bereitgestellte Fahrzeug beim Start. */
  readonly start: Pose;
  readonly einleitung: string;
}

export interface Zeitfahren extends SpielBasis {
  readonly art: 'zeitfahren';
  /** Ringe in Fahrtreihenfolge; der letzte ist das Ziel. */
  readonly ringe: readonly Ring[];
  /**
   * Zeitmarken in Sekunden: höchstens so lange für Gold, Silber, Bronze. Richtwert: Der Testfahrer ohne Verkehr braucht
   * Ortsrunde 23,3 s, Parkrunde 23,5 s, Feldwegrunde 29,0 s; Gold ≈ ×1,25, Silber ≈ ×1,6, Bronze ≈ ×2,3 (Verkehr, Ampeln,
   * Touch-Steuerung).
   */
  readonly zeiten: readonly [gold: number, silber: number, bronze: number];
}

export interface Parkbucht extends Punkt {
  /** Breite quer zur Bucht und Tiefe längs (px). */
  readonly breite: number;
  readonly tiefe: number;
  /** Geforderte Blickrichtung beim Stehen in der Bucht (rückwärts eingeparkt: zur Öffnung hin). */
  readonly heading: number;
}

export interface Haltelinie {
  /** Linie quer zur Fahrtrichtung Osten bei x, von y1 bis y2. */
  readonly x: number;
  readonly y1: number;
  readonly y2: number;
}

export interface Parcours extends SpielBasis {
  readonly art: 'parcours';
  /** Slalomtore in Reihenfolge. */
  readonly tore: readonly Ring[];
  /** Hütchen (Mittelpunkte); jedes berührte Hütchen ist ein Fehler. */
  readonly huetchen: readonly Punkt[];
  readonly bucht: Parkbucht;
  readonly linie: Haltelinie;
  /** Höchstens so viele Fehler für Gold, Silber, Bronze. */
  readonly fehler: readonly [gold: number, silber: number, bronze: number];
}

export type Belohnungsspiel = Zeitfahren | Parcours;

/** Halbmesser eines Hütchens (px). */
export const HUETCHEN_RADIUS = 6;
/** Mindestdauer im Stillstand in der Parkbucht (Sekunden). */
export const PARKEN_HALTEN_S = 1;
/** Abstand der Fahrzeugmitte zur Buchtmitte (px) und Winkelabweichung (rad), die beim Einparken noch gelten. */
export const PARKEN_ABSTAND = 10;
export const PARKEN_WINKEL = 0.35;
/** Haltelinie: Ein Halt zählt ab diesem Abstand der Fahrzeugfront vor der Linie (px). */
export const HALTEN_ZONE = 60;
/** Haltelinie: Abstand der Front bis hierhin fehlerfrei, bis `HALTEN_GUT` ein Fehler, sonst bzw. überfahren zwei Fehler. */
export const HALTEN_PERFEKT = 10;
export const HALTEN_GUT = 30;

const E = 0;
const N = -Math.PI / 2;

/** Ring auf einer Straßenkreuzung bzw. einem Straßenstück; Halbmesser etwa halbe Straßenbreite. */
const ring = (x: number, y: number, r: number): Ring => ({ x, y, r });

export const ORTSRUNDE: Zeitfahren = {
  art: 'zeitfahren',
  id: 'zeitfahren-ortsrunde',
  fahrzeug: 'kleinwagen',
  postenName: 'Streckenposten Ortsrunde',
  ort: 'Nordring, westlich der Nordtangente',
  posten: { x: 2040, y: 1304 },
  start: { x: 2000, y: 1384, heading: E },
  einleitung: 'Einmal rund um die Altstadt über den Hauptstraßenring, im Uhrzeigersinn. Die Zeit läuft, sobald du losfährst.',
  ringe: [
    ring(2560, 1360, 48), ring(3280, 1360, 48), ring(3280, 1920, 48), ring(3280, 2480, 48),
    ring(2560, 2480, 48), ring(1840, 2480, 48), ring(1840, 1920, 48), ring(1840, 1360, 48), ring(2200, 1360, 48),
  ],
  zeiten: [29, 37, 54],
};

export const PARKRUNDE: Zeitfahren = {
  art: 'zeitfahren',
  id: 'zeitfahren-parkrunde',
  fahrzeug: 'fahrrad',
  postenName: 'Streckenposten Parkrunde',
  ort: 'Freizeitstraße, östlich der Sportallee',
  posten: { x: 1440, y: 2760 },
  start: { x: 1400, y: 2816, heading: E },
  einleitung: 'Mit dem Fahrrad um den Stadtpark: Freizeitstraße, Südtangente, Parkstraße und Sportallee. Die Zeit läuft, sobald du losfährst.',
  ringe: [
    ring(2112, 2800, 40), ring(2768, 2800, 48), ring(2768, 3032, 48), ring(2768, 3264, 48),
    ring(1960, 3264, 40), ring(1200, 3264, 40), ring(1200, 3032, 40), ring(1200, 2800, 40), ring(1600, 2800, 40),
  ],
  zeiten: [30, 38, 54],
};

export const FELDWEGRUNDE: Zeitfahren = {
  art: 'zeitfahren',
  id: 'zeitfahren-feldwegrunde',
  fahrzeug: 'traktor',
  postenName: 'Streckenposten Feldwegrunde',
  ort: 'Hofweg am Bauernhof',
  posten: { x: 2900, y: 2612 },
  start: { x: 2880, y: 2648, heading: E },
  einleitung: 'Mit dem Traktor über die Feldwege: Hofweg, Weiherweg, Wanderweg und zurück über die Südtangente. Die Zeit läuft, sobald du losfährst.',
  ringe: [
    ring(3300, 2648, 32), ring(3784, 2648, 32), ring(3784, 2880, 32), ring(3784, 3112, 32),
    ring(3300, 3112, 32), ring(2768, 3112, 48), ring(2768, 2880, 48), ring(2768, 2648, 48), ring(3000, 2648, 32),
  ],
  zeiten: [36, 46, 66],
};

/** Slalom mit fünf Hütchen, dann rückwärts einparken, dann genau an der Haltelinie halten (Acker Süd). */
export const PARCOURS: Parcours = {
  art: 'parcours',
  id: 'parcours-acker',
  fahrzeug: 'traktor',
  postenName: 'Parcourschefin',
  ort: 'Acker Süd, am Wanderweg',
  posten: { x: 2880, y: 3170 },
  start: { x: 2920, y: 3220, heading: E },
  einleitung:
    'Drei Stationen mit dem Traktor: Slalom durch die Tore, rückwärts in die Parklücke, dann so genau wie möglich an der Haltelinie stehen bleiben. Die Zeit zählt nicht, nur die Genauigkeit.',
  tore: [ring(3020, 3184, 22), ring(3110, 3256, 22), ring(3200, 3184, 22), ring(3290, 3256, 22), ring(3380, 3184, 22)],
  huetchen: [
    // Slalom
    { x: 3020, y: 3220 }, { x: 3110, y: 3220 }, { x: 3200, y: 3220 }, { x: 3290, y: 3220 }, { x: 3380, y: 3220 },
    // Parkbucht: Ecken und Rückwand
    { x: 3532, y: 3280 }, { x: 3588, y: 3280 }, { x: 3532, y: 3312 }, { x: 3588, y: 3312 }, { x: 3532, y: 3344 }, { x: 3588, y: 3344 }, { x: 3560, y: 3352 },
  ],
  bucht: { x: 3560, y: 3312, breite: 56, tiefe: 64, heading: N },
  linie: { x: 3700, y1: 3180, y2: 3260 },
  fehler: [0, 2, 5],
};

export const BELOHNUNGSSPIEL_KATALOG: readonly Belohnungsspiel[] = [ORTSRUNDE, PARKRUNDE, FELDWEGRUNDE, PARCOURS];

export function belohnungsspiel(id: string): Belohnungsspiel | undefined {
  return BELOHNUNGSSPIEL_KATALOG.find((s) => s.id === id);
}

/** Präfix der Streckenposten als Anbieter (nie in Kartendaten). */
export const POSTEN_PREFIX = 'belohnung:';

