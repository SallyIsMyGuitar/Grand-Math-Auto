// TU-1: Merker des Tutorials im `sessionStorage` des Tabs (wie die Tab-Sicherung SP-2): laufender Schritt bzw. „fertig“ und
// bereits gezeigte Ersthinweise. Kein `localStorage`, keine Cookies, keine personenbezogenen Daten (N21, docs/betrieb/DATENSCHUTZ.md).
// Ein neues Spiel erkennt das Tutorial am leeren Fortschritt; wer einen Spielstandscode lädt, bekommt es nicht.

import { istSchritt, type TutorialStand } from './ablauf';

export const TUTORIAL_SCHLUESSEL = 'gma.tutorial';
export const HINWEISE_SCHLUESSEL = 'gma.tutorial.hinweise';
/** TU-2: Mia hat das Abenteuerbuch schon verschenkt (oder die Einführung wurde übersprungen). */
export const BUCH_SCHLUESSEL = 'gma.tutorial.buch';
/** P2: Welten, die in diesem Tab schon begrüßt haben. */
export const WILLKOMMEN_SCHLUESSEL = 'gma.tutorial.willkommen';

function speicher(): Storage | null {
  try {
    return globalThis.sessionStorage ?? null;
  } catch {
    return null;
  }
}

/** Gespeicherter Stand: Schritt, „fertig“ oder null (noch nie gestartet). */
export function standLesen(): TutorialStand | null {
  try {
    const v = speicher()?.getItem(TUTORIAL_SCHLUESSEL) ?? null;
    if (v === 'fertig') return 'fertig';
    return istSchritt(v) ? v : null;
  } catch {
    return null;
  }
}

export function standSchreiben(stand: TutorialStand): void {
  try {
    speicher()?.setItem(TUTORIAL_SCHLUESSEL, stand);
  } catch {
    // Speicher gesperrt: Das Tutorial gilt nur für diese Seite.
  }
}

export function hinweiseLesen(): Set<string> {
  try {
    const v = speicher()?.getItem(HINWEISE_SCHLUESSEL) ?? '';
    return new Set(v.split(',').filter(Boolean));
  } catch {
    return new Set();
  }
}

export function hinweiseSchreiben(ids: Iterable<string>): void {
  try {
    speicher()?.setItem(HINWEISE_SCHLUESSEL, [...ids].join(','));
  } catch {
    // wie oben
  }
}

export function buchErhaltenLesen(): boolean {
  try {
    return speicher()?.getItem(BUCH_SCHLUESSEL) === '1';
  } catch {
    return false;
  }
}

export function buchErhaltenSchreiben(): void {
  try {
    speicher()?.setItem(BUCH_SCHLUESSEL, '1');
  } catch {
    // wie oben
  }
}

export function begruesstLesen(): Set<string> {
  try {
    return new Set((speicher()?.getItem(WILLKOMMEN_SCHLUESSEL) ?? '').split(',').filter(Boolean));
  } catch {
    return new Set();
  }
}

export function begruesstSchreiben(welt: string): void {
  try {
    speicher()?.setItem(WILLKOMMEN_SCHLUESSEL, [...begruesstLesen().add(welt)].join(','));
  } catch {
    // wie oben
  }
}

/** Neu beginnen (NB-1): Tutorialstand und gezeigte Ersthinweise vergessen; das Tutorial startet beim nächsten Spiel neu. */
export function merkerLoeschen(): void {
  try {
    const s = speicher();
    s?.removeItem(TUTORIAL_SCHLUESSEL);
    s?.removeItem(HINWEISE_SCHLUESSEL);
    s?.removeItem(BUCH_SCHLUESSEL);
    s?.removeItem(WILLKOMMEN_SCHLUESSEL);
  } catch {
    // wie oben
  }
}
