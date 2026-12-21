import type { WorldSpecV2 } from '../../spec/types';
import { MapKit } from '../zahlenheim/kit';
import { addAusstattung } from './ausstattung';
import { addBebauung } from './bebauung';
import { addTerrain } from './gelaende';
import { addPlaetze } from './plaetze';
import { addRoads } from './strassen';
import { addTraffic } from './verkehr';

/** Spielerstart auf dem x-Platz in der Altstadt (WORLD_TERMSTADT.md 7), südlich des Brunnens. */
export const PLAYER_START = { x: 2968, y: 1440 } as const;

export const TERMSTADT_WIDTH = 6400;
export const TERMSTADT_HEIGHT = 4800;

/**
 * Termstadt (Welt 2, W2-3): Flussstadt mit sechs Stadtbereichen als semantische Kartenquelle (WorldSpec v2), aufgebaut mit
 * demselben Baukasten wie Zahlenheim. Die Karte ist begehbar und befahrbar, enthält aber noch keine Lehrkräfte, Aufträge,
 * Orte oder Innenräume (W2-6, W2-7).
 */
export function buildTermstadtSpec(): WorldSpecV2 {
  const k = new MapKit();
  k.playerStart = PLAYER_START;
  addTerrain(k);
  addRoads(k);
  addPlaetze(k);
  addBebauung(k);
  addTraffic(k);
  // Ausstattung zuletzt: Sie weicht allen übrigen Kartenteilen aus.
  addAusstattung(k, TERMSTADT_WIDTH, TERMSTADT_HEIGHT);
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
