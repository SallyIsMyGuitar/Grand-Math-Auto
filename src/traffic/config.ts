import type { RoadClass } from '../world/spec/types';

/**
 * Parameter des automatischen Verkehrs (LW-1). Alle Werte sind **vorläufig** und für die Abnahme durch den Game Director
 * bestimmt (docs/welten/LEBENDIGE_WELT.md, L-E2); sie ändern weder Karte noch Kollision.
 */

/** Am Verkehr beteiligte Straßenklassen. Fußgängergassen sind nicht befahrbar, Feldwege bleiben ruhig. */
export const TRAFFIC_ROAD_CLASSES: readonly RoadClass[] = ['haupt', 'gewerbe', 'quartier', 'altstadt'];

/** Zahl der Verkehrsfahrzeuge in Zahlenheim (Game Director, 16.12.2026, L-E2). */
export const TRAFFIC_CAR_COUNT = 20;

/** Wunschgeschwindigkeit je Straßenklasse in Weltpixel/s (zum Vergleich: Spielfigur 120, gesteuertes Auto bis 260). */
export const TRAFFIC_SPEED: Readonly<Record<RoadClass, number>> = {
  haupt: 150,
  gewerbe: 130,
  quartier: 110,
  altstadt: 70,
  fussgaenger: 0,
  feldweg: 0,
};

/** Geschwindigkeit in Kreuzungen: geradeaus, abbiegen, wenden. */
export const TRAFFIC_TURN_SPEED = { straight: 110, right: 55, left: 65, uturn: 35 } as const;

/**
 * Gewicht einer Straßenklasse bei Routenwahl und Startverteilung: ergibt unterschiedliche Verkehrsdichte je Viertel (Z19).
 * Hauptring und Gewerbegebiet belebt, Wohnviertel mäßig, Altstadt ruhig.
 */
export const TRAFFIC_CLASS_WEIGHT: Readonly<Record<RoadClass, number>> = {
  haupt: 6,
  gewerbe: 3,
  quartier: 2,
  altstadt: 1,
  fussgaenger: 0,
  feldweg: 0,
};

/** Bevorzugung von Geradeausfahrt gegenüber Abbiegen (Faktor auf das Gewicht). */
export const STRAIGHT_BONUS = 1.5;

export const TRAFFIC_ACCEL = 120;
/** Komfortverzögerung für die Abstandsregelung; Notbremsung bis `TRAFFIC_HARD_BRAKE`. */
export const TRAFFIC_BRAKE = 260;
export const TRAFFIC_HARD_BRAKE = 600;
/** Mindestabstand (Lücke) zum Hindernis vor dem Fahrzeug in px. */
export const TRAFFIC_GAP = 10;
/**
 * Haltelinie: so weit vor dem Kreuzungsrand halten Verkehrsfahrzeuge (px), damit der Fußgängerüberweg (LW-3, 13 px vor dem
 * Kreuzungsrand, Fußgängerradius 6) frei bleibt.
 */
export const TRAFFIC_STOP_LINE_BACK = 24;
/** Abstand der Fahrzeugmittelpunkte beim Start. */
export const TRAFFIC_SPAWN_SPACING = 120;
/** Nach so langer Blockade durch die Spielfigur oder ein abgestelltes Fahrzeug wendet ein Verkehrsfahrzeug (s). */
export const TRAFFIC_UTURN_AFTER = 5;
/**
 * Sicherheitsventil gegen gegenseitige Blockaden zweier Verkehrsfahrzeuge (s): Danach ignoriert das wartende Fahrzeug
 * andere Verkehrsfahrzeuge kurz (`TRAFFIC_GHOST_FOR`). Spielfigur, Fahrzeuge der Spielfigur und Lehrkräfte nie.
 */
export const TRAFFIC_DEADLOCK_AFTER = 6;
export const TRAFFIC_GHOST_FOR = 1.5;
