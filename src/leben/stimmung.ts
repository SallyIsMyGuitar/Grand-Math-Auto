import { ACHSENBURG_BELEBUNG } from '../world/maps/achsenburg/belebung';
import type { Rect } from '../world/types';
import { STIMMUNG_TERMSTADT } from './kulissenTermstadt';
import type { HerdenSpec } from './tiere';

/**
 * IM-3 – Belebung Achsenburgs und Wurzelburgs: Wer wo unterwegs ist (Festbesuch, Weinlese, Wild, Vieh) und welche
 * Stimmungsbilder an welchen Orten stehen (Lichterketten, Laub, Nebel, Boote). Reine Daten; Bewegung über `TierSim`,
 * Darstellung in `src/scenes/leben/stimmungView.ts`.
 */
type Punkt = readonly [number, number];

export interface Stimmung {
  /** Personen auf Festplätzen und in den Weinbergen. */
  readonly personen: readonly HerdenSpec[];
  readonly tiere: readonly HerdenSpec[];
  /** Acker für einen pflügenden Traktor. */
  readonly acker: Rect | null;
  /** Lichterketten von Dach zu Dach bzw. Marktstand zu Marktstand. */
  readonly lichterketten: readonly (readonly [Punkt, Punkt])[];
  readonly laub: readonly Rect[];
  readonly nebel: readonly Rect[];
  /** See für zwei Ruderboote. */
  readonly ruderSee: Rect | null;
  /** Segelboote pendeln auf diesen Höhen (y) zwischen `von` und `bis` (x). */
  readonly segel: { readonly von: number; readonly bis: number; readonly y: readonly number[] } | null;
  readonly moewen: Rect | null;
  /** Badezone: Bojenkette von x0 bis x1 auf Höhe y, das Ufer liegt nördlich davon. */
  readonly badezone: { readonly x0: number; readonly x1: number; readonly y: number } | null;
  /** Volle Lesekörbe zwischen den Reben. */
  readonly koerbe: readonly Punkt[];
}

/** Gassen zwischen den Rebreihen: je Terrasse die zweite und dritte Gasse. */
const REBGASSEN = [736, 1040, 1328].flatMap((y) => [y + 16 + 12, y + 16 + 48 + 12]);

/** Dicht umlagerte Marktstände: je vier Personen auf engem Raum. */
const andrang = (fest: string, plaetze: readonly Rect[]): HerdenSpec[] => plaetze.map((gebiet, i) => ({ id: `${fest}-stand-${i + 1}`, art: 'person', anzahl: 4, gebiet }));

export const STIMMUNG: Readonly<Record<string, Stimmung>> = {
  termstadt: STIMMUNG_TERMSTADT,
  achsenburg: {
    personen: [
      { id: 'jahrmarkt', art: 'person', anzahl: 24, gebiet: { x: 784, y: 1968, w: 1552, h: 700 } },
      ...andrang('jahrmarkt', [{ x: 1120, y: 2116, w: 160, h: 72 }, { x: 1560, y: 2116, w: 90, h: 72 }, { x: 1120, y: 2462, w: 160, h: 70 }, { x: 1560, y: 2462, w: 160, h: 70 }]),
      ...REBGASSEN.map((y, i): HerdenSpec => ({ id: `weinlese-${i + 1}`, art: 'person', anzahl: 1, gebiet: { x: 5280, y, w: 928, h: 36 } })),
      ...ACHSENBURG_BELEBUNG.flatMap((b) => b.personen),
    ],
    tiere: [{ id: 'burgschaf', art: 'schaf', anzahl: 6, gebiet: { x: 2470, y: 1090, w: 760, h: 230 } }],
    acker: null,
    lichterketten: [
      [[1064, 2080], [1162, 2094]], [[1240, 2094], [1420, 2236]], [[1420, 2236], [1602, 2094]], [[1602, 2094], [1800, 2084]],
      [[1080, 2468], [1162, 2554]], [[1242, 2554], [1420, 2412]], [[1420, 2412], [1602, 2554]], [[1682, 2554], [1850, 2468]],
    ],
    laub: [],
    nebel: [{ x: 2976, y: 1408, w: 448, h: 320 }],
    ruderSee: { x: 848, y: 4304, w: 880, h: 336 },
    segel: null,
    moewen: null,
    badezone: null,
    koerbe: REBGASSEN.flatMap((y, i): Punkt[] => [[5400 + ((i * 263) % 700), y + 8], [5330 + ((i * 419 + 380) % 800), y + 28]]),
  },
  wurzelburg: {
    personen: [
      { id: 'kirmes', art: 'person', anzahl: 30, gebiet: { x: 5424, y: 2176, w: 1344, h: 880 } },
      ...andrang('kirmes', [{ x: 5780, y: 2268, w: 170, h: 72 }, { x: 6320, y: 2278, w: 130, h: 72 }, { x: 5800, y: 2822, w: 170, h: 70 }, { x: 6330, y: 2822, w: 130, h: 70 }]),
      { id: 'markt-nord', art: 'person', anzahl: 9, gebiet: { x: 3800, y: 2972, w: 580, h: 46 } },
      { id: 'markt-sued', art: 'person', anzahl: 4, gebiet: { x: 3860, y: 3230, w: 460, h: 66 } },
      { id: 'biergarten', art: 'person', anzahl: 3, gebiet: { x: 4650, y: 3430, w: 100, h: 90 } },
      { id: 'ritterlager', art: 'person', anzahl: 5, gebiet: { x: 1570, y: 600, w: 220, h: 110 } },
      { id: 'zeltplatz', art: 'person', anzahl: 4, gebiet: { x: 4500, y: 860, w: 170, h: 160 } },
      { id: 'steinbruch', art: 'person', anzahl: 3, gebiet: { x: 6980, y: 860, w: 340, h: 110 } },
      { id: 'aussicht', art: 'person', anzahl: 2, gebiet: { x: 6150, y: 1290, w: 220, h: 130 } },
      { id: 'windpark', art: 'person', anzahl: 3, gebiet: { x: 1960, y: 1400, w: 320, h: 420 } },
      { id: 'fischmarkt', art: 'person', anzahl: 6, gebiet: { x: 760, y: 5276, w: 420, h: 44 } },
      { id: 'hafenplatz', art: 'person', anzahl: 6, gebiet: { x: 1500, y: 4990, w: 480, h: 320 } },
      { id: 'strand', art: 'person', anzahl: 8, gebiet: { x: 2816, y: 5100, w: 1700, h: 230 } },
      { id: 'strand-ost', art: 'person', anzahl: 6, gebiet: { x: 4500, y: 5150, w: 1350, h: 190 } },
      { id: 'bahnhofsplatz', art: 'person', anzahl: 7, gebiet: { x: 6960, y: 3480, w: 560, h: 90 } },
      { id: 'schulhof', art: 'person', anzahl: 4, gebiet: { x: 2950, y: 4230, w: 250, h: 60 } },
      { id: 'spielplatz', art: 'person', anzahl: 5, gebiet: { x: 4400, y: 1270, w: 380, h: 240 } },
    ],
    tiere: [
      { id: 'burgente', art: 'ente', anzahl: 6, gebiet: { x: 1300, y: 820, w: 376, h: 56 } },
      { id: 'reh-lichtung', art: 'reh', anzahl: 5, gebiet: { x: 3420, y: 270, w: 760, h: 420 } },
      { id: 'reh-hoehle', art: 'reh', anzahl: 3, gebiet: { x: 4620, y: 270, w: 430, h: 420 } },
      { id: 'hochlandkuh', art: 'kuh', anzahl: 4, gebiet: { x: 1424, y: 2420, w: 370, h: 440 } },
      { id: 'windschaf', art: 'schaf', anzahl: 6, gebiet: { x: 2160, y: 2180, w: 420, h: 260 } },
    ],
    acker: { x: 864, y: 2032, w: 320, h: 768 },
    lichterketten: [
      [[5720, 2290], [5822, 2244]], [[5902, 2244], [6012, 2460]], [[6292, 2460], [6362, 2254]], [[6362, 2254], [6492, 2272]],
      [[5752, 2800], [6012, 2700]], [[6292, 2700], [6402, 2914]], [[6402, 2914], [6540, 2836]], [[5620, 2370], [5502, 2494]], [[5502, 2494], [5570, 2736]],
    ],
    laub: [{ x: 2800, y: 256, w: 3024, h: 832 }],
    nebel: [{ x: 4600, y: 740, w: 500, h: 330 }, { x: 2864, y: 400, w: 620, h: 300 }],
    ruderSee: null,
    segel: { von: 120, bis: 5880, y: [5850, 5930, 6010] },
    moewen: { x: 1150, y: 5400, w: 230, h: 620 },
    badezone: { x0: 3000, x1: 3720, y: 5490 },
    koerbe: [],
  },
};

/** Lage eines Segelboots, das zwischen `von` und `bis` pendelt; `richtung` 1 = nach Osten. */
export function segelboot(steps: number, i: number, s: NonNullable<Stimmung['segel']>): { x: number; y: number; richtung: 1 | -1 } {
  const strecke = s.bis - s.von;
  const tempo = (22 + i * 4) / 60;
  const weg = (steps * tempo + strecke * (0.2 + i * 0.55)) % (2 * strecke);
  return { x: s.von + (weg < strecke ? weg : 2 * strecke - weg), y: s.y[i % s.y.length]! + Math.sin(steps / 130 + i) * 3, richtung: weg < strecke ? 1 : -1 };
}

/** Kachel, in der je ein Blatt fällt, und Dauer eines Falls (Schritte). */
export const LAUB_KACHEL = 104;
const LAUB_DAUER = 420;

/** Alle gerade fallenden Blätter im Ausschnitt; ortsfest verteilt, unabhängig von der Kamera. */
export function blaetter(steps: number, gebiet: Rect, sicht: Rect): { x: number; y: number; deckkraft: number; farbe: number; drehung: number }[] {
  const out: { x: number; y: number; deckkraft: number; farbe: number; drehung: number }[] = [];
  const k = LAUB_KACHEL;
  const [x0, x1] = [Math.max(gebiet.x, sicht.x - k), Math.min(gebiet.x + gebiet.w, sicht.x + sicht.w)];
  const [y0, y1] = [Math.max(gebiet.y, sicht.y - k), Math.min(gebiet.y + gebiet.h, sicht.y + sicht.h)];
  for (let j = Math.ceil(y0 / k); j * k < y1; j++) {
    for (let i = Math.ceil(x0 / k); i * k < x1; i++) {
      const s = ((i * 73856093) ^ (j * 19349663)) >>> 0;
      const t = steps + (s % LAUB_DAUER);
      const p = (t % LAUB_DAUER) / LAUB_DAUER;
      // Jeder Fall beginnt an einer anderen Stelle der Kachel.
      const n = (s + Math.floor(t / LAUB_DAUER) * 7919) >>> 0;
      out.push({
        x: i * k + (n % 70) + p * 34 + Math.sin(p * 12 + (s % 6)) * 9,
        y: j * k + ((n >>> 7) % 40) + p * 58,
        deckkraft: Math.min(1, p * 6, (1 - p) * 5),
        farbe: n % 4,
        drehung: p * 9 + (s % 6),
      });
    }
  }
  return out;
}
