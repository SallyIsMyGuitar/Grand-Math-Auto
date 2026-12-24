import { kulisse, NORD, OST, steht, SUED, WEST, type Belebung } from './typen';

/** AL-2 – Wochenmarkt um den Achsenstein, Café-Terrasse, Straßenmusik, Altstadtgassen und Bahnhofplatz. */
export const ALTSTADT: Belebung = {
  kulissen: [
    kulisse('achsenstein', 3648, 2748),
    ...([[3464, 2560], [3538, 2560], [3758, 2560], [3832, 2560], [3464, 2936], [3538, 2936], [3758, 2936], [3832, 2936]] as const).map(([x, y], v) => kulisse('marktbude', x, y, v)),
    kulisse('kisten', 3576, 2570, 0),
    kulisse('kisten', 3795, 2570, 1),
    kulisse('kisten', 3501, 2946, 1),
    kulisse('kisten', 3795, 2946, 0),
    kulisse('strassenmusik', 3478, 2712),
    kulisse('wegweiser', 3808, 2690),
    kulisse('terrasse', 3160, 3090, 0),
    kulisse('terrasse', 2950, 3088, 1),
    // Terrasse am „Steigungsdreieck“ und Tische vor der Bäckerei
    ...([[3074, 3058], [3118, 3114], [3190, 3114], [3244, 3088], [2924, 3056], [2976, 3112]] as const).map(([x, y], v) => kulisse('cafetisch', x, y, v)),
    // Wimpelketten über den beiden Gassen
    ...[2848, 4448].flatMap((x, g) => [2080, 2248, 2440, 2600, 2920, 3080, 3290, 3450].map((y, i) => kulisse('wimpel', x, y, (i + g) % 3))),
    // Bahnhof
    kulisse('fontaene', 952, 944),
    kulisse('kiosk', 1050, 1020),
    kulisse('uhr', 830, 900),
    ...[790, 856, 922].map((y, v) => kulisse('taxi', 612, y, v)),
    ...([[858, 812, 0], [908, 1052, 1], [1000, 1080, 2], [842, 1010, 1], [1078, 768, 0]] as const).map(([x, y, v]) => kulisse('koffer', x, y, v)),
    kulisse('beet', 952, 760, 0),
    kulisse('beet', 952, 1122, 1),
  ],
  personen: [
    { id: 'wochenmarkt', art: 'person', anzahl: 12, gebiet: { x: 3424, y: 2528, w: 448, h: 448 } },
    steht('markt-1', 3446, 2596, NORD), steht('markt-2', 3776, 2596, NORD), steht('markt-3', 3850, 2598, NORD),
    steht('markt-4', 3518, 2972, NORD), steht('markt-5', 3774, 2972, NORD), steht('markt-6', 3846, 2972, NORD),
    steht('musik-1', 3462, 2690, SUED), steht('musik-2', 3496, 2690, SUED),
    steht('musik-hoert-1', 3456, 2734, NORD), steht('musik-hoert-2', 3514, 2726, NORD),
    steht('cafe-1', 3098, 3066, WEST), steht('cafe-2', 3166, 3116, OST), steht('cafe-3', 2948, 3062, WEST),
    { id: 'bahnhofplatz', art: 'person', anzahl: 6, gebiet: { x: 800, y: 736, w: 304, h: 416 } },
    steht('reise-1', 838, 808, WEST), steht('reise-2', 930, 1054, NORD), steht('reise-3', 1020, 1080, WEST), steht('reise-4', 1056, 772, SUED),
    steht('kiosk-1', 1044, 1062, NORD), steht('kiosk-2', 1066, 1066, NORD),
    steht('taxi-1', 586, 824, OST), steht('taxi-2', 588, 960, OST),
  ],
};
