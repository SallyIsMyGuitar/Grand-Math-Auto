/** Zentrale Konstanten des technischen Prototyps (alle Einheiten: Weltpixel bzw. Sekunden). */

/** Gewünschte sichtbare Welthöhe in Weltpixeln; daraus ergibt sich der feste Kamerazoom. */
export const VIEW_HEIGHT_WORLD_PX = 360;
export const MIN_ZOOM = 0.5;
export const MAX_ZOOM = 4;

/** Fester Simulationsschritt (deterministisch, unabhängig von der Bildrate). */
export const FIXED_STEP_SECONDS = 1 / 60;
/** Obergrenze der pro Bild nachzuholenden Zeit (verhindert Spiral of Death nach Tab-Wechsel o. Ä.). */
export const MAX_FRAME_SECONDS = 0.1;

export const PLAYER = {
  radius: 8,
  speed: 120,
} as const;

/** Maximale Entfernung (Mittelpunkt Spielfigur – Mittelpunkt Fahrzeug) zum Einsteigen. */
export const ENTER_DISTANCE = 44;
/** Maximale Entfernung (Spielfigur – Fahrzeugzugangspunkt), von der aus eingestiegen werden kann. */
export const ACCESS_REACH = 36;

/**
 * Maximale Entfernung (Mittelpunkt Spielfigur – Mittelpunkt Anbieter) für Lehrkraft/Terminal. Zusätzlich muss die
 * Strecke frei von Hindernissen sein (keine Interaktion durch Wände).
 */
export const PROVIDER_REACH = 48;

export const COLORS = {
  grass: 0x789b60,
  grassDark: 0x66874f,
  road: 0x777d83,
  roadMarking: 0xe8e6dc,
  sidewalk: 0xb9b5aa,
  roof: 0xb77752,
  roofDark: 0x8f5a3c,
  wall: 0xe4d9c3,
  hedge: 0x4f7040,
  tree: 0x4a7a3a,
  trunk: 0x6b4a2f,
  water: 0x5999c5,
  player: 0xf2f2f2,
  playerOutline: 0x23272b,
  vehicle: 0xc8453a,
  vehicleDark: 0x8e2d26,
  glass: 0xcfe6f2,
  /** Mission (DESIGN_SYSTEM.md) */
  teacher: 0xddbb65,
  /** Terminal (DESIGN_SYSTEM.md) */
  terminal: 0x5999c5,
} as const;
