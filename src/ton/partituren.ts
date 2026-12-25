// TO-2: Eigene Musikstücke als Noten (Z64), für dieses Spiel geschrieben: ohne Aufnahmen, ohne Vorlage aus anderen Werken (Z53).
//
// Melodie: Takte mit „|“ getrennt, je Ton `Name.Länge` in Achteln (`c#5.2` = Viertel, `-.2` = Pause). Je Takt ein Akkord.

import type { WeltId } from '../world/welten';

export type Stueck = 'titel' | WeltId;
export type Klangfarbe = 'leitstimme' | 'zupf' | 'marimba' | 'akkordeon' | 'flaeche' | 'bass';

export interface Teil {
  readonly akkorde: string;
  readonly melodie: string;
}

export interface Partitur {
  /** Viertel je Minute. */
  readonly bpm: number;
  /** Achtel je Takt: 8 = 4/4, 6 = 3/4. */
  readonly takt: 6 | 8;
  readonly farben: { readonly melodie: Klangfarbe; readonly begleitung: Klangfarbe };
  /** Je Achtel eine Stelle: Stufe im Akkord (0 Grundton, 1 Terz, 2 Quinte, 3 Oktave), „-“ Pause. */
  readonly bass: string;
  readonly begleitung: string;
  /** Je Achtel eine Stelle: g große Trommel, k kleine Trommel, h Hi-Hat, „-“ Pause. */
  readonly schlagzeug: string;
  readonly teile: Readonly<Record<string, Teil>>;
  /** Ablauf; das Vorzeichen „~“ lässt das Schlagzeug weg. */
  readonly ablauf: readonly string[];
  /** Mittlere Lautstärke (Effektivwert) des fertigen Stücks. */
  readonly pegel: number;
}

export const PARTITUREN: Readonly<Record<Stueck, Partitur>> = {
  titel: {
    bpm: 112, takt: 8, pegel: 0.07,
    farben: { melodie: 'leitstimme', begleitung: 'zupf' },
    bass: '0-00-2-3', begleitung: '01231321', schlagzeug: 'ghkhghkh',
    teile: {
      a: {
        akkorde: 'C Em F G C A Dm G',
        melodie: 'g5.1 e5.1 c5.2 d5.1 e5.2 g5.1 | b5.3 g5.1 e5.2 -.2 | a5.1 g5.1 f5.2 a5.1 c6.2 a5.1 | g5.3 f5.1 d5.2 -.2 | g5.1 e5.1 c5.2 d5.1 e5.2 g5.1 | a5.3 e5.1 c#6.2 -.1 b5.1 | a5.2 f5.1 d5.2 f5.1 a5.2 | g5.2 b4.1 d5.1 g5.4',
      },
      s: {
        akkorde: 'C Em F G C A G C',
        melodie: 'g5.1 e5.1 c5.2 d5.1 e5.2 g5.1 | b5.3 g5.1 e5.2 -.2 | a5.1 g5.1 f5.2 a5.1 c6.2 a5.1 | g5.3 f5.1 d5.2 -.2 | g5.1 e5.1 c5.2 d5.1 e5.2 g5.1 | a5.3 e5.1 c#6.2 -.1 b5.1 | a5.1 f5.1 d5.2 b4.1 d5.2 f5.1 | e5.2 c5.4 -.2',
      },
      b: {
        akkorde: 'Am Em F C Am D F G',
        melodie: 'c6.3 b5.1 a5.2 e5.2 | g5.3 a5.1 b5.2 -.2 | a5.2 c6.2 f5.3 g5.1 | g5.6 -.2 | c6.3 b5.1 a5.2 c6.2 | d6.3 c6.1 a5.2 f#5.2 | a5.2 g5.1 f5.2 a5.1 c6.2 | b5.4 d6.2 -.2',
      },
    },
    ablauf: ['~a', 's', 'b', 's'],
  },
  zahlenheim: {
    bpm: 92, takt: 8, pegel: 0.045,
    farben: { melodie: 'zupf', begleitung: 'zupf' },
    bass: '0---2---', begleitung: '-1-2-3-2', schlagzeug: 'h-h-h-hh',
    teile: {
      a: {
        akkorde: 'G C G D Em C D G',
        melodie: 'd5.2 b4.1 d5.1 g5.3 a5.1 | g5.2 e5.2 c5.3 e5.1 | d5.2 b4.2 g4.2 b4.2 | a4.4 d5.2 -.2 | e5.2 g5.1 b5.2 a5.1 g5.2 | e5.3 g5.1 c5.2 e5.2 | d5.1 f#5.1 a5.2 c5.2 a4.2 | b4.2 g4.4 -.2',
      },
      s: {
        akkorde: 'G C G D Em C D G',
        melodie: 'd5.2 b4.1 d5.1 g5.3 a5.1 | g5.2 e5.2 c5.3 e5.1 | d5.2 b4.2 g4.2 b4.2 | a4.4 d5.2 -.2 | e5.2 g5.1 b5.2 a5.1 g5.2 | e5.3 g5.1 c5.2 e5.2 | f#5.2 a5.1 f#5.1 d5.2 c5.2 | b4.1 d5.1 g5.4 -.2',
      },
      b: {
        akkorde: 'C D Bm Em C D Am D',
        melodie: 'e5.2 g5.2 c6.3 b5.1 | a5.4 f#5.2 d5.2 | d5.2 f#5.2 b5.3 a5.1 | g5.4 e5.2 -.2 | c5.2 e5.1 g5.2 e5.1 a5.2 | f#5.3 e5.1 d5.2 a4.2 | c5.2 e5.2 a5.2 g5.2 | f#5.4 d5.2 -.2',
      },
    },
    ablauf: ['~a', 's', 'b', 's'],
  },
  termstadt: {
    bpm: 100, takt: 8, pegel: 0.045,
    farben: { melodie: 'marimba', begleitung: 'zupf' },
    bass: '0--0--2-', begleitung: '--1-2-13', schlagzeug: 'g-hkh-hk',
    teile: {
      a: {
        akkorde: 'F Bb F C Dm Bb C F',
        melodie: 'c5.1 f5.2 a5.1 -.1 g5.2 f5.1 | d5.1 f5.2 bb5.1 -.1 a5.1 f5.2 | c5.1 f5.2 a5.1 c6.2 a5.2 | g5.3 e5.1 c5.2 -.2 | d5.1 f5.2 a5.1 -.1 g5.2 f5.1 | bb4.1 d5.2 f5.1 g5.2 f5.2 | e5.1 g5.2 bb5.1 a5.1 g5.1 e5.2 | f5.4 c5.2 -.2',
      },
      s: {
        akkorde: 'F Bb F C Dm Bb C F',
        melodie: 'c5.1 f5.2 a5.1 -.1 g5.2 f5.1 | d5.1 f5.2 bb5.1 -.1 a5.1 f5.2 | c5.1 f5.2 a5.1 c6.2 a5.2 | g5.3 e5.1 c5.2 -.2 | d5.1 f5.2 a5.1 -.1 g5.2 f5.1 | bb4.1 d5.2 f5.1 g5.2 f5.2 | e5.1 g5.2 c6.1 bb5.1 g5.1 e5.2 | f5.2 a5.1 f5.3 -.2',
      },
      b: {
        akkorde: 'Bb C Am Dm Gm C F C',
        melodie: 'd5.3 f5.1 bb5.2 d6.2 | c6.3 bb5.1 g5.2 e5.2 | c5.3 e5.1 a5.2 c6.2 | a5.4 f5.2 -.2 | bb5.2 a5.1 g5.2 d5.1 g5.2 | c5.1 e5.1 g5.2 bb5.2 g5.2 | a5.3 g5.1 f5.2 c5.2 | g5.4 e5.2 -.2',
      },
    },
    ablauf: ['~a', 's', 'b', 's'],
  },
  achsenburg: {
    bpm: 138, takt: 6, pegel: 0.045,
    farben: { melodie: 'akkordeon', begleitung: 'zupf' },
    bass: '0-----', begleitung: '--1-2-', schlagzeug: 'g-h-h-',
    teile: {
      a: {
        akkorde: 'D D G A D Bm A D',
        melodie: 'f#5.2 a5.2 d6.2 | b5.1 c#6.1 a5.2 f#5.2 | g5.2 b5.2 e5.2 | a5.4 -.2 | f#5.2 a5.2 d6.2 | b5.1 c#6.1 d6.2 b5.2 | a5.1 g5.1 e5.2 c#5.2 | d5.4 -.2',
      },
      s: {
        akkorde: 'D D G A D Bm A D',
        melodie: 'f#5.2 a5.2 d6.2 | b5.1 c#6.1 a5.2 f#5.2 | g5.2 b5.2 e5.2 | a5.4 -.2 | f#5.2 a5.2 d6.2 | b5.1 c#6.1 d6.2 b5.2 | a5.1 b5.1 c#6.2 e5.2 | d5.2 f#5.1 d5.1 -.2',
      },
      b: {
        akkorde: 'G D A D G D E A',
        melodie: 'b5.3 a5.1 g5.2 | a5.2 f#5.2 d5.2 | e5.1 f#5.1 g5.2 e5.2 | f#5.4 a5.2 | b5.3 c#6.1 d6.2 | a5.2 d5.2 f#5.2 | g#5.2 b5.2 e5.2 | c#5.1 e5.1 a5.2 -.2',
      },
    },
    ablauf: ['~a', 's', 'b', 's', '~b', 's'],
  },
  wurzelburg: {
    bpm: 84, takt: 8, pegel: 0.045,
    farben: { melodie: 'leitstimme', begleitung: 'marimba' },
    bass: '0-----2-', begleitung: '02132312', schlagzeug: 'g---k--h',
    teile: {
      a: {
        akkorde: 'Am F C G Am F E Am',
        melodie: 'a4.3 c5.1 e5.4 | f5.2 e5.1 c5.3 a4.2 | g4.2 c5.2 e5.3 d5.1 | d5.4 b4.2 -.2 | a4.3 c5.1 e5.2 a5.2 | g5.1 f5.1 e5.1 c5.3 f5.2 | e5.2 d5.1 b4.2 g#4.1 b4.2 | a4.6 -.2',
      },
      s: {
        akkorde: 'Am F C G Am F E Am',
        melodie: 'a4.3 c5.1 e5.4 | f5.2 e5.1 c5.3 a4.2 | g4.2 c5.2 e5.3 d5.1 | d5.4 b4.2 -.2 | a4.3 c5.1 e5.2 a5.2 | g5.1 f5.1 e5.1 c5.3 f5.2 | e5.2 g#5.2 b5.2 g#5.1 e5.1 | a5.4 e5.2 -.2',
      },
      b: {
        akkorde: 'C G F C Dm Am F E',
        melodie: 'g5.3 e5.1 c5.2 g5.2 | a5.1 g5.1 d5.4 b4.2 | c5.2 f5.2 a5.3 g5.1 | e5.6 -.2 | f5.3 e5.1 d5.2 a4.2 | c5.2 e5.2 a5.3 b5.1 | c6.3 a5.1 f5.2 a5.2 | g#5.4 e5.2 b4.2',
      },
    },
    ablauf: ['~a', 's', 'b', 's'],
  },
};
