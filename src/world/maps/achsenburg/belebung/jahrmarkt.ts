import { bogen, kulisse, NORD, OST, steht, SUED, WEST, type Belebung } from './typen';

/** AL-1 – Jahrmarkt mit Fahrgeschäften und Messevorplatz. Das Riesenrad ist ein Gebäude (Merkmal `riesenrad`). */
export const JAHRMARKT: Belebung = {
  kulissen: [
    kulisse('schiffschaukel', 1412, 2076),
    kulisse('kettenkarussell', 900, 2312),
    kulisse('autoscooter', 1700, 2344),
    // Kassenhäuschen neben den Fahrgeschäften
    kulisse('kasse', 1300, 2060, 0),
    kulisse('kasse', 1010, 2352, 1),
    kulisse('kasse', 1856, 2404, 2),
    kulisse('kasse', 2060, 2650, 3),
    // Imbissmeile am Südrand, Stehtische davor
    kulisse('imbiss', 1000, 2626, 0),
    kulisse('imbiss', 1890, 2630, 1),
    kulisse('imbiss', 2150, 2250, 2),
    ...([[1070, 2600], [1100, 2640], [1960, 2606], [1950, 2650], [2090, 2296], [2210, 2296]] as const).map(([x, y]) => kulisse('stehtisch', x, y)),
    kulisse('ballons', 1300, 2496, 0),
    kulisse('ballons', 1720, 2212, 1),
    ...bogen(1412, 2664, 0),
    // Messevorplatz: Fahnen, Pavillons und Drehbühne vor den Hallen
    ...[1330, 1400, 1470, 1700, 1770, 1840].map((x, i) => kulisse('fahne', x, 2846, i % 3)),
    ...bogen(1584, 2846, 1),
    kulisse('teppich', 1584, 2966),
    kulisse('pavillon', 1390, 2944, 0),
    kulisse('pavillon', 1480, 2944, 1),
    kulisse('drehbuehne', 1720, 2946),
    kulisse('pavillon', 1850, 2944, 2),
    kulisse('pavillon', 1940, 2944, 3),
    kulisse('imbiss', 2090, 2920, 3),
    kulisse('stehtisch', 2070, 2972),
    kulisse('stehtisch', 2120, 2972),
  ],
  personen: [
    // Schlangen vor den Kassen
    steht('kasse-schaukel-1', 1300, 2092, NORD), steht('kasse-schaukel-2', 1296, 2116, NORD),
    steht('kasse-ketten-1', 1010, 2384, NORD), steht('kasse-ketten-2', 1016, 2408, NORD), steht('kasse-ketten-3', 1008, 2432, NORD),
    steht('kasse-scooter-1', 1856, 2436, NORD),
    steht('kasse-rad-1', 2028, 2652, OST), steht('kasse-rad-2', 2006, 2656, OST), 
    // Zuschauer am Autoscooter, Verkauf der Luftballons, Gäste an den Stehtischen
    steht('scooter-1', 1640, 2432, NORD), steht('scooter-2', 1664, 2434, NORD), steht('scooter-3', 1744, 2432, NORD),
    steht('ballons-1', 1300, 2512, SUED), steht('ballons-2', 1720, 2228, SUED),
    steht('imbiss-1', 1000, 2656, NORD), steht('imbiss-2', 1890, 2660, NORD), steht('imbiss-3', 2150, 2280, NORD),
    steht('tisch-1', 1050, 2600, OST), steht('tisch-2', 1090, 2600, WEST), steht('tisch-3', 1980, 2606, WEST), steht('tisch-4', 2070, 2296, OST),
    // Messe
    steht('messe-stand-1', 1390, 2982, NORD), steht('messe-stand-2', 1484, 2984, NORD), steht('messe-stand-3', 1846, 2982, NORD),
    steht('messe-buehne-1', 1700, 3010, NORD), steht('messe-buehne-2', 1724, 3014, NORD), steht('messe-tisch', 2050, 2972, OST),
    { id: 'messe', art: 'person', anzahl: 9, gebiet: { x: 1340, y: 2830, w: 900, h: 216 } },
  ],
};
