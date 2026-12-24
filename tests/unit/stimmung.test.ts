// IM-3: Belebung Achsenburgs und Wurzelburgs – Personen, Wild, Traktor, Stimmungsbilder und Gärten in den Häuserblöcken.
import { describe, expect, it } from 'vitest';
import { GameCore, NO_INPUT } from '../../src/game/core';
import { TIER_WERTE } from '../../src/leben';
import { blaetter, segelboot, STIMMUNG } from '../../src/leben/stimmung';
import { buildPedestrianGrid, pedestrianCanStandAt, pedestrianReach } from '../../src/world/analysis/pedestrian';
import { circleOverlapsAny } from '../../src/world/collision';
import { loadWorld } from '../../src/world/loadWorld';
import { buildAchsenburgSpec } from '../../src/world/maps/achsenburg';
import { buildWurzelburgSpec } from '../../src/world/maps/wurzelburg';
import type { Rect } from '../../src/world/types';
import { roadRect } from '../../src/world/spec/derive';

const DT = 1 / 60;
const rectsOverlap = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

describe.each([['achsenburg', buildAchsenburgSpec], ['wurzelburg', buildWurzelburgSpec]] as const)('%s', (id, bauen) => {
  const spec = bauen();
  const map = loadWorld(spec);
  const st = STIMMUNG[id]!;

  it('Personen, Tiere und Acker liegen auf keiner Fahrbahn', () => {
    const fahrbahnen = spec.roads!.filter((r) => r.roadClass !== 'fussgaenger' && r.roadClass !== 'feldweg').map(roadRect);
    const gebiete = [...st.personen, ...st.tiere].map((h) => h.gebiet);
    if (st.acker) gebiete.push(st.acker);
    for (const g of gebiete) expect(fahrbahnen.filter((f) => rectsOverlap(f, g))).toEqual([]);
  });

  it('drei Minuten: alle bewegen sich, bleiben im Gebiet und stehen nie in festen Hindernissen', () => {
    const core = new GameCore(map, { leben: true });
    const leben = core.leben!;
    const alle = [...leben.personen.tiere, ...leben.tiere.tiere].filter((t) => t.art !== 'ente' && t.art !== 'statist');
    for (let i = 0; i < 60 * 180; i++) {
      core.step(DT, NO_INPUT);
      if (i % 20 !== 0) continue;
      for (const t of alle) {
        const r = TIER_WERTE[t.art].radius;
        if (circleOverlapsAny(t.x, t.y, r, map.playerColliders)) throw new Error(`${t.id} steckt bei ${t.x}/${t.y}`);
        if (t.x < t.gebiet.x || t.x > t.gebiet.x + t.gebiet.w || t.y < t.gebiet.y || t.y > t.gebiet.y + t.gebiet.h) throw new Error(`${t.id} verlässt sein Gebiet`);
      }
      for (const t of leben.traktoren) if (circleOverlapsAny(t.x, t.y, 12, map.playerColliders)) throw new Error('Traktor im Hindernis');
    }
    for (const t of alle) expect(t.walked, t.id).toBeGreaterThan(10);
  });

  it('jeder Garten ist zu Fuß erreichbar', () => {
    const reach = pedestrianReach(map, map.data.spawn, buildPedestrianGrid(map));
    const gaerten = spec.terrain!.filter((t) => t.id.startsWith('gelaende-garten-'));
    expect(gaerten.length).toBeGreaterThanOrEqual(20);
    for (const { id: g, rect: r } of gaerten) {
      const punkte = [];
      for (let x = r.x + 12; x < r.x + r.w; x += 16) for (let y = r.y + 12; y < r.y + r.h; y += 16) if (pedestrianCanStandAt(reach, { x, y })) punkte.push([x, y]);
      expect(punkte.length, g).toBeGreaterThan(20);
    }
  });
});

describe('Stimmungsbilder', () => {
  it('Laub fällt nur im Wald, ortsfest und wiederholbar', () => {
    const wald = STIMMUNG.wurzelburg!.laub[0]!;
    const sicht = { x: 3600, y: 500, w: 600, h: 420 };
    const a = blaetter(1234, wald, sicht);
    expect(a.length).toBeGreaterThan(12);
    expect(a.length).toBeLessThan(60);
    expect(blaetter(1234, wald, sicht)).toEqual(a);
    expect(blaetter(1234, wald, { x: 0, y: 4000, w: 600, h: 420 })).toEqual([]);
  });

  it('Segelboote bleiben auf dem offenen See', () => {
    const spec = buildWurzelburgSpec();
    const s = STIMMUNG.wurzelburg!.segel!;
    const land = ['gelaende-mole', 'gelaende-anleger', 'gelaende-badesteg'].map((i) => spec.terrain!.find((t) => t.id === i)!.rect);
    for (let t = 0; t < 60 * 900; t += 60) {
      for (let i = 0; i < 3; i++) {
        const b = segelboot(t, i, s);
        for (const l of land) expect(rectsOverlap({ x: b.x - 28, y: b.y - 22, w: 56, h: 44 }, l)).toBe(false);
      }
    }
  });
});
