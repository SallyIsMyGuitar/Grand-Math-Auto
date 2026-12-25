// TO-3: Spielt eine Partitur mit den Instrumenten aus `klangerzeuger.ts` und mischt sie: Stereobreite, Hall, Echo, Kompressor.
// Reine Rechnung ohne Web Audio; läuft im Worker (`musikWorker.ts`) und in Tests.

import { epiano, Filter, klavier, kontrabass, orgel, phrase, RATE, schlag, slapbass, vibraphon, wah, westerngitarre, zufall, type PhrasenTon, type Schlaginstrument, type Spielweise, type Stimme } from './klangerzeuger';
import { TROMMELN, type Akkordspur, type Linie, type Partitur } from './partituren';
import { akkord, frequenz, lage, linieLesen, rasterTakt, TAKT } from './satz';

export interface Mischung {
  readonly links: Float32Array<ArrayBuffer>;
  readonly rechts: Float32Array<ArrayBuffer>;
}

interface Kanal {
  readonly pegel: number;
  /** -1 links bis 1 rechts. */
  readonly seite?: number;
  /** Zwei leicht verschiedene Durchgänge links und rechts. */
  readonly breit?: boolean;
  readonly hall?: number;
  readonly echo?: number;
}
type Klang = { readonly einzeln: Spielweise } | { readonly gebunden: Stimme };

const stimme = (s: Partial<Stimme>): Stimme => ({
  cent: [0], saege: 0, rechteck: 0, sinus: 0, filter: 1000, mitlauf: 0, hub: 0, hubZeit: 0.2, guete: 0.7, gleiten: 0, vibrato: 0, anstieg: 0.005, ausklang: 0.03, abfall: 0, saettigung: 0, ...s,
});
const GEIGEN = stimme({ cent: [-11, -4, 5, 12], saege: 0.42, filter: 900, mitlauf: 2.2, anstieg: 0.05, ausklang: 0.12, gleiten: 0.012, vibrato: 12 });

const LINIEN: Readonly<Record<Linie, Kanal & Klang>> = {
  synthbass: { gebunden: stimme({ cent: [-5, 5], saege: 0.5, rechteck: 0.22, sinus: 0.75, filter: 160, mitlauf: 1.2, hub: 1500, hubZeit: 0.11, guete: 1.6, gleiten: 0.022, anstieg: 0.004, ausklang: 0.018, abfall: 1.4, saettigung: 1.5 }), pegel: 0.62 },
  slapbass: { einzeln: slapbass, pegel: 0.62 },
  kontrabass: { einzeln: kontrabass, pegel: 0.6, hall: 0.04 },
  pfeife: { gebunden: stimme({ cent: [-3, 4], saege: 0.2, sinus: 0.62, filter: 1800, mitlauf: 1.6, gleiten: 0.05, vibrato: 16, anstieg: 0.014, ausklang: 0.06, saettigung: 0.8 }), pegel: 0.17, seite: 0.08, hall: 0.2, echo: 0.28 },
  slidegitarre: { gebunden: stimme({ cent: [-4, 4], saege: 0.55, rechteck: 0.12, filter: 700, mitlauf: 1.8, hub: 2200, hubZeit: 0.3, guete: 0.9, gleiten: 0.045, vibrato: 20, anstieg: 0.008, ausklang: 0.08, abfall: 1.6, saettigung: 1.3 }), pegel: 0.2, seite: 0.18, hall: 0.24, echo: 0.16 },
  mundharmonika: { gebunden: stimme({ cent: [-6, 6], saege: 0.3, rechteck: 0.32, filter: 1500, mitlauf: 1.5, guete: 1.1, gleiten: 0.018, vibrato: 14, anstieg: 0.035, ausklang: 0.05, saettigung: 1 }), pegel: 0.17, seite: -0.15, hall: 0.22, echo: 0.12 },
  trompeten: { gebunden: stimme({ cent: [-9, 0, 8], saege: 0.6, filter: 600, mitlauf: 1.5, hub: 3200, hubZeit: 0.16, anstieg: 0.016, ausklang: 0.035, gleiten: 0.006, vibrato: 7, saettigung: 1 }), pegel: 0.3, breit: true, hall: 0.18 },
  geigen: { gebunden: GEIGEN, pegel: 0.2, breit: true, hall: 0.3 },
  klavier: { einzeln: klavier, pegel: 0.28, seite: -0.15, hall: 0.16, echo: 0.1 },
  vibraphon: { einzeln: vibraphon, pegel: 0.15, seite: 0.2, hall: 0.22, echo: 0.14 },
  orgel: { einzeln: orgel, pegel: 0.24, seite: -0.2, breit: true, hall: 0.12 },
  westerngitarre: { einzeln: westerngitarre, pegel: 0.5, breit: true, hall: 0.12 },
};
const AKKORDSPUREN: Readonly<Record<Akkordspur, Kanal & Klang & { readonly mitte: number; /** Anschlag nacheinander, s je Ton. */ readonly streichen?: number; readonly hoechstens?: number }>> = {
  epiano: { einzeln: epiano, pegel: 0.095, breit: true, hall: 0.14, mitte: 62, streichen: 0.004 },
  orgelflaeche: { einzeln: orgel, pegel: 0.06, breit: true, hall: 0.2, mitte: 64 },
  streicher: { gebunden: stimme({ cent: [-12, -4, 5, 13], saege: 0.4, filter: 700, mitlauf: 1.4, anstieg: 0.18, ausklang: 0.22 }), pegel: 0.075, breit: true, hall: 0.35, mitte: 67 },
  wah: { einzeln: wah, pegel: 0.95, seite: 0.45, hall: 0.06, mitte: 64, streichen: 0.006, hoechstens: 0.09 },
  strumming: { einzeln: westerngitarre, pegel: 0.38, seite: -0.4, hall: 0.12, mitte: 62, streichen: 0.012, hoechstens: 0.3 },
  blaeser: { gebunden: stimme({ cent: [-9, 0, 8], saege: 0.6, filter: 500, mitlauf: 1.2, hub: 3000, hubZeit: 0.14, anstieg: 0.012, ausklang: 0.03, saettigung: 1 }), pegel: 0.17, breit: true, hall: 0.18, mitte: 67 },
};
const SCHLAGZEUG: Readonly<Record<Schlaginstrument, Kanal>> = {
  kick: { pegel: 0.66 }, kickTief: { pegel: 0.64 }, snare: { pegel: 0.5, hall: 0.12 }, snareTrocken: { pegel: 0.5, hall: 0.05 }, clap: { pegel: 0.36, hall: 0.16 },
  rim: { pegel: 0.45, seite: 0.15, hall: 0.14 }, hat: { pegel: 0.5, seite: 0.22 }, hatOffen: { pegel: 0.42, seite: 0.22 }, shaker: { pegel: 0.38, seite: -0.35 },
  besen: { pegel: 0.72, seite: 0.1, hall: 0.08 }, conga: { pegel: 0.3, seite: -0.4, hall: 0.12 }, congaTief: { pegel: 0.32, seite: -0.3, hall: 0.12 },
  cowbell: { pegel: 0.16, seite: 0.35, hall: 0.12 }, crash: { pegel: 0.32, seite: -0.2, hall: 0.2 },
};

/** Summenschienen; Zeiten laufen über das Ende hinaus an den Anfang, damit die Schleife nahtlos ist. */
class Pult {
  readonly l: Float32Array<ArrayBuffer>;
  readonly r: Float32Array<ArrayBuffer>;
  readonly hallL: Float32Array;
  readonly hallR: Float32Array;
  readonly echo: Float32Array;

  constructor(readonly laenge: number) {
    this.l = new Float32Array(laenge);
    this.r = new Float32Array(laenge);
    this.hallL = new Float32Array(laenge);
    this.hallR = new Float32Array(laenge);
    this.echo = new Float32Array(laenge);
  }

  legen(k: Kanal, links: Float32Array, rechts: Float32Array, ab: number, laut: number): void {
    // Gleiche Gesamtleistung in jeder Stellung.
    const w = (((k.seite ?? 0) + 1) * Math.PI) / 4;
    const gl = Math.cos(w) * Math.SQRT2 * k.pegel * laut;
    const gr = Math.sin(w) * Math.SQRT2 * k.pegel * laut;
    const hall = k.hall ?? 0;
    const echo = (k.echo ?? 0) * 0.5;
    let z = ((ab % this.laenge) + this.laenge) % this.laenge;
    for (let i = 0; i < links.length; i++) {
      const a = links[i]! * gl;
      const b = rechts[i]! * gr;
      this.l[z]! += a;
      this.r[z]! += b;
      if (hall > 0) {
        this.hallL[z]! += a * hall;
        this.hallR[z]! += b * hall;
      }
      if (echo > 0) this.echo[z]! += (a + b) * echo;
      if (++z === this.laenge) z = 0;
    }
  }
}

/** Raumklang: parallele Kammfilter und Allpässe je Seite, Höhen verklingen schneller. */
export class Raum {
  private readonly kamm: { readonly p: Float32Array; z: number; t: number }[];
  private readonly allpass: { readonly p: Float32Array; z: number }[];

  constructor(versatz: number) {
    const skala = RATE / 44100;
    this.kamm = [1557, 1617, 1491, 1422, 1277, 1356].map((n) => ({ p: new Float32Array(Math.round((n + versatz) * skala)), z: 0, t: 0 }));
    this.allpass = [556, 441, 341, 225].map((n) => ({ p: new Float32Array(Math.round((n + versatz) * skala)), z: 0 }));
  }

  schritt(x: number): number {
    let y = 0;
    for (const k of this.kamm) {
      const a = k.p[k.z]!;
      k.t = a * 0.65 + k.t * 0.35;
      k.p[k.z] = x + k.t * 0.84;
      if (++k.z === k.p.length) k.z = 0;
      y += a;
    }
    for (const k of this.allpass) {
      const a = k.p[k.z]!;
      k.p[k.z] = y + a * 0.5;
      if (++k.z === k.p.length) k.z = 0;
      y = a - y * 0.5;
    }
    return y;
  }
}

interface Rohton { ab: number; bis: number; taste: number; laut: number }

export function mischen(p: Partitur): Mischung {
  const sechzehntel = (15 / p.bpm) * RATE;
  const taktZahl = p.ablauf.reduce((s, t) => s + p.teile[t.replace('~', '')]!.harmonie.split(' ').length, 0);
  const pult = new Pult(Math.round(taktZahl * TAKT * sechzehntel));
  const r = zufall(4711);
  const zeit = (stelle: number): number => Math.round((stelle + (Math.floor(stelle) % 2 === 1 ? p.swing : 0)) * sechzehntel);
  /** Kleine Ungenauigkeit wie bei Menschen, höchstens `ms`. */
  const locker = (ms: number): number => Math.round((r() * 2 - 1) * ms * 0.001 * RATE);
  // Gleiche Töne kommen oft vor: einmal berechnen, dann nur noch mischen.
  const speicher = new Map<string, Float32Array>();
  const merken = (schluessel: string, rechnen: () => Float32Array): Float32Array => {
    let x = speicher.get(schluessel);
    if (!x) speicher.set(schluessel, (x = rechnen()));
    return x;
  };

  /** Auf 8 Abtastwerte (0,25 ms) gerundet, damit Wiederholungen trotz Rundung als gleich erkannt werden. */
  const raster8 = (x: number): number => Math.round(x / 8) * 8;

  const spielen = (name: string, k: Kanal & Klang, toene: readonly Rohton[]): void => {
    if ('einzeln' in k) {
      for (const t of toene) {
        const dauer = Math.max(200, Math.round((t.bis - t.ab) / 256) * 256);
        const stufe = Math.round(t.laut * 10) / 10;
        const klang = (saat: number): Float32Array => merken(`${name} ${t.taste} ${dauer} ${stufe} ${saat}`, () => k.einzeln(frequenz(t.taste), dauer, stufe, t.taste * 31 + saat));
        const l = klang(1);
        pult.legen(k, l, k.breit ? klang(2) : l, t.ab, 1);
      }
      return;
    }
    // Direkt anschließende Töne bilden eine Phrase.
    for (let i = 0; i < toene.length; ) {
      const ab = toene[i]!.ab;
      const teil: PhrasenTon[] = [];
      let bis: number;
      do {
        const t = toene[i++]!;
        bis = t.bis;
        teil.push({ ab: raster8(t.ab - ab), dauer: raster8(t.bis - ab) - raster8(t.ab - ab), hz: frequenz(t.taste), laut: t.laut });
      } while (i < toene.length && toene[i]!.ab - bis < 8);
      const kenn = `${name} ${teil.map((t) => `${t.ab},${t.dauer},${t.hz.toFixed(1)},${t.laut.toFixed(2)}`).join(';')}`;
      const l = merken(`${kenn} 1`, () => phrase(k.gebunden, teil, 1));
      pult.legen(k, l, k.breit ? merken(`${kenn} 2`, () => phrase(k.gebunden, teil, 977)) : l, ab, 1);
    }
  };

  let takt0 = 0;
  const lagen = new Map<string, number[]>();
  for (const name of p.ablauf) {
    const teil = p.teile[name.replace('~', '')]!;
    const harmonie = teil.harmonie.split(' ').map(akkord);
    for (const [linie, noten] of Object.entries(teil.linien) as [Linie, string][]) {
      const toene: Rohton[] = [];
      linieLesen(noten).forEach((takt, i) => {
        for (const n of takt) {
          const ab = (takt0 + i) * TAKT + n.ab;
          // Betonung: Zählzeiten kräftiger, Zwischenschläge leichter.
          const laut = (n.ab % 4 === 0 ? 0.92 : n.ab % 2 === 0 ? 0.82 : 0.74) - (n.laenge === 1 ? 0.06 : 0);
          toene.push({ ab: zeit(ab), bis: zeit(ab + n.laenge), taste: n.taste, laut });
        }
      });
      spielen(linie, LINIEN[linie], toene);
    }
    for (const [spur, raster] of Object.entries(teil.akkorde) as [Akkordspur, string][]) {
      const k = AKKORDSPUREN[spur];
      const folge = harmonie.map((_, i) => rasterTakt(raster, i)).join('');
      for (let s = 0; s < folge.length; s++) {
        if (!/\d/.test(folge[s]!)) continue;
        // Bis zum nächsten Anschlag, Dämpfer oder Taktende (dort wechselt der Akkord).
        let e = s + 1;
        while (e % TAKT !== 0 && folge[e] === '-') e++;
        const l = lage(harmonie[Math.floor(s / TAKT)]!, k.mitte, lagen.get(spur) ?? null);
        lagen.set(spur, l);
        const anfang = zeit(takt0 * TAKT + s);
        const dauer = Math.min(zeit(takt0 * TAKT + e) - anfang, (k.hoechstens ?? Infinity) * RATE);
        const ab = anfang + locker(3);
        l.forEach((t, i) => {
          const ton = ab + Math.round(i * (k.streichen ?? 0) * RATE);
          spielen(spur, k, [{ ab: ton, bis: ton + Math.round(dauer / 256) * 256, taste: t, laut: Number(folge[s]) / 9 }]);
        });
      }
    }
    for (const [instrument, raster] of Object.entries(teil.schlagzeug) as [Schlaginstrument, string][]) {
      const klang = merken(instrument, () => schlag(instrument));
      const kick = instrument.startsWith('kick');
      const wirbel = p.fuellung[instrument];
      const folge = harmonie.map((_, i) => rasterTakt(wirbel && i === harmonie.length - 1 ? wirbel : raster, i)).join('');
      const pause = name.startsWith('~') && TROMMELN.includes(instrument) ? 4 * TAKT : 0;
      for (let s = pause; s < folge.length; s++) {
        if (folge[s] === '-') continue;
        const ab = zeit(takt0 * TAKT + s) + (kick ? 0 : locker(2.5));
        pult.legen(SCHLAGZEUG[instrument], klang, klang, ab, (Number(folge[s]) / 9) ** 1.4 * (0.94 + 0.12 * r()));
      }
    }
    takt0 += harmonie.length;
  }
  return abmischen(pult, p, sechzehntel);
}

/** Echo, Hall und Summe. Vorlauf aus dem Ende des Stücks, damit Nachklang und Kompressor am Anfang der Schleife schon eingeschwungen sind. */
function abmischen(pult: Pult, p: Partitur, sechzehntel: number): Mischung {
  const n = pult.laenge;
  const links = new Float32Array(n);
  const rechts = new Float32Array(n);
  const raumL = new Raum(0);
  const raumR = new Raum(23);
  const vor = Math.round(0.018 * RATE);
  const spanne = Math.round(3 * sechzehntel);
  const echoL = new Float32Array(spanne);
  const echoR = new Float32Array(spanne);
  let ez = 0;
  let et = 0;
  const bassL = new Filter(32, 0.7);
  const bassR = new Filter(32, 0.7);
  let pegel = 0;
  let daempfung = 1;
  const auf = 1 - Math.exp(-1 / (0.012 * RATE));
  const zu = 1 - Math.exp(-1 / (0.16 * RATE));
  const vorlauf = Math.min(n, 4 * RATE);
  let quadrate = 0;
  for (let i = -vorlauf; i < n; i++) {
    const z = i < 0 ? i + n : i;
    const v = z >= vor ? z - vor : z - vor + n;
    // Wechselecho links und rechts, jede Wiederholung dumpfer.
    const el = echoL[ez]!;
    const er = echoR[ez]!;
    et += (er - et) * 0.4;
    echoL[ez] = pult.echo[z]! + et * 0.42;
    echoR[ez] = el;
    if (++ez === spanne) ez = 0;
    const l = pult.l[z]! + el + raumL.schritt(pult.hallL[v]! + el * 0.15);
    const r = pult.r[z]! + er + raumR.schritt(pult.hallR[v]! + er * 0.15);
    bassL.schritt(l);
    bassR.schritt(r);
    // Sanfter Summenkompressor: hält die Instrumente zusammen.
    const x = (bassL.hoch * bassL.hoch + bassR.hoch * bassR.hoch) / 2;
    pegel += (x - pegel) * (x > pegel ? auf : zu);
    if ((i & 15) === 0) daempfung = pegel > 0.02 ? (0.02 / pegel) ** 0.22 : 1;
    if (i < 0) continue;
    links[i] = Math.tanh(bassL.hoch * daempfung * 0.8);
    rechts[i] = Math.tanh(bassR.hoch * daempfung * 0.8);
    quadrate += (links[i]! ** 2 + rechts[i]! ** 2) / 2;
  }
  const faktor = p.pegel / Math.sqrt(quadrate / n);
  for (let i = 0; i < n; i++) {
    links[i]! *= faktor;
    rechts[i]! *= faktor;
  }
  return { links, rechts };
}
