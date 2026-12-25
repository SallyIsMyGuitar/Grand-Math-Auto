// TO-4: Fahrzeuge. Der Motor entsteht wie in Wirklichkeit aus einzelnen Zündungen, die den Auspuff anregen; daher bleibt der
// Charakter (Zylinderzahl, Unwucht, Diesel) in jeder Drehzahl erhalten.

import { Filter, RATE } from '../klangerzeuger';
import type { Motorart } from '../klaenge';
import { auslaufen, dazu, fall, hoehe, koerper, leer, proben, rauschen, saettigen, schlag, schleife, TAU, zwischen, type Welle, type Zufall } from './werkzeug';

interface Bauart {
  readonly zylinder: number;
  /** Drehzahl der Aufnahme (Umdrehungen je Minute); beim Abspielen etwa halb bis doppelt so schnell. */
  readonly drehzahl: number;
  /** Ungleichmäßige Zündabstände (V-Motor, Zweizylinder), 0 = gleichmäßig. */
  readonly unwucht: number;
  /** Resonanzen des Auspuffs: `[Hz, Anteil, Güte]`. */
  readonly auspuff: readonly (readonly [number, number, number])[];
  /** Nageln des Diesels und Rauschen der Ansaugluft. */
  readonly nageln: number;
  readonly luft: number;
}

const BAUARTEN: Readonly<Record<Motorart, Bauart>> = {
  klein: { zylinder: 4, drehzahl: 2300, unwucht: 0.03, auspuff: [[150, 1, 2], [310, 0.8, 2.4], [640, 0.42, 2.4], [1250, 0.16, 2]], nageln: 0.02, luft: 0.14 },
  sport: { zylinder: 6, drehzahl: 2500, unwucht: 0.09, auspuff: [[125, 1, 1.8], [255, 1, 2.6], [520, 0.7, 2.8], [1050, 0.34, 2.2], [2100, 0.12, 1.6]], nageln: 0, luft: 0.2 },
  diesel: { zylinder: 4, drehzahl: 1700, unwucht: 0.05, auspuff: [[118, 1, 2], [240, 0.85, 2.2], [480, 0.4, 2]], nageln: 0.3, luft: 0.16 },
  lkw: { zylinder: 6, drehzahl: 1150, unwucht: 0.05, auspuff: [[92, 1, 1.8], [185, 1, 2.2], [380, 0.5, 2.2], [760, 0.16, 2]], nageln: 0.34, luft: 0.3 },
  traktor: { zylinder: 3, drehzahl: 1050, unwucht: 0.1, auspuff: [[98, 1, 2.6], [205, 1, 3], [415, 0.62, 2.8], [830, 0.2, 2]], nageln: 0.4, luft: 0.12 },
  roller: { zylinder: 1, drehzahl: 4400, unwucht: 0, auspuff: [[210, 0.8, 2.4], [430, 1, 3], [900, 0.62, 3], [1900, 0.26, 2.4]], nageln: 0.04, luft: 0.16 },
  quad: { zylinder: 1, drehzahl: 2900, unwucht: 0, auspuff: [[130, 1, 2.2], [265, 1, 2.8], [560, 0.6, 2.8], [1150, 0.22, 2]], nageln: 0.08, luft: 0.16 },
};

/** Drehschleife aus ganzen Arbeitsspielen; `last` = Gas gegeben (heller und kräftiger). */
export function motor(r: Zufall, art: Motorart, last: boolean): Welle {
  const b = BAUARTEN[art];
  const spiel = Math.round((RATE * 120) / b.drehzahl);
  const spiele = Math.ceil(proben(1.3) / spiel);
  const n = spiel * spiele;
  const x = new Float32Array(n);
  const versatz = Array.from({ length: b.zylinder }, (_, k) => (k % 2 ? b.unwucht : 0) + (r() - 0.5) * b.unwucht * 0.4);
  const staerke = versatz.map(() => zwischen(r, 0.86, 1.08));
  const puls = proben(last ? 0.0032 : 0.0055);
  for (let s = 0; s < spiele; s++) {
    for (let k = 0; k < b.zylinder; k++) {
      const ab = Math.round((s + (k + versatz[k]!) / b.zylinder) * spiel + (r() - 0.5) * spiel * 0.006 + n) % n;
      const laut = staerke[k]! * zwischen(r, 0.9, 1.1);
      for (let i = 0; i < puls * 6; i++) {
        const t = i / puls;
        x[(ab + i) % n]! += laut * (t * Math.exp(1 - 2.6 * t) * 2.2 + (last ? 0.16 : 0.08) * (r() * 2 - 1) * Math.exp(-t));
      }
      if (b.nageln > 0) {
        const f = zwischen(r, 1500, 2700);
        const tick = (last ? 1 : 0.8) * b.nageln * zwischen(r, 0.5, 1);
        for (let i = 0; i < proben(0.006); i++) x[(ab + proben(0.0015) + i) % n]! += tick * Math.sin((TAU * f * i) / RATE) * Math.exp(-i / (0.0012 * RATE));
      }
    }
  }
  for (let i = 0; i < n; i++) x[i]! += (r() * 2 - 1) * b.luft * (last ? 0.16 : 0.07);
  const filter = b.auspuff.map(([hz, , q]) => new Filter(hz, q));
  const deckel = new Filter(last ? 5200 : 2400, 0.7);
  const tiefen = new Filter(45, 0.7);
  const aus = new Float32Array(n);
  // Zwei Umläufe: Beim zweiten sind die Resonanzen eingeschwungen, die Naht ist unhörbar.
  for (let i = 0; i < 2 * n; i++) {
    const q = x[i % n]!;
    let y = q * 0.18;
    b.auspuff.forEach(([, anteil], k) => {
      filter[k]!.schritt(q);
      y += filter[k]!.band * anteil * (last || k < 2 ? 1 : 0.55);
    });
    tiefen.schritt(Math.tanh(y * (last ? 1.9 : 1.2)));
    const z = deckel.schritt(tiefen.hoch);
    if (i >= n) aus[i - n] = z;
  }
  return aus;
}

export function anlasser(r: Zufall, diesel: boolean): Welle {
  const dauer = diesel ? 0.85 : 0.6;
  const x = leer(dauer);
  const takt = diesel ? 7.5 : 11;
  const hz = diesel ? 210 : 300;
  let p = 0;
  let q = 0;
  const f = new Filter(1500, 1.2);
  const g = new Filter(700, 1.6);
  for (let i = 0; i < x.length; i++) {
    const t = i / RATE;
    // Unter Kompression wird der Anlasser langsamer.
    const last = 0.5 + 0.5 * Math.cos(TAU * takt * t);
    const h = hz * (0.86 + 0.24 * last) * Math.min(1, 0.4 + t * 9);
    p = (p + h / RATE) % 1;
    q = (q + (h * 6.1) / RATE) % 1;
    const y = (p * 2 - 1) * 0.5 + (q * 2 - 1) * 0.3 + (r() * 2 - 1) * 0.25;
    f.schritt(y);
    g.schritt(y);
    x[i] = (f.band * 0.7 + g.band) * (0.45 + 0.55 * last) * Math.min(1, t / 0.012) * Math.min(1, (dauer - t) / 0.05);
  }
  dazu(x, koerper(0.05, [[1300, 0.5, 0.006], [2400, 0.3, 0.004]]), 0, 0.7);
  return x;
}

export function autotuer(r: Zufall): Welle {
  const x = leer(0.42);
  const h = zwischen(r, 0.94, 1.07);
  dazu(x, koerper(0.05, [[1500 * h, 0.4, 0.006], [2700 * h, 0.25, 0.004]]), 0, 0.5);
  dazu(x, rauschen(r, 0.03, { hz: 2600, huelle: schlag(0.004) }), 0, 0.3);
  const ab = 0.1;
  dazu(x, fall(0.25, 170 * h, 66 * h, 0.02, 0.06), ab, 1.2);
  dazu(x, koerper(0.24, [[128 * h, 0.6, 0.05], [236 * h, 0.5, 0.034], [410 * h, 0.32, 0.022], [690 * h, 0.16, 0.012]]), ab, 1);
  dazu(x, rauschen(r, 0.07, { hz: 650, guete: 0.6, huelle: schlag(0.014) }), ab, 0.9);
  // Schloss rastet ein, Scheibe zittert nach.
  dazu(x, koerper(0.05, [[1850 * h, 0.3, 0.007], [3100, 0.18, 0.004]]), ab + 0.016, 0.6);
  for (let i = 1; i < 5; i++) dazu(x, koerper(0.02, [[980 * h, 0.12, 0.005], [1720, 0.08, 0.003]]), ab + 0.03 + i * 0.017, 1 / i);
  return saettigen(auslaufen(x), 1.4);
}

/** Zusammenstoß: verbeultes Blech ohne Glas; es entsteht kein Schaden (Z20). */
export function stoss(r: Zufall): Welle {
  const x = leer(0.75);
  dazu(x, fall(0.3, 190, 62, 0.025, 0.07), 0, 1.6);
  const moden = Array.from({ length: 12 }, (_, i) => {
    const f = hoehe(r, 150, 2600);
    return [f, (0.55 * r() + 0.2) / (1 + i * 0.05), Math.min(0.16, 26 / f) * zwischen(r, 0.7, 1.4)] as const;
  });
  dazu(x, koerper(0.6, moden), 0, 0.55);
  dazu(x, rauschen(r, 0.22, { hz: (t) => 1900 * Math.exp(-t / 0.08) + 320, guete: 0.5, huelle: schlag(0.045) }), 0, 1.7);
  // Stoßstange federt nach.
  for (let t = 0.07; t < 0.4; t += zwischen(r, 0.03, 0.07)) {
    const f = hoehe(r, 600, 2400);
    dazu(x, koerper(0.05, [[f, 0.4, 0.008], [f * 1.7, 0.25, 0.005]]), t, 0.5 * Math.exp(-t / 0.16));
  }
  return saettigen(auslaufen(x, 0.05), 1.3);
}

export function huetchen(r: Zufall): Welle {
  const x = leer(0.4);
  const h = zwischen(r, 0.92, 1.1);
  for (const [t, laut] of [[0, 1], [0.13, 0.45], [0.22, 0.22]] as const) {
    dazu(x, koerper(0.12, [[235 * h, 0.8, 0.026], [505 * h, 0.5, 0.018], [830 * h, 0.22, 0.01]]), t, laut);
    dazu(x, rauschen(r, 0.03, { hz: 1300, huelle: schlag(0.005) }), t, laut * 0.6);
  }
  return auslaufen(x);
}

export function hupe(toene: readonly number[], dauer: number): Welle {
  const x = leer(dauer);
  const f = new Filter(1700, 1.3);
  const g = new Filter(3300, 0.8);
  for (let i = 0; i < x.length; i++) {
    const t = i / RATE;
    let y = 0;
    for (const hz of toene) y += Math.tanh(2.6 * Math.sin(TAU * hz * t) + 0.9 * Math.sin(2 * TAU * hz * t + 0.6));
    f.schritt(y);
    x[i] = g.schritt(y * 0.35 + f.band * 0.8) * Math.min(1, t / 0.012) * Math.min(1, (dauer - t) / 0.03);
  }
  return auslaufen(x);
}

/** Fahrradklingel: „Ring-ring“ mit Zahnrad und zwei Schalenschlägen je Umdrehung. */
export function klingel(r: Zufall): Welle {
  const x = leer(1.3);
  for (const ab of [0, 0.24]) {
    for (let i = 0; i < 5; i++) {
      const laut = (0.5 + 0.5 * Math.sin((Math.PI * (i + 1)) / 6)) * zwischen(r, 0.85, 1);
      const hz = i % 2 ? 2290 : 2230;
      dazu(x, koerper(0.75, [[hz, 0.3, 0.2], [hz * 1.012, 0.18, 0.17], [hz * 2.76, 0.18, 0.07], [hz * 5.3, 0.08, 0.02]]), ab + i * 0.03, laut);
      dazu(x, rauschen(r, 0.008, { hz: 5000, huelle: schlag(0.0015) }), ab + i * 0.03, 0.25 * laut);
    }
  }
  return auslaufen(x, 0.12);
}

export const druckluft = (r: Zufall): Welle => {
  const x = rauschen(r, 0.7, { art: 'hoch', hz: (t) => 1500 + 2600 * Math.exp(-t / 0.12), guete: 0.6, huelle: (t) => Math.min(1, t / 0.006) * (0.7 * Math.exp(-t / 0.07) + 0.3 * Math.exp(-t / 0.22)) });
  return auslaufen(x, 0.1);
};

/** Reifen auf Asphalt. */
export const rollen = (r: Zufall): Welle => schleife(2.4, (d) => {
  const x = rauschen(r, d, { hz: 820, guete: 0.45, huelle: () => 1 });
  return dazu(x, rauschen(r, d, { hz: 260, guete: 0.8, huelle: () => 1 }), 0, 0.9);
});

/** Reifen auf Kies und Feldweg: Steinchen springen an den Unterboden. */
export const rollenKies = (r: Zufall): Welle => {
  const x = schleife(2.4, (d) => rauschen(r, d, { hz: 520, guete: 0.5, huelle: () => 0.5 }));
  for (let i = 0; i < 420; i++) {
    const f = hoehe(r, 900, 4600);
    dazu(x, koerper(0.018, [[f, 0.7, zwischen(r, 0.0015, 0.004)], [f * 1.6, 0.4, 0.0015]]), r() * 2.4, 0.15 + 0.85 * r() ** 3, true);
  }
  return x;
};

/** Reifenquietschen: zwei reibende Töne mit unruhiger Höhe. */
export const quietschen = (r: Zufall): Welle => schleife(1.4, (d) => {
  const x = leer(d);
  const f = new Filter(1900, 0.7);
  const phasen = [0, 0, 0];
  const z = [0, 0, 0];
  for (let i = 0; i < x.length; i++) {
    let y = 0;
    [870, 1105, 1420].forEach((hz, k) => {
      z[k]! += ((r() * 2 - 1) * 9 - z[k]!) * 0.004;
      phasen[k]! += (hz * (1 + z[k]! * 0.14)) / RATE;
      const s = Math.sin(TAU * phasen[k]!);
      y += (s + 0.4 * s * Math.abs(s)) * [0.5, 0.42, 0.2][k]!;
    });
    f.schritt(r() * 2 - 1);
    x[i] = y * (0.55 + f.tief * 0.9) + f.band * 0.5;
  }
  return x;
}, 0.2);

/** Freilauf des Fahrrads: acht Klicks je Schleife, beim Abspielen dem Tempo angepasst. */
export const freilauf = (r: Zufall): Welle => {
  const x = leer(0.8);
  for (let i = 0; i < 8; i++) {
    const f = 2900 * zwischen(r, 0.97, 1.03);
    dazu(x, koerper(0.03, [[f, 0.5, 0.004], [f * 1.71, 0.35, 0.0025], [f * 0.52, 0.2, 0.004]]), i / 10, zwischen(r, 0.75, 1), true);
  }
  return x;
};
