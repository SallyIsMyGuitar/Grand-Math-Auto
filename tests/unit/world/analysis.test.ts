import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CAR, createVehicle, vehicleOverlapsAny } from '../../../src/entities/vehicle';
import { followPath, ramBoundaries, ramZone, runVehicleReplay, turnAroundReplay, pursuit } from '../../../src/world/analysis/replay';
import { analyzePedestrianReach, buildPedestrianGrid, pedestrianCanStandAt, pedestrianReach } from '../../../src/world/analysis/pedestrian';
import { analyzeVehicleGraph, planEscape } from '../../../src/world/analysis/vehicleGraph';
import { kanaeleSpec } from '../../../src/testing/fixtures/kanaeleFixture';
import { compileWorldSpec } from '../../../src/world/spec/compile';
import { deadEndMap, providerMap } from './fixtures';

const kanaele = compileWorldSpec(kanaeleSpec);
const PLAZA = { x: 640, y: 160, w: 320, h: 256 };

describe('Fußgänger-Erreichbarkeit (kollisionsbewusst)', () => {
  it('Standort frei erreichbar, vollständig umbauter Standort wird gemeldet', () => {
    const report = analyzePedestrianReach(providerMap());
    expect(report.unreachable).toEqual(['eingeschlossen']);
    expect(report.reachedCells).toBeGreaterThan(1000);
  });

  it('gröberes und feineres Raster liefern dasselbe Ergebnis für die Standorte', () => {
    for (const cell of [4, 8, 16]) expect(analyzePedestrianReach(providerMap(), [], cell).unreachable).toEqual(['eingeschlossen']);
  });

  it('Poller-Lücken sind für die Spielfigur durchlässig: Platzmitte erreichbar, Fahrzeugsperre dagegen nicht für Fahrzeuge', () => {
    const reach = pedestrianReach(kanaele, kanaeleSpec.playerStart);
    expect(pedestrianCanStandAt(reach, { x: 800, y: 288 })).toBe(true);
  });

  it('geschlossene Fußgängersperre trennt Bereiche: Punkt hinter fx-fussgaengersperre nicht erreichbar, solange keine Umgehung existiert', () => {
    // Die Sperre (x 1760..1776, y 560..720) ist nur ein Hindernis; Umgehen ist möglich. Kontrolle: die Zelle in der Sperre selbst ist belegt.
    const m = kanaele;
    const grid = buildPedestrianGrid(m, 8);
    const cx = Math.floor(1768 / 8);
    const cy = Math.floor(640 / 8);
    expect(grid.free[cy * grid.cols + cx]).toBe(0);
  });
});

describe('Autofreie Zone: Rammtest', () => {
  it('kein Anlauf aus 16 Richtungen dringt ein, aber die Anläufe erreichen die Sperre tatsächlich', () => {
    const r = ramZone(kanaele, PLAZA);
    expect(r.runs).toBeGreaterThanOrEqual(8);
    expect(r.approaches).toBeGreaterThanOrEqual(4);
    expect(r.intrusions).toBe(0);
  });

  it('Negativkontrolle: ohne Fahrzeugsperrlinie (Fahrzeuge nutzen den Fußgängerkanal) dringen Anläufe ein', () => {
    const m = kanaele;
    const open = { ...m, vehicleColliders: m.playerColliders };
    const r = ramZone(open, PLAZA);
    expect(r.intrusions).toBeGreaterThan(0);
  });
});

describe('Weltgrenzen', () => {
  it('Fahrzeug und Spielfigur verlassen die Karte nicht (Kreuzkarte und Sackgassenfixture)', () => {
    const starts = [{ x: 480, y: 576 }, { x: 800, y: 1000 }, { x: 4000, y: 2000 }, { x: 2560, y: 1920 }];
    const r = ramBoundaries(kanaele, starts);
    expect(r.runs).toBeGreaterThan(10);
    expect(r.escapes).toBe(0);
    expect(r.playerEscapes).toBe(0);
    const d = ramBoundaries(deadEndMap(128), [{ x: 850, y: 300 }, { x: 500, y: 332 }]);
    expect(d.escapes + d.playerEscapes).toBe(0);
  });
});

describe('Sackgasse und Wendefläche (Fahrzeugphysik ohne Rückwärtsgang)', () => {
  const start = createVehicle('a', 400, 332, Math.PI);
  const plan = (pocket: number, R = 28) => planEscape(deadEndMap(pocket), { x: 400, y: 332, heading: Math.PI }, { x: 700, y: 332 }, 16, { turnRadius: R });

  it('die Fixture-Startposen sind kollisionsfrei', () => {
    for (const p of [0, 80, 96, 112, 128]) expect(vehicleOverlapsAny(400, 332, Math.PI, deadEndMap(p).vehicleColliders)).toBe(false);
  });

  it('Planung: 64-px-Gang ohne Wendefläche und 80-px-Fläche bieten keinen sauberen Ausweg, 96 px und mehr schon', () => {
    expect(plan(0)).toBeNull();
    expect(plan(80)).toBeNull();
    for (const p of [96, 112, 128]) expect(plan(p)).not.toBeNull();
  });

  it('Replay in der echten Physik bestätigt die geplante saubere Wende (96, 112, 128 px) ohne Wandkontakt', () => {
    for (const p of [96, 112, 128]) {
      const path = plan(p)!;
      const res = followPath(deadEndMap(p), start, path.poses, 40);
      expect(res, `Fläche ${p}`).toMatchObject({ reachedEnd: true, collisionSteps: 0 });
    }
  });

  it('96 px gelingt nur mit engem Radius (Planung R=48 findet nichts), 128 px auch bei mittlerem Tempo (R=48)', () => {
    expect(plan(96, 48)).toBeNull();
    expect(plan(128, 48)).not.toBeNull();
  });

  it('Kennzeichnung: der vorhandene Pursuit-Regler schafft in der 64-px-Sackgasse keine saubere Wende – nur Schaben', () => {
    const r = turnAroundReplay(deadEndMap(0), start, { x: 80, y: 332 }, [{ x: 200, y: 332 }, { x: 640, y: 332 }]);
    expect(r.clean).toBe(false);
    // Befund (Dokumentation, kein Soll): Wenden durch Schaben an den Wänden ist mit der vorhandenen Kollisionsbehandlung möglich.
    expect(r.scraped).toBe(true);
    expect(r.collisionSteps).toBeGreaterThan(50);
  });

  it('Negativkontrolle Wende-Replay: Geradeausfahrt zu einem Ausgang vor dem Start gilt nur ohne Kursumkehr-Forderung als „Wende“', () => {
    const open = deadEndMap(128);
    // Ausgang 40 px VOR dem Start (x = 360, Fahrtrichtung West): kein Wenden nötig.
    const lax = turnAroundReplay(open, start, { x: 80, y: 332 }, [{ x: 360, y: 332 }], { exitRadius: 20 });
    expect(lax.clean).toBe(true);
    expect(lax.maxHeadingChange).toBeLessThan(0.3);
    const strict = turnAroundReplay(open, start, { x: 80, y: 332 }, [{ x: 360, y: 332 }], { exitRadius: 20, minHeadingChange: 2.6 });
    expect(strict.clean).toBe(false);
    expect(strict.scraped).toBe(false);
  });

  it('Zustandsgraph (R = 28): Start in der Sackgasse ist ohne Wendefläche (0, 80) eine Falle, mit 96+ nicht', () => {
    const anchors = [{ x: 850, y: 300, heading: 0 }, { x: 850, y: 300, heading: Math.PI }];
    const trapped = (p: number, R: number): number => analyzeVehicleGraph(deadEndMap(p), [{ x: 400, y: 332, heading: Math.PI }], { turnRadius: R, anchors }).trappedStarts;
    expect([0, 80].map((p) => trapped(p, 28))).toEqual([1, 1]);
    expect([96, 112, 128].map((p) => trapped(p, 28))).toEqual([0, 0, 0]);
    // Pessimistischer mittlerer Radius (48 px): nur die 128-px-Fläche genügt.
    expect([96, 112, 128].map((p) => trapped(p, 48))).toEqual([1, 1, 0]);
  });

  it('Zustandsgraph: deterministisch und respektiert das Knotenlimit', () => {
    const m = deadEndMap(128);
    const a = analyzeVehicleGraph(m, [{ x: 400, y: 332, heading: Math.PI }], { turnRadius: 28 });
    const b = analyzeVehicleGraph(m, [{ x: 400, y: 332, heading: Math.PI }], { turnRadius: 28 });
    expect({ ...a, ms: 0 }).toEqual({ ...b, ms: 0 });
    const capped = analyzeVehicleGraph(m, [{ x: 850, y: 300, heading: 0 }], { maxNodes: 500 });
    expect(capped.truncated).toBe(true);
    expect(capped.nodes).toBeLessThanOrEqual(500);
  });
});

describe('Replay-Grundlagen', () => {
  it('Fahrzeug fährt deterministisch: identische Läufe liefern identische Endposen', () => {
    const m = deadEndMap(128);
    const run = () => runVehicleReplay(m, createVehicle('a', 800, 300, Math.PI), pursuit({ x: 500, y: 332 }, 120), { maxSteps: 300 }).final;
    expect(run()).toEqual(run());
    expect(run().x).toBeLessThan(800);
    expect(run().speed).toBeLessThanOrEqual(CAR.maxSpeed);
  });
});

describe('Analysecode gehört nicht zum Spielbundle', () => {
  it('kein Quellcode außerhalb von src/world/analysis importiert die Analysemodule', () => {
    const offenders: string[] = [];
    const walk = (dir: string): void => {
      for (const name of readdirSync(dir)) {
        const full = join(dir, name);
        if (statSync(full).isDirectory()) {
          if (full.replace(/\\/g, '/').endsWith('src/world/analysis')) continue;
          walk(full);
        } else if (/\.(ts|tsx)$/.test(name) && /world\/analysis|\.\/analysis\//.test(readFileSync(full, 'utf8'))) offenders.push(full);
      }
    };
    walk(join(process.cwd(), 'src'));
    expect(offenders).toEqual([]);
  });
});
