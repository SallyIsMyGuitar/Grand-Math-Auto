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

/** Gäste an einem Tisch: oben und unten, Blick zum Tisch. */
const amTisch = (x: number, y: number, look: number, dx: number, dy: number): Statist[] => [
  { x: x - dx, y: y - dy, blick: 's', look },
  { x: x + dx, y: y + dy, blick: 'n', look: look + 11 },
];

export const KULISSEN_TERMSTADT: readonly Kulisse[] = [...X_PLATZ, ...KIRCHHOF, ...HINTERHOF];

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
  ],
  tiere: [],
  acker: null,
  lichterketten: [
    [[2002, 1300], [2176, 1290]], [[2176, 1290], [2350, 1300]], [[2002, 1362], [2176, 1352]], [[2176, 1352], [2350, 1362]],
  ],
  laub: [],
  nebel: [],
  ruderSee: null,
  segel: null,
  moewen: null,
  badezone: null,
  koerbe: [],
};
