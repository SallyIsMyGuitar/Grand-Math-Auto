import { describe, expect, it } from 'vitest';
import { CAR } from '../../../src/entities/vehicle';
import { PLAYER } from '../../../src/config';
import { stepPlayer } from '../../../src/entities/player';
import { stepVehicle, vehicleOverlapsAny, createVehicle } from '../../../src/entities/vehicle';
import { borderRects, circleOverlapsAny, pushCircleOutOfRect, resolveCircle, segmentClear } from '../../../src/world/collision';
import { GridColliderSet, createColliderSet } from '../../../src/world/spatialIndex';
import type { Rect } from '../../../src/world/types';
import { randomRects, rng } from './helpers';

const touches = (r: Rect, x0: number, y0: number, x1: number, y1: number): boolean => r.x <= x1 && r.x + r.w >= x0 && r.y <= y1 && r.y + r.h >= y0;

describe('Spatial Index: Abfragevertrag', () => {
  it('liefert aufsteigende, duplikatfreie Indizes und mindestens alle berührenden Rechtecke', () => {
    const rand = rng(1);
    for (const cell of [16, 50, 64, 100, 333]) {
      const rects = randomRects(rand, 120, 1500);
      const set = new GridColliderSet(rects, cell);
      for (let i = 0; i < 300; i++) {
        const x0 = rand() * 1600 - 50;
        const y0 = rand() * 1600 - 50;
        const x1 = x0 + rand() * 200;
        const y1 = y0 + rand() * 200;
        const got = set.query(x0, y0, x1, y1);
        expect(got).toEqual([...new Set(got)].sort((a, b) => a - b));
        const expected = rects.map((r, k) => (touches(r, x0, y0, x1, y1) ? k : -1)).filter((k) => k >= 0);
        for (const k of expected) expect(got, `Zelle ${cell}, Rechteck ${k}`).toContain(k);
      }
    }
  });

  it('erfasst Rechtecke exakt auf Zellgrenzen und bloße Berührung an der Abfragebox', () => {
    const rects: Rect[] = [{ x: 64, y: 64, w: 10, h: 10 }, { x: 128, y: 0, w: 5, h: 5 }];
    const set = createColliderSet(rects, 64);
    expect(set.query(0, 0, 64, 64)).toEqual([0]); // berührt nur an der Ecke
    expect(set.query(133, 5, 140, 10)).toEqual([1]); // Berührung rechts/unten
    expect(set.query(500, 500, 600, 600)).toEqual([]);
    expect(set.query(-1e9, -1e9, 1e9, 1e9)).toEqual([0, 1]); // riesige Abfrage terminiert
  });

  it('behandelt leere Mengen, ungültige Zellgrößen und nachträglich ergänzte Rechtecke', () => {
    expect(createColliderSet([]).query(0, 0, 10, 10)).toEqual([]);
    expect(() => new GridColliderSet([], 0)).toThrow(/Zellgröße/);
    expect(() => new GridColliderSet([], Number.NaN)).toThrow(/Zellgröße/);
    const rects: Rect[] = [{ x: 0, y: 0, w: 10, h: 10 }];
    const set = createColliderSet(rects);
    rects.push({ x: 500, y: 500, w: 10, h: 10 });
    expect(set.query(490, 490, 520, 520)).toEqual([1]); // Länge geändert: Index wird neu aufgebaut
    rects.length = 0;
    expect(set.query(0, 0, 10, 10)).toEqual([]);
  });
});

describe('Spatial Index: Äquivalenz zur linearen Kollisionsauflösung', () => {
  it('resolveCircle liefert bitgleiche Ergebnisse (zufällige Welten, Radien, Positionen auch im Inneren)', () => {
    const rand = rng(42);
    let collisions = 0;
    for (const cell of [16, 64, 97]) {
      const rects = [...randomRects(rand, 150, 1200), ...borderRects(1200, 1200, 16)];
      const set = createColliderSet(rects, cell);
      for (let i = 0; i < 1500; i++) {
        const r = [8, 11, 5.5][i % 3]!;
        const x = rand() * 1300 - 50;
        const y = rand() * 1300 - 50;
        const lin = resolveCircle(x, y, r, rects);
        const idx = resolveCircle(x, y, r, set);
        expect(idx).toEqual(lin);
        if (lin.collided) collisions++;
      }
    }
    expect(collisions).toBeGreaterThan(500); // der Test prüft wirklich Kollisionsfälle
  });

  it('circleOverlapsAny, segmentClear und vehicleOverlapsAny stimmen mit der Liste überein', () => {
    const rand = rng(7);
    const rects = [...randomRects(rand, 200, 1500), ...borderRects(1500, 1500, 16)];
    const set = createColliderSet(rects, 64);
    let blocked = 0;
    for (let i = 0; i < 1200; i++) {
      const x = rand() * 1500;
      const y = rand() * 1500;
      expect(circleOverlapsAny(x, y, PLAYER.radius, set)).toBe(circleOverlapsAny(x, y, PLAYER.radius, rects));
      const heading = rand() * Math.PI * 2;
      expect(vehicleOverlapsAny(x, y, heading, set)).toBe(vehicleOverlapsAny(x, y, heading, rects));
      const b = { x: x + (rand() - 0.5) * 300, y: y + (rand() - 0.5) * 300 };
      const clear = segmentClear({ x, y }, b, PLAYER.radius, rects);
      expect(segmentClear({ x, y }, b, PLAYER.radius, set)).toBe(clear);
      if (!clear) blocked++;
    }
    expect(blocked).toBeGreaterThan(100);
  });

  it('Ecken- und Engstellen: dünne Wände und zwei Wände mit schmalem Spalt', () => {
    const rects: Rect[] = [
      { x: 100, y: 0, w: 2, h: 200 },
      { x: 100, y: 220, w: 2, h: 200 }, // Spalt 20 px
      { x: 0, y: 100, w: 300, h: 3 },
    ];
    const set = createColliderSet(rects, 16);
    for (let x = 90; x <= 112; x += 0.37) {
      for (let y = 190; y <= 230; y += 1.3) {
        expect(resolveCircle(x, y, 8, set)).toEqual(resolveCircle(x, y, 8, rects));
      }
    }
  });

  it('bewegungsweise Äquivalenz: Spielfigur und Fahrzeug über viele Indexzellen (Spuren identisch)', () => {
    const rand = rng(99);
    const rects = [...randomRects(rand, 260, 3000), ...borderRects(3000, 3000, 16)];
    const set = createColliderSet(rects, 64);
    const traceFoot = (colliders: Parameters<typeof stepPlayer>[5]): number[] => {
      const r = rng(5);
      const p = { x: 20, y: 20, facing: 0 };
      const out: number[] = [];
      let ax = 1;
      let ay = 0.4;
      for (let i = 0; i < 6000; i++) {
        if (i % 90 === 0) {
          ax = r() * 2 - 1;
          ay = r() * 2 - 1;
        }
        stepPlayer(p, ax, ay, 1 / 60, colliders);
        out.push(p.x, p.y);
      }
      return out;
    };
    expect(traceFoot(set)).toEqual(traceFoot(rects));

    const traceCar = (colliders: Parameters<typeof stepVehicle>[3]): number[] => {
      const r = rng(11);
      const v = createVehicle('t', 40, 40, 0.3);
      const out: number[] = [];
      let steer = 0;
      for (let i = 0; i < 8000; i++) {
        if (i % 45 === 0) steer = r() * 2 - 1;
        stepVehicle(v, { throttle: 1, steer, handbrake: i % 600 > 560 }, 1 / 60, colliders, CAR);
        out.push(v.x, v.y, v.heading, v.speed);
      }
      return out;
    };
    expect(traceCar(set)).toEqual(traceCar(rects));
  });
});
