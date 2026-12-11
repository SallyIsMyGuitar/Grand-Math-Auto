import type { MapKit } from './kit';

/**
 * Straßennetz Zahlenheim (Paket 2). Verbindlich aus Runde A/B: Ringmittellinien (x = 1840 / 3280, y = 1360 / 2480),
 * Ausfallstraßen (x = 2384 / 2768, y = 1808 / 2064), Klassenbreiten. Alle übrigen Verläufe sind Entscheidungen im
 * Rahmen der Delegation (Bauauftrag Paket 2/3).
 * Hinweis Raster: 80-px- und 48-px-Straßen liegen mit der Mittellinie auf (16·k + 8), damit ihre Kanten auf dem
 * 16-px-Raster liegen.
 */
export function addRoads(k: MapKit): void {
  // Hauptstraßenring um die Altstadt (96 px, Mittellinie insgesamt 5120 px)
  k.road('ring-nord', 'Nordring', 'haupt', 'h', 1360, 1792, 3328);
  k.road('ring-sued', 'Südring', 'haupt', 'h', 2480, 1792, 3328);
  k.road('ring-west', 'Westring', 'haupt', 'v', 1840, 1312, 2528);
  k.road('ring-ost', 'Ostring', 'haupt', 'v', 3280, 1312, 2528);

  // Ausfallstraßen; Enden an Sperren (Baustelle N/S, gesperrte Brücke W, geschlossener Bahnübergang O)
  k.road('ausfall-nord', 'Nordtangente', 'haupt', 'v', 2384, 432, 1312);
  k.road('ausfall-sued', 'Südtangente', 'haupt', 'v', 2768, 2528, 3392);
  k.road('ausfall-west', 'Brückenstraße', 'haupt', 'h', 1808, 352, 1792);
  k.road('ausfall-ost', 'Bahnhofstraße', 'haupt', 'h', 2064, 3328, 4752);

  // Altstadt: befahrbare Gassen (64 px) mit Versätzen; zwei durchgehende Routen
  //   West–Ost: Nordgasse (y 1488) oder Südgasse (y 2272 → Versatz → y 2368)
  //   Nord–Süd: Westgasse (x 2288 → Versatz → x 2352)
  k.road('altstadt-nordgasse', 'Nordgasse', 'altstadt', 'h', 1488, 1888, 3232);
  k.road('altstadt-suedgasse-1', 'Südgasse', 'altstadt', 'h', 2272, 1888, 2432);
  k.road('altstadt-suedgasse-versatz', 'Südgasse (Versatz)', 'altstadt', 'v', 2400, 2272, 2368);
  k.road('altstadt-suedgasse-2', 'Südgasse', 'altstadt', 'h', 2368, 2368, 3232);
  k.road('altstadt-westgasse-1', 'Westgasse', 'altstadt', 'v', 2288, 1408, 1792);
  k.road('altstadt-westgasse-versatz', 'Westgasse (Versatz)', 'altstadt', 'h', 1792, 2288, 2352);
  k.road('altstadt-westgasse-2', 'Westgasse', 'altstadt', 'v', 2352, 1792, 2432);

  // Altstadt: Fußgängergassen (48 px, nicht fahrbar) zum Marktplatz
  k.road('gasse-markt-nord', 'Rathausdurchgang', 'fussgaenger', 'v', 2728, 1536, 1776);
  k.road('gasse-markt-sued', 'Brunnengasse', 'fussgaenger', 'v', 2728, 2096, 2336);
  k.road('gasse-markt-west', 'Bäckergasse', 'fussgaenger', 'h', 1928, 2384, 2560);
  k.road('gasse-markt-ost', 'Torgasse', 'fussgaenger', 'h', 1928, 2880, 3216);
  k.road('gasse-hinterhof', 'Hofgang', 'fussgaenger', 'v', 3128, 1952, 2112);

  // Nordwesten: Schul- und Wohnviertel (Quartierstraßen, 64 px)
  k.road('nw-gartenweg', 'Gartenweg', 'quartier', 'h', 640, 784, 2336);
  k.road('nw-schulstrasse', 'Schulstraße', 'quartier', 'h', 1088, 784, 2336);
  k.road('nw-birkenweg', 'Birkenweg', 'quartier', 'h', 1536, 784, 1792);
  k.road('nw-rosenweg', 'Rosenweg', 'quartier', 'v', 816, 608, 1808);
  k.road('nw-lindenallee', 'Lindenallee', 'quartier', 'v', 1584, 608, 1808);
  k.road('nw-bibliotheksweg', 'Bibliotheksweg', 'quartier', 'v', 2112, 608, 1312);

  // Nordosten: Gewerbegebiet (Gewerbestraßen, 80 px) und Zufahrt zur verlassenen Werkstatt (Feldweg, 48 px)
  k.road('ne-gewerbestrasse-nord', 'Gewerbestraße Nord', 'gewerbe', 'h', 744, 2432, 4624);
  k.road('ne-gewerbestrasse-sued', 'Gewerbestraße Süd', 'gewerbe', 'h', 1144, 2432, 4272);
  k.road('ne-handwerkerweg', 'Handwerkerweg', 'gewerbe', 'v', 3448, 704, 2016);
  k.road('ne-lagerweg', 'Lagerweg', 'gewerbe', 'v', 4232, 704, 2016);
  k.road('ne-bahndammweg', 'Bahndammweg', 'feldweg', 'v', 4600, 704, 1456);

  // Südwesten: Freizeit und Sport (Quartierstraßen)
  k.road('sw-freizeitstrasse', 'Freizeitstraße', 'quartier', 'h', 2800, 576, 2720);
  k.road('sw-sportallee', 'Sportallee', 'quartier', 'v', 1200, 1808, 3264);
  k.road('sw-parkstrasse', 'Parkstraße', 'quartier', 'h', 3264, 1200, 2720);
  k.road('sw-ringanschluss', 'Hallenweg', 'quartier', 'v', 2112, 2528, 2800);

  // Südosten: Grüner Ortsrand (Feldwege, 48 px)
  k.road('so-hofweg', 'Hofweg', 'feldweg', 'h', 2648, 2816, 3808);
  k.road('so-weiherweg', 'Weiherweg', 'feldweg', 'v', 3784, 2624, 3392);
  k.road('so-wanderweg', 'Wanderweg', 'feldweg', 'h', 3112, 2816, 3808);
  k.road('so-aussichtsweg', 'Aussichtsweg', 'feldweg', 'h', 3016, 3808, 4112);
  k.road('so-hangweg', 'Hangweg', 'feldweg', 'h', 3384, 3760, 4112);
  k.road('so-waldweg', 'Waldweg', 'feldweg', 'h', 3176, 3808, 4640);
}
