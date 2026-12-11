import { describe, expect, it } from 'vitest';
import { computeZoom } from '../../src/game/camera';
import { GameCore, NO_INPUT, type InputFrame } from '../../src/game/core';
import diedorfTest from '../../src/testing/fixtures/diedorf-test.json';
import { CAR } from '../../src/entities/vehicle';
import type { MapData, Rect } from '../../src/world/types';
import { buildWorldMap } from '../../src/world/worldMap';
import { circleOverlapsAny } from '../../src/world/collision';
import { PLAYER } from '../../src/config';

const make = (): GameCore => new GameCore(buildWorldMap(diedorfTest as MapData));
const frame = (p: Partial<InputFrame>): InputFrame => ({ ...NO_INPUT, ...p });

function nextToCar(core: GameCore): void {
  const v = core.vehicles[0]!;
  core.player.x = v.x;
  core.player.y = v.y - 30;
}

describe('Einsteigen und Aussteigen', () => {
  it('startet zu Fuß ohne Aktionstasten, wenn kein Fahrzeug in der Nähe ist', () => {
    const core = make();
    expect(core.mode).toBe('onFoot');
    expect(core.getContextActions()).toEqual([]);
    core.step(1 / 60, frame({ action1Pressed: true }));
    expect(core.mode).toBe('onFoot');
  });

  it('bietet in Reichweite „Einsteigen“ an und steigt ein', () => {
    const core = make();
    nextToCar(core);
    expect(core.getContextActions()).toEqual([{ slot: 'action1', key: 'L', label: 'Einsteigen', enabled: true }]);
    core.step(1 / 60, frame({ action1Pressed: true }));
    expect(core.mode).toBe('driving');
    expect(core.activeVehicleId).toBe(core.vehicles[0]!.id);
    expect(core.getContextActions().map((a) => a.label)).toEqual(['Beschleunigen', 'Aussteigen']);
  });

  it('steigt außerhalb der Reichweite nicht ein', () => {
    const core = make();
    core.player.x = core.vehicles[0]!.x;
    core.player.y = core.vehicles[0]!.y - 200;
    expect(core.tryEnter()).toBe(false);
  });

  it('Spielfigur folgt im Fahrzeug dem Fahrzeug', () => {
    const core = make();
    nextToCar(core);
    core.tryEnter();
    for (let i = 0; i < 60; i++) core.step(1 / 60, frame({ action2Held: true }));
    const v = core.activeVehicle!;
    expect(v.speed).toBeGreaterThan(0);
    expect(core.player.x).toBe(v.x);
    expect(core.player.y).toBe(v.y);
  });

  it('Aussteigen ist bei hoher Geschwindigkeit gesperrt, danach auf freier Fläche möglich', () => {
    const core = make();
    nextToCar(core);
    core.tryEnter();
    for (let i = 0; i < 90; i++) core.step(1 / 60, frame({ action2Held: true }));
    expect(Math.abs(core.activeVehicle!.speed)).toBeGreaterThan(100);
    expect(core.getContextActions().find((a) => a.slot === 'action1')).toMatchObject({ label: 'Bremsen', enabled: true });
    core.step(1 / 60, frame({ action1Pressed: true }));
    expect(core.mode).toBe('driving');

    for (let i = 0; i < 240 && core.activeVehicle!.speed !== 0; i++) core.step(1 / 60, frame({ action1Held: true }));
    expect(core.canExit()).toBe(true);
    core.step(1 / 60, frame({ action1Pressed: true }));
    expect(core.mode).toBe('onFoot');
    expect(core.activeVehicleId).toBeNull();
    expect(circleOverlapsAny(core.player.x, core.player.y, PLAYER.radius, core.map.colliders)).toBe(false);
  });

  it('Fahrzeug bleibt nach dem Aussteigen stehen und kann erneut benutzt werden', () => {
    const core = make();
    nextToCar(core);
    core.tryEnter();
    expect(core.tryExit()).toBe(true);
    const v = core.vehicles[0]!;
    const before = { x: v.x, y: v.y };
    for (let i = 0; i < 30; i++) core.step(1 / 60, frame({ axisY: -1 }));
    expect({ x: v.x, y: v.y }).toEqual(before);
    expect(core.tryEnter()).toBe(true);
  });

  it('verhindert Aussteigen in Wände hinein (keine freie Position)', () => {
    const core = make();
    const v = core.vehicles[0]!;
    nextToCar(core);
    core.tryEnter();
    // Fahrzeug in eine enge Lücke zwingen: alle Austiegspositionen blockieren
    const original = core.map.colliders.slice();
    core.map.colliders.push({ x: v.x - 200, y: v.y - 200, w: 400, h: 400 });
    expect(core.findExitPosition(v)).toBeNull();
    expect(core.tryExit()).toBe(false);
    expect(core.mode).toBe('driving');
    core.map.colliders.length = 0;
    core.map.colliders.push(...original);
  });
});

describe('Steuerung über gemeinsame Eingabe', () => {
  it('Achse bewegt zu Fuß; im Fahrzeug lenkt steer, P beschleunigt, L bremst', () => {
    const core = make();
    const x0 = core.player.x;
    core.step(0.1, frame({ axisX: 1 }));
    expect(core.player.x).toBeGreaterThan(x0);

    const car = make();
    nextToCar(car);
    car.tryEnter();
    car.step(0.5, frame({ action2Held: true }));
    expect(car.activeVehicle!.speed).toBeGreaterThan(0);
    const h0 = car.activeVehicle!.heading;
    for (let i = 0; i < 30; i++) car.step(1 / 60, frame({ action2Held: true, steer: 1 }));
    expect(car.activeVehicle!.heading).toBeGreaterThan(h0);
    for (let i = 0; i < 120; i++) car.step(1 / 60, frame({ action1Held: true }));
    expect(car.activeVehicle!.speed).toBe(0);
  });

  it('Spielfigur durchdringt Gebäude der Testkarte nicht', () => {
    const core = make();
    const b = core.map.data.buildings[0]!;
    core.player.x = b.x + b.w / 2;
    core.player.y = b.y - 40;
    for (let i = 0; i < 120; i++) core.step(1 / 60, frame({ axisY: 1 }));
    expect(core.player.y).toBeLessThanOrEqual(b.y - PLAYER.radius + 1e-6);
  });
});

describe('Kamerazoom', () => {
  it('ist fest je Höhe, gerundet und begrenzt', () => {
    expect(computeZoom(720)).toBe(2);
    expect(computeZoom(820)).toBe(2.25);
    expect(computeZoom(1080)).toBe(3);
    expect(computeZoom(10)).toBe(0.5);
    expect(computeZoom(100000)).toBe(4);
    expect(computeZoom(0)).toBe(1);
    expect(computeZoom(Number.NaN)).toBe(1);
  });
});

describe('Einsteigen durch Hindernisse (GMA-P1-03)', () => {
  /** Eigene Karte: Testkarte mit frei platzierbaren Fahrzeugen und Hindernissen. */
  const custom = (opts: { vehicle?: { x: number; y: number; heading: number }; obstacles?: Rect[] }): GameCore => {
    const data: MapData = {
      ...structuredClone(diedorfTest as MapData),
      buildings: [],
      obstacles: (opts.obstacles ?? []).map((r) => ({ ...r, kind: 'fence' as const })),
      vehicles: [{ id: 'car', type: 'car', ...(opts.vehicle ?? { x: 400, y: 400, heading: 0 }) }],
      spawn: { x: 100, y: 100 },
    };
    return new GameCore(buildWorldMap(data));
  };

  it('Regression aus dem Review: Zaun zwischen Spielfigur (1060, 878) und Fahrzeug (1060, 849) verhindert das Einsteigen', () => {
    // Originalsituation der Testkarte: Zaun (1000,860,120×8), Fahrzeug darüber, Spielfigur darunter.
    const c = custom({
      vehicle: { x: 1060, y: 849, heading: 0 },
      obstacles: [{ x: 1000, y: 860, w: 120, h: 8 }],
    });
    c.player.x = 1060;
    c.player.y = 878;
    expect(Math.hypot(c.vehicles[0]!.x - c.player.x, c.vehicles[0]!.y - c.player.y)).toBeLessThan(44);
    expect(c.canEnterVehicle(c.vehicles[0]!)).toBe(false);
    expect(c.nearbyVehicle()).toBeNull();
    expect(c.getContextActions()).toEqual([]);
    expect(c.tryEnter()).toBe(false);
    expect(c.mode).toBe('onFoot');
  });

  it('dieselbe Situation ohne Zaun: freier Fahrzeugzugang erlaubt das Einsteigen', () => {
    const c = custom({ vehicle: { x: 1060, y: 849, heading: 0 } });
    c.player.x = 1060;
    c.player.y = 878;
    expect(c.canEnterVehicle(c.vehicles[0]!)).toBe(true);
    expect(c.tryEnter()).toBe(true);
    expect(c.mode).toBe('driving');
  });

  it('Zugang von der freien Seite bleibt möglich, wenn nur die andere Seite durch einen Zaun getrennt ist', () => {
    const c = custom({
      vehicle: { x: 1060, y: 849, heading: 0 },
      obstacles: [{ x: 1000, y: 860, w: 120, h: 8 }],
    });
    c.player.x = 1060;
    c.player.y = 849 - 30; // oberhalb, vom Zaun abgewandt
    expect(c.tryEnter()).toBe(true);
  });

  it('dünne Wand zwischen Fahrzeug und freiem Zugangspunkt: kein Einsteigen von der abgewandten Seite', () => {
    const c = custom({
      vehicle: { x: 400, y: 400, heading: 0 },
      obstacles: [{ x: 370, y: 413, w: 60, h: 2 }], // 2 px dünn, direkt unter dem Auto (Auto reicht bis y=411)
    });
    c.player.x = 400;
    c.player.y = 428;
    expect(c.canEnterVehicle(c.vehicles[0]!)).toBe(false);
    // Von der freien Seite (oben) geht es.
    c.player.y = 370;
    expect(c.canEnterVehicle(c.vehicles[0]!)).toBe(true);
  });
});

describe('Aussteigen: Zielposition, Erreichbarkeit und Ausweichseite (GMA-P1-03)', () => {
  const base = (): MapData => ({
    ...structuredClone(diedorfTest as MapData),
    buildings: [],
    obstacles: [],
    vehicles: [{ id: 'car', type: 'car', x: 800, y: 600, heading: 0 }],
  });
  /** Steigt auf freier Karte ein; Hindernisse werden danach ergänzt (so bleibt der Einstieg unabhängig). */
  const drive = (data: MapData = base()): GameCore => {
    const core = new GameCore(buildWorldMap(data));
    core.player.x = 800;
    core.player.y = core.vehicles[0]!.y - 30;
    expect(core.tryEnter()).toBe(true);
    return core;
  };
  const block = (core: GameCore, ...rects: Rect[]): void => void core.map.colliders.push(...rects);
  const side = CAR.width / 2 + PLAYER.radius + 4; // 23

  it('bevorzugt die erste Seite (bei Blick nach Osten: unterhalb)', () => {
    const core = drive();
    expect(core.findExitPosition(core.activeVehicle!)).toEqual({ x: 800, y: 600 + side });
    expect(core.tryExit()).toBe(true);
    expect(core.player.y).toBeCloseTo(600 + side);
  });

  it('blockierte bevorzugte Seite: weicht auf die gegenüberliegende Seite aus', () => {
    const core = drive();
    block(core, { x: 780, y: 620, w: 40, h: 6 }); // direkt unterhalb des Autos
    expect(core.findExitPosition(core.activeVehicle!)).toEqual({ x: 800, y: 600 - side });
    expect(core.canExit()).toBe(true);
    expect(core.tryExit()).toBe(true);
    expect(core.mode).toBe('onFoot');
    expect(circleOverlapsAny(core.player.x, core.player.y, PLAYER.radius, core.map.colliders)).toBe(false);
  });

  it('freie Zielposition hinter einer dünnen Wand zählt nicht: Erreichbarkeit wird geprüft', () => {
    const core = drive();
    block(core, { x: 760, y: 612, w: 80, h: 2 }); // 2 px dünn, zwischen Auto (bis y=611) und Zielposition
    const blockedSide = { x: 800, y: 600 + side };
    expect(circleOverlapsAny(blockedSide.x, blockedSide.y, PLAYER.radius, core.map.colliders)).toBe(false); // Ziel selbst frei
    expect(core.findExitPosition(core.activeVehicle!)).toEqual({ x: 800, y: 600 - side });
  });

  it('weicht nach hinten aus, wenn beide Seiten blockiert sind', () => {
    const core = drive();
    block(core, { x: 770, y: 620, w: 60, h: 6 }, { x: 770, y: 574, w: 60, h: 6 });
    const pos = core.findExitPosition(core.activeVehicle!)!;
    expect(pos.x).toBeLessThan(800);
    expect(pos.y).toBeCloseTo(600);
    expect(core.tryExit()).toBe(true);
  });

  it('vollständig blockierter Ausstieg: Aussteigen scheitert, Modus und Position bleiben unverändert', () => {
    const core = drive();
    block(
      core,
      { x: 760, y: 614, w: 80, h: 10 }, // unten
      { x: 760, y: 576, w: 80, h: 10 }, // oben
      { x: 760, y: 586, w: 6, h: 28 }, // hinten
      { x: 834, y: 586, w: 6, h: 28 }, // vorn
    );
    expect(core.findExitPosition(core.activeVehicle!)).toBeNull();
    expect(core.canExit()).toBe(false);
    const before = { x: core.player.x, y: core.player.y };
    expect(core.tryExit()).toBe(false);
    expect(core.mode).toBe('driving');
    expect(core.activeVehicleId).toBe('car');
    expect({ x: core.player.x, y: core.player.y }).toEqual(before);
    expect(core.getContextActions().find((a) => a.slot === 'action1')).toMatchObject({ label: 'Aussteigen', enabled: false });
  });

  it('Aussteigen nahe dem Kartenrand: Randstreifen blockiert, die andere Seite wird gewählt', () => {
    const data = base();
    data.vehicles = [{ id: 'car', type: 'car', x: 800, y: data.height - 14, heading: 0 }]; // Unterkante 3 px vor dem Rand
    const core = drive(data);
    const v = core.activeVehicle!;
    const pos = core.findExitPosition(v)!;
    expect(pos.y).toBeLessThan(v.y); // untere (bevorzugte) Seite liegt im Randstreifen
    expect(core.tryExit()).toBe(true);
    expect(core.player.y).toBeLessThanOrEqual(data.height - PLAYER.radius);
    expect(circleOverlapsAny(core.player.x, core.player.y, PLAYER.radius, core.map.colliders)).toBe(false);
  });
});

describe('Fahrzeugsteuerung L/P (GAME-02)', () => {
  const drive = (): GameCore => {
    const core = make();
    nextToCar(core);
    core.step(1 / 60, frame({ action1Pressed: true }));
    expect(core.mode).toBe('driving');
    return core;
  };
  const run = (core: GameCore, n: number, f: Partial<InputFrame>): void => {
    for (let i = 0; i < n; i++) core.step(1 / 60, frame(f));
  };
  const lower = (core: GameCore) => core.getContextActions().find((a) => a.slot === 'action1');
  const upper = (core: GameCore) => core.getContextActions().find((a) => a.slot === 'action2');

  it('zu Fuß unverändert: Achse bewegt, P/L-Halten und steer ohne Wirkung', () => {
    const core = make();
    const { x, y } = core.player;
    core.step(0.1, frame({ axisX: 1 }));
    expect(core.player.x).toBeGreaterThan(x);
    const a = { x: core.player.x, y: core.player.y };
    run(core, 20, { action2Held: true, action1Held: true, steer: 1 });
    expect(core.player).toMatchObject(a);
    expect(y).toBe(core.player.y);
  });

  it('vertikale Achse beschleunigt oder bremst im Fahrzeug nicht', () => {
    const core = drive();
    run(core, 60, { axisY: -1 });
    expect(core.activeVehicle!.speed).toBe(0);
    run(core, 60, { action2Held: true });
    const v = core.activeVehicle!.speed;
    expect(v).toBeGreaterThan(100);
    run(core, 10, { action2Held: true, axisY: 1 });
    expect(core.activeVehicle!.speed).toBeGreaterThanOrEqual(v);
  });

  it('P beschleunigt, Loslassen beendet die Beschleunigung (Ausrollen)', () => {
    const core = drive();
    run(core, 30, { action2Held: true });
    const v = core.activeVehicle!.speed;
    expect(v).toBeGreaterThan(0);
    run(core, 30, {});
    expect(core.activeVehicle!.speed).toBeLessThan(v);
  });

  it('Lenken ist proportional, nur in Fahrt und neutral ohne Eingabe', () => {
    const turn = (steer: number): number => {
      const core = drive();
      run(core, 40, { action2Held: true });
      const h0 = core.activeVehicle!.heading;
      run(core, 30, { action2Held: true, steer });
      return core.activeVehicle!.heading - h0;
    };
    expect(turn(1)).toBeGreaterThan(turn(0.5) * 1.8);
    expect(turn(0.5)).toBeGreaterThan(0);
    expect(turn(-1)).toBeLessThan(0);
    expect(turn(0)).toBeCloseTo(0, 10);
  });

  it('Lenken und Beschleunigen gleichzeitig; Lenken und Bremsen gleichzeitig', () => {
    const core = drive();
    run(core, 30, { action2Held: true, steer: 1 });
    expect(core.activeVehicle!.speed).toBeGreaterThan(0);
    expect(core.activeVehicle!.heading).toBeGreaterThan(0);
    const h = core.activeVehicle!.heading;
    const s = core.activeVehicle!.speed;
    run(core, 10, { action1Held: true, steer: -1 });
    expect(core.activeVehicle!.speed).toBeLessThan(s);
    expect(core.activeVehicle!.heading).toBeLessThan(h);
  });

  it('Bremse hat Vorrang vor Gas', () => {
    const core = drive();
    run(core, 60, { action2Held: true });
    run(core, 240, { action2Held: true, action1Held: true });
    expect(core.activeVehicle!.speed).toBe(0);
  });

  it('untere Taste: Bremsen in Fahrt, Aussteigen im Stillstand; obere Taste immer Beschleunigen', () => {
    const core = drive();
    expect(lower(core)).toMatchObject({ key: 'L', label: 'Aussteigen', enabled: true });
    expect(upper(core)).toMatchObject({ key: 'P', label: 'Beschleunigen', enabled: true });
    run(core, 90, { action2Held: true });
    expect(lower(core)).toMatchObject({ key: 'L', label: 'Bremsen', enabled: true });
    expect(upper(core)).toMatchObject({ key: 'P', label: 'Beschleunigen' });
  });

  it('Beschriftung wechselt beim Bremsen genau einmal von Bremsen zu Aussteigen (kein Flackern)', () => {
    const core = drive();
    run(core, 120, { action2Held: true });
    const labels: string[] = [];
    for (let i = 0; i < 200; i++) {
      core.step(1 / 60, frame({ action1Held: true }));
      labels.push(lower(core)!.label);
    }
    const changes = labels.filter((l, i) => i > 0 && l !== labels[i - 1]).length;
    expect(changes).toBe(1);
    expect(labels[0]).toBe('Bremsen');
    expect(labels.at(-1)).toBe('Aussteigen');
  });

  it('gehaltene Bremse bis zum Stillstand steigt nie aus; erst eine neue Betätigung (Flanke)', () => {
    const core = drive();
    run(core, 120, { action2Held: true });
    // Druck der Bremse in voller Fahrt: Flanke wird verbraucht, Ausstieg gesperrt.
    core.step(1 / 60, frame({ action1Pressed: true, action1Held: true }));
    expect(core.mode).toBe('driving');
    run(core, 400, { action1Held: true });
    expect(core.activeVehicle!.speed).toBe(0);
    expect(core.mode).toBe('driving'); // gehalten, kein Ausstieg
    core.step(1 / 60, frame({ action1Pressed: true, action1Held: true }));
    expect(core.mode).toBe('onFoot');
  });
});

describe('R01 (P1.5.1): Aussteigen nur bei tatsächlichem Stillstand (speed === 0)', () => {
  const drive = (): GameCore => {
    const core = make();
    nextToCar(core);
    core.step(1 / 60, frame({ action1Pressed: true }));
    expect(core.mode).toBe('driving');
    return core;
  };
  const lower = (core: GameCore) => core.getContextActions().find((a) => a.slot === 'action1')!;

  it.each([59.8, 50, 1, 1e-9, -1e-9, -30])('Restgeschwindigkeit %s px/s: „Bremsen“, L-Druck steigt nicht aus', (speed) => {
    const core = drive();
    core.activeVehicle!.speed = speed;
    expect(core.isStopped()).toBe(false);
    expect(core.canExit()).toBe(false);
    expect(lower(core)).toMatchObject({ label: 'Bremsen', enabled: true });
    expect(core.tryExit()).toBe(false);
    core.step(1 / 60, frame({ action1Pressed: true, action1Held: true }));
    expect(core.mode).toBe('driving');
  });

  it('exakter Stillstand: „Aussteigen“ und sicherer Ausstieg durch neuen Druck', () => {
    const core = drive();
    expect(core.activeVehicle!.speed).toBe(0);
    expect(core.isStopped()).toBe(true);
    expect(lower(core)).toMatchObject({ label: 'Aussteigen', enabled: true });
    core.step(1 / 60, frame({ action1Pressed: true }));
    expect(core.mode).toBe('onFoot');
    expect(circleOverlapsAny(core.player.x, core.player.y, PLAYER.radius, core.map.colliders)).toBe(false);
  });

  it('Beschriftung und Berechtigung teilen sich dieselbe Bedingung (in jedem Schritt des Ausrollens und Bremsens)', () => {
    for (const braking of [false, true]) {
      const core = drive();
      for (let i = 0; i < 120; i++) core.step(1 / 60, frame({ action2Held: true }));
      let stopped = false;
      for (let i = 0; i < 400 && !stopped; i++) {
        core.step(1 / 60, frame({ action1Held: braking }));
        const stoppedNow = core.activeVehicle!.speed === 0;
        expect(lower(core).label).toBe(stoppedNow ? 'Aussteigen' : 'Bremsen');
        expect(core.canExit()).toBe(stoppedNow);
        stopped = stoppedNow;
      }
      expect(stopped).toBe(true);
    }
  });

  it('Ausrollen und Bremsen erreichen exakt 0 (Voraussetzung für speed === 0)', () => {
    for (const braking of [false, true]) {
      const core = drive();
      for (let i = 0; i < 120; i++) core.step(1 / 60, frame({ action2Held: true }));
      for (let i = 0; i < 400; i++) core.step(1 / 60, frame({ action1Held: braking }));
      expect(core.activeVehicle!.speed).toBe(0);
    }
  });

  it('gehaltene Bremse bis zum Stillstand steigt nicht aus; erst ein neuer Druck im Stillstand', () => {
    const core = drive();
    for (let i = 0; i < 120; i++) core.step(1 / 60, frame({ action2Held: true }));
    core.step(1 / 60, frame({ action1Pressed: true, action1Held: true })); // Druck in Fahrt
    for (let i = 0; i < 400; i++) core.step(1 / 60, frame({ action1Held: true }));
    expect(core.activeVehicle!.speed).toBe(0);
    expect(core.mode).toBe('driving');
    core.step(1 / 60, frame({ action1Pressed: true, action1Held: true }));
    expect(core.mode).toBe('onFoot');
  });
});

describe('R04 (P1.5.1): kein unbeabsichtigtes Anfahren beim Einsteigen', () => {
  const nearCar = (): GameCore => {
    const core = make();
    nextToCar(core);
    return core;
  };
  const speed = (core: GameCore): number => core.activeVehicle!.speed;

  it('P zu Fuß gehalten, Einsteigen mit L: das Fahrzeug bleibt im Einstiegsschritt und danach stehen', () => {
    const core = nearCar();
    core.step(1 / 60, frame({ action2Held: true })); // zu Fuß: P ohne Wirkung
    core.step(1 / 60, frame({ action1Pressed: true, action2Held: true })); // Einsteigen bei gehaltenem P
    expect(core.mode).toBe('driving');
    expect(speed(core)).toBe(0);
    for (let i = 0; i < 120; i++) core.step(1 / 60, frame({ action2Held: true }));
    expect(speed(core)).toBe(0);
  });

  it('nach vollständigem Loslassen und erneutem Drücken beschleunigt das Fahrzeug', () => {
    const core = nearCar();
    core.step(1 / 60, frame({ action1Pressed: true, action2Held: true }));
    for (let i = 0; i < 30; i++) core.step(1 / 60, frame({ action2Held: true }));
    expect(speed(core)).toBe(0);
    core.step(1 / 60, frame({})); // losgelassen
    expect(speed(core)).toBe(0);
    for (let i = 0; i < 30; i++) core.step(1 / 60, frame({ action2Held: true })); // bewusster neuer Druck
    expect(speed(core)).toBeGreaterThan(50);
  });

  it('reguläres Einsteigen ohne P und anschließendes Beschleunigen funktionieren; P im selben Schritt nach dem Einsteigen nicht nötig', () => {
    const core = nearCar();
    core.step(1 / 60, frame({ action1Pressed: true }));
    expect(speed(core)).toBe(0);
    core.step(1 / 60, frame({ action2Held: true }));
    expect(speed(core)).toBeGreaterThan(0);
  });

  it('die Sperre gilt je Einsteigen: nach Aussteigen und erneutem Einsteigen mit gehaltenem P wieder gesperrt', () => {
    const core = nearCar();
    core.step(1 / 60, frame({ action1Pressed: true }));
    core.step(1 / 60, frame({ action1Pressed: true })); // Aussteigen (Stillstand)
    expect(core.mode).toBe('onFoot');
    core.step(1 / 60, frame({ action1Pressed: true, action2Held: true }));
    expect(core.mode).toBe('driving');
    for (let i = 0; i < 30; i++) core.step(1 / 60, frame({ action2Held: true }));
    expect(speed(core)).toBe(0);
  });
});

