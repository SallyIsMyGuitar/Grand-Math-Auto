import { describe, expect, it } from 'vitest';
import { EXIT_MAX_SPEED } from '../../src/config';
import { computeZoom } from '../../src/game/camera';
import { GameCore, NO_INPUT, type InputFrame } from '../../src/game/core';
import diedorfTest from '../../src/world/maps/diedorf-test.json';
import type { MapData } from '../../src/world/types';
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
