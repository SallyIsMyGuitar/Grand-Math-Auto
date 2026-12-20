import { describe, expect, it } from 'vitest';
import { deriveInteriors } from '../../src/interiors';
import { FASSADE_HALB, FASSADE_TIEFE, LEUCHT_NAEHE, MATTE, TUER_FORM, mattenLeuchten, tuerRechteck } from '../../src/scenes/tuerOptik';
import { inPalette } from '../../src/scenes/chunks/palette';
import { buildZahlenheimSpec } from '../../src/world/maps/zahlenheim/index';
import type { Rect } from '../../src/world/types';

const spec = buildZahlenheimSpec();
const doors = deriveInteriors(spec).interiors.flatMap((i) => i.doors);
const buildings = new Map((spec.buildings ?? []).map((b) => [b.id, b.rect]));
const innen = (a: Rect, b: Rect): boolean => a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;
const schneidet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('TG-1 Türen im Handheld-Stil', () => {
  it('nutzt nur Farben der Palette v2', () => {
    for (const t of TUER_FORM) expect(inPalette(t.farbe)).toBe(true);
  });

  it('gibt allen Außentüren Fassadenfeld im Gebäude und Fußmatte davor', () => {
    expect(doors.length).toBeGreaterThanOrEqual(21);
    for (const d of doors) {
      const haus = buildings.get(d.buildingId)!;
      const fassade = tuerRechteck(d, -FASSADE_HALB, -FASSADE_TIEFE, FASSADE_HALB, 0);
      expect(innen(fassade, haus), d.id).toBe(true);
      const matte = tuerRechteck(d, MATTE.u0, MATTE.v0, MATTE.u1, MATTE.v1);
      expect(matte.w * matte.h).toBe((MATTE.u1 - MATTE.u0) * (MATTE.v1 - MATTE.v0));
      for (const [id, r] of buildings) expect(schneidet(matte, r), `${d.id} über ${id}`).toBe(false);
      // Matte liegt auf der Seite, auf der die Spielfigur zur Tür kommt
      const mitte = { x: matte.x + matte.w / 2, y: matte.y + matte.h / 2 };
      expect(Math.hypot(mitte.x - d.outside.x, mitte.y - d.outside.y), d.id).toBeLessThan(16);
    }
  });

  it('dreht die Form je Türseite, ohne sie zu verzerren', () => {
    for (const d of doors) {
      const r = tuerRechteck(d, -FASSADE_HALB, -FASSADE_TIEFE, FASSADE_HALB, 0);
      const quer = d.side === 'O' || d.side === 'W';
      expect(quer ? [r.h, r.w] : [r.w, r.h], d.id).toEqual([2 * FASSADE_HALB, FASSADE_TIEFE]);
    }
  });

  it('lässt die Fußmatte nur in Spielernähe weich leuchten', () => {
    expect(mattenLeuchten(0, LEUCHT_NAEHE + 1)).toBe(0);
    expect(mattenLeuchten(0, Number.NaN)).toBe(0);
    const werte = Array.from({ length: 96 }, (_, s) => mattenLeuchten(s, 0));
    expect(Math.min(...werte)).toBeGreaterThan(0);
    expect(Math.max(...werte)).toBeLessThanOrEqual(0.7);
    // am Rand der Nähe schwächer als direkt davor
    expect(mattenLeuchten(24, LEUCHT_NAEHE - 6)).toBeLessThan(mattenLeuchten(24, 0));
  });
});
