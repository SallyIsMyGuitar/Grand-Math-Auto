import type { FahrbareArt } from '../../entities/vehicle';
import type { VehicleSpec } from '../spec/types';
import type { WeltId } from '../welten';

const E = 0;
const S = Math.PI / 2;

/** Auf einem vorhandenen, bisher leeren Stellplatz (`p-<platz>`). */
const platz = (kind: FahrbareArt, name: string): VehicleSpec => ({ id: `${kind}-${name}`, type: 'car', kind, parkingId: `p-${name}` });
/** Frei abgestellt, abseits von Fahrbahnen, Gehwegen, Türen, Personen und Ausstattung (Test `fahrzeuge-welten`). */
const frei = (kind: FahrbareArt, ort: string, x: number, y: number, heading: number): VehicleSpec => ({ id: `${kind}-${ort}`, type: 'car', kind, x, y, heading });

/**
 * FZ-2: zusätzliche fahrbare Fahrzeuge der Welten 2 bis 4 (Game Director, 25.12.2026: mehr Fahrzeuge, je höher die Welt, desto mehr
 * Arten). Die Karten hängen sie nach der Ausstattung an; so bleiben alle übrigen Kartenteile unverändert.
 */
export const ZUSATZFAHRZEUGE: Readonly<Record<Exclude<WeltId, 'zahlenheim'>, readonly VehicleSpec[]>> = {
  termstadt: [
    platz('motorroller', 'burg-5'),
    platz('motorroller', 'bahnhof-a-4'),
    platz('kleinwagen', 'bahnhof-b-4'),
    platz('motorroller', 'siedlung-2'),
    platz('motorroller', 'sport-a-2'),
    platz('kleinwagen', 'werkhof-2'),
    frei('motorroller', 'badesee', 3160, 2940, E),
    frei('fahrrad', 'kai', 5782, 3270, E),
    frei('traktor', 'suedwiese', 3500, 4400, E),
    frei('motorroller', 'stadtgraben', 4308, 1880, S),
  ],
  achsenburg: [
    platz('motorroller', 'messe-1'),
    platz('cabrio', 'messe-4'),
    platz('kleinwagen', 'messe-6'),
    platz('kleinwagen', 'fliesen-1'),
    platz('motorroller', 'fliesen-5'),
    platz('cabrio', 'baumarkt-3'),
    platz('kleinwagen', 'baumarkt-5'),
    frei('quad', 'weinberg-west', 5180, 1440, S),
    frei('quad', 'weinberg-ost', 6340, 1150, E),
    frei('quad', 'kelter', 5560, 1640, E),
    frei('quad', 'kieswerk', 1908, 4200, S),
    frei('motorroller', 'baggersee', 790, 3850, E),
    frei('cabrio', 'baggersee', 1770, 3750, E),
    frei('fahrrad', 'bahnhof', 1150, 1130, E),
    frei('kleinwagen', 'hotel', 1200, 944, E),
    frei('fahrrad', 'jahrmarkt', 800, 1994, E),
    frei('cabrio', 'jahrmarkt', 1720, 2650, E),
    frei('fahrrad', 'stadtpark', 3300, 3952, E),
    frei('cabrio', 'sportheim', 4000, 4400, E),
    frei('motorroller', 'gitterviertel', 5196, 2560, S),
    frei('quad', 'wasserturm', 6110, 1980, E),
    frei('cabrio', 'apotheke', 4230, 3110, E),
  ],
  wurzelburg: [
    platz('wohnmobil', 'bahnhof-1'),
    platz('motorroller', 'bahnhof-3'),
    platz('cabrio', 'bahnhof-6'),
    platz('wohnmobil', 'hafen-1'),
    platz('motorroller', 'hafen-2'),
    platz('gelaendewagen', 'hafen-4'),
    frei('gelaendewagen', 'steinbruch', 6300, 640, E),
    frei('quad', 'steinbruch', 7000, 900, E),
    frei('gelaendewagen', 'foersterei', 3688, 1030, S),
    frei('quad', 'holzlager', 4034, 1022, E),
    frei('quad', 'windpark-nord', 1950, 1500, E),
    frei('gelaendewagen', 'windpark', 2350, 1900, E),
    frei('quad', 'windpark-sued', 2160, 2600, E),
    frei('traktor', 'hof', 1190, 3392, E),
    frei('gelaendewagen', 'hof', 780, 3350, E),
    frei('wohnmobil', 'strand-west', 2950, 5010, E),
    frei('wohnmobil', 'strand-mitte', 3250, 5060, E),
    frei('wohnmobil', 'strand-ost', 5700, 5010, E),
    frei('motorroller', 'strandkiosk', 5060, 5010, E),
    frei('fahrrad', 'hafen', 2050, 5204, E),
    frei('cabrio', 'fischhalle', 1200, 5010, S),
    frei('cabrio', 'kirmes', 5528, 2244, S),
    frei('wohnmobil', 'kirmes', 6292, 3000, S),
    frei('motorroller', 'kirmes', 6740, 2524, E),
    frei('gelaendewagen', 'supermarkt', 7400, 4050, E),
    frei('quad', 'burg', 1850, 1062, E),
  ],
};
