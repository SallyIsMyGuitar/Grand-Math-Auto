import { describe, expect, it } from 'vitest';
import { borderRects, circleOverlapsAny, pushCircleOutOfRect, resolveCircle } from '../../src/world/collision';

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
