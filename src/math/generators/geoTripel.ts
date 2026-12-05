// Pythagoreische Zahlentripel als Konstruktionshilfe der Geometrie-Generatoren (P2.2.3).
//
// Nur die Konstruktion nutzt sie: schräge Seiten erhalten ganzzahlige Längen, damit sie in Abbildung
// und Aufgabentext angegeben werden können. Schülerinnen und Schüler berechnen nie eine Seite
// aus einem Tripel (kein Satz des Pythagoras, keine Quadratwurzel).

/** [Waagerechter Versatz, Höhe, schräge Seite]: (3, 4, 5) und weitere mit Längen bis 17. */
export const PYTHAGORAS_TRIPEL: readonly (readonly [number, number, number])[] = [
  [3, 4, 5],
  [4, 3, 5],
  [6, 8, 10],
  [8, 6, 10],
  [5, 12, 13],
  [12, 5, 13],
  [8, 15, 17],
];

/** Höhen mit mindestens zwei waagerechten Versätzen, die zu ganzzahligen schrägen Seiten führen. */
export function hoehenMitVersaetzen(): readonly { h: number; versaetze: readonly { x: number; s: number }[] }[] {
  const liste: { h: number; versaetze: { x: number; s: number }[] }[] = [];
  for (let h = 3; h <= 16; h++) {
    const versaetze: { x: number; s: number }[] = [];
    for (let x = 1; x <= 20; x++) {
      const s = Math.round(Math.sqrt(x * x + h * h));
      if (s * s === x * x + h * h) {
        versaetze.push({ x, s });
      }
    }
    if (versaetze.length >= 2) {
      liste.push({ h, versaetze });
    }
  }
  return liste;
}
