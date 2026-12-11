import { writeFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { analyzeVehicleGraph } from '../../../src/world/analysis/vehicleGraph';
import { analyzePedestrianReach, buildPedestrianGrid } from '../../../src/world/analysis/pedestrian';
import { ramZone, ramBoundaries } from '../../../src/world/analysis/replay';
import { kanaeleSpec } from '../../../src/testing/fixtures/kanaeleFixture';
import { compileWorldSpec } from '../../../src/world/spec/compile';
import { createColliderSet } from '../../../src/world/spatialIndex';
import { resolveCircle } from '../../../src/world/collision';
import { rng } from './helpers';

/**
 * Messläufe (ZH-06/ZH-07), nur mit GMA_MEASURE=<Ausgabedatei>; kein Bestandteil der Standard-Suite. Die Werte stehen
 * im Abschlussbericht; sie sind maschinen- und lastabhängig.
 */
const out = process.env['GMA_MEASURE'];
describe.skipIf(!out)('Messungen Analyse und Index', () => {
  it('misst', () => {
    const res: Record<string, unknown> = {};
    const map = compileWorldSpec(kanaeleSpec);
    const time = <T>(f: () => T): [T, number] => {
      const t = performance.now();
      const r = f();
      return [r, Math.round((performance.now() - t) * 10) / 10];
    };
    res['welt'] = `${map.data.width}x${map.data.height}`;
    res['colliderAnzahl'] = map.colliders.length;
    for (const cell of [16, 8, 4]) {
      const [g, ms] = time(() => buildPedestrianGrid(map, cell));
      res[`fussgaengerRaster_${cell}px`] = { zellen: g.cols * g.rows, ms };
    }
    res['fussgaengerErreichbarkeit_8px'] = time(() => analyzePedestrianReach(map, [{ id: 'platz', x: 800, y: 288 }], 8));
    res['rammtestPlatz'] = time(() => ramZone(map, { x: 640, y: 160, w: 320, h: 256 }));
    res['weltgrenzen'] = time(() => ramBoundaries(map, [{ x: 480, y: 576 }, { x: 4000, y: 2000 }]));
    for (const maxNodes of [100_000, 400_000, 1_200_000]) {
      const r = analyzeVehicleGraph(map, [{ x: 800, y: 720, heading: -Math.PI / 2 }, { x: 1200, y: 480, heading: 0 }], { maxNodes });
      res[`zustandsgraph_maxNodes_${maxNodes}`] = { nodes: r.nodes, edges: r.edges, scc: r.sccCount, home: r.homeSize, trapNodes: r.trapNodes, truncated: r.truncated, ms: Math.round(r.ms) };
    }
    // Kollisionsabfragen: indexiert vs. linear (gleiche Menge, gleiche Zufallspunkte).
    const rects = [...map.colliders];
    const set = createColliderSet(rects, 64);
    const rand = rng(11);
    const pts = Array.from({ length: 20000 }, () => ({ x: rand() * 5120, y: rand() * 3840 }));
    const [, linMs] = time(() => pts.forEach((p) => resolveCircle(p.x, p.y, 11, rects)));
    const [, idxMs] = time(() => pts.forEach((p) => resolveCircle(p.x, p.y, 11, set)));
    res['resolveCircle_20000_Abfragen'] = { colliderAnzahl: rects.length, linearMs: linMs, indexMs: idxMs };
    writeFileSync(out as string, JSON.stringify(res, null, 1));
  }, 180_000);
});
