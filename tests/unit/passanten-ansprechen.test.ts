import { describe, expect, it } from 'vitest';
import { GameCore, NO_INPUT, PROVIDER_ACTION_LABEL, TALK_HOLD_SECONDS, type InputFrame } from '../../src/game/core';
import { PEDESTRIAN_RADIUS } from '../../src/traffic/pedestrians';
import { MAP_REGISTRY } from '../../src/world/maps';
import { PLAYER } from '../../src/config';

const DT = 1 / 60;
const frame = (p: Partial<InputFrame>): InputFrame => ({ ...NO_INPUT, ...p });
const zahlenheim = () => MAP_REGISTRY.find((e) => e.key === 'zahlenheim')!.load();

/** Stellt die Spielfigur direkt neben die Person (auf der ihr abgewandten Seite des nächsten freien Punkts). */
function nebenDiePerson(core: GameCore, x: number, y: number): void {
  const d = PEDESTRIAN_RADIUS + PLAYER.radius + 2;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    core.player.x = x + Math.cos(a) * d;
    core.player.y = y + Math.sin(a) * d;
    const t = core.getInteractionTarget();
    if (t?.kind === 'provider' && t.provider.kind === 'passant') return;
  }
}

describe('LW-6 Fußgänger und Fußballer ansprechbar', () => {
  it('Fußgänger: Taste „Sprechen“, Dialog mit seinem Satz, danach bleibt er kurz stehen und schaut zur Spielfigur', () => {
    const core = new GameCore(zahlenheim(), { traffic: true, trafficSeed: 'lw6' });
    for (let i = 0; i < 120; i++) core.step(DT, NO_INPUT);
    const sim = core.pedestrians!;
    const person = sim.people.find((p) => p.mode === 'sidewalk')!;
    nebenDiePerson(core, person.x, person.y);
    const target = core.getInteractionTarget();
    expect(target?.kind).toBe('provider');
    if (target?.kind !== 'provider') return;
    expect(target.provider.kind).toBe('passant');
    expect(core.getContextActions()).toEqual([{ slot: 'action1', key: 'L', label: PROVIDER_ACTION_LABEL.passant, enabled: true }]);
    const angesprochen = sim.people.find((p) => `passant:${p.id}` === target.provider.id)!;
    core.step(DT, frame({ action1Pressed: true }));
    const request = core.takeInteraction()!;
    expect(request.provider.greeting).toBe(core.gespraeche.fussgaenger(angesprochen.id).saetze[0]);
    expect(request.provider.displayName).toBe(core.gespraeche.fussgaenger(angesprochen.id).name);
    expect(request.firstDiscovery).toBe(false);
    const { x, y } = angesprochen;
    const blick = Math.atan2(core.player.y - y, core.player.x - x);
    for (let t = 0; t < TALK_HOLD_SECONDS - 0.1; t += DT) core.step(DT, NO_INPUT);
    expect(Math.hypot(angesprochen.x - x, angesprochen.y - y)).toBe(0);
    expect(angesprochen.facing).toBeCloseTo(blick, 6);
    // Danach geht die Person weiter (ggf. erst nach Umkehr, weil die Spielfigur im Weg steht).
    core.player.x += 400;
    for (let t = 0; t < 3; t += DT) core.step(DT, NO_INPUT);
    expect(Math.hypot(angesprochen.x - x, angesprochen.y - y)).toBeGreaterThan(5);
  });

  it('Fußballer: eigener Satz, Name nach Mannschaft; das Spiel läuft weiter', () => {
    const core = new GameCore(zahlenheim(), { traffic: true, trafficSeed: 'lw6' });
    for (let i = 0; i < 60; i++) core.step(DT, NO_INPUT);
    const ball = core.football!;
    const spieler = ball.players.find((p) => !p.keeper && p.team === 1)!;
    nebenDiePerson(core, spieler.x, spieler.y);
    core.step(DT, frame({ action1Pressed: true }));
    const request = core.takeInteraction();
    expect(request?.provider.kind).toBe('passant');
    const angesprochen = ball.players.find((p) => `fussball:${p.id}` === request!.provider.id)!;
    expect(request!.provider.greeting).toBe(core.gespraeche.fussballSatz(ball.players.indexOf(angesprochen)));
    expect(request!.provider.displayName).toMatch(/^(Torwart, )?Team (Blau|Hell)$/);
    expect(angesprochen.talk).toBeGreaterThan(0);
    const vorher = { ...ball.ball };
    for (let t = 0; t < 1; t += DT) core.step(DT, NO_INPUT);
    const andere = ball.players.filter((p) => p !== angesprochen);
    expect(andere.some((p) => p.moving) || ball.ball.x !== vorher.x).toBe(true);
  });

  it('Personen stehen nie in den Kartendaten; im Fahrzeug ist keine Person ansprechbar', () => {
    const core = new GameCore(zahlenheim(), { traffic: true, trafficSeed: 'lw6' });
    expect(core.providers.every((p) => p.kind !== 'passant')).toBe(true);
    core.mode = 'driving';
    expect(core.getInteractionTarget()).toBeNull();
  });
});
