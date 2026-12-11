import type { MapKit } from './kit';

/**
 * Baugrundstücke (Paket 2): reservierte Flächen für die Bebauung aus Paket 3. Jedes Grundstück grenzt an die Gehwegkante
 * seiner Straße (keine unbeabsichtigten Spalten); Gebäude liegen in ihrem Grundstück. Alle Lagen sind Entscheidungen im
 * Rahmen der Delegation (Bauauftrag Paket 2/3), keine wiederhergestellten Originaldaten.
 */
export function addLots(k: MapKit): void {
  // ── Altstadt (Zentrum) ──────────────────────────────────────────────────────────────────────────────────────
  k.lot('lot-alt-buergerhaeuser-nw', 'altstadt', 'buergerhaeuser', 1904, 1520, 352, 304, 'Bürgerhäuser an der Nordgasse');
  k.lot('lot-alt-kirche', 'altstadt', 'kirche', 1904, 2064, 288, 176, 'Kirche');
  k.lot('lot-alt-pfarrhaus', 'altstadt', 'pfarrhaus', 2192, 2064, 128, 176, 'Pfarrhaus');
  k.lot('lot-alt-buergerhaeuser-n', 'altstadt', 'buergerhaeuser', 2320, 1536, 240, 224, 'Bürgerhäuser am Marktplatz Nordwest');
  k.lot('lot-alt-baeckerei', 'altstadt', 'baeckerei', 2384, 1760, 176, 144, 'Bäckerei');
  k.lot('lot-alt-eisdiele', 'altstadt', 'eisdiele', 2384, 1952, 176, 160, 'Eisdiele');
  k.lot('lot-alt-buergerhaus-sw', 'altstadt', 'buergerhaus', 2384, 2112, 176, 128, 'Bürgerhaus Südwest');
  k.lot('lot-alt-laden-sw', 'altstadt', 'laden', 2432, 2240, 128, 96, 'Kleiner Laden');
  k.lot('lot-alt-rathaus-west', 'altstadt', 'rathaus', 2560, 1536, 144, 240, 'Rathaus (Westflügel)');
  k.lot('lot-alt-rathaus-ost', 'altstadt', 'rathaus', 2752, 1536, 128, 240, 'Rathaus (Ostflügel)');
  k.lot('lot-alt-markthaus-sued-w', 'altstadt', 'buergerhaeuser', 2560, 2096, 144, 240, 'Häuser am Markt Süd');
  k.lot('lot-alt-markthaus-sued-o', 'altstadt', 'buergerhaeuser', 2752, 2096, 128, 240, 'Häuser am Markt Südost');
  k.lot('lot-alt-geschaefte-nordost', 'altstadt', 'geschaefte', 2880, 1536, 336, 176, 'Geschäftszeile Nordost');
  k.lot('lot-alt-markthaus-ost', 'altstadt', 'buergerhaeuser', 2880, 1712, 336, 192, 'Häuser am Markt Ost');
  k.lot('lot-alt-torhaus-sued', 'altstadt', 'buergerhaeuser', 2880, 1952, 224, 160, 'Haus an der Torgasse');
  k.lot('lot-alt-torhaus-ost', 'altstadt', 'buergerhaeuser', 3152, 1952, 64, 160, 'Torhaus am Hofgang');
  k.lot('lot-alt-hofhaeuser', 'altstadt', 'buergerhaeuser', 2880, 2112, 160, 224, 'Häuserzeile am Hinterhof');

  // ── Nordwesten: Schul- und Wohnviertel ──────────────────────────────────────────────────────────────────────
  k.lot('lot-nw-schule', 'schul_wohnviertel', 'schule', 864, 688, 672, 144, 'Schule');
  k.lot('lot-nw-bibliothek', 'schul_wohnviertel', 'bibliothek', 1632, 880, 432, 160, 'Stadtbibliothek');
  k.lotRow('lot-nw-nord', 'schul_wohnviertel', 'wohnhaeuser', 352, 352, 464, 240, 4);
  k.lot('lot-nw-west-1', 'schul_wohnviertel', 'wohnhaeuser', 352, 688, 416, 176);
  k.lot('lot-nw-west-2', 'schul_wohnviertel', 'wohnhaeuser', 352, 864, 416, 176);
  k.lot('lot-nw-west-3', 'schul_wohnviertel', 'wohnhaeuser', 352, 1136, 416, 176);
  k.lot('lot-nw-west-4', 'schul_wohnviertel', 'wohnhaeuser', 352, 1312, 416, 176);
  k.lot('lot-nw-sued-west', 'schul_wohnviertel', 'wohnhaeuser', 480, 1584, 288, 160);
  k.lot('lot-nw-mitte-1', 'schul_wohnviertel', 'wohnhaeuser', 864, 1136, 336, 176);
  k.lot('lot-nw-mitte-2', 'schul_wohnviertel', 'wohnhaeuser', 864, 1312, 336, 176);
  k.lot('lot-nw-mitte-3', 'schul_wohnviertel', 'wohnhaeuser', 1200, 1312, 336, 176);
  k.lot('lot-nw-sued-1', 'schul_wohnviertel', 'wohnhaeuser', 864, 1584, 336, 160);
  k.lot('lot-nw-sued-2', 'schul_wohnviertel', 'wohnhaeuser', 1200, 1584, 336, 160);
  k.lot('lot-nw-sued-3', 'schul_wohnviertel', 'wohnhaeuser', 1632, 1584, 144, 160);
  k.lot('lot-nw-ost-1', 'schul_wohnviertel', 'wohnhaeuser', 1632, 1312, 144, 176);
  k.lot('lot-nw-ost-2', 'schul_wohnviertel', 'wohnhaeuser', 2160, 688, 160, 352);

  // ── Nordosten: Gewerbegebiet ────────────────────────────────────────────────────────────────────────────────
  k.lot('lot-ne-logistik', 'gewerbegebiet', 'gewerbehalle', 2464, 352, 544, 336, 'Logistikhalle');
  k.lot('lot-ne-lager', 'gewerbegebiet', 'lager', 3024, 352, 544, 336, 'Lagerfläche und Halle');
  k.lot('lot-ne-halle-nord', 'gewerbegebiet', 'gewerbehalle', 3584, 352, 544, 336, 'Gewerbehalle Nord');
  k.lot('lot-ne-schreinerei', 'gewerbegebiet', 'gewerbehalle', 4144, 352, 624, 336, 'Schreinerei und Lager');
  k.lot('lot-ne-supermarkt', 'gewerbegebiet', 'supermarkt', 2464, 800, 448, 176, 'Supermarkt');
  k.lot('lot-ne-baumarkt', 'gewerbegebiet', 'baumarkt', 2912, 800, 464, 176, 'Baumarkt');
  k.lot('lot-ne-halle-mitte-1', 'gewerbegebiet', 'gewerbehalle', 3504, 800, 336, 288, 'Gewerbehalle Mitte West');
  k.lot('lot-ne-halle-mitte-2', 'gewerbegebiet', 'gewerbehalle', 3840, 800, 336, 288, 'Gewerbehalle Mitte Ost');
  k.lot('lot-ne-halle-ost', 'gewerbegebiet', 'gewerbehalle', 4288, 800, 288, 288, 'Gewerbehalle Ost');
  k.lot('lot-ne-autowerkstatt', 'gewerbegebiet', 'autowerkstatt', 3504, 1200, 336, 208, 'Autowerkstatt');
  k.lot('lot-ne-halle-sued-1', 'gewerbegebiet', 'gewerbehalle', 3840, 1200, 336, 336, 'Gewerbehalle Süd');
  k.lot('lot-ne-halle-sued-2', 'gewerbegebiet', 'gewerbehalle', 3504, 1536, 336, 288, 'Lagerhalle Süd');
  k.lot('lot-ne-halle-sued-3', 'gewerbegebiet', 'gewerbehalle', 3840, 1536, 336, 288, 'Gewerbehalle Süd Ost');
  // Tankstelle mit Vorfeld: Verkaufsgebäude (Bebauung) im Westen, Überdachung mit Tankinseln im Osten (ZH-R11)
  k.lot('lot-ne-tankstelle', 'gewerbegebiet', 'tankstelle', 3504, 1824, 672, 176, 'Tankstelle mit Vorfeld');
  k.lot('lot-ne-halle-ost-2', 'gewerbegebiet', 'gewerbehalle', 4288, 1200, 256, 336, 'Gewerbehalle Ost 2');
  k.lot('lot-ne-halle-ost-3', 'gewerbegebiet', 'gewerbehalle', 4288, 1536, 256, 288, 'Gewerbehalle Ost 3');
  k.lot('lot-ne-verlassene-werkstatt', 'gewerbegebiet', 'verlassene_werkstatt', 4672, 1264, 128, 192, 'Verlassene Werkstatt am Bahndamm');

  // ── Südwesten: Freizeit und Sport ───────────────────────────────────────────────────────────────────────────
  k.lot('lot-sw-vereinsheim', 'freizeit_sport', 'vereinsheim', 352, 2384, 368, 192, 'Vereinsheim');
  k.lot('lot-sw-sporthalle', 'freizeit_sport', 'sporthalle', 1248, 1872, 528, 240, 'Sporthalle');
  k.lot('lot-sw-wohn-1', 'freizeit_sport', 'wohnhaeuser', 1248, 2224, 272, 304);
  k.lot('lot-sw-wohn-2', 'freizeit_sport', 'wohnhaeuser', 1520, 2224, 256, 304);
  k.lot('lot-sw-wohnblock', 'freizeit_sport', 'wohnhaeuser', 1248, 2544, 544, 208, 'Wohnblock an der Sportallee');
  k.lot('lot-sw-sued-1', 'freizeit_sport', 'wohnhaeuser', 1792, 2544, 272, 208);
  k.lot('lot-sw-sued-2', 'freizeit_sport', 'wohnhaeuser', 2160, 2544, 256, 208);
  k.lot('lot-sw-sued-3', 'freizeit_sport', 'wohnhaeuser', 2416, 2544, 288, 208);
  k.lot('lot-sw-freibad-gebaeude', 'freizeit_sport', 'freibad', 896, 2880, 256, 368, 'Freibad: Eingang und Umkleiden');
  k.lot('lot-sw-park-1', 'freizeit_sport', 'wohnhaeuser', 2160, 2848, 272, 192);
  k.lot('lot-sw-park-2', 'freizeit_sport', 'wohnhaeuser', 2160, 3040, 272, 176);
  k.lot('lot-sw-park-3', 'freizeit_sport', 'wohnhaeuser', 2432, 2848, 272, 192);
  k.lot('lot-sw-park-4', 'freizeit_sport', 'wohnhaeuser', 2432, 3040, 272, 176);

  // ── Südosten: Grüner Ortsrand ───────────────────────────────────────────────────────────────────────────────
  k.lot('lot-so-haupthaus', 'gruener_ortsrand', 'bauernhof', 2848, 2672, 192, 160, 'Bauernhof: Wohnhaus');
  k.lot('lot-so-scheune', 'gruener_ortsrand', 'bauernhof', 3072, 2672, 288, 208, 'Bauernhof: Scheune');
  k.lot('lot-so-stall', 'gruener_ortsrand', 'bauernhof', 2848, 2848, 208, 128, 'Bauernhof: Stall');
  k.lot('lot-so-angelhuette', 'gruener_ortsrand', 'nebengebaeude', 3440, 2976, 128, 64, 'Hütte am Weiher');
  k.lot('lot-so-aussichtshuette', 'gruener_ortsrand', 'nebengebaeude', 4112, 2976, 96, 64, 'Hütte am Aussichtspunkt');
  k.lot('lot-so-eiskeller', 'gruener_ortsrand', 'eiskeller', 4112, 3344, 96, 96, 'Eiskeller-Zugang am Südhang');
  k.lot('lot-so-labor', 'gruener_ortsrand', 'labor', 4672, 3120, 128, 128, 'Forschungslabor in der Waldlichtung');
}
