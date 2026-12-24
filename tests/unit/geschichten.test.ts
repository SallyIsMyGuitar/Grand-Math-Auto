// GE-1: weitere Geschichten – Daten, Angebot, Buchung und Spielstandscode. Den Weg im Spiel prüft `durchspielbar.test.ts`.
import { isDeepStrictEqual } from 'node:util';
import { describe, expect, it } from 'vitest';
import { getTeacher } from '../../src/characters';
import { geschichten, missionRecipes, SpezialMotor, spezialmissionen, spezialmissionenWelten } from '../../src/missions';
import { szenenZeilen } from '../../src/missions/spezial';
import {
  completeGeschichte, completeSpecialMission, decodeProgress, emptyProgress, encodeProgress, encodeProgressRaw, GESCHICHTEN_PLAETZE, hasMasterBadge, recordMission,
  sameProgress, WELT_GESCHICHTEN, WELT_LISTEN, type ProgressState,
} from '../../src/progress';
import { WELT_IDS } from '../../src/world/welten';

const ALLE = WELT_IDS.flatMap((w) => WELT_GESCHICHTEN[w]);
const mit = (...ids: string[]): ProgressState => ids.reduce((s, id) => completeGeschichte(s, id).state, emptyProgress());

describe('Katalog', () => {
  it('Kennungen wie in der Codeliste, Plätze reichen, Titel und Missions-IDs eindeutig', () => {
    expect(geschichten.map((g) => g.geschichte)).toEqual(ALLE);
    for (const w of WELT_IDS) expect(WELT_GESCHICHTEN[w].length).toBeLessThanOrEqual(GESCHICHTEN_PLAETZE);
    const alle = [...spezialmissionen, ...spezialmissionenWelten, ...geschichten];
    expect(new Set(alle.map((m) => m.id)).size).toBe(alle.length);
    expect(new Set(alle.map((m) => m.titel)).size).toBe(alle.length);
    expect(new Set(geschichten.map((m) => m.lehrkraft)).size).toBe(geschichten.length);
  });

  it('Lehrkraft und Schauplätze in derselben Welt, drei Schauplätze, vier Aufgaben aus Stufe 1 der Lehrkraft, Finale und Rückblick', () => {
    const kuerzel = { zahlenheim: /^npc-(?!(ts|ab|wb)-)/, termstadt: /^npc-ts-/, achsenburg: /^npc-ab-/, wurzelburg: /^npc-wb-/ };
    for (const g of geschichten) {
      const welt = WELT_IDS.find((w) => WELT_GESCHICHTEN[w].includes(g.geschichte!))!;
      expect(WELT_LISTEN[welt].teachers).toContain(g.lehrkraft);
      for (const s of g.schritte) if ('npc' in s.ziel) expect(s.ziel.npc, g.id).toMatch(kuerzel[welt]);
      expect(new Set(g.schritte.map((s) => JSON.stringify(s.ziel))).size, g.id).toBeGreaterThanOrEqual(3);
      const s1 = new Set(missionRecipes.find((r) => r.id === `${g.lehrkraft}-s1`)!.pool.map((p) => p.generatorId));
      const pool = g.schritte.flatMap((s) => s.aufgaben?.pool ?? []);
      expect(pool.every((p) => s1.has(p.generatorId) && p.generatorLevel === 1), g.id).toBe(true);
      expect(g.schritte.reduce((n, s) => n + (s.aufgaben?.anzahl ?? 0), 0), g.id).toBe(4);
      expect(szenenZeilen(g.finale)).toHaveLength(2);
      expect(szenenZeilen(g.finale)[0]!.sprecher).toBe(getTeacher(g.lehrkraft)!.displayName);
      expect(g.rueckblick!.length).toBeGreaterThan(60);
    }
  });
});

describe('Angebot und Buchung', () => {
  it('erst nach der Spezialmission im Dialog; `angebot` bleibt die Spezialmission', () => {
    const motor = new SpezialMotor([...geschichten, ...spezialmissionen, ...spezialmissionenWelten], () => null);
    for (const g of geschichten) {
      expect(motor.angebot(g.lehrkraft)!.geschichte).toBeUndefined();
      expect(motor.dialogAngebot(g.lehrkraft, false)!.geschichte).toBeUndefined();
      expect(motor.dialogAngebot(g.lehrkraft, true)).toBe(g);
    }
  });

  it('einmalig 50 XP, unbekannte Kennung ohne Wirkung, ohne Einfluss auf das Meisterabzeichen', () => {
    const a = completeGeschichte(emptyProgress(), 'zh-torte');
    expect(a.state.xp).toBe(50);
    expect(a.events.map((e) => e.kind)).toEqual(['xp', 'geschichte_done']);
    expect(completeGeschichte(a.state, 'zh-torte')).toEqual({ state: a.state, events: [] });
    expect(completeGeschichte(a.state, 'gibt-es-nicht').state).toBe(a.state);
    expect(sameProgress(a.state, { ...emptyProgress(), xp: 50 })).toBe(false);
    let s = emptyProgress();
    for (const id of WELT_LISTEN.zahlenheim.teachers) {
      for (const stage of [1, 2, 3] as const) s = recordMission(s, { providerId: id, stage, xp: 0, star: true }).state;
      s = completeSpecialMission(s, id).state;
    }
    s = { ...s, places: [...WELT_LISTEN.zahlenheim.specialPlaces] };
    expect(hasMasterBadge(s)).toBe(true);
  });
});

describe('Spielstandscode', () => {
  // In acht Teile zerlegt, damit jeder Teil auch auf langsamen Rechnern im Zeitlimit bleibt.
  it.each([0, 1, 2, 3, 4, 5, 6, 7])('jede Auswahl von Geschichten übersteht Sichern und Laden, auch ohne weitere Welt (Teil %i)', (teil) => {
    const fehler: number[] = [];
    for (let m = teil || 8; m < 2 ** ALLE.length; m += 8) {
      const s = mit(...ALLE.filter((_g, i) => m & (1 << i)));
      // Direkter Vergleich statt `expect` je Durchlauf (16 383 Fälle).
      if (!isDeepStrictEqual(decodeProgress(encodeProgress(s)), { ok: true, state: s })) fehler.push(m);
    }
    expect(fehler).toEqual([]);
  });

  it('zusammen mit Figur, Medaillen, Begebenheiten und weiteren Welten', () => {
    const figur = { geschlecht: 1, frisur: 3, haut: 1, haar: 2, oberteil: 4, hose: 5, schuhe: 6 };
    for (let m = 0; m < 32; m++) {
      let s = mit('zh-huetchen');
      if (m & 1) s = { ...s, medaillen: { zeitfahren: 2 } as ProgressState['medaillen'] & object };
      if (m & 2) s = { ...s, figur };
      const welten = (['termstadt', 'achsenburg', 'wurzelburg'] as const).filter((_w, i) => m & (4 << i));
      for (const w of welten) s = recordMission(s, { providerId: WELT_LISTEN[w].teachers[0]!, stage: 1, xp: 10, star: true }).state;
      if (welten.includes('termstadt')) s = { ...s, begebenheiten: ['minka', 'ts-hut'] };
      const r = decodeProgress(encodeProgress(s));
      expect(r.ok && sameProgress(r.state, s), String(m)).toBe(true);
    }
  });

  it('ohne Geschichte bleiben die Codes unverändert; einzelne Zeichenfehler werden erkannt', () => {
    expect(encodeProgressRaw(emptyProgress())).toHaveLength(20);
    const raw = encodeProgressRaw(mit('zh-huetchen'));
    expect(raw).toHaveLength(28);
    for (let i = 0; i < raw.length; i++) for (const ch of '0123456789ABCDEFGHJKMNPQRSTVWXYZ') if (ch !== raw[i]) expect(decodeProgress(raw.slice(0, i) + ch + raw.slice(i + 1)).ok).toBe(false);
  });
});
