// TO-4: Schritte je Untergrund und Türen. Jeder Schritt besteht aus Ferse und Abrollen; jede Fassung ist etwas anders.

import { auslaufen, dazu, fall, hoehe, koerper, leer, rauschen, schlag, zwischen, type Welle, type Zufall } from './werkzeug';

/** Viele kleine Körner (Steinchen, Halme, Blätter), dichter am Anfang eines Tritts. */
function koerner(r: Zufall, x: Welle, anzahl: number, von: number, bis: number, korn: () => Welle, laut: number): void {
  for (let i = 0; i < anzahl; i++) dazu(x, korn(), von + (bis - von) * r() ** 1.5, laut * (0.25 + 0.75 * r() ** 2));
}

export function schrittStein(r: Zufall): Welle {
  const x = leer(0.17);
  const h = zwischen(r, 0.9, 1.12);
  dazu(x, koerper(0.07, [[165 * h, 0.55, 0.014], [340 * h, 0.4, 0.01], [820 * h, 0.22, 0.006], [1650 * h, 0.12, 0.004]]), 0, 1);
  dazu(x, rauschen(r, 0.03, { hz: 2100 * h, huelle: schlag(0.0045) }), 0, 0.9);
  const ab = zwischen(r, 0.05, 0.07);
  dazu(x, rauschen(r, 0.07, { hz: (t) => 2600 * h + 9000 * t, guete: 0.6, huelle: schlag(0.016, 0.006) }), ab, zwischen(r, 0.22, 0.36));
  dazu(x, koerper(0.04, [[260 * h, 0.25, 0.01], [560 * h, 0.15, 0.007]]), ab, 0.7);
  return auslaufen(x);
}

export function schrittHolz(r: Zufall): Welle {
  const x = leer(0.22);
  const h = zwischen(r, 0.9, 1.12);
  const brett = (laut: number): Welle => koerper(0.16, [[172 * h, 0.7 * laut, 0.034], [298 * h, 0.5 * laut, 0.024], [455 * h, 0.34 * laut, 0.017], [760 * h, 0.2 * laut, 0.01], [1240 * h, 0.1 * laut, 0.006]]);
  dazu(x, brett(1), 0);
  dazu(x, rauschen(r, 0.02, { hz: 1500, huelle: schlag(0.003) }), 0, 0.5);
  const ab = zwischen(r, 0.055, 0.075);
  dazu(x, brett(0.35), ab);
  dazu(x, rauschen(r, 0.04, { hz: 1900, huelle: schlag(0.01, 0.004) }), ab, 0.16);
  return auslaufen(x);
}

export function schrittGras(r: Zufall): Welle {
  const x = leer(0.24);
  dazu(x, fall(0.08, 150, 85, 0.02, 0.022), 0, 0.4);
  dazu(x, rauschen(r, 0.13, { hz: 1500, guete: 0.5, huelle: schlag(0.03, 0.012) }), 0, 0.35);
  const halm = (): Welle => rauschen(r, 0.022, { hz: hoehe(r, 2600, 7000), guete: 1.2, huelle: schlag(0.005, 0.0025) });
  koerner(r, x, 26, 0, 0.09, halm, 0.6);
  koerner(r, x, 16, 0.08, 0.19, halm, 0.4);
  return auslaufen(x, 0.03);
}

export function schrittLaub(r: Zufall): Welle {
  const x = leer(0.28);
  dazu(x, fall(0.08, 140, 80, 0.02, 0.025), 0, 0.35);
  const blatt = (): Welle => {
    const y = rauschen(r, 0.03, { hz: hoehe(r, 1500, 5200), guete: 1.6, huelle: schlag(zwischen(r, 0.002, 0.008), 0.0008) });
    return dazu(y, koerper(0.012, [[hoehe(r, 1100, 3800), 0.35, 0.002]]), 0);
  };
  koerner(r, x, 30, 0, 0.12, blatt, 0.8);
  koerner(r, x, 18, 0.1, 0.23, blatt, 0.5);
  return auslaufen(x, 0.03);
}

export function schrittKies(r: Zufall): Welle {
  const x = leer(0.26);
  dazu(x, fall(0.07, 160, 95, 0.015, 0.018), 0, 0.45);
  const stein = (): Welle => {
    const f = hoehe(r, 1400, 5600);
    const y = koerper(0.02, [[f, 0.6, zwischen(r, 0.0012, 0.0035)], [f * 1.63, 0.35, 0.0014]]);
    return dazu(y, rauschen(r, 0.01, { hz: f, huelle: schlag(0.0016, 0.0003) }), 0, 0.8);
  };
  koerner(r, x, 34, 0, 0.1, stein, 0.9);
  koerner(r, x, 24, 0.08, 0.21, stein, 0.55);
  dazu(x, rauschen(r, 0.2, { hz: 3200, guete: 0.5, huelle: schlag(0.05, 0.01) }), 0, 0.14);
  return auslaufen(x, 0.03);
}

/** Klinke, Falle und Türblatt. */
function tuerblatt(r: Zufall, x: Welle, ab: number, h: number, laut: number): void {
  dazu(x, fall(0.2, 140 * h, 78 * h, 0.02, 0.05), ab, 0.8 * laut);
  dazu(x, koerper(0.22, [[196 * h, 0.5, 0.045], [322 * h, 0.4, 0.03], [545 * h, 0.25, 0.018], [910 * h, 0.14, 0.01]]), ab, laut);
  dazu(x, rauschen(r, 0.05, { hz: 900 * h, huelle: schlag(0.009) }), ab, 0.7 * laut);
}
function klinke(r: Zufall, x: Welle, ab: number, laut: number): void {
  for (const [t, f] of [[0, 2350], [0.045, 1780]] as const) {
    dazu(x, koerper(0.06, [[f, 0.35, 0.007], [f * 1.52, 0.25, 0.005], [f * 2.31, 0.16, 0.003]]), ab + t, laut);
    dazu(x, rauschen(r, 0.015, { hz: 3600, huelle: schlag(0.0025) }), ab + t, laut * 0.6);
  }
}
/** Knarren der Angeln: Haften und Gleiten als Folge kleiner Stöße. */
function knarren(r: Zufall, x: Welle, ab: number, dauer: number, hz: number, laut: number): void {
  let t = 0;
  while (t < dauer) {
    const f = t / dauer;
    dazu(x, koerper(0.03, [[hz * (1 + 0.25 * f), 0.5, 0.006], [hz * 2.1, 0.3, 0.004], [hz * 3.4, 0.2, 0.003]]), ab + t, laut * Math.sin(Math.PI * f) * zwischen(r, 0.6, 1));
    t += zwischen(r, 0.011, 0.016) * (1.2 - 0.4 * f);
  }
}

export function tuer(r: Zufall): Welle {
  const x = leer(0.62);
  klinke(r, x, 0, 0.5);
  knarren(r, x, 0.09, 0.2, 620, 0.1);
  dazu(x, rauschen(r, 0.24, { hz: 480, guete: 0.6, huelle: (t) => Math.sin((Math.PI * t) / 0.24) }), 0.07, 0.16);
  tuerblatt(r, x, 0.33, zwischen(r, 0.95, 1.06), 0.9);
  klinke(r, x, 0.34, 0.25);
  return auslaufen(x);
}

/** Ladentür: Das Glöckchen über der Tür schwingt nach. */
export function tuerLaden(r: Zufall): Welle {
  const x = leer(1.25);
  klinke(r, x, 0, 0.35);
  for (const [t, laut, f] of [[0.07, 1, 1], [0.17, 0.55, 1.004], [0.26, 0.75, 0.998], [0.4, 0.3, 1.002]] as const) {
    const hz = 2090 * f;
    dazu(x, koerper(0.8, [[hz, 0.26, 0.24], [hz * 1.007, 0.16, 0.2], [hz * 2.74, 0.16, 0.09], [hz * 5.1, 0.06, 0.03]]), t, laut);
  }
  tuerblatt(r, x, 0.42, 1.12, 0.5);
  return auslaufen(x, 0.1);
}

/** Schwere Tür von Kirche, Burg oder Halle. */
export function tuerSchwer(r: Zufall): Welle {
  const x = leer(1.05);
  klinke(r, x, 0, 0.4);
  knarren(r, x, 0.1, 0.42, 330, 0.26);
  tuerblatt(r, x, 0.58, 0.68, 1.1);
  dazu(x, koerper(0.45, [[92, 0.5, 0.11], [148, 0.4, 0.08], [236, 0.25, 0.05]]), 0.58);
  klinke(r, x, 0.62, 0.3);
  return auslaufen(x);
}
