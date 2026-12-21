import type { MapKit } from '../zahlenheim/kit';

const E = 0;
const S = Math.PI / 2;

/** Parkplätze mit fahrbaren Fahrzeugen und Wendeflächen an allen Sackgassen. */
export function addTraffic(k: MapKit): void {
  /** Parkreihe; `belegt` ordnet einzelnen Stellplätzen (ab 0) ein Fahrzeug zu. */
  const reihe = (name: string, x: number, y: number, anzahl: number, belegt: Readonly<Record<number, 'kleinwagen' | 'fahrrad'>>): void => {
    for (let i = 0; i < anzahl; i++) {
      const art = belegt[i];
      k.park(`p-${name}-${i + 1}`, x + i * 60, y, E, art ? `${art === 'fahrrad' ? 'fahrrad' : 'auto'}-${name}-${i + 1}` : undefined, art === 'fahrrad' ? 'fahrrad' : undefined);
    }
  };
  reihe('altstadt', 1884, 1880, 6, { 0: 'kleinwagen', 2: 'fahrrad', 4: 'kleinwagen' });
  reihe('burg', 776, 1416, 5, { 1: 'kleinwagen', 3: 'fahrrad' });
  reihe('bahnhof-a', 5712, 980, 4, { 0: 'kleinwagen', 2: 'kleinwagen' });
  reihe('bahnhof-b', 5712, 1048, 4, { 1: 'fahrrad' });
  reihe('siedlung', 1200, 2936, 5, { 0: 'kleinwagen', 2: 'fahrrad', 4: 'kleinwagen' });
  reihe('sport-a', 2680, 2992, 4, { 0: 'kleinwagen', 2: 'fahrrad' });
  reihe('sport-b', 2680, 3064, 4, { 3: 'kleinwagen' });
  reihe('spedition', 5040, 2736, 4, { 1: 'kleinwagen' });
  k.park('p-werkhof-1', 4700, 3780, S, 'auto-werkhof-1');
  k.park('p-werkhof-2', 4760, 3780, S);

  k.turn('wende-nordufer', 352, 1936);
  k.turn('wende-tunnelstrasse', 2992, 352);
  k.turn('wende-bahnhofstrasse', 5904, 1936);
  k.turn('wende-burgstrasse', 608, 1440);
  k.turn('wende-sternwarte', 960, 464);
}
