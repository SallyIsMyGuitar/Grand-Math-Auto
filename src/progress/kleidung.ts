// KS-1: Freispielbare Teile der Spielfigur. Reine Zierde ohne Wirkung auf das Spiel (N24). Ob ein Teil frei ist, folgt allein
// aus dem Fortschritt und wird nicht gespeichert (wie Rang und Meisterabzeichen).

import { BELOHNUNGSSPIELE } from './belohnung';
import { ALLE_WAHLFELDER, wahlWert, type AusstattungFeld, type FigurWahl, type WahlFeld } from './figur';
import { meisterAnzahl, type ProgressState } from './model';
import { RANKS } from './ranks';

export interface Bedingung {
  readonly feld: AusstattungFeld;
  readonly wert: number;
  /** Aufforderung an die Spielerin bzw. den Spieler. */
  readonly text: string;
  readonly ziel: number;
  readonly stand: (s: ProgressState) => number;
}

const spezial = (s: ProgressState): number => Object.values(s.teachers).filter((t) => t.special).length;
const sterne = (s: ProgressState): number => Object.values(s.teachers).reduce((n, t) => n + t.stars.filter(Boolean).length, 0);
const begebenheiten = (s: ProgressState): number => s.begebenheiten?.length ?? 0;
const besteMedaille = (s: ProgressState): number => Math.max(0, ...BELOHNUNGSSPIELE.map((id) => s.medaillen?.[id] ?? 0));
const TUEFTLER = RANKS[4]!;

export const BEDINGUNGEN: readonly Bedingung[] = [
  { feld: 'kopf', wert: 9, text: 'Schließe eine Spezialmission ab.', ziel: 1, stand: spezial },
  { feld: 'kopf', wert: 10, text: 'Sammle 12 Sterne.', ziel: 12, stand: sterne },
  { feld: 'kopf', wert: 11, text: 'Hole ein Meisterabzeichen.', ziel: 1, stand: meisterAnzahl },
  { feld: 'kopf', wert: 12, text: 'Hole alle vier Meisterabzeichen.', ziel: 4, stand: meisterAnzahl },
  { feld: 'brille', wert: 5, text: 'Hilf bei 3 Begebenheiten.', ziel: 3, stand: begebenheiten },
  { feld: 'brille', wert: 6, text: 'Hole eine Medaille in einem Belohnungsspiel.', ziel: 1, stand: (s) => Math.min(1, besteMedaille(s)) },
  { feld: 'muster', wert: 9, text: 'Schieße ein Tor auf dem Fußballplatz.', ziel: 1, stand: (s) => (s.volltreffer ? 1 : 0) },
  { feld: 'hals', wert: 4, text: 'Hole Gold in einem Belohnungsspiel.', ziel: 1, stand: (s) => (besteMedaille(s) === 3 ? 1 : 0) },
  { feld: 'ruecken', wert: 4, text: 'Schließe 3 Spezialmissionen ab.', ziel: 3, stand: spezial },
  { feld: 'ruecken', wert: 5, text: 'Hilf bei 6 Begebenheiten.', ziel: 6, stand: begebenheiten },
  { feld: 'ruecken', wert: 6, text: `Erreiche den Rang „${TUEFTLER.titel}“ (${TUEFTLER.abXp} XP).`, ziel: TUEFTLER.abXp, stand: (s) => s.xp },
];

export function bedingungFuer(feld: WahlFeld, wert: number): Bedingung | undefined {
  return BEDINGUNGEN.find((b) => b.feld === feld && b.wert === wert);
}

export function teilFrei(s: ProgressState, feld: WahlFeld, wert: number): boolean {
  const b = bedingungFuer(feld, wert);
  return !b || b.stand(s) >= b.ziel;
}

/** Sind alle Teile dieser Figur frei? */
export function figurFrei(s: ProgressState, w: FigurWahl): boolean {
  return ALLE_WAHLFELDER.every((f) => teilFrei(s, f, wahlWert(w, f)));
}

/** Teile, die durch eine Änderung neu frei geworden sind (Einblendung). */
export function neuFrei(vorher: ProgressState, nachher: ProgressState): readonly Bedingung[] {
  return BEDINGUNGEN.filter((b) => b.stand(vorher) < b.ziel && b.stand(nachher) >= b.ziel);
}
