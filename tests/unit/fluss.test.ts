// IM-2: Fähre über den Termstädter Fluss, Boote mit Vorfahrtsregel, Ruderboote auf dem Badesee.
import { describe, expect, it } from 'vitest';
import { PLAYER } from '../../src/config';
import { GameCore, NO_INPUT } from '../../src/game/core';
import { FAEHRE_BREITE, FAEHRE_X, FlussSim, flussAbschnitte, flussbett, RUDERBOOTE, ruderboot, type Ufer } from '../../src/leben/fluss';
import { buildPedestrianGrid, pedestrianCanStandAt, pedestrianReach } from '../../src/world/analysis/pedestrian';
import { circleOverlapsAny } from '../../src/world/collision';
import { loadWorld } from '../../src/world/loadWorld';
import { buildAchsenburgSpec } from '../../src/world/maps/achsenburg';
import { buildTermstadtSpec } from '../../src/world/maps/termstadt';

const DT = 1 / 60;
const spec = buildTermstadtSpec();
const map = loadWorld(spec);
const zumWasser = (u: Ufer) => ({ ...NO_INPUT, axisY: u === 'nord' ? 1 : -1 });

function amAnleger(u: Ufer): GameCore {
  const core = new GameCore(map);
  Object.assign(core.player, core.fluss!.anleger(u));
  return core;
}

describe('Fähre', () => {
  it('nur Termstadt hat eine Fähre', () => {
    expect(new GameCore(map).fluss).not.toBeNull();
    expect(new GameCore(loadWorld(buildAchsenburgSpec())).fluss).toBeNull();
  });

  it('beide Anleger sind vom Start aus zu Fuß erreichbar', () => {
    const reach = pedestrianReach(map, map.data.spawn, buildPedestrianGrid(map));
    for (const u of ['nord', 'sued'] as const) expect(pedestrianCanStandAt(reach, new GameCore(map).fluss!.anleger(u)), u).toBe(true);
  });

  it.each([['nord', 'sued'], ['sued', 'nord']] as const)('setzt von %s nach %s über; währenddessen wirken weder Steuerung noch Interaktion', (von, nach) => {
    const core = amAnleger(von);
    let schritte = 0;
    // Am Südufer kommt die Fähre erst herüber.
    while (!core.fluss!.fahrgast && schritte < 60 * 30) {
      core.step(DT, zumWasser(von));
      schritte++;
    }
    expect(core.faehrtMit).toBe(true);
    schritte = 0;
    while (core.faehrtMit && schritte < 60 * 40) {
      expect(core.player.y).toBe(core.fluss!.faehre().y);
      expect(core.getInteractionTarget()).toBeNull();
      core.step(DT, { ...zumWasser(von), action1Pressed: true });
      schritte++;
    }
    const ziel = core.fluss!.anleger(nach);
    expect(Math.hypot(core.player.x - ziel.x, core.player.y - ziel.y)).toBeLessThan(6);
    expect(circleOverlapsAny(core.player.x, core.player.y, PLAYER.radius, map.playerColliders)).toBe(false);
  });

  it('weiter gehaltene Richtung führt nach der Ankunft nicht sofort zurück', () => {
    const core = amAnleger('nord');
    const zurueck = zumWasser('sued');
    core.step(DT, zumWasser('nord'));
    while (core.faehrtMit) core.step(DT, zurueck);
    for (let i = 0; i < 60; i++) core.step(DT, zurueck);
    expect(core.faehrtMit).toBe(false);
  });
});

describe('Boote', () => {
  it('kommen der fahrenden Fähre nie in die Quere, und keine Seite bleibt stecken', () => {
    const fluss = new FlussSim(flussbett(spec)!, true);
    const orte = fluss.boote.map(() => new Set<number>());
    let fahrten = 0;
    let vorher = 0;
    for (let i = 0; i < 60 * 60 * 12; i++) {
      fluss.step(DT);
      if (vorher === 0 && fluss.richtung !== 0) fahrten++;
      vorher = fluss.richtung;
      fluss.boote.forEach((b, k) => {
        orte[k]!.add(Math.floor(b.x / 500));
        if (fluss.richtung !== 0 && Math.abs(b.x - FAEHRE_X) < b.laenge / 2 + FAEHRE_BREITE / 2) throw new Error(`${b.art} liegt im Fahrwasser (Schritt ${i})`);
      });
    }
    expect(fahrten).toBeGreaterThan(25);
    for (const o of orte) expect(o.size).toBeGreaterThanOrEqual(12);
  });

  it('die Flussabschnitte liegen zwischen den drei Brücken', () => {
    expect(flussAbschnitte(spec)).toHaveLength(4);
  });

  it('Ruderboote bleiben auf dem See', () => {
    const see = spec.terrain!.find((t) => t.id === 'gelaende-weiher')!.rect;
    for (let s = 0; s < 6000; s += 25) {
      for (let i = 0; i < RUDERBOOTE; i++) {
        const p = ruderboot(s, i, see);
        expect(p.x - 26 > see.x && p.x + 26 < see.x + see.w && p.y - 26 > see.y && p.y + 26 < see.y + see.h - 118).toBe(true);
      }
    }
  });
});
