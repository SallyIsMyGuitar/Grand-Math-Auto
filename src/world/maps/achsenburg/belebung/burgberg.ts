import { bogen, kulisse, NORD, OST, steht, SUED, WEST, type Belebung } from './typen';

/** AL-3 – Ritterlager im Burghof, Ausflugswiese am Aussichtspunkt, Traubenfest am Winzerhof. */
export const BURGBERG: Belebung = {
  kulissen: [
    // Burghof
    kulisse('zelt', 3470, 1106, 0),
    kulisse('zelt', 3470, 1184, 1),
    kulisse('zelt', 3826, 1106, 2),
    kulisse('schmiede', 3816, 1206),
    kulisse('ziehbrunnen', 3740, 1150),
    kulisse('lagerfeuer', 3500, 1276),
    kulisse('stroh', 3466, 1278, 0),
    kulisse('stroh', 3500, 1248, 0),
    kulisse('stroh', 3800, 1272, 1),
    kulisse('fahne', 3584, 1284, 0),
    kulisse('fahne', 3680, 1284, 1),
    // Fahnen am Burgweg
    ...[1440, 1560, 1680, 1800].flatMap((y, i) => [kulisse('fahne', 3600, y, i % 3), kulisse('fahne', 3682, y, (i + 1) % 3)]),
    // Aussichtspunkt und Wiese
    kulisse('muenzfernrohr', 2650, 930),
    kulisse('muenzfernrohr', 2650, 1000),
    ...([[3090, 960, 0], [3170, 1060, 1], [3010, 1090, 2], [2530, 950, 1]] as const).map(([x, y, v]) => kulisse('picknick', x, y, v)),
    kulisse('drachen', 3130, 1190),
    // Weinberge: Lese und Traubenfest
    kulisse('traubenwagen', 5580, 880, 0),
    kulisse('traubenwagen', 5908, 1135, 1),
    kulisse('traubenwagen', 6440, 1660, 0),
    kulisse('vogelscheuche', 5908, 830),
    kulisse('vogelscheuche', 5580, 1430),
    ...[5940, 6030, 6120, 6210].map((x, v) => kulisse('festtisch', x, 1580, v % 2)),
    kulisse('saftbar', 6300, 1580),
    kulisse('faesser', 6420, 1740),
    kulisse('faesser', 5500, 1740),
    ...bogen(5848, 1836, 2),
  ],
  personen: [
    { id: 'burghof', art: 'person', anzahl: 7, gebiet: { x: 3430, y: 1040, w: 436, h: 262 } },
    // Führung durch den Burghof
    steht('fuehrung-leitung', 3750, 1206, SUED),
    steht('fuehrung-1', 3728, 1240, NORD), steht('fuehrung-2', 3750, 1246, NORD), steht('fuehrung-3', 3772, 1238, NORD), steht('fuehrung-4', 3740, 1266, NORD),
    steht('schmied', 3776, 1190, OST),
    steht('feuer-1', 3526, 1276, WEST),
    steht('aussicht-1', 2668, 930, WEST),
    steht('drachen', 3130, 1204, NORD),
    { id: 'ausflug', art: 'person', anzahl: 5, gebiet: { x: 2960, y: 880, w: 280, h: 330 } },
    { id: 'traubenfest', art: 'person', anzahl: 7, gebiet: { x: 5890, y: 1806, w: 480, h: 62 } },
    steht('saft-1', 6290, 1610, NORD), steht('saft-2', 6312, 1612, NORD),
    steht('fest-1', 5940, 1604, NORD), steht('fest-2', 6030, 1556, SUED), steht('fest-3', 6136, 1604, NORD), steht('fest-4', 6210, 1556, SUED),
  ],
};
