// TO-1: Alle Geräusche als Daten. Sie werden im Browser berechnet (Schwingungen und Rauschen), es gibt keine Klangdateien und
// keine fremden Aufnahmen (Z53). Bewusst kein Klang für falsche Antworten (K-K).

export interface Teilklang {
  readonly quelle: 'sine' | 'triangle' | 'square' | 'sawtooth' | 'rauschen';
  /** Beginn und Dauer in Sekunden. */
  readonly ab: number;
  readonly dauer: number;
  /** Tonhöhe in Hz; beim Rauschen die Mitte des Bandfilters. */
  readonly hz: number;
  /** Tonhöhe am Ende (gleitend). Fehlt = gleichbleibend. */
  readonly bis?: number;
  /** Spitzenlautstärke 0 bis 1. */
  readonly laut: number;
}

const N = { g4: 392, c5: 523.25, d5: 587.33, e5: 659.25, g5: 783.99, a5: 880, c6: 1046.5, e6: 1318.51, g6: 1567.98 } as const;

const ton = (hz: number, ab: number, dauer: number, laut: number, quelle: Teilklang['quelle'] = 'triangle', bis?: number): Teilklang =>
  ({ quelle, ab, dauer, hz, laut, ...(bis === undefined ? {} : { bis }) });
const rauschen = (hz: number, ab: number, dauer: number, laut: number, bis?: number): Teilklang => ton(hz, ab, dauer, laut, 'rauschen', bis);
/** Tonfolge mit gleichem Abstand; der letzte Ton klingt länger. */
const folge = (toene: readonly number[], abstand: number, laut: number, ende: number): Teilklang[] =>
  toene.map((hz, i) => ton(hz, i * abstand, i === toene.length - 1 ? ende : abstand * 1.6, laut));

export const KLAENGE = {
  schritt: [rauschen(420, 0, 0.055, 0.1, 260)],
  schrittInnen: [rauschen(900, 0, 0.035, 0.07, 700), ton(150, 0, 0.04, 0.06, 'sine', 90)],
  tuer: [rauschen(500, 0, 0.1, 0.12, 300), ton(180, 0.09, 0.09, 0.16, 'sine', 90)],
  autotuer: [rauschen(700, 0, 0.05, 0.16, 300), ton(120, 0.02, 0.12, 0.24, 'sine', 60)],
  klingel: [ton(2093, 0, 0.35, 0.09, 'sine'), ton(2093, 0.13, 0.45, 0.09, 'sine'), ton(4186, 0, 0.15, 0.03, 'sine')],
  stoss: [ton(110, 0, 0.14, 0.26, 'sine', 55), rauschen(320, 0, 0.08, 0.14)],
  tipp: [ton(660, 0, 0.045, 0.08, 'triangle', 880)],
  ansprechen: [ton(N.g4, 0, 0.09, 0.11), ton(N.c5, 0.08, 0.13, 0.11)],
  richtig: [ton(N.e5, 0, 0.12, 0.15), ton(N.a5, 0.1, 0.26, 0.15)],
  punkt: [ton(N.g5, 0, 0.09, 0.13), ton(N.c6, 0.07, 0.2, 0.13)],
  los: [ton(N.c5, 0, 0.12, 0.15), ton(N.c6, 0.14, 0.3, 0.15)],
  entdeckt: folge([N.c5, N.e5, N.g5, N.c6], 0.09, 0.14, 0.4),
  stern: [...folge([N.g5, N.c6, N.e6], 0.1, 0.13, 0.45), ton(N.g6, 0.3, 0.4, 0.05, 'sine')],
  geschafft: [...folge([N.c5, N.c5, N.c5, N.e5, N.g5, N.e5, N.c6], 0.12, 0.15, 0.7), ton(N.e5, 0.72, 0.7, 0.08), ton(N.g5, 0.72, 0.7, 0.08)],
  auszeichnung: [
    ...folge([N.g4, N.c5, N.e5, N.g5, N.e5, N.g5, N.c6], 0.13, 0.15, 1),
    ton(N.c5, 0.78, 1, 0.08), ton(N.e5, 0.78, 1, 0.08), ton(N.g5, 0.78, 1, 0.08), ton(N.e6, 1, 0.8, 0.05, 'sine'),
  ],
  vogelA: [ton(3100, 0, 0.09, 0.028, 'sine', 3900), ton(3700, 0.13, 0.08, 0.028, 'sine', 3000), ton(3100, 0.25, 0.12, 0.024, 'sine', 4100)],
  vogelB: [0, 0.1, 0.2, 0.3].map((ab) => ton(4300, ab, 0.06, 0.02, 'sine', 3500)),
  vogelC: [ton(2500, 0, 0.18, 0.026, 'sine', 2350), ton(2000, 0.24, 0.24, 0.026, 'sine', 1950)],
} as const satisfies Readonly<Record<string, readonly Teilklang[]>>;

export type KlangName = keyof typeof KLAENGE;

/**
 * Melodische Klänge überlagern sich nicht: Ein Abschluss meldet oft Auftrag, Stern und Rang zugleich. Was innerhalb von
 * `SAMMELZEIT_MS` zusammenkommt, wird zu dem einen Klang mit dem höchsten Rang.
 */
export const RANG: Readonly<Partial<Record<KlangName, number>>> = { tipp: 0, ansprechen: 1, richtig: 2, punkt: 2, los: 3, entdeckt: 4, stern: 5, geschafft: 6, auszeichnung: 7 };
export const SAMMELZEIT_MS = 40;
