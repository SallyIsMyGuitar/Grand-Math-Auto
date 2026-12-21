// W3-6: Standseilbahn am Achsenburger Burgberg: gegenläufige Wagen, Mitfahrt ohne Steuerung, erreichbare Bahnsteige.
import { describe, expect, it } from 'vitest';
import { PLAYER } from '../../src/config';
import { GameCore, NO_INPUT } from '../../src/game/core';
import { SEILBAHN_HALT, SeilbahnSim, type Station } from '../../src/leben/seilbahn';
import { buildPedestrianGrid, pedestrianCanStandAt, pedestrianReach } from '../../src/world/analysis/pedestrian';
import { circleOverlapsAny } from '../../src/world/collision';
import { loadWorld } from '../../src/world/loadWorld';
import { buildAchsenburgSpec } from '../../src/world/maps/achsenburg';
import { buildWurzelburgSpec } from '../../src/world/maps/wurzelburg';

const DT = 1 / 60;
const map = loadWorld(buildAchsenburgSpec());
const NACH_OSTEN = { ...NO_INPUT, axisX: 1 };

function amBahnsteig(s: Station): GameCore {
  const core = new GameCore(map);
  Object.assign(core.player, core.seilbahn!.bahnsteig(s));
  return core;
}

describe('Standseilbahn', () => {
  it('nur Achsenburg hat eine Standseilbahn', () => {
    expect(new GameCore(map).seilbahn).not.toBeNull();
    expect(new GameCore(loadWorld(buildWurzelburgSpec())).seilbahn).toBeNull();
  });

  it('die Wagen fahren gegenläufig, bleiben auf der Trasse und halten an beiden Stationen', () => {
    const t = { x: 0, y: 0, w: 48, h: 256 };
    const bahn = new SeilbahnSim(t);
    const halte = new Set<number>();
    for (let i = 0; i < 60 * 60; i++) {
      bahn.step(DT);
      const [a, b] = bahn.wagen();
      expect(a.y + b.y).toBeCloseTo(t.h, 6);
      expect(Math.min(a.y, b.y)).toBeGreaterThanOrEqual(19.99);
      if (bahn.richtung === 0) halte.add(bahn.lage);
    }
    expect([...halte].sort()).toEqual([0, 1]);
  });

  it('beide Bahnsteige sind vom Start aus zu Fuß erreichbar', () => {
    const reach = pedestrianReach(map, map.data.spawn, buildPedestrianGrid(map));
    for (const s of ['tal', 'berg'] as const) expect(pedestrianCanStandAt(reach, new GameCore(map).seilbahn!.bahnsteig(s)), s).toBe(true);
  });

  it.each([['tal', 'berg'], ['berg', 'tal']] as const)('fährt von %s nach %s mit; währenddessen wirken weder Steuerung noch Interaktion', (von, nach) => {
    const core = amBahnsteig(von);
    core.step(DT, NACH_OSTEN);
    expect(core.inSeilbahn).toBe(true);
    let schritte = 0;
    while (core.inSeilbahn && schritte < 60 * 30) {
      const w = core.seilbahn!.wagen()[core.seilbahn!.fahrgast!];
      expect({ x: core.player.x, y: core.player.y }).toEqual({ x: w.x, y: w.y });
      expect(core.getInteractionTarget()).toBeNull();
      core.step(DT, { ...NACH_OSTEN, action1Pressed: true });
      schritte++;
    }
    expect(core.inSeilbahn).toBe(false);
    const ziel = core.seilbahn!.bahnsteig(nach);
    expect(Math.hypot(core.player.x - ziel.x, core.player.y - ziel.y)).toBeLessThan(4);
    expect(circleOverlapsAny(core.player.x, core.player.y, PLAYER.radius, map.playerColliders)).toBe(false);
  });

  it('weiter gehaltenes „nach rechts“ steigt nach der Ankunft nicht sofort wieder ein', () => {
    const core = amBahnsteig('tal');
    for (let i = 0; i < 60 * (SEILBAHN_HALT + 10); i++) core.step(DT, NACH_OSTEN);
    expect(core.inSeilbahn).toBe(false);
    core.step(DT, NO_INPUT);
    for (let i = 0; i < 60 * 20 && !core.inSeilbahn; i++) core.step(DT, NACH_OSTEN);
    expect(core.inSeilbahn).toBe(true);
  });
});
