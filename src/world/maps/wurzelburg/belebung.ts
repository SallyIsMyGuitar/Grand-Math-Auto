import type { Ausstatter } from '../stadtbau';
import { Kulissenbau } from './kulissen';

/** WL – Kulissen je Stadtabschnitt. Bewegte Teile stehen in `src/leben/wurzelburg.ts`. */
export function belebeWurzelburg(a: Ausstatter): Kulissenbau {
  const k = new Kulissenbau(a);
  kirmes(k);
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
