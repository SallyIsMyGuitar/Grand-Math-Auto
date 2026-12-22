// M05-FIG-03: Kreislinie, Mittelpunkt, Radius, Durchmesser, Kreisfläche und Kreissektor (GW5-27, Herr Winkel).
// LehrplanPLUS Realschule 5, Lernbereich 3. Keine Kreisberechnung (Umfang/Fläche erst in späteren Jahrgangsstufen).
//
// Niveau 1: Durchmesser aus dem Radius bzw. Radius aus dem Durchmesser.
// Niveau 2: markiertes Element benennen (Radius, Durchmesser, Kreissektor, Kreisfläche); Sachaufgabe zu r und d.
// Niveau 3: Länge einer Reihe sich berührender gleich großer Kreise; Abstand der Mittelpunkte zweier sich berührender Kreise.

import type { RandomSource } from '../random';
import type { ZwDraft } from './zwHelpers';
import { mul } from '../rational';
import { maszzahlKatex, maszzahlText } from '../units';
import { bruch, optionen, punkt, satz, skizze, zwGenerator } from './zwHelpers';

const GENERATOR_ID = 'M05-FIG-03';

function rd(rand: RandomSource): ZwDraft {
  const gesuchtD = rand.bool();
  // Halbe Zentimeter: ungerade Durchmesser und Radien in Kommaschreibweise kommen vor (AN-E5).
  const radius = bruch(rand.int(5, 40), 2);
  const durchmesser = mul(radius, bruch(2, 1));
  const [r, d] = [maszzahlText(radius), maszzahlText(durchmesser)];
  const [rTex, dTex] = [maszzahlKatex(radius), maszzahlKatex(durchmesser)];
  const w = (rand.int(0, 7) * 45 * Math.PI) / 180;
  const A = punkt('A', 4 * Math.cos(w), 4 * Math.sin(w));
  const B = punkt('B', -4 * Math.cos(w), -4 * Math.sin(w));
  const M = punkt('M', 0, 0);
  const figure = gesuchtD
    ? skizze({ punkte: [M, A], kreise: [{ mittelpunkt: 'M', radius: 4, flaeche: false }], linien: [{ von: 'M', bis: 'A', art: 'strecke', name: null, stil: 'markiert' }], streckenText: [{ von: 'M', bis: 'A', text: `r = ${r} cm` }] })
    : skizze({ punkte: [M, A, B], kreise: [{ mittelpunkt: 'M', radius: 4, flaeche: false }], linien: [{ von: 'A', bis: 'B', art: 'strecke', name: null, stil: 'markiert' }], streckenText: [{ von: 'M', bis: 'A', text: `d = ${d} cm` }] });
  return {
    variant: gesuchtD ? 'durchmesser' : 'radius',
    params: { r: radius, gesuchtD, w: Math.round((w * 180) / Math.PI) },
    prompt: gesuchtD ? `Ein Kreis hat den Radius r = ${r} cm. Berechne den Durchmesser d. Gib das Ergebnis in cm an.` : `Ein Kreis hat den Durchmesser d = ${d} cm. Berechne den Radius r. Gib das Ergebnis in cm an.`,
    figure,
    antwort: { art: 'dezimal', wert: gesuchtD ? durchmesser : radius },
    hint1: { text: 'Der Durchmesser geht durch den Mittelpunkt M und verbindet zwei Punkte der Kreislinie. Er besteht aus zwei Radien.', formula: null },
    hint2: { text: gesuchtD ? 'Verdopple den Radius.' : 'Halbiere den Durchmesser.', formula: 'd = 2 \\cdot r' },
    solution: gesuchtD
      ? [{ text: 'Durchmesser:', formula: `d = 2 \\cdot ${rTex}\\,\\text{cm} = ${dTex}\\,\\text{cm}` }, satz(`Der Durchmesser beträgt ${d} cm.`)]
      : [{ text: 'Radius:', formula: `r = ${dTex}\\,\\text{cm} : 2 = ${rTex}\\,\\text{cm}` }, satz(`Der Radius beträgt ${r} cm.`)],
  };
}

const BEGRIFFE = ['Radius', 'Durchmesser', 'Kreissektor', 'Kreisfläche'] as const;

function begriff(rand: RandomSource): ZwDraft {
  const b = rand.pick(BEGRIFFE);
  const w = rand.int(0, 7) * 45;
  const rad = (w * Math.PI) / 180;
  const M = punkt('M', 0, 0);
  const A = punkt('A', 4 * Math.cos(rad), 4 * Math.sin(rad), false);
  const B = punkt('B', -4 * Math.cos(rad), -4 * Math.sin(rad), false);
  const breite = rand.pick([60, 90, 120]);
  const figure =
    b === 'Radius'
      ? skizze({ punkte: [M, A], kreise: [{ mittelpunkt: 'M', radius: 4, flaeche: false }], linien: [{ von: 'M', bis: 'A', art: 'strecke', name: null, stil: 'markiert' }] })
      : b === 'Durchmesser'
        ? skizze({ punkte: [M, A, B], kreise: [{ mittelpunkt: 'M', radius: 4, flaeche: false }], linien: [{ von: 'A', bis: 'B', art: 'strecke', name: null, stil: 'markiert' }] })
        : b === 'Kreissektor'
          ? skizze({ punkte: [M], kreise: [{ mittelpunkt: 'M', radius: 4, flaeche: false }], boegen: [{ mittelpunkt: 'M', radius: 4, vonGrad: w, bisGrad: w + breite, art: 'sektor' }] })
          : skizze({ punkte: [M], kreise: [{ mittelpunkt: 'M', radius: 4, flaeche: true }] });
  const erkl: Record<(typeof BEGRIFFE)[number], string> = {
    Radius: 'Ein Radius verbindet den Mittelpunkt M mit einem Punkt der Kreislinie.',
    Durchmesser: 'Ein Durchmesser verbindet zwei Punkte der Kreislinie und geht durch den Mittelpunkt M.',
    Kreissektor: 'Ein Kreissektor ist ein „Tortenstück“ des Kreises: Er wird von zwei Radien und einem Bogen der Kreislinie begrenzt.',
    Kreisfläche: 'Die Kreisfläche ist die ganze Fläche, die von der Kreislinie umschlossen wird.',
  };
  return {
    variant: 'begriff',
    params: { begriff: b, w, breite: b === 'Kreissektor' ? breite : 0 },
    prompt: 'Wähle aus: Wie heißt das farbig hervorgehobene Element des Kreises mit dem Mittelpunkt M?',
    figure,
    antwort: { art: 'auswahl', optionen: optionen(b, BEGRIFFE.filter((x) => x !== b)) },
    hint1: { text: 'Achte darauf, ob eine Linie oder eine Fläche hervorgehoben ist.', formula: null },
    hint2: { text: b === 'Radius' || b === 'Durchmesser' ? 'Prüfe, ob die Linie durch den Mittelpunkt hindurchgeht oder am Mittelpunkt endet.' : 'Prüfe, ob der ganze Kreis oder nur ein Teil davon gefärbt ist.', formula: null },
    solution: [satz(erkl[b]), satz(`Das hervorgehobene Element ist ${b === 'Kreisfläche' || b === 'Kreissektor' ? (b === 'Kreisfläche' ? 'die Kreisfläche' : 'ein Kreissektor') : `ein ${b}`}.`)],
  };
}

/** Radien in Zehntel (Meter) bzw. halben Zentimetern. */
const SACH = [
  { was: 'Ein rundes Beet', einheit: 'm', nenner: 10, r: [12, 58] },
  { was: 'Ein runder Tisch', einheit: 'cm', nenner: 2, r: [81, 139] },
  { was: 'Ein Riesenrad', einheit: 'm', nenner: 10, r: [105, 295] },
  { was: 'Eine Pizza', einheit: 'cm', nenner: 2, r: [25, 39] },
  { was: 'Ein Kreisverkehr', einheit: 'm', nenner: 10, r: [105, 245] },
] as const;

function sach(rand: RandomSource): ZwDraft {
  const k = rand.pick(SACH);
  const zaehler = rand.int(k.r[0], k.r[1]);
  const radius = bruch(zaehler % k.nenner === 0 ? zaehler + 1 : zaehler, k.nenner);
  const durchmesser = mul(radius, bruch(2, 1));
  const [r, d] = [maszzahlText(radius), maszzahlText(durchmesser)];
  const [rTex, dTex] = [maszzahlKatex(radius), maszzahlKatex(durchmesser)];
  const gesuchtD = rand.bool();
  return {
    variant: 'sachaufgabe',
    params: { was: k.was, r: radius, gesuchtD },
    prompt: gesuchtD
      ? `${k.was} hat einen Radius von ${r} ${k.einheit}. Wie groß ist der Durchmesser? Gib das Ergebnis in ${k.einheit} an.`
      : `${k.was} hat einen Durchmesser von ${d} ${k.einheit}. Wie groß ist der Radius? Gib das Ergebnis in ${k.einheit} an.`,
    antwort: { art: 'dezimal', wert: gesuchtD ? durchmesser : radius },
    hint1: { text: 'Der Durchmesser ist doppelt so lang wie der Radius.', formula: 'd = 2 \\cdot r' },
    hint2: { text: gesuchtD ? 'Verdopple den Radius.' : 'Halbiere den Durchmesser.', formula: null },
    solution: gesuchtD
      ? [{ text: 'Durchmesser:', formula: `d = 2 \\cdot ${rTex}\\,\\text{${k.einheit}} = ${dTex}\\,\\text{${k.einheit}}` }, satz(`Der Durchmesser beträgt ${d} ${k.einheit}.`)]
      : [{ text: 'Radius:', formula: `r = ${dTex}\\,\\text{${k.einheit}} : 2 = ${rTex}\\,\\text{${k.einheit}}` }, satz(`Der Radius beträgt ${r} ${k.einheit}.`)],
  };
}

function reihe(rand: RandomSource): ZwDraft {
  const n = rand.int(3, 8);
  const r = rand.int(1, 9);
  const mitRadius = rand.bool();
  const punkte = Array.from({ length: n }, (_, i) => punkt(`M${i + 1}`, 2 * r * i, 0, false));
  const figure = skizze({ punkte, kreise: punkte.map((p) => ({ mittelpunkt: p.name, radius: r, flaeche: false })) });
  const L = 2 * r * n;
  return {
    variant: 'reihe',
    params: { n, r, mitRadius },
    prompt: `${n} gleich große runde Holzscheiben liegen in einer geraden Reihe nebeneinander und berühren sich. ${mitRadius ? `Jede Scheibe hat den Radius ${r} cm.` : `Jede Scheibe hat den Durchmesser ${2 * r} cm.`} Wie lang ist die Reihe? Gib das Ergebnis in cm an.`,
    figure,
    antwort: { art: 'zahl', wert: L },
    hint1: { text: 'Die Länge der Reihe setzt sich aus den Durchmessern aller Scheiben zusammen.', formula: null },
    hint2: { text: mitRadius ? `Bestimme zuerst den Durchmesser einer Scheibe: d = 2 · ${r} cm.` : `Multipliziere den Durchmesser mit der Anzahl der Scheiben.`, formula: null },
    solution: [
      ...(mitRadius ? [{ text: 'Durchmesser einer Scheibe:', formula: `d = 2 \\cdot ${r}\\,\\text{cm} = ${2 * r}\\,\\text{cm}` }] : []),
      { text: 'Länge der Reihe:', formula: `${n} \\cdot ${2 * r}\\,\\text{cm} = ${L}\\,\\text{cm}` },
      satz(`Die Reihe ist ${L} cm lang.`),
    ],
  };
}

function beruehrend(rand: RandomSource): ZwDraft {
  const r1 = rand.int(2, 6);
  let r2 = rand.int(1, 5);
  if (r2 === r1) r2 += 1;
  const mitD = rand.bool();
  const figure = skizze({
    punkte: [punkt('M₁', 0, 0), punkt('M₂', r1 + r2, 0)],
    kreise: [{ mittelpunkt: 'M₁', radius: r1, flaeche: false }, { mittelpunkt: 'M₂', radius: r2, flaeche: false }],
    linien: [{ von: 'M₁', bis: 'M₂', art: 'strecke', name: null, stil: 'hilfslinie' }],
  });
  const ang1 = mitD ? `Durchmesser ${2 * r1} cm` : `Radius ${r1} cm`;
  return {
    variant: 'mittelpunktabstand',
    params: { r1, r2, mitD },
    prompt: `Zwei Kreise berühren sich von außen. Der erste Kreis hat den ${ang1}, der zweite den Radius ${r2} cm. Wie weit sind die Mittelpunkte M₁ und M₂ voneinander entfernt? Gib das Ergebnis in cm an.`,
    figure,
    antwort: { art: 'zahl', wert: r1 + r2 },
    hint1: { text: 'Die Verbindungsstrecke der Mittelpunkte geht durch den Berührpunkt.', formula: null },
    hint2: { text: `Sie besteht aus dem Radius des ersten und dem Radius des zweiten Kreises.${mitD ? ' Bestimme zuerst den Radius des ersten Kreises.' : ''}`, formula: null },
    solution: [
      ...(mitD ? [{ text: 'Radius des ersten Kreises:', formula: `r_1 = ${2 * r1}\\,\\text{cm} : 2 = ${r1}\\,\\text{cm}` }] : []),
      { text: 'Abstand der Mittelpunkte:', formula: `${r1}\\,\\text{cm} + ${r2}\\,\\text{cm} = ${r1 + r2}\\,\\text{cm}` },
      satz(`Die Mittelpunkte sind ${r1 + r2} cm voneinander entfernt.`),
    ],
  };
}

export const fig03 = zwGenerator(GENERATOR_ID, 'RS-M5-LB3', 5, [
  (r) => rd(r),
  (r) => (r.bool() ? begriff(r) : sach(r)),
  (r) => (r.bool() ? reihe(r) : beruehrend(r)),
]);
