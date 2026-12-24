import { kulisse, NORD, OST, steht, SUED, WEST, type Belebung } from './typen';

/** Bänke der Freilichtbühne, auf denen schon jemand sitzt (linke obere Ecke wie in der Karte). */
const BESETZT = [[2790, 4580], [2890, 4580], [2950, 4580], [2730, 4630], [2790, 4630], [2950, 4630], [2890, 4680]] as const;

/** AL-4 – Stadtpark mit Theaterprobe, Spieltag am Sportplatz, Badetag am Baggersee, Arbeit im Kieswerk. */
export const FREIZEIT: Belebung = {
  kulissen: [
    // Stadtpark
    kulisse('ententeich', 2872, 3976),
    ...([[2600, 3920, 1], [3130, 4010, 0], [2660, 4160, 2]] as const).map(([x, y, v]) => kulisse('picknick', x, y, v)),
    kulisse('eiswagen', 3280, 3990),
    kulisse('cafetisch', 3360, 3960),
    kulisse('cafetisch', 3490, 3960),
    // Freilichtbühne
    kulisse('spielflaeche', 2864, 4553),
    kulisse('scheinwerfer', 2752, 4562, 0),
    kulisse('scheinwerfer', 3004, 4562, 1),
    ...BESETZT.map(([x, y], v) => kulisse('publikum', x + 17, y + 6, v)),
    // Sportplatz und Sportheim
    kulisse('tor', 3856, 3968, 0),
    kulisse('tor', 4624, 3968, 1),
    kulisse('tribuene', 3960, 4280, 0),
    kulisse('tribuene', 4530, 4280, 1),
    kulisse('spielstand', 4130, 4270),
    kulisse('fahne', 3860, 4290, 0),
    kulisse('fahne', 4630, 4290, 1),
    kulisse('festtisch', 4140, 4550, 0),
    kulisse('festtisch', 4360, 4550, 1),
    // Baggersee
    ...[3700, 3790, 3880, 3990, 4090].map((y, v) => kulisse('sonnenschirm', 1768, y, v)),
    ...([[900, 4680, 2], [1000, 4720, 0], [1190, 4690, 1], [1540, 4720, 3]] as const).map(([x, y, v]) => kulisse('sonnenschirm', x, y, v)),
    kulisse('wachturm', 1096, 4690),
    kulisse('volleyball', 1370, 4710),
    kulisse('sandburg', 1620, 4680),
    kulisse('eiswagen', 1680, 4730),
    kulisse('badebucht', 1620, 3850),
    kulisse('zelt', 1370, 4130, 0),
    kulisse('lagerfeuer', 1350, 4260),
    // Kieswerk
    kulisse('kieshaufen', 1928, 4064, 0),
    kulisse('kieshaufen', 2136, 4136, 1),
    kulisse('bagger', 2010, 4176),
    kulisse('kipper', 2090, 4240),
  ],
  personen: [
    { id: 'stadtpark', art: 'person', anzahl: 6, gebiet: { x: 2530, y: 3730, w: 670, h: 520 } },
    steht('ente-1', 2736, 3960, OST), steht('ente-2', 3010, 4010, WEST), steht('ente-3', 3010, 4034, WEST),
    steht('eis-1', 3270, 4024, NORD), steht('eis-2', 3290, 4030, NORD), steht('eis-3', 3276, 4050, NORD),
    steht('spielplatz-1', 3336, 4150, NORD), steht('spielplatz-2', 3400, 4170, NORD), steht('spielplatz-3', 3290, 4170, OST),
    // Theaterprobe
    steht('theater-1', 2806, 4556, OST), steht('theater-2', 2834, 4552, WEST), steht('theater-3', 2906, 4556, WEST), steht('theater-4', 2930, 4552, WEST),
    // Zuschauer am Spielfeldrand
    steht('fan-1', 4050, 4256, NORD), steht('fan-2', 4074, 4258, NORD), steht('fan-3', 4360, 4258, NORD), steht('fan-4', 4384, 4254, NORD), steht('fan-5', 4408, 4258, NORD),
    // Baggersee
    { id: 'seestrand', art: 'person', anzahl: 3, gebiet: { x: 1736, y: 4250, w: 66, h: 360 } },
    { id: 'suedstrand', art: 'person', anzahl: 6, gebiet: { x: 850, y: 4650, w: 860, h: 130 } },
    steht('volley-1', 1310, 4690, OST), steht('volley-2', 1326, 4736, OST), steht('volley-3', 1414, 4736, WEST), steht('volley-4', 1430, 4690, WEST),
    steht('burg-1', 1594, 4684, OST), steht('burg-2', 1646, 4688, WEST),
    steht('strandeis-1', 1672, 4766, NORD), steht('strandeis-2', 1692, 4768, NORD),
    steht('kieswerk-1', 2140, 4224, WEST), steht('kieswerk-2', 1990, 4010, SUED),
  ],
};
