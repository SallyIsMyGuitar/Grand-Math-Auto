import { describe, expect, it } from 'vitest';
import { PLAYER } from '../../src/config';
import { createPlayer, stepPlayer } from '../../src/entities/player';
import { circleOverlapsAny, borderRects } from '../../src/world/collision';

const colliders = [{ x: 200, y: 0, w: 30, h: 400 }, ...borderRects(400, 400, 16)];

describe('stepPlayer', () => {
  it('bewegt in alle Richtungen mit Sollgeschwindigkeit', () => {
    const p = createPlayer(100, 100);
    stepPlayer(p, 1, 0, 1, []);
    expect(p.x).toBeCloseTo(100 + PLAYER.speed);
    stepPlayer(p, 0, -1, 1, []);
    expect(p.y).toBeCloseTo(100 - PLAYER.speed);
  });

  it('bewegt diagonal nicht schneller als geradeaus', () => {
    const p = createPlayer(100, 100);
    stepPlayer(p, 1, 1, 1, []);
    expect(Math.hypot(p.x - 100, p.y - 100)).toBeCloseTo(PLAYER.speed);
  });

  it('unterstützt analoge Achsen (halbe Auslenkung = halbes Tempo)', () => {
    const p = createPlayer(100, 100);
    stepPlayer(p, 0.5, 0, 1, []);
    expect(p.x).toBeCloseTo(100 + PLAYER.speed / 2);
  });

  it('bewegt sich ohne Eingabe nicht und behält die Blickrichtung', () => {
    const p = createPlayer(100, 100);
    stepPlayer(p, 0, -1, 0.1, []);
    const facing = p.facing;
    stepPlayer(p, 0, 0, 0.1, []);
    expect(p.facing).toBe(facing);
  });

  it('läuft nicht durch Wände und gleitet an ihnen entlang', () => {
    const p = createPlayer(150, 100);
    let touched = false;
    for (let i = 0; i < 120; i++) touched = stepPlayer(p, 1, 0.3, 1 / 60, colliders) || touched;
    expect(touched).toBe(true);
    expect(p.x).toBeLessThanOrEqual(200 - PLAYER.radius + 1e-6);
    expect(p.y).toBeGreaterThan(100); // gleitet entlang der Wand
    expect(circleOverlapsAny(p.x, p.y, PLAYER.radius - 1e-6, colliders)).toBe(false);
  });

  it('bleibt innerhalb der Kartenbegrenzung', () => {
    const p = createPlayer(50, 50);
    for (let i = 0; i < 300; i++) stepPlayer(p, -1, -1, 1 / 30, colliders);
    expect(p.x).toBeGreaterThanOrEqual(PLAYER.radius - 1e-6);
    expect(p.y).toBeGreaterThanOrEqual(PLAYER.radius - 1e-6);
  });
});
