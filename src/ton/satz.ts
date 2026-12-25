// TO-2: Aus einer Partitur die einzelnen Töne berechnen (rein, ohne Web Audio).

import type { Klangfarbe, Partitur } from './partituren';

export type Schlag = 'g' | 'k' | 'h';
export interface Ton {
  readonly ab: number;
  readonly dauer: number;
  readonly hz: number;
  readonly laut: number;
  readonly farbe: Klangfarbe;
}
export interface Satz {
  readonly toene: readonly Ton[];
  readonly schlaege: readonly { readonly ab: number; readonly art: Schlag }[];
  /** Länge der Schleife in Sekunden. */
  readonly dauer: number;
}

const HALBTON: Readonly<Record<string, number>> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const vorzeichen = (z: string | undefined): number => (z === '#' ? 1 : z === 'b' ? -1 : 0);

/** Tonname wie `f#5` oder `bb4` als Frequenz (a4 = 440 Hz); b ist hier der Ton H. */
export function frequenz(name: string): number {
  const m = /^([a-g])([#b]?)(\d)$/.exec(name);
  if (!m) throw new Error(`Unbekannter Ton: ${name}`);
  return 440 * 2 ** ((HALBTON[m[1]!]! + vorzeichen(m[2]) - 9) / 12 + Number(m[3]) - 4);
}

/** Grundton, Terz, Quinte und Oktave in Halbtönen über c. */
export function akkord(name: string): readonly [number, number, number, number] {
  const m = /^([A-G])([#b]?)(m?)$/.exec(name);
  if (!m) throw new Error(`Unbekannter Akkord: ${name}`);
  const g = HALBTON[m[1]!.toLowerCase()]! + vorzeichen(m[2]);
  return [g, g + (m[3] ? 3 : 4), g + 7, g + 12];
}

export const melodieTakte = (melodie: string): { name: string; laenge: number }[][] =>
  melodie.split('|').map((takt) =>
    takt.trim().split(/\s+/).map((t) => {
      const [name, laenge] = t.split('.');
      return { name: name!, laenge: Number(laenge) };
    }),
  );

const C2 = frequenz('c2');
const hz = (halbtoene: number, oktave: number): number => C2 * 2 ** (halbtoene / 12 + oktave);

export function setzen(p: Partitur): Satz {
  const achtel = 30 / p.bpm;
  const toene: Ton[] = [];
  const schlaege: { ab: number; art: Schlag }[] = [];
  let takt = 0;
  for (const eintrag of p.ablauf) {
    const ohneSchlagzeug = eintrag.startsWith('~');
    const teil = p.teile[eintrag.replace('~', '')];
    if (!teil) throw new Error(`Unbekannter Teil: ${eintrag}`);
    const takte = melodieTakte(teil.melodie);
    teil.akkorde.split(' ').forEach((name, i) => {
      const start = (takt + i) * p.takt * achtel;
      const stufen = akkord(name);
      let pos = 0;
      for (const t of takte[i] ?? []) {
        if (t.name !== '-') toene.push({ ab: start + pos * achtel, dauer: t.laenge * achtel, hz: frequenz(t.name), laut: pos % 4 === 0 ? 0.3 : 0.26, farbe: p.farben.melodie });
        pos += t.laenge;
      }
      for (let s = 0; s < p.takt; s++) {
        const ab = start + s * achtel;
        const b = p.bass[s];
        if (b !== undefined && b !== '-') toene.push({ ab, dauer: 1.8 * achtel, hz: hz(stufen[Number(b)]!, 0), laut: 0.34, farbe: 'bass' });
        const g = p.begleitung[s];
        if (g !== undefined && g !== '-') toene.push({ ab, dauer: 1.6 * achtel, hz: hz(stufen[Number(g)]!, 2), laut: 0.11, farbe: p.farben.begleitung });
        const d = p.schlagzeug[s];
        if (!ohneSchlagzeug && d !== undefined && d !== '-') schlaege.push({ ab, art: d as Schlag });
      }
      // Leise liegende Harmonie unter allem.
      for (const st of stufen.slice(0, 3)) toene.push({ ab: start, dauer: p.takt * achtel, hz: hz(st, 1), laut: 0.035, farbe: 'flaeche' });
    });
    takt += takte.length;
  }
  return { toene, schlaege, dauer: takt * p.takt * achtel };
}
