import type { Kulisse, Statist, Wimpel } from './kulissen';
import type { Stimmung } from './stimmung';

/** TB – Belebung Termstadts, geordnet nach Stadtabschnitten (Auftrag des Game Directors vom 24.12.2026). */

// ── TB-1: x-Platz mit Wochenmarkt, Café und Straßenmusik ─────────────────────────────────────────────────────────
/** Mitten der sechs Marktstände: drei links, drei rechts des Rathausdurchgangs. */
const STAENDE = [2796, 2856, 2916, 3020, 3080, 3140] as const;
const MARKT_Y = 1192;
const CAFE: readonly (readonly [number, number])[] = [[2768, 1396], [2820, 1408], [2874, 1396]];

const X_PLATZ: readonly Kulisse[] = [
  ...STAENDE.map((x, i): Kulisse => ({ art: 'stand', x, y: MARKT_Y, v: i })),
  ...CAFE.map(([x, y], i): Kulisse => ({ art: 'cafetisch', x, y, v: i })),
  { art: 'buecherkiste', x: 3052, y: 1470, v: 0 },
  { art: 'buecherkiste', x: 3136, y: 1470, v: 1 },
  { art: 'teppich', x: 3144, y: 1262 },
  { art: 'brunnenspiel', x: 2968, y: 1320 },
];

// Kirchhof: Trödelmarkt vor der Stadtkirche, dazu zwei Blumenbeete
const KIRCHHOF: readonly Kulisse[] = [
  { art: 'beet', x: 3740, y: 1090, v: 0 },
  { art: 'beet', x: 3972, y: 1090, v: 1 },
  { art: 'troedel', x: 3796, y: 1436, v: 0 },
  { art: 'troedel', x: 3916, y: 1436, v: 1 },
  { art: 'troedel', x: 3984, y: 1436, v: 2 },
];

// Hinterhof an der Summandengasse: Hofcafé mit Biertischen unter Lichterketten
const BIERTISCHE: readonly (readonly [number, number])[] = [[2080, 1330], [2176, 1318], [2272, 1330], [2110, 1392], [2256, 1392]];
const HINTERHOF: readonly Kulisse[] = [
  ...BIERTISCHE.map(([x, y], i): Kulisse => ({ art: 'biertisch', x, y, v: i })),
  { art: 'mast', x: 2176, y: 1290 },
  { art: 'mast', x: 2176, y: 1352 },
];

// ── TB-2: Volksfest im Ostteil des Auwaldparks ───────────────────────────────────────────────────────────────────
/** Festgelände (px); hier stehen keine Parkbäume. */
export const FESTPLATZ = { x: 2344, y: 3448, w: 528, h: 672 } as const;
/** Masten beiderseits des Festwegs, im Zickzack durch Lichterketten verbunden. */
const FESTMASTEN: readonly (readonly [number, number])[] = [[2368, 3736], [2488, 3834], [2608, 3736], [2728, 3834], [2848, 3736]];
const VOLKSFEST: readonly Kulisse[] = [
  { art: 'festweg', x: 2612, y: 3784, w: 520, h: 92 },
  { art: 'festweg', x: 2652, y: 4034, w: 232, h: 124 },
  { art: 'festschild', x: 2796, y: 3752 },
  { art: 'riesenrad', x: 2740, y: 3588 },
  { art: 'karussell', x: 2500, y: 3550, v: 1 },
  { art: 'kettenkarussell', x: 2436, y: 4012 },
  { art: 'schiffschaukel', x: 2792, y: 3896 },
  { art: 'festzelt', x: 2620, y: 3906 },
  { art: 'biertisch', x: 2596, y: 4048, v: 1 },
  { art: 'biertisch', x: 2690, y: 4048, v: 2 },
  { art: 'bude', x: 2396, y: 3690, v: 0 },
  { art: 'bude', x: 2480, y: 3690, v: 1 },
  { art: 'bude', x: 2564, y: 3690, v: 2 },
  { art: 'bude', x: 2816, y: 3990, v: 3 },
  ...FESTMASTEN.map(([x, y]): Kulisse => ({ art: 'mast', x, y })),
];

// ── TB-3: Bahnhofplatz, Bahnsteig, Taxistand und Bahnhofsgarten ──────────────────────────────────────────────────
/** Wartende am Bahnsteig: Höhe auf dem Steig, Gepäck daneben. */
const REISENDE = [968, 1068, 1084, 1180, 1330, 1420, 1436, 1560, 1660, 1784] as const;
const BAHNHOF: readonly Kulisse[] = [
  { art: 'bude', x: 5316, y: 1430, v: 4 },
  ...([[5458, 1434], [5458, 1600]] as const).map(([x, y], i): Kulisse => ({ art: 'beet', x, y, v: i })),
  { art: 'gepaeck', x: 5506, y: 1424, v: 2 },
  { art: 'bahnsteiglinie', x: 6058, y: 1368 },
  ...REISENDE.filter((_, i) => i % 3 !== 2).map((y, i): Kulisse => ({ art: 'gepaeck', x: 6038, y: y + 8, v: i })),
  ...[1140, 1620].map((y): Kulisse => ({ art: 'fahrplan', x: 6022, y })),
  { art: 'taxistand', x: 5768, y: 1112 },
  { art: 'taxi', x: 5716, y: 1112 },
  { art: 'taxi', x: 5776, y: 1112 },
  { art: 'schach', x: 5042, y: 1002 },
  ...[4706, 4832, 5212, 5400].map((x, i): Kulisse => ({ art: 'beet', x, y: 1010, v: i })),
  { art: 'picknick', x: 4916, y: 1006, v: 0 },
  { art: 'picknick', x: 5306, y: 1006, v: 1 },
];

// ── TB-4: Strand am Badesee, Liegewiese und Stadion ──────────────────────────────────────────────────────────────
const BADESEE: readonly Kulisse[] = [
  // Schirme am Kopfende jeder zweiten Liege
  ...[3286, 3434, 3656, 3878, 4026].map((x, i): Kulisse => ({ art: 'sonnenschirm', x, y: 3800, v: i })),
  ...[3341, 3489, 3785, 3933, 4081].map((x, i): Kulisse => ({ art: 'strandtuch', x, y: 3808, v: i })),
  { art: 'sandburg', x: 3236, y: 3812 },
  { art: 'sandburg', x: 3234, y: 3330 },
  { art: 'hochsitz', x: 3563, y: 3800 },
  { art: 'eiswagen', x: 3160, y: 3722 },
  { art: 'volleyball', x: 4360, y: 3060 },
  { art: 'volleyballnetz', x: 4360, y: 3060 },
];
const STADION: readonly Kulisse[] = [
  { art: 'tribuene', x: 1950, y: 3372, v: 0 },
  { art: 'tribuene', x: 2412, y: 3372, v: 1 },
  { art: 'bude', x: 2252, y: 3374, v: 5 },
];

// ── TB-5: Baustelle und Pausenhof der Neubausiedlung ─────────────────────────────────────────────────────────────
const SIEDLUNG: readonly Kulisse[] = [
  { art: 'rohbau', x: 836, y: 3762 },
  { art: 'baukran', x: 1008, y: 3612 },
  { art: 'bagger', x: 822, y: 3650 },
  { art: 'erdhaufen', x: 774, y: 3600 },
  { art: 'mischer', x: 936, y: 3780 },
  { art: 'bauzaun', x: 800, y: 3514 },
  { art: 'bauzaun', x: 992, y: 3514 },
  { art: 'bauzaun', x: 1000, y: 3814 },
  { art: 'tischtennis', x: 1222, y: 3376 },
  { art: 'huepfkasten', x: 1410, y: 3306 },
];

// ── TB-6: Gewerbehafen mit Fischmarkt, Ritterlager in der Burgruine ─────────────────────────────────────────────
const HAFEN: readonly Kulisse[] = [
  ...[3092, 3176].map((y, i): Kulisse => ({ art: 'fischstand', x: 5792, y, v: i })),
  { art: 'fischkisten', x: 5786, y: 3222, v: 0 },
  { art: 'fischkisten', x: 5786, y: 2870, v: 1 },
  ...[2560, 2740, 2960, 3064, 3280].map((y): Kulisse => ({ art: 'poller', x: 5832, y })),
  { art: 'gabelstapler', x: 5140, y: 3010, v: 0 },
  { art: 'gabelstapler', x: 5420, y: 2960, v: 1 },
  { art: 'gabelstapler', x: 5186, y: 3766, v: 2 },
  { art: 'lastwagen', x: 5270, y: 3872 },
];
const BURG: readonly Kulisse[] = [
  { art: 'ritterzelt', x: 884, y: 658, v: 0 },
  { art: 'ritterzelt', x: 1066, y: 660, v: 3 },
  { art: 'ritterzelt', x: 1172, y: 690, v: 4 },
  { art: 'lagerfeuer', x: 936, y: 716 },
  { art: 'biertisch', x: 1180, y: 764, v: 2 },
  { art: 'banner', x: 936, y: 640, v: 0 },
  { art: 'banner', x: 1020, y: 640, v: 3 },
];

/** Gäste an einem Tisch: oben und unten, Blick zum Tisch. */
const amTisch = (x: number, y: number, look: number, dx: number, dy: number): Statist[] => [
  { x: x - dx, y: y - dy, blick: 's', look },
  { x: x + dx, y: y + dy, blick: 'n', look: look + 11 },
];

export const KULISSEN_TERMSTADT: readonly Kulisse[] = [...X_PLATZ, ...KIRCHHOF, ...HINTERHOF, ...VOLKSFEST, ...BAHNHOF, ...BADESEE, ...STADION, ...SIEDLUNG, ...HAFEN, ...BURG];

export const STATISTEN_TERMSTADT: readonly Statist[] = [
  ...STAENDE.map((x, i): Statist => ({ x: x + (i % 2 ? 6 : -6), y: MARKT_Y - 23, blick: 's', look: 31 + i * 9 })),
  { x: 2752, y: 1396, blick: 'o', look: 12 },
  { x: 2784, y: 1396, blick: 'w', look: 25 },
  { x: 2820, y: 1392, blick: 's', look: 38 },
  { x: 2890, y: 1396, blick: 'w', look: 44 },
  { x: 3132, y: 1258, blick: 's', look: 52, tut: 'geige' },
  { x: 3156, y: 1260, blick: 's', look: 63, tut: 'akkordeon' },
  { x: 3796, y: 1410, blick: 's', look: 15 },
  { x: 3950, y: 1412, blick: 's', look: 57 },
  ...BIERTISCHE.filter((_, i) => i !== 1).flatMap(([x, y], i) => amTisch(x, y, 3 + i * 5, 12, 19)),
  { x: 2330, y: 3752, blick: 'o', look: 47, tut: 'ballons' },
  ...[2596, 2690].flatMap((x, i) => amTisch(x, 4048, 8 + i * 6, 12, 19)),
  // Warteschlange am Riesenrad
  { x: 2700, y: 3726, blick: 'o', look: 6 },
  { x: 2718, y: 3728, blick: 'o', look: 19 },
  { x: 2736, y: 3726, blick: 'o', look: 28 },
  // TB-3: Bahnsteig, Kiosk, Taxistand, Gartenschach und Picknick
  ...REISENDE.map((y, i): Statist => ({ x: 6050, y, blick: i % 4 === 1 ? 's' : i % 4 === 2 ? 'n' : 'o', look: 5 + i * 7 })),
  { x: 5302, y: 1464, blick: 'n', look: 22 },
  { x: 5326, y: 1466, blick: 'n', look: 49 },
  { x: 5812, y: 1116, blick: 'w', look: 36 },
  { x: 4996, y: 1000, blick: 'o', look: 17 },
  { x: 5088, y: 1004, blick: 'w', look: 41 },
  { x: 4886, y: 1004, blick: 'o', look: 9 },
  { x: 4946, y: 1008, blick: 'w', look: 30 },
  { x: 5336, y: 1004, blick: 'w', look: 55 },
  // TB-4: Eiswagen, Sandburg, Volleyball, Zaungäste und Imbiss am Stadion
  { x: 3150, y: 3752, blick: 'n', look: 13 },
  { x: 3154, y: 3768, blick: 'n', look: 26 },
  { x: 3214, y: 3810, blick: 'o', look: 40 },
  { x: 3234, y: 3308, blick: 's', look: 53 },
  ...([[4334, 2992, 's'], [4388, 3006, 's'], [4330, 3114, 'n'], [4386, 3130, 'n']] as const).map(([x, y, blick], i): Statist => ({ x, y, blick, look: 4 + i * 13 })),
  { x: 1812, y: 3352, blick: 'n', look: 21, tut: 'fahne' },
  { x: 2082, y: 3356, blick: 'n', look: 34 },
  { x: 2294, y: 3346, blick: 'n', look: 46, tut: 'fahne' },
  { x: 2238, y: 3408, blick: 'n', look: 58 },
  { x: 2262, y: 3410, blick: 'n', look: 10 },
  // TB-5: Bauleute mit Helm, Pausenhof
  { x: 866, y: 3642, blick: 'w', look: 12, tut: 'helm' },
  { x: 936, y: 3754, blick: 's', look: 27, tut: 'helm' },
  { x: 964, y: 3780, blick: 'w', look: 33, tut: 'helm' },
  { x: 1008, y: 3654, blick: 'w', look: 48, tut: 'helm' },
  { x: 1188, y: 3376, blick: 'o', look: 16, kind: true },
  { x: 1256, y: 3376, blick: 'w', look: 29, kind: true },
  { x: 1376, y: 3304, blick: 'o', look: 42, kind: true },
  { x: 1392, y: 3334, blick: 'n', look: 51, kind: true },
  { x: 1212, y: 3318, blick: 'o', look: 20, kind: true },
  { x: 1232, y: 3316, blick: 'w', look: 37, kind: true },
  { x: 1222, y: 3334, blick: 'n', look: 45, kind: true },
  // TB-6: Fischmarkt, Hafenarbeit, Ritterlager
  ...[3092, 3176].flatMap((y, i): Statist[] => [
    { x: 5790, y: y - 23, blick: 's', look: 6 + i * 21 },
    { x: 5782, y: y + 25, blick: 'n', look: 17 + i * 14 },
  ]),
  { x: 5774, y: 2744, blick: 'o', look: 44, tut: 'helm' },
  { x: 5778, y: 2850, blick: 's', look: 52, tut: 'helm' },
  { x: 5140, y: 3034, blick: 'n', look: 13, tut: 'helm' },
  { x: 5392, y: 2984, blick: 'o', look: 25, tut: 'helm' },
  { x: 5186, y: 3796, blick: 'n', look: 35, tut: 'helm' },
  { x: 5226, y: 3842, blick: 's', look: 47, tut: 'helm' },
  { x: 912, y: 712, blick: 'o', look: 18, tut: 'ritterhelm' },
  { x: 938, y: 690, blick: 's', look: 31 },
  { x: 1040, y: 694, blick: 'w', look: 50, tut: 'ritterhelm' },
  { x: 1064, y: 704, blick: 's', look: 11, tut: 'geige' },
  ...amTisch(1180, 764, 22, 12, 19),
  // Spielplatz
  { x: 804, y: 3312, blick: 's', look: 56, kind: true },
  { x: 850, y: 3344, blick: 'w', look: 14, kind: true },
  { x: 850, y: 3248, blick: 'o', look: 23, kind: true },
  { x: 942, y: 3248, blick: 'w', look: 39, kind: true },
  // EZ-T: Leute in Buden, Eiswagen und auf dem Hochsitz, in den Kulissen gemalt
  ...([[2384, 3693], [2492, 3693], [2552, 3693], [2828, 3993], [5304, 1433], [2264, 3377], [3144, 3725], [3563, 3795]] as const).map(([x, y]): Statist => ({ x, y, blick: 's', look: 0, gemalt: true })),
];

export const WIMPEL_TERMSTADT: readonly Wimpel[] = [
  { von: [2738, 1226], bis: [3198, 1226] },
  { von: [2738, 1360], bis: [3198, 1360] },
];

export const STIMMUNG_TERMSTADT: Stimmung = {
  personen: [
    { id: 'wochenmarkt', art: 'person', anzahl: 8, gebiet: { x: 2750, y: 1212, w: 380, h: 76 } },
    { id: 'x-platz', art: 'person', anzahl: 4, gebiet: { x: 2990, y: 1300, w: 160, h: 150 } },
    // Links und rechts der Kirchentür, damit der Eingang frei bleibt
    { id: 'troedel-west', art: 'person', anzahl: 2, gebiet: { x: 3690, y: 1384, w: 130, h: 40 } },
    { id: 'troedel-ost', art: 'person', anzahl: 3, gebiet: { x: 3892, y: 1384, w: 140, h: 40 } },
    { id: 'hofcafe', art: 'person', anzahl: 2, gebiet: { x: 2010, y: 1226, w: 332, h: 70 } },
    { id: 'festweg', art: 'person', anzahl: 10, gebiet: { x: 2352, y: 3744, w: 510, h: 82 } },
    { id: 'festbuden', art: 'person', anzahl: 4, gebiet: { x: 2360, y: 3714, w: 240, h: 40 } },
    { id: 'festzelt', art: 'person', anzahl: 4, gebiet: { x: 2544, y: 3968, w: 224, h: 56 } },
    { id: 'karussell', art: 'person', anzahl: 2, gebiet: { x: 2352, y: 3460, w: 66, h: 200 } },
    { id: 'bahnsteig', art: 'person', anzahl: 5, gebiet: { x: 6032, y: 930, w: 24, h: 870 } },
    { id: 'bahnhofplatz', art: 'person', anzahl: 4, gebiet: { x: 5420, y: 1450, w: 116, h: 140 } },
    { id: 'bahnhofsgarten', art: 'person', anzahl: 4, gebiet: { x: 4640, y: 962, w: 890, h: 30 } },
    { id: 'strand-sued', art: 'person', anzahl: 7, gebiet: { x: 3280, y: 3822, w: 860, h: 32 } },
    { id: 'strand-west', art: 'person', anzahl: 4, gebiet: { x: 3206, y: 3000, w: 50, h: 760 } },
    { id: 'zaungaeste', art: 'person', anzahl: 4, gebiet: { x: 1800, y: 3400, w: 720, h: 30 } },
    { id: 'pausenhof', art: 'person', anzahl: 5, gebiet: { x: 1172, y: 3300, w: 296, h: 92 } },
    { id: 'spielplatz', art: 'person', anzahl: 3, gebiet: { x: 850, y: 3110, w: 120, h: 110 } },
    { id: 'fischmarkt', art: 'person', anzahl: 3, gebiet: { x: 5764, y: 2890, w: 34, h: 176 } },
    { id: 'containerhof', art: 'person', anzahl: 3, gebiet: { x: 5200, y: 2938, w: 180, h: 46 } },
    { id: 'ritterlager', art: 'person', anzahl: 4, gebiet: { x: 924, y: 752, w: 210, h: 58 } },
  ],
  tiere: [],
  acker: null,
  lichterketten: [
    [[2002, 1300], [2176, 1290]], [[2176, 1290], [2350, 1300]], [[2002, 1362], [2176, 1352]], [[2176, 1352], [2350, 1362]],
    ...FESTMASTEN.slice(1).map((m, i) => [FESTMASTEN[i]!, m] as const),
  ],
  laub: [],
  nebel: [],
  ruderSee: null,
  segel: null,
  moewen: null,
  badezone: null,
  koerbe: [],
};
