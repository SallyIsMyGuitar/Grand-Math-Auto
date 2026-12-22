// Fortschritt je Welt (W2-2, W-E7, N39): Lehrkräfte und Orte jeder Spielwelt in fester Reihenfolge. Lehrkräfte, die in
// mehreren Welten auftreten, haben je Welt eine eigene Kennung (`<welt>-<person>`); Zahlenheim behält die Kennungen ohne
// Vorsatz. So bleiben Sterne je Welt getrennt, und Anbieter, Rezepte und Fortschritt verwenden dieselbe Kennung.
//
// Die Reihenfolge der Listen ist Teil des Spielstandscodes (Codeversion 5) und darf nur mit einer neuen Codeversion
// geändert werden. Anhängen innerhalb der reservierten Plätze (`WELT_PLAETZE`) ist erlaubt.

import { besondereOrte, entdeckungen } from './orteWelten';
import type { WeltId } from '../world/welten';

/** Die acht Lehrkräfte Zahlenheims in fester Reihenfolge (GDD 14.2). */
export const ZAHLENHEIM_TEACHERS = [
  'herr-ziffer',
  'frau-bruchmann',
  'herr-komma',
  'frau-mass',
  'herr-winkel',
  'frau-kubik',
  'herr-unbekannt',
  'frau-zufall',
] as const;

/** Die zwölf Lehrkräfte Termstadts (W-E4, W-E5): die acht aus Zahlenheim, danach die vier neuen. */
export const TERMSTADT_TEACHERS = [
  'termstadt-herr-ziffer',
  'termstadt-frau-bruchmann',
  'termstadt-herr-komma',
  'termstadt-frau-mass',
  'termstadt-herr-winkel',
  'termstadt-frau-kubik',
  'termstadt-herr-unbekannt',
  'termstadt-frau-zufall',
  'termstadt-frau-zirkel',
  'termstadt-herr-pfeil',
  'termstadt-herr-zins',
  'termstadt-frau-kehrwert',
] as const;

/** Die 16 Lehrkräfte Achsenburgs (AB-E2): die zwölf aus Termstadt, danach vier neue. */
export const ACHSENBURG_TEACHERS = [
  'achsenburg-herr-ziffer',
  'achsenburg-frau-bruchmann',
  'achsenburg-herr-komma',
  'achsenburg-frau-mass',
  'achsenburg-herr-winkel',
  'achsenburg-frau-kubik',
  'achsenburg-herr-unbekannt',
  'achsenburg-frau-zufall',
  'achsenburg-frau-zirkel',
  'achsenburg-herr-pfeil',
  'achsenburg-herr-zins',
  'achsenburg-frau-kehrwert',
  'achsenburg-herr-gerade',
  'achsenburg-herr-binom',
  'achsenburg-frau-scheitel',
  'achsenburg-frau-raute',
] as const;

/** Die 20 Lehrkräfte Wurzelburgs (WB-E2): die 16 aus Achsenburg, danach vier neue. */
export const WURZELBURG_TEACHERS = [
  'wurzelburg-herr-ziffer',
  'wurzelburg-frau-bruchmann',
  'wurzelburg-herr-komma',
  'wurzelburg-frau-mass',
  'wurzelburg-herr-winkel',
  'wurzelburg-frau-kubik',
  'wurzelburg-herr-unbekannt',
  'wurzelburg-frau-zufall',
  'wurzelburg-frau-zirkel',
  'wurzelburg-herr-pfeil',
  'wurzelburg-herr-zins',
  'wurzelburg-frau-kehrwert',
  'wurzelburg-herr-gerade',
  'wurzelburg-herr-binom',
  'wurzelburg-frau-scheitel',
  'wurzelburg-frau-raute',
  'wurzelburg-herr-kathete',
  'wurzelburg-frau-wurzel',
  'wurzelburg-frau-kreisel',
  'wurzelburg-frau-strahl',
] as const;

/** Die fünf besonderen Orte (GDD 14.4, Voraussetzung für das Meisterabzeichen). IDs aus `orte.ts`. */
export const ZAHLENHEIM_SPECIAL_PLACES = [
  'ort-besonderer-hinterhof',
  'ort-besonderer-aussichtspunkt',
  'ort-besonderer-werkstatt',
  'ort-besonderer-unterirdisch',
  'ort-besonderer-labor',
] as const;

/** Die sieben freiwilligen Entdeckungsorte (K-Q, keine Voraussetzung). IDs aus `orte.ts`. */
export const ZAHLENHEIM_DISCOVERY_PLACES = [
  'ort-entdeckung-marktbrunnen',
  'ort-entdeckung-kirchturmuhr',
  'ort-entdeckung-stadtpark',
  'ort-entdeckung-sprungturm',
  'ort-entdeckung-weiher',
  'ort-entdeckung-linde',
  'ort-entdeckung-grenzstein',
] as const;

export type ZahlenheimTeacherId = (typeof ZAHLENHEIM_TEACHERS)[number];
export type TermstadtTeacherId = (typeof TERMSTADT_TEACHERS)[number];
export type AchsenburgTeacherId = (typeof ACHSENBURG_TEACHERS)[number];
export type WurzelburgTeacherId = (typeof WURZELBURG_TEACHERS)[number];
export type TeacherId = ZahlenheimTeacherId | TermstadtTeacherId | AchsenburgTeacherId | WurzelburgTeacherId;

export interface WeltListen {
  readonly teachers: readonly TeacherId[];
  readonly specialPlaces: readonly string[];
  readonly discoveryPlaces: readonly string[];
}

/** Lehrkräfte und Orte je Welt. Leere Listen: Welt ist noch nicht bespielt. */
export const WELT_LISTEN: Readonly<Record<WeltId, WeltListen>> = {
  zahlenheim: { teachers: ZAHLENHEIM_TEACHERS, specialPlaces: ZAHLENHEIM_SPECIAL_PLACES, discoveryPlaces: ZAHLENHEIM_DISCOVERY_PLACES },
  termstadt: { teachers: TERMSTADT_TEACHERS, specialPlaces: besondereOrte('termstadt'), discoveryPlaces: entdeckungen('termstadt') },
  achsenburg: { teachers: ACHSENBURG_TEACHERS, specialPlaces: besondereOrte('achsenburg'), discoveryPlaces: entdeckungen('achsenburg') },
  wurzelburg: { teachers: WURZELBURG_TEACHERS, specialPlaces: besondereOrte('wurzelburg'), discoveryPlaces: entdeckungen('wurzelburg') },
};

/** Welten mit eigenem Block in Codeversion 5, in Codereihenfolge. */
export const BLOCK_WELTEN = ['termstadt', 'achsenburg', 'wurzelburg'] as const satisfies readonly WeltId[];
export type BlockWelt = (typeof BLOCK_WELTEN)[number];

/**
 * Reservierte Plätze je Weltblock: Lehrkräfte und besondere Orte nach den Richtwerten in GDD 8.5 (N33), Entdeckungsorte
 * mit Reserve. Die Blocklänge hängt nur davon ab, nicht von der Zahl der schon vergebenen Kennungen.
 */
export const WELT_PLAETZE: Readonly<Record<BlockWelt, { readonly teachers: number; readonly specialPlaces: number; readonly discoveryPlaces: number }>> = {
  termstadt: { teachers: 12, specialPlaces: 8, discoveryPlaces: 12 },
  achsenburg: { teachers: 16, specialPlaces: 12, discoveryPlaces: 12 },
  wurzelburg: { teachers: 20, specialPlaces: 15, discoveryPlaces: 13 },
};

/** Alle Lehrkräfte und Orte aller Welten in Codereihenfolge. */
export const ALLE_LEHRKRAEFTE: readonly TeacherId[] = Object.values(WELT_LISTEN).flatMap((w) => w.teachers);
export const ALLE_BESONDEREN_ORTE: readonly string[] = Object.values(WELT_LISTEN).flatMap((w) => w.specialPlaces);
export const ALLE_ORTE: readonly string[] = Object.values(WELT_LISTEN).flatMap((w) => [...w.specialPlaces, ...w.discoveryPlaces]);

const PERSON = /^(?:termstadt|achsenburg|wurzelburg)-/;

/** Person hinter einer Lehrkraftkennung: `termstadt-herr-ziffer` → `herr-ziffer` (Name, Porträt, Figur). */
export function personVon(teacherId: string): string {
  return teacherId.replace(PERSON, '');
}
