import { buildWorldMap, type WorldMap } from '../../../src/world/worldMap';

/**
 * Kleine synthetische Analysefixtures (keine Zahlenheim-Daten). Sackgasse: 64 px breiter Gang (y 300–364) von Osten
 * (offener Platz x ≥ 700) nach Westen, Ende bei x = 16; optional mit quadratischer Wendefläche `pocket` × `pocket` am Ende.
 */
export function deadEndMap(pocket: number): WorldMap {
  const buildings: { id: string; x: number; y: number; w: number; h: number }[] = [];
  const mid = 332;
  const end = 16 + pocket;
  if (pocket === 0) {
    buildings.push({ id: 'oben', x: 0, y: 0, w: 700, h: 300 }, { id: 'unten', x: 0, y: 364, w: 700, h: 236 });
  } else {
    buildings.push(
      { id: 'oben-1', x: 0, y: 0, w: 16 + 0, h: 300 }, // Weltrand-Nähe (Border deckt x<16 ab)
      { id: 'oben-2', x: 16, y: 0, w: 684, h: mid - pocket / 2 },
      { id: 'unten-2', x: 16, y: mid + pocket / 2, w: 684, h: 600 - (mid + pocket / 2) },
    );
    // Gang oberhalb/unterhalb der Wendefläche: von x = end bis 700 nur 64 px breit.
    buildings.push(
      { id: 'oben-3', x: end, y: mid - pocket / 2, w: 700 - end, h: 300 - (mid - pocket / 2) },
      { id: 'unten-3', x: end, y: 364, w: 700 - end, h: mid + pocket / 2 - 364 },
    );
  }
  return buildWorldMap({
    id: 'fx-sackgasse', displayName: 'Sackgasse', placeholder: true, width: 1000, height: 600, borderThickness: 16,
    spawn: { x: 850, y: 300 }, roads: [], sidewalks: [], buildings: buildings.filter((b) => b.w > 0 && b.h > 0), obstacles: [],
    vehicles: [{ id: 'auto', type: 'car', x: 500, y: mid, heading: Math.PI }], providers: [],
  });
}

export const DEAD_END_EXIT = { x: 640, y: 332 };

/** Kleine v1-Karte mit zwei Lehrkräften: eine frei zugänglich, eine vollständig von Gebäuden umschlossen. */
export function providerMap(): WorldMap {
  const teacher = (id: string, x: number, y: number) => ({ id, kind: 'teacher', displayName: id, x, y, greeting: 'Hallo', offer: { id: `angebot-${id}`, title: 't', description: 'd', preview: true as const } });
  return buildWorldMap({
    id: 'fx-anbieter', displayName: 'Anbieter', placeholder: true, width: 800, height: 600, borderThickness: 16,
    spawn: { x: 100, y: 100 }, roads: [], sidewalks: [],
    buildings: [
      { id: 'n', x: 560, y: 300, w: 120, h: 24 }, { id: 's', x: 560, y: 396, w: 120, h: 24 },
      { id: 'w', x: 560, y: 324, w: 24, h: 72 }, { id: 'o', x: 656, y: 324, w: 24, h: 72 },
    ],
    obstacles: [], vehicles: [],
    providers: [teacher('frei', 300, 120), teacher('eingeschlossen', 620, 360)],
  });
}
