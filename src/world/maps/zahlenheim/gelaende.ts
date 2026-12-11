import type { MapKit } from './kit';

/**
 * Gelände und natürliche Weltgrenzen (Runde A/B, Entscheidungen im Rahmen der Delegation für die Ausformung):
 * Norden Stadtwald, Westen Fluss, Osten Bahndamm mit Gleisen, Süden Wald, Hang und Aussichtshügel.
 * Feste Flächen blockieren beide Kanäle; Oberflächen (Acker, Hügel, Kies, Asphalt …) sind begehbar.
 */
export function addTerrain(k: MapKit): void {
  // Stadtgebiete (nur Darstellung/Semantik). Teilung bei x = 2560, y = 1920; die Altstadt umfasst den Ring samt Gehwegen.
  k.area('zentrum', 'altstadt', { x: 1776, y: 1296, w: 1568, h: 1248 });
  k.area('nordwesten', 'schul_wohnviertel', { x: 304, y: 320, w: 2256, h: 976 }, { x: 304, y: 1296, w: 1472, h: 624 });
  k.area('nordosten', 'gewerbegebiet', { x: 2560, y: 320, w: 2272, h: 976 }, { x: 3344, y: 1296, w: 1488, h: 624 });
  k.area('suedwesten', 'freizeit_sport', { x: 304, y: 1920, w: 1472, h: 624 }, { x: 304, y: 2544, w: 2256, h: 1008 });
  k.area('suedosten', 'gruener_ortsrand', { x: 3344, y: 1920, w: 1488, h: 624 }, { x: 2560, y: 2544, w: 2272, h: 1008 });

  // Randgürtel (fest)
  k.terr('gelaende-wald-nord', 'wald', { x: 0, y: 0, w: 5120, h: 320 }, true);
  k.terr('gelaende-fluss', 'wasser', { x: 0, y: 320, w: 304, h: 3232 }, true);
  k.terr('gelaende-bahn', 'bahn', { x: 4832, y: 320, w: 288, h: 3232 }, true);
  k.terr('gelaende-wald-sued', 'wald', { x: 0, y: 3552, w: 5120, h: 288 }, true);
  // Ufer, Bahndamm-Schotter und Hang (begehbar)
  k.terr('gelaende-ufer', 'kies', { x: 304, y: 320, w: 48, h: 3232 });
  k.terr('gelaende-bahndamm', 'schotter', { x: 4784, y: 320, w: 48, h: 3232 });
  k.terr('gelaende-hang', 'huegel', { x: 352, y: 3424, w: 4432, h: 128 });
  k.terr('gelaende-waldrand-nord', 'park', { x: 352, y: 320, w: 4432, h: 32 });

  // Baustellen hinter den Absperrungen am Ende der Nord- und Südtangente (fest: Baugruben)
  k.terr('gelaende-baustelle-nord', 'baustelle', { x: 2320, y: 320, w: 128, h: 96 }, true);
  k.terr('gelaende-baustelle-sued', 'baustelle', { x: 2704, y: 3408, w: 128, h: 144 }, true);

  // Grüner Ortsrand
  k.terr('gelaende-acker-ost-1', 'acker', { x: 3376, y: 2144, w: 720, h: 448 });
  k.terr('gelaende-acker-ost-2', 'acker', { x: 4112, y: 2144, w: 656, h: 448 });
  k.terr('gelaende-acker-sued', 'acker', { x: 2848, y: 3152, w: 928, h: 248 });
  k.terr('gelaende-hof', 'hof', { x: 2848, y: 2672, w: 576, h: 304 });
  k.terr('gelaende-weiher-ufer', 'park', { x: 3440, y: 2704, w: 328, h: 256 });
  k.terr('gelaende-huegel', 'huegel', { x: 3808, y: 2736, w: 560, h: 672 });
  k.terr('gelaende-weiher', 'wasser', { x: 3472, y: 2736, w: 264, h: 192 }, true);
  // Wald im Südosten mit Lichtung (Zugang nur über den Waldweg)
  k.terr('gelaende-wald-so-nord', 'wald', { x: 4400, y: 2736, w: 384, h: 368 }, true);
  k.terr('gelaende-wald-so-sued', 'wald', { x: 4400, y: 3264, w: 384, h: 160 }, true);
  k.terr('gelaende-lichtung', 'park', { x: 4400, y: 3104, w: 384, h: 160 });

  // Gewerbe: asphaltierte Parkflächen und Höfe
  k.terr('gelaende-pad-supermarkt', 'asphalt', { x: 2464, y: 976, w: 448, h: 112 });
  k.terr('gelaende-pad-baumarkt', 'asphalt', { x: 2912, y: 976, w: 464, h: 112 });
  k.terr('gelaende-pad-werkstatt', 'asphalt', { x: 3504, y: 1408, w: 336, h: 128 });
  k.terr('gelaende-pad-tankstelle', 'asphalt', { x: 3504, y: 1824, w: 672, h: 176 });
  // Parkflächen Nordwesten und Südwesten
  k.terr('gelaende-pad-schule', 'asphalt', { x: 1200, y: 1136, w: 336, h: 176 });
  k.terr('gelaende-pad-bibliothek', 'asphalt', { x: 2160, y: 1136, w: 160, h: 160 });
  k.terr('gelaende-pad-vereinsheim', 'asphalt', { x: 720, y: 2384, w: 432, h: 192 });
  k.terr('gelaende-pad-sporthalle', 'asphalt', { x: 1248, y: 2112, w: 528, h: 112 });
}
