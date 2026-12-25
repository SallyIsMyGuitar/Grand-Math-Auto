// SP-1: Fortschrittsmodell, Ränge, Sterne je Stufe, Freischaltungen (S-E1, docs/spiel/SPIELSYSTEM.md 3).
import { describe, expect, it } from 'vitest';
import { MissionController, abandonMission, type ActiveMission, type MissionState } from '../../src/missions';
import {
  completeSpecialMission,
  discoverPlace,
  discoverTeacher,
  emptyProgress,
  hasMasterBadge,
  meisterFortschritt,
  meisterZiel,
  MAX_XP,
  nextRank,
  ProgressStore,
  RANKS,
  rankFor,
  recordMission,
  scoreGoal,
  specialUnlocked,
  stageUnlocked,
  starCount,
  ZAHLENHEIM_DISCOVERY_PLACES,
  ZAHLENHEIM_SPECIAL_PLACES,
  ZAHLENHEIM_TEACHERS,
  type ProgressState,
} from '../../src/progress';

const kinds = (events: readonly { kind: string }[]): string[] => events.map((e) => e.kind);

describe('Ränge (S-E1)', () => {
  it('zehn Ränge mit den festgelegten Grenzen', () => {
    expect(RANKS.map((r) => [r.titel, r.abXp])).toEqual([
      ['Neuling', 0],
      ['Spurensucher', 100],
      ['Entdecker', 400],
      ['Abenteurer', 1000],
      ['Tüftler', 2200],
      ['Knobler', 4000],
      ['Könner', 7000],
      ['Experte', 12000],
      ['Meister', 20000],
      ['Legende', 32000],
    ]);
  });
  it('Rang genau an jeder Grenze und knapp darunter', () => {
    for (const r of RANKS) {
      expect(rankFor(r.abXp).nummer).toBe(r.nummer);
      if (r.abXp > 0) expect(rankFor(r.abXp - 1).nummer).toBe(r.nummer - 1);
    }
    expect(nextRank(0)?.titel).toBe('Spurensucher');
    expect(nextRank(32000)).toBeNull();
  });
});

describe('Missionen buchen', () => {
  it('XP immer, Stern nur bei Lehrkräften und einmal je Stufe', () => {
    let s = emptyProgress();
    let c = recordMission(s, { providerId: 'frau-bruchmann', stage: 1, xp: 40, star: true });
    expect(c.state.xp).toBe(40);
    expect(c.state.teachers['frau-bruchmann'].stars).toEqual([true, false, false]);
    expect(kinds(c.events)).toEqual(['xp', 'star', 'special_unlocked']);
    s = c.state;
    c = recordMission(s, { providerId: 'frau-bruchmann', stage: 1, xp: 50, star: true });
    expect(kinds(c.events)).toEqual(['xp']);
    expect(c.state.xp).toBe(90);
    c = recordMission(c.state, { providerId: 'npc-baeckerei', stage: 1, xp: 30, star: true });
    expect(c.state.xp).toBe(120);
    expect(kinds(c.events)).toEqual(['xp', 'rank']);
    expect(starCount(c.state)).toBe(1);
  });
  it('ohne Mindestleistung kein Stern, keine Freischaltung', () => {
    const c = recordMission(emptyProgress(), { providerId: 'herr-ziffer', stage: 1, xp: 25, star: false });
    expect(c.state.teachers['herr-ziffer'].stars).toEqual([false, false, false]);
    expect(specialUnlocked(c.state, 'herr-ziffer')).toBe(false);
  });
  it('Stern auf gesperrter Stufe wird nicht vergeben', () => {
    const c = recordMission(emptyProgress(), { providerId: 'herr-ziffer', stage: 2, xp: 100, star: true });
    expect(c.state.teachers['herr-ziffer'].stars).toEqual([false, false, false]);
    expect(c.state.xp).toBe(100);
  });
  it('Missionen mit 0 XP ändern nichts', () => {
    const s = emptyProgress();
    expect(recordMission(s, { providerId: 'x', stage: 1, xp: 0, star: false }).state).toBe(s);
  });
  it('XP werden bei 20 Bit gedeckelt', () => {
    const c = recordMission({ ...emptyProgress(), xp: MAX_XP - 5 }, { providerId: 'x', stage: 1, xp: 100, star: false });
    expect(c.state.xp).toBe(MAX_XP);
  });
});

describe('Stufenfreischaltung (GDD 7.4)', () => {
  it('Stufe 1 immer, Stufe 2 nach Stern 1, Stufe 3 nach Stern 2', () => {
    let s = emptyProgress();
    expect([1, 2, 3].map((st) => stageUnlocked(s, 'herr-komma', st as 1 | 2 | 3))).toEqual([true, false, false]);
    s = recordMission(s, { providerId: 'herr-komma', stage: 1, xp: 40, star: true }).state;
    expect([1, 2, 3].map((st) => stageUnlocked(s, 'herr-komma', st as 1 | 2 | 3))).toEqual([true, true, false]);
    s = recordMission(s, { providerId: 'herr-komma', stage: 2, xp: 80, star: true }).state;
    expect(stageUnlocked(s, 'herr-komma', 3)).toBe(true);
    expect(stageUnlocked(s, 'herr-ziffer', 2)).toBe(false);
    expect(stageUnlocked(s, 'npc-baeckerei', 2)).toBe(false);
  });
});

describe('Entdeckungen und Spezialmissionen', () => {
  it('Lehrkraft entdecken bringt keine XP, nur einmal ein Ereignis', () => {
    const c = discoverTeacher(emptyProgress(), 'frau-zufall');
    expect(c.state.teachers['frau-zufall'].found).toBe(true);
    expect(kinds(c.events)).toEqual(['teacher_found']);
    expect(c.state.xp).toBe(0);
    expect(discoverTeacher(c.state, 'frau-zufall').events).toEqual([]);
    expect(discoverTeacher(c.state, 'npc-x').events).toEqual([]);
  });
  it('besonderer Ort 50 XP, freiwilliger Ort 20 XP, unbekannte Orte nichts', () => {
    let c = discoverPlace(emptyProgress(), 'ort-besonderer-labor');
    expect(c.state.xp).toBe(50);
    expect(c.events).toContainEqual({ kind: 'place_found', placeId: 'ort-besonderer-labor', special: true });
    c = discoverPlace(c.state, 'ort-entdeckung-weiher');
    expect(c.state.xp).toBe(70);
    expect(discoverPlace(c.state, 'ort-entdeckung-weiher').events).toEqual([]);
    expect(discoverPlace(c.state, 'ort-lehrkraft-ziffer').events).toEqual([]);
    // Codereihenfolge unabhängig von der Fundreihenfolge
    expect(c.state.places).toEqual(['ort-besonderer-labor', 'ort-entdeckung-weiher']);
    c = discoverPlace(c.state, 'ort-besonderer-hinterhof');
    expect(c.state.places[0]).toBe('ort-besonderer-hinterhof');
  });
  it('Spezialmission nur nach erstem Stern, einmalig 100 XP', () => {
    let s = emptyProgress();
    expect(completeSpecialMission(s, 'herr-unbekannt').events).toEqual([]);
    s = recordMission(s, { providerId: 'herr-unbekannt', stage: 1, xp: 0, star: true }).state;
    const c = completeSpecialMission(s, 'herr-unbekannt');
    expect(c.state.xp).toBe(100);
    expect(kinds(c.events)).toEqual(['xp', 'special_done', 'rank']);
    expect(completeSpecialMission(c.state, 'herr-unbekannt').events).toEqual([]);
  });
});

function vollständig(): ProgressState {
  let s = emptyProgress();
  for (const id of ZAHLENHEIM_TEACHERS) {
    s = discoverTeacher(s, id).state;
    for (const st of [1, 2, 3] as const) s = recordMission(s, { providerId: id, stage: st, xp: 10, star: true }).state;
    s = completeSpecialMission(s, id).state;
  }
  for (const p of ZAHLENHEIM_SPECIAL_PLACES) s = discoverPlace(s, p).state;
  return s;
}

describe('Meisterabzeichen (GDD 8.4)', () => {
  it('alles erfüllt: Abzeichen, Ereignis genau beim letzten Schritt', () => {
    const s = vollständig();
    expect(hasMasterBadge(s)).toBe(true);
    expect(starCount(s)).toBe(24);
    expect(s.places.filter((p) => (ZAHLENHEIM_DISCOVERY_PLACES as readonly string[]).includes(p))).toEqual([]);
  });
  it('jede einzelne fehlende Bedingung verhindert das Abzeichen', () => {
    const s = vollständig();
    for (const id of ZAHLENHEIM_TEACHERS) {
      const t = s.teachers[id];
      for (const variant of [
        { ...t, found: false },
        { ...t, special: false },
        { ...t, stars: [true, true, false] as const },
        { ...t, stars: [false, true, true] as const },
      ]) {
        expect(hasMasterBadge({ ...s, teachers: { ...s.teachers, [id]: variant } })).toBe(false);
      }
    }
    for (const p of ZAHLENHEIM_SPECIAL_PLACES) expect(hasMasterBadge({ ...s, places: s.places.filter((x) => x !== p) })).toBe(false);
  });
  it('letzter besonderer Ort löst das Ereignis aus', () => {
    const s = vollständig();
    const ohne = { ...s, places: s.places.filter((x) => x !== 'ort-besonderer-labor') };
    expect(kinds(discoverPlace(ohne, 'ort-besonderer-labor').events)).toContain('master_badge');
  });
});

describe('ProgressStore', () => {
  it('meldet Änderungen und erkennt ungesicherten Fortschritt', () => {
    const store = new ProgressStore();
    const seen: string[][] = [];
    store.onChange((_s, ev) => seen.push(kinds(ev)));
    expect(store.unsaved).toBe(false);
    store.discoverTeacher('herr-winkel');
    expect(store.unsaved).toBe(true);
    store.markSaved();
    expect(store.unsaved).toBe(false);
    store.discoverTeacher('herr-winkel'); // keine Änderung, kein Ereignis
    expect(seen).toEqual([['teacher_found']]);
    store.replace(emptyProgress());
    expect(store.unsaved).toBe(false);
    expect(seen.length).toBe(2);
  });
});

describe('Gesichert gilt nur der Stand des Codes (SV-E1)', () => {
  it('Fortschritt nach dem Anzeigen des Codes bleibt ungesichert', () => {
    const store = new ProgressStore();
    store.discoverTeacher('herr-winkel');
    const zumCode = store.state;
    store.discoverTeacher('frau-bruchmann');
    store.markSaved(zumCode);
    expect(store.gesicherterStand).toBe(zumCode);
    expect(store.unsaved).toBe(true);
    store.markSaved();
    expect(store.unsaved).toBe(false);
  });
});

describe('MissionController meldet den Abschluss (SP-1)', () => {
  it('genau einmal beim Übergang active → completed, nicht beim Abbruch', () => {
    const mc = new MissionController({ createSeed: () => 'sp1' });
    const done: string[] = [];
    mc.onCompleted((e) => done.push(`${e.providerId}:${e.evaluation.taskCount}`));
    const r = mc.accept('frau-bruchmann', { size: 3 });
    expect(r.ok).toBe(true);
    const active = mc.state as Extract<MissionState, { status: 'active' }>;
    const completed: MissionState = { status: 'completed', mission: active.mission as ActiveMission };
    mc.update(completed);
    mc.update(completed); // bereits completed: kein zweites Ereignis
    mc.update({ status: 'idle' });
    expect(done).toEqual(['frau-bruchmann:3']);
    mc.accept('frau-bruchmann', { size: 3 });
    mc.update(abandonMission(mc.state));
    expect(done).toEqual(['frau-bruchmann:3']);
  });
});

describe('Meisterabzeichen: Stand der Bedingungen (SP-8)', () => {
  it('zählt Lehrkräfte, Sterne, Spezialmissionen und besondere Orte', () => {
    const s = emptyProgress();
    expect(meisterFortschritt(s)).toEqual({ lehrkraefte: 0, sterne: 0, spezialmissionen: 0, besondereOrte: 0 });
    const t = { ...s, teachers: { ...s.teachers, 'frau-bruchmann': { found: true, stars: [true, true, false] as const, special: true } }, places: ['ort-besonderer-labor', 'ort-entdeckung-weiher'] };
    expect(meisterFortschritt(t as unknown as ProgressState)).toEqual({ lehrkraefte: 1, sterne: 2, spezialmissionen: 1, besondereOrte: 1 });
    expect(meisterZiel('zahlenheim')).toEqual({ lehrkraefte: 8, sterne: 24, spezialmissionen: 8, besondereOrte: 5 });
    expect(meisterZiel('termstadt')).toEqual({ lehrkraefte: 12, sterne: 36, spezialmissionen: 12, besondereOrte: 8 });
    expect(meisterZiel('achsenburg')).toEqual({ lehrkraefte: 16, sterne: 48, spezialmissionen: 16, besondereOrte: 12 });
    expect(meisterZiel('wurzelburg')).toEqual({ lehrkraefte: 20, sterne: 60, spezialmissionen: 20, besondereOrte: 15 });
  });
});

describe('Tor beim Fußballspiel (FB-E1)', () => {
  it('erstes Tor: einmalig 30 XP und Volltreffer, weitere Tore nur Ereignis', () => {
    const a = scoreGoal(emptyProgress());
    expect(a.state.xp).toBe(30);
    expect(a.state.volltreffer).toBe(true);
    expect(a.events).toContainEqual({ kind: 'tor', erstes: true });
    expect(kinds(a.events)).toContain('xp');
    const b = scoreGoal(a.state);
    expect(b.state).toBe(a.state);
    expect(b.events).toEqual([{ kind: 'tor', erstes: false }]);
  });
  it('Store meldet auch weitere Tore (Einblendung), Volltreffer zählt als ungesichert', () => {
    const store = new ProgressStore();
    const seen: string[][] = [];
    store.onChange((_s, e) => seen.push(kinds(e)));
    store.scoreGoal();
    expect(store.unsaved).toBe(true);
    store.markSaved();
    store.scoreGoal();
    expect(store.unsaved).toBe(false);
    expect(store.state.xp).toBe(30);
    expect(seen).toEqual([['xp', 'tor'], ['tor']]);
  });
});
