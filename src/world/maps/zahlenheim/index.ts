import type { WorldSpecV2 } from '../../spec/types';
import { addTerrain } from './gelaende';
import { addLots } from './grundstuecke';
import { MapKit } from './kit';
import { addPlazas } from './plaetze';
import { addRoads } from './strassen';
import { addTraffic } from './verkehr';

export const ZAHLENHEIM_WIDTH = 5120;
export const ZAHLENHEIM_HEIGHT = 3840;

/**
 * Zahlenheim: die einzige semantische Kartenquelle (WorldSpec v2), deterministisch aufgebaut aus den Teilen
 * Gelände, Straßen, Plätze, Grundstücke und Verkehr. Daraus werden Kollision, Index und Darstellung abgeleitet.
 * Konkrete Detailgeometrie jenseits der verbindlichen Runde-A/B-Eckdaten ist eine Entscheidung im Rahmen der
 * Delegation (Bauauftrag Paket 2/3), keine wiederhergestellte Originalvorgabe.
 */
export function buildZahlenheimSpec(): WorldSpecV2 {
  const k = new MapKit();
  addTerrain(k);
  addRoads(k);
  addPlazas(k);
  addLots(k);
  addTraffic(k);
  // Kartenprototyp (Paket 2): jedes Grundstück trägt bis zur Bebauung (Paket 3) ein provisorisches Gebäude.
  for (const lot of k.lots) {
    k.buildings.push({ id: `bau-${lot.id.slice(4)}`, lotId: lot.id, rect: { ...lot.rect }, typeId: 'provisorisch', provisional: true });
  }
  return k.toSpec({
    id: 'zahlenheim',
    displayName: 'Zahlenheim (Kartenprototyp)',
    placeholder: true,
    width: ZAHLENHEIM_WIDTH,
    height: ZAHLENHEIM_HEIGHT,
    grid: 16,
    borderThickness: 16,
    playerStart: { x: 2720, y: 2040 },
    sidewalkWidth: 16,
  });
}
