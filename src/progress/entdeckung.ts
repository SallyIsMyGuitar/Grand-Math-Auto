// Entdeckung von Orten durch Annäherung (SP-3, docs/spiel/SPIELSYSTEM.md 5). Reine Funktionen; unabhängig von Phaser und DOM.

import { ORTE_FOLGEWELTEN } from './orteWelten';
import { ALLE_ORTE } from './welten';

/** Umkreis in Weltpixeln, in dem ein Ort beim Hinkommen (zu Fuß oder im Fahrzeug) entdeckt wird. */
export const ENTDECKUNGS_RADIUS = 72;

/**
 * Orte, die nur über ein Zugangsrätsel entdeckt werden (GDD 14.4, S-E5): Unterirdischer Raum und Geheimes Forschungslabor.
 * Annäherung allein entdeckt sie nicht.
 */
export const RAETSEL_ORTE: readonly string[] = ['ort-besonderer-unterirdisch', 'ort-besonderer-labor', ...ORTE_FOLGEWELTEN.filter((o) => o.raetsel).map((o) => o.id)];

export interface OrtPosition {
  readonly id: string;
  readonly name: string;
  readonly x: number;
  readonly y: number;
}

/** Entdeckbare Orte (besondere und freiwillige, ohne Rätselorte) aus den Kartenorten. */
export function entdeckbareOrte(places: readonly { id: string; name: string; x: number; y: number }[]): OrtPosition[] {
  return places.filter((p) => ALLE_ORTE.includes(p.id) && !RAETSEL_ORTE.includes(p.id)).map(({ id, name, x, y }) => ({ id, name, x, y }));
}

/** Noch nicht entdeckte Orte im Umkreis der Position. */
export function orteInReichweite(orte: readonly OrtPosition[], entdeckt: readonly string[], x: number, y: number, radius = ENTDECKUNGS_RADIUS): OrtPosition[] {
  return orte.filter((o) => !entdeckt.includes(o.id) && Math.hypot(o.x - x, o.y - y) <= radius);
}
