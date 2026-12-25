// FZ-1: Fahrzeuge im glatten Stil – Maße wie die Kollision, Zeichnung bleibt im Rahmen, Lack und Bildnamen.
import { describe, expect, it } from 'vitest';
import {
  FAHRZEUG_RAND, GLATT_FAHRZEUGE, KLEINWAGEN_LACKE, KLEINWAGEN_LACK_NAMEN, glattLackIndex, rahmenGroesse, zeichneFahrzeug, zeichneSchatten,
  type GlattFahrzeugArt, type Zeichenflaeche,
} from '../../src/scenes/glatt/fahrzeugGlatt';
import { STANDARD_FAHRER } from '../../src/scenes/glatt/fahrzeugFormen';
import { VEHICLE_PARAMS, type VehicleKind } from '../../src/entities/vehicle';

/** Attrappe der Canvas-API: verfolgt die aktuelle Verschiebung und zählt Punkte außerhalb des Rahmens. */
function attrappe(w: number, h: number): { ctx: Zeichenflaeche; ausserhalb: number; punkte: number } {
  const st = { ausserhalb: 0, punkte: 0, tx: 0, ty: 0, stapel: [] as [number, number][] };
  const pruefe = (x: number, y: number): void => {
    st.punkte++;
    const ax = x + st.tx, ay = y + st.ty;
    if (ax < 0 || ay < 0 || ax > w || ay > h) st.ausserhalb++;
  };
  const gradient = { addColorStop: () => undefined };
  const ctx = new Proxy({} as Record<string, unknown>, {
    get(t, k: string) {
      if (k in t) return t[k];
      if (k === 'createLinearGradient') return () => gradient;
      if (k === 'save') return () => st.stapel.push([st.tx, st.ty]);
      if (k === 'restore') return () => ([st.tx, st.ty] = st.stapel.pop() ?? [0, 0]);
      if (k === 'translate') return (x: number, y: number) => { st.tx += x; st.ty += y; };
      if (k === 'moveTo' || k === 'lineTo') return (x: number, y: number) => pruefe(x, y);
      if (k === 'quadraticCurveTo') return (_cx: number, _cy: number, x: number, y: number) => pruefe(x, y);
      if (k === 'arc') return (x: number, y: number, r: number) => { pruefe(x - r, y - r); pruefe(x + r, y + r); };
      if (k === 'ellipse') return (x: number, y: number, rx: number, ry: number) => { pruefe(x - rx, y - ry); pruefe(x + rx, y + ry); };
      return () => undefined;
    },
    set(t, k: string, v) {
      t[k] = v;
      return true;
    },
  });
  return { ctx: ctx as unknown as Zeichenflaeche, get ausserhalb() { return st.ausserhalb; }, get punkte() { return st.punkte; } };
}

const ARTEN = Object.keys(GLATT_FAHRZEUGE) as GlattFahrzeugArt[];

describe('FZ-1 Fahrzeuge im glatten Stil', () => {
  it('Grundmaße entsprechen der Kollision der Fahrzeugphysik', () => {
    for (const art of ARTEN) {
      const p = VEHICLE_PARAMS[art.replace('-leer', '') as VehicleKind];
      expect(GLATT_FAHRZEUGE[art]).toEqual({ l: p.length, b: p.width });
      expect(rahmenGroesse(art)).toEqual({ w: p.length + 2 * FAHRZEUG_RAND, h: p.width + 2 * FAHRZEUG_RAND });
    }
  });

  it('Fahrzeug und Schatten liegen vollständig im Rahmen', () => {
    for (const art of ARTEN) {
      const { w, h } = rahmenGroesse(art);
      for (const lack of art === 'kleinwagen' ? KLEINWAGEN_LACKE : [KLEINWAGEN_LACKE[0]!]) {
        const m = attrappe(w, h);
        zeichneFahrzeug(m.ctx, art, lack);
        expect(m.punkte, art).toBeGreaterThan(10);
        expect(m.ausserhalb, art).toBe(0);
      }
      const s = attrappe(w, h);
      zeichneSchatten(s.ctx, art);
      expect(s.ausserhalb, `Schatten ${art}`).toBe(0);
    }
  });

  it('Figur mit Hut und Rückenteil bleibt auf jedem offenen Fahrzeug im Rahmen und wird gezeichnet (KS-1)', () => {
    const rot = STANDARD_FAHRER.jacke;
    for (const art of ['fahrrad', 'motorroller', 'quad', 'cabrio'] as const) {
      const { w, h } = rahmenGroesse(art);
      const ohne = attrappe(w, h), mit = attrappe(w, h);
      zeichneFahrzeug(ohne.ctx, art, undefined, STANDARD_FAHRER);
      zeichneFahrzeug(mit.ctx, art, undefined, { ...STANDARD_FAHRER, hut: { farbe: rot, krempe: 2.4 }, ruecken: '#a87c4e' });
      expect(mit.punkte, art).toBeGreaterThan(ohne.punkte);
      expect(mit.ausserhalb, art).toBe(0);
    }
  });

  it('Lack deterministisch aus der Reihenfolge, ohne Rot der Spielfigur', () => {
    expect(KLEINWAGEN_LACKE).toHaveLength(KLEINWAGEN_LACK_NAMEN.length);
    expect([0, 1, 6, 7, -1].map(glattLackIndex)).toEqual([0, 1, 0, 1, 5]);
    expect(KLEINWAGEN_LACKE.flat()).not.toContain('#dc3132');
  });
});
