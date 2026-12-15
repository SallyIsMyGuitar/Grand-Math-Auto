// P2.3.3-A: Missionsangebot, Annahme und Seed-Vergabe (MissionController) mit realen Definitionen und Generatoren.
import { testMissionCatalog, testMissionDefinition } from '../../src/testing/fixtureMissions';
import { describe, expect, it, vi } from 'vitest';
import diedorfTest from '../../src/testing/fixtures/diedorf-test.json';
import {
  createMissionSeed,
  generateMissionTasks,
  IDLE,
  maxMissionSeedLength,
  MISSION_START_FAILED_MESSAGE,
  MissionController,
  MissionGenerationError,
} from '../../src/missions';

const LEHRKRAFT = 'lehrkraft-01';
const TERMINAL = 'terminal-01';

describe('Zuordnung der Auftraggeber', () => {
  const c = new MissionController({ recipes: testMissionCatalog });
  it('beide Anbieter der Karte haben genau ihr Angebot, sonst nichts', () => {
    expect(diedorfTest.providers.map((p) => p.id).sort()).toEqual([LEHRKRAFT, TERMINAL]);
    expect(c.getOffer(LEHRKRAFT)).toEqual(testMissionDefinition('mission-lehrkraft-01-brueche'));
    expect(c.getOffer(TERMINAL)).toEqual(testMissionDefinition('mission-terminal-01-gemischt'));
    expect(c.getOffer('unbekannt')).toBeNull();
  });
  it('Angebot zeigt die tatsächlichen Definitionsdaten (fünf Aufgaben, Stufe 1)', () => {
    for (const id of [LEHRKRAFT, TERMINAL]) {
      const d = c.getOffer(id)!;
      expect(d.title.length).toBeGreaterThan(0);
      expect(d.taskCount).toBe(5);
      expect(d.stage).toBe(1);
    }
  });
});

describe('Öffnen/Ablehnen ohne Annahme', () => {
  it('Abfragen des Angebots ändern den Zustand nicht', () => {
    const generate = vi.fn();
    const c = new MissionController({ recipes: testMissionCatalog, generate });
    c.getOffer(LEHRKRAFT);
    expect(c.state).toBe(IDLE);
    expect(generate).not.toHaveBeenCalled();
  });
});

describe('Ausdrückliche Annahme', () => {
  it.each([LEHRKRAFT, TERMINAL])('%s: fünf Aufgaben der Stufe 1, Mission aktiv, genau ein Ereignis', (id) => {
    const c = new MissionController({ recipes: testMissionCatalog });
    const listener = vi.fn();
    c.onAccepted(listener);
    const r = c.accept(id);
    expect(r.ok).toBe(true);
    expect(c.state.status).toBe('active');
    if (c.state.status !== 'active') return;
    expect(c.state.mission.missionId).toBe(c.getOffer(id)!.id);
    expect(c.state.mission.tasks).toHaveLength(5);
    expect(c.state.mission.tasks.every((t) => t.task.difficulty === 1 && t.progress.result === 'open')).toBe(true);
    expect(new Set(c.state.mission.tasks.map((t) => t.task.fingerprint)).size).toBe(5);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('Aufgaben entstehen vor der Aktivierung und sind mit dem gemeldeten Seed reproduzierbar', () => {
    const c = new MissionController({ recipes: testMissionCatalog });
    const r = c.accept(TERMINAL);
    if (!r.ok) throw new Error('Annahme erwartet');
    const again = generateMissionTasks(r.event.definition, r.event.seed);
    expect(r.event.mission.tasks.map((t) => t.task)).toEqual(again);
  });

  it('Annahme bei ungültigem Anbieter ändert nichts', () => {
    const c = new MissionController({ recipes: testMissionCatalog });
    const r = c.accept('unbekannt');
    expect(r).toMatchObject({ ok: false, reason: 'no_offer' });
    expect(c.state).toBe(IDLE);
  });
});

describe('Seed-Vergabe', () => {
  it('Format: 32 Hexzeichen, deutlich unter dem Seedlimit', () => {
    const seed = createMissionSeed();
    expect(seed).toMatch(/^[0-9a-f]{32}$/);
    for (const id of [LEHRKRAFT, TERMINAL]) {
      expect(seed.length).toBeLessThanOrEqual(maxMissionSeedLength(new MissionController({ recipes: testMissionCatalog }).getOffer(id)!));
    }
  });
  it('jede neue Annahme erhält einen neuen Seed', () => {
    const c = new MissionController({ recipes: testMissionCatalog });
    const seeds = new Set<string>();
    for (let i = 0; i < 20; i++) {
      const r = c.accept(LEHRKRAFT);
      if (!r.ok) throw new Error('Annahme erwartet');
      seeds.add(r.event.seed);
      c.update(IDLE); // Zurücksetzen wie nach Abbruch/Rückkehr (Paket B)
    }
    expect(seeds.size).toBe(20);
  });
  it('bei bekanntem (injiziertem) Seed reproduzierbar', () => {
    const run = (): string[] => {
      const c = new MissionController({ recipes: testMissionCatalog, createSeed: () => 'fester-testseed' });
      const r = c.accept(TERMINAL);
      if (!r.ok) throw new Error('Annahme erwartet');
      return r.event.mission.tasks.map((t) => t.task.fingerprint);
    };
    expect(run()).toEqual(run());
  });
});

describe('Höchstens eine aktive Mission / Mehrfachbetätigung', () => {
  it('wiederholte und andere Annahme: kein Überschreiben, keine weitere Generierung, kein weiteres Ereignis', () => {
    const generate = vi.fn((d, s) => generateMissionTasks(d, s));
    const c = new MissionController({ recipes: testMissionCatalog, generate });
    const listener = vi.fn();
    c.onAccepted(listener);
    expect(c.accept(LEHRKRAFT).ok).toBe(true);
    const first = c.state;
    for (const id of [LEHRKRAFT, LEHRKRAFT, TERMINAL]) {
      expect(c.accept(id)).toMatchObject({ ok: false, reason: 'not_idle' });
    }
    expect(c.state).toBe(first);
    expect(generate).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledTimes(1);
  });
  it('abgeschlossene, nicht zurückgesetzte Mission wird nicht überschrieben', () => {
    const c = new MissionController({ recipes: testMissionCatalog });
    c.accept(LEHRKRAFT);
    if (c.state.status !== 'active') throw new Error('aktiv erwartet');
    const done = { status: 'completed' as const, mission: c.state.mission };
    c.update(done);
    expect(c.accept(TERMINAL)).toMatchObject({ ok: false, reason: 'not_idle' });
    expect(c.state).toBe(done);
  });
  it('update() ist im Zustand idle nicht zulässig (Annahme nur über accept)', () => {
    expect(() => new MissionController({ recipes: testMissionCatalog }).update(IDLE)).toThrow();
  });
});

describe('Generierungsfehler', () => {
  it('keine aktive oder teilweise Mission, verständliche Meldung, technische Ursache, erneute Annahme möglich', () => {
    let fail = true;
    const generate = vi.fn((d, s) => {
      if (fail) throw new MissionGenerationError('space_exhausted', 'Testfehler');
      return generateMissionTasks(d, s);
    });
    const c = new MissionController({ recipes: testMissionCatalog, generate });
    const listener = vi.fn();
    c.onAccepted(listener);
    const r = c.accept(LEHRKRAFT);
    expect(r).toMatchObject({ ok: false, reason: 'generation_failed', message: MISSION_START_FAILED_MESSAGE });
    if (r.ok) return;
    expect(r.detail).toContain('space_exhausted');
    expect(r.message).not.toMatch(/Error|space_exhausted|at /);
    expect(c.state).toBe(IDLE);
    expect(listener).not.toHaveBeenCalled();
    fail = false;
    expect(c.accept(LEHRKRAFT).ok).toBe(true);
    expect(c.state.status).toBe('active');
    expect(listener).toHaveBeenCalledTimes(1);
  });
  it('ungültige Aufgabenfolge (zu wenige Aufgaben) wird nicht aktiv', () => {
    const c = new MissionController({ recipes: testMissionCatalog, generate: (d, s) => generateMissionTasks(d, s).slice(0, 4) });
    expect(c.accept(TERMINAL)).toMatchObject({ ok: false, reason: 'generation_failed' });
    expect(c.state).toBe(IDLE);
  });
});

describe('Seed-Quelle fällt aus (K01)', () => {
  it('Fehler der Seedquelle: Fehlerzustand, kein aktiver Zustand, kein Ereignis; erneute Annahme gelingt', () => {
    let calls = 0;
    const c = new MissionController({
      recipes: testMissionCatalog,
      createSeed: () => {
        if (++calls === 1) throw new Error('Zufallsquelle nicht verfügbar');
        return 'ersatzseed';
      },
    });
    const listener = vi.fn();
    c.onAccepted(listener);
    const first = c.accept(LEHRKRAFT);
    expect(first).toMatchObject({ ok: false, reason: 'generation_failed', message: MISSION_START_FAILED_MESSAGE });
    expect(first.ok === false && first.detail).toContain('Zufallsquelle nicht verfügbar');
    expect(c.state).toBe(IDLE);
    expect(listener).not.toHaveBeenCalled();
    const second = c.accept(LEHRKRAFT);
    expect(second.ok).toBe(true);
    expect(c.state.status).toBe('active');
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
