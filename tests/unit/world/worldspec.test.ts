import { describe, expect, it } from 'vitest';
import { kanaeleSpec } from '../../../src/testing/fixtures/kanaeleFixture';
import { loadWorld } from '../../../src/world/loadWorld';
import diedorf from '../../../src/testing/fixtures/diedorf-test.json';
import { buildZahlenheimSpec } from '../../../src/world/maps/zahlenheim';
import { analyzeWorldSpec, compileWorldSpec, validateSpecShape, validateWorldSpec } from '../../../src/world/spec/compile';
import { deriveBarrier } from '../../../src/world/spec/derive';
import { ROAD_CLASSES, ROAD_CLASS_WIDTH, type WorldSpecV2 } from '../../../src/world/spec/types';

const base = (extra: Partial<WorldSpecV2> = {}): WorldSpecV2 => ({
  schemaVersion: 2,
  id: 't',
  displayName: 'Test',
  placeholder: true,
  width: 640,
  height: 480,
  grid: 16,
  borderThickness: 16,
  playerStart: { x: 320, y: 240 },
  ...extra,
});
const errorsOf = (spec: unknown): string => validateWorldSpec(spec).errors.join('\n');

describe('WorldSpec v2: Aufbau und v1-Sicht', () => {
  it('die minimale Karte kompiliert: nur Kartenrand als Collider, v1-Sicht passt', () => {
    const map = compileWorldSpec(base());
    expect(map.colliders).toHaveLength(4);
    expect(map.data).toMatchObject({ id: 't', width: 640, height: 480, borderThickness: 16, spawn: { x: 320, y: 240 }, placeholder: true });
    expect(map.data.roads).toEqual([]);
    expect(map.notes).toEqual([]);
    expect(map.spec?.schemaVersion).toBe(2);
  });

  it('Straßen: Rechteck, Gehwege, Klassenbreiten und Trennung fahrbar/nicht fahrbar in der v1-Sicht', () => {
    const map = compileWorldSpec(
      base({
        roads: [
          { id: 'a', roadClass: 'haupt', axis: 'h', at: 240, from: 0, to: 640 },
          { id: 'b', roadClass: 'quartier', axis: 'v', at: 320, from: 0, to: 240 },
          { id: 'c', roadClass: 'fussgaenger', axis: 'h', at: 400, from: 0, to: 320, sidewalks: 'none' },
        ],
      }),
    );
    expect(map.data.roads).toEqual([
      { x: 0, y: 192, w: 640, h: 96, horizontal: true },
      { x: 288, y: 0, w: 64, h: 240, horizontal: false },
    ]);
    // Gehwege 24 px beidseitig der beiden fahrbaren Straßen + die Fußgängerfläche
    expect(map.data.sidewalks).toContainEqual({ x: 0, y: 168, w: 640, h: 24 });
    expect(map.data.sidewalks).toContainEqual({ x: 0, y: 288, w: 640, h: 24 });
    expect(map.data.sidewalks).toContainEqual({ x: 0, y: 376, w: 320, h: 48 });
    expect(map.data.sidewalks).toHaveLength(5);
    for (const c of ROAD_CLASSES) expect(ROAD_CLASS_WIDTH[c]).toBeGreaterThan(0);
  });

  it('Kollisionsreihenfolge ist deterministisch: Gebäude, feste Flächen, Objekte, Poller, Rand', () => {
    const map = compileWorldSpec(
      base({
        buildings: [{ id: 'b1', rect: { x: 32, y: 32, w: 64, h: 64 } }],
        terrain: [{ id: 't1', kind: 'wasser', solid: true, rect: { x: 400, y: 32, w: 100, h: 100 } }, { id: 't2', kind: 'acker', solid: false, rect: { x: 100, y: 300, w: 100, h: 100 } }],
        props: [{ id: 'p1', kind: 'tree', rect: { x: 200, y: 32, w: 32, h: 32 } }],
      }),
    );
    expect(map.colliders.slice(0, 3)).toEqual([
      { x: 32, y: 32, w: 64, h: 64 },
      { x: 400, y: 32, w: 100, h: 100 },
      { x: 200, y: 32, w: 32, h: 32 },
    ]);
    expect(map.colliders).toHaveLength(7);
    expect(map.data.obstacles.map((o) => o.kind)).toEqual(['water', 'tree']);
  });

  it('ist deterministisch: zweimal kompiliert ergibt identische abgeleitete Daten', () => {
    const a = compileWorldSpec(structuredClone(kanaeleSpec));
    const b = compileWorldSpec(structuredClone(kanaeleSpec));
    expect(JSON.stringify(a.data)).toBe(JSON.stringify(b.data));
    expect(JSON.stringify(a.colliders)).toBe(JSON.stringify(b.colliders));
    expect(JSON.stringify(a.renderModel)).toBe(JSON.stringify(b.renderModel));
  });

  it('das Darstellungsmodell ist nach Schicht sortiert und rendererunabhängig (nur Daten)', () => {
    const m = compileWorldSpec(structuredClone(kanaeleSpec)).renderModel!;
    const rank = ['ground', 'terrain', 'sidewalk', 'road', 'marking', 'plaza', 'building', 'prop', 'post'];
    const ranks = m.items.map((i) => rank.indexOf(i.layer));
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
    expect(ranks.every((r) => r >= 0)).toBe(true);
    expect(() => JSON.parse(JSON.stringify(m))).not.toThrow();
  });

  it('der Fixture-Spec ist gültig; die dokumentierte Rasterausnahme erzeugt keinen Hinweis', () => {
    const { errors, notes } = validateWorldSpec(structuredClone(kanaeleSpec));
    expect(errors).toEqual([]);
    expect(notes).toEqual([]);
  });
});

describe('Kartenladen und technischer Kartenrahmen', () => {
  it('loadWorld: Diedorf bleibt v1 (kein Spec, kein Darstellungsmodell), Zahlenheim ist v2', () => {
    const d = loadWorld(diedorf);
    expect(d.spec).toBeUndefined();
    expect(d.renderModel).toBeUndefined();
    expect(d.data.id).toBe('diedorf-testkarte');
    const z = loadWorld(buildZahlenheimSpec());
    expect(z.spec?.schemaVersion).toBe(2);
    expect(z.renderModel).toBeDefined();
  });

  it('Zahlenheim (Paket 2): freigegebene Eckdaten, vollständiges Straßennetz, ohne Charakterkatalog keine Anbieter (ZH-20: mit Katalog acht Lehrkräfte, siehe zahlenheim-lehrkraefte.test.ts)', () => {
    const z = loadWorld(buildZahlenheimSpec());
    expect(z.data).toMatchObject({ width: 5120, height: 3840, borderThickness: 16, spawn: { x: 2720, y: 2040 }, placeholder: false });
    expect(z.data.roads.length).toBeGreaterThan(30);
    expect(z.data.vehicles.length).toBeGreaterThanOrEqual(12);
    expect(z.data.providers).toEqual([]);
    expect(z.data.displayName).toMatch(/Zahlenheim/);
  });

  it('O-4 (O-E3): Zahlenheim trägt den kurzen HUD-Titel „Zahlenheim“; die Diedorf-Testkarte hat keinen', () => {
    expect(loadWorld(buildZahlenheimSpec()).data.hudTitle).toBe('Zahlenheim');
    expect('hudTitle' in loadWorld(diedorf).data).toBe(false);
  });

  it('O-4: hudTitle ist optional, muss aber ein nicht leerer Text sein', () => {
    expect(errorsOf({ ...base(), hudTitle: '' })).toMatch(/hudTitle/);
    expect(errorsOf({ ...base(), hudTitle: 'Kurz' })).not.toMatch(/hudTitle/);
  });
});

describe('Validierung', () => {
  it('Schemaversion, Struktur und Pflichtfelder', () => {
    expect(errorsOf({ ...base(), schemaVersion: 1 })).toMatch(/schemaVersion/);
    expect(errorsOf({ ...base(), schemaVersion: undefined })).toMatch(/schemaVersion/);
    expect(errorsOf(null)).toMatch(/Objekt/);
    expect(errorsOf([])).toMatch(/Objekt/);
    for (const key of ['id', 'displayName', 'placeholder', 'width', 'height', 'grid', 'borderThickness', 'playerStart']) {
      const broken: Record<string, unknown> = { ...base() };
      delete broken[key];
      expect(errorsOf(broken), key).not.toBe('');
    }
    expect(errorsOf({ ...base(), width: Number.NaN })).toMatch(/width/);
    expect(errorsOf({ ...base(), height: -1 })).toMatch(/height/);
    expect(errorsOf({ ...base(), playerStart: { x: 1, y: Number.POSITIVE_INFINITY } })).toMatch(/playerStart/);
    expect(errorsOf({ ...base(), roads: 'x' })).toMatch(/"roads" muss eine Liste/);
    expect(() => compileWorldSpec(null)).toThrow(/Ungültige Karte/);
  });

  it('sammelt mehrere Fehler in einer Meldung statt beim ersten abzubrechen', () => {
    const e = validateSpecShape({ ...base(), width: 0, buildings: [{ id: '', rect: { x: 1, y: 1, w: 0, h: 5 } }], roads: [{ id: 'r' }] });
    expect(e.length).toBeGreaterThanOrEqual(3);
  });

  it('Koordinaten und Weltgrenzen', () => {
    expect(errorsOf(base({ buildings: [{ id: 'b', rect: { x: 600, y: 100, w: 100, h: 50 } }] }))).toMatch(/b liegt nicht vollständig innerhalb/);
    expect(errorsOf(base({ roads: [{ id: 'r', roadClass: 'haupt', axis: 'h', at: 10, from: 0, to: 100 }] }))).toMatch(/r liegt nicht/);
    expect(errorsOf(base({ roads: [{ id: 'r', roadClass: 'haupt', axis: 'h', at: 200, from: 100, to: 100 }] }))).toMatch(/"from" muss kleiner/);
    expect(errorsOf(base({ playerStart: { x: 700, y: 10 } }))).toMatch(/Spielerstart/);
  });

  it('IDs sind kartenweit eindeutig (auch zwischen Objektarten)', () => {
    expect(
      errorsOf(base({ buildings: [{ id: 'x', rect: { x: 32, y: 32, w: 32, h: 32 } }], props: [{ id: 'x', kind: 'tree', rect: { x: 200, y: 200, w: 16, h: 16 } }] })),
    ).toMatch(/doppelte ID "x"/);
  });

  it('Straßenbreiten: Klassenbreite zwingend, Abweichung nur mit begründeter Ausnahme', () => {
    const road = { id: 'r', roadClass: 'quartier' as const, axis: 'h' as const, at: 240, from: 0, to: 400, width: 72 };
    expect(errorsOf(base({ roads: [road] }))).toMatch(/Ausnahme "width"/);
    const ok = validateWorldSpec(base({ roads: [road], exceptions: [{ ref: 'r', rule: 'width', reason: 'Zufahrt mit Parkstreifen' }] }));
    expect(ok.errors).toEqual([]);
    expect(compileWorldSpec(base({ roads: [{ ...road, width: 72 }], exceptions: [{ ref: 'r', rule: 'width', reason: 'Zufahrt' }] })).data.roads[0]!.h).toBe(72);
    // gleiche Breite wie die Klasse braucht keine Ausnahme
    expect(validateWorldSpec(base({ roads: [{ ...road, width: 64 }] })).errors).toEqual([]);
  });

  it('Ausnahmen: unbekannte Referenz, falsche Regel, fehlende Begründung', () => {
    expect(errorsOf(base({ exceptions: [{ ref: 'gibt-es-nicht', rule: 'grid', reason: 'x' }] }))).toMatch(/unbekanntes Objekt/);
    expect(errorsOf(base({ buildings: [{ id: 'b', rect: { x: 32, y: 32, w: 32, h: 32 } }], exceptions: [{ ref: 'b', rule: 'width', reason: 'x' }] }))).toMatch(/nur für Straßen/);
    expect(errorsOf(base({ exceptions: [{ ref: 'b', rule: 'grid', reason: '  ' }] }))).toMatch(/reason/);
    expect(errorsOf(base({ exceptions: [{ ref: 'b', rule: 'ungueltig' as never, reason: 'x' }] }))).toMatch(/rule/);
  });

  it('Raster ist nur ein Hinweis: freigegebene 80-/48-px-Straßen sind möglich, Ausnahmen dokumentierbar', () => {
    // 80 px breit mit Mittellinie auf dem Raster: Kanten liegen auf halbem Raster
    const road = { id: 'g', roadClass: 'gewerbe' as const, axis: 'h' as const, at: 240, from: 0, to: 320 };
    const noted = analyzeWorldSpec(base({ roads: [road] }));
    expect(noted.errors).toEqual([]);
    expect(noted.map).toBeDefined();
    expect(noted.notes.join()).toMatch(/Raster: g liegt nicht auf dem 16-px-Raster/);
    expect(analyzeWorldSpec(base({ roads: [road], exceptions: [{ ref: 'g', rule: 'grid', reason: 'Gewerbestraße 80 px' }] })).notes).toEqual([]);
    // Mittellinie auf halbem Raster: Kanten auf dem Raster, kein Hinweis
    expect(analyzeWorldSpec(base({ roads: [{ ...road, at: 248 }] })).notes).toEqual([]);
    expect(compileWorldSpec(base({ roads: [road] })).notes.length).toBe(1);
  });

  it('Gebäude dürfen nicht auf Straßen, Gehwegen, Plätzen oder Wendeflächen stehen', () => {
    const road = { id: 'r', roadClass: 'haupt' as const, axis: 'h' as const, at: 240, from: 0, to: 640 };
    expect(errorsOf(base({ roads: [road], buildings: [{ id: 'b', rect: { x: 100, y: 200, w: 64, h: 64 } }] }))).toMatch(/Gebäude b überlappt r/);
    expect(errorsOf(base({ roads: [road], buildings: [{ id: 'b', rect: { x: 100, y: 150, w: 64, h: 30 } }] }))).toMatch(/Gebäude b überlappt Gehweg/);
    expect(validateWorldSpec(base({ roads: [road], buildings: [{ id: 'b', rect: { x: 100, y: 100, w: 64, h: 64 } }] })).errors).toEqual([]);
  });

  it('Objektarten, Kanäle und Gelände', () => {
    expect(errorsOf(base({ props: [{ id: 'p', kind: 'nix' as never, rect: { x: 1, y: 1, w: 8, h: 8 } }] }))).toMatch(/kind/);
    expect(errorsOf(base({ props: [{ id: 'p', kind: 'tree', rect: { x: 100, y: 100, w: 8, h: 8 }, channel: 'x' as never }] }))).toMatch(/channel/);
    expect(errorsOf(base({ terrain: [{ id: 't', kind: 'lava' as never, solid: true, rect: { x: 1, y: 1, w: 8, h: 8 } }] }))).toMatch(/kind/);
    expect(errorsOf(base({ areas: [{ id: 'a', kind: 'altstadt', rects: [] }] }))).toMatch(/rects/);
  });
});

describe('Poller-Linien und Plätze', () => {
  it('leitet gleichmäßig verteilte Poller, ≈ 32 px Lücken und eine durchgehende Sperrlinie ab', () => {
    const d = deriveBarrier({ id: 'l', a: { x: 100, y: 200 }, b: { x: 420, y: 200 } });
    if (typeof d === 'string') throw new Error(d);
    expect(d.horizontal).toBe(true);
    expect(d.posts).toHaveLength(9);
    expect(d.gap).toBeCloseTo(31, 5);
    expect(d.posts[0]!.x).toBe(100);
    expect(d.posts.at(-1)!.x + d.postSize).toBeCloseTo(420, 5);
    expect(d.line).toEqual({ x: 100, y: 196, w: 320, h: 8 });
    // Lücken zwischen aufeinanderfolgenden Pollern gleich
    for (let i = 1; i < d.posts.length; i++) expect(d.posts[i]!.x - (d.posts[i - 1]!.x + d.postSize)).toBeCloseTo(d.gap, 9);
  });

  it('senkrechte und umgekehrt gerichtete Linien; Fehler bei schrägen oder zu kurzen Linien', () => {
    const v = deriveBarrier({ id: 'v', a: { x: 50, y: 400 }, b: { x: 50, y: 100 } });
    if (typeof v === 'string') throw new Error(v);
    expect(v.horizontal).toBe(false);
    expect(v.line).toEqual({ x: 46, y: 100, w: 8, h: 300 });
    expect(deriveBarrier({ id: 's', a: { x: 0, y: 0 }, b: { x: 100, y: 50 } })).toMatch(/achsenparallel/);
    expect(deriveBarrier({ id: 'k', a: { x: 0, y: 0 }, b: { x: 10, y: 0 } })).toMatch(/zu kurz/);
    expect(deriveBarrier({ id: 'z', a: { x: 0, y: 0 }, b: { x: 100, y: 0 }, gap: 0 })).toMatch(/größer als 0/);
  });

  it('zu schmale Fußgängerlücken sind ein Fehler, Abweichungen vom Ziel nur ein Hinweis', () => {
    const narrow = base({ barriers: [{ id: 'l', a: { x: 100, y: 200 }, b: { x: 420, y: 200 }, gap: 10, postSize: 16 }] });
    // 16-px-Poller, Ziel 10: n = round((320-16)/26) = 12, pitch 25,33 → Lücke ≈ 9,3
    expect(errorsOf(narrow)).toMatch(/Fußgängerlücke .* zu schmal/);
    const wide = analyzeWorldSpec(base({ barriers: [{ id: 'l', a: { x: 100, y: 200 }, b: { x: 420, y: 200 }, gap: 44 }] }));
    expect(wide.errors).toEqual([]);
    expect(wide.notes.join()).toMatch(/außerhalb von 28–36 px/);
  });

  it('autofreie Plätze brauchen eine vorhandene Absperrung', () => {
    const plaza = { id: 'pl', rect: { x: 160, y: 96, w: 160, h: 128 }, carFree: true };
    expect(errorsOf(base({ plazas: [plaza] }))).toMatch(/braucht eine Absperrung/);
    expect(errorsOf(base({ plazas: [{ ...plaza, enclosure: ['fehlt'] }] }))).toMatch(/Absperrung "fehlt" existiert nicht/);
    expect(validateWorldSpec(base({ plazas: [{ ...plaza, carFree: false }] })).errors).toEqual([]);
  });
});

describe('Wendeflächen, Parkplätze, Spawns', () => {
  const area = (w: number, h: number, size?: 'minimal' | 'regular') => base({ turnAreas: [{ id: 'w', rect: { x: 64, y: 64, w, h }, ...(size ? { size } : {}) }] });

  it('Wendefläche: regulär mindestens 128 × 128, minimal 96 × 96', () => {
    expect(errorsOf(area(112, 112))).toMatch(/unterschreitet 128×128/);
    expect(validateWorldSpec(area(128, 128)).errors).toEqual([]);
    expect(errorsOf(area(80, 128, 'minimal'))).toMatch(/unterschreitet 96×96/);
    expect(validateWorldSpec(area(96, 96, 'minimal')).errors).toEqual([]);
    expect(errorsOf(area(96, 96))).toMatch(/128×128/);
  });

  it('Wendefläche muss frei von Hindernissen für Fahrzeuge sein', () => {
    const spec = base({ turnAreas: [{ id: 'w', rect: { x: 64, y: 64, w: 128, h: 128 }, size: 'regular' }], props: [{ id: 'f', kind: 'fence', rect: { x: 100, y: 100, w: 16, h: 16 } }] });
    expect(errorsOf(spec)).toMatch(/Wendefläche enthält ein Fahrzeug-Hindernis/);
  });

  it('Fahrzeug über Parkplatz: Pose wird abgeleitet; unbekannte Referenz wird gemeldet', () => {
    const ok = compileWorldSpec(base({ parking: [{ id: 'pk', x: 100, y: 100, heading: 1.5 }], vehicles: [{ id: 'v', type: 'car', parkingId: 'pk' }] }));
    expect(ok.data.vehicles).toEqual([{ id: 'v', type: 'car', x: 100, y: 100, heading: 1.5 }]);
    expect(errorsOf(base({ vehicles: [{ id: 'v', type: 'car', parkingId: 'weg' }] }))).toMatch(/Parkplatz "weg" existiert nicht/);
    expect(errorsOf(base({ vehicles: [{ id: 'v', type: 'car', x: 1, y: 1 } as never] }))).toMatch(/heading/);
  });

  it('Spawn in Kollisionsobjekt oder an der Weltgrenze wird abgelehnt', () => {
    const wallProp = { id: 'f', kind: 'fence' as const, rect: { x: 300, y: 220, w: 40, h: 40 } };
    expect(errorsOf(base({ props: [wallProp] }))).toMatch(/Spielerstart/);
    expect(errorsOf(base({ vehicles: [{ id: 'v', type: 'car', x: 10, y: 100, heading: 0 }] }))).toMatch(/Fahrzeug v startet/);
  });
});

describe('Validator-Härtung (ZH-R06)', () => {
  const dec = (extra: Record<string, unknown> = {}) => ({ id: 'd', kind: 'bank', rect: { x: 64, y: 64, w: 32, h: 16 }, ...extra });

  it('unbekannte Felder auf oberster Ebene werden abgelehnt (Tippfehler „decoration“)', () => {
    expect(errorsOf({ ...base(), decoration: [] })).toMatch(/unbekanntes Feld "decoration"/);
    expect(validateWorldSpec(base()).errors).toEqual([]);
  });

  it('Weltgröße, ganzzahliges Raster und Randdicke sind begrenzt', () => {
    expect(errorsOf(base({ width: 20_016 }))).toMatch(/höchstens 20000/);
    expect(errorsOf(base({ height: 1_000_000 }))).toMatch(/höchstens 20000/);
    expect(errorsOf(base({ grid: 16.5 }))).toMatch(/ganze Zahl/);
    expect(errorsOf(base({ borderThickness: 240 }))).toMatch(/Kartenrand würde die ganze Karte füllen/);
  });

  it('Dekoration: Collider muss im Rechteck liegen und einen Kollisionskanal haben', () => {
    expect(validateWorldSpec(base({ decorations: [dec({ channel: 'beide', collider: { x: 70, y: 66, w: 16, h: 8 } }) as never] })).errors).toEqual([]);
    expect(errorsOf(base({ decorations: [dec({ channel: 'beide', collider: { x: 60, y: 66, w: 16, h: 8 } }) as never] }))).toMatch(/collider.*vollständig in "rect"/);
    expect(errorsOf(base({ decorations: [dec({ collider: { x: 70, y: 66, w: 16, h: 8 } }) as never] }))).toMatch(/wirkungslos/);
    expect(errorsOf(base({ decorations: [dec({ channel: 'beide', collider: { x: 70, y: 66, w: 0, h: 8 } }) as never] }))).toMatch(/collider/);
  });

  it('Ausstattung darf nicht auf fester Fläche, Hindernis oder Poller-Linie stehen', () => {
    expect(errorsOf(base({ terrain: [{ id: 'w', kind: 'wasser', rect: { x: 48, y: 48, w: 64, h: 64 }, solid: true }], decorations: [dec() as never] }))).toMatch(/Ausstattung d liegt auf der festen Fläche w/);
    expect(errorsOf(base({ props: [{ id: 'z', kind: 'fence', rect: { x: 80, y: 64, w: 16, h: 16 } }], decorations: [dec() as never] }))).toMatch(/Ausstattung d überlappt das Objekt z/);
    const barrier = { id: 'b', a: { x: 48, y: 72 }, b: { x: 160, y: 72 } };
    expect(errorsOf(base({ barriers: [barrier], decorations: [dec() as never] }))).toMatch(/Ausstattung d überlappt die Poller-Linie b/);
  });

  it('Freihaltebereich: Ausstattung im 48-px-Umkreis des Spielerstarts wird abgelehnt', () => {
    const near = dec({ rect: { x: 340, y: 240, w: 16, h: 16 } });
    expect(errorsOf(base({ decorations: [near as never] }))).toMatch(/Freihaltebereich \(48 px\) um den Spielerstart/);
    const far = dec({ rect: { x: 400, y: 240, w: 16, h: 16 } });
    expect(validateWorldSpec(base({ decorations: [far as never] })).errors).toEqual([]);
  });

  it('Straße oder Platz auf fester Fläche wird abgelehnt', () => {
    const water = { id: 'w', kind: 'wasser' as const, rect: { x: 100, y: 100, w: 96, h: 96 }, solid: true };
    expect(errorsOf(base({ terrain: [water], roads: [{ id: 'r', roadClass: 'quartier', axis: 'h', at: 140, from: 32, to: 400 } as never] }))).toMatch(/Straße r überlappt die feste Fläche w/);
    expect(errorsOf(base({ terrain: [water], plazas: [{ id: 'p', rect: { x: 120, y: 120, w: 32, h: 32 }, surface: 'pflaster', carFree: false } as never] }))).toMatch(/Platz p überlappt die feste Fläche w/);
  });

  it('Parkplatzpose muss im Fahrzeugkanal frei sein (auch ohne Fahrzeug)', () => {
    const fence = { id: 'f', kind: 'fence' as const, rect: { x: 90, y: 90, w: 32, h: 32 } };
    expect(errorsOf(base({ props: [fence], parking: [{ id: 'pk', x: 106, y: 106, heading: 0 }] }))).toMatch(/Parkplatz pk liegt außerhalb der Karte oder in einem Kollisionsobjekt/);
    expect(validateWorldSpec(base({ props: [fence], parking: [{ id: 'pk', x: 300, y: 106, heading: 0 }] })).errors).toEqual([]);
  });

  it('Wasserflächen: Kanal „beide“ ist Pflicht; Bad braucht ein vollständig enthaltenes Becken', () => {
    const pool = { id: 'becken', kind: 'water' as const, rect: { x: 80, y: 80, w: 96, h: 64 } };
    expect(errorsOf(base({ props: [{ ...pool, channel: 'fussgaenger' }] }))).toMatch(/Wasserfläche becken muss den Kanal "beide"/);
    const bad = { id: 'bad', rect: { x: 64, y: 64, w: 160, h: 112 }, surface: 'bad', carFree: false };
    expect(errorsOf(base({ plazas: [bad as never] }))).toMatch(/Platz bad \(Bad\): kein Becken/);
    expect(validateWorldSpec(base({ plazas: [bad as never], props: [{ ...pool, channel: 'beide' }] })).errors).toEqual([]);
    // Becken außerhalb des Platzes zählt nicht.
    expect(errorsOf(base({ plazas: [bad as never], props: [{ ...pool, rect: { x: 300, y: 300, w: 96, h: 64 }, channel: 'beide' }] }))).toMatch(/kein Becken/);
  });

  it('Orte: doppelte Referenz und Standort in einem Kollisionsobjekt werden abgelehnt', () => {
    const a = { id: 'o1', kind: 'entdeckung', name: 'A', x: 100, y: 100, ref: 'x' };
    const b = { id: 'o2', kind: 'entdeckung', name: 'B', x: 200, y: 100, ref: 'x' };
    expect(errorsOf(base({ places: [a, b] as never }))).toMatch(/Ort o2: Referenz "x" ist doppelt vergeben/);
    const fence = { id: 'f', kind: 'fence' as const, rect: { x: 90, y: 90, w: 30, h: 30 } };
    expect(errorsOf(base({ props: [fence], places: [a] as never }))).toMatch(/Ort o1 steht in einem Kollisionsobjekt/);
  });

  it('analyzeWorldSpec wirft nie, auch bei Müll in den Eingaben', () => {
    for (const raw of [null, undefined, 5, 'x', [], {}, { schemaVersion: 2 }, { ...base(), roads: [null] }, { ...base(), buildings: 'x' }, { ...base(), places: [{ id: 1 }] }, { ...base(), terrain: [{ rect: null }] }]) {
      expect(() => analyzeWorldSpec(raw as never)).not.toThrow();
      const r = analyzeWorldSpec(raw as never);
      expect(r.errors.length, JSON.stringify(raw)).toBeGreaterThan(0);
    }
  });
});
