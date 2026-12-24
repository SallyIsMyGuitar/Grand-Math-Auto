// AL-1 ff.: Kulissen und Statisten Achsenburgs – Lage, Kollision und Erreichbarkeit.
import { describe, expect, it } from 'vitest';
import { BEGEBENHEITEN_ACHSENBURG } from '../../src/leben/begebenheitenWelten';
import { STIMMUNG } from '../../src/leben/stimmung';
import { scooterLage } from '../../src/scenes/leben/kulissenJahrmarkt';
import { buildPedestrianGrid, pedestrianCanStandAt, pedestrianReach } from '../../src/world/analysis/pedestrian';
import { loadWorld } from '../../src/world/loadWorld';
import { buildAchsenburgSpec } from '../../src/world/maps/achsenburg';
import { HAENGT, KULISSEN, STANDFLAECHE } from '../../src/world/maps/achsenburg/belebung';
import { roadRect } from '../../src/world/spec/derive';

const spec = buildAchsenburgSpec();
const map = loadWorld(spec);
const reach = pedestrianReach(map, map.data.spawn, buildPedestrianGrid(map));
const kulissen = KULISSEN['achsenburg']!;
const statisten = STIMMUNG['achsenburg']!.personen.filter((h) => h.art === 'statist').map((h) => ({ id: h.id, x: h.gebiet.x + 7, y: h.gebiet.y + 7 }));

describe('Kulissen Achsenburgs', () => {
  it('jede feste Kulisse steht an ihrem Platz und verstellt nichts', () => {
    const gesetzt = new Set(spec.decorations!.filter((d) => d.kind === 'kulisse').map((d) => `${d.rect.x}/${d.rect.y}`));
    const fehlt = kulissen.filter((q) => {
      const f = STANDFLAECHE[q.art];
      return f && !gesetzt.has(`${q.x - f[0] / 2}/${q.y - f[1] / 2}`);
    });
    expect(fehlt).toEqual([]);
  });

  it('begehbare Kulissen liegen auf keiner Fahrbahn', () => {
    const fahrbahnen = spec.roads!.filter((r) => r.roadClass !== 'fussgaenger' && r.roadClass !== 'feldweg').map(roadRect);
    expect(kulissen.filter((q) => !HAENGT.includes(q.art) && fahrbahnen.some((f) => q.x > f.x && q.x < f.x + f.w && q.y > f.y && q.y < f.y + f.h))).toEqual([]);
  });

  it('Statisten haben eigene Kennungen, stehen frei und versperren keinen Ort', () => {
    expect(new Set(statisten.map((s) => s.id)).size).toBe(statisten.length);
    expect(statisten.filter((s) => !pedestrianCanStandAt(reach, s))).toEqual([]);
    const orte = [...spec.places!, ...BEGEBENHEITEN_ACHSENBURG.flatMap((b) => [b.person, b.ziel])];
    expect(statisten.filter((s) => orte.some((p) => Math.hypot(p.x - s.x, p.y - s.y) < 28))).toEqual([]);
    for (const [i, a] of statisten.entries()) for (const b of statisten.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y), `${a.id}/${b.id}`).toBeGreaterThan(16);
  });

  it('Autoscooter bleiben auf der Fläche und fahren nicht ineinander', () => {
    for (let t = 0; t < 620; t += 5) {
      const wagen = Array.from({ length: 5 }, (_, i) => scooterLage(t, i));
      for (const w of wagen) expect(Math.abs(w.x) < 98 && Math.abs(w.y) < 48).toBe(true);
      wagen.forEach((a, i) => wagen.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(26)));
    }
  });
});
