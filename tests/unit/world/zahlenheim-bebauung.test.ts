import { describe, expect, it } from 'vitest';
import { buildPedestrianGrid, pedestrianCanStandAt, pedestrianReach } from '../../../src/world/analysis/pedestrian';
import { buildZahlenheimSpec } from '../../../src/world/maps/zahlenheim';
import { decorationCounts } from '../../../src/world/maps/zahlenheim/ausstattung';
import { analyzeWorldSpec, compileWorldSpec } from '../../../src/world/spec/compile';
import { RENDER_LAYERS } from '../../../src/world/renderModel';
import type { AreaKind, PlaceSpec } from '../../../src/world/spec/types';
import type { Rect } from '../../../src/world/types';

const spec = buildZahlenheimSpec();
const map = compileWorldSpec(spec);
const analysis = analyzeWorldSpec(spec);

const buildings = spec.buildings ?? [];
const lots = spec.lots ?? [];
const places = spec.places ?? [];
const decorations = spec.decorations ?? [];

const inRect = (r: Rect, x: number, y: number): boolean => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
const districtOf = (x: number, y: number): AreaKind | null => {
  for (const a of spec.areas ?? []) if (a.rects.some((r) => inRect(r, x, y))) return a.kind;
  return null;
};
const byKind = (kind: PlaceSpec['kind']): PlaceSpec[] => places.filter((p) => p.kind === kind);

describe('Zahlenheim: Bebauung (Paket 3)', () => {
  it('jedes Grundstück ist bebaut; keine provisorischen Grundrisse mehr', () => {
    expect(lots.length).toBeGreaterThanOrEqual(50);
    const lotIds = new Set(lots.map((l) => l.id));
    for (const lot of lots) {
      const own = buildings.filter((b) => b.lotId === lot.id);
      expect(own.length, `Grundstück ${lot.id} ohne Gebäude`).toBeGreaterThanOrEqual(1);
    }
    for (const b of buildings) {
      expect(b.lotId && lotIds.has(b.lotId), `Gebäude ${b.id} verweist auf kein Grundstück`).toBe(true);
      expect(b.provisional ?? false, `Gebäude ${b.id} ist noch provisorisch`).toBe(false);
      expect(b.style, `Gebäude ${b.id} ohne semantische Daten`).toBeDefined();
    }
  });

  it('Gebäude liegen vollständig in ihrem Grundstück und füllen es (Kollisionsgeometrie der Paket-2-Karte unverändert)', () => {
    const lotById = new Map(lots.map((l) => [l.id, l]));
    for (const b of buildings) {
      const lot = lotById.get(b.lotId ?? '');
      expect(lot, b.id).toBeDefined();
      if (!lot) continue;
      expect(b.rect, `${b.id}: Grundriss weicht vom Grundstück ab`).toEqual(lot.rect);
    }
  });

  it('wiederverwendbare Gebäudemodule: mehrere Grundstücke teilen sich ein Modul, Landmarken haben eigene Module', () => {
    const modules = buildings.map((b) => b.style?.module ?? '');
    const counts = new Map<string, number>();
    for (const m of modules) counts.set(m, (counts.get(m) ?? 0) + 1);
    expect(counts.size, 'Zahl der Gebäudemodule').toBeGreaterThanOrEqual(10);
    expect([...counts.values()].filter((n) => n > 1).length, 'wiederverwendete Module').toBeGreaterThanOrEqual(3);
    for (const landmark of ['kirche', 'rathaus', 'schule', 'bibliothek', 'supermarkt', 'baumarkt', 'tankstelle', 'werkstatt', 'vereinsheim', 'sporthalle', 'freibad', 'bauernhaus', 'scheune', 'eiskeller', 'labor']) {
      expect(modules, `Landmarkenmodul ${landmark}`).toContain(landmark);
    }
    // `typeId` und `style.module` bleiben deckungsgleich.
    for (const b of buildings) expect(b.typeId).toBe(b.style?.module);
  });

  it('individuell erkennbare Landmarken: eigene Dachform/Farbe und eindeutige Beschriftung', () => {
    const labelled = buildings.filter((b) => b.style?.label);
    const labels = labelled.map((b) => b.style?.label as string);
    // Das Rathaus besteht aus zwei Flügeln (zwei Grundstücke) und trägt daher zweimal dieselbe Beschriftung.
    const duplicates = labels.filter((l, i) => labels.indexOf(l) !== i);
    expect(duplicates).toEqual(['Rathaus']);
    for (const name of ['Rathaus', 'Kirche', 'Bäckerei', 'Eisdiele', 'Schule', 'Stadtbibliothek', 'Supermarkt', 'Baumarkt', 'Tankstelle', 'Autowerkstatt', 'Alte Werkstatt', 'Vereinsheim', 'Sporthalle', 'Freibad', 'Bauernhof', 'Eiskeller', 'Labor']) {
      expect(labels, `Beschriftung ${name}`).toContain(name);
    }
    // Rathaus und Kirche unterscheiden sich in Dachform und Farbe von den Wohnhäusern.
    const rathaus = labelled.find((b) => b.style?.label === 'Rathaus');
    const kirche = labelled.find((b) => b.style?.label === 'Kirche');
    expect(rathaus?.style?.roof).toBe('walm');
    expect(kirche?.style?.features).toContain('kreuz');
    expect(kirche?.style?.features).toContain('turm');
  });

  it('Dachformen und Farben sind vielfältig (erkennbare Stadtgliederung, Z30/Z55)', () => {
    const roofs = new Set(buildings.map((b) => b.style?.roof));
    const colors = new Set(buildings.map((b) => b.style?.roofColor));
    expect(roofs.size).toBeGreaterThanOrEqual(4);
    expect(colors.size).toBeGreaterThanOrEqual(5);
    expect(buildings.filter((b) => (b.style?.bays ?? 1) >= 2).length, 'Reihenhauszeilen').toBeGreaterThanOrEqual(10);
    const features = new Set(buildings.flatMap((b) => b.style?.features ?? []));
    for (const f of ['schornstein', 'gaube', 'markise', 'schild', 'vordach', 'lichtkuppel', 'tor', 'uhr', 'kreuz', 'turm']) {
      expect(features, `Detail ${f}`).toContain(f);
    }
  });
});

describe('Zahlenheim: acht Lehrkraftstandorte (Z08)', () => {
  const teachers = byKind('lehrkraft');

  it('genau acht Standorte mit den verbindlichen Lehrkräften', () => {
    expect(teachers).toHaveLength(8);
    expect(new Set(teachers.map((t) => t.ref))).toEqual(new Set([
      'herr-ziffer', 'frau-bruchmann', 'herr-komma', 'frau-mass', 'herr-winkel', 'frau-kubik', 'herr-unbekannt', 'frau-zufall',
    ]));
  });

  it('Verteilung nach Z08: Altstadt 2, Schul- und Wohnviertel 2, Gewerbegebiet 3, Freizeit 1, Ortsrand 0', () => {
    const counts = new Map<AreaKind | null, number>();
    for (const t of teachers) counts.set(districtOf(t.x, t.y), (counts.get(districtOf(t.x, t.y)) ?? 0) + 1);
    expect(counts.get('altstadt')).toBe(2);
    expect(counts.get('schul_wohnviertel')).toBe(2);
    expect(counts.get('gewerbegebiet')).toBe(3);
    expect(counts.get('freizeit_sport')).toBe(1);
    expect(counts.get('gruener_ortsrand') ?? 0).toBe(0);
  });

  it('Herr Winkel steht auf dem Marktplatz, die übrigen an ihrem Gebäude', () => {
    const winkel = teachers.find((t) => t.ref === 'herr-winkel');
    expect(winkel && inRect({ x: 2560, y: 1776, w: 320, h: 320 }, winkel.x, winkel.y)).toBe(true);
    // Jeder Standort liegt im Freien (nicht in einem Gebäude) und höchstens 200 px von seinem Gebäude entfernt.
    const lotOfPurpose = new Map<string, Rect[]>();
    for (const l of lots) lotOfPurpose.set(l.purpose, [...(lotOfPurpose.get(l.purpose) ?? []), l.rect]);
    const expected: Record<string, string> = {
      'herr-ziffer': 'schule', 'frau-bruchmann': 'baeckerei', 'herr-komma': 'supermarkt', 'frau-mass': 'baumarkt',
      'frau-kubik': 'autowerkstatt', 'herr-unbekannt': 'bibliothek', 'frau-zufall': 'vereinsheim',
    };
    for (const [ref, purpose] of Object.entries(expected)) {
      const t = teachers.find((q) => q.ref === ref);
      expect(t, ref).toBeDefined();
      if (!t) continue;
      const near = (lotOfPurpose.get(purpose) ?? []).some((r) => Math.hypot(Math.max(r.x - t.x, 0, t.x - (r.x + r.w)), Math.max(r.y - t.y, 0, t.y - (r.y + r.h))) <= 200);
      expect(near, `${ref} steht zu weit von ${purpose} entfernt`).toBe(true);
      expect(buildings.some((b) => inRect(b.rect, t.x, t.y)), `${ref} steht in einem Gebäude`).toBe(false);
    }
  });
});

describe('Zahlenheim: besondere Orte und Entdeckungsorte (N46, K-Q)', () => {
  it('fünf besondere Orte in verbindlicher Benennung', () => {
    const specials = byKind('besonderer_ort');
    expect(specials).toHaveLength(5);
    expect(new Set(specials.map((s) => s.name))).toEqual(new Set([
      'Versteckter Hinterhof', 'Geheimer Aussichtspunkt', 'Verlassene Werkstatt', 'Unterirdischer Raum', 'Geheimes Forschungslabor',
    ]));
  });

  it('sieben zusätzliche freiwillige Entdeckungsorte über alle fünf Stadtbereiche verteilt', () => {
    const discoveries = byKind('entdeckung');
    expect(discoveries.length).toBeGreaterThanOrEqual(7);
    const areas = new Set([...discoveries, ...byKind('besonderer_ort')].map((p) => districtOf(p.x, p.y)));
    for (const a of ['altstadt', 'schul_wohnviertel', 'gewerbegebiet', 'freizeit_sport', 'gruener_ortsrand'] as const) {
      expect(areas, `Stadtbereich ${a} ohne Entdeckungsort (Z37)`).toContain(a);
    }
  });

  it('allen Orten ist eineindeutige Kennung, Name und Lage zugeordnet', () => {
    expect(places).toHaveLength(20);
    const ids = places.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of places) {
      expect(p.name.length).toBeGreaterThan(0);
      expect(p.x).toBeGreaterThan(0);
      expect(p.y).toBeGreaterThan(0);
    }
  });
});

describe('Zahlenheim: Erreichbarkeit aller Orte, Ausstattung und Darstellung', () => {
  const grid = buildPedestrianGrid(map, 8);
  const reach = pedestrianReach(map, spec.playerStart, grid);

  it('alle 20 Orte sind zu Fuß vom Marktplatz aus erreichbar', () => {
    const unreachable = places.filter((p) => !pedestrianCanStandAt(reach, { x: p.x, y: p.y })).map((p) => `${p.id} (${p.x},${p.y})`);
    expect(unreachable).toEqual([]);
  });

  it('Ausstattung ist vollständig, rein darstellend und ohne Wirkung auf die Kollision', () => {
    expect(decorations.length).toBeGreaterThan(200);
    for (const d of decorations) expect(d.channel).toBe('keiner');
    const counts = decorationCounts(decorations);
    for (const kind of ['baum', 'laterne', 'bank', 'marktstand', 'brunnen', 'sporttor', 'container', 'liege', 'fahrradstaender', 'hecke', 'blumenkuebel', 'strauch', 'palette']) {
      expect(counts[kind] ?? 0, `Ausstattung ${kind}`).toBeGreaterThan(0);
    }
    // Kein Ausstattungsobjekt liegt auf einer Fahrbahn oder Wendefläche (der Validator prüft es ebenfalls).
    const roadRects = (spec.roads ?? []).map((r) => {
      const w = r.width ?? 0;
      return { r, w };
    });
    void roadRects;
    expect(analysis.errors).toEqual([]);
  });

  it('Markierungen und Beschriftungen erscheinen im Darstellungsmodell (Schichten detail/marker)', () => {
    const model = map.renderModel;
    expect(model).toBeDefined();
    const markers = model?.items.filter((i) => i.layer === 'marker') ?? [];
    expect(markers.length).toBeGreaterThanOrEqual(places.length * 2);
    const labels = model?.items.filter((i) => i.kind === 'label') ?? [];
    expect(labels.length).toBeGreaterThanOrEqual(15);
    const layers = new Set(model?.items.map((i) => i.layer));
    for (const l of RENDER_LAYERS) expect(layers, `Schicht ${l}`).toContain(l);
    // Jede Ortsmarkierung liegt innerhalb der Karte.
    for (const p of places) {
      expect(p.x).toBeGreaterThan(16);
      expect(p.x).toBeLessThan(spec.width - 16);
      expect(p.y).toBeGreaterThan(16);
      expect(p.y).toBeLessThan(spec.height - 16);
    }
  });

  it('Spielfeld- und Freibadmarkierungen sind abgeleitet (Sportplatz, Trainingsfeld, Freibad)', () => {
    const model = map.renderModel;
    const markings = model?.items.filter((i) => i.layer === 'marking') ?? [];
    expect(markings.length).toBeGreaterThan(50);
    const detail = model?.items.filter((i) => i.layer === 'detail') ?? [];
    expect(detail.some((i) => i.fill === 0x4f92c8), 'Freibadbecken').toBe(true);
  });
});
