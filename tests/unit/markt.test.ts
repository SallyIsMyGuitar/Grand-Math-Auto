import { describe, expect, it } from 'vitest';
import { GameCore, NO_INPUT, PROVIDER_ACTION_LABEL, type InputFrame } from '../../src/game/core';
import { MARKT_VERKAEUFER, VERKAEUFER_ABSTAND, VERKAEUFER_RADIUS, marktVerkaeufer } from '../../src/markt/verkaeufer';
import { marktMissionRecipes } from '../../src/missions/marktRecipes';
import { MissionController } from '../../src/missions';
import { getGenerator } from '../../src/math/registry';
import { MARKET_VISITORS, PEDESTRIAN_COUNT, PEDESTRIAN_RADIUS } from '../../src/traffic/pedestrians';
import { MAP_REGISTRY } from '../../src/world/maps';
import { circleOverlapsAny, segmentClear } from '../../src/world/collision';
import { PLAYER } from '../../src/config';

const DT = 1 / 60;
const frame = (p: Partial<InputFrame>): InputFrame => ({ ...NO_INPUT, ...p });
const zahlenheim = () => MAP_REGISTRY.find((e) => e.key === 'zahlenheim')!.load();
const map = zahlenheim();
const markt = map.spec!.plazas!.find((p) => p.id === 'markt')!.rect;

describe('LW-7 Marktverkäufer', () => {
  const vendors = marktVerkaeufer(map.spec, map.data.providers, map.playerColliders);

  it('sechs Verkäuferinnen und Verkäufer, je einer vor einem Stand, auf dem Marktplatz und frei', () => {
    expect(vendors.map((v) => v.provider.id)).toEqual(MARKT_VERKAEUFER.map((v) => v.id));
    for (const { provider: p } of vendors) {
      expect(p.kind).toBe('npc');
      expect(p.x).toBeGreaterThan(markt.x);
      expect(p.x).toBeLessThan(markt.x + markt.w);
      expect(p.y).toBeGreaterThan(markt.y);
      expect(p.y).toBeLessThan(markt.y + markt.h);
      expect(circleOverlapsAny(p.x, p.y, VERKAEUFER_RADIUS, map.playerColliders)).toBe(false);
    }
    // Abstand zu den Lehrkräften und untereinander.
    const andere = [...map.data.providers, ...vendors.map((v) => v.provider)];
    for (const { provider: p } of vendors) {
      for (const a of andere) if (a !== p) expect(Math.hypot(a.x - p.x, a.y - p.y)).toBeGreaterThanOrEqual(VERKAEUFER_ABSTAND);
    }
    // Der Spielerstart bleibt frei.
    for (const { provider: p } of vendors) expect(Math.hypot(p.x - map.data.spawn.x, p.y - map.data.spawn.y)).toBeGreaterThan(VERKAEUFER_RADIUS + PLAYER.radius + 20);
  });

  it('nicht in den Kartenanbietern (Minimap), aber ansprechbar: Dialog mit Begrüßung und Auftrag (L-F1)', () => {
    const core = new GameCore(zahlenheim());
    expect(core.providers.some((p) => p.id.startsWith('markt-'))).toBe(false);
    const missions = new MissionController();
    for (const { provider: v } of core.marketVendors) {
      // Von einem freien Punkt neben der Person aus ansprechen (Richtung Platzmitte zuerst).
      const d = VERKAEUFER_RADIUS + PLAYER.radius + 4;
      const mitte = Math.atan2(markt.y + markt.h / 2 - v.y, markt.x + markt.w / 2 - v.x);
      const spot = Array.from({ length: 16 }, (_, k) => mitte + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 8))
        .map((a) => ({ x: v.x + Math.cos(a) * d, y: v.y + Math.sin(a) * d }))
        .find((q) => !circleOverlapsAny(q.x, q.y, PLAYER.radius, map.playerColliders) && segmentClear(q, v, PLAYER.radius, map.playerColliders))!;
      core.player.x = spot.x;
      core.player.y = spot.y;
      const t = core.getInteractionTarget();
      expect(t?.kind === 'provider' && t.provider.id).toBe(v.id);
      expect(core.getContextActions()[0]?.label).toBe(PROVIDER_ACTION_LABEL.npc);
      core.step(DT, frame({ action1Pressed: true }));
      const req = core.takeInteraction()!;
      expect(req.provider.greeting).toBe(MARKT_VERKAEUFER.find((m) => m.id === v.id)!.greeting);
      const rezept = marktMissionRecipes.find((r) => r.providerId === v.id)!;
      expect(missions.getOffer(v.id)?.title).toBe(rezept.title);
    }
  });

  it('Spielfigur läuft nicht durch eine Verkäuferin', () => {
    const core = new GameCore(zahlenheim());
    const v = core.marketVendors[0]!.provider;
    core.player.x = v.x;
    core.player.y = v.y + 40;
    for (let i = 0; i < 90; i++) core.step(DT, frame({ axisY: -1 }));
    expect(Math.hypot(core.player.x - v.x, core.player.y - v.y)).toBeGreaterThanOrEqual(VERKAEUFER_RADIUS + PLAYER.radius - 0.5);
  });

  it('Rezepte: je Verkäufer eines, Stufe 1, Generatorniveau 1, vorhandene Generatoren, ohne Stern, angeboten', () => {
    expect(marktMissionRecipes.map((r) => r.providerId)).toEqual(MARKT_VERKAEUFER.map((v) => v.id));
    for (const r of marktMissionRecipes) {
      expect(r.offered).toBe(true);
      expect(r.awardsStar).toBe(false);
      expect(r.stage).toBe(1);
      for (const e of r.pool) {
        expect(e.generatorLevel).toBe(1);
        expect(() => getGenerator(e.generatorId)).not.toThrow();
      }
    }
  });
});

describe('LW-7 Marktbesucher', () => {
  it('20 zusätzliche Besucher auf dem Marktplatz; keiner steht in einer Verkäuferin, auch nach zwei Minuten', () => {
    const core = new GameCore(zahlenheim(), { traffic: true, trafficSeed: 'lw7' });
    const people = core.pedestrians!.people;
    expect(people).toHaveLength(PEDESTRIAN_COUNT.sidewalk + PEDESTRIAN_COUNT.plaza + MARKET_VISITORS);
    const aufMarkt = (): number => people.filter((p) => p.x > markt.x && p.x < markt.x + markt.w && p.y > markt.y && p.y < markt.y + markt.h).length;
    expect(aufMarkt()).toBeGreaterThanOrEqual(MARKET_VISITORS);
    const vendors = core.marketVendors.map((v) => v.provider);
    for (let i = 0; i < 120 * 60; i++) {
      core.step(DT, NO_INPUT);
      if (i % 30 !== 0) continue;
      for (const p of people) for (const v of vendors) expect(Math.hypot(p.x - v.x, p.y - v.y)).toBeGreaterThan(VERKAEUFER_RADIUS + PEDESTRIAN_RADIUS - 0.5);
    }
    expect(aufMarkt()).toBeGreaterThanOrEqual(MARKET_VISITORS);
  });
});
