import { describe, expect, it } from 'vitest';
import { buildingItems, dachRect } from '../../src/world/spec/buildingPaint';
import { FASSADE_JE_MODUL, fassadeItems, fassadenHoehe } from '../../src/world/spec/fassaden';
import { inPalette } from '../../src/scenes/chunks/palette';
import { buildZahlenheimSpec } from '../../src/world/maps/zahlenheim/index';

const spec = buildZahlenheimSpec();
const gebaeude = (spec.buildings ?? []).filter((b) => b.style);

describe('TG-2 Vorderfassaden in Schrägansicht', () => {
  it('kennt für jedes Gebäudemodul von Zahlenheim eine Fassadenart', () => {
    for (const b of gebaeude) expect(FASSADE_JE_MODUL[b.style!.module], b.style!.module).toBeDefined();
  });

  it('teilt jeden Grundriss in Dach und Fassade, ohne ihn zu verlassen', () => {
    for (const b of gebaeude) {
      const r = b.rect;
      const d = dachRect(r);
      const fh = fassadenHoehe(r);
      expect(fh).toBeGreaterThanOrEqual(16);
      expect(fh).toBeLessThanOrEqual(30);
      expect(d.h + fh).toBe(r.h);
      for (const it of fassadeItems(r, fh, b.style!)) {
        const k = it.bounds;
        expect(k.x, b.id).toBeGreaterThanOrEqual(r.x - 0.5);
        expect(k.x + k.w, b.id).toBeLessThanOrEqual(r.x + r.w + 0.5);
        expect(k.y, b.id).toBeGreaterThanOrEqual(r.y + d.h - 0.5);
        expect(k.y + k.h, b.id).toBeLessThanOrEqual(r.y + r.h + 0.5);
      }
    }
  });

  it('zeichnet Fassaden nur in Farben der Palette v2 (außer der Putzfarbe des Gebäudes)', () => {
    for (const b of gebaeude) {
      for (const it of fassadeItems(b.rect, fassadenHoehe(b.rect), b.style!)) {
        if (it.fill !== b.style!.wall) expect(inPalette(it.fill), `${b.id} ${it.fill.toString(16)}`).toBe(true);
      }
    }
  });

  it('gibt der Kirche eine Zwiebelhaube und dem Bauernhaus einen Balkon mit Geranien', () => {
    const kirche = gebaeude.find((b) => b.style!.module === 'kirche')!;
    expect(buildingItems(kirche).some((i) => i.kind === 'circle' && i.fill === 0x4f8a2a)).toBe(true);
    const hof = gebaeude.find((b) => b.style!.module === 'bauernhaus')!;
    const items = fassadeItems(hof.rect, fassadenHoehe(hof.rect), hof.style!);
    expect(items.some((i) => i.fill === 0xdc3132 && i.bounds.w > 40)).toBe(true);
  });
});
