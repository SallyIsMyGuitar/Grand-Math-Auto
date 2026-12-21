// Fortschrittsmodell (SP-1, SPIELSYSTEM.md 3): globales XP-Konto, je Welt Lehrkräfte (entdeckt, drei Sterne,
// Spezialmission) und entdeckte Orte. Reine Funktionen über unveränderliche, JSON-kompatible Daten; unabhängig von
// Phaser und DOM. Rang und Meisterabzeichen werden abgeleitet, nicht gespeichert.
//
// Die Reihenfolge der Listen ist Teil des Spielstandscodes (SP-2) und darf nur mit einer neuen Codeversion geändert werden.

import { XP_REWARD } from '../missions/balancing';
import type { MissionStage } from '../missions/types';
import { rankFor, type Rank } from './ranks';
import { BELOHNUNGSSPIELE, belohnungFrei, type BelohnungsId, type Medaille } from './belohnung';
import { gleicheFigur, gueltigeFigur, type FigurWahl } from './figur';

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

/**
 * BE-4: die sechs kleinen Begebenheiten in Codereihenfolge (Bits 84–89 der Codeversion 3). IDs aus
 * `src/leben/begebenheiten.ts`; die Reihenfolge darf nur mit einer neuen Codeversion geändert werden.
 */
export const ZAHLENHEIM_BEGEBENHEITEN = ['minka', 'strolch', 'ball', 'paket', 'brief', 'drachen'] as const;

/** Alle zwölf Entdeckungsorte in Codereihenfolge. */
export const ZAHLENHEIM_PLACES: readonly string[] = [...ZAHLENHEIM_SPECIAL_PLACES, ...ZAHLENHEIM_DISCOVERY_PLACES];

/** Größter darstellbarer XP-Stand (20 Bit im Spielstandscode). */
export const MAX_XP = 0xfffff;

export type TeacherId = (typeof ZAHLENHEIM_TEACHERS)[number];

export interface TeacherProgress {
  readonly found: boolean;
  /** Stern je Stufe 1, 2, 3. */
  readonly stars: readonly [boolean, boolean, boolean];
  /** Spezialmission erfolgreich abgeschlossen. */
  readonly special: boolean;
}

export interface ProgressState {
  readonly xp: number;
  /** Je Lehrkraft Zahlenheims (alle acht Schlüssel immer vorhanden). */
  readonly teachers: Readonly<Record<TeacherId, TeacherProgress>>;
  /** Entdeckte Orte (IDs aus `ZAHLENHEIM_PLACES`), in Codereihenfolge. */
  readonly places: readonly string[];
  /** Auszeichnung „Volltreffer“: erstes Tor der Spielfigur beim Fußballspiel (FB-E1). Fehlt = nicht erreicht. */
  readonly volltreffer?: boolean;
  /** BE-4: erledigte Begebenheiten (IDs aus `ZAHLENHEIM_BEGEBENHEITEN`), in Codereihenfolge. Fehlt = keine. */
  readonly begebenheiten?: readonly string[];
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
  | { readonly kind: 'place_found'; readonly placeId: string; readonly special: boolean }
  | { readonly kind: 'master_badge' }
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
  const teachers = Object.fromEntries(ZAHLENHEIM_TEACHERS.map((id) => [id, EMPTY_TEACHER])) as Record<TeacherId, TeacherProgress>;
  return { xp: 0, teachers, places: [] };
}

export function isTeacherId(id: string): id is TeacherId {
  return (ZAHLENHEIM_TEACHERS as readonly string[]).includes(id);
}

export function isSpecialPlace(id: string): boolean {
  return (ZAHLENHEIM_SPECIAL_PLACES as readonly string[]).includes(id);
}

/** Zahl der erworbenen Sterne in Zahlenheim (0 bis 24). */
export function starCount(state: ProgressState): number {
  return ZAHLENHEIM_TEACHERS.reduce((n, id) => n + state.teachers[id].stars.filter(Boolean).length, 0);
}

/** Stufe wählbar? Stufe 1 immer; Stufe n + 1 nach dem Stern auf Stufe n (GDD 7.4). Unbekannte Anbieter: nur Stufe 1. */
export function stageUnlocked(state: ProgressState, providerId: string, stage: MissionStage): boolean {
  if (stage === 1) return true;
  if (!isTeacherId(providerId)) return false;
  return state.teachers[providerId].stars[stage - 2] === true;
}

/** Spezialmission angeboten? Nach dem ersten Stern der Lehrkraft (N38), solange nicht abgeschlossen. */
export function specialUnlocked(state: ProgressState, teacherId: string): boolean {
  if (!isTeacherId(teacherId)) return false;
  const t = state.teachers[teacherId];
  return t.stars.some(Boolean);
}

/**
 * Meisterabzeichen Zahlenheim (GDD 8.4): alle Lehrkräfte entdeckt, alle 24 Sterne, alle acht Spezialmissionen, alle fünf
 * besonderen Orte. Freiwillige Entdeckungsorte zählen nicht.
 */
/** SP-8: Stand der vier Bedingungen des Meisterabzeichens (Anzeige im Abenteuerbuch). */
export interface MeisterFortschritt {
  readonly lehrkraefte: number;
  readonly sterne: number;
  readonly spezialmissionen: number;
  readonly besondereOrte: number;
}

export const MEISTER_ZIEL: MeisterFortschritt = { lehrkraefte: 8, sterne: 24, spezialmissionen: 8, besondereOrte: 5 };

export function meisterFortschritt(state: ProgressState): MeisterFortschritt {
  return {
    lehrkraefte: ZAHLENHEIM_TEACHERS.filter((id) => state.teachers[id].found).length,
    sterne: starCount(state),
    spezialmissionen: ZAHLENHEIM_TEACHERS.filter((id) => state.teachers[id].special).length,
    besondereOrte: ZAHLENHEIM_SPECIAL_PLACES.filter((p) => state.places.includes(p)).length,
  };
}

export function hasMasterBadge(state: ProgressState): boolean {
  return (
    ZAHLENHEIM_TEACHERS.every((id) => {
      const t = state.teachers[id];
      return t.found && t.stars.every(Boolean) && t.special;
    }) && ZAHLENHEIM_SPECIAL_PLACES.every((p) => state.places.includes(p))
  );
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
  if (!hasMasterBadge(before) && hasMasterBadge(after)) out.push({ kind: 'master_badge' });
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
 * Bucht eine vollständig abgeschlossene Mission: XP immer; ein Stern nur bei Lehrkräften Zahlenheims und nur einmal je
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
      if (!hadStar && !t.special) events.push({ kind: 'special_unlocked', teacherId: id });
    }
  }
  return finish(state, next, events);
}

/** Lehrkraft entdeckt (erstes Gespräch, SPIELSYSTEM.md 5). Keine XP. */
export function discoverTeacher(state: ProgressState, teacherId: string): ProgressChange {
  if (!isTeacherId(teacherId) || state.teachers[teacherId].found) return { state, events: [] };
  const next = setTeacher(state, teacherId, { ...state.teachers[teacherId], found: true });
  return finish(state, next, [{ kind: 'teacher_found', teacherId }]);
}

/** Ort entdeckt: einmalig 50 XP (besonderer Ort) bzw. 20 XP (freiwilliger Entdeckungsort). Unbekannte IDs: nichts. */
export function discoverPlace(state: ProgressState, placeId: string): ProgressChange {
  if (!ZAHLENHEIM_PLACES.includes(placeId) || state.places.includes(placeId)) return { state, events: [] };
  const special = isSpecialPlace(placeId);
  const places = ZAHLENHEIM_PLACES.filter((p) => p === placeId || state.places.includes(p));
  const next = addXp({ ...state, places }, special ? XP_REWARD.specialPlace : XP_REWARD.discoveryPlace);
  return finish(state, next, [{ kind: 'place_found', placeId, special }]);
}

/** Spezialmission abgeschlossen (S-E6): einmalig 100 XP. Nur wenn freigeschaltet und noch nicht abgeschlossen. */
export function completeSpecialMission(state: ProgressState, teacherId: string): ProgressChange {
  if (!isTeacherId(teacherId) || !specialUnlocked(state, teacherId) || state.teachers[teacherId].special) return { state, events: [] };
  const next = addXp(setTeacher(state, teacherId, { ...state.teachers[teacherId], special: true, found: true }), XP_REWARD.specialMission);
  return finish(state, next, [{ kind: 'special_done', teacherId }]);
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
  const alle: readonly string[] = ZAHLENHEIM_BEGEBENHEITEN;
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

/** FA-1: Aussehen der Spielfigur setzen (keine XP, keine Ereignisse). Ungültige Auswahl: nichts. */
export function setFigur(state: ProgressState, figur: FigurWahl): ProgressChange {
  if (!gueltigeFigur(figur) || (state.figur && gleicheFigur(state.figur, figur))) return { state, events: [] };
  return { state: { ...state, figur: { ...figur } }, events: [] };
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
  if (a.xp !== b.xp || !!a.volltreffer !== !!b.volltreffer || a.places.length !== b.places.length || a.places.some((p, i) => b.places[i] !== p)) return false;
  return ZAHLENHEIM_TEACHERS.every((id) => {
    const x = a.teachers[id];
    const y = b.teachers[id];
    return x.found === y.found && x.special === y.special && x.stars.every((s, i) => s === y.stars[i]);
  });
}
