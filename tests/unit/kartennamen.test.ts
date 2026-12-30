// P5: Rangaufstieg vor den übrigen Meldungen; Namen der Viertel und wichtigen Gebäude auf der großen Karte.
import { describe, expect, it } from 'vitest';
import { getTeacher } from '../../src/characters';
import { ENTERABLE_WELTEN, ENTERABLE_BUILDINGS } from '../../src/interiors';
import { WELT_LISTEN } from '../../src/progress';
import { einblendungDauer, einreihen, RANG_DAUER_MS } from '../../src/ui/einblendungen';
import { namenSetzen, weltNamen, WICHTIGE_GEBAEUDE, type GesetzterName, type KartenName } from '../../src/ui/entdeckerkarte';
import { weltSelection } from '../../src/world/maps';
import type { Rect } from '../../src/world/types';
import { WELT_IDS, type WeltId } from '../../src/world/welten';

const welt = (w: WeltId) => weltSelection(w)!.load();
const KARTE = 1300;
/** Grobe Textbreite; etwas breiter als eine übliche fette Systemschrift. */
const mass = (art: string, t: string) => {
  const groesse = KARTE / (art === 'viertel' ? 41 : 50);
  return { groesse, breite: t.length * groesse * 0.58 };
};
const mal = (r: Rect, s: number): Rect => ({ x: r.x * s, y: r.y * s, w: r.w * s, h: r.h * s });
const ueberdeckt = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

function gesetzt(w: WeltId, mitLehrkraeften: boolean): { namen: GesetzterName[]; belegt: Rect[]; hoehe: number; alle: KartenName[] } {
  const m = welt(w);
  const s = KARTE / m.data.width;
  const r = (KARTE / 160) * 2.6;
  const marken = mitLehrkraeften ? m.data.providers.filter((p) => p.kind === 'teacher') : [];
  const um = (p: { x: number; y: number }, h = r): Rect => ({ x: p.x * s - h, y: p.y * s - h, w: 2 * h, h: 2 * h });
  const alleWelt = weltNamen(m.spec!.id, m.spec!.areas ?? [], m.spec!.buildings ?? []).map((n) => ({ ...n, bezug: mal(n.bezug, s) }));
  const lehrkraefte = marken.map((p): KartenName => ({ art: 'lehrkraft', text: getTeacher(p.id)!.displayName, bezug: um(p) }));
  const alle = [...lehrkraefte, ...alleWelt];
  const belegt = [...marken.map((p) => um(p)), um(m.data.spawn, (KARTE / 160) * 1.7)];
  const hoehe = m.data.height * s;
  return { namen: namenSetzen(alle, belegt, { w: KARTE, h: hoehe }, mass, m.data.buildings.map((b) => mal(b, s))), belegt, hoehe, alle };
}

describe('Rangaufstieg (P5)', () => {
  const ort = { text: 'Neuer Ort entdeckt: Weiher', zusatz: '+20 XP' };
  const stern = { text: 'Stern erhalten' };
  const rang = { text: 'Neuer Rang: Entdecker', rang: 3 };

  it('steht vor allen wartenden Meldungen, die übrige Reihenfolge bleibt', () => {
    expect(einreihen([ort], [stern, rang])).toEqual([rang, ort, stern]);
    expect(einreihen([ort, stern], [rang], true)).toEqual([rang, ort, stern]);
    expect(einreihen([rang, ort], [stern], true)).toEqual([rang, stern, ort]);
    expect(einreihen([ort], [stern])).toEqual([ort, stern]);
  });

  it('steht mindestens fünf Sekunden', () => {
    expect(einblendungDauer(rang)).toBe(RANG_DAUER_MS);
    expect(einblendungDauer(stern)).toBeLessThan(RANG_DAUER_MS);
  });
});

describe('Namen auf der großen Karte (P5, E7)', () => {
  it('jedes gewählte Gebäude steht unter diesem Namen in der Karte', () => {
    for (const w of WELT_IDS) {
      const labels = welt(w).spec!.buildings!.map((b) => b.style?.label);
      for (const g of WICHTIGE_GEBAEUDE[w]) expect(labels, `${w}: ${g}`).toContain(g);
    }
  });

  it('kein Name verrät einen unentdeckten Ort oder verschlossenen Raum (N36)', () => {
    for (const w of WELT_IDS) {
      const spec = welt(w).spec!;
      const listen = WELT_LISTEN[w];
      const verborgen = new Set<string>([...listen.specialPlaces, ...listen.discoveryPlaces]);
      const geheim = [
        ...(spec.places ?? []).filter((p) => verborgen.has(p.id)).map((p) => p.name),
        ...[...ENTERABLE_BUILDINGS, ...ENTERABLE_WELTEN].filter((b) => (b.welt ?? 'zahlenheim') === spec.id && b.sperrOrt).map((b) => b.label),
      ];
      expect(geheim.length).toBeGreaterThan(10);
      const namen = weltNamen(spec.id, spec.areas ?? [], spec.buildings ?? []).map((n) => n.text);
      expect(namen.filter((n) => geheim.includes(n)), w).toEqual([]);
    }
  });

  for (const w of WELT_IDS) {
    it(`${w}: Namen überdecken weder einander noch Marken und bleiben auf der Karte, auch mit allen Lehrkräften`, () => {
      for (const mit of [false, true]) {
        const { namen, belegt, hoehe, alle } = gesetzt(w, mit);
        namen.forEach((a, i) => {
          for (const b of [...namen.slice(i + 1).map((n) => n.feld), ...belegt]) expect(ueberdeckt(a.feld, b), a.text).toBe(false);
          expect(a.feld.x >= 0 && a.feld.y >= 0 && a.feld.x + a.feld.w <= KARTE && a.feld.y + a.feld.h <= hoehe, a.text).toBe(true);
        });
        // Ein Gebäudename liegt nie auf einem anderen benannten Gebäude.
        const haeuser = alle.filter((n) => n.art === 'gebaeude');
        for (const a of namen.filter((n) => n.art === 'gebaeude')) expect(haeuser.filter((h) => h.text !== a.text && ueberdeckt(a.feld, h.bezug)).map((h) => h.text), a.text).toEqual([]);
        const fehlt = alle.filter((n) => !namen.some((g) => g.text === n.text && g.art === n.art)).map((n) => n.text);
        // Viertel und Lehrkräfte stehen immer; Gebäude alle, solange keine Lehrkraft gefunden ist.
        expect(alle.filter((n) => n.art !== 'gebaeude' && fehlt.includes(n.text)).map((n) => n.text)).toEqual([]);
        if (!mit) expect(fehlt).toEqual([]);
        expect(fehlt.length, fehlt.join()).toBeLessThanOrEqual(4);
      }
    });
  }

  it('Testkarten ohne Weltdaten bleiben ohne Namen; zu enge Karten lassen Namen weg', () => {
    expect(weltNamen('diedorf', [], [])).toEqual([]);
    const n: KartenName = { art: 'gebaeude', text: 'Rathaus', bezug: { x: 10, y: 10, w: 5, h: 5 } };
    expect(namenSetzen([n], [], { w: 30, h: 30 }, mass)).toEqual([]);
  });
});
