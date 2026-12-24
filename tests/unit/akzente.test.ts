// ZB: kleine Akzente in Zahlenheim – reine Darstellung, deren Lagen an der Kartenquelle hängen.
import { describe, expect, it } from 'vitest';
import { akzente, froschLage, huhn, turmsprung } from '../../src/leben/akzente';
import { marktVerkaeufer } from '../../src/markt/verkaeufer';
import { buildAchsenburgSpec } from '../../src/world/maps/achsenburg';
import { buildZahlenheimSpec } from '../../src/world/maps/zahlenheim';
import type { Rect } from '../../src/world/types';

const spec = buildZahlenheimSpec();
const a = akzente(spec);
const platz = (id: string): Rect => spec.plazas!.find((p) => p.id === id)!.rect;
const imRechteck = (p: { x: number; y: number }, r: Rect): boolean => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

describe('ZB-1 Altstadt', () => {
  it('jede Ware liegt an ihrem Stand auf dem Marktplatz', () => {
    const waren = a.dinge.filter((d) => d.art.startsWith('waren-'));
    const verkaeufer = marktVerkaeufer(spec);
    expect(waren).toHaveLength(6);
    for (const w of waren) {
      expect(imRechteck(w, platz('markt')), w.art).toBe(true);
      const v = verkaeufer.find((q) => q.provider.id === w.art.replace('waren', 'markt'))!.provider;
      expect(Math.hypot(v.x - w.x, v.y - w.y), w.art).toBeLessThan(64);
    }
  });

  it('nichts liegt auf Lehrkräften oder dem Startpunkt', () => {
    const frei = [...spec.places!.filter((p) => p.kind === 'lehrkraft'), spec.playerStart!];
    for (const d of a.dinge) for (const p of frei) expect(Math.hypot(p.x - d.x, p.y - d.y), `${d.art} an ${p.x}/${p.y}`).toBeGreaterThan(20);
  });

  it('Brunnen, zwei Wimpelketten und ein Maibaum auf dem Kirchplatz', () => {
    expect(a.brunnen).not.toBeNull();
    expect(a.wimpel).toHaveLength(2);
    expect(a.dinge.filter((d) => d.art === 'maibaum' && imRechteck(d, platz('kirchplatz')))).toHaveLength(1);
  });

  it('andere Welten bleiben unberührt', () => {
    expect(akzente(buildAchsenburgSpec())).toEqual({ dinge: [], wimpel: [], brunnen: null, sprungturm: null, frosch: null, huehner: null });
  });
});

describe('ZB-2 Freizeit und Schulviertel', () => {
  const wasser = (id: string): Rect => spec.props!.find((p) => p.id === id)!.rect;

  it('Stadtparkteich liegt im Park und lässt den Entdeckungsort am Steg frei', () => {
    const teich = wasser('stadtparkteich');
    const ort = spec.places!.find((p) => p.id === 'ort-entdeckung-stadtpark')!;
    expect(imRechteck({ x: teich.x, y: teich.y }, platz('stadtpark')) && imRechteck({ x: teich.x + teich.w, y: teich.y + teich.h }, platz('stadtpark'))).toBe(true);
    expect(ort.y - (teich.y + teich.h)).toBeGreaterThan(16);
    const steg = a.dinge.find((d) => d.art === 'steg')!;
    expect(Math.abs(steg.x - ort.x)).toBeLessThan(4);
    expect(a.dinge.filter((d) => d.art === 'seerosen' && imRechteck(d, teich))).toHaveLength(2);
  });

  it('der Sprungturm steht beim Entdeckungsort, der Sprung endet im Becken', () => {
    const ort = spec.places!.find((p) => p.id === 'ort-entdeckung-sprungturm')!;
    const [x, y] = a.sprungturm!;
    expect(Math.hypot(x - ort.x, y - ort.y)).toBeLessThan(40);
    const orte = Array.from({ length: 600 }, (_, i) => turmsprung(i)).filter((p) => p !== null);
    const ziel = orte.find((p) => 'welle' in p)!;
    expect(imRechteck({ x: x + ziel.x, y: y + ziel.y }, wasser('freibad-becken'))).toBe(true);
    // Vom Brett bis zum Eintauchen ohne Sprung in der Bewegung
    for (let i = 1; i < orte.length; i++) expect(Math.hypot(orte[i]!.x - orte[i - 1]!.x, orte[i]!.y - orte[i - 1]!.y)).toBeLessThan(3);
  });

  it('die Hüpfkästchen liegen auf dem Schulhof', () => {
    expect(a.dinge.filter((d) => d.art === 'huepfkaestchen' && imRechteck(d, platz('schulhof')))).toHaveLength(1);
  });
});

describe('ZB-3 Gewerbegebiet und grüner Ortsrand', () => {
  const gelaende = (id: string): Rect => spec.terrain!.find((t) => t.id === id)!.rect;

  it('der Frosch springt stetig zwischen zwei Blättern im Weiher', () => {
    let vorher = froschLage(0, a.frosch!);
    for (let i = 1; i < 1500; i++) {
      const p = froschLage(i, a.frosch!);
      expect(imRechteck(p, gelaende('gelaende-weiher'))).toBe(true);
      expect(Math.hypot(p.x - vorher.x, p.y - vorher.y)).toBeLessThan(3);
      vorher = p;
    }
  });

  it('die Hühner laufen ruhig über den Hofplatz und durch kein Gebäude', () => {
    const haeuser = spec.buildings!.map((b) => b.rect);
    for (let i = 0; i < 4; i++) {
      let vorher = huhn(0, i, a.huehner!);
      for (let s = 1; s < 6000; s++) {
        const p = huhn(s, i, a.huehner!);
        expect(Math.hypot(p.x - vorher.x, p.y - vorher.y)).toBeLessThan(1);
        if (s % 10 === 0) expect(imRechteck(p, gelaende('gelaende-hof')) && !haeuser.some((h) => imRechteck(p, h))).toBe(true);
        vorher = p;
      }
    }
  });

  it('Grenzstein und Fernrohr stehen an ihren Orten', () => {
    for (const [art, id] of [['grenzstein', 'ort-entdeckung-grenzstein'], ['fernrohr', 'ort-besonderer-aussichtspunkt']] as const) {
      const d = a.dinge.find((q) => q.art === art)!;
      const o = spec.places!.find((q) => q.id === id)!;
      expect(Math.hypot(d.x - o.x, d.y - o.y), art).toBeLessThan(40);
    }
  });
});
