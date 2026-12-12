// ZH-21: entdeckungsabhängige Sichtbarkeit (Lesezustand `isRevealed`) und Absicherung der Interaktionslogik.
import { describe, expect, it } from 'vitest';
import { GameCore, NO_INPUT } from '../../src/game/core';
import diedorfTest from '../../src/testing/fixtures/diedorf-test.json';
import { MAP_REGISTRY } from '../../src/world/maps';
import type { MapData, Provider } from '../../src/world/types';
import { buildWorldMap } from '../../src/world/worldMap';

const PRESS = { ...NO_INPUT, action1Pressed: true };
const zahlenheim = (): GameCore => new GameCore(MAP_REGISTRY.find((e) => e.key === 'zahlenheim')!.load());
const toward = (c: GameCore, p: Provider): void => {
  c.player.x = p.x + 20;
  c.player.y = p.y;
};

describe('GameCore.isRevealed (Zahlenheim)', () => {
  it('vor dem ersten Gespräch ist keine der acht Lehrkräfte aufgedeckt (alle verborgen)', () => {
    const c = zahlenheim();
    expect(c.providers).toHaveLength(8);
    expect(c.providers.every((p) => p.concealed === true)).toBe(true);
    expect(c.providers.filter((p) => c.isRevealed(p))).toEqual([]);
  });

  it('das erste Gespräch deckt genau diese Lehrkraft auf, alle anderen bleiben verborgen (Negativkontrolle)', () => {
    const c = zahlenheim();
    const target = c.providers[3]!;
    toward(c, target);
    c.step(1 / 60, PRESS);
    expect(c.takeInteraction()?.firstDiscovery).toBe(true);
    expect(c.isRevealed(target)).toBe(true);
    expect(c.providers.filter((p) => c.isRevealed(p)).map((p) => p.id)).toEqual([target.id]);
  });

  it('ein zweites Gespräch ändert nichts (idempotent, keine zweite Entdeckung)', () => {
    const c = zahlenheim();
    const target = c.providers[0]!;
    toward(c, target);
    c.step(1 / 60, PRESS);
    c.takeInteraction();
    c.step(1 / 60, PRESS);
    expect(c.takeInteraction()?.firstDiscovery).toBe(false);
    expect(c.providers.filter((p) => c.isRevealed(p)).map((p) => p.id)).toEqual([target.id]);
  });

  it('Nähe ohne Gespräch deckt nicht auf; Sehen ist keine Entdeckung', () => {
    const c = zahlenheim();
    const target = c.providers[0]!;
    toward(c, target);
    c.step(1 / 60, NO_INPUT);
    expect(c.providers.some((p) => c.isRevealed(p))).toBe(false);
    expect(c.discoveredTeacherIds.size).toBe(0);
  });

  it('eine neue Sitzung (neuer Spielkern) beginnt wieder ohne aufgedeckte Lehrkraft (kein Speicher, T39)', () => {
    const a = zahlenheim();
    toward(a, a.providers[0]!);
    a.step(1 / 60, PRESS);
    expect(a.providers.some((p) => a.isRevealed(p))).toBe(true);
    const b = zahlenheim();
    expect(b.providers.some((p) => b.isRevealed(p))).toBe(false);
  });
});

describe('Interaktion hängt nicht von der Sichtbarkeit ab (AK-21-1)', () => {
  it('unaufgedeckte Lehrkraft: ansprechbar, Aktion „Sprechen“, Interaktionsziel gesetzt', () => {
    const c = zahlenheim();
    for (const p of c.providers) {
      toward(c, p);
      expect(c.isRevealed(p), p.id).toBe(false);
      expect(c.canInteractWith(p), p.id).toBe(true);
      expect(c.getInteractionTarget(), p.id).toEqual({ kind: 'provider', provider: p });
      expect(c.getContextActions().map((a) => a.label), p.id).toEqual(['Sprechen']);
    }
  });

  it('das Interaktionsziel ist vor und nach der Entdeckung dasselbe (Aufdecken verschiebt keine TIE-Entscheidung)', () => {
    const c = zahlenheim();
    const p = c.providers[2]!;
    toward(c, p);
    const before = c.getInteractionTarget();
    c.step(1 / 60, PRESS);
    c.takeInteraction();
    expect(c.isRevealed(p)).toBe(true);
    expect(c.getInteractionTarget()).toEqual(before);
  });

  it('Reichweite und Hindernisregel bleiben maßgeblich: außerhalb der Reichweite kein Ziel und keine Entdeckung', () => {
    const c = zahlenheim();
    const p = c.providers[0]!;
    c.player.x = p.x + 200;
    c.player.y = p.y;
    expect(c.getInteractionTarget()).toBeNull();
    c.step(1 / 60, PRESS);
    expect(c.takeInteraction()).toBeNull();
    expect(c.isRevealed(p)).toBe(false);
  });
});

describe('Anbieter ohne `concealed` bleiben immer aufgedeckt (Diedorf-Fixture)', () => {
  const core = (): GameCore => new GameCore(buildWorldMap(structuredClone(diedorfTest as MapData)));

  it('Fixture: Lehrkraft und Terminal von Beginn an aufgedeckt, ohne Entdeckung', () => {
    const c = core();
    expect(c.providers.length).toBeGreaterThan(0);
    expect(c.providers.every((p) => p.concealed === undefined)).toBe(true);
    expect(c.providers.every((p) => c.isRevealed(p))).toBe(true);
    expect(c.discoveredTeacherIds.size).toBe(0);
  });

  it('die Entdeckung ändert an der Fixture nichts', () => {
    const c = core();
    const t = c.providers.find((p) => p.kind === 'teacher')!;
    toward(c, t);
    c.step(1 / 60, PRESS);
    c.takeInteraction();
    expect(c.providers.every((p) => c.isRevealed(p))).toBe(true);
  });

  it('`concealed: false` verhält sich wie fehlend; Terminal mit `concealed` wird nie durch Lehrkraftentdeckung aufgedeckt', () => {
    const c = core();
    const t = c.providers.find((p) => p.kind === 'teacher')!;
    const term = c.providers.find((p) => p.kind === 'terminal')!;
    expect(c.isRevealed({ ...t, concealed: false })).toBe(true);
    expect(c.isRevealed({ ...term, concealed: true })).toBe(false);
    c.discoveredTeacherIds.add(t.id);
    expect(c.isRevealed({ ...term, concealed: true })).toBe(false);
    expect(c.isRevealed({ ...t, concealed: true })).toBe(true);
  });
});
