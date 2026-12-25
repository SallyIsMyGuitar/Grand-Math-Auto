// TO-4: Menschen und Orte: Stimmengewirr, Fußball, Kirche, Baustelle, Bahn und Hafen.

import { Filter, RATE } from '../klangerzeuger';
import { auslaufen, bogen, dazu, fall, filtern, imRaum, inDerFerne, koerper, leer, linie, pfiff, rauschen, saettigen, schlag, schleife, stimme, TAU, wahl, zwischen, type Stereo, type Welle, type Zufall } from './werkzeug';

/** Selbstlaute: die ersten beiden Resonanzen des Mundraums. */
const LAUTE = [[730, 1150], [570, 1750], [420, 2050], [310, 2200], [520, 900], [360, 780], [560, 1450]] as const;

/** Stimmengewirr: einzelne Sprechende mit Silben und Pausen, ohne verständliche Wörter (Z67). */
export function menge(r: Zufall): Welle {
  const d = 8;
  const x = leer(d);
  for (let p = 0; p < 15; p++) {
    const grund = p % 2 ? zwischen(r, 175, 250) : zwischen(r, 98, 140);
    const entfernung = zwischen(r, 0.35, 1);
    let t = r() * 1.5;
    while (t < d - 0.6) {
      const silben = 3 + Math.floor(r() * 7);
      let hz = grund * zwischen(r, 1.05, 1.3);
      for (let s = 0; s < silben; s++) {
        const dauer = zwischen(r, 0.11, 0.24);
        const [f1, f2] = wahl(r, LAUTE);
        const [g1, g2] = wahl(r, LAUTE);
        const nach = hz * zwischen(r, 0.88, 1.08);
        dazu(x, stimme(r, {
          dauer, hz: linie([0, hz], [dauer, nach]), guete: 5, rau: 0.12, atem: 0.06, huelle: bogen(dauer, 0.7),
          formanten: [[linie([0, f1], [dauer, g1]), 1], [linie([0, f2], [dauer, g2]), 0.5]],
        }), t, entfernung * zwischen(r, 0.5, 1), true);
        if (r() > 0.65) dazu(x, rauschen(r, 0.05, { hz: zwischen(r, 3200, 5200), guete: 1, huelle: bogen(0.05) }), t + dauer * 0.9, entfernung * 0.12, true);
        t += dauer * zwischen(r, 0.85, 1.15);
        hz = Math.max(grund * 0.85, nach);
      }
      t += zwischen(r, 0.4, 2.2);
    }
  }
  // Etwas Raum und Dämpfung: Das Gewirr bleibt im Hintergrund. Der Nachklang läuft über die Naht.
  const { links } = imRaum(filtern(x, 'tief', 2600), 0.05, 0.6);
  const aus = links.slice(0, x.length);
  for (let i = x.length; i < links.length; i++) aus[i - x.length]! += links[i]!;
  return aus;
}

export function ball(r: Zufall): Welle {
  const x = leer(0.2);
  const h = zwischen(r, 0.92, 1.1);
  dazu(x, fall(0.16, 330 * h, 135 * h, 0.018, 0.034), 0, 1);
  dazu(x, koerper(0.08, [[430 * h, 0.35, 0.014], [760 * h, 0.18, 0.008]]), 0);
  dazu(x, rauschen(r, 0.03, { hz: 1700, huelle: schlag(0.004) }), 0, 0.8);
  return auslaufen(x);
}

/** Tor: Pfiff, Jubel und Klatschen. */
export function jubel(r: Zufall): Stereo {
  const seite = (): Welle => {
    const x = leer(2.9);
    for (let p = 0; p < 16; p++) {
      const d = zwischen(r, 1, 2);
      const hz = p % 2 ? zwischen(r, 260, 420) : zwischen(r, 150, 230);
      const [f1, f2] = p % 3 ? LAUTE[0]! : LAUTE[4]!;
      dazu(x, stimme(r, {
        dauer: d, hz: linie([0, hz * 0.8], [d * 0.25, hz * 1.2], [d, hz * 0.85]), guete: 4, rau: 0.3, atem: 0.25, huelle: linie([0, 0], [0.12, 0.8], [d * 0.35, 1], [d, 0]),
        formanten: [[() => f1, 1], [() => f2, 0.7], [() => 2700, 0.25]],
      }), 0.12 + r() * 0.35, zwischen(r, 0.5, 1));
    }
    for (let i = 0; i < 150; i++) {
      const t = 0.5 + 2.2 * r();
      dazu(x, rauschen(r, 0.03, { hz: zwischen(r, 1000, 2100), guete: 1.2, huelle: schlag(0.006) }), t, 1.1 * Math.sin((Math.PI * (t - 0.4)) / 2.4) * r());
    }
    return x;
  };
  const [links, rechts] = [seite(), seite()];
  const pfeife = pfiff(0.42, (t) => 2900 + 130 * Math.sin(TAU * 34 * t), (t) => bogen(0.42, 0.25)(t) * (0.75 + 0.25 * Math.sin(TAU * 34 * t)), 0.2);
  dazu(links, pfeife, 0, 1.6);
  dazu(rechts, pfeife, 0, 1.6);
  return imRaum({ links: auslaufen(links, 0.4), rechts: auslaufen(rechts, 0.4) }, 0.04, 0.4);
}

/** Kirchenglocke mit Schlagton, Terz und tiefem Summton. */
export function glocke(): Welle {
  const f = 311;
  const x = koerper(5.2, [
    [f * 0.5, 0.42, 2.6], [f, 0.5, 1.6], [f * 1.003, 0.25, 1.5], [f * 1.19, 0.42, 1.3], [f * 1.5, 0.22, 0.8], [f * 2, 0.5, 0.75], [f * 2.51, 0.2, 0.4], [f * 2.66, 0.18, 0.36], [f * 3.01, 0.2, 0.28],
    [f * 4.17, 0.14, 0.16], [f * 5.43, 0.1, 0.09], [f * 6.8, 0.06, 0.05],
  ]);
  return auslaufen(x, 1.2);
}

export function hammer(r: Zufall): Welle {
  const x = leer(1.5);
  const f = zwischen(r, 1180, 1420);
  const schlaege = 2 + Math.floor(r() * 3);
  for (let i = 0; i < schlaege; i++) {
    const t = i * 0.36 + r() * 0.03;
    const laut = zwischen(r, 0.75, 1);
    dazu(x, koerper(0.35, [[f, 0.4, 0.06], [f * 1.58, 0.3, 0.045], [f * 2.63, 0.24, 0.03], [f * 3.9, 0.12, 0.018], [290, 0.5, 0.014]]), t, laut);
    dazu(x, rauschen(r, 0.02, { hz: 3000, huelle: schlag(0.0025) }), t, laut * 0.8);
  }
  return inDerFerne(auslaufen(x, 0.1), 0.05, 0.4);
}

/** Zweiklanghorn der Bahn: tief – hoch. */
export function zughorn(): Welle {
  const x = leer(1.7);
  for (const [ab, d, hz] of [[0, 0.62, 370], [0.7, 0.85, 622]] as const) {
    const y = leer(d);
    const f = new Filter(1400, 0.9);
    for (let i = 0; i < y.length; i++) {
      const t = i / RATE;
      const h = hz * (1 - 0.03 * Math.exp(-t / 0.05));
      const q = Math.tanh(3 * Math.sin(TAU * h * t) + 0.8 * Math.sin(2 * TAU * h * t + 0.5)) + 0.4 * Math.sin(3.01 * TAU * h * t);
      f.schritt(q);
      y[i] = (f.tief + 0.6 * f.band) * Math.min(1, t / 0.05) * Math.min(1, (d - t) / 0.12);
    }
    dazu(x, y, ab);
  }
  return inDerFerne(x, 0.09, 1.1);
}

/** Läutewerk am Bahnübergang: zwei Schläge. */
export function warnglocke(): Welle {
  const x = leer(1.1);
  for (const [t, laut] of [[0, 1], [0.5, 0.92]] as const) {
    dazu(x, koerper(0.6, [[1046, 0.5, 0.17], [1052, 0.3, 0.15], [2510, 0.28, 0.07], [4300, 0.14, 0.03]]), t, laut);
  }
  return auslaufen(x, 0.08);
}

export function schiffshorn(): Welle {
  const d = 1.7;
  const x = leer(d);
  const f = new Filter(620, 0.9);
  for (let i = 0; i < x.length; i++) {
    const t = i / RATE;
    const q = Math.tanh(2.8 * Math.sin(TAU * 147 * t) + Math.sin(TAU * 294 * t + 0.4)) + 0.8 * Math.tanh(2 * Math.sin(TAU * 185 * t));
    f.schritt(q);
    x[i] = (f.tief + 0.5 * f.band) * Math.min(1, t / 0.09) * Math.min(1, (d - t) / 0.25) * (0.94 + 0.06 * Math.sin(TAU * 21 * t));
  }
  return inDerFerne(saettigen(x, 1.2), 0.09, 1.2);
}

/** Hau den Lukas: Hammerschlag, der Schlitten steigt, die Glocke klingt. */
export function lukas(r: Zufall): Welle {
  const x = leer(1.8);
  dazu(x, fall(0.25, 150, 60, 0.03, 0.06), 0, 1.3);
  dazu(x, rauschen(r, 0.04, { hz: 700, huelle: schlag(0.008) }), 0, 1);
  dazu(x, rauschen(r, 0.34, { hz: linie([0, 700], [0.34, 2400]), guete: 2, huelle: bogen(0.34) }), 0.06, 0.25);
  dazu(x, koerper(1.3, [[1568, 0.45, 0.4], [1580, 0.25, 0.35], [4230, 0.22, 0.12], [7900, 0.08, 0.04]]), 0.42, 0.9);
  return auslaufen(x, 0.15);
}

/** Zug: Rollen auf der Schiene und die Doppelschläge der Schienenstöße. */
export function zug(r: Zufall): Welle {
  const d = 2.4;
  const x = schleife(d, (l) => {
    const y = rauschen(r, l, { hz: 230, guete: 0.6, huelle: () => 1 });
    dazu(y, rauschen(r, l, { hz: 1100, guete: 0.5, huelle: () => 0.32 }), 0);
    return dazu(y, rauschen(r, l, { hz: 3900, guete: 1.2, huelle: () => 0.07 }), 0);
  });
  for (let i = 0; i < 4; i++) {
    for (const [t, laut] of [[0, 1], [0.1, 0.8]] as const) {
      const y = koerper(0.12, [[210, 0.9, 0.025], [470, 0.6, 0.016], [980, 0.35, 0.01], [2100, 0.16, 0.006]]);
      dazu(y, rauschen(r, 0.03, { hz: 1500, huelle: schlag(0.005) }), 0, 0.7);
      dazu(x, y, i * 0.6 + t, 1.3 * laut * zwischen(r, 0.85, 1), true);
    }
  }
  return x;
}
