// TO-4: Vögel, Tiere, Wetter und Wasser.

import { auslaufen, blase, bogen, dazu, fall, hoehe, inDerFerne, koerper, leer, linie, pfiff, rauschen, saettigen, schlag, schleife, schwanken, stimme, TAU, wahl, zwischen, type Welle, type Zufall } from './werkzeug';

const fest = (hz: number) => (): number => hz;

/** Amsel: flötende Strophe mit leisem Zwitschern am Ende. */
export function amsel(r: Zufall): Welle {
  const x = leer(2.4);
  const leiter = [1760, 1980, 2220, 2350, 2640, 2960];
  let t = 0;
  let hz = wahl(r, leiter);
  const toene = 4 + Math.floor(r() * 3);
  for (let i = 0; i < toene; i++) {
    const d = zwischen(r, 0.11, 0.26);
    const nach = wahl(r, leiter);
    const [a, b] = [hz, nach];
    dazu(x, pfiff(d, (s) => a + (b - a) * Math.min(1, s / (d * 0.7)) + 28 * Math.sin(TAU * 26 * s), bogen(d, 0.6), 0.05), t, zwischen(r, 0.75, 1));
    hz = nach;
    t += d + zwischen(r, 0.015, 0.09);
  }
  for (let i = 0; i < 7 && t < 2.25; i++) {
    const f = zwischen(r, 3600, 6200);
    const d = zwischen(r, 0.025, 0.05);
    dazu(x, pfiff(d, (s) => f * (1 + (r() > 0.5 ? 0.25 : -0.2) * (s / d)), bogen(d)), t, 0.28);
    t += d + 0.018;
  }
  return inDerFerne(auslaufen(x), 0.05, 0.5);
}

/** Kohlmeise: „zi-da, zi-da, zi-da“. */
export function meise(r: Zufall): Welle {
  const x = leer(1.5);
  const h = zwischen(r, 0.94, 1.06);
  const rufe = 3 + Math.floor(r() * 2);
  for (let i = 0; i < rufe; i++) {
    dazu(x, pfiff(0.09, (s) => (5150 + 900 * s) * h, bogen(0.09, 0.5)), i * 0.29, 0.8);
    dazu(x, pfiff(0.13, (s) => (3950 - 700 * s) * h, bogen(0.13, 0.5)), i * 0.29 + 0.11, 1);
  }
  return inDerFerne(auslaufen(x), 0.05, 0.4);
}

export function spatz(r: Zufall): Welle {
  const x = leer(1.3);
  let t = 0;
  const rufe = 3 + Math.floor(r() * 4);
  for (let i = 0; i < rufe; i++) {
    const h = zwischen(r, 0.9, 1.12);
    const d = zwischen(r, 0.05, 0.085);
    dazu(x, pfiff(d, linie([0, 3000 * h], [d * 0.3, 5000 * h], [d, 3300 * h]), bogen(d, 0.7), 0.25), t, zwischen(r, 0.6, 1));
    t += d + zwischen(r, 0.07, 0.16);
  }
  return inDerFerne(auslaufen(x), 0.04, 0.3);
}

/** Buchfink: fallende, schneller werdende Strophe mit Schnörkel. */
export function buchfink(r: Zufall): Welle {
  const x = leer(2.1);
  let t = 0;
  let pause = 0.17;
  const h = zwischen(r, 0.95, 1.05);
  for (let i = 0; i < 11; i++) {
    const f = (5000 - i * 190) * h;
    dazu(x, pfiff(0.055, (s) => f * (1.16 - 5 * s), bogen(0.055, 0.7), 0.12), t, 0.55 + i * 0.04);
    t += pause;
    pause = Math.max(0.085, pause * 0.93);
  }
  for (const [von, nach, d] of [[2700, 4300, 0.07], [4300, 2500, 0.09], [2500, 3900, 0.12]] as const) {
    dazu(x, pfiff(d, (s) => (von + ((nach - von) * s) / d) * h, bogen(d, 0.6), 0.12), t, 1);
    t += d + 0.012;
  }
  return inDerFerne(auslaufen(x), 0.05, 0.4);
}

/** Türkentaube: „gu-guuh-gu“. */
export function taube(r: Zufall): Welle {
  const x = leer(2.6);
  const h = zwischen(r, 0.95, 1.05) * 1.05;
  for (let i = 0; i < 2; i++) {
    for (const [ab, d, hz, laut] of [[0, 0.16, 455, 0.7], [0.22, 0.44, 505, 1], [0.74, 0.2, 440, 0.75]] as const) {
      dazu(x, pfiff(d, (s) => hz * h * (1 + 0.05 * Math.sin((Math.PI * s) / d)), (s) => bogen(d, 0.5)(s) * (0.86 + 0.14 * Math.sin(TAU * 24 * s)), 0.3), i * 1.22 + ab, laut);
    }
  }
  return inDerFerne(auslaufen(x), 0.04, 0.3);
}

export function kuckuck(r: Zufall): Welle {
  const x = leer(3.1);
  const h = zwischen(r, 0.97, 1.03);
  for (let i = 0; i < 2 + Math.floor(r() * 2); i++) {
    dazu(x, pfiff(0.16, fest(698 * h), bogen(0.16, 0.5), 0.22), i * 1.02, 1);
    dazu(x, pfiff(0.24, (s) => (560 - 20 * s) * h, bogen(0.24, 0.5), 0.22), i * 1.02 + 0.28, 0.9);
  }
  return inDerFerne(auslaufen(x), 0.09, 0.7);
}

export function specht(r: Zufall): Welle {
  const x = leer(0.95);
  let t = 0;
  let abstand = 0.054;
  const h = zwischen(r, 0.88, 1.12);
  for (let i = 0; i < 15 && t < 0.85; i++) {
    dazu(x, koerper(0.07, [[640 * h, 0.7, 0.012], [1130 * h, 0.5, 0.008], [1910 * h, 0.25, 0.005]]), t, Math.exp(-i / 9) * zwischen(r, 0.85, 1));
    t += abstand;
    abstand *= 0.985;
  }
  return inDerFerne(auslaufen(x), 0.1, 0.6);
}

export function moewe(r: Zufall): Welle {
  const x = leer(2.4);
  let t = 0;
  const h = zwischen(r, 0.92, 1.08);
  const rufe = 2 + Math.floor(r() * 3);
  for (let i = 0; i < rufe; i++) {
    const d = i === 0 ? 0.55 : zwischen(r, 0.24, 0.34);
    dazu(x, stimme(r, {
      dauer: d, hz: linie([0, 760 * h], [d * 0.25, 1150 * h], [d * 0.6, 1060 * h], [d, 720 * h]), huelle: bogen(d, 0.6), guete: 2.5, rau: 0.25, atem: 0.15,
      formanten: [[linie([0, 1300], [d * 0.4, 2300], [d, 1500]), 1], [fest(3400), 0.5]],
    }), t, 1 - i * 0.12);
    t += d + zwischen(r, 0.06, 0.14);
  }
  return inDerFerne(auslaufen(x), 0.07, 0.6);
}

/** Schwarm fliegt auf: viele Flügelschläge, die sich entfernen. */
export function fluegel(r: Zufall): Welle {
  const x = leer(1.5);
  for (let v = 0; v < 5; v++) {
    const takt = zwischen(r, 0.062, 0.082);
    const start = r() * 0.14;
    for (let i = 0; start + i * takt < 1.4; i++) {
      const t = start + i * takt;
      dazu(x, rauschen(r, 0.05, { hz: zwischen(r, 700, 1300), guete: 0.7, huelle: bogen(0.05, 1.4) }), t, Math.exp(-t / 0.5) * zwischen(r, 0.6, 1));
    }
  }
  return auslaufen(x, 0.2);
}

export function kuh(r: Zufall): Welle {
  const d = zwischen(r, 1.5, 1.95);
  const h = zwischen(r, 0.92, 1.1);
  return inDerFerne(stimme(r, {
    dauer: d, hz: linie([0, 104 * h], [d * 0.3, 138 * h], [d * 0.7, 132 * h], [d, 92 * h]), guete: 5, rau: 0.22, atem: 0.05,
    huelle: linie([0, 0], [0.12, 0.45], [d * 0.35, 1], [d * 0.75, 0.9], [d, 0]),
    // Erst geschlossen („mmm“), dann offen („uuuh“).
    formanten: [[linie([0, 230], [d * 0.25, 290], [d * 0.5, 470], [d, 340]), 1.2], [linie([0, 520], [d * 0.25, 720], [d * 0.5, 980], [d, 760]), 0.9], [fest(2300), 0.14]],
  }), 0.03, 0.3);
}

export function schaf(r: Zufall): Welle {
  const d = zwischen(r, 0.7, 1.05);
  const h = zwischen(r, 0.85, 1.2);
  const zittern = zwischen(r, 8.5, 10.5);
  return inDerFerne(stimme(r, {
    dauer: d, hz: (t) => (330 - 45 * (t / d)) * h * (1 + 0.045 * Math.sin(TAU * zittern * t)), guete: 4.5, rau: 0.15, atem: 0.12,
    huelle: (t) => linie([0, 0], [0.05, 1], [d * 0.7, 0.8], [d, 0])(t) * (0.62 + 0.38 * Math.sin(TAU * zittern * t)),
    formanten: [[linie([0, 420], [0.09, 760], [d, 700]), 1], [linie([0, 1300], [0.09, 1780], [d, 1650]), 0.9], [fest(2900), 0.35]],
  }), 0.03, 0.25);
}

export function ente(r: Zufall): Welle {
  const x = leer(1.3);
  const h = zwischen(r, 0.9, 1.12);
  const rufe = 2 + Math.floor(r() * 3);
  for (let i = 0; i < rufe; i++) {
    const d = zwischen(r, 0.13, 0.17);
    dazu(x, stimme(r, {
      dauer: d, hz: linie([0, 250 * h], [0.03, 290 * h], [d, 205 * h]), guete: 5, rau: 0.35, atem: 0.2, huelle: linie([0, 0], [0.012, 1], [d * 0.6, 0.7], [d, 0]),
      formanten: [[linie([0, 900], [d, 1250]), 1], [linie([0, 2100], [d, 2500]), 0.8]],
    }), i * 0.235, 1 - i * 0.16);
  }
  return auslaufen(x);
}

export function hund(r: Zufall): Welle {
  const x = leer(0.95);
  const h = zwischen(r, 0.9, 1.12);
  const rufe = r() > 0.5 ? [0, 0.3] : [0, 0.26, 0.55];
  for (const ab of rufe) {
    const d = zwischen(r, 0.13, 0.17);
    dazu(x, stimme(r, {
      dauer: d, hz: linie([0, 300 * h], [d * 0.3, 560 * h], [d, 270 * h]), guete: 3, rau: 0.4, atem: 0.35, huelle: linie([0, 0], [0.01, 1], [d * 0.45, 0.75], [d, 0]),
      formanten: [[linie([0, 600], [d * 0.35, 980], [d, 620]), 1.1], [linie([0, 1300], [d * 0.35, 1900], [d, 1300]), 0.8]],
    }), ab, zwischen(r, 0.85, 1));
    dazu(x, fall(0.08, 220, 120, 0.02, 0.025), ab, 0.35);
  }
  return inDerFerne(saettigen(auslaufen(x), 1.3), 0.03, 0.25);
}

export function huhn(r: Zufall): Welle {
  const x = leer(1.7);
  let t = 0;
  const kurz = 3 + Math.floor(r() * 3);
  for (let i = 0; i <= kurz; i++) {
    const lang = i === kurz && r() > 0.35;
    const d = lang ? 0.38 : zwischen(r, 0.055, 0.08);
    dazu(x, stimme(r, {
      dauer: d, hz: lang ? linie([0, 420], [0.1, 640], [d, 500]) : linie([0, 430], [d, 330]), guete: 4, rau: 0.3, atem: 0.15, huelle: linie([0, 0], [0.01, 1], [d * 0.6, 0.7], [d, 0]),
      formanten: [[fest(1050), 1], [fest(2300), 0.6]],
    }), t, lang ? 1 : 0.7);
    t += d + zwischen(r, 0.08, 0.17);
  }
  return auslaufen(x);
}

export function frosch(r: Zufall): Welle {
  const x = leer(1);
  for (const ab of [0, 0.42]) {
    for (let i = 0; i < 13; i++) {
      const f = 720 + i * 16;
      dazu(x, koerper(0.03, [[f, 0.6, 0.006], [f * 1.9, 0.4, 0.004]]), ab + i * zwischen(r, 0.0185, 0.0195), 0.35 + 0.65 * Math.sin((Math.PI * (i + 1)) / 14));
    }
  }
  return auslaufen(x);
}

export function platsch(r: Zufall): Welle {
  const x = leer(1.1);
  dazu(x, fall(0.12, 210, 90, 0.03, 0.035), 0, 0.9);
  dazu(x, rauschen(r, 0.7, { hz: (t) => 900 + 2600 * Math.exp(-t / 0.09), guete: 0.5, huelle: (t) => Math.min(1, t / 0.004) * (0.7 * Math.exp(-t / 0.05) + 0.3 * Math.exp(-t / 0.2)) }), 0, 1.1);
  for (let i = 0; i < 46; i++) {
    const t = 0.03 + 0.85 * r() ** 1.8;
    dazu(x, blase(r, 500, 2600), t, 0.5 * Math.exp(-t / 0.35) * (0.3 + 0.7 * r()));
  }
  return auslaufen(x, 0.1);
}

export const wind = (r: Zufall): Welle => {
  const d = 9;
  const [boe, farbe] = [schwanken(r, d, 0.42), schwanken(r, d, 0.3)];
  return schleife(d, (l) => {
    const x = rauschen(r, l, { hz: (t) => 420 * farbe(t % d), guete: 0.9, huelle: (t) => boe(t % d) });
    return dazu(x, rauschen(r, l, { hz: (t) => 1000 * farbe(t % d), guete: 0.7, huelle: (t) => 0.4 * boe(t % d) ** 2 }), 0);
  });
};

/** Blätterrauschen: Böen aus unzähligen kleinen Berührungen. */
export const blaetter = (r: Zufall): Welle => {
  const d = 9;
  const boe = schwanken(r, d, 0.45);
  const x = schleife(d, (l) => rauschen(r, l, { hz: 3000, guete: 0.45, huelle: (t) => 0.7 * boe(t % d) }));
  for (let i = 0; i < 900; i++) {
    const t = r() * d;
    dazu(x, rauschen(r, 0.02, { hz: hoehe(r, 2200, 6500), guete: 1.5, huelle: schlag(0.004, 0.002) }), t, 1.5 * r() ** 2 * boe(t) ** 2, true);
  }
  return x;
};

function gurgeln(r: Zufall, x: Welle, d: number, jeSekunde: number, von: number, bis: number, laut: number): void {
  for (let i = 0; i < d * jeSekunde; i++) dazu(x, blase(r, von, bis), r() * d, laut * (0.12 + 0.88 * r() ** 3), true);
}

export const fluss = (r: Zufall): Welle => {
  const d = 7;
  const m = schwanken(r, d, 0.18);
  const x = schleife(d, (l) => {
    const y = rauschen(r, l, { hz: 480, guete: 0.5, huelle: (t) => 0.42 * m(t % d) });
    return dazu(y, rauschen(r, l, { hz: 2300, guete: 0.5, huelle: (t) => 0.12 * m((t + 2) % d) }), 0);
  });
  gurgeln(r, x, d, 150, 320, 1500, 0.7);
  return x;
};

export const brunnen = (r: Zufall): Welle => {
  const d = 5;
  const m = schwanken(r, d, 0.12, [2, 3, 7]);
  const x = schleife(d, (l) => {
    const y = rauschen(r, l, { hz: 3600, guete: 0.5, huelle: (t) => 0.3 * m(t % d) });
    return dazu(y, rauschen(r, l, { hz: 900, guete: 0.6, huelle: () => 0.2 }), 0);
  });
  gurgeln(r, x, d, 330, 750, 3600, 0.75);
  return x;
};

/** Wellen am Seeufer: Anrollen, Brechen, Zurückziehen. */
export const wellen = (r: Zufall): Welle => {
  const d = 13;
  const x = schleife(d, (l) => rauschen(r, l, { hz: 380, guete: 0.5, huelle: () => 0.12 }));
  for (const [ab, laut] of [[0.4, 1], [4.6, 0.75], [8.5, 0.95]] as const) {
    const kraft = linie([0, 0], [1.3, 0.45], [1.7, 1], [2.3, 0.55], [4, 0]);
    dazu(x, rauschen(r, 4, { hz: linie([0, 420], [1.6, 1500], [2.2, 2400], [4, 3200]), guete: 0.5, huelle: (t) => kraft(t) * 0.75 }), ab, laut, true);
    for (let i = 0; i < 90; i++) dazu(x, blase(r, 700, 2800), ab + 1.6 + 2 * r() ** 1.4, laut * 0.22 * r(), true);
  }
  return x;
};
