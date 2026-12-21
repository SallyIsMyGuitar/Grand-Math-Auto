import type { MapKit } from '../zahlenheim/kit';

/** Mittellinien der Flussübergänge (x). */
export const WESTBRUECKE_X = 1552;
export const STEINBRUECKE_X = 2968;
export const OSTBRUECKE_X = 4560;

/**
 * Straßennetz Termstadts: Hauptstraßenring auf beiden Ufern mit zwei Straßenbrücken, Altstadtgassen innerhalb der
 * Stadtmauer, Schachbrett in der Neubausiedlung, Gewerbestraßen am Hafen und ein Serpentinenweg auf den Burgberg.
 * Straßen mit 80 und 48 px Breite liegen mit der Mittellinie auf 16·k + 8, damit ihre Kanten das 16-px-Raster treffen.
 */
export function addRoads(k: MapKit): void {
  // Ring; die Nord-Süd-Straßen führen über die West- und die Ostbrücke
  k.road('ring-west', 'Westring', 'haupt', 'v', WESTBRUECKE_X, 560, 4288);
  k.road('ring-ost', 'Ostring', 'haupt', 'v', OSTBRUECKE_X, 560, 4288);
  k.road('ring-nord', 'Nordring', 'haupt', 'h', 608, 1504, 5632);
  k.road('ring-sued', 'Südring', 'haupt', 'h', 4240, 656, 5744);
  k.road('ufer-nord', 'Nordufer', 'haupt', 'h', 2000, 352, 4608);
  k.road('ufer-sued', 'Südufer', 'haupt', 'h', 2624, 656, 5744);
  // Ausfallstraßen: Tunnelbaustelle im Norden, geschlossener Bahnübergang im Osten
  k.road('ausfall-nord', 'Tunnelstraße', 'haupt', 'v', 3056, 352, 560);
  k.road('ausfall-ost', 'Bahnhofstraße', 'haupt', 'h', 2000, 4608, 6032);

  // Altstadt: Gassen innerhalb der Stadtmauer; Tore im Westen, Norden und Osten
  k.road('gasse-koeffizienten', 'Koeffizientengasse', 'altstadt', 'h', 1008, 1600, 4512);
  k.road('gasse-gleichheit', 'Am Gleichheitszeichen', 'altstadt', 'h', 1632, 1936, 4176);
  k.road('gasse-tor', 'Torgasse', 'altstadt', 'v', 3056, 656, 1040);
  k.road('gasse-klammer-auf', 'Klammer-auf-Gasse', 'altstadt', 'v', 1968, 976, 1664);
  k.road('gasse-summanden', 'Summandengasse', 'altstadt', 'v', 2384, 976, 1664);
  k.road('gasse-faktoren', 'Faktorengasse', 'altstadt', 'v', 3568, 976, 1664);
  k.road('gasse-klammer-zu', 'Klammer-zu-Gasse', 'altstadt', 'v', 4144, 976, 1664);
  // Fußwege zum x-Platz und durch die Stadtmauer zur Steinbrücke
  k.road('weg-platz-nord', 'Rathausdurchgang', 'fussgaenger', 'v', STEINBRUECKE_X, 1040, 1152);
  k.road('weg-platz-sued', 'Brückengasse', 'fussgaenger', 'v', STEINBRUECKE_X, 1488, 1600);
  k.road('weg-platz-west', 'Kaufhausgang', 'fussgaenger', 'h', 1320, 2416, 2736);
  k.road('weg-platz-ost', 'Archivgang', 'fussgaenger', 'h', 1320, 3200, 3536);
  k.road('weg-stadttor', 'Stadttor', 'fussgaenger', 'v', STEINBRUECKE_X, 1664, 1936);
  k.road('steinbruecke', 'Steinbrücke', 'fussgaenger', 'v', STEINBRUECKE_X, 2064, 2560);

  // Burgberg: Fahrstraße bis zum Parkplatz, darüber der Serpentinenweg zur Sternwarte
  k.road('burgstrasse', 'Burgstraße', 'quartier', 'h', 1504, 640, 1504);
  k.road('burgweg-1', 'Burgweg', 'feldweg', 'v', 680, 1136, 1536);
  k.road('burgweg-2', 'Burgweg', 'feldweg', 'h', 1160, 656, 1264);
  k.road('burgweg-3', 'Burgweg', 'feldweg', 'v', 1240, 816, 1184);
  k.road('burgweg-4', 'Burgweg', 'feldweg', 'h', 840, 432, 1264);
  k.road('burgweg-5', 'Sternwartenweg', 'feldweg', 'v', 456, 496, 864);
  k.road('burgweg-6', 'Sternwartenweg', 'feldweg', 'h', 520, 432, 1072);

  // Bahnhofsviertel
  k.road('bahnhofsallee', 'Bahnhofsallee', 'quartier', 'v', 5600, 560, 2048);
  k.road('gleisstrasse', 'Gleisstraße', 'quartier', 'h', 1296, 4608, 5632);

  // Neubausiedlung: Schachbrett
  k.road('siedlung-x', 'Variablenweg', 'quartier', 'v', 688, 2576, 4288);
  k.road('siedlung-y', 'Platzhalterweg', 'quartier', 'v', 1104, 2576, 4288);
  k.road('siedlung-1', 'Erste Zeile', 'quartier', 'h', 3040, 656, 1504);
  k.road('siedlung-2', 'Zweite Zeile', 'quartier', 'h', 3456, 656, 1504);
  k.road('siedlung-3', 'Dritte Zeile', 'quartier', 'h', 3872, 656, 1504);

  // Sportpark und Badesee
  k.road('stadionstrasse', 'Stadionstraße', 'quartier', 'v', 2976, 2576, 4288);

  // Gewerbehafen
  k.road('kaistrasse', 'Kaistraße', 'gewerbe', 'v', 5704, 2576, 4288);
  k.road('hafenstrasse', 'Hafenstraße', 'gewerbe', 'h', 3336, 4608, 5744);
}
