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
  x: number;
  y: number;
  /** Blickrichtung in Radiant; 0 = Osten, π/2 = Süden (y wächst nach unten). */
  heading: number;
}

/** Datenformat einer Karte (JSON). Die Testkarte ist nicht die endgültige Spielwelt. */
export interface MapData {
  id: string;
  displayName: string;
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
}
