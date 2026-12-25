// NB-1: „Neu beginnen“ im Menü (Game Director 21.12.2026). Setzt den gesamten Fortschritt zurück (alle Welten, ein Spielstand),
// löscht Tab-Sicherung und Tutorial-Merker im `sessionStorage` und lädt die Seite neu, damit auch Weltzustand, laufende
// Spezialmissionen und Belohnungsspiele verschwinden. Danach erscheint die Weltenauswahl; Welt 1 beginnt mit dem Tutorial.
// Es entstehen keine neuen Daten (docs/betrieb/DATENSCHUTZ.md).

import { emptyProgress, sitzungLoeschen, type ProgressStore } from '../progress';
import { merkerLoeschen } from '../tutorial/merker';

/**
 * Leert den Fortschritt und alle Tab-Merker. Der leere Stand gilt als gesichert, damit beim anschließenden Neuladen keine
 * Rückfrage „Seite verlassen?“ erscheint. `neuLaden` ist im Spiel `location.reload()`.
 */
export function spielNeuBeginnen(store: ProgressStore, neuLaden: () => void = () => window.location.reload()): void {
  // Reihenfolge: erst den Store leeren (die Tab-Sicherung schreibt dabei noch den leeren Stand), dann die Schlüssel löschen.
  store.replace(emptyProgress());
  sitzungLoeschen();
  merkerLoeschen();
  neuLaden();
}
