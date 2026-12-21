// SP-7: Spezialmissionen Paket A – Daten, Schauplätze und vollständiger Durchlauf je Mission (Motor + Aufgabenerzeugung).
import { describe, expect, it } from 'vitest';
import { GameCore } from '../../src/game/core';
import { MissionController, missionRecipes, SpezialMotor, spezialmissionen, ZIEL_RADIUS, type Ortsangabe, type SpezialMeldung, type Zielpunkt } from '../../src/missions';
import { raumZielpunkt, szenenZeilen } from '../../src/missions/spezial';
import { SPEZIALMISSION_TITEL } from '../../src/progress/texte';
import { ENTERABLE_BUILDINGS } from '../../src/interiors/catalog';
import { isTeacherId, ZAHLENHEIM_TEACHERS } from '../../src/progress';
import { buildPedestrianGrid, pedestrianCanStandAt, pedestrianReach } from '../../src/world/analysis/pedestrian';
import { resolveMapSelection } from '../../src/world/maps';
import { buildZahlenheimSpec } from '../../src/world/maps/zahlenheim';

const spec = buildZahlenheimSpec();
const welt = resolveMapSelection('').load();
const core = new GameCore(welt, {});
const reach = pedestrianReach(welt, spec.playerStart, buildPedestrianGrid(welt, 8));
const tueren = (core as unknown as { doors: { outside: { x: number; y: number } }[] }).doors.map((d) => d.outside);
const punkt = (a: Ortsangabe, lehrkraft: string): Zielpunkt => {
  if ('ort' in a) return spec.places!.find((p) => p.id === a.ort)!;
  if ('lehrkraft' in a) return core.providers.find((p) => p.id === lehrkraft)!;
  if ('npc' in a) return raumZielpunkt(core.interiors, a.npc)!;
  return a;
};

describe('Spezialmissionen Paket A und B (SP-7)', () => {
  it('acht Missionen, je Lehrkraft genau eine, seit der Abnahme alle angeboten (S-F1)', () => {
    expect(spezialmissionen.map((m) => m.lehrkraft).sort()).toEqual([...ZAHLENHEIM_TEACHERS].sort());
    for (const m of spezialmissionen) {
      expect(isTeacherId(m.lehrkraft)).toBe(true);
      expect(m.offered, m.id).toBe(true);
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

  it('Ziele im Freien sind zu Fuß erreichbar und abseits der Gebäudetüren; Ziele in Gebäuden sind Personen eines Innenraums', () => {
    for (const m of spezialmissionen) {
      for (const s of m.schritte) {
        for (const a of [s.ziel, ...(s.abholen ? [s.abholen] : [])]) {
          const p = punkt(a, m.lehrkraft);
          expect(p, `${m.id}/${s.id}`).toBeDefined();
          if ('npc' in a) {
            expect(p.raum, `${m.id}/${s.id}`).toBeDefined();
            expect(p.karte, `${m.id}/${s.id}: Tür`).toBeDefined();
            continue;
          }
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
        if (motor.offenesGespraech) {
          motor.gespraechGelesen();
          continue;
        }
        if (motor.imFinale) {
          // SG-1: Finale erscheint beim nächsten Bild der laufenden Welt; Zielmarken sind schon weg.
          expect(motor.ziele.aktuell.length).toBe(0);
          expect(motor.zielpunkt).toBeNull();
          motor.update(0, 0);
          continue;
        }
        const z = motor.ziele.aktuell[0]!;
        const g = motor.gegenstaende[0];
        const ziel = g ?? motor.zielpunkt ?? z;
        motor.update(ziel.x + 400, ziel.y + 400); // erst weg, dann hin (Hineinkommen)
        motor.update(ziel.x, ziel.y);
      }
      expect(log.at(-1)?.art, m.id).toBe('abgeschlossen');
    }
  });

  it('Zwischendialoge: Sprecher und Text vorhanden; die Person am Ziel eröffnet die Szene mit ihrem Namen aus dem Gebäudekatalog', () => {
    const namen = new Map(ENTERABLE_BUILDINGS.flatMap((b) => [b.npc, ...(b.extras ?? [])]).map((n) => [n.id, n.displayName]));
    for (const m of spezialmissionen) {
      for (const s of m.schritte) {
        for (const g of [...szenenZeilen(s.gespraech), ...szenenZeilen(s.abholGespraech)]) {
          expect(g.sprecher.length, `${m.id}/${s.id}`).toBeGreaterThan(0);
          expect(g.text.length, `${m.id}/${s.id}`).toBeGreaterThan(20);
        }
        if (s.abholGespraech) expect(s.art).toBe('liefern');
        const npc = s.art === 'liefern' && s.abholGespraech && s.abholen && 'npc' in s.abholen ? s.abholen.npc : null;
        if (npc) expect(szenenZeilen(s.abholGespraech)[0]!.sprecher, `${m.id}/${s.id}`).toBe(namen.get(npc));
        if (s.gespraech && 'npc' in s.ziel) expect(szenenZeilen(s.gespraech)[0]!.sprecher, `${m.id}/${s.id}`).toBe(namen.get(s.ziel.npc));
      }
    }
  });

  it('SG-1: jede Mission erzählt eine Geschichte mit Finale und Rückblick; Titel wie im Abenteuerbuch (N45)', () => {
    for (const m of spezialmissionen) {
      const finale = szenenZeilen(m.finale);
      expect(finale.length, m.id).toBeGreaterThanOrEqual(2);
      for (const g of finale) expect(g.text.length, m.id).toBeGreaterThan(20);
      expect(m.rueckblick?.length ?? 0, m.id).toBeGreaterThan(60);
      expect(m.einleitung.length, m.id).toBeGreaterThan(60);
      expect((SPEZIALMISSION_TITEL as Record<string, string>)[m.lehrkraft], m.id).toBe(m.titel);
      // Mindestens drei Schauplätze (Ziele und Abholorte), damit die Spur durch die Stadt führt.
      const orte = new Set(m.schritte.flatMap((s) => [s.ziel, ...(s.abholen ? [s.abholen] : [])]).map((a) => JSON.stringify(a)));
      expect(orte.size, m.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('jede Mission führt in mindestens ein Gebäude; das Geheimlabor endet im Labor', () => {
    for (const m of spezialmissionen) expect(m.schritte.some((s) => 'npc' in s.ziel || (s.abholen && 'npc' in s.abholen)), m.id).toBe(true);
    const labor = spezialmissionen.find((m) => m.id === 'spezial-herr-unbekannt')!;
    expect(punkt(labor.schritte.at(-1)!.ziel, labor.lehrkraft).raum).toBe('innen-labor');
  });
});
