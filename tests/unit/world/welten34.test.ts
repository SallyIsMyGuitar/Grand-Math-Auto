// Welten 3 und 4 (W3-2, W4-2): begehbare Karten ohne Lehrkräfte und Aufträge.
import { mkdirSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PLAYER } from '../../../src/config';
import { GameCore, NO_INPUT } from '../../../src/game/core';
import { buildPedestrianGrid, pedestrianCanStandAt, pedestrianReach } from '../../../src/world/analysis/pedestrian';
import { planSvg } from '../../../src/world/analysis/planSvg';
import { buildAchsenburgSpec, koordinate } from '../../../src/world/maps/achsenburg';
import { buildWurzelburgSpec } from '../../../src/world/maps/wurzelburg';
import { analyzeWorldSpec } from '../../../src/world/spec/compile';

const WELTEN = [
  { id: 'achsenburg', build: buildAchsenburgSpec, gebaeude: 110 },
  { id: 'wurzelburg', build: buildWurzelburgSpec, gebaeude: 130 },
] as const;

describe.each(WELTEN)('Karte $id', ({ id, build, gebaeude }) => {
  const spec = build();
  const analyse = analyzeWorldSpec(spec);

  it('kompiliert ohne Fehler und ist deterministisch', () => {
    expect(analyse.errors).toEqual([]);
    expect(build()).toEqual(spec);
  });

  it('hat die geplante Größenordnung und neun Stadtbereiche', () => {
    expect(spec.buildings!.length).toBeGreaterThanOrEqual(gebaeude);
    expect(spec.areas).toHaveLength(9);
  });

  it('jedes Gebäude, jeder Platz, jede Straße und jedes Fahrzeug ist zu Fuß erreichbar', () => {
    const map = analyse.map!;
    const reach = pedestrianReach(map, map.data.spawn, buildPedestrianGrid(map));
    const fehlt: string[] = [];
    const nahe = (name: string, r: { x: number; y: number; w: number; h: number }): void => {
      const m = PLAYER.radius + 8;
      const pts: { x: number; y: number }[] = [];
      for (let t = 0; t <= 1; t += 0.125) {
        pts.push({ x: r.x + r.w * t, y: r.y - m }, { x: r.x + r.w * t, y: r.y + r.h + m }, { x: r.x - m, y: r.y + r.h * t }, { x: r.x + r.w + m, y: r.y + r.h * t });
      }
      if (!pts.some((p) => pedestrianCanStandAt(reach, p))) fehlt.push(name);
    };
    for (const b of spec.buildings!) nahe(b.id, b.rect);
    for (const p of spec.plazas!) if (![[0.2, 0.2], [0.8, 0.2], [0.2, 0.8], [0.8, 0.8], [0.5, 0.75]].some(([a, b]) => pedestrianCanStandAt(reach, { x: p.rect.x + p.rect.w * a!, y: p.rect.y + p.rect.h * b! }))) fehlt.push(p.id);
    for (const r of spec.roads!) {
      const m = (r.from + r.to) / 2;
      if (!pedestrianCanStandAt(reach, r.axis === 'h' ? { x: m, y: r.at } : { x: r.at, y: m })) fehlt.push(r.id);
    }
    for (const v of map.data.vehicles) nahe(v.id, { x: v.x - 30, y: v.y - 30, w: 60, h: 60 });
    expect(fehlt).toEqual([]);
  });

  it('keine eingeschlossenen Freiflächen größer als ein Hinterhof', () => {
    const map = analyse.map!;
    const grid = buildPedestrianGrid(map);
    const reach = pedestrianReach(map, map.data.spawn, grid);
    const frei = grid.free.reduce((s, v) => s + v, 0);
    expect(reach.count / frei).toBeGreaterThan(0.985);
  });

  it('Verkehr und Fußgänger laufen eine Minute lang', () => {
    const core = new GameCore(analyse.map!, { traffic: true });
    for (let i = 0; i < 60 * 60; i++) core.step(1 / 60, NO_INPUT);
    expect(core.traffic!.cars.length).toBeGreaterThan(10);
    expect(core.pedestrians!.people.length).toBeGreaterThan(10);
  });

  it('enthält noch keine Lehrkräfte, Aufträge oder Innenräume, aber einen Zug am Stadtrand', () => {
    const core = new GameCore(analyse.map!, { traffic: true });
    expect(core.providers).toEqual([]);
    expect(core.marketVendors).toEqual([]);
    expect(core.interiors).toEqual([]);
    expect(core.leben!.zug).not.toBeNull();
    // Warnlichter am Bahnübergang hängen an diesen beiden Kennungen (scenes/leben/lebenView.ts).
    expect(spec.roads!.some((r) => r.id === 'bahnuebergang')).toBe(true);
    expect(spec.props!.some((p) => p.id === 'sperre-bahn')).toBe(true);
  });

  const dir = process.env['GMA_PLAN_DIR'];
  it.skipIf(!dir)('schreibt den Gesamtplan nach GMA_PLAN_DIR', () => {
    mkdirSync(dir!, { recursive: true });
    if (analyse.map) writeFileSync(`${dir}/${id}-plan.svg`, planSvg(analyse.map, { scale: 0.25, labels: true }));
  });
});

describe('Achsenburg: Stadtkoordinaten', () => {
  it('der Ursprung ist (0 | 0), y wächst nach Norden', () => {
    expect(koordinate(3648, 2752)).toBe('(0 | 0)');
    expect(koordinate(3648 + 320, 2752 - 480)).toBe('(2 | 3)');
    expect(koordinate(3648 - 160, 2752 + 160)).toBe('(−1 | −1)');
  });

  it('Hausnummern sind eindeutig', () => {
    const nr = buildAchsenburgSpec().buildings!.map((b) => b.style?.label).filter((l): l is string => !!l && l.startsWith('('));
    expect(nr.length).toBeGreaterThan(20);
    expect(new Set(nr).size).toBe(nr.length);
  });
});
