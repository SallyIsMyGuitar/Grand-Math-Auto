// Vorläufige Auswertungswerte der wiederholbaren Mathematikmissionen (MA-3, M-E3, MISSIONEN_ZAHLENHEIM.md 2.3).
// VORLÄUFIG: Die Werte sind ein Startpunkt für den Vertikalschnitt und werden nach Spieltests vom Game Director
// festgelegt. Es wird nichts gespeichert; XP und Stern gelten nur für die Ergebnisübersicht der laufenden Sitzung.

/** XP je Aufgabe als Faktor der Missionsstufe s (XP = Faktor · s). */
export const XP_FACTOR = {
  /** Gelöst ohne Hilfe, ohne Fehl- und ohne Formversuch. */
  firstAttempt: 10,
  /** Gelöst nach Hinweis 1 oder 2 oder nach mindestens einem Fehl- oder Formversuch. */
  afterCorrection: 5,
  /** Mit Musterlösung bearbeitet (gelöst oder übersprungen). */
  withSolution: 2,
} as const;

/** Mindestzahl richtiger Erstversuche für einen Stern: 80 %, aufgerundet (3 von 3, 4 von 5, 8 von 10). */
export function starThreshold(taskCount: number): number {
  return Math.ceil((taskCount * 4) / 5);
}
