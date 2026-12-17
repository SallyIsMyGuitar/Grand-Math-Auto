import { describe, expect, it } from 'vitest';
import { PLAYER } from '../../src/config';
import { stepPlayer } from '../../src/entities/player';
import { CAR, IDLE_VEHICLE_INPUT, createVehicle, stepVehicle, vehicleOverlapsAny } from '../../src/entities/vehicle';
import { borderRects, circleOverlapsAny } from '../../src/world/collision';

const open: never[] = [];
const run = (v: ReturnType<typeof createVehicle>, input: Partial<typeof IDLE_VEHICLE_INPUT>, seconds: number, colliders = open): void => {
  for (let i = 0; i < Math.round(seconds * 60); i++) stepVehicle(v, { ...IDLE_VEHICLE_INPUT, ...input }, 1 / 60, colliders);
};

describe('Fahrzeugphysik (Arcade)', () => {
  it('beschleunigt bis zur Höchstgeschwindigkeit, nicht darüber', () => {
    const v = createVehicle('a', 0, 0, 0);
    run(v, { throttle: 1 }, 0.5);
    expect(v.speed).toBeGreaterThan(50);
    expect(v.speed).toBeLessThan(CAR.maxSpeed);
    run(v, { throttle: 1 }, 10);
    expect(v.speed).toBeCloseTo(CAR.maxSpeed);
  });

  it('bremst bis zum Stillstand und fährt dann rückwärts (begrenzt)', () => {
    const v = createVehicle('a', 0, 0, 0);
    run(v, { throttle: 1 }, 3);
    run(v, { throttle: -1 }, 1.5);
    expect(v.speed).toBeLessThanOrEqual(0);
    run(v, { throttle: -1 }, 5);
    expect(v.speed).toBeCloseTo(-CAR.maxReverse);
  });

  it('rollt ohne Eingabe aus und die Handbremse bremst stärker', () => {
    const a = createVehicle('a', 0, 0, 0);
    const b = createVehicle('b', 0, 0, 0);
    a.speed = b.speed = 200;
    run(a, {}, 0.5);
    run(b, { handbrake: true }, 0.5);
    expect(a.speed).toBeLessThan(200);
    expect(a.speed).toBeGreaterThan(b.speed);
    run(a, {}, 10);
    expect(a.speed).toBe(0);
  });

  it('lenkt nur in Fahrt und rechts bedeutet im Uhrzeigersinn (Bildschirm)', () => {
    const still = createVehicle('a', 0, 0, 0);
    run(still, { steer: 1 }, 1);
    expect(still.heading).toBe(0);

    const v = createVehicle('b', 0, 0, 0);
    run(v, { throttle: 1, steer: 1 }, 1);
    expect(v.heading).toBeGreaterThan(0.5);
    const w = createVehicle('c', 0, 0, 0);
    run(w, { throttle: 1, steer: -1 }, 1);
    expect(w.heading).toBeLessThan(-0.5);
  });

  it('lenkt beim Rückwärtsfahren invertiert', () => {
    const v = createVehicle('a', 0, 0, 0);
    v.speed = -60;
    run(v, { throttle: -1, steer: 1 }, 0.5);
    expect(v.heading).toBeLessThan(0);
  });

  it('bewegt sich in Blickrichtung', () => {
    const v = createVehicle('a', 0, 0, Math.PI / 2);
    run(v, { throttle: 1 }, 1);
    expect(v.y).toBeGreaterThan(50);
    expect(Math.abs(v.x)).toBeLessThan(1e-6);
  });

  it('kollidiert harmlos: wird nicht in die Wand geschoben, verliert Tempo, nimmt keinen Schaden', () => {
    const colliders = [{ x: 300, y: -100, w: 40, h: 200 }, ...borderRects(1000, 1000, 16)];
    const v = createVehicle('a', 100, 0, 0);
    let hits = 0;
    for (let i = 0; i < 300; i++) {
      if (stepVehicle(v, { ...IDLE_VEHICLE_INPUT, throttle: 1 }, 1 / 60, colliders)) hits++;
    }
    expect(hits).toBeGreaterThan(0);
    expect(v.x).toBeLessThan(300);
    // Fahrzeugrumpf (Länge 44) überlappt die Wand nicht
    const front = v.x + Math.cos(v.heading) * (CAR.length / 2);
    expect(front).toBeLessThanOrEqual(300 + 1e-6);
    expect(Object.keys(v).sort()).toEqual(['heading', 'id', 'kind', 'speed', 'x', 'y']); // kein Schadenszustand (kind: Fahrzeugart, F-1)
  });

  it('bleibt bei Volllast in der Kartenbegrenzung (kein Tunneling)', () => {
    const colliders = borderRects(600, 400, 16);
    const v = createVehicle('a', 300, 200, 0.4);
    for (let i = 0; i < 1500; i++) {
      stepVehicle(v, { throttle: 1, steer: Math.sin(i / 40), handbrake: false }, 1 / 30, colliders);
      expect(v.x).toBeGreaterThan(0);
      expect(v.x).toBeLessThan(600);
      expect(v.y).toBeGreaterThan(0);
      expect(v.y).toBeLessThan(400);
    }
    expect(circleOverlapsAny(v.x, v.y, 10, colliders)).toBe(false);
  });
});

describe('Kollisionen bei hoher Geschwindigkeit, engen Ecken und Mehrfachkontakten (GMA-P1-05)', () => {
  const dt = 1 / 60;
  const wall = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });

  it('dünne Wand (2 px) wird bei Höchstgeschwindigkeit nicht durchdrungen', () => {
    const colliders = [wall(500, 0, 2, 400)];
    const v = createVehicle('t', 200, 200, 0);
    v.speed = CAR.maxSpeed;
    for (let i = 0; i < 240; i++) {
      stepVehicle(v, { throttle: 1, steer: 0, handbrake: false }, dt, colliders);
      expect(vehicleOverlapsAny(v.x, v.y, v.heading, colliders), `Schritt ${i}`).toBe(false);
      expect(v.x).toBeLessThan(500);
    }
  });

  it('auch mit großem Zeitschritt (Framezeit-Kappung 0,1 s) bleibt die Karte begrenzt', () => {
    const colliders = [wall(500, 0, 16, 400)];
    const v = createVehicle('t', 400, 200, 0);
    v.speed = CAR.maxSpeed;
    // Der Hauptloop nutzt nie mehr als 1/60 s; hier zur Absicherung bewusst 3 × 1/60.
    for (let i = 0; i < 60; i++) stepVehicle(v, { throttle: 1, steer: 0, handbrake: false }, dt * 3, colliders);
    expect(v.x).toBeLessThan(500);
  });

  it('enge Ecke (zwei Wände im rechten Winkel): Fahrzeug bleibt frei von beiden Wänden und bleibt endlich', () => {
    const colliders = [wall(500, 0, 16, 600), wall(0, 500, 600, 16)]; // Ecke bei (500, 500)
    const v = createVehicle('t', 380, 380, Math.PI / 4);
    v.speed = CAR.maxSpeed;
    let contacts = 0;
    for (let i = 0; i < 300; i++) {
      if (stepVehicle(v, { throttle: 1, steer: i % 40 < 20 ? 0.6 : -0.6, handbrake: false }, dt, colliders)) contacts++;
      expect(Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.speed)).toBe(true);
      expect(vehicleOverlapsAny(v.x, v.y, v.heading, colliders), `Schritt ${i}`).toBe(false);
    }
    expect(contacts).toBeGreaterThan(20); // Szenario berührt die Wände tatsächlich
    expect(v.x).toBeLessThan(500);
    expect(v.y).toBeLessThan(500);
  });

  it('Mehrfachkontakt (Wand + Baum + Wand): kein Eindringen, keine NaN-Werte', () => {
    // Lücken zwischen den Hindernissen sind breiter als das Auto (22 px), Überlappung wäre also vermeidbar.
    const colliders = [wall(500, 0, 16, 460), wall(0, 420, 700, 16), wall(440, 340, 28, 28)];
    const v = createVehicle('t', 360, 350, 0.3);
    v.speed = 200;
    let contacts = 0;
    for (let i = 0; i < 300; i++) {
      if (stepVehicle(v, { throttle: 1, steer: Math.sin(i / 7), handbrake: false }, dt, colliders)) contacts++;
      expect(Number.isFinite(v.x) && Number.isFinite(v.y)).toBe(true);
      expect(vehicleOverlapsAny(v.x, v.y, v.heading, colliders), `Schritt ${i}`).toBe(false);
    }
    expect(contacts).toBeGreaterThan(20);
  });

  it('Spielfigur: enge Ecke und hohe Dauerbewegung ohne Eindringen', () => {
    const colliders = [wall(300, 0, 16, 400), wall(0, 300, 400, 16)];
    const p = { x: 250, y: 250, facing: 0 };
    for (let i = 0; i < 300; i++) {
      stepPlayer(p, 1, 1, dt, colliders);
      expect(circleOverlapsAny(p.x, p.y, PLAYER.radius, colliders), `Schritt ${i}`).toBe(false);
    }
  });
});
