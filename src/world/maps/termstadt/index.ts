import { ZUSATZFAHRZEUGE } from '../fahrzeuge';
import type { WorldSpecV2 } from '../../spec/types';
import { MapKit } from '../zahlenheim/kit';
import { addAusstattung } from './ausstattung';
import { addBebauung } from './bebauung';
import { addTerrain } from './gelaende';
import { placesFuer } from '../orteWelten';
import { addPlaetze } from './plaetze';
import { addRoads } from './strassen';
import { addTraffic } from './verkehr';

/** Spielerstart auf dem x-Platz in der Altstadt (docs/welten/WORLD_TERMSTADT.md 7), südlich des Brunnens. */
export const PLAYER_START = { x: 2968, y: 1440 } as const;

export const TERMSTADT_WIDTH = 6400;
export const TERMSTADT_HEIGHT = 4800;

/**
 * Termstadt (Welt 2, W2-3): Flussstadt mit sechs Stadtbereichen als semantische Kartenquelle (WorldSpec v2), aufgebaut mit
 * demselben Baukasten wie Zahlenheim. Die Karte ist begehbar und befahrbar und trägt die zwölf Standorte der
 * Lehrkräfte (W2-6), besondere Orte und Entdeckungen (W2-7).
 */
export function buildTermstadtSpec(): WorldSpecV2 {
  const k = new MapKit();
  k.playerStart = PLAYER_START;
  addTerrain(k);
  addRoads(k);
  addPlaetze(k);
  addBebauung(k);
  addTraffic(k);
  k.places.push(...placesFuer('termstadt'));
  // Ausstattung zuletzt: Sie weicht allen übrigen Kartenteilen aus.
  addAusstattung(k, TERMSTADT_WIDTH, TERMSTADT_HEIGHT);
  k.vehicles.push(...ZUSATZFAHRZEUGE.termstadt);
  return k.toSpec({
    id: 'termstadt',
    displayName: 'Termstadt',
    hudTitle: 'Termstadt',
    placeholder: false,
    width: TERMSTADT_WIDTH,
    height: TERMSTADT_HEIGHT,
    grid: 16,
    borderThickness: 16,
    playerStart: { ...PLAYER_START },
    sidewalkWidth: 16,
  });
}
