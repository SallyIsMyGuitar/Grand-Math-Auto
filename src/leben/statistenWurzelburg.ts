import type { Statist } from './kulissen';

/**
 * EZ-4 – Personen, die in Wurzelburg schon gemalt sind (Kulissen, `src/scenes/leben/wurzelburg/`), zum Ansprechen.
 * Reihenfolge wie `feste` in `src/characters/gespraeche/wurzelburg.ts`: nur gemeinsam ändern.
 */
const da = (x: number, y: number): Statist => ({ x, y, blick: 's', look: 0, gezeichnet: true });
const reihe = (dx: number, dy: number, ...ecken: readonly (readonly [number, number])[]): Statist[] => ecken.map(([x, y]) => da(x + dx, y + dy));

export const STATISTEN_WURZELBURG: readonly Statist[] = [
  // Marktstände auf dem Wurzelplatz, Straßenmusik
  ...reihe(22, 32, [3804, 2908], [3884, 2908], [3964, 2908], [4156, 2908], [4236, 2908], [4316, 2908], [3804, 3304], [4240, 3304]),
  da(4166, 3340),
  // Kirmesbuden, Ballonstand
  ...reihe(37, 39, [5432, 2200], [5432, 2370], [5432, 2800], [5432, 2920], [5792, 2700], [6690, 2446], [6690, 2700], [6330, 2700]),
  da(5858, 3010),
  // Schmiede und Bude im Burghof, Bagger im Steinbruch, Drachen im Windpark
  da(1672, 546), da(1835, 672), da(7134, 640),
  da(1900, 1640), da(2330, 1440), da(2250, 2360),
  // Fischstände, Wachturm, Eiswagen, Volleyball
  ...reihe(40, 32, [800, 5210], [900, 5210], [1000, 5210], [1394, 5128], [2030, 5220], [2130, 5220]),
  da(3625, 5290), da(4161, 5105),
  da(3895, 5146), da(3925, 5196), da(4000, 5146), da(4030, 5196),
  // Kioske und Wartehäuser am Bahnhof
  ...reihe(42, 38, [6950, 3420], [7380, 3340]),
  ...reihe(35, 27, [6960, 3700], [7440, 3706]),
  // Schulhof: zwei Tischtennisplatten, Hüpfspiel; Trampoline in den Gärten
  da(2968, 4194), da(3058, 4194), da(3148, 4194),
  da(2909, 4200),
  da(2982, 2528), da(3162, 4536),
];
