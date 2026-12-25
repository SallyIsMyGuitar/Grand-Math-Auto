// Eigene Spielarten der Welten 2 bis 4 (BS-2, docs/spiel/BELOHNUNGSSPIELE.md 7): gemeinsame Schnittstelle. Jede Spielart liegt mit
// Streckendaten und Ablauf in eigenen Dateien unter `src/belohnung/<welt>/`, ihre Darstellung unter `src/scenes/belohnung/<welt>.ts`.
// Ohne Phaser und DOM; `GameCore` nur als Typ (kein Laufzeitimport, sonst entsteht ein Importkreis).

import type { VehicleKind, VehicleState } from '../entities/vehicle';
import type { GameCore } from '../game/core';
import type { BelohnungsId, Medaille } from '../progress/belohnung';
import type { Einzelklang } from '../ton/klaenge';

export interface Punkt {
  readonly x: number;
  readonly y: number;
}

export interface Pose extends Punkt {
  /** Blick- bzw. Fahrtrichtung in Radiant (0 = Osten, π/2 = Süden). */
  readonly heading: number;
}

/** Angaben, die jedes Belohnungsspiel hat. */
export interface SpielBasis {
  readonly id: BelohnungsId;
  /** Bereitgestelltes Fahrzeug; null = Spiel zu Fuß. Die Karte muss ein Fahrzeug dieser Art enthalten. */
  readonly fahrzeug: VehicleKind | null;
  /** Streckenposten (ansprechbar zu Fuß) neben dem Start. */
  readonly posten: Punkt;
  readonly postenName: string;
  /** Ortsangabe für Dialog und Abenteuerbuch. */
  readonly ort: string;
  /** Dort steht das Fahrzeug bzw. die Spielfigur beim Start. */
  readonly start: Pose;
  readonly einleitung: string;
}

/** Lage der Spielerin bzw. des Spielers nach einem Simulationsschritt. */
export interface LaufSchritt {
  readonly dt: number;
  readonly core: GameCore;
  /** Gesteuertes Fahrzeug (Tempo und Lage dürfen verändert werden, z. B. Turbo); null zu Fuß. */
  readonly fahrzeug: VehicleState | null;
  /** Mittelpunkt des Fahrzeugs bzw. der Spielfigur. */
  readonly x: number;
  readonly y: number;
  /** Fahrzeug berührt in diesem Schritt ein Hindernis. */
  readonly beruehrt: boolean;
}

/** Alle Klänge aus `src/ton/klaenge.ts`, z. B. `startschuss`, `punkt`, `einsammeln`, `huetchen`, `stoss`. */
export type LaufKlang = Einzelklang;

export type EigeneMeldung =
  /** Zwischenmeldung: Geräusch (`tempo` hebt die Tonhöhe, für Serien `stufe(n)`), dazu mit `text` eine Einblendung. */
  | { readonly art: 'zwischen'; readonly klang?: LaufKlang; readonly tempo?: number; readonly text?: string; readonly zusatz?: string }
  /**
   * Ende des Laufs. `ergebnis`: Text der Einblendung ohne Medaille, z. B. „Geschafft in 0:41,2“. `wert` (freiwillig) ist das
   * Maß der Bestleistung dieser Sitzung; `EigenesSpiel.bestwert` sagt, wie es verglichen und angezeigt wird.
   */
  | { readonly art: 'ende'; readonly ergebnis: string; readonly medaille: Medaille | null; readonly wert?: number };

/** Ein laufendes Spiel. Reine Logik in Simulationszeit; Zufall nur aus einem festen Startwert. */
export interface EigenerLauf {
  /** Ziele für Minimap und Entdeckerkarte (beliebig viele, auch leer). */
  readonly ziele: readonly (Punkt & { readonly titel?: string })[];
  /** Zeile in der Anzeige oben, z. B. „Trauben 3 von 12 · 0:18,4“. */
  readonly anzeige: string;
  /** Ein Simulationsschritt; nach `ende` wird nicht mehr aufgerufen. */
  schritt(s: LaufSchritt): readonly EigeneMeldung[];
}

export interface EigenesSpiel extends SpielBasis {
  readonly art: 'eigen';
  /** Zusatzzeile der Einblendung beim Start (kurze Anleitung). */
  readonly startText: string;
  /** Zeilen im Dialog, mindestens die Medaillengrenzen. */
  readonly regeln: readonly string[];
  readonly bestwert?: { readonly besser: 'klein' | 'gross'; readonly text: (wert: number) => string };
  neuerLauf(core: GameCore): EigenerLauf;
}

/** Medaille zu einem Wert, bei dem weniger besser ist (Zeit, Fehler); null, wenn auch Bronze verfehlt ist. */
export function medailleFuer(grenzen: readonly [gold: number, silber: number, bronze: number], wert: number): Medaille | null {
  if (wert <= grenzen[0]) return 3;
  if (wert <= grenzen[1]) return 2;
  if (wert <= grenzen[2]) return 1;
  return null;
}

/** Zeit als „0:27,4“. */
export function zeitText(sekunden: number): string {
  const zehntel = Math.floor(sekunden * 10 + 1e-6);
  const m = Math.floor(zehntel / 600);
  const s = Math.floor((zehntel % 600) / 10);
  return `${m}:${String(s).padStart(2, '0')},${zehntel % 10}`;
}
