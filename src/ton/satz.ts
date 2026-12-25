// TO-3: Notenschrift lesen und Akkorde aussetzen (rein, ohne Klang).

const HALBTON: Readonly<Record<string, number>> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const vorzeichen = (z: string | undefined): number => (z === '#' ? 1 : z === 'b' ? -1 : 0);

export const TAKT = 16;

/** Tonname wie `f#5` oder `bb4` als Tastennummer (a4 = 69). */
export function taste(name: string): number {
  const m = /^([a-g])([#b]?)(\d)$/.exec(name);
  if (!m) throw new Error(`Unbekannter Ton: ${name}`);
  return HALBTON[m[1]!]! + vorzeichen(m[2]) + 12 * (Number(m[3]) + 1);
}

export const frequenz = (nr: number): number => 440 * 2 ** ((nr - 69) / 12);

/** Halbtöne über dem Grundton. */
const AKKORDARTEN: Readonly<Record<string, readonly number[]>> = {
  '': [0, 4, 7], '7': [0, 4, 7, 10], '13': [0, 4, 10, 14, 21], '7#9': [0, 4, 7, 10, 15], '7sus': [0, 5, 7, 10],
  'm7': [0, 3, 7, 10], 'm9': [0, 3, 7, 10, 14], 'maj7': [0, 4, 7, 11], 'maj9': [0, 4, 7, 11, 14],
};

export interface Akkord {
  readonly grundton: number;
  readonly toene: readonly number[];
}

export function akkord(name: string): Akkord {
  const m = /^([A-G])([#b]?)(.*)$/.exec(name);
  const art = m ? AKKORDARTEN[m[3]!] : undefined;
  if (!m || !art) throw new Error(`Unbekannter Akkord: ${name}`);
  return { grundton: (HALBTON[m[1]!.toLowerCase()]! + vorzeichen(m[2]) + 12) % 12, toene: art };
}

/**
 * Akkord in enger Lage rund um `mitte`, möglichst nah an der vorigen Lage. Ab vier Tönen entfällt der Grundton (den spielt der Bass);
 * bei fünf bleiben Terz, Septime und Farbtöne.
 */
export function lage(a: Akkord, mitte: number, vorige: readonly number[] | null): number[] {
  const gewaehlt = a.toene.length > 3 ? a.toene.slice(1) : a.toene;
  const klassen = [...new Set(gewaehlt.map((t) => (a.grundton + t) % 12))];
  let beste: number[] = [];
  let kosten = Infinity;
  for (let unten = mitte - 10; unten <= mitte + 2; unten++) {
    if (!klassen.includes(unten % 12)) continue;
    const l = klassen.map((k) => unten + ((k - unten) % 12 + 12) % 12).sort((x, y) => x - y);
    const schwerpunkt = l.reduce((s, x) => s + x, 0) / l.length;
    let k = Math.abs(schwerpunkt - mitte) * 0.6;
    // Kleine Sekunden im tiefen Bereich klingen matschig.
    for (let i = 1; i < l.length; i++) if (l[i]! - l[i - 1]! === 1) k += 1.5;
    if (vorige) for (const x of l) k += Math.min(...vorige.map((v) => Math.abs(v - x)));
    if (k < kosten) {
      kosten = k;
      beste = l;
    }
  }
  return beste;
}

export interface Note {
  readonly ab: number;
  readonly laenge: number;
  readonly taste: number;
}

/** Takte einer Linie; Zeiten in Sechzehnteln ab Taktbeginn, Pausen entfallen. */
export const linieLesen = (linie: string): Note[][] =>
  linie.split('|').map((takt) => {
    let ab = 0;
    const noten: Note[] = [];
    for (const wort of takt.trim().split(/\s+/)) {
      const [name, l] = wort.split('.');
      const laenge = Number(l);
      if (!(laenge > 0)) throw new Error(`Länge fehlt: ${wort}`);
      if (name !== '-') noten.push({ ab, laenge, taste: taste(name!) });
      ab += laenge;
    }
    if (ab !== TAKT) throw new Error(`Takt mit ${ab} statt ${TAKT} Sechzehnteln: ${takt.trim()}`);
    return noten;
  });

/** Raster für einen Takt; das Muster wiederholt sich. */
export function rasterTakt(raster: string, takt: number): string {
  const takte = raster.split('|');
  const r = takte[takt % takte.length]!;
  if (r.length !== TAKT) throw new Error(`Raster mit ${r.length} Stellen: ${r}`);
  return r;
}
