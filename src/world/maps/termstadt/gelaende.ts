import type { MapKit } from '../zahlenheim/kit';
import { OSTBRUECKE_X, STEINBRUECKE_X, WESTBRUECKE_X } from './strassen';

/** Flussbett (y) und halbe Breite der Übergänge: Straßenbrücken samt Gehwegen 128 px, Steinbrücke 48 px. */
export const FLUSS = { y: 2144, h: 336 } as const;
const STRASSENBRUECKE = 64;
const FUSSBRUECKE = 24;

/** Gelände, Fluss und natürliche Weltgrenzen: Wald im Norden, Westen und Süden, Bahndamm im Osten. */
export function addTerrain(k: MapKit): void {
  k.area('burgberg', 'gruener_ortsrand', { x: 272, y: 304, w: 1232, h: 1840 });
  k.area('altstadt', 'altstadt', { x: 1504, y: 304, w: 3104, h: 1840 });
  k.area('bahnhofsviertel', 'schul_wohnviertel', { x: 4608, y: 304, w: 1504, h: 1840 });
  k.area('neubausiedlung', 'schul_wohnviertel', { x: 272, y: 2480, w: 1232, h: 2032 });
  k.area('sportpark', 'freizeit_sport', { x: 1504, y: 2480, w: 3104, h: 2032 });
  k.area('gewerbehafen', 'gewerbegebiet', { x: 4608, y: 2480, w: 1504, h: 2032 });
  const NAMEN: Readonly<Record<string, string>> = {
    burgberg: 'Burgberg', altstadt: 'Altstadt', bahnhofsviertel: 'Bahnhofsviertel', neubausiedlung: 'Neubausiedlung',
    sportpark: 'Sportpark und Badesee', gewerbehafen: 'Gewerbehafen',
  };
  for (const a of k.areas) a.name = NAMEN[a.id]!;

  // Randgürtel (fest)
  k.terr('gelaende-wald-nord', 'wald', { x: 0, y: 0, w: 6400, h: 304 }, true);
  k.terr('gelaende-wald-west-nord', 'wald', { x: 0, y: 304, w: 272, h: FLUSS.y - 304 }, true);
  k.terr('gelaende-wald-west-sued', 'wald', { x: 0, y: FLUSS.y + FLUSS.h, w: 272, h: 4512 - FLUSS.y - FLUSS.h }, true);
  k.terr('gelaende-wald-sued', 'wald', { x: 0, y: 4512, w: 6400, h: 288 }, true);

  // Uferwege (begehbar) und Fluss: Das Wasser spart die drei Brücken aus.
  k.terr('gelaende-ufer-nord', 'kies', { x: 272, y: 2112, w: 5792, h: 32 });
  k.terr('gelaende-ufer-sued', 'kies', { x: 272, y: 2480, w: 5792, h: 32 });
  const luecken = [
    [WESTBRUECKE_X, STRASSENBRUECKE],
    [STEINBRUECKE_X, FUSSBRUECKE],
    [OSTBRUECKE_X, STRASSENBRUECKE],
  ] as const;
  let von = 0;
  luecken.forEach(([mitte, halb], i) => {
    k.terr(`gelaende-fluss-${i + 1}`, 'wasser', { x: von, y: FLUSS.y, w: mitte - halb - von, h: FLUSS.h }, true);
    // Brückengeländer beidseitig, auf der Wasserseite
    for (const [seite, x] of [['west', mitte - halb - 8], ['ost', mitte + halb]] as const) k.fence(`gelaender-${i + 1}-${seite}`, x, FLUSS.y, 8, FLUSS.h);
    von = mitte + halb;
  });
  k.terr('gelaende-fluss-4', 'wasser', { x: von, y: FLUSS.y, w: 6112 - von, h: FLUSS.h }, true);
  // Bahndamm (fest) über die ganze Ostseite, auf einer Brücke über den Fluss
  k.terr('gelaende-bahn', 'bahn', { x: 6112, y: 304, w: 288, h: 4208 }, true);
  k.terr('gelaende-bahndamm-nord', 'schotter', { x: 6064, y: 304, w: 48, h: FLUSS.y - 304 });
  k.terr('gelaende-bahndamm-sued', 'schotter', { x: 6064, y: FLUSS.y + FLUSS.h, w: 48, h: 4512 - FLUSS.y - FLUSS.h });

  // Burgberg
  k.terr('gelaende-burgberg', 'huegel', { x: 272, y: 304, w: 1216, h: 1056 });
  k.terr('gelaende-bergwald-ost', 'wald', { x: 1312, y: 352, w: 144, h: 944 }, true);
  k.terr('gelaende-bergwald-west', 'wald', { x: 304, y: 944, w: 256, h: 480 }, true);
  k.terr('gelaende-burghof', 'kies', { x: 832, y: 608, w: 288, h: 144 });
  k.terr('gelaende-pad-burg', 'asphalt', { x: 736, y: 1376, w: 336, h: 80 });

  // Altstadt: Grünanlage im ehemaligen Stadtgraben, Baustelle am gesperrten Tunnel
  k.terr('gelaende-graben-nord', 'park', { x: 1616, y: 672, w: 2880, h: 128 });
  k.terr('gelaende-graben-west', 'park', { x: 1616, y: 800, w: 144, h: 1136 });
  k.terr('gelaende-graben-ost', 'park', { x: 4352, y: 800, w: 144, h: 1136 });
  k.terr('gelaende-graben-sued', 'park', { x: 1760, y: 1824, w: 2592, h: 112 });
  k.terr('gelaende-pad-altstadt', 'asphalt', { x: 1840, y: 1840, w: 432, h: 80 });
  k.terr('gelaende-hinterhof', 'garten', { x: 2000, y: 1216, w: 352, h: 208 });
  k.terr('gelaende-kirchhof', 'pflaster', { x: 3600, y: 1040, w: 512, h: 560 });
  k.terr('gelaende-tunnel', 'baustelle', { x: 2992, y: 304, w: 128, h: 32 }, true);

  // Bahnhofsviertel: Bahnsteig, Vorfeld, Hof
  k.terr('gelaende-bahnsteig', 'pflaster', { x: 6000, y: 912, w: 64, h: 912 });
  k.terr('gelaende-pad-bahnhof', 'asphalt', { x: 5664, y: 944, w: 304, h: 144 });
  k.terr('gelaende-bahnhof-garten', 'park', { x: 4624, y: 880, w: 928, h: 160 });

  // Neubausiedlung: Baustelle mit offenem Bauplatz, Parkplatz
  k.terr('gelaende-bauplatz', 'baustelle', { x: 736, y: 3504, w: 320, h: 320 });
  k.terr('gelaende-pad-siedlung', 'asphalt', { x: 1152, y: 2880, w: 336, h: 112 });

  // Sportpark und Badesee; die Kennung `gelaende-weiher` belebt den See mit Enten und Fischen
  k.terr('gelaende-pad-sport', 'asphalt', { x: 2640, y: 2944, w: 272, h: 176 });
  k.terr('gelaende-liegewiese', 'liegewiese', { x: 3088, y: 2912, w: 1344, h: 992 });
  k.terr('gelaende-strand', 'kies', { x: 3200, y: 2976, w: 1088, h: 864 });
  k.terr('gelaende-weiher', 'wasser', { x: 3264, y: 3040, w: 960, h: 736 }, true);
  k.terr('gelaende-suedwiese', 'liegewiese', { x: 1616, y: 4304, w: 2880, h: 208 });

  // Gewerbehafen: Hafenbecken mit Anschluss an den Fluss, Lagerflächen
  k.terr('gelaende-hafenbecken', 'wasser', { x: 5840, y: 2480, w: 208, h: 752 }, true);
  k.terr('gelaende-kai', 'pflaster', { x: 5760, y: 2512, w: 80, h: 784 });
  k.terr('gelaende-containerhof', 'asphalt', { x: 4624, y: 2688, w: 1024, h: 592 });
  k.terr('gelaende-werkhof', 'asphalt', { x: 4624, y: 3648, w: 1024, h: 272 });
}
