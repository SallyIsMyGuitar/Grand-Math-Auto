// SP-7: Spezialmissionen Paket A – Daten, Schauplätze und vollständiger Durchlauf je Mission (Motor + Aufgabenerzeugung).
import { describe, expect, it } from 'vitest';
import { GameCore } from '../../src/game/core';
import { MissionController, missionRecipes, SpezialMotor, spezialmissionen, ZIEL_RADIUS, type Ortsangabe, type SpezialMeldung } from '../../src/missions';
import { isTeacherId, ZAHLENHEIM_TEACHERS } from '../../src/progress';
import { buildPedestrianGrid, pedestrianCanStandAt, pedestrianReach } from '../../src/world/analysis/pedestrian';
import { resolveMapSelection } from '../../src/world/maps';
import { buildZahlenheimSpec } from '../../src/world/maps/zahlenheim';

const spec = buildZahlenheimSpec();
const welt = resolveMapSelection('').load();
const core = new GameCore(welt, {});
const reach = pedestrianReach(welt, spec.playerStart, buildPedestrianGrid(welt, 8));
const tueren = (core as unknown as { doors: { outside: { x: number; y: number } }[] }).doors.map((d) => d.outside);
const punkt = (a: Ortsangabe, lehrkraft: string): { x: number; y: number } => {
  if ('ort' in a) return spec.places!.find((p) => p.id === a.ort)!;
  if ('lehrkraft' in a) return core.providers.find((p) => p.id === lehrkraft)!;
  return a;
};

describe('Spezialmissionen Paket A (SP-7)', () => {
  it('sechs Missionen, je Lehrkraft höchstens eine, ohne Angebot bis zur Abnahme; Winkel und Zufall fehlen noch', () => {
    expect(spezialmissionen.map((m) => m.lehrkraft).sort()).toEqual(['frau-bruchmann', 'frau-kubik', 'frau-mass', 'herr-komma', 'herr-unbekannt', 'herr-ziffer']);
    for (const m of spezialmissionen) {
      expect(isTeacherId(m.lehrkraft)).toBe(true);
      expect(m.offered, m.id).toBe(false);
    }
    expect(ZAHLENHEIM_TEACHERS.length).toBe(8);
  });

  it('Aufgaben nur Stufe 1 aus den freigegebenen Familien der eigenen Lehrkraft, insgesamt 3 bis 6 Aufgaben', () => {
    for (const m of spezialmissionen) {
      const freigegeben = new Set(missionRecipes.filter((r) => r.providerId === m.lehrkraft && r.stage === 1 && r.offered).flatMap((r) => r.pool.map((p) => p.generatorId)));
      let summe = 0;
      for (const s of m.schritte) {
        if (s.art === 'raetsel' || s.art === 'mathematik') expect(s.aufgaben, `${m.id}/${s.id}`).toBeDefined();
        else expect(s.aufgaben, `${m.id}/${s.id}`).toBeUndefined();
        for (const p of s.aufgaben?.pool ?? []) {
          expect(freigegeben.has(p.generatorId), `${m.id}/${s.id}: ${p.generatorId}`).toBe(true);
          expect(p.generatorLevel).toBe(1);
        }
        summe += s.aufgaben?.anzahl ?? 0;
      }
      expect(summe, m.id).toBeGreaterThanOrEqual(3);
      expect(summe, m.id).toBeLessThanOrEqual(6);
    }
  });

  it('alle Ziele liegen im Freien, sind zu Fuß erreichbar und abseits der Gebäudetüren', () => {
    for (const m of spezialmissionen) {
      for (const s of m.schritte) {
        for (const a of [s.ziel, ...(s.abholen ? [s.abholen] : [])]) {
          const p = punkt(a, m.lehrkraft);
          expect(p, `${m.id}/${s.id}`).toBeDefined();
          if (!('lehrkraft' in a)) expect(pedestrianCanStandAt(reach, p), `${m.id}/${s.id} (${p.x},${p.y})`).toBe(true);
          if ('lehrkraft' in a) continue; // Standorte der Lehrkräfte sind vorgegeben (Z08)
          const tuer = Math.min(...tueren.map((t) => Math.hypot(t.x - p.x, t.y - p.y)));
          expect(tuer, `${m.id}/${s.id}: Abstand zur Tür`).toBeGreaterThan(ZIEL_RADIUS + 16);
        }
      }
    }
  });

  it('jede Mission ist vollständig spielbar: Wege abgehen, Aufgaben erzeugen und bearbeiten, Abschluss', () => {
    for (const m of spezialmissionen) {
      const motor = new SpezialMotor([{ ...m, offered: true }], (a, l) => punkt(a, l));
      const missions = new MissionController();
      const log: SpezialMeldung[] = [];
      missions.onCompleted(() => motor.aufgabenErledigt());
      motor.onMeldung((e) => {
        log.push(e);
        if (e.art !== 'aufgaben') return;
        const r = missions.startPrepared(e.providerId, e.definition);
        expect(r.ok, `${m.id}: ${r.ok ? '' : r.detail}`).toBe(true);
      });
      expect(motor.starten(motor.angebot(m.lehrkraft)!)).toBe(true);
      for (let schutz = 0; motor.aktiv && schutz < 50; schutz++) {
        if (missions.state.status === 'active') {
          expect(missions.state.mission.tasks.length).toBeGreaterThan(0);
          // Aufgabenfolge vollständig: Abschluss melden und zurück zu idle.
          missions.update({ status: 'completed', mission: missions.state.mission });
          missions.update({ status: 'idle' });
          continue;
        }
        const z = motor.ziele.aktuell[0]!;
        const g = motor.gegenstaende[0];
        const ziel = g ?? z;
        motor.update(ziel.x + 400, ziel.y + 400); // erst weg, dann hin (Hineinkommen)
        motor.update(ziel.x, ziel.y);
      }
      expect(log.at(-1)?.art, m.id).toBe('abgeschlossen');
    }
  });
});
