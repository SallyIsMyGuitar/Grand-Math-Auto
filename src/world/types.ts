import type { FahrbareArt } from '../entities/vehicle';

export interface Vec2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type ObstacleKind = 'tree' | 'water' | 'fence';

export interface Building extends Rect {
  id: string;
}

export interface Obstacle extends Rect {
  kind: ObstacleKind;
}

export interface Road extends Rect {
  /** Richtung der Mittellinie: true = waagerecht (Ost–West). */
  horizontal: boolean;
}

export interface VehicleSpawn {
  id: string;
  type: 'car';
  /** F-1: fahrbare Fahrzeugart; ohne Angabe Kleinwagen. */
  kind?: FahrbareArt;
  x: number;
  y: number;
  /** Blickrichtung in Radiant; 0 = Osten, π/2 = Süden (y wächst nach unten). */
  heading: number;
}

/**
 * `npc`: Aufgaben-NPC in einem Innenraum oder Marktverkäufer (GB-2, LW-7), fiktive Person, keine Lehrkraft.
 * `passant`: bewegte Person (Fußgänger oder Fußballer, LW-6), nur Gespräch ohne Auftrag; nie in den Kartendaten.
 */
/** `raetsel`: Tür eines Rätselorts (SP-6), nur zu Fuß, nie auf der Minimap. */
export type ProviderKind = 'teacher' | 'terminal' | 'npc' | 'passant' | 'raetsel';

/**
 * Angebotsvorschau eines Missionsanbieters (GAME-03). Reine Platzhalterdaten: `preview` ist immer `true`, es gibt
 * weder Aufgaben noch Annahme. GAME-04 ersetzt die Vorschau über die stabile `id` durch echte Missionsangebote.
 */
export interface OfferPreview {
  id: string;
  title: string;
  description: string;
  preview: true;
}

/** Stationärer Missionsanbieter (Lehrkraft oder Auftragsterminal) an einer festen Weltposition. */
export interface Provider {
  /** Stabile, eindeutige ID (Verweis aus späteren Missionen und Speicherständen). */
  id: string;
  kind: ProviderKind;
  /** Neutraler, fiktiver Anzeigename (keine reale Person). */
  displayName: string;
  x: number;
  y: number;
  /** Kurzer Begrüßungstext im Dialogfenster. */
  greeting: string;
  /** EZ-1: alle Sätze einer Person ohne Auftrag; bei jedem Ansprechen folgt der nächste. */
  saetze?: readonly string[];
  /**
   * Platzhalter-Angebotsvorschau (nur Diedorf-Testfixture). Fehlt sie, ist der Anbieter ein reiner Charakter ohne Angebot
   * (Zahlenheim, G9): das Dialogfenster zeigt dann nur Name und Begrüßung, keinen Angebotsblock und kein „Annehmen“.
   */
  offer?: OfferPreview;
  /**
   * true: bis zur ersten Begegnung verborgen (N36, N78, N16). Minimap und Darstellung zeigen den Anbieter erst nach der
   * Entdeckung (`GameCore.isRevealed`, ZH-21). Fehlt das Feld, ist der Anbieter immer sichtbar (Diedorf-Fixture).
   */
  concealed?: boolean;
  /** Nur Aufgaben-NPCs (GB-2): Innenraum, in dem der Anbieter steht. Fehlt es, steht der Anbieter im Freien. */
  interiorId?: string;
}

/** Datenformat einer Karte (JSON). Die Testkarte ist nicht die endgültige Spielwelt. */
export interface MapData {
  id: string;
  displayName: string;
  /**
   * Kurzer Weltname für den HUD-Titel (O-E3, Optik O-4). Ist er gesetzt, zeigt der HUD nur ihn – ohne Prototyp-Hinweis;
   * der Entwicklungsstand steht dann im Menü. Fehlt er, bleibt es bei `displayName` plus Hinweis (Diedorf-Testkarte).
   */
  hudTitle?: string;
  /** Hinweis, dass es sich um eine provisorische Karte handelt. */
  placeholder: boolean;
  width: number;
  height: number;
  /** Dicke der sichtbaren und kollidierenden Kartenbegrenzung. */
  borderThickness: number;
  spawn: Vec2;
  roads: Road[];
  sidewalks: Rect[];
  buildings: Building[];
  obstacles: Obstacle[];
  vehicles: VehicleSpawn[];
  /** Stationäre Lehrkräfte und Auftragsterminals. */
  providers: Provider[];
}
