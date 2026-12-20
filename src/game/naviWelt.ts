// ZW-E1: Ausschnitt der Laufzeitwelt für das Navi der Spezialmissionen (src/missions/navi.ts).
import type { NaviWelt } from './navi';
import { VERKAEUFER_RADIUS } from '../markt/verkaeufer';
import type { GameCore } from './core';

export function naviWelt(core: GameCore): NaviWelt {
  return {
    breite: core.map.data.width,
    hoehe: core.map.data.height,
    kollision: core.map.playerColliders,
    kreise: core.marketVendors.map(({ provider: p }) => ({ x: p.x, y: p.y, r: VERKAEUFER_RADIUS })),
    raeume: core.interiors.map((r) => ({
      id: r.id,
      tueren: r.doors.map((d) => ({ aussen: { x: d.outside.x, y: d.outside.y }, hinein: { x: -Math.cos(d.outsideFacing), y: -Math.sin(d.outsideFacing) } })),
      ausgang: { x: r.exit.x, y: r.exit.y },
      hinaus: { x: r.exitDir.x, y: r.exitDir.y },
      boden: r.floor,
      kollision: r.colliders,
    })),
  };
}
