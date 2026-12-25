import { ZUSATZFAHRZEUGE } from '../fahrzeuge';
import type { RectSpec, WorldSpecV2 } from '../../spec/types';
import { Ausstatter, StadtBau } from '../stadtbau';
import { placesFuer } from '../orteWelten';
import { KULISSEN, STANDFLAECHE } from './belebung';

/**
 * Achsenburg (Welt 3, W3-2): Koordinatenstadt am Burgberg nach `docs/achsenburg/stadtplan-skizze.png` und AB-E1. Neun Stadtbereiche um den Ursprung;
 * x-Achse und y-Achse kreuzen sich am Ursprungsplatz, die Ringstraße fasst die Stadt ein. Erste begehbare Fassung ohne
 * Lehrkräfte, Aufträge und Innenräume. Raster 16 px; 80- und 48-px-Straßen liegen mit der Mitte auf 16·k + 8.
 */
export const ACHSENBURG_WIDTH = 7296;
export const ACHSENBURG_HEIGHT = 5504;

/** Ursprung (0 | 0) der Stadtkoordinaten: Mitte des Ursprungsplatzes mit dem Achsenstein. */
export const URSPRUNG = { x: 3648, y: 2752 } as const;
/** Weltpixel je Stadteinheit. */
export const EINHEIT = 160;
export const ACHSENBURG_START = { x: 3648, y: 2864 } as const;

const zahl = (v: number): string => (v < 0 ? `−${-v}` : String(v));
/** Stadtkoordinate eines Punkts, auf ganze Einheiten gerundet (y wächst nach Norden). */
export const koordinate = (x: number, y: number): string => {
  const a = Math.round((x - URSPRUNG.x) / EINHEIT) + 0;
  const b = Math.round((URSPRUNG.y - y) / EINHEIT) + 0;
  return `(${zahl(a)} | ${zahl(b)})`;
};
const hausnummer = (r: RectSpec): string => koordinate(r.x + r.w / 2, r.y + r.h / 2);

/** Bahnsteige der Standseilbahn; hier bleibt alles frei. */
const BAHNSTEIGE: readonly RectSpec[] = [{ x: 3872, y: 1424, w: 64, h: 48 }, { x: 3872, y: 1632, w: 64, h: 48 }];

function gelaende(k: StadtBau): void {
  k.viertel('altstadt', 'Altstadt am Ursprung', 'altstadt', { x: 2400, y: 1904, w: 2496, h: 1696 });
  k.viertel('bahnhofsviertel', 'Bahnhofsviertel', 'schul_wohnviertel', { x: 256, y: 256, w: 2144, h: 1648 });
  k.viertel('burgberg', 'Burgberg', 'gruener_ortsrand', { x: 2400, y: 256, w: 2496, h: 1648 });
  k.viertel('weinberge', 'Weinberge', 'gruener_ortsrand', { x: 4896, y: 256, w: 2144, h: 1648 });
  k.viertel('jahrmarkt', 'Jahrmarkt und Messe', 'freizeit_sport', { x: 256, y: 1904, w: 2144, h: 1696 });
  k.viertel('gitterviertel', 'Gitterviertel', 'schul_wohnviertel', { x: 4896, y: 1904, w: 2144, h: 1696 });
  k.viertel('baggersee', 'Baggersee und Kieswerk', 'gewerbegebiet', { x: 256, y: 3600, w: 2144, h: 1648 });
  k.viertel('stadtpark', 'Stadtpark und Sportplatz', 'freizeit_sport', { x: 2400, y: 3600, w: 2496, h: 1648 });
  k.viertel('gewerbegebiet', 'Gewerbegebiet', 'gewerbegebiet', { x: 4896, y: 3600, w: 2144, h: 1648 });

  k.rand('wald', 'n', 256);
  k.rand('wald', 's', 256);
  k.rand('bahn', 'w', 256, 'gelaende-bahn', [256, 256]);
  k.rand('wald', 'e', 256, 'gelaende-rand-e', [256, 256]);
  k.terr('gelaende-bahndamm', 'schotter', { x: 256, y: 256, w: 48, h: 4992 });
  k.terr('gelaende-huegel-ost', 'huegel', { x: 6656, y: 256, w: 384, h: 4992 });

  // Burgberg: Hügel mit zwei bewaldeten Steilhängen, dazwischen der Aufstieg
  k.terr('gelaende-burgberg', 'huegel', { x: 2448, y: 704, w: 2400, h: 1152 });
  k.terr('gelaende-hang-west', 'wald', { x: 2976, y: 1408, w: 448, h: 320 }, true);
  k.terr('gelaende-hang-ost', 'wald', { x: 4144, y: 1408, w: 448, h: 320 }, true);
  k.terr('gelaende-hang-nordost', 'wald', { x: 4256, y: 768, w: 448, h: 384 }, true);
  // Trasse der Standseilbahn mit Bahnsteigen an der Westseite (leben/seilbahn.ts)
  k.terr('gelaende-seilbahn', 'bahn', { x: 3936, y: 1424, w: 48, h: 256 }, true);
  for (const b of BAHNSTEIGE) k.terr(`gelaende-bahnsteig-${b.y === 1424 ? 'berg' : 'tal'}`, 'pflaster', b);

  // Weinberge: Terrassen zwischen den Serpentinen
  k.terr('gelaende-weinberg', 'huegel', { x: 4944, y: 704, w: 1584, h: 1152 });
  k.terr('gelaende-terrasse-1', 'acker', { x: 5264, y: 736, w: 960, h: 224 });
  k.terr('gelaende-terrasse-2', 'acker', { x: 5264, y: 1040, w: 960, h: 208 });
  k.terr('gelaende-terrasse-3', 'acker', { x: 5264, y: 1328, w: 960, h: 208 });

  // Jahrmarkt und Messe
  k.terr('gelaende-jahrmarkt', 'kies', { x: 768, y: 1952, w: 1584, h: 736 });
  k.terr('gelaende-messe', 'asphalt', { x: 768, y: 2816, w: 1584, h: 736 });

  // Baggersee mit Insel (Damm im Osten) und Kieswerk
  k.terr('gelaende-seeufer', 'kies', { x: 768, y: 3648, w: 1040, h: 1152 });
  const see = { x: 848, y: 3728, w: 880, h: 912 };
  const insel = { x: 1184, y: 4080, w: 240, h: 224 };
  k.terr('gelaende-weiher', 'wasser', { x: see.x, y: see.y, w: see.w, h: insel.y - see.y }, true);
  k.terr('gelaende-see-sued', 'wasser', { x: see.x, y: insel.y + insel.h, w: see.w, h: see.y + see.h - insel.y - insel.h }, true);
  k.terr('gelaende-see-west', 'wasser', { x: see.x, y: insel.y, w: insel.x - see.x, h: insel.h }, true);
  k.terr('gelaende-see-ost-1', 'wasser', { x: insel.x + insel.w, y: insel.y, w: see.x + see.w - insel.x - insel.w, h: 80 }, true);
  k.terr('gelaende-see-ost-2', 'wasser', { x: insel.x + insel.w, y: insel.y + 144, w: see.x + see.w - insel.x - insel.w, h: 80 }, true);
  k.terr('gelaende-damm', 'kies', { x: insel.x + insel.w, y: insel.y + 80, w: see.x + see.w - insel.x - insel.w, h: 64 });
  k.terr('gelaende-insel', 'park', insel);
  k.terr('gelaende-kieswerk', 'schotter', { x: 1808, y: 3648, w: 544, h: 688 });
  k.terr('gelaende-kieshaufen-1', 'baustelle', { x: 1872, y: 4016, w: 112, h: 96 }, true);
  k.terr('gelaende-kieshaufen-2', 'baustelle', { x: 2064, y: 4080, w: 144, h: 112 }, true);

  // Stadtpark mit Teich
  k.terr('gelaende-gruen-sued', 'park', { x: 2448, y: 3648, w: 1136, h: 1152 });
  k.terr('gelaende-gruen-sport', 'park', { x: 3712, y: 3648, w: 1136, h: 1152 });
  k.terr('gelaende-gewerbe-pad-w', 'asphalt', { x: 4944, y: 3648, w: 736, h: 528 });
  k.terr('gelaende-gewerbe-pad-o', 'asphalt', { x: 5792, y: 3648, w: 736, h: 528 });
}

function strassen(k: StadtBau): void {
  // Ringstraße
  k.road('ring-nord', 'Nordring', 'haupt', 'h', 640, 656, 6640);
  k.road('ring-sued', 'Südring', 'haupt', 'h', 4864, 656, 6640);
  k.road('ring-west', 'Westring', 'haupt', 'v', 704, 592, 4912);
  k.road('ring-ost', 'Ostring', 'haupt', 'v', 6592, 592, 4912);
  // Achsen; am Ursprung führt der Verkehr um den Platz
  k.road('bahnuebergang', 'x-Achse', 'haupt', 'h', 2752, 320, 3328);
  k.road('x-achse-ost', 'x-Achse', 'haupt', 'h', 2752, 3968, 6976);
  k.road('y-achse-nord', 'y-Achse', 'haupt', 'v', 3648, 1904, 2432);
  k.road('y-achse-sued', 'y-Achse', 'haupt', 'v', 3648, 3072, 5184);
  k.road('ursprung-nord', 'Am Ursprung', 'haupt', 'h', 2432, 3280, 4016);
  k.road('ursprung-sued', 'Am Ursprung', 'haupt', 'h', 3072, 3280, 4016);
  k.road('ursprung-west', 'Am Ursprung', 'haupt', 'v', 3328, 2384, 3120);
  k.road('ursprung-ost', 'Am Ursprung', 'haupt', 'v', 3968, 2384, 3120);
  // Viertelstraßen zwischen den neun Bereichen
  k.road('parallele-west', 'Westliche Parallele', 'quartier', 'v', 2400, 640, 4864);
  k.road('parallele-ost', 'Östliche Parallele', 'quartier', 'v', 4896, 640, 4864);
  k.road('parallele-nord', 'Nördliche Parallele', 'quartier', 'h', 1904, 704, 6592);
  k.road('parallele-sued', 'Südliche Parallele', 'quartier', 'h', 3600, 704, 6592);
  // Altstadtgassen
  k.road('gasse-west', 'Zirkelgasse', 'altstadt', 'v', 2848, 1936, 3568);
  k.road('gasse-ost', 'Linealgasse', 'altstadt', 'v', 4448, 1936, 3568);
  // Bahnhofsviertel
  k.road('bahnhofstrasse', 'Bahnhofstraße', 'quartier', 'h', 1248, 704, 2400);
  k.road('gleisweg', 'Gleisweg', 'quartier', 'v', 1504, 640, 1904);
  // Burgberg: nur zu Fuß
  k.road('burgweg', 'Burgweg', 'fussgaenger', 'v', 3640, 1328, 1856);
  k.road('hoehenweg-west', 'Höhenweg', 'fussgaenger', 'h', 1352, 2864, 3616);
  k.road('hoehenweg-ost', 'Höhenweg', 'fussgaenger', 'h', 1352, 3664, 4224);
  // Weinberge: Serpentinen
  k.road('serpentine-1', 'Serpentine', 'feldweg', 'h', 1000, 5200, 6304);
  k.road('serpentine-2', 'Serpentine', 'feldweg', 'v', 6280, 976, 1312);
  k.road('serpentine-3', 'Serpentine', 'feldweg', 'h', 1288, 5200, 6304);
  k.road('serpentine-4', 'Serpentine', 'feldweg', 'v', 5224, 1264, 1600);
  k.road('serpentine-5', 'Serpentine', 'feldweg', 'h', 1576, 5200, 5864);
  k.road('serpentine-6', 'Winzerweg', 'feldweg', 'v', 5848, 1552, 1872);
  k.road('serpentine-7', 'Serpentine', 'feldweg', 'v', 5224, 672, 1024);
  // Gitterviertel: Schachbrett
  k.road('gitter-v1', 'Gitterweg 11', 'quartier', 'v', 5472, 1904, 3600);
  k.road('gitter-v2', 'Gitterweg 15', 'quartier', 'v', 6000, 1904, 3600);
  k.road('gitter-h1', 'Gitterzeile 3', 'quartier', 'h', 2336, 4896, 6592);
  k.road('gitter-h2', 'Gitterzeile −3', 'quartier', 'h', 3168, 4896, 6592);
  // Gewerbegebiet
  k.road('fliesenweg', 'Fliesenweg', 'gewerbe', 'h', 4232, 4896, 6592);
  k.road('lagerweg', 'Lagerweg', 'gewerbe', 'v', 5736, 3600, 4864);
  // Kieswerk
  k.road('kiesweg', 'Kiesweg', 'feldweg', 'h', 4376, 1760, 2368);
  k.turn('wende-kiesweg', 1744, 4312);

  // Enden der Achsen: Bahnübergang und Baustellen „bis Unendlich“
  k.turn('wende-west', 320, 2688);
  k.fence('sperre-bahn', 288, 2688, 16, 128);
  k.turn('wende-ost', 6848, 2688);
  k.fence('sperre-achse-ost', 6992, 2688, 16, 128);
  k.turn('wende-sued', 3584, 5056);
  k.fence('sperre-sued', 3584, 5200, 128, 16);
}

function plaetze(k: StadtBau): void {
  k.offenerPlatz('ursprungsplatz', 'Ursprungsplatz', { x: 3408, y: 2512, w: 480, h: 480 }, 'pflaster', 'achsenkreuz');
  k.offenerPlatz('bahnhofplatz', 'Bahnhofplatz', { x: 784, y: 720, w: 336, h: 448 }, 'pflaster');
  k.enclosed('burghof', 'Burghof', { x: 3408, y: 1008, w: 480, h: 320 }, 'hof', [{ edge: 's', at: 3640 }], ['n', 'w', 'e']);
  k.offenerPlatz('aussichtspunkt', 'Aussichtspunkt', { x: 2608, y: 832, w: 320, h: 224 }, 'pflaster');
  k.enclosed('schulhof', 'Schulhof', { x: 5536, y: 2592, w: 400, h: 96 }, 'hof', [{ edge: 'w', at: 2640 }, { edge: 'e', at: 2640 }], ['n']);
  k.offenerPlatz('achsenpark', 'Stadtpark', { x: 2512, y: 3712, w: 704, h: 560 }, 'park');
  k.props.push({ id: 'stadtpark-teich', kind: 'water', rect: { x: 2752, y: 3888, w: 240, h: 176 }, channel: 'beide' });
  k.offenerPlatz('freilichtbuehne', 'Freilichtbühne', { x: 2688, y: 4528, w: 352, h: 208 }, 'hof');
  k.enclosed('fussballplatz', 'Sportplatz', { x: 3840, y: 3712, w: 800, h: 512 }, 'sport', [{ edge: 'w', at: 3968 }, { edge: 's', at: 4240 }]);
}

function bebauung(k: StadtBau): void {
  const A = 'altstadt';
  const nr = { schild: hausnummer };
  // Altstadt am Ursprung
  k.haus('rathaus', A, 'rathaus', 3408, 1968, 160, 336, 'Rathaus');
  k.haus('kaufhaus', A, 'kaufhaus', 3728, 1968, 288, 336, 'Kaufhaus');
  k.block('alt-nw', A, 2464, 1968, 2816, 2672, 2, 3, { bauart: 'buergerhaus', gaerten: [[1, 1]] });
  k.block('alt-n', A, 2896, 1968, 3248, 2672, 2, 3, { bauart: 'buergerhaus', ...nr, gaerten: [[1, 0]] });
  k.haus('cafe', A, 'laden', 3056, 2832, 192, 160, 'Zum Steigungsdreieck');
  k.haus('baeckerei', A, 'laden', 2896, 2832, 112, 160, 'Bäckerei', { module: 'baeckerei' });
  k.block('alt-sw', A, 2464, 2832, 2816, 3536, 2, 3, { bauart: 'buergerhaus', gaerten: [[1, 0]] });
  k.block('alt-s', A, 2896, 3168, 3568, 3536, 3, 2, { bauart: 'buergerhaus', ...nr });
  k.haus('kirche', A, 'kirche', 3744, 3168, 288, 176, 'Kirche');
  k.block('alt-so', A, 3744, 3392, 4400, 3536, 3, 1, { bauart: 'buergerhaus', ...nr });
  k.haus('bibliothek', A, 'amt', 4096, 3168, 304, 176, 'Bibliothek');
  k.block('alt-o1', A, 4064, 1968, 4400, 2672, 1, 3, { bauart: 'buergerhaus', ...nr });
  k.block('alt-o2', A, 4496, 1968, 4832, 2672, 2, 3, { bauart: 'buergerhaus', gaerten: [[1, 0]] });
  k.haus('apotheke', A, 'laden', 4048, 2832, 160, 224, 'Apotheke');
  k.haus('buchladen', A, 'laden', 4256, 2832, 144, 224, 'Buchladen');
  k.block('alt-o3', A, 4496, 2832, 4832, 3536, 2, 3, { bauart: 'buergerhaus', gaerten: [[1, 1]] });

  // Bahnhofsviertel
  const B = 'schul_wohnviertel';
  k.haus('bahnhof', B, 'bahnhof', 336, 736, 240, 416, 'Bahnhof');
  k.haus('gueterbahnhof', B, 'halle', 336, 1296, 240, 480, 'Güterbahnhof');
  k.haus('sparkasse', B, 'amt', 1184, 720, 256, 192, 'Bank');
  k.haus('hotel', B, 'kaufhaus', 1184, 976, 256, 208, 'Hotel Nullstelle');
  k.block('bhf-no', B, 1568, 720, 2336, 1184, 3, 2, { gaerten: [[1, 1]] });
  k.block('bhf-sw', B, 784, 1312, 1440, 1840, 3, 2, { gaerten: [[0, 1]] });
  k.block('bhf-so', B, 1568, 1312, 2336, 1840, 3, 2, { gaerten: [[1, 0]] });

  // Burgberg
  const G = 'gruener_ortsrand';
  k.haus('burg-palas', G, 'burg', 3344, 832, 608, 176, 'Burg Achsenburg');
  k.haus('burg-west', G, 'burg', 3280, 1008, 128, 320);
  k.haus('burg-ost', G, 'burg', 3888, 1008, 128, 320);
  k.haus('bergstation', G, 'amt', 3888, 1376, 144, 48, undefined, { features: [] });
  k.haus('talstation', G, 'amt', 3856, 1696, 208, 112, 'Standseilbahn');
  k.haus('fernrohr', G, 'huette', 2496, 1168, 128, 80, 'Fernrohr');

  // Weinberge
  k.haus('winzerhof', G, 'bauernhof', 5920, 1616, 272, 176, 'Winzerhof');
  k.haus('weinkeller', G, 'stein', 6240, 1648, 128, 112, 'Weinkeller');
  k.haus('kelter', G, 'scheune', 5536, 1664, 240, 144, 'Alte Weinpresse');

  // Jahrmarkt und Messe
  const F = 'freizeit_sport';
  k.haus('losbude', F, 'bude', 928, 2064, 144, 112, 'Losbude');
  k.haus('spiegelkabinett', F, 'modern', 1792, 2064, 304, 192, 'Spiegelkabinett');
  k.haus('karussell', F, 'bude', 1312, 2224, 208, 208, undefined, { roofColor: 0xf8b425, features: ['rondell'] });
  k.haus('schiessbude', F, 'bude', 928, 2448, 160, 112, 'Dosenwerfen', { roofColor: 0x3a70c2 });
  k.haus('zuckerwatte', F, 'bude', 1840, 2448, 160, 112, 'Zuckerwatte', { roofColor: 0xe77fa6 });
  k.haus('riesenrad', F, 'bude', 2048, 2352, 272, 272, undefined, { roofColor: 0x8e5cc4, features: ['riesenrad'] });
  k.haus('messe-1', F, 'halle', 832, 3056, 448, 416, 'Messehalle I');
  k.haus('messe-2', F, 'halle', 1360, 3056, 448, 416, 'Messehalle II');
  k.haus('messe-3', F, 'halle', 1888, 3056, 400, 416, 'Messehalle III');

  // Gitterviertel: Schachbrett mit Koordinaten als Hausnummern
  for (const [i, x0, x1] of [[1, 4960, 5424], [2, 5520, 5952], [3, 6048, 6512]] as const) {
    for (const [j, y0, y1] of [[1, 1952, 2288], [2, 2384, 2688], [3, 2816, 3120], [4, 3216, 3552]] as const) {
      if (i === 2 && j === 2) continue; // Schulzentrum
      if (i === 1 && j === 4) continue; // Druckerei
      if (i === 3 && j === 1) continue; // Wasserturm
      k.block(`gitter-${i}${j}`, B, x0, y0 + 16, x1, y1 - 16, 2, 1, nr);
    }
  }
  k.haus('schulzentrum', B, 'schule', 5536, 2400, 400, 192, 'Schulzentrum');
  k.haus('druckerei', B, 'halle', 4960, 3232, 448, 304, 'Druckerei');
  k.haus('wasserturm', B, 'turm', 6208, 2032, 144, 144, 'Wasserturm');

  // Baggersee und Kieswerk
  const W = 'gewerbegebiet';
  k.haus('kieswerk', W, 'werk', 1872, 3712, 416, 208, 'Kieswerk');
  k.haus('foerderturm', W, 'turm', 2224, 4000, 96, 96, 'Förderturm', { roofColor: 0x6f7478, features: ['turm', 'foerderband'] });
  k.haus('gaertnerei', W, 'modern', 1936, 4496, 352, 192, 'Gärtnerei');

  // Stadtpark und Sportplatz
  k.haus('buehne', F, 'huette', 2736, 4400, 256, 112, 'Bühne');
  k.haus('parkcafe', F, 'laden', 3328, 3760, 192, 144, 'Parkcafé');
  k.haus('sportheim', F, 'vereinsheim', 4080, 4336, 336, 160, 'Sportheim');
  k.block('park-w', F, 3136, 4400, 3568, 4784, 2, 2, { gaerten: [[0, 1]] });
  k.block('park-o', F, 3728, 4592, 4832, 4784, 5, 1, { gaerten: [[0, 2]] });

  // Gewerbegebiet
  k.haus('fliesenhandel', W, 'halle', 5008, 3696, 608, 288, 'Fliesenhandel');
  k.haus('baumarkt', W, 'halle', 5856, 3696, 608, 288, 'Baumarkt', { module: 'baumarkt' });
  k.block('lager-w', W, 4960, 4304, 5664, 4784, 2, 2, { bauart: 'halle' });
  k.block('lager-o', W, 5808, 4304, 6512, 4784, 2, 2, { bauart: 'halle' });

  // Häuser außerhalb des Rings
  k.block('rand-w1', B, 336, 1936, 624, 2624, 1, 3, { gaerten: [[1, 0]] });
  k.block('rand-w2', W, 336, 2880, 624, 4784, 1, 7, { gaerten: [[2, 0], [5, 0]] });
  k.block('rand-s1', F, 848, 4944, 3520, 5136, 9, 1, { gaerten: [[0, 2], [0, 6]] });
  k.block('rand-s2', W, 3776, 4944, 6496, 5136, 9, 1, { gaerten: [[0, 3], [0, 7]] });
  k.block('rand-o1', B, 6672, 1968, 6960, 2624, 1, 3, { gaerten: [[1, 0]] });
  k.block('rand-o2', W, 6672, 2880, 6960, 4784, 1, 7, { gaerten: [[1, 0], [4, 0]] });

  // GO-1: betretbare Betriebe in den Häuserblöcken (Räume und Personen in `interiors/orteBetriebe34.ts`)
  k.widme(
    ['alt-nw-32', 'Zirkelschmiede', 'laden'],
    ['alt-s-22', 'Schreibwaren', 'laden'],
    ['alt-o1-31', 'Kino', 'kaufhaus'],
    ['alt-o2-31', 'Schneiderei', 'laden'],
    ['alt-sw-32', 'Töpferei', 'laden'],
    ['bhf-no-21', 'Reisebüro', 'laden'],
    ['bhf-so-12', 'Modellbahnclub', 'vereinsheim'],
    ['rand-w1-31', 'Stellwerk', 'amt'],
    ['rand-o1-31', 'Imkerei', 'bauernhof'],
    ['lager-w-21', 'Limonadenfabrik', 'werk'],
    ['lager-o-11', 'Feuerwehr', 'halle', { wall: 0xfbf3de, roofColor: 0x9a3324 }],
    ['park-o-14', 'Tierarztpraxis', 'amt'],
    ['gitter-12-12', 'Spielecafé', 'laden'],
  );
  k.beschrifteWohnhaeuser();
}

function verkehr(k: StadtBau): void {
  const E = 0;
  for (let i = 0; i < 6; i++) k.park(`p-messe-${i + 1}`, 900 + i * 72, 2944, E, i === 1 ? 'auto-messe-1' : i === 4 ? 'auto-messe-2' : undefined);
  for (let i = 0; i < 5; i++) k.park(`p-fliesen-${i + 1}`, 5080 + i * 72, 4080, E, i === 2 ? 'auto-fliesen' : undefined);
  for (let i = 0; i < 5; i++) k.park(`p-baumarkt-${i + 1}`, 5940 + i * 72, 4080, E, i === 0 ? 'auto-baumarkt' : undefined);
  k.park('p-kieswerk', 1920, 4256, E, 'auto-kieswerk');
  k.vehicles.push({ id: 'traktor-weinberg', type: 'car', kind: 'traktor', x: 5700, y: 1576, heading: E });
  k.vehicles.push({ id: 'auto-altstadt', type: 'car', x: 2848, y: 2560, heading: Math.PI / 2 });
  k.vehicles.push({ id: 'fahrrad-gitter', type: 'car', kind: 'fahrrad', x: 5700, y: 2336, heading: E });
}

function ausstattung(k: StadtBau): void {
  const a = new Ausstatter(k, BAHNSTEIGE);
  const { x: ux, y: uy } = URSPRUNG;
  // AL: Kulissen der belebten Stadtabschnitte, vor allem anderen
  for (const q of KULISSEN['achsenburg']!) {
    const f = STANDFLAECHE[q.art];
    if (f) a.put('kulisse', q.x - f[0] / 2, q.y - f[1] / 2, f[0], f[1]);
  }
  // Ursprungsplatz: die Blumenkübel stehen auf den beiden Achsen
  for (const d of [-160, -96, 96, 160]) a.put('blumenkuebel', ux + d - 14, uy - 10, 28, 20);
  for (const d of [-176, -112]) a.put('blumenkuebel', ux - 14, uy + d - 10, 28, 20);
  a.baenke([ux - 120, uy - 120], [ux + 86, uy - 120], [ux - 120, uy + 110], [ux + 86, uy + 110]);

  a.put('brunnen', 926, 918, 52, 52);
  a.baenke([840, 780], [1040, 780], [840, 1100], [1040, 1100], [2660, 880], [2840, 880], [3450, 1040], [3800, 1040]);
  for (let i = 0; i < 4; i++) a.put('fahrradstaender', 1000, 840 + i * 40, 40, 16);

  // Weinreben auf den Terrassen
  for (const y of [736, 1040, 1328]) a.reihen({ x: 5280, y: y + 16, w: 928, h: 200 }, 272, 56, 48);

  // Jahrmarkt, Kieswerk, Gärtnerei, Gewerbe
  for (const [x, y] of [[1140, 2080], [1220, 2080], [1580, 2080], [1140, 2540], [1220, 2540], [1580, 2540], [1660, 2540], [2200, 2100]] as const) a.put('marktstand', x, y, 44, 30, (x / 20) % 2);
  for (const [x, y] of [[2240, 4200], [1850, 4180], [5030, 4010], [5560, 4010], [5880, 4010], [6420, 4010]] as const) a.put('container', x, y, 42, 16, (x / 10) % 4);
  a.reihen({ x: 1952, y: 4720, w: 330, h: 60 }, 140, 40, 28);

  // Freilichtbühne: Sitzreihen
  for (const y of [4580, 4630, 4680]) a.baenke([2730, y], [2790, y], [2890, y], [2950, y]);
  a.put('schaukel', 3300, 4100, 72, 32);
  a.put('rutsche', 3420, 4090, 28, 64);
  a.put('sandkasten', 3300, 4190, 72, 48);
  a.put('klettergeruest', 3440, 4190, 48, 48);

  a.laternen();
  a.gaertenEinrichten();
  // Bäume
  a.hain({ x: 2448, y: 704, w: 832, h: 656 }, 128, 0.6);
  a.hain({ x: 2448, y: 1376, w: 1152, h: 470 }, 120, 0.55);
  a.hain({ x: 4032, y: 704, w: 816, h: 1150 }, 120, 0.55);
  a.hain({ x: 2464, y: 3664, w: 1100, h: 720 }, 128, 0.5);
  a.hain({ x: 1184, y: 4080, w: 240, h: 224 }, 80, 0.5);
  a.hain({ x: 768, y: 4640, w: 1040, h: 160 }, 120, 0.5);
  a.hain({ x: 4944, y: 1616, w: 580, h: 230 }, 120, 0.6);
  a.hain({ x: 6320, y: 720, w: 210, h: 860 }, 110, 0.6);
  a.hain({ x: 6656, y: 256, w: 384, h: 1650 }, 130, 0.55);
  a.hain({ x: 304, y: 256, w: 6350, h: 320 }, 150, 0.45);
  a.hain({ x: 6048, y: 1968, w: 464, h: 310 }, 110, 0.5);
  a.hain({ x: 304, y: 5140, w: 6700, h: 100 }, 140, 0.6);
}

export function buildAchsenburgSpec(): WorldSpecV2 {
  const k = new StadtBau(ACHSENBURG_WIDTH, ACHSENBURG_HEIGHT, 'achsenburg');
  k.playerStart = ACHSENBURG_START;
  gelaende(k);
  strassen(k);
  plaetze(k);
  bebauung(k);
  verkehr(k);
  k.places.push(...placesFuer('achsenburg'));
  ausstattung(k);
  k.vehicles.push(...ZUSATZFAHRZEUGE.achsenburg);
  return k.toSpec({
    id: 'achsenburg',
    displayName: 'Achsenburg',
    hudTitle: 'Achsenburg',
    placeholder: false,
    stadtstil: 'achsenburg',
    width: ACHSENBURG_WIDTH,
    height: ACHSENBURG_HEIGHT,
    grid: 16,
    borderThickness: 16,
    playerStart: { ...ACHSENBURG_START },
    sidewalkWidth: 16,
  });
}
