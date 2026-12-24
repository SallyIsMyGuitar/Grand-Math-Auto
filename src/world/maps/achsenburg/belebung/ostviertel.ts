import { kulisse, NORD, OST, steht, SUED, WEST, type Belebung } from './typen';

/** Häuserzeilen des Gitterviertels: linke Kante, Breite und Unterkante je Haus mit Vorgarten. */
const HAEUSER = [
  [4960, 208, 2272], [5216, 208, 2272], [5520, 192, 2272], [5760, 192, 2272],
  [4960, 208, 2672], [5216, 208, 2672], [6048, 208, 2672], [6304, 208, 2672],
  [5520, 192, 3536], [5760, 192, 3536], [6048, 208, 3536], [6304, 208, 3536],
] as const;

/** AL-5 – Pausenhof und Vorgärten im Gitterviertel, Freischach am Wasserturm, Betrieb vor Märkten und Lagerhallen. */
export const OSTVIERTEL: Belebung = {
  kulissen: [
    // Pausenhof
    kulisse('huepfspiel', 5620, 2658),
    kulisse('tischtennis', 5796, 2654),
    // Vorgärten und Wäscheleinen zwischen den Häusern
    ...HAEUSER.flatMap(([x, w, y], i) => [kulisse('vorgarten', x + 38, y + 7, i % 3), kulisse('vorgarten', x + w - 38, y + 7, (i + 1) % 3)]),
    ...([[5192, 2100], [5736, 2120], [5192, 2540], [6280, 2540], [5736, 3380], [6280, 3380]] as const).map(([x, y], v) => kulisse('waescheleine', x, y, v % 2)),
    // Am Wasserturm
    kulisse('freischach', 6430, 2110),
    kulisse('tischtennis', 6110, 2040),
    kulisse('beet', 6106, 2236, 0),
    // Fliesenhandel
    ...[5110, 5150, 5190].map((x, v) => kulisse('palette', x, 4012, v % 2)),
    kulisse('gabelstapler', 5240, 4034),
    kulisse('mosaik', 5424, 4030),
    // Baumarkt
    kulisse('pflanztisch', 5970, 4016, 0),
    kulisse('pflanztisch', 6040, 4016, 1),
    kulisse('einkaufswagen', 6106, 4012),
    kulisse('palette', 6220, 4012, 2),
    kulisse('imbiss', 6310, 4030, 0),
    kulisse('stehtisch', 6300, 4090),
    // Lagerhallen: Ladegut an den Wänden, Durchgänge bleiben frei
    ...([[5030, 0], [5070, 2], [5180, 1], [5410, 2], [5450, 0], [5590, 1], [5870, 1], [5990, 2], [6030, 0], [6260, 0], [6300, 1], [6440, 2]] as const).map(([x, v]) => kulisse('palette', x, 4543, v)),
  ],
  personen: [
    { id: 'schulhof', art: 'person', anzahl: 3, gebiet: { x: 5670, y: 2606, w: 252, h: 68 } },
    steht('huepfen-1', 5574, 2658, OST), steht('huepfen-2', 5618, 2656, WEST),
    steht('pause-tt-1', 5768, 2654, OST), steht('pause-tt-2', 5824, 2654, WEST),
    { id: 'wasserturm', art: 'person', anzahl: 3, gebiet: { x: 6056, y: 1980, w: 146, h: 270 } },
    steht('schach-1', 6374, 2110, OST), steht('schach-2', 6486, 2106, WEST), steht('schach-3', 6420, 2050, SUED),
    steht('turm-tt-1', 6082, 2040, OST), steht('turm-tt-2', 6138, 2040, WEST),
    steht('fliesen-1', 5176, 4040, NORD), steht('fliesen-2', 5412, 4066, NORD),
    steht('baumarkt-1', 5960, 4042, NORD), steht('baumarkt-2', 6046, 4042, NORD),
    steht('grill-1', 6300, 4060, NORD), steht('grill-2', 6322, 4062, NORD), steht('grill-3', 6320, 4092, WEST),
    steht('lager-1', 5220, 4552, WEST), steht('lager-2', 5320, 4500, SUED), steht('lager-3', 6070, 4552, WEST), steht('lager-4', 6168, 4640, NORD),
  ],
};
