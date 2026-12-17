// ZH-20: Charakterkatalog, Provider-Ableitung und Validierung der acht Lehrkräfte von Zahlenheim.
import { describe, expect, it } from 'vitest';
import { TEACHERS, type TeacherCharacter } from '../../../src/characters';
import { PROVIDER_REACH } from '../../../src/config';
import { GameCore, NO_INPUT } from '../../../src/game/core';
import { analyzePedestrianReach } from '../../../src/world/analysis/pedestrian';
import { planSvg } from '../../../src/world/analysis/planSvg';
import { loadWorld } from '../../../src/world/loadWorld';
import { MAP_REGISTRY } from '../../../src/world/maps';
import { buildZahlenheimSpec } from '../../../src/world/maps/zahlenheim';
import { analyzeWorldSpec } from '../../../src/world/spec/compile';
import type { PlaceSpec, WorldSpecV2 } from '../../../src/world/spec/types';
import { validateMapShape } from '../../../src/world/worldMap';
import type { MapData, Provider } from '../../../src/world/types';

const spec = buildZahlenheimSpec();
const teacherPlaces = (s: WorldSpecV2): PlaceSpec[] => (s.places ?? []).filter((p) => p.kind === 'lehrkraft');
const registryMap = MAP_REGISTRY.find((e) => e.key === 'zahlenheim')!.load();
const fresh = (): WorldSpecV2 => structuredClone(buildZahlenheimSpec());
const errorsOf = (s: unknown, characters: readonly TeacherCharacter[] | undefined = TEACHERS): string => analyzeWorldSpec(s, { characters }).errors.join('\n');

describe('Zahlenheim: Lehrkraft-Anbieter aus Orten und Katalog', () => {
  it('das Kartenregister liefert acht Anbieter der Art Lehrkraft', () => {
    expect(registryMap.data.providers).toHaveLength(8);
    expect(registryMap.data.providers.every((p) => p.kind === 'teacher')).toBe(true);
    expect(registryMap.data.providers.map((p) => p.id)).toEqual(teacherPlaces(spec).map((p) => p.ref)); // Reihenfolge der Orte
  });

  it('Position ist exakt die des Ortes (einzige Positionsquelle); die Spec trägt keine eigenen Anbieter', () => {
    expect(spec.providers ?? []).toEqual([]);
    expect(registryMap.spec?.providers ?? []).toEqual([]);
    for (const place of teacherPlaces(spec)) {
      const p = registryMap.data.providers.find((q) => q.id === place.ref);
      expect(p, place.id).toBeDefined();
      expect({ x: p!.x, y: p!.y }, place.id).toEqual({ x: place.x, y: place.y });
    }
  });

  it('Namen und Begrüßungen stammen aus dem Katalog; kein Angebot, bis zur Begegnung verborgen (G9, N36)', () => {
    for (const p of registryMap.data.providers) {
      const c = TEACHERS.find((t) => t.id === p.id)!;
      expect(p.displayName).toBe(c.displayName);
      expect(p.greeting).toBe(c.greeting);
      expect(p.offer).toBeUndefined();
      expect(p.concealed).toBe(true);
      expect(Object.keys(p).sort()).toEqual(['concealed', 'displayName', 'greeting', 'id', 'kind', 'x', 'y']);
    }
  });

  it('abgeleitete Daten sind gültig, deterministisch und unabhängig voneinander (keine geteilten Objekte)', () => {
    expect(validateMapShape(registryMap.data)).toEqual([]);
    const again = MAP_REGISTRY.find((e) => e.key === 'zahlenheim')!.load();
    expect(again.data.providers).toEqual(registryMap.data.providers);
    expect(again.data.providers[0]).not.toBe(registryMap.data.providers[0]);
  });

  it('ohne Katalog entstehen keine Anbieter (Orte bleiben reine Ortsangaben)', () => {
    expect(loadWorld(buildZahlenheimSpec()).data.providers).toEqual([]);
    expect(analyzeWorldSpec(spec).errors).toEqual([]);
  });

  it('alle acht Lehrkräfte sind vom Spielerstart aus zu Fuß ansprechbar (Reichweite und freie Strecke)', () => {
    expect(analyzePedestrianReach(registryMap).unreachable).toEqual([]);
  });

  it('Gespräch über GameCore: nächste Lehrkraft wird Ziel, erste Begegnung entdeckt, zweite nicht', () => {
    for (const p of registryMap.data.providers) {
      const core = new GameCore(MAP_REGISTRY.find((e) => e.key === 'zahlenheim')!.load());
      core.player.x = p.x + 20;
      core.player.y = p.y;
      expect(Math.hypot(core.player.x - p.x, core.player.y - p.y)).toBeLessThan(PROVIDER_REACH);
      expect(core.getContextActions().map((a) => a.label), p.id).toEqual(['Sprechen']);
      core.step(1 / 60, { ...NO_INPUT, action1Pressed: true });
      const first = core.takeInteraction();
      expect(first?.provider.id, p.id).toBe(p.id);
      expect(first?.firstDiscovery).toBe(true);
      core.step(1 / 60, { ...NO_INPUT, action1Pressed: true });
      expect(core.takeInteraction()?.firstDiscovery, p.id).toBe(false);
    }
  });
});

describe('Validierung der Zuordnung Ort ↔ Charakter', () => {
  it('Basisfall ohne Fehler', () => {
    expect(errorsOf(fresh())).toBe('');
  });

  it('Lehrkraftort ohne Verweis', () => {
    const s = fresh();
    delete teacherPlaces(s)[0]!.ref;
    expect(errorsOf(s)).toMatch(/Lehrkraftort ort-lehrkraft-ziffer: "ref" fehlt/);
  });

  it('Verweis auf einen Charakter, der im Katalog fehlt', () => {
    const s = fresh();
    teacherPlaces(s)[0]!.ref = 'herr-nirgendwo';
    expect(errorsOf(s)).toMatch(/Charakter "herr-nirgendwo" fehlt im Charakterkatalog/);
    expect(errorsOf(fresh(), TEACHERS.slice(1))).toMatch(/Charakter "herr-ziffer" fehlt im Charakterkatalog/);
  });

  it('derselbe Charakter an zwei Orten', () => {
    const s = fresh();
    teacherPlaces(s)[1]!.ref = teacherPlaces(s)[0]!.ref;
    expect(errorsOf(s)).toMatch(/bereits einem anderen Ort zugeordnet/);
    expect(errorsOf(s)).toMatch(/Referenz "herr-ziffer" ist doppelt vergeben/);
  });

  it('Anbieter-ID kollidiert mit einem manuell eingetragenen Anbieter', () => {
    const s = fresh();
    s.providers = [{ id: 'herr-ziffer', kind: 'terminal', displayName: 'Terminal', x: 1100, y: 900, greeting: 'Hallo', offer: { id: 'a', title: 't', description: 'd', preview: true } }];
    expect(errorsOf(s)).toMatch(/doppelte ID "herr-ziffer"/);
  });

  it('Standort in einem Kollisionsobjekt wird auch für den abgeleiteten Anbieter gemeldet', () => {
    const s = fresh();
    const place = teacherPlaces(s)[0]!;
    s.props = [...(s.props ?? []), { id: 'zaun-test', kind: 'fence', rect: { x: place.x - 40, y: place.y - 40, w: 80, h: 80 } }];
    const msg = errorsOf(s);
    expect(msg).toMatch(/Anbieter herr-ziffer steht außerhalb der Karte oder in einem Kollisionsobjekt/);
    expect(msg).toMatch(/Ort ort-lehrkraft-ziffer steht in einem Kollisionsobjekt/);
  });

  it('ungültiger Katalog verhindert die Ableitung mit Fehlermeldung statt Ausnahme', () => {
    const broken = structuredClone(TEACHERS) as TeacherCharacter[];
    broken[0]!.greeting = '';
    expect(() => analyzeWorldSpec(fresh(), { characters: broken })).not.toThrow();
    expect(errorsOf(fresh(), broken)).toMatch(/Charakterkatalog: Charakter herr-ziffer: "greeting" fehlt/);
    for (const bad of [null, 5, 'x', [null], [{}]]) {
      expect(() => analyzeWorldSpec(fresh(), { characters: bad as never })).not.toThrow();
      expect(analyzeWorldSpec(fresh(), { characters: bad as never }).errors).not.toEqual([]);
    }
  });

  it('andere Ortsarten benötigen keinen Charakter', () => {
    const s = fresh();
    expect((s.places ?? []).filter((p) => p.kind !== 'lehrkraft')).toHaveLength(13);
    expect(errorsOf(s)).toBe('');
  });
});

describe('Anbieterformat (v1-Sicht): optionales Angebot und Verbergen', () => {
  const diedorfLike = (providers: unknown[]): MapData => ({ ...(registryMap.data as MapData), providers: providers as Provider[] });
  const person = { id: 'x', kind: 'teacher', displayName: 'X', x: 10, y: 10, greeting: 'Hallo' };

  it('ein Anbieter ohne Angebot ist gültig, ein vorhandenes Angebot gilt weiter streng', () => {
    expect(validateMapShape(diedorfLike([person]))).toEqual([]);
    expect(validateMapShape(diedorfLike([{ ...person, offer: { id: 'a', title: 't', description: 'd', preview: true } }]))).toEqual([]);
    expect(validateMapShape(diedorfLike([{ ...person, offer: { id: 'a', title: 't', description: 'd', preview: false } }])).join()).toMatch(/preview/);
    expect(validateMapShape(diedorfLike([{ ...person, offer: { id: 'a' } }])).join()).toMatch(/offer/);
  });

  it('concealed muss, falls vorhanden, ein Wahrheitswert sein', () => {
    expect(validateMapShape(diedorfLike([{ ...person, concealed: true }]))).toEqual([]);
    expect(validateMapShape(diedorfLike([{ ...person, concealed: 'ja' }])).join()).toMatch(/concealed/);
  });
});

// ZH-22: Entkopplung vom Chunk-Modell (F3) – Lehrkräfte sind Szenenobjekte, keine gebackenen Markierungen.
describe('Darstellungsmodell und Planexport ohne gebackene Lehrkraftmarker (AK-22-2)', () => {
  const near = (i: { bounds: { x: number; y: number; w: number; h: number } }, p: { x: number; y: number }): boolean =>
    Math.abs(i.bounds.x + i.bounds.w / 2 - p.x) < 1 && Math.abs(i.bounds.y + i.bounds.h / 2 - p.y) < 1;

  it('kein Darstellungselement der Schicht Markierung an einem Lehrkraftstandort', () => {
    const items = registryMap.renderModel!.items;
    for (const p of teacherPlaces(spec)) expect(items.filter((i) => i.layer === 'marker' && near(i, p)), p.ref).toEqual([]);
  });

  it('Missionsorte behalten ihre gebackenen Markierungen (3 Elemente je Ort); besondere und Entdeckungsorte haben keine (SP-3)', () => {
    const missionsorte = (spec.places ?? []).filter((p) => p.kind === 'missionsort');
    const versteckt = (spec.places ?? []).filter((p) => p.kind !== 'missionsort' && p.kind !== 'lehrkraft');
    expect(versteckt.length).toBeGreaterThan(0);
    const markers = registryMap.renderModel!.items.filter((i) => i.layer === 'marker');
    expect(markers).toHaveLength(missionsorte.length * 3);
    for (const p of missionsorte) expect(markers.filter((i) => near(i, p)).length, p.id).toBe(3);
    for (const p of versteckt) expect(markers.filter((i) => near(i, p)), p.id).toEqual([]);
  });

  it('die Orte der Lehrkräfte bleiben in der Spec (einzige Positionsquelle) und im Planexport sichtbar', () => {
    expect(teacherPlaces(spec)).toHaveLength(8);
    const withTeachers = planSvg(registryMap);
    const without = planSvg(registryMap, { teacherPlaces: false });
    // je Lehrkraftort drei Kreise (Schatten, Marke, Punkt)
    const circles = (svg: string): number => (svg.match(/<circle /g) ?? []).length;
    expect(circles(withTeachers) - circles(without)).toBe(8 * 3);
    for (const p of teacherPlaces(spec)) expect(withTeachers).toContain(`cx="${p.x}" cy="${p.y}"`);
    for (const p of teacherPlaces(spec)) expect(without).not.toContain(`cx="${p.x}" cy="${p.y}"`);
  });

  it('die Koordinaten der Figuren sind genau die der Anbieter (keine zweite Positionsquelle)', () => {
    for (const p of teacherPlaces(spec)) {
      const provider = registryMap.data.providers.find((q) => q.id === p.ref)!;
      expect({ x: provider.x, y: provider.y }).toEqual({ x: p.x, y: p.y });
    }
  });
});
