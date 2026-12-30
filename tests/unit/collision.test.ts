import { describe, expect, it } from 'vitest';
import { borderRects, circleOverlapsAny, pushCircleOutOfRect, resolveCircle, seitlichAusweichen } from '../../src/world/collision';

const wall = { x: 100, y: 0, w: 20, h: 200 };

describe('pushCircleOutOfRect', () => {
  it('erkennt keine Kollision bei Abstand und bei bloßer Berührung', () => {
    expect(pushCircleOutOfRect(50, 50, 8, wall)).toBeNull();
    expect(pushCircleOutOfRect(92, 50, 8, wall)).toBeNull();
  });

  it('schiebt einen überlappenden Kreis entlang der Normalen heraus', () => {
    const r = pushCircleOutOfRect(95, 50, 8, wall);
    expect(r).not.toBeNull();
    expect(r?.nx).toBeCloseTo(-1);
    expect(r?.dx).toBeCloseTo(-3);
    expect(r?.dy).toBeCloseTo(0);
  });

  it('behandelt Ecken mit diagonaler Normale', () => {
    const r = pushCircleOutOfRect(97, -3, 8, wall);
    expect(r).not.toBeNull();
    expect(r!.nx).toBeLessThan(0);
    expect(r!.ny).toBeLessThan(0);
    const after = Math.hypot(97 + r!.dx - 100, -3 + r!.dy - 0);
    expect(after).toBeCloseTo(8);
  });

  it('schiebt einen Kreis mit Mittelpunkt im Rechteck über die nächste Kante', () => {
    const r = pushCircleOutOfRect(102, 100, 8, wall);
    expect(r?.nx).toBe(-1);
    expect(102 + (r?.dx ?? 0)).toBeCloseTo(92);
  });
});

describe('resolveCircle', () => {
  it('lässt freie Kreise unverändert', () => {
    const res = resolveCircle(10, 10, 8, [wall]);
    expect(res).toMatchObject({ x: 10, y: 10, collided: false });
  });

  it('löst Überlappung mit mehreren Rechtecken (Ecke) stabil auf', () => {
    const rects = [wall, { x: 0, y: 100, w: 200, h: 20 }];
    const res = resolveCircle(97, 97, 8, rects);
    expect(res.collided).toBe(true);
    expect(circleOverlapsAny(res.x, res.y, 8 - 1e-6, rects)).toBe(false);
  });
});

describe('borderRects', () => {
  it('schließt die Karte lückenlos ein', () => {
    const rects = borderRects(500, 300, 16);
    expect(circleOverlapsAny(-5, 150, 8, rects)).toBe(true);
    expect(circleOverlapsAny(505, 150, 8, rects)).toBe(true);
    expect(circleOverlapsAny(250, -5, 8, rects)).toBe(true);
    expect(circleOverlapsAny(250, 305, 8, rects)).toBe(true);
    expect(circleOverlapsAny(250, 150, 8, rects)).toBe(false);
  });
});

describe('seitlichAusweichen (P1)', () => {
  const bank = { x: 100, y: 100, w: 20, h: 40 };
  const vorBank = 100 - 8;

  it('rückt höchstens um den übrigen Weg zur näheren Seite', () => {
    expect(seitlichAusweichen(vorBank, 130, 8, 1, 0, 1.5, [bank])).toEqual({ x: vorBank, y: 131.5 });
    expect(seitlichAusweichen(vorBank, 110, 8, 1, 0, 1.5, [bank])).toEqual({ x: vorBank, y: 108.5 });
  });

  it('null: nichts im Weg, frontal, schräg gelenkt, zu breit oder beidseitig versperrt', () => {
    expect(seitlichAusweichen(50, 130, 8, 1, 0, 1.5, [bank])).toBeNull();
    expect(seitlichAusweichen(vorBank, 120, 8, 1, 0, 1.5, [bank])).toBeNull();
    expect(seitlichAusweichen(vorBank, 130, 8, Math.SQRT1_2, Math.SQRT1_2, 1.5, [bank])).toBeNull();
    expect(seitlichAusweichen(vorBank, 130, 8, 1, 0, 1.5, [{ ...bank, h: 81 }])).toBeNull();
    const nische = [bank, { x: 60, y: 60, w: 60, h: 40 }, { x: 60, y: 140, w: 60, h: 40 }];
    expect(seitlichAusweichen(vorBank, 130, 8, 1, 0, 1.5, nische)).toBeNull();
  });

  it('steht das Hindernis an der Wand, geht es zur freien Seite, aber nur auf kurzem Weg', () => {
    const wand = { x: 0, y: 140, w: 300, h: 10 };
    expect(seitlichAusweichen(vorBank, 115, 8, 1, 0, 1.5, [bank, wand])).toEqual({ x: vorBank, y: 113.5 });
    expect(seitlichAusweichen(vorBank, 131, 8, 1, 0, 1.5, [bank, wand])).toBeNull();
  });
});
