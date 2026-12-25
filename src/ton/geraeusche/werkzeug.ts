// TO-4: Bausteine der Geräuschberechnung: Rauschkörner, angeschlagene Körper, Stimmen mit Formanten, Schleifen, Raumklang.

import { Filter, RATE, saege, teiltoene, zufall } from '../klangerzeuger';
import { Raum } from '../mischpult';

export const TAU = 2 * Math.PI;
export type Zufall = () => number;
export type Welle = Float32Array<ArrayBuffer>;
/** Verlauf über die Zeit in Sekunden. */
export type Verlauf = (t: number) => number;

export const proben = (s: number): number => Math.max(1, Math.round(s * RATE));
export const leer = (s: number): Welle => new Float32Array(proben(s));
export const zwischen = (r: Zufall, a: number, b: number): number => a + (b - a) * r();
/** Zufällig zwischen zwei Frequenzen, gleichmäßig nach Tonhöhe. */
export const hoehe = (r: Zufall, a: number, b: number): number => a * (b / a) ** r();
export const wahl = <T>(r: Zufall, liste: readonly T[]): T => liste[Math.floor(r() * liste.length)]!;

/** Klang `x` ab Sekunde `ab` dazumischen; mit `rund` läuft er über das Ende hinaus an den Anfang (Schleifen). */
export function dazu(ziel: Welle, x: Welle, ab: number, laut = 1, rund = false): Welle {
  const start = Math.round(ab * RATE);
  for (let i = 0; i < x.length; i++) {
    let z = start + i;
    if (z >= ziel.length) {
      if (!rund) break;
      z %= ziel.length;
    }
    ziel[z]! += x[i]! * laut;
  }
  return ziel;
}

/** Angeschlagener Körper: Eigenschwingungen `[Hz, Anteil, Abklingzeit]`. */
export const koerper = (dauer: number, moden: readonly (readonly [number, number, number])[]): Welle => auslaufen(teiltoene(1, proben(dauer), moden), Math.min(0.3, dauer * 0.35));

/** Letzte Millisekunden auf null führen (kein Knacken am Ende). */
export function auslaufen(x: Welle, s = 0.012): Welle {
  const n = Math.min(proben(s), x.length);
  for (let i = 0; i < n; i++) x[x.length - 1 - i]! *= i / n;
  return x;
}

export interface RauschForm {
  /** Mitte des Bandfilters (Hz), fest oder als Verlauf. */
  readonly hz: number | Verlauf;
  readonly guete?: number;
  readonly huelle: Verlauf;
  readonly art?: 'band' | 'tief' | 'hoch';
}

/** Gefiltertes Rauschen mit Hüllkurve. */
export function rauschen(r: Zufall, dauer: number, f: RauschForm): Welle {
  const x = leer(dauer);
  const fest = typeof f.hz === 'number' ? f.hz : 0;
  const filter = new Filter(fest || 1000, f.guete ?? 0.8);
  const art = f.art ?? 'band';
  let h = 0;
  for (let i = 0; i < x.length; i++) {
    if ((i & 15) === 0) {
      if (typeof f.hz !== 'number') filter.stellen(f.hz(i / RATE), f.guete ?? 0.8);
      h = f.huelle(i / RATE);
    }
    filter.schritt(r() * 2 - 1);
    x[i] = filter[art] * h;
  }
  return auslaufen(x, 0.004);
}

/** Hüllkurve eines Schlags: Anstieg `auf`, Abklingzeit `tau`. */
export const schlag = (tau: number, auf = 0.0006): Verlauf => (t) => (t < auf ? t / auf : Math.exp(-(t - auf) / tau));

/** Sinus mit gleitender Tonhöhe (dumpfer Aufprall, Trommel). */
export function fall(dauer: number, von: number, nach: number, gleiten: number, tau: number): Welle {
  const x = leer(dauer);
  let p = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / RATE;
    p += (nach + (von - nach) * Math.exp(-t / gleiten)) / RATE;
    x[i] = Math.sin(TAU * p) * Math.exp(-t / tau) * Math.min(1, t / 0.001);
  }
  return auslaufen(x);
}

/** Übersteuerung: macht tiefe Töne auch auf kleinen Lautsprechern hörbar. */
export function saettigen(x: Welle, k: number): Welle {
  for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i]! * k);
  return x;
}

export function filtern(x: Welle, art: 'band' | 'tief' | 'hoch', hz: number, guete = 0.7): Welle {
  const f = new Filter(hz, guete);
  for (let i = 0; i < x.length; i++) {
    f.schritt(x[i]!);
    x[i] = f[art];
  }
  return x;
}

export interface StimmForm {
  readonly dauer: number;
  /** Tonhöhe der Stimmlippen (Hz). */
  readonly hz: Verlauf;
  /** Resonanzen des Mundraums: je `[Hz, Anteil]` als Verlauf. */
  readonly formanten: readonly (readonly [Verlauf, number])[];
  readonly huelle: Verlauf;
  readonly guete?: number;
  /** Rauheit der Stimme und Anteil Atemgeräusch, 0 bis 1. */
  readonly rau?: number;
  readonly atem?: number;
}

/** Tier- oder Menschenstimme: Sägezahn durch bewegte Resonanzen. */
export function stimme(r: Zufall, s: StimmForm): Welle {
  const x = leer(s.dauer);
  const filter = s.formanten.map(([hz]) => new Filter(hz(0), s.guete ?? 6));
  let p = r();
  let d = 0;
  let h = 0;
  let wackel = 0;
  for (let i = 0; i < x.length; i++) {
    if ((i & 15) === 0) {
      const t = i / RATE;
      wackel += ((r() * 2 - 1) * (s.rau ?? 0) * 0.25 - wackel) * 0.08;
      d = (s.hz(t) * (1 + wackel)) / RATE;
      h = s.huelle(t);
      s.formanten.forEach(([hz], k) => filter[k]!.stellen(hz(t), s.guete ?? 6));
    }
    p += d;
    if (p >= 1) p -= 1;
    const q = saege(p, d) + (r() * 2 - 1) * (s.atem ?? 0);
    let y = 0;
    for (let k = 0; k < filter.length; k++) {
      filter[k]!.schritt(q);
      y += filter[k]!.band * s.formanten[k]![1];
    }
    x[i] = y * h;
  }
  return auslaufen(x);
}

/** Pfiff mit freier Tonhöhe (Vögel): fast reiner Ton mit etwas Oberton. */
export function pfiff(dauer: number, hz: Verlauf, huelle: Verlauf, oberton = 0.08): Welle {
  const x = leer(dauer);
  let p = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / RATE;
    p += hz(t) / RATE;
    x[i] = (Math.sin(TAU * p) + oberton * Math.sin(2 * TAU * p)) * huelle(t);
  }
  return auslaufen(x, 0.003);
}

/** Glockenförmige Hüllkurve über die Dauer. */
export const bogen = (dauer: number, form = 1): Verlauf => (t) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / dauer))) ** form;
/** Verlauf durch Stützstellen `[Zeit, Wert]`, dazwischen linear. */
export function linie(...punkte: readonly (readonly [number, number])[]): Verlauf {
  return (t) => {
    for (let i = 1; i < punkte.length; i++) {
      const [t1, w1] = punkte[i]!;
      if (t < t1) {
        const [t0, w0] = punkte[i - 1]!;
        return w0 + ((w1 - w0) * Math.max(0, t - t0)) / (t1 - t0);
      }
    }
    return punkte[punkte.length - 1]![1];
  };
}

/** Nahtlose Schleife: Der Überhang am Ende wird gleichlaut in den Anfang geblendet. */
export function schleife(dauer: number, bauen: (dauer: number) => Welle, blende = 0.4): Welle {
  const n = proben(dauer);
  const f = proben(blende);
  const x = bauen(dauer + blende);
  const aus = x.slice(0, n);
  for (let i = 0; i < f && n + i < x.length; i++) {
    const w = (i / f) * (Math.PI / 2);
    aus[i] = x[i]! * Math.sin(w) + x[n + i]! * Math.cos(w);
  }
  return aus;
}

/** Langsame, unregelmäßige Schwankung um 1 mit ganzzahligen Umläufen je Schleife (kein Bruch an der Naht). */
export function schwanken(r: Zufall, dauer: number, tiefe: number, umlaeufe: readonly number[] = [1, 2, 3, 5]): Verlauf {
  const teile = umlaeufe.map((k) => [k, r() * TAU] as const);
  return (t) => 1 + (tiefe * teile.reduce((s, [k, p]) => s + Math.sin((TAU * k * t) / dauer + p), 0)) / Math.sqrt(teile.length);
}

/** Wassertropfen oder Blase: kurzer, leicht steigender Ton. */
export function blase(r: Zufall, von: number, bis: number): Welle {
  const hz = hoehe(r, von, bis);
  const tau = zwischen(r, 5, 13) / hz;
  const steigen = zwischen(r, 0.5, 6);
  const x = leer(Math.min(0.12, tau * 6));
  let p = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / RATE;
    p += (hz * (1 + steigen * t)) / RATE;
    x[i] = Math.sin(TAU * p) * Math.exp(-t / tau) * Math.min(1, t / (0.15 * tau));
  }
  return auslaufen(x, 0.002);
}

export interface Stereo {
  readonly links: Welle;
  readonly rechts: Welle;
}

/** Raumklang für Mono- oder Stereoklänge; `nachklang` verlängert den Klang um diese Zeit. */
export function imRaum(x: Welle | Stereo, anteil: number, nachklang: number): Stereo {
  const l0 = x instanceof Float32Array ? x : x.links;
  const r0 = x instanceof Float32Array ? x : x.rechts;
  const n = l0.length + proben(nachklang);
  const links = new Float32Array(n);
  const rechts = new Float32Array(n);
  const a = new Raum(0);
  const b = new Raum(23);
  const ha = new Filter(220, 0.7);
  const hb = new Filter(220, 0.7);
  for (let i = 0; i < n; i++) {
    const l = l0[i] ?? 0;
    const r = r0[i] ?? 0;
    ha.schritt(a.schritt(l * anteil));
    hb.schritt(b.schritt(r * anteil));
    links[i] = l + ha.hoch;
    rechts[i] = r + hb.hoch;
  }
  auslaufen(links, nachklang * 0.6);
  auslaufen(rechts, nachklang * 0.6);
  return { links, rechts };
}

/** Wie `imRaum`, einkanalig: entfernte Rufe klingen in die Landschaft. */
export const inDerFerne = (x: Welle, anteil: number, nachklang: number): Welle => {
  const { links, rechts } = imRaum(x, anteil, nachklang);
  for (let i = 0; i < links.length; i++) links[i] = (links[i]! + rechts[i]!) / 2;
  return links;
};

export const wuerfel = (name: string, variante: number): Zufall => {
  let s = 2166136261;
  for (const c of `${name}/${variante}`) s = Math.imul(s ^ c.charCodeAt(0), 16777619);
  const r = zufall(s);
  for (let i = 0; i < 8; i++) r();
  return r;
};

/**
 * Empfundene Lautheit: größter Effektivwert über 50 ms, ohne die Tiefen, die kleine Lautsprecher ohnehin nicht wiedergeben.
 */
export function lautheit(kanaele: readonly Welle[]): number {
  const n = kanaele[0]!.length;
  const fenster = Math.min(n, proben(0.05));
  const q = new Float64Array(n);
  for (const x of kanaele) {
    const f = new Filter(250, 0.7);
    for (let i = 0; i < n; i++) {
      f.schritt(x[i]!);
      q[i]! += (f.hoch * f.hoch) / kanaele.length;
    }
  }
  let summe = 0;
  let groesste = 0;
  for (let i = 0; i < n; i++) {
    summe += q[i]! - (i >= fenster ? q[i - fenster]! : 0);
    groesste = Math.max(groesste, summe);
  }
  return Math.sqrt(groesste / proben(0.05));
}

/** Auf die gewünschte Lautheit bringen; einzelne Spitzen werden weich auf unter `SPITZE` begrenzt. */
export const SPITZE = 0.7;
export function pegeln(kanaele: readonly Welle[], ziel: number): void {
  // Die Begrenzung nimmt etwas Lautheit weg; der zweite Durchgang gleicht das aus.
  for (let runde = 0; runde < 2; runde++) {
    const faktor = ziel / (lautheit(kanaele) || 1);
    for (const x of kanaele) for (let i = 0; i < x.length; i++) x[i] = SPITZE * Math.tanh((x[i]! * faktor) / SPITZE);
  }
}

/** Unhörbares Ende abschneiden (spart Speicher) und in einer halben Millisekunde einblenden (kein Knacken am Anfang). */
export function kuerzen(kanaele: readonly Welle[]): Welle[] {
  let spitze = 0;
  for (const x of kanaele) for (const v of x) spitze = Math.max(spitze, Math.abs(v));
  let ende = kanaele[0]!.length;
  while (ende > 1 && kanaele.every((x) => Math.abs(x[ende - 1]!) < spitze * 0.0015)) ende--;
  return kanaele.map((x) => {
    const y = auslaufen(x.slice(0, ende), 0.03);
    for (let i = 0; i < 16; i++) y[i]! *= i / 16;
    return y;
  });
}
