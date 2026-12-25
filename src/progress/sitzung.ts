// Tab-Sicherung (SP-2, S-E3, K-E, docs/spiel/SPIELSYSTEM.md 4.4): Der Fortschritt liegt zusätzlich im `sessionStorage` des Tabs.
// Er übersteht Neuladen und in der Regel das Verwerfen eines Hintergrund-Tabs durch iPadOS und verfällt beim Schließen
// des Tabs. Kein `localStorage`, keine Cookies (N21). Gespeichert wird nur der Spielstandscode, keine weiteren Daten.

import { decodeProgress, encodeProgressRaw } from './code';
import { emptyProgress } from './model';
import type { ProgressStore } from './store';

export const SITZUNG_SCHLUESSEL = 'gma.sitzung';
export const SITZUNG_GESICHERT_SCHLUESSEL = 'gma.sitzung.gesichert';

function speicher(): Storage | null {
  try {
    return globalThis.sessionStorage ?? null;
  } catch {
    return null; // z. B. gesperrter Speicher im privaten Modus
  }
}

let gestoert = false;

/** ST-3: Die letzte Tab-Sicherung ist gescheitert (Speicher gesperrt oder voll); ein Neuladen verliert den Fortschritt. */
export const tabSicherungGestoert = (): boolean => gestoert;

/** Stellt einen im Tab gesicherten Fortschritt wieder her. Liefert true, wenn etwas wiederhergestellt wurde. */
export function sitzungWiederherstellen(store: ProgressStore): boolean {
  const s = speicher();
  if (!s) return false;
  try {
    const code = s.getItem(SITZUNG_SCHLUESSEL);
    if (!code) return false;
    const aktuell = decodeProgress(code);
    if (!aktuell.ok) return false;
    const g = s.getItem(SITZUNG_GESICHERT_SCHLUESSEL);
    const gesichert = g ? decodeProgress(g) : null;
    store.restore(aktuell.state, gesichert?.ok ? gesichert.state : emptyProgress());
    return true;
  } catch {
    return false;
  }
}

/**
 * Schreibt jede Änderung in den Tab und warnt beim Verlassen der Seite mit ungesichertem Fortschritt (`beforeunload`,
 * soweit der Browser das zulässt). Liefert die Abmeldefunktion.
 */
export function sitzungVerbinden(store: ProgressStore, ziel: Window | null = typeof window === 'undefined' ? null : window): () => void {
  const schreiben = (): void => {
    const s = speicher();
    gestoert = true;
    if (!s) return;
    try {
      s.setItem(SITZUNG_SCHLUESSEL, encodeProgressRaw(store.state));
      s.setItem(SITZUNG_GESICHERT_SCHLUESSEL, encodeProgressRaw(store.gesicherterStand));
      gestoert = false;
    } catch {
      // Speicher voll oder gesperrt: der Code bleibt der einzige Weg. Das Menü weist darauf hin (`tabSicherungGestoert`).
    }
  };
  const offChange = store.onChange(schreiben);
  const offSaved = store.onSaved(schreiben);
  const beforeUnload = (e: BeforeUnloadEvent): void => {
    if (!store.unsaved) return;
    e.preventDefault();
    e.returnValue = '';
  };
  ziel?.addEventListener('beforeunload', beforeUnload);
  return () => {
    offChange();
    offSaved();
    ziel?.removeEventListener('beforeunload', beforeUnload);
  };
}

/** Neu beginnen (NB-1): entfernt die Tab-Sicherung vollständig (aktueller und zuletzt gesicherter Stand). */
export function sitzungLoeschen(): void {
  const s = speicher();
  if (!s) return;
  try {
    s.removeItem(SITZUNG_SCHLUESSEL);
    s.removeItem(SITZUNG_GESICHERT_SCHLUESSEL);
  } catch {
    // Speicher gesperrt: es gibt nichts zu löschen.
  }
}
