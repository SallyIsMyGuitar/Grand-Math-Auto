// TO-3: Instrumente der Musik als reine Signalrechnung (ohne Web Audio): läuft im Worker und in Unit-Tests gleich.
// Jede Funktion liefert einen Ton oder eine gebundene Phrase als Wellenform; es gibt keine Aufnahmen.

export const RATE = 32000;
const TAU = 2 * Math.PI;

/** Wiederholbarer Zufall (Rauschen, Verstimmung, menschliches Timing): jedes Gerät berechnet dieselbe Musik. */
export function zufall(saat: number): () => number {
  let s = saat >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 0x100000000;
  };
}

/** Zustandsvariablenfilter (12 dB je Stufe); `stellen` nur alle paar Abtastwerte aufrufen. */
export class Filter {
  private a1 = 0;
  private a2 = 0;
  private a3 = 0;
  private k = 1;
  private s1 = 0;
  private s2 = 0;
  band = 0;
  tief = 0;
  hoch = 0;

  constructor(hz: number, guete = 0.7) {
    this.stellen(hz, guete);
  }

  stellen(hz: number, guete = 0.7): void {
    const g = Math.tan((Math.PI * Math.min(hz, RATE * 0.45)) / RATE);
    this.k = 1 / guete;
    this.a1 = 1 / (1 + g * (g + this.k));
    this.a2 = g * this.a1;
    this.a3 = g * this.a2;
  }

  schritt(x: number): number {
    const v3 = x - this.s2;
    const v1 = this.a1 * this.s1 + this.a2 * v3;
    const v2 = this.s2 + this.a2 * this.s1 + this.a3 * v3;
    this.s1 = 2 * v1 - this.s1;
    this.s2 = 2 * v2 - this.s2;
    this.band = v1 * this.k;
    this.tief = v2;
    this.hoch = x - this.k * v1 - v2;
    return v2;
  }
}

/** Sägezahn ohne hörbare Spiegelfrequenzen (PolyBLEP); `p` = Phase 0 bis 1, `d` = Phasenschritt. */
export function saege(p: number, d: number): number {
  let y = 2 * p - 1;
  if (p < d) {
    const t = p / d;
    y -= t + t - t * t - 1;
  } else if (p > 1 - d) {
    const t = (p - 1) / d;
    y -= t * t + t + t + 1;
  }
  return y;
}

export interface PhrasenTon {
  /** Beginn in Abtastwerten ab Phrasenanfang. */
  readonly ab: number;
  readonly dauer: number;
  readonly hz: number;
  readonly laut: number;
}

/** Einstimmiger Synthesizer: Gebundene Töne gleiten ineinander. */
export interface Stimme {
  /** Verstimmung der Oszillatoren in Cent. */
  readonly cent: readonly number[];
  readonly saege: number;
  readonly rechteck: number;
  readonly sinus: number;
  /** Tiefpass: Grundwert in Hz, Mitlaufen mit der Tonhöhe, Hub je Anschlag und dessen Abklingzeit. */
  readonly filter: number;
  readonly mitlauf: number;
  readonly hub: number;
  readonly hubZeit: number;
  readonly guete: number;
  readonly gleiten: number;
  readonly vibrato: number;
  readonly anstieg: number;
  readonly ausklang: number;
  /** Abfall während des Tons (Zeitkonstante in s); 0 = gleichbleibend. */
  readonly abfall: number;
  readonly saettigung: number;
}

export function phrase(s: Stimme, toene: readonly PhrasenTon[], saat: number): Float32Array<ArrayBuffer> {
  const letzter = toene[toene.length - 1]!;
  const ende = letzter.ab + letzter.dauer;
  const aus = new Float32Array(ende + Math.round(s.ausklang * RATE * 4));
  const r = zufall(saat);
  const n = s.cent.length;
  const phasen = Float64Array.from({ length: n }, () => r());
  const faktor = s.cent.map((c) => 2 ** ((c + (r() - 0.5) * 2) / 1200));
  const f1 = new Filter(1000, s.guete);
  const f2 = new Filter(1000, 0.6);
  const gleit = s.gleiten > 0 ? 1 - Math.exp(-1 / (s.gleiten * RATE)) : 1;
  const auf = 1 - Math.exp(-1 / (s.anstieg * RATE));
  const zu = 1 - Math.exp(-1 / (s.ausklang * RATE));
  const hubAb = Math.exp(-1 / (s.hubZeit * RATE));
  const fall = s.abfall > 0 ? Math.exp(-1 / (s.abfall * RATE)) : 1;
  let sinusPhase = 0;
  let lautheit = 0;
  let hub = 0;
  let halten = 0;
  let naechster = 0;
  let ziel = Math.log2(toene[0]!.hz);
  let hoehe = ziel;
  let beginn = 0;
  let staerke = 0;
  let hz = toene[0]!.hz;
  const norm = 1 / Math.sqrt(n);
  for (let i = 0; i < aus.length; i++) {
    const t = toene[naechster];
    if (t && i >= t.ab) {
      ziel = Math.log2(t.hz);
      staerke = t.laut;
      halten = 1;
      hub = 1;
      beginn = i;
      naechster++;
    }
    hoehe += (ziel - hoehe) * gleit;
    halten *= fall;
    const soll = i < ende ? staerke * halten : 0;
    lautheit += (soll - lautheit) * (soll > lautheit ? auf : zu);
    hub *= hubAb;
    // Tonhöhe und Filter ändern sich langsam: alle 16 Abtastwerte (0,5 ms) genügen.
    if ((i & 15) === 0) {
      const alter = (i - beginn) / RATE;
      const vib = s.vibrato > 0 && alter > 0.12 ? (Math.min(1, (alter - 0.12) * 4) * s.vibrato * Math.sin((TAU * 5.4 * i) / RATE)) / 1200 : 0;
      hz = 2 ** (hoehe + vib);
      const g = s.filter + s.mitlauf * hz + s.hub * hub * (0.5 + staerke * 0.5);
      f1.stellen(g, s.guete);
      f2.stellen(g * 1.3, 0.6);
    }
    let x = 0;
    if (s.saege > 0 || s.rechteck > 0) {
      for (let k = 0; k < n; k++) {
        const d = (hz * faktor[k]!) / RATE;
        let p = phasen[k]! + d;
        if (p >= 1) p -= 1;
        phasen[k] = p;
        const a = saege(p, d);
        x += s.saege * a;
        if (s.rechteck > 0) {
          const q = p + 0.42;
          x += s.rechteck * (a - saege(q >= 1 ? q - 1 : q, d));
        }
      }
      x *= norm;
    }
    let y = f2.schritt(f1.schritt(x));
    if (s.sinus > 0) {
      sinusPhase += hz / RATE;
      if (sinusPhase >= 1) sinusPhase -= 1;
      y += s.sinus * Math.sin(TAU * sinusPhase);
    }
    y *= lautheit;
    aus[i] = s.saettigung > 0 ? Math.tanh(y * s.saettigung) / s.saettigung : y;
  }
  return aus;
}

/** Summe abklingender Teiltöne: `[Vielfaches, Anteil, Abklingzeit in s]`. */
export function teiltoene(hz: number, laenge: number, teile: readonly (readonly [number, number, number])[]): Float32Array<ArrayBuffer> {
  const aus = new Float32Array(laenge);
  for (const [vielfaches, anteil, zeit] of teile) {
    const f = hz * vielfaches;
    if (f > RATE * 0.45) continue;
    // Schwingung als Rekursion: schneller als ein Sinus je Abtastwert.
    const ab = Math.exp(-1 / (zeit * RATE));
    const c = 2 * ab * Math.cos((TAU * f) / RATE);
    const q = ab * ab;
    let y1 = 0;
    let y2 = (-anteil * Math.sin((TAU * f) / RATE)) / ab;
    for (let i = 0; i < laenge; i++) {
      const y = c * y1 - q * y2;
      aus[i]! += y;
      y2 = y1;
      y1 = y;
    }
  }
  return aus;
}

/** Weiches An- und Ausblenden gegen Knacken. */
export function huelle(x: Float32Array<ArrayBuffer>, dauer: number, anstieg: number, ausklang: number): Float32Array<ArrayBuffer> {
  const a = Math.max(1, anstieg * RATE);
  const k = Math.exp(-1 / (ausklang * RATE));
  let g = 1;
  for (let i = 0; i < x.length; i++) {
    if (i > dauer) g *= k;
    x[i]! *= i < a ? (i / a) * g : g;
  }
  const rand = Math.min(200, x.length);
  for (let i = 0; i < rand; i++) x[x.length - 1 - i]! *= i / rand;
  return x;
}

export type Spielweise = (hz: number, dauer: number, laut: number, saat: number) => Float32Array<ArrayBuffer>;

/** Elektrisches Klavier: Frequenzmodulation, bei kräftigem Anschlag heller. */
export const epiano: Spielweise = (hz, dauer, laut, saat) => {
  const laenge = dauer + Math.round(0.4 * RATE);
  const aus = new Float32Array(laenge);
  const w = (TAU * hz) / RATE;
  const verstimmt = 1 + (zufall(saat)() - 0.5) * 0.0016;
  const tau = 1.5 * (220 / hz) ** 0.35;
  let e = 1;
  let index = 0;
  let g = 0;
  for (let i = 0; i < laenge; i++) {
    if ((i & 15) === 0) {
      const t = i / RATE;
      e = Math.exp(-t / tau);
      index = (0.25 + 1.3 * laut) * Math.exp(-t / 0.35) + 0.12;
      g = 0.16 * laut * Math.exp(-t / 0.07);
    }
    const glocke = g > 0.0005 ? g * Math.sin(w * 14.02 * i) : 0;
    aus[i] = laut * (e * (0.8 * Math.sin(w * i + index * Math.sin(w * verstimmt * i)) + 0.22 * Math.sin(2 * w * i)) + glocke);
  }
  return huelle(aus, dauer, 0.002, 0.07);
};

export const klavier: Spielweise = (hz, dauer, laut, saat) => {
  const r = zufall(saat);
  const steif = 0.00035 * (hz / 261) ** 1.2;
  const teile: [number, number, number][] = [];
  // Hohe Töne haben weniger Obertöne.
  for (let n = 1; n <= 9; n++) {
    const f = n * Math.sqrt(1 + steif * n * n);
    // Zwei Saiten je Ton schweben leicht gegeneinander; der Hammer dämpft jeden achten Teilton.
    const anteil = (Math.abs(Math.sin((Math.PI * n) / 8.2)) * Math.exp(-n * (0.42 - 0.24 * laut) * (1 + hz / 700))) * 0.9;
    const zeit = (1.9 * (261 / hz) ** 0.55) / (1 + 0.38 * n);
    teile.push([f, anteil, zeit], [f * (1.0007 + 0.0004 * r()), anteil * 0.7, zeit * 1.5]);
  }
  const x = teiltoene(hz, dauer + Math.round(0.5 * RATE), teile);
  const f = new Filter(2400, 0.8);
  for (let i = 0; i < 0.03 * RATE; i++) {
    f.schritt(r() * 2 - 1);
    x[i]! += f.band * 0.1 * Math.exp(-i / (0.006 * RATE));
  }
  for (let i = 0; i < x.length; i++) x[i]! *= laut;
  return huelle(x, dauer, 0.001, 0.09);
};

export const vibraphon: Spielweise = (hz, dauer, laut) => {
  const x = teiltoene(hz, dauer + Math.round(0.9 * RATE), [[1, 0.8, 1.3], [3.98, 0.2 * laut, 0.35], [10.1, 0.1 * laut, 0.05]]);
  for (let i = 0; i < x.length; i++) x[i]! *= laut * (1 - 0.22 * (0.5 - 0.5 * Math.cos((TAU * 4.6 * i) / RATE)));
  return huelle(x, dauer + Math.round(0.25 * RATE), 0.002, 0.25);
};

/** Orgel mit Zugriegeln und drehendem Lautsprecher. */
export const orgel: Spielweise = (hz, dauer, laut, saat) => {
  const aus = new Float32Array(dauer + Math.round(0.1 * RATE));
  const riegel = [[0.5, 0.35], [1, 0.5], [1.5, 0.22], [2, 0.28], [3, 0.14], [4, 0.12], [6, 0.05]] as const;
  const versatz = zufall(saat)() * TAU;
  const w = (TAU * hz) / RATE;
  let p = 0;
  for (let i = 0; i < aus.length; i++) {
    const dreh = Math.sin((TAU * 6.1 * i) / RATE + versatz);
    p += w * (1 + 0.0028 * dreh);
    let y = 0;
    for (const [n, a] of riegel) y += a * Math.sin(p * n);
    aus[i] = Math.tanh(y * 1.2) * laut * 0.7 * (1 + 0.14 * dreh);
  }
  return huelle(aus, dauer, 0.006, 0.02);
};

/** Gezupfte Saite (Karplus-Strong): `hell` 0 bis 1, `daempfung` je Umlauf. */
export function saite(hz: number, laenge: number, laut: number, saat: number, hell: number, daempfung: number): Float32Array<ArrayBuffer> {
  const aus = new Float32Array(laenge);
  const r = zufall(saat);
  const periode = RATE / hz - 0.5;
  const n = Math.floor(periode - 0.2);
  const rest = periode - n;
  const allpass = (1 - rest) / (1 + rest);
  const linie = new Float32Array(n);
  // Anschlag: gefiltertes Rauschen; der Kamm entspricht der Anschlagstelle nahe dem Steg.
  let tief = 0;
  const weich = 0.25 + 0.7 * hell * (0.5 + 0.5 * laut);
  for (let i = 0; i < n; i++) {
    tief += (r() * 2 - 1 - tief) * weich;
    linie[i] = tief;
  }
  const stelle = Math.max(1, Math.floor(n * 0.17));
  const roh = linie.slice();
  let mittel = 0;
  for (let i = 0; i < n; i++) {
    linie[i] = roh[i]! - 0.8 * roh[(i + n - stelle) % n]!;
    mittel += linie[i]! / n;
  }
  let spitze = 1e-6;
  for (let i = 0; i < n; i++) {
    linie[i]! -= mittel;
    spitze = Math.max(spitze, Math.abs(linie[i]!));
  }
  for (let i = 0; i < n; i++) linie[i]! /= spitze;
  let vorher = 0;
  let x1 = 0;
  let y1 = 0;
  let z = 0;
  for (let i = 0; i < laenge; i++) {
    const x = linie[z]!;
    aus[i] = x * laut;
    const m = daempfung * (x * 0.5 + vorher * 0.5);
    vorher = x;
    const y = allpass * m + x1 - allpass * y1;
    x1 = m;
    y1 = y;
    linie[z] = y;
    if (++z === n) z = 0;
  }
  return aus;
}

/** Klangkörper: hebt die Mitten und nimmt den schrillen Rand. */
function koerper(x: Float32Array<ArrayBuffer>, hz: number, anteil: number, hoehen: number): Float32Array<ArrayBuffer> {
  const a = new Filter(hz, 1.4);
  const b = new Filter(hz * 2.1, 1.6);
  const c = new Filter(hoehen, 0.7);
  for (let i = 0; i < x.length; i++) {
    a.schritt(x[i]!);
    b.schritt(x[i]!);
    x[i] = c.schritt(x[i]! + anteil * a.band + anteil * 0.6 * b.band);
  }
  return x;
}

export const westerngitarre: Spielweise = (hz, dauer, laut, saat) => huelle(koerper(saite(hz, dauer + Math.round(0.5 * RATE), laut * 0.6, saat, 0.95, 0.9972), 190, 0.7, 7500), dauer + Math.round(0.15 * RATE), 0.0005, 0.12);

/** Funk-Gitarre mit Wah-Pedal: kurzer Akkordton durch ein wanderndes Bandfilter. */
export const wah: Spielweise = (hz, dauer, laut, saat) => {
  const x = saite(hz, dauer + Math.round(0.06 * RATE), 1, saat, 1, 0.988);
  const f = new Filter(700, 3.2);
  for (let i = 0; i < x.length; i++) {
    if ((i & 15) === 0) f.stellen(650 + 1700 * laut * Math.exp(-(((i / RATE - 0.045) / 0.05) ** 2)), 3.2);
    f.schritt(x[i]!);
    x[i] = Math.tanh((f.band * 1.1 + x[i]! * 0.15) * 1.3) * laut * 0.6;
  }
  return huelle(x, dauer, 0.0005, 0.02);
};

/** Slap-Bass: gezupfte Saite mit Knall und rundem Grundton. */
export const slapbass: Spielweise = (hz, dauer, laut, saat) => {
  const laenge = dauer + Math.round(0.08 * RATE);
  const s = saite(hz, laenge, 1, saat, 0.8, 0.9945);
  const f = new Filter(1000, 0.9);
  const w = (TAU * hz) / RATE;
  for (let i = 0; i < laenge; i++) {
    const t = i / RATE;
    if ((i & 15) === 0) f.stellen(500 + 3600 * laut * Math.exp(-t / 0.09), 0.9);
    const y = 0.75 * f.schritt(s[i]!) + 0.6 * Math.exp(-t / 0.7) * Math.sin(w * i) + 0.18 * Math.exp(-t / 0.4) * Math.sin(2 * w * i);
    s[i] = Math.tanh(y * 1.5) * laut * 0.75;
  }
  return huelle(s, dauer, 0.001, 0.025);
};

/** Kontrabass: weich gezupft. */
export const kontrabass: Spielweise = (hz, dauer, laut, saat) => {
  const laenge = dauer + Math.round(0.15 * RATE);
  const x = teiltoene(hz, laenge, [[1, 0.8, 0.75], [2, 0.42, 0.5], [3.01, 0.2, 0.3], [4.02, 0.1, 0.2], [5.03, 0.06, 0.12]]);
  const r = zufall(saat);
  const f = new Filter(900, 1);
  for (let i = 0; i < laenge; i++) {
    const g = i < 0.04 * RATE ? f.schritt(r() * 2 - 1) * 0.5 * Math.exp(-i / (0.008 * RATE)) : 0;
    x[i] = Math.tanh((x[i]! + g) * 1.4) * laut * 0.75;
  }
  return huelle(x, dauer, 0.004, 0.05);
};

export const SCHLAGWERK = ['kick', 'kickTief', 'snare', 'snareTrocken', 'clap', 'rim', 'hat', 'hatOffen', 'shaker', 'conga', 'congaTief', 'cowbell', 'crash', 'besen'] as const;
export type Schlaginstrument = (typeof SCHLAGWERK)[number];

/** Metallklang der Becken: verstimmte Rechtecke und Rauschen, hoch gefiltert. */
function becken(dauer: number, tau: number, abHz: number, saat: number, ton: number): Float32Array<ArrayBuffer> {
  const r = zufall(saat);
  const aus = new Float32Array(Math.round(dauer * RATE));
  const f = new Filter(abHz, 0.8);
  const g = new Filter(abHz * 0.8, 0.7);
  const hz = [2473, 3161, 3839, 4421, 5407, 6011];
  for (let i = 0; i < aus.length; i++) {
    let m = 0;
    for (const h of hz) m += ((h * i) / RATE) % 1 < 0.5 ? 1 : -1;
    f.schritt((m / 6) * ton + (r() * 2 - 1) * (1 - ton));
    g.schritt(f.hoch);
    const t = i / RATE;
    aus[i] = g.hoch * (0.65 * Math.exp(-t / tau) + 0.35 * Math.exp(-t / (tau * 0.25)));
  }
  return huelle(aus, aus.length, 0.0002, 1);
}

function trommel(dauer: number, von: number, nach: number, fall: number, tau: number, klick: number, saettigung: number, saat: number): Float32Array<ArrayBuffer> {
  const r = zufall(saat);
  const aus = new Float32Array(Math.round(dauer * RATE));
  let p = 0;
  for (let i = 0; i < aus.length; i++) {
    const t = i / RATE;
    p += (nach + (von - nach) * Math.exp(-t / fall)) / RATE;
    const y = Math.sin(TAU * p) * Math.exp(-t / tau) + klick * (r() * 2 - 1) * Math.exp(-t / 0.0025);
    aus[i] = Math.tanh(y * saettigung) / Math.tanh(saettigung);
  }
  return huelle(aus, aus.length, 0.0006, 1);
}

function snare(tau: number, ton: number, tonAnteil: number, hell: number, saat: number): Float32Array<ArrayBuffer> {
  const r = zufall(saat);
  const aus = new Float32Array(Math.round(tau * 6 * RATE));
  const f = new Filter(hell, 0.6);
  const h = new Filter(900, 0.7);
  let p1 = 0;
  let p2 = 0;
  for (let i = 0; i < aus.length; i++) {
    const t = i / RATE;
    const zug = 1 + 0.5 * Math.exp(-t / 0.012);
    p1 += (ton * zug) / RATE;
    p2 += (ton * 1.78 * zug) / RATE;
    h.schritt(r() * 2 - 1);
    const teppich = h.hoch * 0.5 + f.schritt(h.hoch) * 0.6;
    const y = tonAnteil * (Math.sin(TAU * p1) * Math.exp(-t / 0.07) + 0.5 * Math.sin(TAU * p2) * Math.exp(-t / 0.04)) + teppich * (0.6 * Math.exp(-t / tau) + 0.7 * Math.exp(-t / 0.018));
    aus[i] = Math.tanh(y * 1.5) * 0.9;
  }
  return huelle(aus, aus.length, 0.0004, 1);
}

function klatschen(saat: number): Float32Array<ArrayBuffer> {
  const r = zufall(saat);
  const aus = new Float32Array(Math.round(0.35 * RATE));
  const f = new Filter(1250, 1.3);
  const g = new Filter(2600, 0.8);
  for (let i = 0; i < aus.length; i++) {
    const t = i / RATE;
    // Mehrere Hände kurz nacheinander, dann der Nachklang.
    let e = 0;
    for (const v of [0, 0.011, 0.021]) if (t >= v) e = Math.max(e, Math.exp(-(t - v) / 0.0045));
    if (t >= 0.029) e = Math.max(e, 0.85 * Math.exp(-(t - 0.029) / 0.075));
    const x = r() * 2 - 1;
    f.schritt(x);
    g.schritt(x);
    aus[i] = Math.tanh((f.band * 1.5 + g.band * 0.7) * e * 1.6) * 0.8;
  }
  return aus;
}

/** Schlag mit Spitzenwert 1; die Lautstärke legt allein das Mischpult fest. */
export function schlag(art: Schlaginstrument): Float32Array<ArrayBuffer> {
  const x = rohschlag(art);
  const spitze = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  return x.map((v) => v / spitze);
}

function rohschlag(art: Schlaginstrument): Float32Array<ArrayBuffer> {
  switch (art) {
    case 'kick': return trommel(0.38, 210, 52, 0.028, 0.13, 0.5, 2.2, 3);
    case 'kickTief': return trommel(0.65, 170, 46, 0.035, 0.26, 0.3, 1.8, 5);
    case 'snare': return snare(0.085, 188, 0.75, 6500, 7);
    case 'snareTrocken': return snare(0.05, 215, 0.95, 5200, 9);
    case 'clap': return klatschen(11);
    case 'rim': return huelle(teiltoene(1, Math.round(0.08 * RATE), [[1720, 0.6, 0.012], [2610, 0.4, 0.008], [480, 0.5, 0.01]]), RATE, 0.0003, 1);
    case 'hat': return becken(0.09, 0.022, 6800, 13, 0.45);
    case 'hatOffen': return becken(0.45, 0.13, 6400, 17, 0.45);
    case 'crash': return becken(1.8, 0.55, 4200, 19, 0.3);
    case 'shaker': {
      const x = becken(0.1, 0.05, 5200, 23, 0);
      for (let i = 0; i < x.length; i++) x[i]! *= Math.min(1, i / (0.02 * RATE));
      return x;
    }
    case 'besen': {
      const x = becken(0.14, 0.045, 2300, 29, 0);
      for (let i = 0; i < x.length; i++) x[i]! *= 0.8 * Math.min(1, i / (0.004 * RATE));
      return x;
    }
    case 'conga': return trommel(0.35, 365, 318, 0.02, 0.09, 0.22, 1.2, 31);
    case 'congaTief': return trommel(0.45, 245, 208, 0.025, 0.13, 0.2, 1.2, 37);
    case 'cowbell': return huelle(teiltoene(1, Math.round(0.3 * RATE), [[562, 0.5, 0.07], [845, 0.5, 0.06], [1690, 0.2, 0.03], [2530, 0.12, 0.02]]), RATE, 0.0005, 1);
  }
}
