// Hilfen für die Zahlenheim-Abnahmetests (ZH-R14): Die Tests laufen auf der tatsächlich ausgelieferten Registerkarte (acht aktive
// Lehrkraftsperren) und setzen zusätzliche Wände und Negativkontrollen in den **tatsächlich wirksamen** Kollisionsmengen.
import type { Colliders } from '../../../src/world/collision';
import { MAP_REGISTRY } from '../../../src/world/maps';
import { createColliderSet } from '../../../src/world/spatialIndex';
import type { Rect } from '../../../src/world/types';
import { vehicleHardColliders, vehicleSoftColliders, type WorldMap } from '../../../src/world/worldMap';

export const rectsOf = (c: Colliders | undefined): Rect[] => (c === undefined ? [] : 'rects' in c ? [...c.rects] : [...c]);

/** Die Karte Zahlenheim, wie sie das Spiel lädt (Registerkarte mit Charakterkatalog, also acht aktiven Sperren). */
export function loadRegistryZahlenheim(): WorldMap {
  const map = MAP_REGISTRY.find((e) => e.key === 'zahlenheim')!.load();
  return map;
}

/** Wächter: die Abnahmetests dürfen nie still auf einer Karte ohne Sperren laufen. */
export function assertRegistryActive(map: WorldMap): void {
  if (map.figureBarriers?.length !== 8 || rectsOf(vehicleSoftColliders(map)).length !== 8 || rectsOf(vehicleHardColliders(map)).length !== 460) {
    throw new Error('Registerkarte Zahlenheim ohne acht aktive Lehrkraftsperren (460 harte + 8 weiche Collider erwartet)');
  }
}

/**
 * Ergänzt die **wirksamen** Fahrzeugmengen um zusätzliche harte Wände: `vehicleHard` (Physik und Replays), `vehicleColliders`
 * (Gesamtsatz für Analysen und Planung); die weichen Sperren bleiben aktiv. Nur `vehicleColliders` zu ersetzen wäre wirkungslos,
 * weil die Physik `vehicleHard` nutzt.
 */
export function withHardWalls(map: WorldMap, extra: Rect[]): WorldMap {
  const hard = [...rectsOf(vehicleHardColliders(map)), ...extra];
  const soft = rectsOf(vehicleSoftColliders(map));
  return {
    ...map,
    vehicleHard: createColliderSet(hard),
    vehicleColliders: createColliderSet([...hard, ...soft]),
  };
}

/** Ersetzt die harten Fahrzeugcollider vollständig (Negativkontrolle „ohne Sperrlinien“); die weichen Sperren bleiben aktiv. */
export function withHardSet(map: WorldMap, hard: Colliders): WorldMap {
  const soft = rectsOf(vehicleSoftColliders(map));
  return { ...map, vehicleHard: hard, vehicleColliders: createColliderSet([...rectsOf(hard), ...soft]) };
}
