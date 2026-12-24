// ZB: kleine Akzente in Zahlenheim – reine Darstellung, deren Lagen an der Kartenquelle hängen.
import { describe, expect, it } from 'vitest';
import { akzente } from '../../src/leben/akzente';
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
    expect(akzente(buildAchsenburgSpec())).toEqual({ dinge: [], wimpel: [], brunnen: null });
  });
});
