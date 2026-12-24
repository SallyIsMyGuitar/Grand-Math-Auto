import type { Ausstatter } from '../stadtbau';
import { Kulissenbau } from './kulissen';

/** WL – Kulissen je Stadtabschnitt. Bewegte Teile stehen in `src/leben/wurzelburg.ts`. */
export function belebeWurzelburg(a: Ausstatter): Kulissenbau {
  const k = new Kulissenbau(a);
  kirmes(k);
  altstadt(k);
  burg(k);
  wald(k);
  steinbruch(k);
  windpark(k);
  return k;
}

/** WL-1: Fahrgeschäfte rund um das Riesenrad, Festzelt im Norden, Budengassen, Eingangstor im Süden. */
function kirmes(k: Kulissenbau): void {
  k.setze('kettenkarussell', 6448, 2500);
  k.setze('autoscooter', 5990, 2838);
  k.setze('schiffschaukel', 5786, 2470);
  k.setze('festzelt', 5966, 2170);
  k.setze('entenangeln', 5600, 2520);
  k.setze('lukas', 5436, 2650);
  k.reihe('biertisch', [5980, 2342, 0], [6064, 2342, 1], [6148, 2342, 0], [6232, 2342, 1], [6022, 2392, 1], [6190, 2392, 0]);
  k.reihe('bude', [5432, 2200, 0], [5432, 2370, 5], [5432, 2800, 1], [5432, 2920, 3], [5792, 2700, 2], [6690, 2446, 4], [6690, 2700, 1], [6330, 2700, 0]);
  k.reihe('torpfosten', [5600, 3018], [5744, 3018]);
  k.streue('konfetti', { x: 5420, y: 2170, w: 1350, h: 890 }, 80, 0.55, 1);
}

/** WL-2: Wochenmarkt und Cafétische auf dem Wurzelplatz, Biergarten am Gasthaus, Eisgarten. */
function altstadt(k: Kulissenbau): void {
  k.reihe('warenstand', [3804, 2908, 0], [3884, 2908, 3], [3964, 2908, 2], [4156, 2908, 1], [4236, 2908, 4], [4316, 2908, 5], [3804, 3304, 2], [4240, 3304, 0]);
  k.reihe('schirmtisch', [3806, 3030, 0], [3806, 3100, 2], [3806, 3170, 0], [4340, 3030, 1], [4340, 3100, 2], [4340, 3170, 1]);
  k.setze('gitarrenkoffer', 4116, 3336);
  // Gasthaus und Eisdiele
  k.reihe('biertisch', [4564, 3436, 0], [4564, 3486, 1], [4776, 3436, 1], [4776, 3486, 0]);
  k.reihe('fass', [4640, 3428], [4746, 3428]);
  k.reihe('schirmtisch', [4708, 2914, 4], [4780, 2914, 0], [4708, 2984, 2], [4780, 2984, 4]);
  // Beete vor Rathaus, Bibliothek und Kirche
  k.reihe('blumenbeet', [3856, 2852, 0], [4000, 2852, 1], [4134, 2852, 2], [4300, 2852, 3], [4570, 2868, 4], [4770, 2868, 0]);
}

/** WL-3: Ritterlager im Burghof, Fackeln an der Zugbrücke, Felsen am Hang. */
function burg(k: Kulissenbau): void {
  k.reihe('ritterzelt', [1470, 506, 0], [1870, 506, 1], [1870, 600, 2]);
  k.setze('schmiede', 1600, 506);
  k.reihe('schilde', [1710, 520], [1470, 720]);
  k.reihe('zielscheibe', [1786, 508], [1826, 508]);
  k.reihe('heuballen', [1546, 510, 1], [1880, 720, 1], [1840, 730, 0]);
  k.setze('ritterbude', 1800, 640);
  k.reihe('fass', [1558, 720], [1582, 726]);
  k.reihe('fackel', [1598, 884], [1796, 884], [1598, 1040], [1796, 1040]);
  k.streue('fels', { x: 352, y: 304, w: 832, h: 256 }, 74, 0.9, 6);
  k.streue('fels', { x: 2192, y: 304, w: 448, h: 384 }, 74, 0.9, 6);
  k.streue('felsblock', { x: 700, y: 570, w: 560, h: 500 }, 150, 0.4, 6);
  k.streue('felsblock', { x: 2120, y: 700, w: 620, h: 380 }, 160, 0.35, 6);
}

/** WL-3: Alte Wurzel mit Laternen und Leuchtpilzen, Zeltplatz am Weiher, Försterei, Höhle; dazu Farn und Pilze im Unterholz. */
function wald(k: Kulissenbau): void {
  k.reihe('wurzelarm', [4106, 350, 0], [4106, 470, 0], [4458, 340, 1], [4458, 440, 1]);
  k.reihe('waldlaterne', [4286, 580], [4362, 580], [4286, 660], [4362, 660], [4100, 672], [4560, 672], [3800, 672], [4860, 672], [5120, 672]);
  // Zeltplatz am Weiher
  k.setze('feuerstelle', 4570, 900);
  k.reihe('iglu', [4500, 820, 0], [4600, 800, 1], [4480, 930, 2]);
  k.reihe('stamm', [4560, 960], [4632, 868]);
  k.setze('steg', 4744, 840);
  k.reihe('seerosen', [4880, 850, 0], [4800, 930, 2]);
  // Försterei und Holzlager
  k.reihe('stamm', [4224, 850], [4224, 874], [4224, 898], [4236, 922]);
  k.reihe('bienenstock', [3620, 830, 0], [3620, 876, 1], [3620, 922, 2]);
  k.reihe('hochsitz', [3440, 780], [5480, 640]);
  // Höhle
  k.reihe('kristall', [5210, 570, 0], [5390, 566, 1], [5410, 520, 0], [5200, 520, 1]);
  k.streue('fels', { x: 5072, y: 256, w: 512, h: 240 }, 74, 0.9, 6);
  // Unterholz
  const forst = { x: 2810, y: 262, w: 3000, h: 820 };
  k.streue('stumpf', forst, 230, 0.4, 4);
  k.streue('stamm', forst, 330, 0.35, 4);
  k.streue('pilze', forst, 128, 0.42, 8);
  k.streue('farn', forst, 74, 0.5, 5);
}

/** WL-4: Abbauwände mit Lorenbahn, Bagger und Kipper; Geländer und Fernrohre an der Schlucht. */
function steinbruch(k: Kulissenbau): void {
  for (let i = 0; i < 7; i++) k.setze('abbauwand', 6804 + i * 128, 304, i);
  for (let i = 0; i < 7; i++) k.setze('schienen', 6804 + i * 120, 432);
  for (const y of [492, 580, 668]) k.setze('abbauwand', 7568, y, y % 5);
  k.setze('bagger', 7086, 600);
  k.reihe('steinhaufen', [6888, 584, 0], [6970, 770, 1], [7380, 600, 0], [7420, 900, 1], [6700, 640, 1]);
  k.reihe('kipper', [6900, 832], [7180, 960]);
  k.reihe('warnbake', [6850, 620], [6850, 690], [6850, 760], [7084, 780], [7180, 780]);
  k.reihe('werkzeug', [6500, 830], [6500, 900]);
  k.reihe('felsblock', [6512, 698, 1], [7330, 900, 2], [7050, 900, 4], [7600, 1000, 0], [6130, 620, 3], [6420, 640, 5], [7300, 760, 1]);
  // Schlucht
  k.streue('fels', { x: 5872, y: 256, w: 66, h: 832 }, 66, 0.9, 6);
  k.streue('fels', { x: 6000, y: 256, w: 66, h: 832 }, 66, 0.9, 6);
  k.streue('fels', { x: 5872, y: 1216, w: 66, h: 768 }, 66, 0.9, 6);
  k.streue('fels', { x: 6000, y: 1216, w: 66, h: 768 }, 66, 0.9, 6);
  k.reihe('gelaender', [5872, 1070], [5968, 1070], [5942, 1200]);
  k.reihe('fernrohr', [6140, 1330], [6280, 1330]);
  k.setze('infotafel', 6194, 1355, 1);
}

/** WL-4: Blumenwiesen unter den Windrädern, Sonnenblumen- und Kürbisfeld, Schafweide, Umspannwerk. */
function windpark(k: Kulissenbau): void {
  k.streue('blumenwiese', { x: 1412, y: 1220, w: 1336, h: 836 }, 118, 0.5, 5);
  k.streue('blumenwiese', { x: 1412, y: 2164, w: 1336, h: 712 }, 118, 0.45, 5);
  k.reihe('heuballen', [1700, 1500, 0], [1744, 1524, 1], [2220, 1880, 0], [1948, 2270, 0], [2180, 2700, 1]);
  k.reihe('infotafel', [2140, 1560, 0], [2188, 2420, 1]);
  k.reihe('trafo', [2626, 2520], [2506, 2532], [2452, 2532]);
  k.reihe('strommast', [2320, 2620], [2675, 2443]);
  for (let y = 1262; y < 1880; y += 68) for (let x = 366; x < 1100; x += 78) k.probiere('sonnenblumen', x, y, (x + y) % 2);
  k.setze('vogelscheuche', 1144, 1500);
  k.streue('kuerbisse', { x: 360, y: 2050, w: 480, h: 730 }, 84, 0.75, 6);
  k.setze('vogelscheuche', 560, 2532);
}
