// TO-4: Bedienung und Erfolg. Alle Melodieklänge stehen in C-Dur und tragen denselben Raum; so gehören sie hörbar zusammen.

import { epiano, phrase, RATE, saite, schlag as trommel, type PhrasenTon, type Stimme } from '../klangerzeuger';
import { frequenz, taste } from '../satz';
import { auslaufen, blase, bogen, dazu, fall, hoehe, imRaum, koerper, leer, linie, pfiff, proben, rauschen, schlag, stimme, TAU, zwischen, type Stereo, type Welle, type Zufall } from './werkzeug';

const hz = (note: string): number => frequenz(taste(note));

/** Marimba: warmer Holzton. */
const marimba = (note: string, laut = 1): Welle => {
  const f = hz(note);
  const tau = 0.34 * (440 / f) ** 0.6;
  return koerper(Math.min(1.2, tau * 6), [[f, 0.8 * laut, tau], [f * 3.93, 0.2 * laut, tau * 0.22], [f * 9.3, 0.09 * laut, 0.012]]);
};
/** Glockenspiel: heller Metallton, zwei leicht verstimmte Stäbe. */
const glockenspiel = (note: string, laut = 1, dauer = 1.6): Welle => {
  const f = hz(note);
  return koerper(dauer, [[f, 0.5 * laut, 0.5], [f * 1.002, 0.28 * laut, 0.42], [f * 2.76, 0.2 * laut, 0.13], [f * 5.4, 0.1 * laut, 0.04]]);
};
const harfe = (note: string, laut = 1, dauer = 1.6): Welle => {
  const x = saite(hz(note), proben(dauer), 0.8 * laut, taste(note), 0.55, 0.996);
  return auslaufen(x, 0.3);
};
const tasten = (note: string, dauer: number, laut = 0.6): Welle => epiano(hz(note), proben(dauer), laut, taste(note));

const BLECH: Stimme = { cent: [-9, 0, 8], saege: 0.6, rechteck: 0, sinus: 0.1, filter: 650, mitlauf: 1.6, hub: 3600, hubZeit: 0.2, guete: 0.7, gleiten: 0.006, vibrato: 7, anstieg: 0.014, ausklang: 0.05, abfall: 0, saettigung: 1 };
const STREICHER: Stimme = { ...BLECH, cent: [-12, -4, 5, 13], filter: 900, mitlauf: 2, hub: 0, anstieg: 0.09, ausklang: 0.2, vibrato: 11, sinus: 0, saettigung: 0 };
/** Gebundene Linie: `Note:Beginn:Dauer`. */
const spielen = (s: Stimme, noten: string, laut: number, saat: number): Welle =>
  phrase(s, noten.split(' ').map((n): PhrasenTon => {
    const [note, ab, dauer] = n.split(':') as [string, string, string];
    return { ab: Math.round(Number(ab) * RATE), dauer: Math.round(Number(dauer) * RATE), hz: hz(note), laut };
  }), saat);

/** Pauke auf fester Tonhöhe. */
const pauke = (note: string, laut = 1): Welle => {
  const f = hz(note);
  return dazu(fall(0.9, f * 1.12, f, 0.03, 0.26), koerper(0.5, [[f * 1.5, 0.35, 0.14], [f * 1.99, 0.28, 0.1], [f * 2.9, 0.14, 0.05]]), 0, laut);
};

/** Glitzern: hohe Töne, die nacheinander aufleuchten und sich im Raum verteilen. */
function glitzern(r: Zufall, links: Welle, rechts: Welle, ab: number, dauer: number, anzahl: number, laut: number): void {
  const noten = ['c7', 'e7', 'g7', 'a7', 'c8', 'e8'];
  for (let i = 0; i < anzahl; i++) {
    const f = r();
    const x = koerper(0.5, [[hz(noten[Math.floor(r() * noten.length)]!), 0.5, 0.1], [hz('g8') * (0.8 + 0.5 * r()), 0.08, 0.03]]);
    const l = laut * (1 - 0.7 * f) * (0.4 + 0.6 * r());
    const seite = r();
    dazu(links, x, ab + dauer * f, l * Math.sqrt(1 - seite));
    dazu(rechts, x, ab + dauer * f, l * Math.sqrt(seite));
  }
}

const mitte = (x: Welle, ziel: { links: Welle; rechts: Welle }, ab: number, laut: number, seite = 0): void => {
  dazu(ziel.links, x, ab, laut * Math.sqrt((1 - seite) / 2) * Math.SQRT2);
  dazu(ziel.rechts, x, ab, laut * Math.sqrt((1 + seite) / 2) * Math.SQRT2);
};
const buehne = (dauer: number): { links: Welle; rechts: Welle } => ({ links: leer(dauer), rechts: leer(dauer) });

/** Knopfdruck: kurzer, weicher Holzklick. */
export function tipp(r: Zufall): Welle {
  const x = leer(0.09);
  const h = zwischen(r, 0.98, 1.02);
  dazu(x, koerper(0.08, [[1046.5 * h, 0.55, 0.012], [523.25 * h, 0.5, 0.017], [2790 * h, 0.16, 0.005]]), 0.001);
  dazu(x, rauschen(r, 0.01, { hz: 3800, huelle: schlag(0.0015) }), 0, 0.25);
  return auslaufen(x);
}

export function ansprechen(): Stereo {
  const b = buehne(0.9);
  mitte(marimba('g4', 0.8), b, 0, 0.8, -0.2);
  mitte(marimba('c5'), b, 0.075, 0.9, 0.2);
  mitte(tasten('e5', 0.35, 0.35), b, 0.075, 0.35);
  return imRaum(b, 0.035, 0.5);
}

/** Richtige Lösung: zwei helle Töne aufwärts; beim Abspielen steigt die Tonhöhe mit jeder weiteren Lösung. */
export function richtig(r: Zufall): Stereo {
  const b = buehne(1.3);
  mitte(marimba('g5', 0.9), b, 0, 0.7, -0.25);
  mitte(glockenspiel('c6', 0.9, 1.2), b, 0.085, 0.75, 0.2);
  mitte(marimba('c6', 0.8), b, 0.085, 0.6, 0.2);
  mitte(tasten('e5', 0.5, 0.45), b, 0.085, 0.45);
  mitte(tasten('g5', 0.5, 0.4), b, 0.085, 0.4);
  glitzern(r, b.links, b.rechts, 0.12, 0.35, 7, 0.12);
  return imRaum(b, 0.045, 0.7);
}

/** Etappe eines Laufs (Ring, Station, Fund); die Tonhöhe steigt beim Abspielen von Etappe zu Etappe. */
export function punkt(r: Zufall): Stereo {
  const b = buehne(1);
  mitte(rauschen(r, 0.2, { hz: linie([0, 900], [0.2, 5200]), guete: 1.4, huelle: bogen(0.2, 1.5) }), b, 0, 0.25);
  mitte(glockenspiel('g5', 0.9, 0.9), b, 0.03, 0.6, -0.2);
  mitte(glockenspiel('c6', 1, 0.9), b, 0.1, 0.75, 0.2);
  mitte(marimba('c5'), b, 0.03, 0.5);
  return imRaum(b, 0.035, 0.5);
}

export function etappe(): Stereo {
  const b = buehne(0.9);
  mitte(marimba('c5', 0.8), b, 0, 0.7, -0.15);
  mitte(marimba('d5', 0.8), b, 0.09, 0.7);
  mitte(marimba('g5', 0.9), b, 0.18, 0.75, 0.15);
  return imRaum(b, 0.035, 0.5);
}

/** Auftrag angenommen: Schwung nach vorn und offener Akkord. */
export function los(r: Zufall): Stereo {
  const b = buehne(1.5);
  mitte(rauschen(r, 0.3, { hz: linie([0, 350], [0.26, 4200], [0.3, 3000]), guete: 1.1, huelle: linie([0, 0], [0.24, 1], [0.3, 0]) }), b, 0, 0.3);
  mitte(spielen(BLECH, 'c4:0:0.12 c5:0.24:0.4', 0.8, 3), b, 0, 0.4, -0.2);
  mitte(spielen(BLECH, 'g4:0.24:0.4', 0.7, 5), b, 0, 0.32, 0.25);
  for (const [i, n] of ['c4', 'g4', 'd5', 'g5'].entries()) mitte(harfe(n, 0.8, 1.1), b, 0.24 + i * 0.018, 0.5, -0.4 + i * 0.25);
  mitte(pauke('c3'), b, 0.24, 0.55);
  return imRaum(b, 0.045, 0.7);
}

/** Neuer Ort: Harfenlauf nach oben in einen schwebenden Akkord. */
export function entdeckt(r: Zufall): Stereo {
  const b = buehne(2.2);
  const lauf = ['c4', 'e4', 'g4', 'a4', 'c5', 'd5', 'e5', 'g5', 'a5', 'c6'];
  lauf.forEach((n, i) => mitte(harfe(n, 0.55 + i * 0.05, 1.5), b, i * 0.045, 0.55, -0.6 + i * 0.13));
  for (const [n, seite] of [['c4', -0.3], ['g4', 0.3], ['d5', -0.1], ['e5', 0.15]] as const) mitte(spielen(STREICHER, `${n}:0:0.95`, 0.6, taste(n)), b, 0.4, 0.17, seite);
  mitte(glockenspiel('g6', 0.7), b, 0.47, 0.42, 0.3);
  mitte(glockenspiel('e6', 0.7), b, 0.6, 0.36, -0.3);
  glitzern(r, b.links, b.rechts, 0.45, 0.9, 16, 0.14);
  return imRaum(b, 0.07, 1.1);
}

export function stern(r: Zufall): Stereo {
  const b = buehne(2.2);
  ['g5', 'c6', 'e6', 'g6'].forEach((n, i) => mitte(glockenspiel(n, 0.75 + i * 0.08), b, i * 0.105, 0.62, -0.45 + i * 0.3));
  ['c4', 'e4', 'g4', 'c5'].forEach((n, i) => mitte(tasten(n, 1, 0.55), b, 0.315 + i * 0.008, 0.36, -0.3 + i * 0.2));
  mitte(marimba('c4'), b, 0.315, 0.6);
  glitzern(r, b.links, b.rechts, 0.34, 1.1, 22, 0.2);
  return imRaum(b, 0.065, 1);
}

/** „Mission geschafft“: Fanfare mit Bläsern, Streichern, Pauken und Becken (B-Dur, F-Dur, C-Dur als Schluss). */
export function geschafft(r: Zufall): Stereo {
  const b = buehne(3.4);
  const saetze = [
    ['g4:0:0.1 g4:0.13:0.1 g4:0.26:0.1 bb4:0.39:0.34 a4:0.78:0.3 c5:1.12:1.25', 0.42, 0.05],
    ['e4:0:0.1 e4:0.13:0.1 e4:0.26:0.1 f4:0.39:0.34 f4:0.78:0.3 g4:1.12:1.25', 0.32, -0.4],
    ['c4:0:0.1 c4:0.13:0.1 c4:0.26:0.1 d4:0.39:0.34 c4:0.78:0.3 e4:1.12:1.25', 0.32, 0.4],
  ] as const;
  saetze.forEach(([noten, laut, seite], i) => mitte(spielen(BLECH, noten, 0.9, 11 + i), b, 0, laut, seite));
  for (const [noten, seite] of [['bb3:0.39:0.36 a3:0.78:0.32 c4:1.12:1.35', -0.5], ['d5:0.39:0.36 c5:0.78:0.32 e5:1.12:1.35', 0.5], ['f5:0.39:0.36 f5:0.78:0.32 g5:1.12:1.35', 0.2]] as const) mitte(spielen(STREICHER, noten, 0.7, 31), b, 0, 0.17, seite);
  for (const [n, t, l] of [['c3', 0, 0.45], ['bb2', 0.39, 0.7], ['f2', 0.78, 0.7], ['g2', 0.95, 0.35], ['g2', 1.035, 0.45], ['c3', 1.12, 1]] as const) mitte(pauke(n), b, t, 0.5 * l);
  mitte(trommel('crash'), b, 1.12, 0.26, -0.25);
  ['c6', 'e6', 'g6', 'c7'].forEach((n, i) => mitte(glockenspiel(n, 0.7), b, 1.2 + i * 0.075, 0.24, -0.4 + i * 0.27));
  glitzern(r, b.links, b.rechts, 1.3, 1.1, 18, 0.1);
  return imRaum(b, 0.075, 1.2);
}

/** Rang, Meisterabzeichen und Gesamtauszeichnung: die große Fanfare. */
export function auszeichnung(r: Zufall): Stereo {
  const b = buehne(4.6);
  const saetze = [
    ['c5:0:0.17 g4:0.2:0.08 c5:0.3:0.08 e5:0.4:0.36 d5:0.8:0.17 e5:1:0.17 f5:1.2:0.36 g5:1.6:0.36 a5:2:0.3 b5:2.32:0.1 c6:2.45:1.35', 0.42, 0.05],
    ['g4:0:0.17 e4:0.2:0.08 g4:0.3:0.08 c5:0.4:0.36 b4:0.8:0.17 c5:1:0.17 c5:1.2:0.36 d5:1.6:0.36 f5:2:0.42 g5:2.45:1.35', 0.32, -0.4],
    ['e4:0:0.17 c4:0.2:0.08 e4:0.3:0.08 g4:0.4:0.36 g4:0.8:0.17 g4:1:0.17 a4:1.2:0.36 b4:1.6:0.36 c5:2:0.42 e5:2.45:1.35', 0.32, 0.4],
  ] as const;
  saetze.forEach(([noten, laut, seite], i) => mitte(spielen(BLECH, noten, 0.9, 41 + i), b, 0, laut, seite));
  for (const [noten, seite] of [['c4:0:0.7 g3:0.8:0.36 f3:1.2:0.36 g3:1.6:0.36 f3:2:0.42 c4:2.45:1.5', -0.45], ['e4:0:0.7 d4:0.8:0.36 a4:1.2:0.36 d5:1.6:0.36 a4:2:0.42 g4:2.45:1.5', 0.45], ['c5:0:0.7 b4:0.8:0.36 c5:1.2:0.36 g5:1.6:0.36 c6:2:0.42 e6:2.45:1.5', 0.15]] as const) mitte(spielen(STREICHER, noten, 0.75, 61), b, 0, 0.18, seite);
  for (const [n, t, l] of [['c3', 0, 0.8], ['g2', 0.8, 0.6], ['f2', 1.2, 0.7], ['g2', 1.6, 0.8], ['f2', 2, 0.6], ['g2', 2.24, 0.45], ['g2', 2.32, 0.55], ['g2', 2.39, 0.65], ['c3', 2.45, 1]] as const) mitte(pauke(n), b, t, 0.5 * l);
  // Beckenwirbel in den Schlussakkord
  mitte(rauschen(r, 0.75, { art: 'hoch', hz: 4500, huelle: (t) => (t / 0.75) ** 2.4 }), b, 1.7, 0.12);
  mitte(trommel('crash'), b, 0, 0.18, 0.3);
  mitte(trommel('crash'), b, 2.45, 0.3, -0.2);
  ['c5', 'e5', 'g5', 'c6', 'e6', 'g6', 'c7'].forEach((n, i) => mitte(harfe(n, 0.7, 1.5), b, 2.5 + i * 0.05, 0.42, -0.6 + i * 0.2));
  glitzern(r, b.links, b.rechts, 2.55, 1.6, 34, 0.13);
  return imRaum(b, 0.08, 1.4);
}

/** Einsammeln im Lauf: kurz und trocken, damit es auch schnell hintereinander klar bleibt. */
export function einsammeln(r: Zufall): Stereo {
  const b = buehne(0.55);
  mitte(blase(r, 700, 760), b, 0, 0.7);
  mitte(marimba('e5', 0.9), b, 0, 0.55, -0.1);
  mitte(glockenspiel('b5', 0.9, 0.5), b, 0.055, 0.55, 0.1);
  return imRaum(b, 0.02, 0.25);
}

export function countdown(): Stereo {
  const b = buehne(0.45);
  mitte(marimba('c5'), b, 0, 0.8);
  mitte(tasten('c5', 0.16, 0.6), b, 0, 0.5);
  mitte(trommel('rim'), b, 0, 0.3);
  return imRaum(b, 0.025, 0.3);
}

export function startschuss(r: Zufall): Stereo {
  const b = buehne(1.3);
  for (const [n, seite] of [['c5', -0.3], ['g5', 0.3], ['c6', 0]] as const) mitte(spielen(BLECH, `${n}:0:0.55`, 0.9, taste(n)), b, 0, 0.33, seite);
  mitte(marimba('c6'), b, 0, 0.7);
  mitte(pauke('c3'), b, 0, 0.8);
  mitte(rauschen(r, 0.5, { hz: linie([0, 3500], [0.5, 700]), guete: 0.8, huelle: schlag(0.13, 0.004) }), b, 0, 0.4);
  return imRaum(b, 0.05, 0.7);
}

/** Zeit wird knapp: Uhrwerk „tick-tack“, ohne Alarmton. */
export function zeitKnapp(r: Zufall): Welle {
  const x = leer(0.62);
  for (const [t, h] of [[0, 1], [0.25, 0.8]] as const) {
    dazu(x, koerper(0.12, [[1320 * h, 0.6, 0.02], [2480 * h, 0.35, 0.011], [660 * h, 0.4, 0.026]]), t);
    dazu(x, rauschen(r, 0.012, { hz: 4200, huelle: schlag(0.002) }), t, 0.5);
  }
  return auslaufen(x);
}

/** Medaille: kleine Fanfare, kürzer als „Mission geschafft“. */
export function medaille(r: Zufall): Stereo {
  const b = buehne(2.4);
  for (const [noten, laut, seite] of [['c5:0:0.13 e5:0.16:0.13 g5:0.32:0.13 c6:0.5:0.85', 0.42, 0], ['g4:0:0.13 c5:0.16:0.13 e5:0.32:0.13 g5:0.5:0.85', 0.32, -0.4], ['e4:0:0.13 g4:0.16:0.13 c5:0.32:0.13 e5:0.5:0.85', 0.32, 0.4]] as const) mitte(spielen(BLECH, noten, 0.9, 71), b, 0, laut, seite);
  for (const [t, l] of [[0, 0.6], [0.32, 0.5], [0.41, 0.6], [0.5, 1]] as const) mitte(pauke(t === 0.5 || t === 0 ? 'c3' : 'g2'), b, t, 0.45 * l);
  mitte(trommel('crash'), b, 0.5, 0.2, 0.25);
  // Die Medaille selbst: ein heller Metallklang.
  mitte(koerper(1.4, [[2637, 0.4, 0.35], [2652, 0.25, 0.3], [5920, 0.16, 0.12]]), b, 0.62, 0.35, 0.2);
  glitzern(r, b.links, b.rechts, 0.65, 0.9, 16, 0.14);
  return imRaum(b, 0.065, 1);
}

/** Ballon erwischt: fröhlicher Plopp. */
export function ballon(r: Zufall): Stereo {
  const b = buehne(0.6);
  mitte(rauschen(r, 0.06, { hz: 1500, guete: 0.5, huelle: schlag(0.008, 0.0004) }), b, 0, 1.2);
  mitte(fall(0.12, 720 * zwischen(r, 0.95, 1.05), 190, 0.02, 0.026), b, 0, 0.9);
  mitte(pfiff(0.13, linie([0, 620], [0.13, 1500]), bogen(0.13)), b, 0.05, 0.28);
  mitte(marimba('g5', 0.7), b, 0.1, 0.4);
  return imRaum(b, 0.03, 0.35);
}

/** Gespenst: freundliches „Huhuu“ mit weitem Hall. */
export function gespenst(r: Zufall): Stereo {
  const x = leer(1.7);
  for (const [ab, d, von, nach] of [[0, 0.4, 330, 420], [0.5, 1.05, 430, 300]] as const) {
    const ton = (t: number): number => (von + (nach - von) * (t / d)) * (1 + 0.022 * Math.sin(TAU * 5.6 * t));
    dazu(x, pfiff(d, ton, bogen(d, 0.7), 0.16), ab, 0.8);
    dazu(x, stimme(r, { dauer: d, hz: ton, huelle: bogen(d, 0.8), guete: 5, atem: 0.5, formanten: [[() => 420, 1], [() => 850, 0.4]] }), ab, 0.3);
  }
  for (let i = 0; i < 4; i++) dazu(x, pfiff(0.5, () => hoehe(r, 900, 910), bogen(0.5, 2), 0), 0.2 + i * 0.35, 0.03);
  return imRaum(auslaufen(x, 0.1), 0.16, 1.4);
}
