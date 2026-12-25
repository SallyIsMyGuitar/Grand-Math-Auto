// TO-3: Musikstücke als Noten (Z64), für dieses Spiel geschrieben. Stilvorbild ist das Autoradio der 90er an der amerikanischen
// Westküste; Melodien, Texte oder Aufnahmen aus anderen Werken sind nicht enthalten (Z53).
//
// Schreibweise: Takte mit „|“ getrennt. Töne `Name.Länge` in Sechzehnteln (`c#5.4` = Viertel, `-.2` = Pause, b ist der Ton H).
// Raster: 16 Stellen je Takt, Ziffer = Stärke (1 bis 9), „-“ = Pause; kürzere Angaben wiederholen sich taktweise.

import type { WeltId } from '../world/welten';
import type { Schlaginstrument } from './klangerzeuger';

export type Stueck = 'titel' | WeltId;

export const LINIEN = ['synthbass', 'slapbass', 'kontrabass', 'pfeife', 'slidegitarre', 'mundharmonika', 'trompeten', 'geigen', 'klavier', 'vibraphon', 'orgel', 'westerngitarre'] as const;
export const AKKORDE = ['epiano', 'orgelflaeche', 'streicher', 'wah', 'strumming', 'blaeser'] as const;
/** Pausieren in Teilen mit „~“. */
export const TROMMELN: readonly Schlaginstrument[] = ['kick', 'kickTief', 'snare', 'snareTrocken', 'clap', 'besen'];
export type Linie = (typeof LINIEN)[number];
export type Akkordspur = (typeof AKKORDE)[number];

export interface Teil {
  /** Je Takt ein Akkord. */
  readonly harmonie: string;
  readonly linien: Partial<Record<Linie, string>>;
  /** Raster je Akkordinstrument; der Akkord klingt bis zum nächsten Anschlag, „.“ dämpft ihn. */
  readonly akkorde: Partial<Record<Akkordspur, string>>;
  readonly schlagzeug: Partial<Record<Schlaginstrument, string>>;
}

export interface Partitur {
  readonly sender: string;
  /** Viertel je Minute. */
  readonly bpm: number;
  /** Verspätung jedes zweiten Sechzehntels als Anteil seiner Länge. */
  readonly swing: number;
  readonly teile: Readonly<Record<string, Teil>>;
  /** Ablauf; „~“ vor dem Namen: In den ersten vier Takten schweigen Trommeln (`TROMMELN`), danach setzen sie wieder ein. */
  readonly ablauf: readonly string[];
  /** Schlagzeugwirbel im letzten Takt jedes Teils, ersetzt dort die genannten Instrumente. */
  readonly fuellung: Partial<Record<Schlaginstrument, string>>;
  /** Mittlere Lautstärke (Effektivwert) des fertigen Stücks. */
  readonly pegel: number;
}

// --- Titel: G-Funk mit hoher Synthesizer-Pfeife --------------------------------------------------------------------------------
const TITEL_BASS_A = 'c2.3 -.1 c3.1 -.1 bb2.2 g2.2 -.2 eb2.2 f2.1 g2.1 | c2.3 -.1 c3.1 -.1 eb3.2 c3.2 -.1 bb2.1 g2.2 bb1.2 | ab1.3 -.1 ab2.1 -.1 g2.2 eb2.2 -.2 c2.2 eb2.2 | g1.3 -.1 g2.1 -.1 f2.2 d2.2 -.1 b1.1 d2.2 f2.1 g2.1';
const TITEL_BEAT = {
  kickTief: '9-----5---9-----|9-----5---9--4--', snare: '----8-------8---', clap: '----7-------7---', hat: '5-3-5-3-5-3-5-33',
  hatOffen: '--------------4-|----------------', shaker: '2323232323232323', cowbell: '----------------|------------3-3-',
} as const;
const TITEL_A = {
  harmonie: 'Cm9 Cm9 Abmaj7 G7#9 Cm9 Cm9 Abmaj7 G7#9',
  akkorde: { epiano: '7-----5---.-----|--5---6-----.---', wah: '--3---4---3--43-', streicher: '4---------------' },
  schlagzeug: TITEL_BEAT,
} as const;

// --- Zahlenheim: Country-Sender --------------------------------------------------------------------------------------------------
const LAND_BEAT = { kick: '7-------7-5-----', besen: '3-25---53-25--54', rim: '----5-------5---', shaker: '3-2-3-2-3-2-3-2-' } as const;
// --- Termstadt: Funk -------------------------------------------------------------------------------------------------------------
const FUNK_EM = 'e2.2 -.1 e3.1 -.1 d3.1 e3.1 -.1 b2.2 -.1 g2.1 a2.1 -.1 b2.1 d3.1';
const FUNK_A = 'a2.2 -.1 a2.1 -.1 g2.1 a2.1 -.1 e2.2 -.1 c#2.1 e2.1 -.1 f#2.1 g2.1';
const FUNK_BEAT = {
  kick: '9--4--6---8--4--|9--4--6---86----', snareTrocken: '----9--2-2--9---|----9--2-2--9--3', hat: '6343634363436343', hatOffen: '----------------|--------------5-',
  conga: '--4---43--4---4-', congaTief: '-------------44-', shaker: '3-3-3-3-3-3-3-3-',
} as const;
// --- Achsenburg: Hip-Hop mit Jazzharmonien ---------------------------------------------------------------------------------------
const JAZZ_BEAT = {
  kick: '9------4--8-----|9------4-68-----', snare: '----8-------8---|----8--2----8---', hat: '6-4-6-4-6-4-6-42', rim: '-------3--------|----------3-----', shaker: '2-3-2-3-2-3-2-3-',
} as const;
// --- Wurzelburg: langsamer G-Funk bei Nacht --------------------------------------------------------------------------------------
const NACHT_BEAT = {
  kickTief: '9------5--8-----|9------5--8--5--', clap: '----8-------8---', snare: '----5-------5---', hat: '4-344-344-344-34', hatOffen: '------4---------|--------------4-', conga: '----------3--3--', congaTief: '---3------------',
} as const;

export const PARTITUREN: Readonly<Record<Stueck, Partitur>> = {
  titel: {
    sender: 'G-Funk', bpm: 94, swing: 0.14, pegel: 0.068,
    teile: {
      vor: {
        ...TITEL_A, harmonie: 'Cm9 Cm9 Abmaj7 G7#9',
        linien: { synthbass: TITEL_BASS_A },
        schlagzeug: { kickTief: '9-----5---9-----', hat: '5-3-5-3-5-3-5-33', crash: '5---------------|----------------|----------------|----------------', clap: '----7-------7---' },
      },
      a: {
        ...TITEL_A,
        linien: {
          synthbass: `${TITEL_BASS_A} | ${TITEL_BASS_A}`,
          pfeife: '-.2 g5.2 c6.3 bb5.1 g5.4 eb5.2 f5.2 | g5.6 f5.1 eb5.1 c5.4 -.4 | -.2 eb5.2 ab5.3 g5.1 eb5.4 c5.2 d5.2 | eb5.3 d5.3 b4.2 g4.4 -.4 | -.2 g5.2 c6.3 d6.1 eb6.4 d6.2 c6.2 | bb5.6 g5.2 f5.2 g5.2 -.4 | ab5.3 g5.3 f5.2 eb5.3 f5.3 ab5.2 | g5.8 -.2 g4.2 b4.2 d5.2',
        },
      },
      b: {
        harmonie: 'Fm9 Bb13 Ebmaj9 Abmaj7 Fm9 Bb13 G7sus G7',
        linien: {
          synthbass: 'f2.3 -.1 f3.1 -.1 eb3.2 c3.2 -.2 ab2.2 c3.2 | bb1.3 -.1 bb2.1 -.1 ab2.2 f2.2 -.2 d2.2 f2.2 | eb2.3 -.1 eb3.1 -.1 d3.2 bb2.2 -.2 g2.2 bb2.2 | ab1.3 -.1 ab2.1 -.1 g2.2 eb2.2 -.2 c2.2 eb2.2 | f2.3 -.1 f3.1 -.1 eb3.2 c3.2 -.2 ab2.2 c3.2 | bb1.3 -.1 bb2.1 -.1 ab2.2 f2.2 -.2 d2.2 f2.2 | g1.3 -.1 g2.1 -.1 f2.2 d2.2 -.2 c2.2 d2.2 | g1.3 -.1 g2.1 -.1 f2.2 d2.2 b1.2 d2.2 f2.2',
          klavier: 'c6.2 ab5.2 g5.2 ab5.2 c6.3 eb6.3 d6.2 | d6.3 c6.3 bb5.2 g5.4 -.4 | bb5.2 g5.2 f5.2 g5.2 bb5.3 d6.3 c6.2 | c6.3 bb5.3 g5.2 eb5.4 -.4 | c6.2 ab5.2 g5.2 ab5.2 c6.3 eb6.3 f6.2 | f6.3 eb6.3 d6.2 bb5.4 -.4 | c6.4 bb5.2 c6.2 d6.4 c6.2 g5.2 | b5.8 -.2 g5.2 b5.2 d6.2',
        },
        akkorde: { epiano: '6-----5---5-----', streicher: '6---------------', wah: '----4--3----4-33' },
        schlagzeug: { ...TITEL_BEAT, crash: `6---------------${'|----------------'.repeat(7)}` },
      },
    },
    fuellung: { snare: '----8-----4-6678', clap: '----7-----------', hat: '5-3-5-3-5-------' },
    ablauf: ['vor', 'a', '~b', 'a'],
  },
  zahlenheim: {
    sender: 'Country', bpm: 102, swing: 0.1, pegel: 0.042,
    teile: {
      a: {
        harmonie: 'G G C G Em7 C D D7',
        linien: {
          kontrabass: 'g2.6 -.2 d2.6 -.2 | g2.6 -.2 d2.4 b2.4 | c3.6 -.2 g2.6 -.2 | g2.6 -.2 d2.4 f#2.4 | e2.6 -.2 b2.6 -.2 | c3.6 -.2 g2.6 -.2 | d2.6 -.2 a2.6 -.2 | d3.4 c3.4 b2.4 a2.4',
          slidegitarre: '-.2 d5.2 e5.2 g5.4 a5.2 b5.4 | a5.2 g5.6 e5.2 d5.2 -.4 | -.2 e5.2 g5.2 a5.4 g5.2 e5.4 | d5.10 -.6 | -.2 b4.2 d5.2 e5.4 g5.2 b5.4 | a5.3 g5.3 e5.6 -.4 | f#5.4 a5.4 g5.2 f#5.2 e5.4 | d5.10 -.6',
          westerngitarre: 'g3.2 d4.2 g4.2 b4.2 d4.2 g4.2 b4.2 g4.2 | g3.2 d4.2 g4.2 b4.2 d4.2 g4.2 b4.2 d5.2 | c4.2 e4.2 g4.2 c5.2 e4.2 g4.2 c5.2 g4.2 | g3.2 d4.2 g4.2 b4.2 d4.2 g4.2 b4.2 g4.2 | e3.2 b3.2 g4.2 b4.2 e4.2 g4.2 b4.2 g4.2 | c4.2 e4.2 g4.2 c5.2 e4.2 g4.2 c5.2 g4.2 | d4.2 a4.2 d5.2 f#4.2 a4.2 d5.2 f#4.2 a4.2 | d4.2 a4.2 c5.2 f#4.2 a4.2 c5.2 f#4.2 a4.2',
        },
        akkorde: { strumming: '----5-3-----5-34', orgelflaeche: '4---------------' },
        schlagzeug: LAND_BEAT,
      },
      s: {
        harmonie: 'G G C G Em7 C D7 G',
        linien: {
          kontrabass: 'g2.6 -.2 d2.6 -.2 | g2.6 -.2 d2.4 b2.4 | c3.6 -.2 g2.6 -.2 | g2.6 -.2 d2.4 f#2.4 | e2.6 -.2 b2.6 -.2 | c3.6 -.2 g2.6 -.2 | d2.6 -.2 a2.4 f#2.4 | g2.6 -.2 d2.6 -.2',
          slidegitarre: '-.2 d5.2 e5.2 g5.4 a5.2 b5.4 | a5.2 g5.6 e5.2 d5.2 -.4 | -.2 e5.2 g5.2 a5.4 g5.2 e5.4 | d5.10 -.6 | -.2 b4.2 d5.2 e5.4 g5.2 b5.4 | d6.3 b5.3 g5.6 -.4 | f#5.4 a5.4 d6.4 c6.2 a5.2 | g5.12 -.4',
          westerngitarre: 'g3.2 d4.2 g4.2 b4.2 d4.2 g4.2 b4.2 g4.2 | g3.2 d4.2 g4.2 b4.2 d4.2 g4.2 b4.2 d5.2 | c4.2 e4.2 g4.2 c5.2 e4.2 g4.2 c5.2 g4.2 | g3.2 d4.2 g4.2 b4.2 d4.2 g4.2 b4.2 g4.2 | e3.2 b3.2 g4.2 b4.2 e4.2 g4.2 b4.2 g4.2 | c4.2 e4.2 g4.2 c5.2 e4.2 g4.2 c5.2 g4.2 | d4.2 a4.2 c5.2 f#4.2 a4.2 c5.2 f#4.2 a4.2 | g3.2 d4.2 g4.2 b4.2 d4.2 g4.2 b4.2 g4.2',
        },
        akkorde: { strumming: '----5-3-----5-34', orgelflaeche: '5---------------' },
        schlagzeug: LAND_BEAT,
      },
      b: {
        harmonie: 'C G Am7 D C G Am7 D7',
        linien: {
          kontrabass: 'c3.6 -.2 g2.4 e2.4 | g2.6 -.2 d2.4 g2.4 | a2.6 -.2 e2.4 a2.4 | d2.6 -.2 a2.4 d2.4 | c3.6 -.2 g2.4 c3.4 | b2.6 -.2 g2.4 d2.4 | a2.6 -.2 e2.4 g2.4 | d2.4 f#2.4 a2.4 c3.4',
          mundharmonika: 'e5.4 g5.4 c6.6 b5.2 | b5.4 a5.2 g5.6 -.4 | c6.4 b5.2 a5.4 e5.2 a5.4 | f#5.6 a5.6 -.4 | e5.4 g5.4 c6.4 d6.4 | b5.6 g5.2 d5.4 -.4 | e5.2 g5.2 a5.4 c6.4 b5.2 a5.2 | a5.6 f#5.6 -.4',
          westerngitarre: 'c4.2 e4.2 g4.2 c5.2 e4.2 g4.2 c5.2 g4.2 | g3.2 d4.2 g4.2 b4.2 d4.2 g4.2 b4.2 g4.2 | a3.2 e4.2 g4.2 c5.2 e4.2 g4.2 c5.2 g4.2 | d4.2 a4.2 d5.2 f#4.2 a4.2 d5.2 f#4.2 a4.2 | c4.2 e4.2 g4.2 c5.2 e4.2 g4.2 c5.2 g4.2 | g3.2 d4.2 g4.2 b4.2 d4.2 g4.2 b4.2 g4.2 | a3.2 e4.2 g4.2 c5.2 e4.2 g4.2 c5.2 g4.2 | d4.2 a4.2 c5.2 f#4.2 a4.2 c5.2 f#4.2 a4.2',
        },
        akkorde: { strumming: '5-3-5-345-3-5-34', orgelflaeche: '5---------------' },
        schlagzeug: { ...LAND_BEAT, crash: `4---------------${'|----------------'.repeat(7)}` },
      },
    },
    fuellung: { besen: '3-25---545667788', rim: '----5-----------' },
    ablauf: ['~a', 's', 'b', 's'],
  },
  termstadt: {
    sender: 'Funk', bpm: 106, swing: 0.08, pegel: 0.042,
    teile: {
      a: {
        harmonie: 'Em9 A13 Em9 A13 Em9 A13 Em9 A13',
        linien: {
          slapbass: [FUNK_EM, FUNK_A, FUNK_EM, FUNK_A, FUNK_EM, FUNK_A, FUNK_EM, FUNK_A].join(' | '),
          trompeten: '-.4 b4.1 -.1 d5.1 e5.3 -.2 g5.1 -.1 e5.2 | f#5.1 -.1 e5.2 c#5.2 -.10 | -.4 b4.1 -.1 d5.1 e5.3 -.2 a5.1 -.1 g5.2 | g5.1 -.1 f#5.2 e5.1 c#5.1 e5.4 -.6 | -.16 | -.16 | -.16 | -.12 e5.1 -.1 e5.1 -.1',
          orgel: '-.16 | -.16 | -.16 | -.16 | e5.1 g5.1 a5.1 bb5.1 b5.4 a5.1 g5.1 e5.2 -.4 | c#5.2 e5.2 f#5.2 g5.4 f#5.2 e5.4 | b5.3 d6.3 b5.2 a5.1 g5.1 e5.2 -.4 | c#6.2 b5.2 g5.2 f#5.2 e5.4 -.4',
        },
        akkorde: { wah: '4-34-34-4-34-343', epiano: '6--.--5.--------|---5--.--5-.----' },
        schlagzeug: FUNK_BEAT,
      },
      b: {
        harmonie: 'Cmaj9 D13 Bm7 Em9 Cmaj9 D13 B7#9 B7#9',
        linien: {
          slapbass: 'c2.2 -.1 c3.1 -.1 b2.1 c3.1 -.1 g2.2 -.2 e2.2 g2.2 | d2.2 -.1 d3.1 -.1 c3.1 d3.1 -.1 a2.2 -.2 f#2.2 a2.2 | b2.2 -.1 b2.1 -.1 a2.1 b2.1 -.1 f#2.2 -.2 d2.2 f#2.2 | e2.2 -.1 e3.1 -.1 d3.1 e3.1 -.1 b2.2 -.2 g2.2 b2.2 | c2.2 -.1 c3.1 -.1 b2.1 c3.1 -.1 g2.2 -.2 e2.2 g2.2 | d2.2 -.1 d3.1 -.1 c3.1 d3.1 -.1 a2.2 -.2 f#2.2 a2.2 | b2.2 -.1 b2.1 -.1 a2.1 b2.1 -.1 f#2.2 -.2 d#2.2 f#2.2 | b2.2 -.1 b2.1 -.1 a2.1 b2.1 -.1 b2.1 -.1 a2.1 -.1 f#2.1 -.1 d#2.1 -.1',
          geigen: 'g5.4 b5.4 d6.6 b5.2 | c6.3 a5.3 f#5.6 -.4 | f#5.4 a5.4 d6.6 a5.2 | b5.3 g5.3 e5.6 -.4 | g5.4 b5.4 e6.6 d6.2 | c6.3 d6.3 a5.6 -.4 | d#6.4 b5.2 a5.2 f#5.4 a5.4 | b5.6 -.2 b4.2 d5.2 d#5.2 f#5.2',
        },
        akkorde: { wah: '4-34-34-4-34-343', epiano: '6-------4--5----', blaeser: '----------------|----------6-.7-.|----------------|----------6-.7-.|----------------|----------6-.7-.|7-.-----7-.-----|7-.---7-.-------' },
        schlagzeug: { ...FUNK_BEAT, crash: `5---------------${'|----------------'.repeat(7)}` },
      },
    },
    fuellung: { snareTrocken: '----9--4-4-67-89', hat: '63436343--------', conga: '--------5-4-----', congaTief: '----------5-5---' },
    ablauf: ['a', 'b', '~a', 'b'],
  },
  achsenburg: {
    sender: 'Hip-Hop', bpm: 90, swing: 0.24, pegel: 0.042,
    teile: {
      a: {
        harmonie: 'Dm9 G13 Cmaj9 A7#9 Dm9 G13 Cmaj9 A7#9',
        linien: {
          kontrabass: 'd2.4 -.2 a2.2 c3.2 -.2 a2.2 f2.2 | g2.4 -.2 d2.2 f2.2 -.2 g2.2 b2.2 | c2.4 -.2 g2.2 b2.2 -.2 g2.2 e2.2 | a2.4 -.2 e2.2 g2.2 -.2 c#2.2 e2.2 | d2.4 -.2 a2.2 c3.2 -.2 a2.2 f2.2 | g2.4 -.2 d2.2 f2.2 -.2 g2.2 b2.2 | c2.4 -.2 g2.2 b2.2 -.2 g2.2 e2.2 | a2.4 -.2 g2.2 e2.2 -.2 c#2.2 a1.2',
          vibraphon: '-.2 a5.2 c6.2 e6.4 d6.2 c6.2 a5.2 | b5.6 a5.2 f5.2 e5.2 -.4 | -.2 g5.2 b5.2 d6.4 c6.2 b5.2 g5.2 | a5.4 g5.2 e5.2 c#5.4 -.4 | -.2 f5.2 a5.2 c6.2 e6.4 f6.2 e6.2 | d6.3 b5.3 a5.2 f5.4 -.4 | e5.2 g5.2 b5.2 d6.2 e6.4 d6.2 b5.2 | c#6.4 bb5.2 g5.2 e5.4 -.4',
        },
        akkorde: { epiano: '7------5--------|---5------5--.--' },
        schlagzeug: JAZZ_BEAT,
      },
      b: {
        harmonie: 'Fmaj9 Em7 Dm9 Cmaj9 Fmaj9 Em7 Bb13 A7#9',
        linien: {
          kontrabass: 'f2.4 -.2 c3.2 a2.2 -.2 f2.2 a2.2 | e2.4 -.2 b2.2 g2.2 -.2 e2.2 d2.2 | d2.4 -.2 a2.2 f2.2 -.2 d2.2 a2.2 | c3.4 -.2 g2.2 e2.2 -.2 c2.2 e2.2 | f2.4 -.2 c3.2 a2.2 -.2 f2.2 a2.2 | e2.4 -.2 b2.2 g2.2 -.2 e2.2 g2.2 | bb2.4 -.2 f2.2 ab2.2 -.2 bb2.2 f2.2 | a2.4 -.2 e2.2 g2.2 a2.2 c#3.2 e2.2',
          klavier: 'a5.4 c6.4 e6.6 c6.2 | d6.3 b5.3 g5.6 -.4 | f5.4 a5.4 c6.6 e6.2 | d6.3 b5.3 g5.6 -.4 | a5.2 c6.2 e6.2 g6.4 e6.2 c6.4 | d6.6 b5.2 g5.4 -.4 | d6.4 c6.2 bb5.2 g5.4 f5.4 | e5.4 g5.4 c#6.4 -.4',
        },
        akkorde: { epiano: '6------5--4-----', streicher: '5---------------' },
        schlagzeug: { ...JAZZ_BEAT, crash: `4---------------${'|----------------'.repeat(7)}` },
      },
    },
    fuellung: { snare: '----8--3--5-8-46', hat: '6-4-6-4-6-4-----' },
    ablauf: ['a', 'b', '~a', 'b'],
  },
  wurzelburg: {
    sender: 'Nachtprogramm', bpm: 86, swing: 0.12, pegel: 0.042,
    teile: {
      vor: {
        harmonie: 'Am9 Fmaj7 Dm9 E7#9',
        linien: {
          synthbass: 'a1.5 -.1 a2.2 g2.2 e2.2 -.2 c2.1 d2.1 | f2.5 -.1 c3.2 a2.2 f2.2 -.2 e2.2 | d2.5 -.1 d3.2 c3.2 a2.2 -.2 f2.2 | e2.5 -.1 e3.2 d3.2 b2.2 -.2 g#2.2',
          klavier: 'e5.2 a5.2 c6.2 b5.2 a5.2 e5.2 c5.2 e5.2 | e5.2 a5.2 c6.2 a5.2 g5.2 e5.2 c5.2 e5.2 | f5.2 a5.2 c6.2 e6.2 d6.2 a5.2 f5.2 a5.2 | e5.2 g#5.2 b5.2 d6.2 b5.2 g#5.2 e5.2 d5.2',
        },
        akkorde: { streicher: '5---------------' },
        schlagzeug: { kickTief: '9------5--8-----', hat: '4-344-344-344-34', rim: '----6-------6---' },
      },
      a: {
        harmonie: 'Am9 Fmaj7 Dm9 E7#9 Am9 Fmaj7 Dm9 E7#9',
        linien: {
          synthbass: 'a1.5 -.1 a2.2 g2.2 e2.2 -.2 c2.1 d2.1 | f2.5 -.1 c3.2 a2.2 f2.2 -.2 e2.2 | d2.5 -.1 d3.2 c3.2 a2.2 -.2 f2.2 | e2.5 -.1 e3.2 d3.2 b2.2 -.2 g#2.2 | a1.5 -.1 a2.2 g2.2 e2.2 -.2 c2.1 d2.1 | f2.5 -.1 c3.2 a2.2 f2.2 -.2 e2.2 | d2.5 -.1 d3.2 c3.2 a2.2 -.2 f2.2 | e2.5 -.1 e3.2 d3.2 b2.2 g#2.2 e2.2',
          pfeife: '-.4 a5.4 c6.2 b5.2 a5.4 | g5.2 a5.6 e5.4 -.4 | -.4 f5.4 a5.2 g5.2 f5.4 | e5.6 g#5.2 b5.4 -.4 | -.4 a5.4 c6.2 d6.2 e6.4 | d6.2 c6.6 a5.4 -.4 | f6.3 e6.3 d6.2 c6.4 a5.4 | b5.6 a5.2 g#5.4 -.4',
          klavier: 'e5.2 a5.2 c6.2 b5.2 a5.2 e5.2 c5.2 e5.2 | e5.2 a5.2 c6.2 a5.2 g5.2 e5.2 c5.2 e5.2 | f5.2 a5.2 c6.2 e6.2 d6.2 a5.2 f5.2 a5.2 | e5.2 g#5.2 b5.2 d6.2 b5.2 g#5.2 e5.2 d5.2 | e5.2 a5.2 c6.2 b5.2 a5.2 e5.2 c5.2 e5.2 | e5.2 a5.2 c6.2 a5.2 g5.2 e5.2 c5.2 e5.2 | f5.2 a5.2 c6.2 e6.2 d6.2 a5.2 f5.2 a5.2 | e5.2 g#5.2 b5.2 d6.2 b5.2 g#5.2 e5.2 d5.2',
        },
        akkorde: { streicher: '4---------------', epiano: '5---------.-----' },
        schlagzeug: NACHT_BEAT,
      },
      b: {
        harmonie: 'Fmaj9 G13 Am9 Am9 Dm9 Em7 Fmaj9 E7',
        linien: {
          synthbass: 'f2.5 -.1 f3.2 e3.2 c3.2 -.2 a2.2 | g2.5 -.1 g3.2 f3.2 d3.2 -.2 b2.2 | a2.5 -.1 a2.2 g2.2 e2.2 -.2 c2.2 | a1.5 -.1 a2.2 g2.2 e2.2 -.2 c2.2 | d2.5 -.1 d3.2 c3.2 a2.2 -.2 f2.2 | e2.5 -.1 e3.2 d3.2 b2.2 -.2 g2.2 | f2.5 -.1 f3.2 e3.2 c3.2 -.2 a2.2 | e2.5 -.1 e3.2 d3.2 b2.2 g#2.2 e2.2',
          geigen: 'a5.6 g5.2 a5.4 c6.4 | b5.6 a5.2 g5.4 d5.4 | e5.6 g5.2 a5.4 c6.4 | b5.8 a5.4 -.4 | f5.4 a5.4 d6.6 c6.2 | b5.6 g5.2 e5.4 -.4 | a5.4 c6.4 e6.4 c6.4 | d6.6 b5.2 g#5.4 e5.4',
        },
        akkorde: { epiano: '6-----5---4-----', streicher: '5---------------', wah: '----3--3----3---' },
        schlagzeug: { ...NACHT_BEAT, crash: `4---------------${'|----------------'.repeat(7)}` },
      },
    },
    fuellung: { clap: '----8-------8-55', congaTief: '--------4-4-5---', conga: '----------4-4-4-' },
    ablauf: ['vor', 'a', '~b', 'a'],
  },
};
