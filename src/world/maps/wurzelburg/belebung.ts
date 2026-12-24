import type { Ausstatter } from '../stadtbau';
import { Kulissenbau } from './kulissen';

/** WL – Kulissen je Stadtabschnitt. Bewegte Teile stehen in `src/leben/wurzelburg.ts`. */
export function belebeWurzelburg(a: Ausstatter): Kulissenbau {
  const k = new Kulissenbau(a);
  kirmes(k);
  altstadt(k);
  return k;
}

/** WL-1: Fahrgeschäfte rund um das Riesenrad, Festzelt im Norden, Budengassen, Eingangstor im Süden. */
function kirmes(k: Kulissenbau): void {
  k.setze('kettenkarussell', 6448, 2500);
  k.setze('autoscooter', 5990, 2838);
  k.setze('schiffschaukel', 5786, 2470);
  k.setze('festzelt', 5966, 2170);
  k.setze('entenangeln', 5600, 2520);
  k.setze('lukas', 5436, 2650);
  k.reihe('biertisch', [5980, 2342, 0], [6064, 2342, 1], [6148, 2342, 0], [6232, 2342, 1], [6022, 2392, 1], [6190, 2392, 0]);
  k.reihe('bude', [5432, 2200, 0], [5432, 2370, 5], [5432, 2800, 1], [5432, 2920, 3], [5792, 2700, 2], [6690, 2446, 4], [6690, 2700, 1], [6330, 2700, 0]);
  k.reihe('torpfosten', [5600, 3018], [5744, 3018]);
  k.streue('konfetti', { x: 5420, y: 2170, w: 1350, h: 890 }, 80, 0.55, 1);
}

/** WL-2: Wochenmarkt und Cafétische auf dem Wurzelplatz, Biergarten am Gasthaus, Eisgarten. */
function altstadt(k: Kulissenbau): void {
  k.reihe('warenstand', [3804, 2908, 0], [3884, 2908, 3], [3964, 2908, 2], [4156, 2908, 1], [4236, 2908, 4], [4316, 2908, 5], [3804, 3304, 2], [4240, 3304, 0]);
  k.reihe('schirmtisch', [3806, 3030, 0], [3806, 3100, 2], [3806, 3170, 0], [4340, 3030, 1], [4340, 3100, 2], [4340, 3170, 1]);
  k.setze('gitarrenkoffer', 4116, 3336);
  // Gasthaus und Eisdiele
  k.reihe('biertisch', [4564, 3436, 0], [4564, 3486, 1], [4776, 3436, 1], [4776, 3486, 0]);
  k.reihe('fass', [4640, 3428], [4746, 3428]);
  k.reihe('schirmtisch', [4708, 2914, 4], [4780, 2914, 0], [4708, 2984, 2], [4780, 2984, 4]);
  // Beete vor Rathaus, Bibliothek und Kirche
  k.reihe('blumenbeet', [3856, 2852, 0], [4000, 2852, 1], [4134, 2852, 2], [4300, 2852, 3], [4570, 2868, 4], [4770, 2868, 0]);
}
