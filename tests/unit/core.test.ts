import { describe, expect, it } from 'vitest';
import { EXIT_MAX_SPEED } from '../../src/config';
import { computeZoom } from '../../src/game/camera';
import { GameCore, NO_INPUT, type InputFrame } from '../../src/game/core';
import diedorfTest from '../../src/world/maps/diedorf-test.json';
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
    expect(core.getContextActions()).toEqual([{ slot: 'action1', key: 'E', label: 'Einsteigen', enabled: true }]);
    core.step(1 / 60, frame({ action1Pressed: true }));
    expect(core.mode).toBe('driving');
    expect(core.activeVehicleId).toBe(core.vehicles[0]!.id);
    expect(core.getContextActions().map((a) => a.label)).toEqual(['Aussteigen', 'Handbremse']);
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
    for (let i = 0; i < 60; i++) core.step(1 / 60, frame({ axisY: -1 }));
    const v = core.activeVehicle!;
    expect(v.speed).toBeGreaterThan(0);
    expect(core.player.x).toBe(v.x);
    expect(core.player.y).toBe(v.y);
  });

  it('Aussteigen ist bei hoher Geschwindigkeit gesperrt, danach auf freier Fläche möglich', () => {
    const core = make();
    nextToCar(core);
    core.tryEnter();
    for (let i = 0; i < 90; i++) core.step(1 / 60, frame({ axisY: -1 }));
    expect(Math.abs(core.activeVehicle!.speed)).toBeGreaterThan(EXIT_MAX_SPEED);
    expect(core.getContextActions()[0]).toMatchObject({ label: 'Aussteigen', enabled: false });
    core.step(1 / 60, frame({ action1Pressed: true }));
    expect(core.mode).toBe('driving');

    for (let i = 0; i < 240 && Math.abs(core.activeVehicle!.speed) > 1; i++) core.step(1 / 60, frame({ action2Held: true }));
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
  it('derselbe Achsenwert bewegt zu Fuß und steuert im Fahrzeug (Gas/Lenkung)', () => {
    const core = make();
    const x0 = core.player.x;
    core.step(0.1, frame({ axisX: 1 }));
    expect(core.player.x).toBeGreaterThan(x0);

    const car = make();
    nextToCar(car);
    car.tryEnter();
    car.step(0.5, frame({ axisY: -1 }));
    expect(car.activeVehicle!.speed).toBeGreaterThan(0);
    const h0 = car.activeVehicle!.heading;
    for (let i = 0; i < 30; i++) car.step(1 / 60, frame({ axisY: -1, axisX: 1 }));
    expect(car.activeVehicle!.heading).toBeGreaterThan(h0);
    for (let i = 0; i < 120; i++) car.step(1 / 60, frame({ axisY: 1 }));
    expect(car.activeVehicle!.speed).toBeLessThanOrEqual(0);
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
    expect(core.getContextActions()[0]).toMatchObject({ label: 'Aussteigen', enabled: false });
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
