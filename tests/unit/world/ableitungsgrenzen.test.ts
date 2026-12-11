// Abnahmenachweis ZH-R06 (Nachreview): Geometrie wird VOR ressourcenintensiven Ableitungen validiert. Ungültige Daten führen schnell
// zu einem kontrollierten Kartenfehler (Objekt-ID/Feldpfad); Poller, abgeleitete Geometrien und räumliche Indizes entstehen nicht.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const calls = vi.hoisted(() => ({ derive: 0, plan: 0, index: 0, render: 0 }));

vi.mock('../../../src/world/spec/derive', async (orig) => {
  const m = await orig<typeof import('../../../src/world/spec/derive')>();
  return {
    ...m,
    deriveGeometry: (...a: Parameters<typeof m.deriveGeometry>) => (calls.derive++, m.deriveGeometry(...a)),
    planBarrier: (...a: Parameters<typeof m.planBarrier>) => (calls.plan++, m.planBarrier(...a)),
  };
});
vi.mock('../../../src/world/spatialIndex', async (orig) => {
  const m = await orig<typeof import('../../../src/world/spatialIndex')>();
  return { ...m, createColliderSet: (...a: Parameters<typeof m.createColliderSet>) => (calls.index++, m.createColliderSet(...a)) };
});
vi.mock('../../../src/world/spec/render', async (orig) => {
  const m = await orig<typeof import('../../../src/world/spec/render')>();
  return { ...m, deriveRenderModel: (...a: Parameters<typeof m.deriveRenderModel>) => (calls.render++, m.deriveRenderModel(...a)) };
});

import { buildZahlenheimSpec } from '../../../src/world/maps/zahlenheim';
import { MAX_DERIVED_POSTS, MAX_INDEX_CELL_ENTRIES, validateDerivationBudget } from '../../../src/world/spec/budget';
import { analyzeWorldSpec, compileWorldSpec } from '../../../src/world/spec/compile';
import type { WorldSpecV2 } from '../../../src/world/spec/types';

const base = (extra: Record<string, unknown> = {}, size: { width: number; height: number } = { width: 640, height: 480 }): WorldSpecV2 =>
  ({ schemaVersion: 2, id: 't', displayName: 'Test', placeholder: true, ...size, grid: 16, borderThickness: 16, playerStart: { x: 320, y: 240 }, ...extra }) as WorldSpecV2;

beforeEach(() => {
  calls.derive = calls.plan = calls.index = calls.render = 0;
});

/** Kontrollierter Fehler: schnell, ohne Ausnahme, mit Objekt-ID, und ohne dass Ableitung, Poller, Index oder Darstellung entstanden. */
function expectRejectedBeforeDerivation(spec: unknown, pattern: RegExp): string {
  const t0 = performance.now();
  const r = analyzeWorldSpec(spec as never);
  const ms = performance.now() - t0;
  expect(ms, 'schnelle Ablehnung').toBeLessThan(250);
  expect(r.errors.length).toBeGreaterThan(0);
  const text = r.errors.join('\n');
  expect(text).toMatch(pattern);
  expect(text, 'keine Meldung aus abgebrochener Prüfung').not.toMatch(/Prüfung abgebrochen/);
  expect(calls.derive, 'deriveGeometry nicht aufgerufen').toBe(0);
  // Poller entstehen ausschließlich in `deriveGeometry` (über `deriveBarrier`); ohne dessen Aufruf gibt es keine.
  expect(calls.index, 'kein Indexaufbau').toBe(0);
  expect(calls.render, 'kein Darstellungsmodell').toBe(0);
  expect(() => compileWorldSpec(spec as never)).toThrow(/Ungültige Karte/);
  expect(calls.derive + calls.index + calls.render).toBe(0);
  return text;
}

describe('Ableitungsgrenzen (ZH-R06): reproduzierte Fälle des Nachreviews', () => {
  it('Fall A: 48-px-Pollerlinie mit postSize = gap = 1e-300 → Fehler mit Objekt-ID und Feldpfad, keine ~10^301 Poller', () => {
    const spec = base({ barriers: [{ id: 'tor-a', a: { x: 100, y: 200 }, b: { x: 148, y: 200 }, postSize: 1e-300, gap: 1e-300 }] });
    const text = expectRejectedBeforeDerivation(spec, /tor-a/);
    expect(text).toMatch(/barriers\[0\]\.postSize/);
  });

  it('Fall A (Varianten): winzige oder riesige Maße, Lücken und Endpunkte', () => {
    const line = { id: 'l', a: { x: 100, y: 200 }, b: { x: 300, y: 200 } };
    expectRejectedBeforeDerivation(base({ barriers: [{ ...line, postSize: 1e-300 }] }), /l: barriers\[0\]\.postSize/);
    expectRejectedBeforeDerivation(base({ barriers: [{ ...line, postSize: 0.5 }] }), /barriers\[0\]\.postSize/);
    expectRejectedBeforeDerivation(base({ barriers: [{ ...line, postSize: 1e300 }] }), /barriers\[0\]\.postSize/);
    expectRejectedBeforeDerivation(base({ barriers: [{ ...line, gap: 1e-300 }] }), /barriers\[0\]\.gap/);
    expectRejectedBeforeDerivation(base({ barriers: [{ ...line, gap: 1e300 }] }), /barriers\[0\]\.gap/);
    expectRejectedBeforeDerivation(base({ barriers: [{ ...line, gap: 1 }] }), /Fußgängerlücke .* zu schmal/);
    expectRejectedBeforeDerivation(base({ barriers: [{ ...line, b: { x: 1e300, y: 200 } }] }), /Endpunkt "b"/);
    expectRejectedBeforeDerivation(base({ barriers: [{ ...line, a: { x: -1e6, y: 200 } }] }), /Endpunkt "a"/);
  });

  it('Fall B: Gebäude 1.000.000 × 1.000.000 px → Fehler mit Objekt-ID, kein Indexaufbau', () => {
    const spec = base({ buildings: [{ id: 'riese', rect: { x: 0, y: 0, w: 1_000_000, h: 1_000_000 } }] });
    const text = expectRejectedBeforeDerivation(spec, /riese liegt nicht vollständig innerhalb der Karte/);
    expect(text).toMatch(/buildings\[0\]\.rect/);
  });

  it('Fall B (Varianten): übergroße Rechtecke aller Objektarten', () => {
    const huge = { x: 0, y: 0, w: 900_000, h: 900_000 };
    const cases: [string, Record<string, unknown>][] = [
      ['terrain', { terrain: [{ id: 'g', kind: 'wasser', rect: huge, solid: true }] }],
      ['props', { props: [{ id: 'g', kind: 'fence', rect: huge }] }],
      ['decorations', { decorations: [{ id: 'g', kind: 'bank', rect: huge, channel: 'beide' }] }],
      ['lots', { lots: [{ id: 'g', area: 'altstadt', purpose: 'x', rect: huge }] }],
      ['plazas', { plazas: [{ id: 'g', rect: huge, carFree: false }] }],
      ['turnAreas', { turnAreas: [{ id: 'g', rect: huge }] }],
      ['areas', { areas: [{ id: 'g', kind: 'altstadt', rects: [huge] }] }],
      ['roads', { roads: [{ id: 'g', roadClass: 'haupt', axis: 'h', at: 200, from: 0, to: 900_000 }] }],
    ];
    for (const [name, extra] of cases) expectRejectedBeforeDerivation(base(extra), new RegExp(`g liegt nicht vollständig innerhalb der Karte \\(${name}\\[0\\]`));
  });

  it('Indexaufwand: viele große Rechtecke einer Maximalwelt überschreiten die Zellenobergrenze', () => {
    const full = { x: 0, y: 0, w: 20_000, h: 20_000 };
    const terrain = Array.from({ length: 12 }, (_, i) => ({ id: `t${i}`, kind: 'wasser', rect: full, solid: true }));
    const text = expectRejectedBeforeDerivation(base({ terrain }, { width: 20_000, height: 20_000 }), /Indexeinträge/);
    expect(text).toMatch(new RegExp(String(MAX_INDEX_CELL_ENTRIES)));
  });

  it('Anzahl der Poller: sehr viele Linien überschreiten die Kartenobergrenze', () => {
    const barriers = Array.from({ length: 60 }, (_, i) => ({ id: `b${i}`, a: { x: 1000, y: 1000 + i * 16 }, b: { x: 19_000, y: 1000 + i * 16 } }));
    expectRejectedBeforeDerivation(base({ barriers }, { width: 20_000, height: 20_000 }), new RegExp(`Obergrenze von ${MAX_DERIVED_POSTS} je Karte`));
  });
});

describe('Ableitungsgrenzen (ZH-R06): gültige Karten bleiben gültig', () => {
  it('kleine Abmessungen, angrenzende Gebäude und dichte, aber gültige Poller-Linien werden akzeptiert (Ableitung findet statt)', () => {
    const spec = base({
      buildings: [{ id: 'a', rect: { x: 64, y: 64, w: 16, h: 16 } }, { id: 'b', rect: { x: 80, y: 64, w: 16, h: 16 } }],
      barriers: [
        { id: 'l1', a: { x: 100, y: 200 }, b: { x: 420, y: 200 } },
        { id: 'l2', a: { x: 100, y: 120 }, b: { x: 420, y: 120 }, postSize: 1, gap: 20 },
        { id: 'l3', a: { x: 500, y: 100 }, b: { x: 500, y: 300 }, postSize: 64, gap: 40 },
      ],
    });
    expect(validateDerivationBudget(spec)).toEqual([]);
    const r = analyzeWorldSpec(spec);
    expect(r.errors).toEqual([]);
    expect(calls.derive).toBe(1);
    // Poller aller drei Linien wurden abgeleitet und stehen als Kollisionsrechtecke im Kanal „beide“.
    expect(r.map!.colliders.length).toBeGreaterThan(20);
  });

  it('große Weltmaße (20 000 × 20 000 px) mit einer langen Linie und einer vollflächigen festen Fläche liegen innerhalb der Grenzen', () => {
    const spec = base(
      { terrain: [{ id: 'see', kind: 'wasser', rect: { x: 0, y: 0, w: 20_000, h: 20_000 }, solid: true }], barriers: [{ id: 'lang', a: { x: 500, y: 9_000 }, b: { x: 19_500, y: 9_000 } }] },
      { width: 20_000, height: 20_000 },
    );
    expect(validateDerivationBudget(spec)).toEqual([]);
  });

  it('die bestehende Zahlenheim-Karte wird fehlerfrei geprüft und kompiliert', () => {
    const spec = buildZahlenheimSpec();
    expect(validateDerivationBudget(spec)).toEqual([]);
    expect(analyzeWorldSpec(spec).errors).toEqual([]);
    expect(calls.derive).toBe(1);
    expect(calls.index).toBeGreaterThanOrEqual(2);
    expect(calls.render).toBe(1);
  });
});

// ── Nachreview-Restbefund ZH-R06: vollständiger geplanter Grundriss der Poller-Linien vor der Ableitung ───────────────────
describe('Poller-Grundrisse an den Weltgrenzen (ZH-R06, Restbefund)', () => {
  const W = 640;
  const H = 480;
  const horiz = (id: string, y: number, extra: Record<string, unknown> = {}, x0 = 100, x1 = 260) => ({ id, a: { x: x0, y }, b: { x: x1, y }, ...extra });
  const vert = (id: string, x: number, extra: Record<string, unknown> = {}, y0 = 100, y1 = 260) => ({ id, a: { x, y: y0 }, b: { x, y: y1 }, ...extra });

  it('ursprüngliche Reproduktion: Linie (100, 0)–(260, 0), postSize 8, gap 32 → Poller und Sperrlinie reichen bis y = −4', () => {
    const text = expectRejectedBeforeDerivation(base({ barriers: [horiz('rep', 0, { postSize: 8, gap: 32 })] }), /rep liegt nicht vollständig innerhalb der Karte/);
    expect(text).toMatch(/barriers\[0\] \(Sperrlinie\)/);
    expect(text).toMatch(/barriers\[0\] \(erster Poller\)/);
    expect(text).toMatch(/barriers\[0\] \(letzter Poller \d+\)/);
    expect(text).toMatch(/,-4,/); // geplante Ausdehnung ab y = −4 ist im Fehlertext genannt
  });

  it('umgekehrte Reihenfolge der Endpunkte liefert denselben Fehler', () => {
    expectRejectedBeforeDerivation(base({ barriers: [horiz('rev', 0, {}, 260, 100)] }), /rev liegt nicht vollständig innerhalb der Karte/);
    expectRejectedBeforeDerivation(base({ barriers: [vert('rev', 0, {}, 260, 100)] }), /rev liegt nicht vollständig innerhalb der Karte/);
  });

  it('horizontale und vertikale Linien auf allen vier Weltgrenzen (Poller ragen halb hinaus)', () => {
    const lines = [
      horiz('nord', 0), horiz('sued', H), vert('west', 0), vert('ost', W),
      // Ecken: Linie beginnt bzw. endet exakt an der Weltgrenze
      horiz('nord-ecke', 0, {}, 0, 160), horiz('sued-ecke', H, {}, W - 160, W), vert('west-ecke', 0, {}, 0, 160), vert('ost-ecke', W, {}, H - 160, H),
    ];
    for (const l of lines) expectRejectedBeforeDerivation(base({ barriers: [l] }), new RegExp(`${l.id} liegt nicht vollständig innerhalb der Karte`));
  });

  it('Sperrlinie ragt hinaus, obwohl die Poller selbst innerhalb der Welt liegen (postSize < Mindestdicke 8)', () => {
    // postSize 2 → Poller ±1 px um die Mittellinie, Sperrlinie ±4 px
    const lines = [horiz('l-nord', 2, { postSize: 2 }), horiz('l-sued', H - 2, { postSize: 2 }), vert('l-west', 2, { postSize: 2 }), vert('l-ost', W - 2, { postSize: 2 })];
    for (const l of lines) {
      const text = expectRejectedBeforeDerivation(base({ barriers: [l] }), new RegExp(`${l.id} liegt nicht vollständig innerhalb der Karte`));
      expect(text, 'nur die Sperrlinie ist beanstandet').toMatch(/\(Sperrlinie\)/);
      expect(text).not.toMatch(/\(erster Poller\)|\(letzter Poller/);
    }
  });

  it('überstehende Poller an den Linienenden (Querversatz am Ende der Reihe) und Endpunkte außerhalb', () => {
    // Endpunkt hinter der Weltgrenze: Endpunktprüfung; Linie über die volle Breite mit Mittellinie auf der Grenze: Grundrissprüfung
    expectRejectedBeforeDerivation(base({ barriers: [horiz('ende', 200, {}, 100, W + 1)] }), /ende: barriers\[0\]: Endpunkt "b"/);
    expectRejectedBeforeDerivation(base({ barriers: [vert('ende', 200, {}, -1, 100)] }), /ende: barriers\[0\]: Endpunkt "a"/);
    expectRejectedBeforeDerivation(base({ barriers: [horiz('quer', H, {}, 0, W)] }), /quer liegt nicht vollständig/);
  });

  it('gültige Grundrisse, die exakt an die Weltgrenze angrenzen, werden akzeptiert (Ableitung findet statt)', () => {
    const valid = [
      horiz('v-nord', 4, {}, 0, W), horiz('v-sued', H - 4, {}, 0, W), vert('v-west', 4, {}, 0, H), vert('v-ost', W - 4, {}, 0, H),
      horiz('v-dünn', 4, { postSize: 8 }, 100, 260),
    ];
    for (const l of valid) expect(validateDerivationBudget(base({ barriers: [l] })), l.id).toEqual([]);
    // Bis in die Ableitung: ein gültiger, an die Grenze grenzender Grundriss erreicht die Ableitung genau einmal
    analyzeWorldSpec(base({ barriers: [horiz('v-nord', 4, {}, 0, W)] }));
    expect(calls.derive).toBe(1);
  });

  it('rechnerischer Fall mit rund 20 000 überstehenden Pollern wird abgelehnt, ohne Poller anzulegen', () => {
    const size = { width: 20_000, height: 20_000 };
    // 42 Linien à 476 Poller = 19 992 Poller, jeweils mit Mittellinie auf der Weltgrenze y = 0 → alle ragen 4 px hinaus,
    // bleiben aber unter MAX_DERIVED_POSTS (20 000) und unter dem Indexbudget: nur die Grundrissprüfung kann sie stoppen.
    const barriers = Array.from({ length: 42 }, (_, i) => horiz(`ueber${i}`, 0, {}, 500, 19_500));
    const spec = base({ barriers }, size);
    const planned = barriers.length * 476;
    expect(planned).toBeLessThan(MAX_DERIVED_POSTS);
    const text = expectRejectedBeforeDerivation(spec, /ueber0 liegt nicht vollständig innerhalb der Karte/);
    expect(text).toMatch(/ueber41 liegt nicht vollständig innerhalb der Karte/);
    expect(text, 'nicht die Mengenobergrenze, sondern der Grundriss ist die Ursache').not.toMatch(/Obergrenze/);
  });
});
