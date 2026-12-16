import type { WorldSpecV2 } from '../../spec/types';
import { addAusstattung } from './ausstattung';
import { addBuildings } from './bebauung';
import { addTerrain } from './gelaende';
import { addLots } from './grundstuecke';
import { MapKit } from './kit';
import { addPlaces } from './orte';
import { addPlazas } from './plaetze';
import { addRoads } from './strassen';
import { addTraffic } from './verkehr';

/** Spielerstart (verbindlich aus Runde A/B): auf dem Marktplatz, von Ausstattung freigehalten. */
export const PLAYER_START = { x: 2720, y: 2040 } as const;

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
  k.playerStart = PLAYER_START;
  addTerrain(k);
  addRoads(k);
  addPlazas(k);
  addLots(k);
  addTraffic(k);
  // Paket 3: Bebauung, Ausstattung und Orte. Die Gebäude füllen ihre Grundstücke, damit die Kollisionsgeometrie der
  // Paket-2-Karte unverändert bleibt; Ausstattung und Orte sind rein darstellend.
  addBuildings(k);
  // Orte vor der Ausstattung: Ausstattung hält Ortspunkte, Spielerstart und Poller-Zugänge frei.
  addPlaces(k);
  addAusstattung(k, ZAHLENHEIM_WIDTH, ZAHLENHEIM_HEIGHT);
  return k.toSpec({
    id: 'zahlenheim',
    displayName: 'Zahlenheim (Kartenprototyp)',
    // O-E3 (16.12.2026): Im HUD steht nur „Zahlenheim“; der Entwicklungsstand bleibt im Menü.
    hudTitle: 'Zahlenheim',
    placeholder: true,
    width: ZAHLENHEIM_WIDTH,
    height: ZAHLENHEIM_HEIGHT,
    grid: 16,
    borderThickness: 16,
    playerStart: { ...PLAYER_START },
    sidewalkWidth: 16,
  });
}
