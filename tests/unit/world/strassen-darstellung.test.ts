// OV-1: Straßendarstellung – Mittellinien an Kreuzungen, Kreuzungsflächen, Gehweglücken (reine Darstellung).
import { describe, expect, it } from 'vitest';
import { loadWorld } from '../../../src/world/loadWorld';
import { buildZahlenheimSpec } from '../../../src/world/maps/zahlenheim';
import { mittellinienAbschnitte } from '../../../src/world/spec/render';

type R = { x: number; y: number; w: number; h: number };
const ueberlappt = (a: R, b: R): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const enthaelt = (o: R, x: number, y: number): boolean => x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h;

describe('OV-1 Straßendarstellung', () => {
  it('teilt die Mittellinie an Kreuzungen mit Abstand', () => {
    const segs = mittellinienAbschnitte({ x: 0, y: 0, w: 1000, h: 64 }, true, [{ x: 400, y: -200, w: 64, h: 400 }], 24);
    expect(segs).toEqual([
      { x: 0, y: 0, w: 376, h: 64 },
      { x: 488, y: 0, w: 512, h: 64 },
    ]);
    expect(mittellinienAbschnitte({ x: 0, y: 0, w: 64, h: 500 }, false, [], 24)).toEqual([{ x: 0, y: 0, w: 64, h: 500 }]);
  });

  const map = loadWorld(buildZahlenheimSpec());
  const items = map.renderModel!.items;
  const strassen = items.filter((i) => i.layer === 'road').map((i) => i.bounds);
  const gehwege = items.filter((i) => i.layer === 'sidewalk').map((i) => i.bounds);

  it('keine Mittellinie liegt in einer Kreuzungsfläche', () => {
    const striche = items.filter((i) => i.kind === 'dashes');
    expect(striche.length).toBeGreaterThan(20);
    for (const d of striche) {
      const quer = strassen.filter((s) => (d.dashes!.horizontal ? s.h > s.w : s.w > s.h) && ueberlappt(s, d.bounds) && (d.dashes!.horizontal ? s.h > 200 : s.w > 200));
      expect(quer, JSON.stringify(d.bounds)).toEqual([]);
    }
  });

  it('Knick Sportallee/Parkstraße: Außenecke asphaltiert und mit Gehweg umschlossen', () => {
    // Mittellinien x = 1200 (64 px breit) und y = 3264: Außenecke unten links.
    expect(strassen.some((s) => enthaelt(s, 1170, 3290))).toBe(true);
    expect(gehwege.some((s) => enthaelt(s, 1160, 3300))).toBe(true);
    expect(gehwege.some((s) => enthaelt(s, 1200, 3300))).toBe(true);
  });
});
