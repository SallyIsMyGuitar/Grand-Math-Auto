// Abnahmenachweis ZH-R06: die ursprünglich beanstandeten Negativfälle liefern kontrollierte Kartenfehler (keine Ausnahme,
// keine stillschweigende Annahme).
import { describe, expect, it } from 'vitest';
import { buildZahlenheimSpec } from '../../../src/world/maps/zahlenheim';
import { analyzeWorldSpec, compileWorldSpec } from '../../../src/world/spec/compile';
import type { WorldSpecV2 } from '../../../src/world/spec/types';

const base = (extra: Record<string, unknown> = {}): WorldSpecV2 =>
  ({ schemaVersion: 2, id: 't', displayName: 'Test', placeholder: true, width: 640, height: 480, grid: 16, borderThickness: 16, playerStart: { x: 320, y: 240 }, ...extra }) as WorldSpecV2;

/** Prüft: wirft nicht, liefert mindestens einen Fehler; compileWorldSpec meldet einen kontrollierten „Ungültige Karte“-Fehler. */
function expectControlledError(spec: unknown, pattern: RegExp): string {
  expect(() => analyzeWorldSpec(spec as never)).not.toThrow();
  const r = analyzeWorldSpec(spec as never);
  expect(r.errors.length).toBeGreaterThan(0);
  const text = r.errors.join('\n');
  expect(text).toMatch(pattern);
  expect(() => compileWorldSpec(spec as never)).toThrow(/Ungültige Karte/);
  return text;
}

describe('Validator-Negativfälle (ZH-R06)', () => {
  it('providers: [null] → kontrollierter Fehler', () => {
    expectControlledError(base({ providers: [null] }), /providers\[0\]|Anbieter/i);
  });

  it('zwei Gebäude mit verschiedenen IDs und identischem Grundriss → Überlappungsfehler', () => {
    const rect = { x: 64, y: 64, w: 64, h: 64 };
    const text = expectControlledError(base({ buildings: [{ id: 'haus-a', rect }, { id: 'haus-b', rect: { ...rect } }] }), /haus-a/);
    expect(text).toMatch(/haus-b/);
    expect(text).toMatch(/überlapp/i);
  });

  it('Gebäude, die sich nur teilweise überlappen, werden ebenfalls abgelehnt; angrenzende Gebäude sind zulässig', () => {
    expectControlledError(base({ buildings: [{ id: 'a', rect: { x: 64, y: 64, w: 64, h: 64 } }, { id: 'b', rect: { x: 120, y: 80, w: 64, h: 32 } }] }), /überlapp/i);
    expect(analyzeWorldSpec(base({ buildings: [{ id: 'a', rect: { x: 64, y: 64, w: 64, h: 64 } }, { id: 'b', rect: { x: 128, y: 64, w: 64, h: 64 } }] })).errors).toEqual([]);
  });

  it('Zahlenheim: Ortsmarker auf dem Nordtorpoller bei (2708, 1536) → Fehler', () => {
    const spec = buildZahlenheimSpec();
    const barrier = (spec.barriers ?? []).find((b) => b.id === 'markt-tor-nord')!;
    expect(barrier, 'Nordtor des Marktplatzes').toBeDefined();
    const withMarker = { ...spec, places: [...(spec.places ?? []), { id: 'test-marker', kind: 'entdeckung', name: 'Testmarker', x: 2708, y: 1536 }] };
    const text = expectControlledError(withMarker, /test-marker/);
    expect(text).toMatch(/Kollisionsobjekt|fest|Gebäude/);
    // Kontrolle: die unveränderte Karte ist fehlerfrei
    expect(analyzeWorldSpec(spec).errors).toEqual([]);
  });

  it('körperlich blockierte Markerposition (Zaun, Gebäude, feste Fläche) → Fehler', () => {
    const marker = { id: 'o', kind: 'entdeckung', name: 'O', x: 100, y: 100 };
    expectControlledError(base({ props: [{ id: 'z', kind: 'fence', rect: { x: 90, y: 90, w: 30, h: 30 } }], places: [marker] }), /Ort o/);
    expectControlledError(base({ buildings: [{ id: 'h', rect: { x: 64, y: 64, w: 96, h: 96 } }], places: [marker] }), /Ort o liegt im Gebäude h/);
    expectControlledError(base({ terrain: [{ id: 'w', kind: 'wasser', rect: { x: 64, y: 64, w: 96, h: 96 }, solid: true }], places: [marker] }), /Ort o liegt in der festen Fläche w/);
  });

  it('extreme ungültige Größenwerte → kontrollierte Fehler ohne Ausnahme und ohne lange Laufzeit', () => {
    const extremes: Record<string, unknown>[] = [
      { width: 1e308 }, { height: Number.MAX_VALUE }, { width: 1e9, height: 1e9 }, { width: Number.POSITIVE_INFINITY }, { width: Number.NaN },
      { grid: 1e-9 }, { grid: 0 }, { grid: -16 }, { borderThickness: 1e12 }, { borderThickness: -1 },
      { buildings: [{ id: 'b', rect: { x: 0, y: 0, w: 1e300, h: 1e300 } }] },
      { buildings: [{ id: 'b', rect: { x: -1e300, y: 0, w: 64, h: 64 } }] },
      { roads: [{ id: 'r', roadClass: 'haupt', axis: 'h', at: 200, from: -1e12, to: 1e12 }] },
      { props: [{ id: 'p', kind: 'fence', rect: { x: 0, y: 0, w: Number.POSITIVE_INFINITY, h: 16 } }] },
      { playerStart: { x: 1e300, y: 1e300 } },
    ];
    const t0 = performance.now();
    for (const e of extremes) {
      const spec = base(e);
      expect(() => analyzeWorldSpec(spec as never), JSON.stringify(e)).not.toThrow();
      const r = analyzeWorldSpec(spec as never);
      expect(r.errors.length, JSON.stringify(e)).toBeGreaterThan(0);
      expect(() => compileWorldSpec(spec as never), JSON.stringify(e)).toThrow(/Ungültige Karte/);
    }
    expect(performance.now() - t0, 'keine Laufzeitexplosion').toBeLessThan(3000);
  });
});
