// Fortschrittsmodell (SP-1, docs/spiel/SPIELSYSTEM.md 3): globales XP-Konto, je Welt Lehrkräfte (entdeckt, drei Sterne,
// Spezialmission) und entdeckte Orte. Reine Funktionen über unveränderliche, JSON-kompatible Daten; unabhängig von
// Phaser und DOM. Rang und Meisterabzeichen werden abgeleitet, nicht gespeichert.
//
// Listen der Lehrkräfte und Orte je Welt: `welten.ts`. Ihre Reihenfolge ist Teil des Spielstandscodes (SP-2) und darf nur mit einer neuen Codeversion geändert werden.

import { XP_REWARD } from '../missions/balancing';
import type { MissionStage } from '../missions/types';
import { rankFor, type Rank } from './ranks';
import { BELOHNUNGSSPIELE, belohnungFrei, type BelohnungsId, type Medaille } from './belohnung';
import {
  ALLE_BESONDEREN_ORTE,
  ALLE_LEHRKRAEFTE,
  ALLE_ORTE,
  WELT_LISTEN,
  ZAHLENHEIM_DISCOVERY_PLACES,
  ZAHLENHEIM_SPECIAL_PLACES,
  type TeacherId,
} from './welten';
import { WELT_IDS, type WeltId } from '../world/welten';
import { gleicheFigur, gueltigeFigur, normaleFigur, type FigurWahl } from './figur';
import { figurFrei } from './kleidung';

/**
 * BE-4: die sechs kleinen Begebenheiten in Codereihenfolge (Bits 84–89 der Codeversion 3). IDs aus
 * `src/leben/begebenheiten.ts`; die Reihenfolge darf nur mit einer neuen Codeversion geändert werden.
 */
export const ZAHLENHEIM_BEGEBENHEITEN = ['minka', 'strolch', 'ball', 'paket', 'brief', 'drachen'] as const;
/** IM-4: je sechs Begebenheiten der Welten 2 bis 4 in Codereihenfolge (Zusatzblock der Codeversion 5). */
export const TERMSTADT_BEGEBENHEITEN = ['ts-hut', 'ts-kruemel', 'ts-paket', 'ts-ball', 'ts-brief', 'ts-schluessel'] as const;
export const ACHSENBURG_BEGEBENHEITEN = ['ab-krone', 'ab-traubi', 'ab-paket', 'ab-brief', 'ab-fernglas', 'ab-drachen'] as const;
export const WURZELBURG_BEGEBENHEITEN = ['wb-laterne', 'wb-fussel', 'wb-pfote', 'wb-paket', 'wb-brief', 'wb-eimer'] as const;
export const WELT_BEGEBENHEITEN = {
  zahlenheim: ZAHLENHEIM_BEGEBENHEITEN,
  termstadt: TERMSTADT_BEGEBENHEITEN,
  achsenburg: ACHSENBURG_BEGEBENHEITEN,
  wurzelburg: WURZELBURG_BEGEBENHEITEN,
} as const satisfies Readonly<Record<WeltId, readonly string[]>>;
const ALLE_BEGEBENHEITEN: readonly string[] = WELT_IDS.flatMap((w) => WELT_BEGEBENHEITEN[w]);

/**
 * GE-1: weitere Geschichten je Welt in Codereihenfolge (Zusatzblock der Codeversion 5). IDs aus `src/missions/geschichten.ts`.
 * Neue Geschichten nur am Ende der Welt ergänzen, höchstens `GESCHICHTEN_PLAETZE` je Welt.
 */
export const WELT_GESCHICHTEN: Readonly<Record<WeltId, readonly string[]>> = {
  zahlenheim: ['zh-huetchen', 'zh-torte'],
  termstadt: ['ts-chor', 'ts-rasen', 'ts-schnitzeljagd', 'ts-papagei'],
  achsenburg: ['ab-teddy', 'ab-gaeste', 'ab-kasse', 'ab-kerzen'],
  wurzelburg: ['wb-spuk', 'wb-pizza', 'wb-orakel', 'wb-nebel'],
};
/** Reservierte Plätze je Welt im Spielstandscode. */
export const GESCHICHTEN_PLAETZE = 5;
const ALLE_GESCHICHTEN: readonly string[] = WELT_IDS.flatMap((w) => WELT_GESCHICHTEN[w]);

/** Erledigte Begebenheiten einer Welt. */
export function begebenheitenVon(state: ProgressState, welt: WeltId): readonly string[] {
  const alle: readonly string[] = WELT_BEGEBENHEITEN[welt];
  return (state.begebenheiten ?? []).filter((b) => alle.includes(b));
}

/** Alle zwölf Entdeckungsorte in Codereihenfolge. */
export const ZAHLENHEIM_PLACES: readonly string[] = [...ZAHLENHEIM_SPECIAL_PLACES, ...ZAHLENHEIM_DISCOVERY_PLACES];

/** Größter darstellbarer XP-Stand (20 Bit im Spielstandscode). */
export const MAX_XP = 0xfffff;

export * from './welten';

export interface TeacherProgress {
  readonly found: boolean;
  /** Stern je Stufe 1, 2, 3. */
  readonly stars: readonly [boolean, boolean, boolean];
  /** Spezialmission erfolgreich abgeschlossen. */
  readonly special: boolean;
}

export interface ProgressState {
  readonly xp: number;
  /** Je Lehrkraft aller Welten (alle Schlüssel immer vorhanden). */
  readonly teachers: Readonly<Record<TeacherId, TeacherProgress>>;
  /** Entdeckte Orte aller Welten (IDs aus `ALLE_ORTE`), in Codereihenfolge. */
  readonly places: readonly string[];
  /** Auszeichnung „Volltreffer“: erstes Tor der Spielfigur beim Fußballspiel (FB-E1). Fehlt = nicht erreicht. */
  readonly volltreffer?: boolean;
  /** BE-4: erledigte Begebenheiten aller Welten (IDs aus `WELT_BEGEBENHEITEN`), in Codereihenfolge. Fehlt = keine. */
  readonly begebenheiten?: readonly string[];
  /** GE-1: abgeschlossene weitere Geschichten aller Welten (IDs aus `WELT_GESCHICHTEN`), in Codereihenfolge. Fehlt = keine. */
  readonly geschichten?: readonly string[];
  /** BS-E1: beste Medaille je Belohnungsspiel. Fehlt (oder fehlt ein Schlüssel) = keine Medaille. */
  readonly medaillen?: Readonly<Partial<Record<BelohnungsId, Medaille>>>;
  /** FA-1: Aussehen der Spielfigur (Auswahlnummern). Fehlt = Standardfigur. */
  readonly figur?: FigurWahl;
}

/** Ereignisse einer Änderung, z. B. für Einblendungen (SP-3). */
export type ProgressEvent =
  | { readonly kind: 'xp'; readonly amount: number }
  | { readonly kind: 'rank'; readonly rank: Rank }
  | { readonly kind: 'teacher_found'; readonly teacherId: TeacherId }
  | { readonly kind: 'star'; readonly teacherId: TeacherId; readonly stage: MissionStage }
  | { readonly kind: 'special_unlocked'; readonly teacherId: TeacherId }
  | { readonly kind: 'special_done'; readonly teacherId: TeacherId }
  /** GE-1: weitere Geschichte abgeschlossen (einmalig 50 XP). */
  | { readonly kind: 'geschichte_done'; readonly id: string }
  | { readonly kind: 'place_found'; readonly placeId: string; readonly special: boolean }
  /** Meisterabzeichen einer Welt neu erreicht. */
  | { readonly kind: 'master_badge'; readonly welt: WeltId }
  /** Alle vier Meisterabzeichen erreicht (N26). */
  | { readonly kind: 'gesamtauszeichnung' }
  /** Tor der Spielfigur beim Fußballspiel; `erstes` = Volltreffer neu erreicht (30 XP), sonst ohne Belohnung. */
  | { readonly kind: 'tor'; readonly erstes: boolean }
  /** BS-E1: Belohnungsspiel durch den XP-Stand neu freigeschaltet. */
  | { readonly kind: 'belohnung_frei'; readonly spiel: BelohnungsId }
  /** BS-E1: Belohnungsspiel beendet; `neu` = bessere Medaille als bisher (dann gespeichert). Ohne XP. */
  /** BE-4: Begebenheit erledigt (einmalig 20 XP). */
  | { readonly kind: 'begebenheit'; readonly id: string }
  | { readonly kind: 'medaille'; readonly spiel: BelohnungsId; readonly medaille: Medaille | null; readonly neu: boolean };

export interface ProgressChange {
  readonly state: ProgressState;
  readonly events: readonly ProgressEvent[];
}

const EMPTY_TEACHER: TeacherProgress = { found: false, stars: [false, false, false], special: false };

export function emptyProgress(): ProgressState {
  const teachers = Object.fromEntries(ALLE_LEHRKRAEFTE.map((id) => [id, EMPTY_TEACHER])) as Record<TeacherId, TeacherProgress>;
  return { xp: 0, teachers, places: [] };
}

export function isTeacherId(id: string): id is TeacherId {
  return (ALLE_LEHRKRAEFTE as readonly string[]).includes(id);
}

export function isSpecialPlace(id: string): boolean {
  return ALLE_BESONDEREN_ORTE.includes(id);
}

/** Zahl der erworbenen Sterne einer Welt (Zahlenheim: 0 bis 24). */
export function starCount(state: ProgressState, welt: WeltId = 'zahlenheim'): number {
  return WELT_LISTEN[welt].teachers.reduce((n, id) => n + state.teachers[id].stars.filter(Boolean).length, 0);
}

/** Stufe wählbar? Stufe 1 immer; Stufe n + 1 nach dem Stern auf Stufe n (GDD 7.4). Unbekannte Anbieter: nur Stufe 1. */
export function stageUnlocked(state: ProgressState, providerId: string, stage: MissionStage): boolean {
  if (stage === 1) return true;
  if (!isTeacherId(providerId)) return false;
  return state.teachers[providerId].stars[stage - 2] === true;
}

/** Hat die Spielerin oder der Spieler in dieser Welt schon etwas entdeckt oder erreicht? */
export function weltBegonnen(state: ProgressState, welt: WeltId): boolean {
  const { teachers, specialPlaces, discoveryPlaces } = WELT_LISTEN[welt];
  return (
    teachers.some((id) => {
      const t = state.teachers[id];
      return t.found || t.special || t.stars.some(Boolean);
    }) || [...specialPlaces, ...discoveryPlaces].some((p) => state.places.includes(p)) || begebenheitenVon(state, welt).length > 0
  );
}

/** Welten, deren Lehrkräfte eine Spezialmission haben. */
export const WELTEN_MIT_SPEZIALMISSIONEN: readonly WeltId[] = ['zahlenheim', 'termstadt', 'achsenburg', 'wurzelburg'];
const hatSpezialmission = (teacherId: string): boolean =>
  WELTEN_MIT_SPEZIALMISSIONEN.some((w) => (WELT_LISTEN[w].teachers as readonly string[]).includes(teacherId));

/** Spezialmission angeboten? Nach dem ersten Stern der Lehrkraft (N38), solange nicht abgeschlossen. */
export function specialUnlocked(state: ProgressState, teacherId: string): boolean {
  if (!isTeacherId(teacherId) || !hatSpezialmission(teacherId)) return false;
  const t = state.teachers[teacherId];
  return t.stars.some(Boolean);
}

/** SP-8, MB-1: Stand der vier Bedingungen eines Meisterabzeichens (Anzeige im Abenteuerbuch). */
export interface MeisterFortschritt {
  readonly lehrkraefte: number;
  readonly sterne: number;
  readonly spezialmissionen: number;
  readonly besondereOrte: number;
}

/** Zielwerte des Meisterabzeichens einer Welt, abgeleitet aus ihren Listen (Zahlenheim: 8, 24, 8, 5). */
export function meisterZiel(welt: WeltId): MeisterFortschritt {
  const { teachers, specialPlaces } = WELT_LISTEN[welt];
  return { lehrkraefte: teachers.length, sterne: teachers.length * 3, spezialmissionen: teachers.length, besondereOrte: specialPlaces.length };
}

export function meisterFortschritt(state: ProgressState, welt: WeltId = 'zahlenheim'): MeisterFortschritt {
  const { teachers, specialPlaces } = WELT_LISTEN[welt];
  return {
    lehrkraefte: teachers.filter((id) => state.teachers[id].found).length,
    sterne: starCount(state, welt),
    spezialmissionen: teachers.filter((id) => state.teachers[id].special).length,
    besondereOrte: specialPlaces.filter((p) => state.places.includes(p)).length,
  };
}

/**
 * Meisterabzeichen einer Welt (GDD 8.4, N41): alle Lehrkräfte entdeckt, alle Sterne, alle Spezialmissionen, alle besonderen
 * Orte. Freiwillige Entdeckungsorte zählen nicht.
 */
export function hasMasterBadge(state: ProgressState, welt: WeltId = 'zahlenheim'): boolean {
  const ist = meisterFortschritt(state, welt);
  const soll = meisterZiel(welt);
  return soll.lehrkraefte > 0 && (Object.keys(soll) as (keyof MeisterFortschritt)[]).every((k) => ist[k] === soll[k]);
}

/** Zahl der erreichten Meisterabzeichen; alle vier ergeben die Gesamtauszeichnung (N26, D26). */
export function meisterAnzahl(state: ProgressState): number {
  return WELT_IDS.filter((w) => hasMasterBadge(state, w)).length;
}

/** Ergänzt XP-, Rang- und Abzeichenereignisse aus dem Vergleich alter und neuer Zustand. */
function finish(before: ProgressState, after: ProgressState, events: ProgressEvent[]): ProgressChange {
  if (after === before) return { state: before, events: [] };
  const out: ProgressEvent[] = [];
  if (after.xp > before.xp) out.push({ kind: 'xp', amount: after.xp - before.xp });
  out.push(...events);
  const r0 = rankFor(before.xp);
  const r1 = rankFor(after.xp);
  if (r1.nummer > r0.nummer) out.push({ kind: 'rank', rank: r1 });
  for (const id of BELOHNUNGSSPIELE) if (!belohnungFrei(before.xp, id) && belohnungFrei(after.xp, id)) out.push({ kind: 'belohnung_frei', spiel: id });
  for (const welt of WELT_IDS) if (!hasMasterBadge(before, welt) && hasMasterBadge(after, welt)) out.push({ kind: 'master_badge', welt });
  if (meisterAnzahl(before) < WELT_IDS.length && meisterAnzahl(after) === WELT_IDS.length) out.push({ kind: 'gesamtauszeichnung' });
  return { state: after, events: out };
}

function addXp(state: ProgressState, amount: number): ProgressState {
  if (amount <= 0) return state;
  return { ...state, xp: Math.min(MAX_XP, state.xp + amount) };
}

function setTeacher(state: ProgressState, id: TeacherId, t: TeacherProgress): ProgressState {
  return { ...state, teachers: { ...state.teachers, [id]: t } };
}

/** Abgeschlossene Mission nach dem Ergebnis von `evaluateMission`. */
export interface MissionResult {
  readonly providerId: string;
  readonly stage: MissionStage;
  readonly xp: number;
  /** Mindestleistung erreicht und Stern verfügbar (`evaluateMission(...).star`). */
  readonly star: boolean;
}

/**
 * Bucht eine vollständig abgeschlossene Mission: XP immer; ein Stern nur bei Lehrkräften und nur einmal je
 * Stufe. Der erste Stern einer Lehrkraft schaltet ihre Spezialmission frei. Aufträge anderer Anbieter bringen nur XP.
 */
export function recordMission(state: ProgressState, result: MissionResult): ProgressChange {
  let next = addXp(state, result.xp);
  const events: ProgressEvent[] = [];
  const id = result.providerId;
  if (result.star && isTeacherId(id) && stageUnlocked(state, id, result.stage)) {
    const t = next.teachers[id];
    const i = result.stage - 1;
    if (!t.stars[i]) {
      const hadStar = t.stars.some(Boolean);
      const stars = [...t.stars] as [boolean, boolean, boolean];
      stars[i] = true;
      next = setTeacher(next, id, { ...t, stars, found: true });
      events.push({ kind: 'star', teacherId: id, stage: result.stage });
      if (!hadStar && !t.special && hatSpezialmission(id)) events.push({ kind: 'special_unlocked', teacherId: id });
    }
  }
  return finish(state, next, events);
}

/** Lehrkraft entdeckt (erstes Gespräch, docs/spiel/SPIELSYSTEM.md 5). Keine XP. */
export function discoverTeacher(state: ProgressState, teacherId: string): ProgressChange {
  if (!isTeacherId(teacherId) || state.teachers[teacherId].found) return { state, events: [] };
  const next = setTeacher(state, teacherId, { ...state.teachers[teacherId], found: true });
  return finish(state, next, [{ kind: 'teacher_found', teacherId }]);
}

/** Ort entdeckt: einmalig 50 XP (besonderer Ort) bzw. 20 XP (freiwilliger Entdeckungsort). Unbekannte IDs: nichts. */
export function discoverPlace(state: ProgressState, placeId: string): ProgressChange {
  if (!ALLE_ORTE.includes(placeId) || state.places.includes(placeId)) return { state, events: [] };
  const special = isSpecialPlace(placeId);
  const places = ALLE_ORTE.filter((p) => p === placeId || state.places.includes(p));
  const next = addXp({ ...state, places }, special ? XP_REWARD.specialPlace : XP_REWARD.discoveryPlace);
  return finish(state, next, [{ kind: 'place_found', placeId, special }]);
}

/** Spezialmission abgeschlossen (S-E6): einmalig 100 XP. Nur wenn freigeschaltet und noch nicht abgeschlossen. */
export function completeSpecialMission(state: ProgressState, teacherId: string): ProgressChange {
  if (!isTeacherId(teacherId) || !specialUnlocked(state, teacherId) || state.teachers[teacherId].special) return { state, events: [] };
  const next = addXp(setTeacher(state, teacherId, { ...state.teachers[teacherId], special: true, found: true }), XP_REWARD.specialMission);
  return finish(state, next, [{ kind: 'special_done', teacherId }]);
}

/** GE-1: weitere Geschichte abgeschlossen: einmalig 50 XP. Unbekannte oder schon abgeschlossene IDs: nichts. */
export function completeGeschichte(state: ProgressState, id: string): ProgressChange {
  const bisher = state.geschichten ?? [];
  if (!ALLE_GESCHICHTEN.includes(id) || bisher.includes(id)) return { state, events: [] };
  const geschichten = ALLE_GESCHICHTEN.filter((g) => g === id || bisher.includes(g));
  const next = addXp({ ...state, geschichten }, XP_REWARD.geschichte);
  return finish(state, next, [{ kind: 'geschichte_done', id }]);
}

/**
 * Tor der Spielfigur beim Fußballspiel (FB-E1): Das erste Tor bringt einmalig 30 XP und die Auszeichnung „Volltreffer“;
 * jedes weitere Tor nur das Ereignis für die Einblendung, ohne Zustandsänderung.
 */
export function scoreGoal(state: ProgressState): ProgressChange {
  if (state.volltreffer) return { state, events: [{ kind: 'tor', erstes: false }] };
  const next = addXp({ ...state, volltreffer: true }, XP_REWARD.firstGoal);
  return finish(state, next, [{ kind: 'tor', erstes: true }]);
}

/** BE-4: Begebenheit erledigt: einmalig 20 XP. Unbekannte oder schon erledigte IDs: nichts. */
export function completeBegebenheit(state: ProgressState, id: string): ProgressChange {
  const alle = ALLE_BEGEBENHEITEN;
  const bisher = state.begebenheiten ?? [];
  if (!alle.includes(id) || bisher.includes(id)) return { state, events: [] };
  const begebenheiten = alle.filter((b) => b === id || bisher.includes(b));
  const next = addXp({ ...state, begebenheiten }, XP_REWARD.begebenheit);
  return finish(state, next, [{ kind: 'begebenheit', id }]);
}

/** BS-E1: beste Medaille eines Belohnungsspiels (null = keine). */
export function medailleVon(state: ProgressState, id: BelohnungsId): Medaille | null {
  return state.medaillen?.[id] ?? null;
}

/**
 * BS-E1: Ergebnis eines Belohnungsspiels. Gespeichert wird nur eine bessere Medaille als bisher; keine XP. Das Ereignis
 * entsteht immer (Einblendung), auch ohne Medaille oder ohne Verbesserung.
 */
export function recordMedal(state: ProgressState, id: BelohnungsId, medaille: Medaille | null): ProgressChange {
  const bisher = medailleVon(state, id);
  const neu = medaille !== null && (bisher === null || medaille > bisher);
  const event: ProgressEvent = { kind: 'medaille', spiel: id, medaille, neu };
  if (!neu) return { state, events: [event] };
  const next: ProgressState = { ...state, medaillen: { ...state.medaillen, [id]: medaille } };
  return finish(state, next, [event]);
}

/** FA-1: Aussehen der Spielfigur setzen (keine XP, keine Ereignisse). Ungültige Auswahl oder nicht freigespielte Teile (KS-1): nichts. */
export function setFigur(state: ProgressState, figur: FigurWahl): ProgressChange {
  if (!gueltigeFigur(figur) || !figurFrei(state, figur) || (state.figur && gleicheFigur(state.figur, figur))) return { state, events: [] };
  return { state: { ...state, figur: normaleFigur(figur) }, events: [] };
}

/** Fortschritt ohne Figur; „neues Spiel“ (Tutorial, Figurenauswahl) heißt: nichts erreicht, Aussehen egal. */
export function istNeuesSpiel(state: ProgressState): boolean {
  const { figur: _figur, ...rest } = state;
  void _figur;
  return sameProgress(rest, emptyProgress());
}

/** Wurde seit `a` etwas erreicht, das gesichert werden sollte? (Vergleich über den Inhalt.) */
export function sameProgress(a: ProgressState, b: ProgressState): boolean {
  if (!gleicheFigur(a.figur, b.figur)) return false;
  if (BELOHNUNGSSPIELE.some((id) => medailleVon(a, id) !== medailleVon(b, id))) return false;
  const ba = a.begebenheiten ?? [];
  const bb = b.begebenheiten ?? [];
  if (ba.length !== bb.length || ba.some((x, i) => bb[i] !== x)) return false;
  const ga = a.geschichten ?? [];
  const gb = b.geschichten ?? [];
  if (ga.length !== gb.length || ga.some((x, i) => gb[i] !== x)) return false;
  if (a.xp !== b.xp || !!a.volltreffer !== !!b.volltreffer || a.places.length !== b.places.length || a.places.some((p, i) => b.places[i] !== p)) return false;
  return ALLE_LEHRKRAEFTE.every((id) => {
    const x = a.teachers[id];
    const y = b.teachers[id];
    return x.found === y.found && x.special === y.special && x.stars.every((s, i) => s === y.stars[i]);
  });
}
