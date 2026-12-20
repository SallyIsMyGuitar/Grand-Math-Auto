// Auswertungswerte der Mathematikmissionen und der übrigen XP-Quellen. Endgültig festgelegt durch den Game Director
// (S-E1, 16.12.2026, SPIELSYSTEM.md 3.1); ersetzt die vorläufigen Werte aus MA-3. Die Sternschwelle (80 %) ist nach
// GDD 7.4 weiterhin in Spieltests zu prüfen.

/** XP je Aufgabe als Faktor der Missionsstufe s (XP = Faktor · s). */
export const XP_FACTOR = {
  /** Gelöst ohne Hilfe, ohne Fehl- und ohne Formversuch. */
  firstAttempt: 10,
  /** Gelöst nach Hinweis 1 oder 2 oder nach mindestens einem Fehl- oder Formversuch. */
  afterCorrection: 5,
  /** Mit Musterlösung bearbeitet (gelöst oder übersprungen). */
  withSolution: 2,
} as const;

/** Einmalige XP für Spezialmissionen und Entdeckungen (S-E1). Lehrkräfte zu entdecken bringt keine XP. */
export const XP_REWARD = {
  specialMission: 100,
  specialPlace: 50,
  discoveryPlace: 20,
  /** Erstes Tor der Spielfigur beim Fußballspiel (FB-E1, einmalig). */
  firstGoal: 30,
  /** BE-4: kleine Begebenheit ohne Mathematik, einmalig je Begebenheit (wie ein Entdeckungsort). */
  begebenheit: 20,
} as const;

/** Mindestzahl richtiger Erstversuche für einen Stern: 80 %, aufgerundet (3 von 3, 4 von 5, 8 von 10). */
export function starThreshold(taskCount: number): number {
  return Math.ceil((taskCount * 4) / 5);
}
