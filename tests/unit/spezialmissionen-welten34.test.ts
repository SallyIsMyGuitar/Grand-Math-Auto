// W2-8, W3-7, W4-7: Spezialmissionen der Welten 2 bis 4, Aufträge in Achsenburg und Wurzelburg – Daten, Schauplätze, Durchlauf und Aufgabenerzeugung.
import { describe, expect, it } from 'vitest';
import { getTeacher } from '../../src/characters';
import { GameCore } from '../../src/game/core';
import {
  entryMatches, generateMissionTasks, minVernetzend, missionDefinition, MissionController, missionRecipes, SpezialMotor, spezialmissionen,
  spezialmissionenWelten, VERNETZUNG, welten34MissionRecipes, type Ortsangabe, type SpezialMeldung, type Zielpunkt,
} from '../../src/missions';
import { raumZielpunkt, szenenZeilen } from '../../src/missions/spezial';
import { ORTE_WELTEN } from '../../src/interiors';
import { emptyProgress, recordMission, specialUnlocked, WELT_LISTEN } from '../../src/progress';
import { ORT_NAMEN } from '../../src/progress/texte';
import { resolveMapSelection } from '../../src/world/maps';

const WELTEN = ['achsenburg', 'wurzelburg'] as const;
const SPEZIAL_WELTEN = ['termstadt', ...WELTEN] as const;

describe('Aufträge der Lehrkräfte (W34-E1)', () => {
  it('je Lehrkraft die Stufen 1 bis 3, vorläufig angeboten, im Katalog, ohne doppelte Kennung', () => {
    const lehrkraefte = WELTEN.flatMap((w) => [...WELT_LISTEN[w].teachers]);
    expect(welten34MissionRecipes.map((r) => r.id)).toHaveLength(108);
    expect(welten34MissionRecipes.map((r) => r.id).sort()).toEqual(lehrkraefte.flatMap((l) => [1, 2, 3].map((n) => `${l}-s${n}`)).sort());
    expect(new Set(missionRecipes.map((r) => r.id)).size).toBe(missionRecipes.length);
    const c = new MissionController();
    for (const l of lehrkraefte) expect(c.getOffers(l).map((o) => o.id)).toEqual([1, 2, 3].map((n) => `${l}-s${n}`));
    for (const r of welten34MissionRecipes) {
      expect(missionRecipes).toContain(r);
      expect(r.offered).toBe(true);
      expect(r.pool.every((e) => e.generatorLevel === r.stage)).toBe(true);
      expect(r.description.length, r.id).toBeGreaterThan(40);
    }
  });

  it('Stufe 3 hat je Rezept mindestens zwei vernetzende Varianten', () => {
    for (const r of welten34MissionRecipes.filter((x) => x.stage === 3)) {
      const v = r.pool.filter((e) => e.vernetzend).flatMap((e) => e.variants ?? VERNETZUNG[e.generatorId]!.vernetzend);
      expect(v.length, r.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('alle Größen über 60 Seeds fehlerfrei, ohne Dublette, Quote auf Stufe 3, Malpunkt nach Stufe', { timeout: 240_000 }, () => {
    for (const r of welten34MissionRecipes) {
      for (const n of [3, 5, 10] as const) {
        const def = missionDefinition(r, n);
        for (let s = 0; s < 60; s++) {
          const tasks = generateMissionTasks(def, `w34-${s}`);
          expect(new Set(tasks.map((t) => t.fingerprint)).size, `${r.id} ${n} ${s}`).toBe(n);
          if (r.stage === 3) {
            const v = tasks.filter((t) => r.pool.some((e) => e.vernetzend && entryMatches(e, t))).length;
            expect(v, `${r.id} ${n} ${s}`).toBeGreaterThanOrEqual(minVernetzend(n));
          }
          if (r.stage > 1) for (const t of tasks) expect(t.promptFormula ?? '', `${r.id} ${t.generatorId} ${t.variant}`).not.toMatch(/(?<![_\d{,])\d\s*\\cdot\s*x(?![A-Za-z])/);
        }
      }
    }
  });
});

describe('Spezialmissionen (W2-8, W3-7, W4-7)', () => {
  it('je Lehrkraft genau eine, Kennungen und Titel eindeutig', () => {
    expect(spezialmissionenWelten.map((m) => m.lehrkraft).sort()).toEqual(SPEZIAL_WELTEN.flatMap((w) => [...WELT_LISTEN[w].teachers]).sort());
    const alle = [...spezialmissionen, ...spezialmissionenWelten];
    expect(new Set(alle.map((m) => m.id)).size).toBe(alle.length);
    expect(new Set(alle.map((m) => m.titel)).size).toBe(alle.length);
  });

  it('Aufgaben aus Stufe 1 der eigenen Lehrkraft, 3 bis 6 je Mission; Geschichte mit Finale und mindestens drei Schauplätzen', () => {
    for (const m of spezialmissionenWelten) {
      const s1 = new Set(missionRecipes.find((r) => r.id === `${m.lehrkraft}-s1`)!.pool.map((p) => p.generatorId));
      const pool = m.schritte.flatMap((s) => s.aufgaben?.pool ?? []);
      for (const p of pool) expect(s1.has(p.generatorId) && p.generatorLevel === 1, `${m.id}: ${p.generatorId}`).toBe(true);
      const summe = m.schritte.reduce((n, s) => n + (s.aufgaben?.anzahl ?? 0), 0);
      expect(summe).toBeGreaterThanOrEqual(3);
      expect(summe).toBeLessThanOrEqual(6);
      expect(new Set(m.schritte.map((s) => JSON.stringify(s.ziel))).size, m.id).toBeGreaterThanOrEqual(3);
      expect(szenenZeilen(m.finale)).toHaveLength(2);
      for (const t of [m.einleitung, m.rueckblick!]) expect(t.length, m.id).toBeGreaterThan(60);
      for (const s of m.schritte) expect(szenenZeilen(s.gespraech)[0]!.text.length, m.id).toBeGreaterThan(20);
      expect(szenenZeilen(m.finale)[0]!.sprecher, m.id).toBe(getTeacher(m.lehrkraft)!.displayName);
    }
  });

  it('Ziele liegen in der Welt der Lehrkraft', () => {
    for (const m of spezialmissionenWelten) {
      for (const s of m.schritte) if ('npc' in s.ziel) {
        const npc = s.ziel.npc;
        const ort = ORTE_WELTEN.find((o) => o.person.id === npc)!;
        expect(m.lehrkraft.startsWith(`${ort.welt}-`), m.id).toBe(true);
        expect(szenenZeilen(s.gespraech)[0]!.sprecher).toBe(ort.person.name);
      }
    }
  });

  it.each(SPEZIAL_WELTEN)('%s: jede Mission ist im Spiel vollständig durchspielbar', { timeout: 60_000 }, (welt) => {
    const core = new GameCore(resolveMapSelection(`?welt=${welt}`).load(), {});
    const punkt = (a: Ortsangabe, l: string): Zielpunkt | null =>
      'npc' in a ? raumZielpunkt(core.interiors, a.npc) : 'lehrkraft' in a ? (core.providers.find((p) => p.id === l) ?? null) : null;
    for (const m of spezialmissionenWelten.filter((x) => x.lehrkraft.startsWith(welt))) {
      for (const s of m.schritte) expect(punkt(s.ziel, m.lehrkraft), `${m.id}/${s.id}`).toBeTruthy();
      const motor = new SpezialMotor([m], (a, l) => punkt(a, l)!);
      const missions = new MissionController();
      const log: SpezialMeldung[] = [];
      missions.onCompleted(() => motor.aufgabenErledigt());
      motor.onMeldung((e) => {
        log.push(e);
        if (e.art === 'aufgaben') expect(missions.startPrepared(e.providerId, e.definition).ok, m.id).toBe(true);
      });
      expect(motor.starten(motor.angebot(m.lehrkraft)!)).toBe(true);
      for (let i = 0; motor.aktiv && i < 50; i++) {
        if (missions.state.status === 'active') {
          missions.update({ status: 'completed', mission: missions.state.mission });
          missions.update({ status: 'idle' });
        } else if (motor.offenesGespraech) motor.gespraechGelesen();
        else if (motor.imFinale) motor.update(0, 0);
        else {
          const z = motor.zielpunkt ?? motor.ziele.aktuell[0]!;
          motor.update(z.x + 400, z.y + 400);
          motor.update(z.x, z.y);
        }
      }
      expect(log.at(-1)?.art, m.id).toBe('abgeschlossen');
    }
  });

  it('der erste Stern schaltet die Spezialmission in jeder Welt frei', () => {
    for (const id of ['achsenburg-herr-gerade', 'wurzelburg-frau-wurzel', 'termstadt-frau-zirkel'] as const) {
      const c = recordMission(emptyProgress(), { providerId: id, stage: 1, xp: 10, star: true });
      expect(specialUnlocked(c.state, id)).toBe(true);
      expect(c.events.some((e) => e.kind === 'special_unlocked')).toBe(true);
    }
  });
});

describe('Ortsnamen im Abenteuerbuch', () => {
  it.each(['zahlenheim', ...SPEZIAL_WELTEN])('%s: Name je Ort wie auf der Karte', (welt) => {
    const places = resolveMapSelection(`?welt=${welt}`).load().spec!.places!;
    const { specialPlaces, discoveryPlaces } = WELT_LISTEN[welt as 'zahlenheim'];
    for (const id of [...specialPlaces, ...discoveryPlaces]) expect(ORT_NAMEN[id], id).toBe(places.find((p) => p.id === id)!.name);
  });
});
