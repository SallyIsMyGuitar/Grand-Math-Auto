import { describe, expect, it } from 'vitest';
import { GESPRAECHE, Gespraeche } from '../../src/characters/gespraeche';
import { PLAYER } from '../../src/config';
import { GameCore, NO_INPUT } from '../../src/game/core';
import { STATISTEN } from '../../src/leben/kulissen';
import { circleOverlapsAny } from '../../src/world/collision';
import { MAP_REGISTRY } from '../../src/world/maps';
import { WELT_IDS, type WeltId } from '../../src/world/welten';

/** Welten, deren Texte vollständig geschrieben sind. */
const FERTIG: readonly WeltId[] = [];

const DT = 1 / 60;
const kern = (welt: string): GameCore => new GameCore(MAP_REGISTRY.find((e) => e.key === welt)!.load(), { traffic: true, trafficSeed: 'ez', mia: true });
const herde = (id: string): string => id.slice(0, id.lastIndexOf('-'));
const alleSaetze = (welt: string): string[] => {
  const g = GESPRAECHE[welt]!;
  return [
    ...[...g.fussgaenger, ...g.feste, ...Object.values(g.gruppen).flat()].flatMap((r) => r.saetze),
    ...g.fussball, ...Object.values(g.viertel).flat(), ...Object.values(g.weitere).flat(), ...Object.values(g.lehrkraefte), ...Object.values(g.orte),
  ];
};
const ansprechen = (core: GameCore): string => {
  core.step(DT, { ...NO_INPUT, action1Pressed: true });
  return core.takeInteraction()?.provider.greeting ?? '';
};

describe.each(WELT_IDS)('EZ-1 Gespräche %s', (welt) => {
  const core = kern(welt);
  const g = GESPRAECHE[welt]!;
  const spec = core.map.spec!;

  it('alle Kennungen gibt es auf der Karte', () => {
    const lehrkraefte = core.providers.filter((p) => p.kind === 'teacher').map((p) => p.id);
    const orte = spec.places!.filter((p) => p.kind === 'besonderer_ort' || p.kind === 'entdeckung').map((p) => p.id);
    const gruppen = new Set([...core.leben!.personen.tiere, ...core.leben!.tiere.tiere].map((t) => herde(t.id)));
    const mitBegruessung = [...core.providers, ...core.interiorProviders, ...core.marketVendors.map((v) => v.provider), ...core.belohnungsPosten].map((p) => p.id);
    mitBegruessung.push(...core.begebenheiten!.katalog.map((b) => `beg:${b.id}`));
    expect(Object.keys(g.lehrkraefte).filter((id) => !lehrkraefte.includes(id))).toEqual([]);
    expect(Object.keys(g.orte).filter((id) => !orte.includes(id))).toEqual([]);
    expect(Object.keys(g.viertel).filter((id) => !spec.areas!.some((a) => a.id === id))).toEqual([]);
    expect(Object.keys(g.gruppen).filter((id) => !gruppen.has(id))).toEqual([]);
    expect(Object.keys(g.weitere).filter((id) => !mitBegruessung.includes(id))).toEqual([]);
    expect(g.feste.length).toBeLessThanOrEqual((STATISTEN[welt] ?? []).length);
    if (!FERTIG.includes(welt)) return;
    expect(Object.keys(g.lehrkraefte).sort()).toEqual([...lehrkraefte].sort());
    expect(Object.keys(g.orte).sort()).toEqual([...orte].sort());
    expect(Object.keys(g.viertel).sort()).toEqual(spec.areas!.map((a) => a.id).sort());
    expect(core.leben!.personen.tiere.filter((t) => !g.gruppen[herde(t.id)]).map((t) => t.id)).toEqual([]);
    expect(g.feste.length).toBe((STATISTEN[welt] ?? []).length);
    // Jede Person mit Begrüßung hat danach noch etwas zu sagen; Streckenposten bleiben bei ihrer Anleitung.
    const posten = core.belohnungsPosten.map((p) => p.id);
    expect(mitBegruessung.filter((id) => !g.weitere[id] && !posten.includes(id))).toEqual([]);
    expect(g.fussgaenger.length).toBeGreaterThanOrEqual(core.pedestrians!.people.length);
  });

  it('Sätze sind kurz, sauber und ohne Dubletten', () => {
    const saetze = alleSaetze(welt);
    for (const s of saetze) {
      expect(s.length, s).toBeGreaterThan(8);
      expect(s.length, s).toBeLessThanOrEqual(200);
      expect(s, s).not.toMatch(/[–—*]|!!|:innen|_in|\s\s|^\s|\s$/);
      expect(s, s).toMatch(/[.!?…“)]$/);
    }
    for (const r of [...g.fussgaenger, ...g.feste, ...Object.values(g.gruppen).flat()]) for (const s of r.saetze) expect(s.length, s).toBeLessThanOrEqual(170);
    if (FERTIG.includes(welt)) expect(saetze.filter((s, i) => saetze.indexOf(s) !== i)).toEqual([]);
  });

  it('jeder Hinweis nennt etwas aus der Nähe seines Ziels', () => {
    const ziele = [...core.providers.map((p) => ({ id: p.id, x: p.x, y: p.y })), ...spec.places!];
    for (const [id, text] of [...Object.entries(g.lehrkraefte), ...Object.entries(g.orte)]) {
      const z = ziele.find((q) => q.id === id)!;
      const inDerNaehe = (r: { x: number; y: number; w: number; h: number }): boolean => Math.hypot(Math.max(r.x - z.x, 0, z.x - r.x - r.w), Math.max(r.y - z.y, 0, z.y - r.y - r.h)) < 500;
      const namen = [
        ...spec.buildings!.filter((b) => b.style?.label && inDerNaehe(b.rect)).map((b) => b.style!.label!),
        ...core.interiors.filter((i) => i.doors.some((d) => Math.hypot(d.outside.x - z.x, d.outside.y - z.y) < 500)).map((i) => i.label),
        ...spec.places!.filter((p) => Math.hypot(p.x - z.x, p.y - z.y) < 500 && p.kind !== 'lehrkraft').map((p) => p.name),
        ...spec.places!.filter((p) => p.x === z.x && p.y === z.y).map((p) => p.note ?? ''),
        ...spec.areas!.filter((a) => a.name && a.rects.some((r) => inDerNaehe(r) && z.x >= r.x && z.x < r.x + r.w && z.y >= r.y && z.y < r.y + r.h)).map((a) => a.name!),
      ];
      const woerter = namen.flatMap((n) => n.split(/[^\p{L}]+/u)).filter((w) => w.length >= 5);
      const klein = text.toLowerCase();
      expect(woerter.some((w) => klein.includes(w.toLowerCase().slice(0, Math.max(5, w.length - 2)))), `${id}: „${text}“ nennt nichts aus ${namen.join(', ')}`).toBe(true);
    }
  });

  it('Personengruppen und Personen mit festem Platz sind ansprechbar', () => {
    const c = kern(welt);
    const personen = [
      ...c.leben!.personen.tiere.map((t) => ({ id: `person:${t.id}`, x: t.x, y: t.y, geht: t.art === 'person' })),
      ...(STATISTEN[welt] ?? []).map((s, i) => ({ id: `statist:${i}`, x: s.x, y: s.y, geht: false })),
    ];
    const stumm = personen.filter((p) => {
      for (let r = 14; r <= 46; r += 4) for (let k = 0; k < 16; k++) {
        c.player.x = p.x + Math.cos((k / 8) * Math.PI) * r;
        c.player.y = p.y + Math.sin((k / 8) * Math.PI) * r;
        if (circleOverlapsAny(c.player.x, c.player.y, PLAYER.radius, c.map.playerColliders)) continue;
        // Wer umhergeht, darf gerade neben einer Lehrkraft stehen, die Vorrang hat.
        if (p.geht && c.canInteractWith({ id: p.id, kind: 'passant', displayName: '', greeting: '', x: p.x, y: p.y })) return false;
        const ziel = c.getInteractionTarget();
        if (ziel?.kind === 'provider' && ziel.provider.id === p.id) return false;
      }
      return true;
    });
    expect(stumm).toEqual([]);
  });
});

describe('EZ-1 Gesprächsregel', () => {
  const daten = {
    fussgaenger: [{ name: 'A', saetze: ['a1', 'a2'] }], fussball: ['f'], viertel: { mitte: ['v1', 'v2'] }, gruppen: {}, feste: [], weitere: {},
    lehrkraefte: { nah: 'Lehrkraft nah', fern: 'Lehrkraft fern' }, orte: { ort: 'Ort' },
  };
  const umgebung = {
    viertel: 'mitte', standort: { x: 0, y: 0 }, orte: [{ id: 'ort', x: 5, y: 0 }],
    lehrkraefte: [{ id: 'fern', x: 90, y: 0 }, { id: 'nah', x: 10, y: 0 }],
  };

  it('eigener Satz, Hinweis auf das Nächste, Viertel, nächster eigener Satz', () => {
    const g = new Gespraeche(daten);
    const sag = (id: string, u = umgebung): string => g.naechsterMitTipp(id, daten.fussgaenger[0]!.saetze, u);
    expect([sag('p-2'), sag('p-2'), sag('p-2'), sag('p-2')]).toEqual(['a1', 'Lehrkraft nah', 'v1', 'a2']);
    expect([sag('p-3'), sag('p-3')]).toEqual(['a1', 'Ort']);
    // Alles gefunden: kein Hinweis mehr.
    const fertig = { ...umgebung, viertel: null as never, orte: [], lehrkraefte: [] };
    expect([sag('p-4', fertig), sag('p-4', fertig), sag('p-4', fertig), sag('p-4', fertig)]).toEqual(['a1', 'a2', 'a2', 'a2']);
  });

  it('Lehrkraft: zuerst die Begrüßung, dann ihre weiteren Sätze', () => {
    const c = kern('zahlenheim');
    const p = c.providers.find((q) => q.id === 'herr-ziffer')!;
    c.player.x = p.x;
    c.player.y = p.y + 24;
    const weitere = GESPRAECHE['zahlenheim']!.weitere[p.id] ?? [];
    expect([p.greeting, ...weitere].map(() => ansprechen(c))).toEqual([p.greeting, ...weitere]);
    expect(ansprechen(c)).toBe(p.greeting);
  });

  it('Statist schaut nach dem Gespräch wieder in seine Richtung', () => {
    const c = kern('achsenburg');
    const s = c.leben!.personen.tiere.find((t) => t.art === 'statist' && t.blick !== null)!;
    c.leben!.personen.talkTo(s.id, s.x + 30, s.y + 30, 1);
    expect(s.facing).toBeCloseTo(Math.PI / 4, 6);
    for (let t = 0; t < 1.1; t += DT) c.leben!.step(DT, null, []);
    expect(s.facing).toBe(s.blick);
  });
});
