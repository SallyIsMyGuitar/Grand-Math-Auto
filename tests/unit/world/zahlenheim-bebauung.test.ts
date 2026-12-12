import { describe, expect, it } from 'vitest';
import { buildPedestrianGrid, pedestrianCanStandAt, pedestrianReach } from '../../../src/world/analysis/pedestrian';
import { buildZahlenheimSpec } from '../../../src/world/maps/zahlenheim';
import { PLAYER } from '../../../src/config';
import { CAR, vehicleOverlapsAny } from '../../../src/entities/vehicle';
import { circleOverlapsAny } from '../../../src/world/collision';
import { DECORATION_PHYSICS, decorationCounts } from '../../../src/world/maps/zahlenheim/ausstattung';
import { PLAYER_START_CLEARANCE } from '../../../src/world/spec/types';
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

  it('Gebäude liegen vollständig in ihrem Grundstück und füllen es (einzige Ausnahme: Tankstelle mit Vorfeld)', () => {
    const lotById = new Map(lots.map((l) => [l.id, l]));
    const partial: string[] = [];
    for (const b of buildings) {
      const lot = lotById.get(b.lotId ?? '');
      expect(lot, b.id).toBeDefined();
      if (!lot) continue;
      const within = b.rect.x >= lot.rect.x && b.rect.y >= lot.rect.y && b.rect.x + b.rect.w <= lot.rect.x + lot.rect.w && b.rect.y + b.rect.h <= lot.rect.y + lot.rect.h;
      expect(within, `${b.id}: Grundriss liegt nicht im Grundstück`).toBe(true);
      if (JSON.stringify(b.rect) !== JSON.stringify(lot.rect)) partial.push(b.id);
    }
    // Die Tankstelle besteht aus Shop (Gebäude) und freiem Vorfeld mit Dach und Zapfsäulen (ZH-R11).
    expect(partial.map((id) => buildings.find((b) => b.id === id)?.style?.module)).toEqual(['tankstelle']);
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
    expect(places).toHaveLength(21);
    const ids = places.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of places) {
      expect(p.name.length).toBeGreaterThan(0);
      expect(p.x).toBeGreaterThan(0);
      expect(p.y).toBeGreaterThan(0);
    }
  });
});

describe('Zahlenheim: Laboreingang der Spezialmission „Das Geheimlabor“ (ZH-R05)', () => {
  const entrance = places.find((p) => p.id === 'ort-mission-laboreingang');
  const lab = places.find((p) => p.id === 'ort-besonderer-labor');
  const teacher = places.find((p) => p.ref === 'herr-unbekannt');
  const library = lots.find((l) => l.id === 'lot-nw-bibliothek');

  it('der Laboreingang ist ein eigener Ort der Art „missionsort“ mit eigener Referenz, getrennt vom besonderen Ort', () => {
    expect(entrance?.kind).toBe('missionsort');
    expect(entrance?.name).toBe('Laboreingang');
    expect(entrance?.ref).toBe('laboreingang-geheimlabor');
    expect(lab?.kind).toBe('besonderer_ort');
    expect(byKind('besonderer_ort')).toHaveLength(5); // der Eingang zählt nicht für das Meisterabzeichen (N46/K-Q)
    expect(new Set(places.map((p) => p.ref).filter(Boolean)).size).toBe(places.filter((p) => p.ref).length);
  });

  it('liegt im Freien hinter der Stadtbibliothek (Bibliotheksgarten, nördlich des Gebäudes), nahe Herr Unbekannt, weit vom Waldlabor', () => {
    expect(entrance && library && teacher && lab).toBeTruthy();
    if (!entrance || !library || !teacher || !lab) return;
    const garden = (spec.plazas ?? []).find((p) => p.id.includes('bibliotheksgarten') || p.name === 'Bibliotheksgarten');
    expect(garden, 'Bibliotheksgarten').toBeDefined();
    if (garden) expect(inRect(garden.rect, entrance.x, entrance.y), 'im Garten').toBe(true);
    expect(entrance.y, 'hinter (nördlich) der Bibliothek').toBeLessThan(library.rect.y);
    expect(buildings.some((b) => inRect(b.rect, entrance.x, entrance.y)), 'nicht in einem Gebäude').toBe(false);
    const d = (a: { x: number; y: number }, b: { x: number; y: number }): number => Math.hypot(a.x - b.x, a.y - b.y);
    expect(d(entrance, teacher), 'eigener Standort, aber in Sichtweite von Herr Unbekannt').toBeGreaterThan(100);
    expect(d(entrance, teacher)).toBeLessThan(400);
    expect(d(entrance, lab), 'räumlich getrennt vom Forschungslabor in der Waldlichtung').toBeGreaterThan(2000);
  });

  it('ist zu Fuß erreichbar und trägt eine eigene Markierung (Tür) im Darstellungsmodell', () => {
    const reach = pedestrianReach(map, spec.playerStart, buildPedestrianGrid(map, 8));
    expect(pedestrianCanStandAt(reach, { x: entrance!.x, y: entrance!.y })).toBe(true);
    const markers = (map.renderModel?.items ?? []).filter((i) => i.layer === 'marker' && i.kind === 'rect' && i.bounds.x < entrance!.x && i.bounds.x + i.bounds.w > entrance!.x && i.bounds.y < entrance!.y && i.bounds.y + i.bounds.h > entrance!.y);
    expect(markers.length).toBeGreaterThanOrEqual(2);
  });
});

describe('Zahlenheim: Erreichbarkeit aller Orte, Ausstattung und Darstellung', () => {
  const grid = buildPedestrianGrid(map, 8);
  const reach = pedestrianReach(map, spec.playerStart, grid);

  it('alle 21 Orte sind zu Fuß vom Marktplatz aus erreichbar', () => {
    const unreachable = places.filter((p) => !pedestrianCanStandAt(reach, { x: p.x, y: p.y })).map((p) => `${p.id} (${p.x},${p.y})`);
    expect(unreachable).toEqual([]);
  });

  it('Ausstattung ist vollständig; massive Ausstattung blockiert über ihren Collider, Dekoration bleibt begehbar (ZH-R02)', () => {
    expect(decorations.length).toBeGreaterThan(200);
    const counts = decorationCounts(decorations);
    for (const kind of ['baum', 'laterne', 'bank', 'marktstand', 'brunnen', 'sporttor', 'container', 'liege', 'fahrradstaender', 'hecke', 'blumenkuebel', 'strauch', 'palette', 'schaukel', 'rutsche', 'wippe', 'sandkasten', 'klettergeruest', 'zapfsaeule', 'tankdach']) {
      expect(counts[kind] ?? 0, `Ausstattung ${kind}`).toBeGreaterThan(0);
    }
    expect(counts.marktstand).toBe(6);
    for (const d of decorations) {
      const physics = DECORATION_PHYSICS[d.kind];
      expect(d.channel ?? 'keiner', `${d.id}: Kanal`).toBe(physics?.channel ?? 'keiner');
      if (d.collider) {
        expect(d.collider.x >= d.rect.x && d.collider.y >= d.rect.y && d.collider.x + d.collider.w <= d.rect.x + d.rect.w && d.collider.y + d.collider.h <= d.rect.y + d.rect.h, `${d.id}: Collider in Fläche`).toBe(true);
      }
    }
    // Massive Ausstattung blockiert Spielfigur und Fahrzeug; durchgehbare Ausstattung (Dach, Tore, Liegen, Sandkasten) nicht.
    const mid = (d: { rect: Rect }): { x: number; y: number } => ({ x: d.rect.x + d.rect.w / 2, y: d.rect.y + d.rect.h / 2 });
    for (const kind of ['marktstand', 'brunnen', 'bank', 'schaukel', 'rutsche', 'klettergeruest', 'zapfsaeule', 'container', 'baum'] as const) {
      const d = decorations.find((x) => x.kind === kind);
      expect(d, kind).toBeDefined();
      if (!d) continue;
      const m = mid(d);
      expect(circleOverlapsAny(m.x, m.y, PLAYER.radius, map.playerColliders), `${kind}: Spielfigur`).toBe(true);
      expect(vehicleOverlapsAny(m.x, m.y, 0, map.vehicleColliders, CAR), `${kind}: Fahrzeug`).toBe(true);
    }
    for (const kind of ['tankdach', 'sandkasten', 'liege', 'sporttor', 'fahrradstaender'] as const) {
      const d = decorations.find((x) => x.kind === kind);
      expect(d, kind).toBeDefined();
      if (!d) continue;
      const m = mid(d);
      expect(circleOverlapsAny(m.x, m.y, PLAYER.radius, map.playerColliders), `${kind}: Spielfigur`).toBe(false);
    }
    expect(analysis.errors).toEqual([]);
  });

  it('Spielerstart bleibt frei: kein Collider im Freihaltebereich, Start auf dem Marktplatz (ZH-R02)', () => {
    const s = spec.playerStart;
    const clear = PLAYER_START_CLEARANCE;
    expect(circleOverlapsAny(s.x, s.y, clear, map.playerColliders), 'Collider im Freihaltebereich').toBe(false);
    expect(circleOverlapsAny(s.x, s.y, clear, map.vehicleColliders), 'Fahrzeugcollider im Freihaltebereich').toBe(false);
    for (const d of decorations) {
      const r = d.collider ?? d.rect;
      const cx = Math.max(r.x, Math.min(s.x, r.x + r.w));
      const cy = Math.max(r.y, Math.min(s.y, r.y + r.h));
      if ((d.channel ?? 'keiner') !== 'keiner') expect(Math.hypot(cx - s.x, cy - s.y), `${d.id} am Spielerstart`).toBeGreaterThanOrEqual(clear);
    }
  });

  it('Spielplatz und Tankstelle sind vollständig ausgestattet (ZH-R11)', () => {
    const plaza = (spec.plazas ?? []).find((p) => p.id.includes('spielplatz'));
    expect(plaza, 'Spielplatz-Platz').toBeDefined();
    if (plaza) {
      const inP = (d: { rect: Rect }): boolean => d.rect.x >= plaza.rect.x && d.rect.y >= plaza.rect.y && d.rect.x + d.rect.w <= plaza.rect.x + plaza.rect.w && d.rect.y + d.rect.h <= plaza.rect.y + plaza.rect.h;
      const kinds = new Set(decorations.filter(inP).map((d) => d.kind));
      for (const k of ['schaukel', 'rutsche', 'wippe', 'sandkasten', 'klettergeruest', 'bank']) expect(kinds, `Spielplatz: ${k}`).toContain(k);
    }
    const lot = lots.find((l) => l.id === 'lot-ne-tankstelle');
    expect(lot).toBeDefined();
    if (lot) {
      const inL = (d: { rect: Rect }): boolean => d.rect.x >= lot.rect.x && d.rect.y >= lot.rect.y && d.rect.x + d.rect.w <= lot.rect.x + lot.rect.w && d.rect.y + d.rect.h <= lot.rect.y + lot.rect.h;
      const kinds = decorations.filter(inL).map((d) => d.kind);
      expect(kinds.filter((k) => k === 'zapfsaeule').length).toBeGreaterThanOrEqual(2);
      expect(kinds).toContain('tankdach');
      // Das Vorfeld ist asphaltiert (Gelände) und befahrbar bis zum Dach.
      const pad = (spec.terrain ?? []).find((t) => t.id === 'gelaende-pad-tankstelle');
      expect(pad?.kind).toBe('asphalt');
    }
  });

  it('Markierungen und Beschriftungen erscheinen im Darstellungsmodell (Schichten detail/marker)', () => {
    const model = map.renderModel;
    expect(model).toBeDefined();
    const markers = model?.items.filter((i) => i.layer === 'marker') ?? [];
    // ZH-22: Lehrkraftorte sind keine gebackenen Markierungen mehr (dynamische Figuren, F3); alle anderen Orte behalten sie (3 Elemente je Ort).
    const nonTeacher = places.filter((p) => p.kind !== 'lehrkraft');
    expect(markers.length).toBe(nonTeacher.length * 3);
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

  it('Spielfeldmarkierungen liegen NACH der Rasenfläche und sind sichtbar; auch das Trainingsfeld ist markiert (ZH-R04)', () => {
    const items = map.renderModel?.items ?? [];
    expect(items.length).toBeGreaterThan(0);
    for (const id of ['fussballplatz', 'bolzplatz']) {
      const plaza = (spec.plazas ?? []).find((p) => p.id.includes(id));
      expect(plaza, id).toBeDefined();
      if (!plaza) continue;
      const fillIdx = items.findIndex((i) => i.layer === 'plaza' && JSON.stringify(i.bounds) === JSON.stringify(plaza.rect));
      expect(fillIdx, `${id}: Rasenfläche`).toBeGreaterThanOrEqual(0);
      const lines = items.map((it, idx) => ({ it, idx })).filter(({ it }) => it.layer === 'plaza' && it.fill === 0xeef3ee && it.bounds.x >= plaza.rect.x && it.bounds.y >= plaza.rect.y && it.bounds.x + it.bounds.w <= plaza.rect.x + plaza.rect.w && it.bounds.y + it.bounds.h <= plaza.rect.y + plaza.rect.h);
      expect(lines.length, `${id}: Markierungselemente`).toBeGreaterThanOrEqual(3);
      for (const { idx } of lines) expect(idx, `${id}: Markierung vor dem Rasen`).toBeGreaterThan(fillIdx);
    }
    // Strafräume nur auf dem großen Spielfeld.
    const big = (spec.plazas ?? []).find((p) => p.id.includes('fussballplatz'));
    const small = (spec.plazas ?? []).find((p) => p.id.includes('bolzplatz'));
    const count = (r: Rect): number => items.filter((i) => i.layer === 'plaza' && i.fill === 0xeef3ee && i.bounds.x >= r.x && i.bounds.x + i.bounds.w <= r.x + r.w && i.bounds.y >= r.y && i.bounds.y + i.bounds.h <= r.y + r.h).length;
    expect(count(big!.rect)).toBeGreaterThan(count(small!.rect));
  });

  it('Freibadbecken ist ein physisches Wasserobjekt: blockiert Fußgänger und Fahrzeug, Rand bleibt begehbar (ZH-R03)', () => {
    const pool = (spec.props ?? []).find((p) => p.id === 'freibad-becken');
    expect(pool?.kind).toBe('water');
    expect(pool?.channel).toBe('beide');
    if (!pool) return;
    const cx = pool.rect.x + pool.rect.w / 2;
    const cy = pool.rect.y + pool.rect.h / 2;
    expect(circleOverlapsAny(cx, cy, PLAYER.radius, map.playerColliders), 'Spielfigur im Becken').toBe(true);
    expect(vehicleOverlapsAny(cx, cy, 0, map.vehicleColliders, CAR), 'Fahrzeug im Becken').toBe(true);
    // Beckenrand (8 px Umrandung der Darstellung) und Beckenumgang sind begehbar.
    const walkY = pool.rect.y + pool.rect.h + PLAYER.radius + 4;
    expect(pedestrianCanStandAt(reach, { x: cx, y: walkY }), 'Beckenumgang').toBe(true);
    const model = map.renderModel?.items ?? [];
    const rim = model.findIndex((i) => i.layer === 'detail' && i.fill === 0xe8e4d8);
    expect(rim, 'Beckenrand').toBeGreaterThanOrEqual(0);
    const water = model.filter((i) => i.layer === 'prop' && i.pattern?.kind === 'wasser' && JSON.stringify(i.bounds) === JSON.stringify(pool.rect));
    expect(water.length, 'Wasserfläche').toBe(1);
    // Alle Dekorationen im Bad (Liegen, Sprungturm) bleiben erreichbar.
    for (const d of decorations.filter((x) => x.kind === 'liege')) {
      const m = { x: d.rect.x + d.rect.w / 2, y: d.rect.y + d.rect.h / 2 };
      expect(pedestrianCanStandAt(reach, m), d.id).toBe(true);
    }
  });
});
