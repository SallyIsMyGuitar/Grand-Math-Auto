import { ZUSATZFAHRZEUGE } from '../fahrzeuge';
import type { DecorationSpec, WorldSpecV2 } from '../../spec/types';
import { Ausstatter, StadtBau } from '../stadtbau';
import { placesFuer } from '../orteWelten';
import { belebeWurzelburg } from './belebung';
import type { Kulissenbau } from './kulissen';

/**
 * Wurzelburg (Welt 4, W4-2): Waldstadt zwischen Burgfelsen und See nach `docs/wurzelburg/stadtplan-skizze.png` und WB-E1.
 * Im Norden liegen Burgfelsen, Wurzelwald und Steinbruch oberhalb der Waldstraße, in der Mitte Windpark, Altstadt und Kirmes,
 * im Süden Hafen und Strandbad am See sowie die Neustadt mit dem Bahnhof. Erste begehbare Fassung ohne Lehrkräfte, Aufträge
 * und Wurzelgänge (Innenräume, WB-E4). Raster 16 px; 80- und 48-px-Straßen liegen mit der Mitte auf 16·k + 8.
 */
export const WURZELBURG_WIDTH = 8192;
export const WURZELBURG_HEIGHT = 6144;
export const WURZELBURG_START = { x: 4096, y: 3264 } as const;

const UFER = 5360;

function gelaende(k: StadtBau): void {
  k.viertel('altstadt', 'Altstadt', 'altstadt', { x: 2800, y: 2112, w: 2544, h: 1728 });
  k.viertel('burgfelsen', 'Burgfelsen', 'gruener_ortsrand', { x: 256, y: 256, w: 2544, h: 896 });
  k.viertel('wurzelwald', 'Wurzelwald', 'gruener_ortsrand', { x: 2800, y: 256, w: 3072, h: 896 });
  k.viertel('steinbruch', 'Schlucht und Steinbruch', 'gewerbegebiet', { x: 5872, y: 256, w: 2064, h: 1856 });
  k.viertel('windpark', 'Windpark', 'gruener_ortsrand', { x: 256, y: 1152, w: 2544, h: 1792 });
  k.viertel('kirmes', 'Kirmesplatz', 'freizeit_sport', { x: 5344, y: 2112, w: 2592, h: 1024 });
  k.viertel('seehafen', 'Seehafen', 'schul_wohnviertel', { x: 256, y: 2944, w: 2544, h: 3200 });
  k.viertel('seeufer', 'Seeufer und Strandbad', 'freizeit_sport', { x: 2800, y: 3840, w: 2544, h: 2304 });
  k.viertel('neustadt', 'Neustadt und Bahnhof', 'schul_wohnviertel', { x: 5344, y: 3136, w: 2592, h: 3008 });

  k.rand('wald', 'n', 256);
  k.rand('wald', 'w', 256, 'gelaende-rand-w', [256, 256]);
  k.rand('bahn', 'e', 256, 'gelaende-bahn', [256, 256]);
  k.terr('gelaende-bahndamm', 'schotter', { x: 7888, y: 256, w: 48, h: 5632 });
  // See im Süden; Mole, Anleger und Badesteg ragen hinein
  const see = (n: number, x0: number, x1: number, y0 = UFER): void => k.terr(`gelaende-see-${n}`, 'wasser', { x: x0, y: y0, w: x1 - x0, h: WURZELBURG_HEIGHT - y0 }, true);
  see(1, 0, 1184);
  see(2, 1184, 1344, 5760);
  see(3, 1344, 2064);
  see(4, 2064, 2128, 5632);
  see(5, 2128, 4032);
  see(6, 4032, 4128, 5696);
  see(7, 4128, 6016);
  k.terr('gelaende-wald-suedost', 'wald', { x: 6016, y: 5888, w: 2176, h: 256 }, true);
  k.terr('gelaende-mole', 'pflaster', { x: 1184, y: UFER, w: 160, h: 400 });
  k.terr('gelaende-anleger', 'kies', { x: 2064, y: UFER, w: 64, h: 272 });
  k.terr('gelaende-badesteg', 'kies', { x: 4032, y: UFER, w: 96, h: 336 });

  // Burgfelsen
  k.terr('gelaende-burgfelsen', 'huegel', { x: 256, y: 256, w: 2496, h: 832 });
  k.terr('gelaende-fels-west', 'schotter', { x: 352, y: 304, w: 832, h: 256 }, true);
  k.terr('gelaende-fels-ost', 'schotter', { x: 2192, y: 304, w: 448, h: 384 }, true);
  k.terr('gelaende-graben-west', 'wasser', { x: 1296, y: 816, w: 384, h: 64 }, true);
  k.terr('gelaende-graben-ost', 'wasser', { x: 1728, y: 816, w: 384, h: 64 }, true);

  // Wurzelwald mit Waldweiher
  k.terr('gelaende-wurzelwald', 'park', { x: 2800, y: 256, w: 3024, h: 832 });
  k.terr('gelaende-dickicht', 'wald', { x: 2864, y: 256, w: 512, h: 320 }, true);
  k.terr('gelaende-hoehlenfels', 'schotter', { x: 5072, y: 256, w: 512, h: 240 }, true);
  k.terr('gelaende-weiher', 'wasser', { x: 4720, y: 832, w: 256, h: 160 }, true);

  // Schlucht (nur auf der Schluchtbrücke zu queren) und Steinbruch
  for (const [n, y0, y1] of [[1, 256, 1088], [2, 1216, 1984]] as const) {
    k.terr(`gelaende-schlucht-${n}`, 'schotter', { x: 5872, y: y0, w: 192, h: y1 - y0 }, true);
    k.terr(`gelaende-schluchtbach-${n}`, 'wasser', { x: 5936, y: y0, w: 64, h: y1 - y0 }, true);
  }
  k.terr('gelaende-steinbruch', 'kies', { x: 6112, y: 304, w: 1600, h: 784 });
  k.terr('gelaende-abbau-1', 'schotter', { x: 6800, y: 304, w: 912, h: 176 }, true);
  k.terr('gelaende-abbau-2', 'schotter', { x: 7536, y: 480, w: 176, h: 336 }, true);
  k.terr('gelaende-halde', 'baustelle', { x: 6880, y: 640, w: 192, h: 128 }, true);

  // Windpark auf der Hochebene
  k.terr('gelaende-hochebene', 'huegel', { x: 1408, y: 1216, w: 1344, h: 848 });
  k.terr('gelaende-hochebene-sued', 'huegel', { x: 1408, y: 2160, w: 1344, h: 720 });
  k.terr('gelaende-feld-1', 'acker', { x: 352, y: 1248, w: 832, h: 672 });
  k.terr('gelaende-feld-2', 'acker', { x: 352, y: 2032, w: 832, h: 768 });

  k.terr('gelaende-kirmes', 'kies', { x: 5408, y: 2160, w: 1376, h: 912 });
  k.terr('gelaende-hafen', 'pflaster', { x: 304, y: 4928, w: 2400, h: UFER - 4928 });
  k.terr('gelaende-strand', 'kies', { x: 2800, y: 5072, w: 3216, h: UFER - 5072 });
  k.terr('gelaende-liegewiese', 'liegewiese', { x: 2800, y: 4928, w: 3216, h: 144 });
  k.terr('gelaende-bahnhofvorplatz', 'pflaster', { x: 6928, y: 3216, w: 656, h: 560 });
}

function strassen(k: StadtBau): void {
  k.road('waldstrasse', 'Waldstraße', 'haupt', 'h', 1152, 1296, 6896);
  k.road('uferstrasse', 'Uferstraße', 'haupt', 'h', 4864, 1296, 6896);
  k.road('ring-west', 'Hochebenenstraße', 'haupt', 'v', 1344, 1104, 4912);
  k.road('ring-ost', 'Neustadtring', 'haupt', 'v', 6848, 1104, 5824);
  // Hauptkreuz, an der Altstadt versetzt
  k.road('hauptstrasse-west', 'Windradstraße', 'haupt', 'h', 2944, 320, 3712);
  k.road('bahnuebergang', 'Bahnhofstraße', 'haupt', 'h', 3136, 4480, 7920);
  k.road('hauptstrasse-nord', 'Wurzelallee', 'haupt', 'v', 4288, 1152, 2624);
  k.road('hauptstrasse-sued', 'Seeallee', 'haupt', 'v', 3904, 3456, 4864);
  // Rund um den Wurzelplatz
  k.road('platz-nord', 'Am Wurzelplatz', 'quartier', 'h', 2624, 3680, 4512);
  k.road('platz-sued', 'Am Wurzelplatz', 'quartier', 'h', 3456, 3680, 4512);
  k.road('platz-west', 'Am Wurzelplatz', 'quartier', 'v', 3712, 2592, 3488);
  k.road('platz-ost', 'Am Wurzelplatz', 'quartier', 'v', 4480, 2592, 3488);
  // Viertelstraßen
  k.road('eichenweg', 'Eichenweg', 'quartier', 'v', 2800, 1152, 4864);
  k.road('erlenweg', 'Erlenweg', 'quartier', 'v', 5344, 1152, 4864);
  k.road('buchenweg', 'Buchenweg', 'quartier', 'h', 2112, 1344, 6848);
  k.road('birkenweg', 'Birkenweg', 'quartier', 'h', 3840, 1344, 6848);
  k.road('ahornweg', 'Ahornweg', 'quartier', 'h', 1632, 2800, 5344);
  k.road('weidenweg', 'Weidenweg', 'quartier', 'h', 4352, 1344, 5344);
  k.road('ulmenweg', 'Ulmenweg', 'quartier', 'v', 6096, 3136, 4864);
  k.road('fischerweg', 'Fischerweg', 'quartier', 'v', 2064, 2944, 4864);
  // Altstadtgassen
  k.road('wurzelgasse-west', 'Knollengasse', 'altstadt', 'v', 3264, 2144, 3808);
  k.road('wurzelgasse-ost', 'Rindengasse', 'altstadt', 'v', 4896, 2144, 3808);
  // Burg, Wald, Windpark, Steinbruch
  k.road('burgweg', 'Burgweg', 'feldweg', 'v', 1704, 784, 1120);
  k.road('felsentreppe-1', 'Felsentreppe', 'fussgaenger', 'v', 520, 800, 1072);
  k.road('felsentreppe-2', 'Felsentreppe', 'fussgaenger', 'h', 712, 672, 1296);
  k.road('waldweg-1', 'Waldweg', 'fussgaenger', 'v', 3592, 704, 1088);
  k.road('waldweg-2', 'Waldweg', 'fussgaenger', 'h', 728, 3568, 5328);
  k.road('waldweg-3', 'Waldweg', 'fussgaenger', 'v', 5304, 752, 1088);
  k.road('waldweg-4', 'Waldweg', 'fussgaenger', 'v', 4328, 608, 704);
  k.road('windweg', 'Windweg', 'feldweg', 'v', 2072, 1184, 2896);
  k.road('feldweg-west', 'Feldweg', 'feldweg', 'h', 1976, 320, 1312);
  k.road('steinbruchweg', 'Steinbruchweg', 'gewerbe', 'v', 6600, 512, 1152);

  k.turn('wende-burg', 1640, 928);
  k.turn('wende-steinbruch', 6536, 512);
  k.turn('wende-west', 320, 2880);
  k.fence('sperre-west', 288, 2880, 16, 128);
  k.turn('wende-ost', 7760, 3072);
  k.fence('sperre-bahn', 7920, 3072, 16, 128);
  k.turn('wende-sued', 6784, 5696);
  k.fence('sperre-sued', 6784, 5840, 128, 16);
}

function plaetze(k: StadtBau): void {
  k.offenerPlatz('wurzelplatz', 'Wurzelplatz', { x: 3776, y: 2880, w: 640, h: 512 }, 'pflaster', 'jahresringe');
  k.enclosed('burghof', 'Burghof', { x: 1456, y: 496, w: 496, h: 288 }, 'hof', [{ edge: 's', at: 1704 }], ['n', 'w', 'e']);
  k.offenerPlatz('felsenkanzel', 'Felsenkanzel', { x: 400, y: 608, w: 272, h: 192 }, 'pflaster');
  k.offenerPlatz('aussichtskanzel', 'Aussichtskanzel', { x: 6112, y: 1232, w: 224, h: 192 }, 'pflaster');
  k.offenerPlatz('spielplatz', 'Spielplatz', { x: 4384, y: 1248, w: 416, h: 288 }, 'park');
  k.offenerPlatz('hafenplatz', 'Hafenplatz', { x: 1504, y: 4976, w: 480, h: 320 }, 'pflaster');
  k.enclosed('schulhof', 'Schulhof', { x: 2864, y: 4128, w: 448, h: 144 }, 'hof', [{ edge: 'e', at: 4200 }], ['n']);
}

function bebauung(k: StadtBau): void {
  const G = 'gruener_ortsrand';
  // Burgfelsen
  k.haus('burg-palas', G, 'burg', 1392, 320, 624, 176, 'Wurzelburg');
  k.haus('burg-west', G, 'burg', 1328, 496, 128, 288);
  k.haus('burg-ost', G, 'burg', 1952, 496, 128, 288);
  k.haus('torwache', G, 'stein', 1888, 944, 128, 96, 'Torwache');
  // Wurzelwald
  k.haus('foersterei', G, 'bauernhof', 3680, 816, 256, 176, 'Försterei');
  k.haus('hoehle', G, 'stein', 5248, 496, 128, 112, 'Tropfsteinhöhle');
  k.haus('holzlager', G, 'scheune', 3984, 832, 224, 144, 'Holzlager');
  k.haus('wurzelloch', G, 'stein', 4496, 528, 80, 64, 'Wurzelkammer');
  // Steinbruch
  const W = 'gewerbegebiet';
  k.haus('steinbruch', W, 'werk', 6144, 336, 336, 192, 'Steinbruch');
  k.haus('kran', W, 'turm', 7216, 576, 112, 112, 'Kran', { roofColor: 0xf8b425, features: ['kran'] });
  k.haus('steinmetz', W, 'halle', 6176, 800, 304, 192, 'Steinmetz');
  k.block('bruch-n', W, 6928, 1248, 7840, 2048, 3, 2, { bauart: 'halle' });
  k.block('bruch-s', 'schul_wohnviertel', 6160, 1488, 6768, 2048, 2, 2, { gaerten: [[0, 1]] });

  // Windpark
  for (const [i, x, y] of [[1, 1536, 1328], [2, 1840, 1680], [3, 2304, 1328], [4, 2512, 1744], [5, 1536, 2288], [6, 2336, 2272], [7, 1808, 2608], [8, 640, 1424], [9, 736, 2272]] as const) {
    k.haus(`windrad-${i}`, G, 'turm', x, y, 96, 96, undefined, { wall: 0xfbf3de, roofColor: 0xa69e99, features: ['windrad'] });
  }
  k.haus('umspannwerk', W, 'modern', 2416, 2608, 304, 208, 'Umspannwerk');

  // Altstadt um den Wurzelplatz
  const A = 'altstadt';
  const alt = { bauart: 'buergerhaus' } as const;
  k.haus('rathaus', A, 'rathaus', 3792, 2688, 288, 160, 'Rathaus');
  k.haus('bibliothek', A, 'amt', 4128, 2688, 288, 160, 'Bibliothek');
  k.haus('cafe', A, 'laden', 3472, 3024, 176, 160, 'Café Wurzelwerk');
  k.haus('baeckerei', A, 'laden', 3312, 3024, 112, 160, 'Bäckerei', { module: 'baeckerei' });
  k.haus('kirche', A, 'kirche', 4560, 2688, 288, 176, 'Kirche');
  k.haus('gasthaus', A, 'laden', 4560, 3216, 288, 208, 'Zur Alten Wurzel');
  k.haus('eisdiele', A, 'laden', 4560, 2912, 128, 144, 'Eisdiele', { module: 'eisdiele' });
  k.block('alt-nw1', A, 2864, 2176, 3216, 2864, 2, 3, { ...alt, gaerten: [[1, 0]] });
  k.block('alt-nw2', A, 3312, 2176, 3648, 2864, 2, 3, { ...alt, gaerten: [[1, 1]] });
  k.block('alt-n', A, 3712, 2176, 4208, 2560, 3, 2, { ...alt, gaerten: [[0, 1]] });
  k.block('alt-no1', A, 4368, 2176, 4848, 2560, 3, 2, alt);
  k.block('alt-no2', A, 4944, 2176, 5280, 3056, 2, 4, { ...alt, gaerten: [[1, 1]] });
  k.block('alt-sw1', A, 2864, 3024, 3216, 3776, 2, 3, { ...alt, gaerten: [[1, 1]] });
  k.block('alt-sw2', A, 3312, 3232, 3648, 3392, 2, 1, alt);
  k.block('alt-s', A, 3312, 3536, 3824, 3776, 3, 1, alt);
  k.block('alt-so1', A, 3984, 3536, 4848, 3776, 4, 1, alt);
  k.block('alt-so2', A, 4944, 3216, 5280, 3776, 2, 2, alt);

  // Wohnviertel nördlich der Altstadt
  const B = 'schul_wohnviertel';
  k.block('nord-1', B, 3536, 1232, 4208, 1568, 3, 1);
  k.block('nord-2', B, 2864, 1696, 4208, 2048, 6, 1, { gaerten: [[0, 3]] });
  k.block('nord-3', B, 4864, 1232, 5280, 1568, 2, 1);
  k.block('nord-4', B, 4368, 1696, 5280, 2048, 4, 1, { gaerten: [[0, 1]] });
  k.block('nord-5', B, 5424, 1232, 5824, 2048, 2, 3, { gaerten: [[1, 0]] });

  // Kirmes
  const F = 'freizeit_sport';
  k.haus('riesenrad', F, 'bude', 6000, 2448, 304, 304, 'Riesenrad', { roofColor: 0x3a70c2, features: ['riesenrad'] });
  k.haus('losbude', F, 'bude', 5568, 2272, 160, 112, 'Losbude');
  k.haus('karussell', F, 'bude', 5552, 2720, 208, 208, undefined, { roofColor: 0xf8b425, features: ['rondell'] });
  k.haus('geisterbahn', F, 'modern', 6480, 2256, 256, 176, 'Geisterbahn', { roofColor: 0x46454c });
  k.haus('mandeln', F, 'bude', 6528, 2816, 160, 112, 'Gebrannte Mandeln', { roofColor: 0xe77fa6 });
  k.block('kirmes-ost', B, 6928, 2720, 7840, 3024, 4, 1, { gaerten: [[0, 1]] });

  // Hinterland des Hafens
  k.block('hafen-1', B, 1424, 3024, 2000, 3776, 3, 3, { gaerten: [[1, 1]] });
  k.block('hafen-2', B, 2128, 3024, 2736, 3776, 3, 3, { gaerten: [[0, 1]] });
  k.block('hafen-3', B, 1424, 3904, 2000, 4288, 3, 1);
  k.block('hafen-4', B, 2128, 3904, 2736, 4288, 3, 1);
  k.haus('bauernhof', G, 'bauernhof', 832, 3120, 304, 208, 'Hof Knollinger');
  k.haus('hofscheune', G, 'scheune', 832, 3424, 304, 192, 'Scheune');
  // Seehafen
  k.haus('leuchtturm', F, 'turm', 1216, 5600, 96, 96, 'Leuchtturm', { wall: 0xfbf3de, roofColor: 0xdc3132, features: ['leuchtfeuer'] });
  k.haus('hafenkontor', F, 'amt', 2096, 4976, 288, 176, 'Hafenkontor');
  k.haus('fischhalle', F, 'halle', 768, 4976, 352, 192, 'Fischhalle');
  k.haus('bootsbau', F, 'scheune', 2448, 4976, 224, 176, 'Bootsbau');
  // Strandbad
  k.haus('strandbad', F, 'vereinsheim', 3456, 4960, 320, 128, 'Strandbad');
  k.haus('bootsverleih', F, 'huette', 4576, 5088, 208, 112, 'Bootsverleih');
  k.haus('sprungturm', F, 'huette', 4032, 5600, 96, 64, 'Sprungturm');
  k.haus('strandkiosk', F, 'laden', 5136, 4960, 176, 128, 'Strandkiosk');
  // Wohnviertel am See
  k.haus('schule', B, 'schule', 2864, 3920, 448, 208, 'Waldschule');
  k.block('see-1', B, 3376, 3920, 3824, 4288, 2, 2, { gaerten: [[1, 0]] });
  k.block('see-2', B, 2864, 4416, 3824, 4784, 4, 2, { gaerten: [[0, 1], [1, 2]] });
  k.block('see-3', B, 3984, 3920, 5280, 4288, 5, 2, { gaerten: [[0, 2], [1, 3]] });
  k.block('see-4', B, 3984, 4416, 5280, 4784, 5, 2, { gaerten: [[1, 1], [0, 3]] });

  // Neustadt und Bahnhof
  k.haus('bahnhof', B, 'bahnhof', 7616, 3296, 240, 416, 'Bahnhof');
  k.haus('vermessungsamt', B, 'amt', 5424, 3232, 304, 224, 'Vermessungsamt');
  k.haus('glaserei', B, 'modern', 6464, 3232, 304, 224, 'Glaserei');
  k.haus('supermarkt', W, 'markt', 6944, 3920, 400, 224, 'Supermarkt');
  k.haus('postamt', B, 'amt', 5792, 3232, 240, 224, 'Post');
  k.haus('museum', B, 'amt', 6160, 3232, 256, 224, 'Museum');
  k.block('neu-1', B, 5424, 3520, 6032, 3776, 3, 1);
  k.block('neu-2', B, 6160, 3520, 6768, 3776, 3, 1);
  k.block('neu-3', B, 5424, 3920, 6032, 4784, 2, 3, { gaerten: [[1, 1]] });
  k.block('neu-4', B, 6160, 3920, 6768, 4784, 2, 3, { gaerten: [[1, 0]] });
  k.block('neu-5', B, 6928, 4304, 7840, 4960, 4, 2, { gaerten: [[0, 1], [1, 3]] });
  k.block('neu-6', B, 6048, 4960, 6768, 5632, 3, 2, { gaerten: [[0, 1]] });

  // GO-1: betretbare Betriebe in den Häuserblöcken (Räume und Personen in `interiors/orteBetriebe34.ts`)
  k.widme(
    ['nord-2-12', 'Geigenbau', 'laden'],
    ['nord-4-11', 'Holzspielzeug', 'laden'],
    ['bruch-s-21', 'Steine und Kristalle', 'laden'],
    ['bruch-n-22', 'Pilzzucht', 'halle'],
    ['bruch-n-11', 'Kletterhalle', 'halle'],
    ['alt-nw2-32', 'Kräuterladen', 'laden'],
    ['alt-n-22', 'Buchbinderei', 'laden'],
    ['alt-so1-13', 'Weberei', 'laden'],
    ['alt-sw1-31', 'Schuhmacher', 'laden'],
    ['hafen-2-31', 'Segelmacherei', 'scheune'],
    ['see-3-22', 'Malschule am See', 'vereinsheim'],
    ['neu-3-12', 'Fahrradladen', 'laden'],
    ['neu-4-12', 'Radio Wurzelfunk', 'modern'],
  );
  k.beschrifteWohnhaeuser();
}

function verkehr(k: StadtBau): void {
  for (let i = 0; i < 6; i++) k.park(`p-bahnhof-${i + 1}`, 6992 + i * 72, 3264, 0, i === 1 ? 'auto-bahnhof-1' : i === 4 ? 'auto-bahnhof-2' : undefined);
  for (let i = 0; i < 4; i++) k.park(`p-hafen-${i + 1}`, 440 + i * 72, 5000, 0, i === 2 ? 'auto-hafen' : undefined);
  k.vehicles.push({ id: 'auto-altstadt', type: 'car', x: 3264, y: 2520, heading: Math.PI / 2 });
  k.vehicles.push({ id: 'auto-steinbruch', type: 'car', x: 6600, y: 800, heading: Math.PI / 2 });
  k.vehicles.push({ id: 'traktor-hochebene', type: 'car', kind: 'traktor', x: 800, y: 1976, heading: 0 });
  k.vehicles.push({ id: 'fahrrad-schule', type: 'car', kind: 'fahrrad', x: 3200, y: 3856, heading: 0 });
  k.vehicles.push({ id: 'fahrrad-strand', type: 'car', kind: 'fahrrad', x: 3300, y: 5000, heading: 0 });
}

/** Der Riesenbaum „Alte Wurzel“: Krone von 256 px, fester Stamm von 72 px. */
const ALTE_WURZEL: DecorationSpec = {
  id: 'ausst-alte-wurzel',
  kind: 'baum',
  rect: { x: 4200, y: 320, w: 256, h: 256 },
  channel: 'beide',
  collider: { x: 4292, y: 412, w: 72, h: 72 },
  variant: 2,
};

/** Ergebnis des letzten Kartenbaus (Test: Was fand keinen Platz?). */
export let letzteKulissen: Kulissenbau | null = null;

function ausstattung(k: StadtBau): void {
  // Vor dem Ausstatter anlegen und als Ort freihalten: Unter der Krone wächst nichts.
  const a = new Ausstatter(k, [ALTE_WURZEL.rect]);
  k.decorations.push(ALTE_WURZEL);
  a.put('brunnen', 4070, 3100, 52, 52);
  a.baenke([3960, 3040], [4190, 3040], [3960, 3190], [4190, 3190], [440, 650], [580, 650], [6140, 1270], [6260, 1270], [1540, 5010], [1900, 5010], [1540, 5240], [1900, 5240]);
  a.put('brunnen', 1718, 5110, 52, 52);
  a.baenke([4180, 640], [4420, 640], [4660, 780], [5010, 880]);

  a.put('schaukel', 4440, 1290, 72, 32);
  a.put('rutsche', 4560, 1290, 28, 64);
  a.put('klettergeruest', 4640, 1300, 48, 48);
  a.put('sandkasten', 4450, 1400, 72, 48);
  a.put('wippe', 4600, 1420, 64, 16);

  for (const [x, y] of [[5480, 2480], [5800, 2230], [5880, 2230], [5820, 2900], [5900, 2900], [6340, 2240], [6380, 2900]] as const) a.put('marktstand', x, y, 44, 30, (x / 20) % 2);
  for (const [x, y] of [[6700, 860], [6760, 900], [7000, 960], [640, 5080], [700, 5140], [2500, 5220], [6400, 1030]] as const) a.put('container', x, y, 42, 16, (x / 20) % 4);
  for (const [x, y] of [[6840, 560], [7120, 820], [1160, 5080], [2400, 5250]] as const) a.put('palette', x, y, 26, 16);
  for (let i = 0; i < 14; i++) a.put('liege', 2920 + i * 150, 5200 + (i % 3) * 36, 28, 12);
  for (let i = 0; i < 6; i++) a.put('fahrradstaender', 7080 + i * 60, 3560, 40, 16);
  a.baenke([7080, 3440], [7280, 3440], [7480, 3440]);

  a.laternen();
  a.gaertenEinrichten();
  letzteKulissen = belebeWurzelburg(a);
  a.hain({ x: 2800, y: 256, w: 3024, h: 832 }, 84, 0.72);
  a.hain({ x: 304, y: 560, w: 2448, h: 520 }, 128, 0.5);
  a.hain({ x: 2100, y: 304, w: 660, h: 700 }, 110, 0.6);
  a.hain({ x: 1408, y: 1216, w: 1344, h: 1680 }, 190, 0.45);
  a.hain({ x: 304, y: 3040, w: 500, h: 1800 }, 104, 0.7);
  a.hain({ x: 1190, y: 1248, w: 90, h: 1600 }, 100, 0.7);
  a.hain({ x: 304, y: 1190, w: 48, h: 1700 }, 90, 0.7);
  a.hain({ x: 6352, y: 1232, w: 420, h: 220 }, 100, 0.6);
  a.hain({ x: 2800, y: 4928, w: 3200, h: 144 }, 120, 0.5);
  a.hain({ x: 7440, y: 3860, w: 420, h: 400 }, 100, 0.6);
  a.hain({ x: 6100, y: 5700, w: 660, h: 180 }, 100, 0.7);
  a.hain({ x: 6930, y: 5010, w: 900, h: 870 }, 104, 0.7);
  a.hain({ x: 6930, y: 2120, w: 900, h: 560 }, 104, 0.7);
  a.hain({ x: 800, y: 3680, w: 470, h: 1160 }, 104, 0.7);
  a.hain({ x: 1420, y: 4410, w: 580, h: 380 }, 100, 0.7);
  a.hain({ x: 2120, y: 4410, w: 620, h: 380 }, 100, 0.7);
  a.hain({ x: 2860, y: 1220, w: 640, h: 350 }, 100, 0.7);
}

export function buildWurzelburgSpec(): WorldSpecV2 {
  const k = new StadtBau(WURZELBURG_WIDTH, WURZELBURG_HEIGHT, 'wurzelburg');
  k.playerStart = WURZELBURG_START;
  gelaende(k);
  strassen(k);
  plaetze(k);
  bebauung(k);
  verkehr(k);
  k.places.push(...placesFuer('wurzelburg'));
  ausstattung(k);
  k.vehicles.push(...ZUSATZFAHRZEUGE.wurzelburg);
  return k.toSpec({
    id: 'wurzelburg',
    displayName: 'Wurzelburg',
    hudTitle: 'Wurzelburg',
    placeholder: false,
    stadtstil: 'wurzelburg',
    width: WURZELBURG_WIDTH,
    height: WURZELBURG_HEIGHT,
    grid: 16,
    borderThickness: 16,
    playerStart: { ...WURZELBURG_START },
    sidewalkWidth: 16,
  });
}
