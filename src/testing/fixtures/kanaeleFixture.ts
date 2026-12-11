import type { WorldSpecV2 } from '../../world/spec/types';

/**
 * Synthetische Testwelt (Paket 1, ZH-03/05): 5120 × 3840 px mit Straße, Platz mit Poller-Linien (Fahrzeug-Sperrlinie,
 * Fußgängerlücken), Gebäude, Gelände und Kanalobjekten. **Kein Zahlenheim-Straßenplan** – ausschließlich Testdaten für
 * Kollisionskanäle, Chunk-Renderer und Analysen. Nur im E2E-Build und in Unit-Tests eingebunden (nie im Produktions-Build).
 */
export const kanaeleSpec: WorldSpecV2 = {
  schemaVersion: 2,
  id: 'fixture-kanaele',
  displayName: 'Testwelt Kollisionskanäle (synthetisch)',
  placeholder: true,
  width: 5120,
  height: 3840,
  grid: 16,
  borderThickness: 16,
  playerStart: { x: 480, y: 576 },
  sidewalkWidth: 16, // Gehweg grenzt an den Platz, überlappt ihn nicht
  exceptions: [{ ref: 'fx-weg-1', rule: 'grid', reason: '48-px-Fußweg: Mittellinie liegt auf dem Raster, die Kanten liegen systembedingt auf halbem Raster' }],
  areas: [
    { id: 'fx-bereich-1', kind: 'altstadt', rects: [{ x: 480, y: 96, w: 800, h: 640 }] },
    { id: 'fx-bereich-2', kind: 'gewerbegebiet', rects: [{ x: 2880, y: 2240, w: 800, h: 640 }] },
  ],
  terrain: [
    { id: 'fx-wasser-1', kind: 'wasser', solid: true, rect: { x: 4000, y: 3000, w: 400, h: 300 } },
    { id: 'fx-wald-1', kind: 'wald', solid: true, rect: { x: 100, y: 3200, w: 600, h: 400 } },
    { id: 'fx-acker-1', kind: 'acker', solid: false, rect: { x: 2000, y: 1200, w: 500, h: 300 } },
  ],
  roads: [
    { id: 'fx-str-1', roadClass: 'haupt', axis: 'h', at: 480, from: 0, to: 1600 },
    { id: 'fx-str-2', roadClass: 'quartier', axis: 'v', at: 1600, from: 480, to: 1296 },
    { id: 'fx-weg-1', roadClass: 'fussgaenger', axis: 'h', at: 1296, from: 1200, to: 1600 },
  ],
  plazas: [
    { id: 'fx-platz', rect: { x: 640, y: 160, w: 320, h: 256 }, carFree: true, enclosure: ['fx-sperre-s', 'fx-sperre-n', 'fx-sperre-w', 'fx-sperre-o'] },
  ],
  barriers: [
    { id: 'fx-sperre-s', a: { x: 640, y: 416 }, b: { x: 960, y: 416 } },
    { id: 'fx-sperre-n', a: { x: 640, y: 160 }, b: { x: 960, y: 160 } },
    { id: 'fx-sperre-w', a: { x: 640, y: 160 }, b: { x: 640, y: 416 } },
    { id: 'fx-sperre-o', a: { x: 960, y: 160 }, b: { x: 960, y: 416 } },
  ],
  buildings: [
    { id: 'fx-haus-1', rect: { x: 1136, y: 576, w: 160, h: 128 }, typeId: 'fx-test' },
    { id: 'fx-haus-2', rect: { x: 3200, y: 2400, w: 160, h: 128 }, provisional: true },
    { id: 'fx-haus-3', rect: { x: 4400, y: 400, w: 240, h: 160 } },
  ],
  props: [
    { id: 'fx-baum-1', kind: 'tree', rect: { x: 1456, y: 592, w: 32, h: 32 } },
    { id: 'fx-fussgaengersperre', kind: 'fence', rect: { x: 1760, y: 560, w: 16, h: 160 }, channel: 'fussgaenger' },
    { id: 'fx-fahrzeugsperre', kind: 'fence', rect: { x: 1904, y: 560, w: 16, h: 160 }, channel: 'fahrzeug' },
  ],
  parking: [
    { id: 'fx-park-1', x: 800, y: 720, heading: -1.5707963267948966 },
    { id: 'fx-park-2', x: 1200, y: 480, heading: 0 },
  ],
  vehicles: [
    { id: 'fx-auto-1', type: 'car', parkingId: 'fx-park-1' },
    { id: 'fx-auto-2', type: 'car', parkingId: 'fx-park-2' },
  ],
};
