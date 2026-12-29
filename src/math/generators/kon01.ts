// M06-KON-01: Grundkonstruktionen mit Zirkel und Lineal – Mittelsenkrechte, Winkelhalbierende, Lot fällen,
// Senkrechte errichten (GW6-22, GW6-23, GW6-24, Herr Winkel). LehrplanPLUS Realschule 6, Lernbereich 2. Nach Z-E1 wird nicht im Spiel
// konstruiert: Konstruktionen werden erkannt, Schritte geordnet und Eigenschaften angewendet.
//
// Niveau 1: Konstruktion an den Kreisbögen erkennen; richtige Eigenschaft wählen.
// Niveau 2: nächsten Konstruktionsschritt wählen; Eigenschaft rechnerisch anwenden (Zahl).
// Niveau 3: Reihenfolge ungeordneter Konstruktionsschritte bestimmen.

import type { GeoPunkt, SkizzenBogen, SkizzenLinie, TabelleFigure } from '../types';
import type { RandomSource } from '../random';
import type { ZwDraft } from './zwHelpers';
import { optionen, punkt, satz, skizze, waehle, zwGenerator } from './zwHelpers';

const GENERATOR_ID = 'M06-KON-01';

export type Art = 'mittelsenkrechte' | 'winkelhalbierende' | 'lot' | 'senkrechte';
const ARTEN: readonly Art[] = ['mittelsenkrechte', 'winkelhalbierende', 'lot', 'senkrechte'];
const NAME: Record<Art, string> = {
  mittelsenkrechte: 'Mittelsenkrechte einer Strecke',
  winkelhalbierende: 'Winkelhalbierende eines Winkels',
  lot: 'Lot von einem Punkt auf eine Gerade (Lot fällen)',
  senkrechte: 'Senkrechte zu einer Geraden in einem ihrer Punkte (Senkrechte errichten)',
};
const PARTNER: Partial<Record<Art, Art>> = { lot: 'senkrechte', senkrechte: 'lot' };

const SCHRITTE: Record<Art, readonly string[]> = {
  mittelsenkrechte: [
    'Zeichne um A einen Kreisbogen, dessen Radius größer als die halbe Länge der Strecke von A nach B ist.',
    'Zeichne um B einen Kreisbogen mit demselben Radius.',
    'Markiere die beiden Schnittpunkte der Kreisbögen.',
    'Zeichne die Gerade durch die beiden Schnittpunkte.',
  ],
  winkelhalbierende: [
    'Zeichne um den Scheitel S einen Kreisbogen, der beide Schenkel schneidet.',
    'Markiere die Schnittpunkte X und Y dieses Kreisbogens mit den Schenkeln.',
    'Zeichne um X und um Y Kreisbögen mit gleichem Radius, die sich im Inneren des Winkels schneiden.',
    'Zeichne die Halbgerade von S durch den Schnittpunkt dieser Kreisbögen.',
  ],
  lot: [
    'Zeichne um P einen Kreisbogen, der die Gerade g in zwei Punkten X und Y schneidet.',
    'Zeichne um X und um Y Kreisbögen mit gleichem Radius, die sich auf der anderen Seite von g schneiden.',
    'Zeichne die Gerade durch P und den Schnittpunkt dieser Kreisbögen.',
  ],
  senkrechte: [
    'Zeichne um P auf g einen Kreisbogen, der g auf beiden Seiten von P in X und Y schneidet.',
    'Zeichne um X und um Y Kreisbögen mit gleichem, größerem Radius, die sich schneiden.',
    'Zeichne die Gerade durch P und den Schnittpunkt dieser Kreisbögen.',
  ],
};

/** Konstruktionsfigur in lokalen Koordinaten, um `dreh` Grad gedreht. */
export function konstruktion(art: Art, dreh: number, w: number) {
  const roh: [string, number, number, boolean][] = [];
  const boegen: SkizzenBogen[] = [];
  const linien: SkizzenLinie[] = [];
  const bogen = (m: string, r: number, mitte: number, halb = 18): void => {
    boegen.push({ mittelpunkt: m, radius: r, vonGrad: mitte - halb + dreh, bisGrad: mitte + halb + dreh, art: 'konstruktion' });
  };
  const deg = (y: number, x: number): number => (Math.atan2(y, x) * 180) / Math.PI;
  if (art === 'mittelsenkrechte') {
    const r = 3.5;
    const h = Math.sqrt(r * r - 2.5 * 2.5);
    roh.push(['A', -2.5, 0, true], ['B', 2.5, 0, true], ['S1', 0, h, false], ['S2', 0, -h, false], ['M1', 0, h + 1.2, false], ['M2', 0, -h - 1.2, false]);
    const a = deg(h, 2.5);
    bogen('A', r, a);
    bogen('A', r, -a);
    bogen('B', r, 180 - a);
    bogen('B', r, 180 + a);
    linien.push({ von: 'A', bis: 'B', art: 'strecke', name: null, stil: 'normal' }, { von: 'M1', bis: 'M2', art: 'gerade', name: null, stil: 'markiert' });
  } else if (art === 'winkelhalbierende') {
    const rad = (w * Math.PI) / 180;
    const k = 2.5;
    roh.push(['S', 0, 0, true], ['P1', 5, 0, false], ['P2', 5 * Math.cos(rad), 5 * Math.sin(rad), false], ['X', k, 0, false], ['Y', k * Math.cos(rad), k * Math.sin(rad), false]);
    roh.push(['T', k + k * Math.cos(rad), k * Math.sin(rad), false]);
    boegen.push({ mittelpunkt: 'S', radius: k, vonGrad: -8 + dreh, bisGrad: w + 8 + dreh, art: 'konstruktion' });
    bogen('X', k, w, 15);
    bogen('Y', k, 0, 15);
    linien.push(
      { von: 'S', bis: 'P1', art: 'halbgerade', name: null, stil: 'normal' },
      { von: 'S', bis: 'P2', art: 'halbgerade', name: null, stil: 'normal' },
      { von: 'S', bis: 'T', art: 'halbgerade', name: null, stil: 'markiert' },
    );
  } else if (art === 'lot') {
    const s7 = Math.sqrt(7);
    roh.push(['G1', -5, 0, false], ['G2', 5, 0, false], ['P', 0, 3, true], ['X', -s7, 0, false], ['Y', s7, 0, false], ['Q', 0, -3, false], ['L1', 0, 4, false]);
    boegen.push({ mittelpunkt: 'P', radius: 4, vonGrad: -140 + dreh, bisGrad: -40 + dreh, art: 'konstruktion' });
    bogen('X', 4, deg(-3, s7), 14);
    bogen('Y', 4, deg(-3, -s7), 14);
    linien.push({ von: 'G1', bis: 'G2', art: 'gerade', name: 'g', stil: 'normal' }, { von: 'L1', bis: 'Q', art: 'gerade', name: null, stil: 'markiert' });
  } else {
    const t = Math.sqrt(5);
    roh.push(['G1', -5, 0, false], ['G2', 5, 0, false], ['P', 0, 0, true], ['X', -2, 0, false], ['Y', 2, 0, false], ['T', 0, t, false], ['L1', 0, -1.5, false]);
    bogen('P', 2, 0, 14);
    bogen('P', 2, 180, 14);
    bogen('X', 3, deg(t, 2), 14);
    bogen('Y', 3, deg(t, -2), 14);
    linien.push({ von: 'G1', bis: 'G2', art: 'gerade', name: 'g', stil: 'normal' }, { von: 'L1', bis: 'T', art: 'gerade', name: null, stil: 'markiert' });
  }
  const d = (dreh * Math.PI) / 180;
  const punkte: GeoPunkt[] = roh.map(([n, x, y, b]) => punkt(n, x * Math.cos(d) - y * Math.sin(d), x * Math.sin(d) + y * Math.cos(d), b));
  return skizze({ punkte, linien, boegen });
}

function erkennen(rand: RandomSource): ZwDraft {
  const art = rand.pick(ARTEN);
  const dreh = rand.int(0, 11) * 30;
  const w = rand.int(10, 26) * 5;
  return {
    variant: 'erkennen',
    params: { art, dreh, w },
    prompt: 'Die Zeichnung zeigt eine Konstruktion mit Zirkel und Lineal. Welche Linie wurde konstruiert? Achte auf die hervorgehobene Linie und die Kreisbögen.',
    figure: konstruktion(art, dreh, w),
    antwort: { art: 'auswahl', optionen: optionen(NAME[art], ARTEN.filter((a) => a !== art).map((a) => NAME[a])) },
    hint1: { text: 'Schau, wo die Zirkelspitze eingestochen wurde: in zwei Endpunkten einer Strecke, im Scheitel eines Winkels oder in einem Punkt neben bzw. auf einer Geraden?', formula: null },
    hint2: { text: 'Liegt der Ausgangspunkt P auf der Geraden g, wurde eine Senkrechte errichtet; liegt er neben g, wurde ein Lot gefällt.', formula: null },
    solution: [satz(`Konstruiert wurde die ${NAME[art]}.`), satz(`Schritte: ${SCHRITTE[art].join(' ')}`)],
  };
}

const WAHR = [
  'Jeder Punkt der Mittelsenkrechten einer Strecke hat von den beiden Endpunkten den gleichen Abstand.',
  'Die Mittelsenkrechte einer Strecke steht senkrecht auf der Strecke und geht durch ihren Mittelpunkt.',
  'Jeder Punkt der Winkelhalbierenden hat von den beiden Schenkeln den gleichen Abstand.',
  'Die Winkelhalbierende teilt einen Winkel in zwei gleich große Teilwinkel.',
  'Das Lot von P auf g steht senkrecht auf g.',
  'Die Mittelsenkrechte einer Strecke ist eine Symmetrieachse dieser Strecke.',
  'Die Winkelhalbierende eines Winkels ist eine Symmetrieachse dieses Winkels.',
];
const FALSCH = [
  'Jeder Punkt der Mittelsenkrechten einer Strecke liegt auf der Strecke.',
  'Die Mittelsenkrechte einer Strecke ist parallel zur Strecke.',
  'Jeder Punkt der Winkelhalbierenden hat vom Scheitel den gleichen Abstand wie von den Schenkeln.',
  'Die Winkelhalbierende teilt jeden Winkel in einen spitzen und einen stumpfen Teilwinkel.',
  'Für die Mittelsenkrechte darf der Zirkelradius beliebig klein gewählt werden.',
  'Das Lot von P auf g ist parallel zu g.',
  'Beim Lotfällen sticht man den Zirkel nur in P ein.',
];

function eigenschaft(rand: RandomSource): ZwDraft {
  const r = rand.pick(WAHR);
  const f = waehle(rand, FALSCH, 3);
  return {
    variant: 'eigenschaft',
    params: { r: WAHR.indexOf(r), f: f.map((x) => FALSCH.indexOf(x)) },
    prompt: 'Wähle die Aussage aus, die immer stimmt.',
    antwort: { art: 'auswahl', optionen: optionen(r, f) },
    hint1: { text: 'Mittelsenkrechte und Winkelhalbierende sind Symmetrieachsen: der Strecke bzw. des Winkels.', formula: null },
    hint2: { text: 'Ein Lot und eine Senkrechte bilden mit der Geraden einen rechten Winkel.', formula: null },
    solution: [satz(`Richtig ist: ${r}`)],
  };
}

function naechsterSchritt(rand: RandomSource): ZwDraft {
  const art = rand.pick(ARTEN);
  const s = SCHRITTE[art];
  const k = rand.int(1, s.length - 1);
  const fremd = ARTEN.filter((a) => a !== art && a !== PARTNER[art]).flatMap((a) => SCHRITTE[a])
    // Bei der Winkelhalbierenden wären auch Bögen mit größerem Radius um X und Y richtig.
    .filter((t) => art !== 'winkelhalbierende' || !t.includes('Kreisbögen mit gleichem'));
  const kandidaten = [...s.slice(k + 1), ...fremd].filter((t, i, alle) => alle.indexOf(t) === i && !s.slice(0, k + 1).includes(t));
  const falsch = waehle(rand, kandidaten, 3);
  const tabelle: TabelleFigure = { kind: 'tabelle', spalten: ['Nr.', 'Bereits ausgeführt'], zeilen: s.slice(0, k).map((t, i) => [`${i + 1}.`, t]) };
  const ziel: Record<Art, string> = {
    mittelsenkrechte: 'die Mittelsenkrechte der Strecke von A nach B',
    winkelhalbierende: 'die Winkelhalbierende des Winkels mit Scheitel S',
    lot: 'das Lot vom Punkt P auf die Gerade g (P liegt nicht auf g)',
    senkrechte: 'die Senkrechte zur Geraden g im Punkt P (P liegt auf g)',
  };
  return {
    variant: 'naechster-schritt',
    params: { art, k, f: falsch },
    prompt: `Lena konstruiert ${ziel[art]}. Die Tabelle zeigt, was sie schon gemacht hat. Wähle den nächsten Schritt aus.`,
    figure: tabelle,
    antwort: { art: 'auswahl', optionen: optionen(s[k]!, falsch) },
    hint1: { text: 'Überlege, welches Ziel die Konstruktion hat und was dafür noch fehlt.', formula: null },
    hint2: { text: 'Ein Schritt darf nur Punkte verwenden, die schon konstruiert sind.', formula: null },
    solution: [satz(`Nächster Schritt: ${s[k]}`), satz(`Vollständige Konstruktion: ${s.join(' ')}`)],
  };
}

function anwenden(rand: RandomSource): ZwDraft {
  const fall = rand.pick(['mittelsenkrechte', 'winkel', 'abstand', 'lot'] as const);
  if (fall === 'mittelsenkrechte') {
    const a = rand.int(3, 25);
    return {
      variant: 'anwenden-mittelsenkrechte',
      params: { a },
      prompt: `Der Punkt P liegt auf der Mittelsenkrechten der Strecke von A nach B. P ist ${a} cm von A entfernt. Wie weit ist P von B entfernt? Gib das Ergebnis in cm an.`,
      antwort: { art: 'zahl', wert: a },
      hint1: { text: 'Die Mittelsenkrechte ist Symmetrieachse der Strecke: Die Spiegelung an ihr bildet A auf B ab.', formula: null },
      hint2: { text: 'Jeder Punkt der Mittelsenkrechten ist von A und B gleich weit entfernt.', formula: null },
      solution: [satz(`P ist von A und von B gleich weit entfernt, also ${a} cm von B.`)],
    };
  }
  if (fall === 'winkel') {
    const w = rand.int(10, 85) * 2;
    return {
      variant: 'anwenden-winkelhalbierende',
      params: { w },
      prompt: `Ein Winkel ist ${w}° groß. Seine Winkelhalbierende wird konstruiert. Wie groß ist jeder der beiden Teilwinkel? Gib das Ergebnis in Grad an.`,
      antwort: { art: 'zahl', wert: w / 2 },
      hint1: { text: 'Die Winkelhalbierende teilt den Winkel in zwei gleich große Teile.', formula: null },
      hint2: { text: `Rechne ${w}° : 2.`, formula: null },
      solution: [{ text: 'Teilwinkel:', formula: `${w}^\\circ : 2 = ${w / 2}^\\circ` }],
    };
  }
  if (fall === 'abstand') {
    const a = rand.int(2, 20);
    return {
      variant: 'anwenden-abstand',
      params: { a },
      prompt: `Der Punkt Q liegt auf der Winkelhalbierenden eines Winkels. Q hat vom ersten Schenkel den Abstand ${a} cm. Welchen Abstand hat Q vom zweiten Schenkel? Gib das Ergebnis in cm an.`,
      antwort: { art: 'zahl', wert: a },
      hint1: { text: 'Die Winkelhalbierende ist Symmetrieachse des Winkels; die Spiegelung an ihr vertauscht die beiden Schenkel.', formula: null },
      hint2: { text: 'Jeder Punkt der Winkelhalbierenden hat von beiden Schenkeln den gleichen Abstand.', formula: null },
      solution: [satz(`Q hat von beiden Schenkeln den gleichen Abstand, also ${a} cm.`)],
    };
  }
  // Eine zweite Gerade durch den Lotfußpunkt teilt den rechten Winkel zwischen Lot und g: Der rechte Winkel muss erkannt und benutzt werden.
  const w = rand.int(8, 82);
  return {
    variant: 'anwenden-lot',
    params: { w },
    prompt: `Vom Punkt P wird das Lot auf die Gerade g gefällt. F ist der Schnittpunkt des Lotes mit g (Lotfußpunkt). Eine Halbgerade h mit dem Anfangspunkt F teilt einen der Winkel zwischen dem Lot und der Geraden g in zwei Teilwinkel. Der Teilwinkel zwischen dem Lot und h ist ${w}° groß. Wie groß ist der Teilwinkel zwischen h und g? Gib das Ergebnis in Grad an.`,
    antwort: { art: 'zahl', wert: 90 - w },
    hint1: { text: 'Ein Lot steht senkrecht auf der Geraden. Fertige eine Skizze an.', formula: null },
    hint2: { text: 'Senkrecht bedeutet: Das Lot und die Gerade g bilden einen rechten Winkel. Beide Teilwinkel ergeben zusammen diesen rechten Winkel.', formula: null },
    solution: [satz('Das Lot steht senkrecht auf g. Der ganze Winkel ist also 90° groß.'), { text: 'Teilwinkel zwischen h und g:', formula: `90^\\circ - ${w}^\\circ = ${90 - w}^\\circ` }],
  };
}

function permutationen(n: number): number[][] {
  if (n === 1) return [[0]];
  return permutationen(n - 1).flatMap((p) => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]));
}

function reihenfolge(rand: RandomSource): ZwDraft {
  const art = rand.pick(['mittelsenkrechte', 'winkelhalbierende', 'lot', 'senkrechte'] as const);
  const s = SCHRITTE[art];
  const n = s.length;
  const buchst = 'ABCD'.slice(0, n).split('');
  // Darstellung: Schritt s[i] steht in Zeile `zeileVon[i]`.
  const zeileVon = waehle(rand, Array.from({ length: n }, (_, i) => i), n);
  // Bei der Mittelsenkrechten sind die ersten beiden Schritte vertauschbar.
  const gueltig = art === 'mittelsenkrechte' ? [[0, 1, 2, 3], [1, 0, 2, 3]] : [Array.from({ length: n }, (_, i) => i)];
  const alsText = (ordnung: number[]): string => ordnung.map((i) => buchst[zeileVon[i]!]!).join(', ');
  const istGueltig = (o: number[]): boolean => gueltig.some((g) => g.every((v, i) => v === o[i]));
  const falsch = waehle(rand, permutationen(n).filter((o) => !istGueltig(o)), 3).map(alsText);
  const richtig = alsText(gueltig[0]!);
  const zeilen = buchst.map((b, z) => [b, s[zeileVon.indexOf(z)]!]);
  const ziel: Record<typeof art, string> = {
    mittelsenkrechte: 'die Mittelsenkrechte der Strecke von A nach B',
    winkelhalbierende: 'die Winkelhalbierende eines Winkels mit Scheitel S',
    lot: 'das Lot vom Punkt P auf die Gerade g',
    senkrechte: 'die Senkrechte zur Geraden g im Punkt P auf g',
  };
  return {
    variant: 'reihenfolge',
    params: { art, zeileVon, f: falsch },
    prompt: `Die Schritte für ${ziel[art]} sind durcheinandergeraten. Wähle die richtige Reihenfolge aus.`,
    figure: { kind: 'tabelle', spalten: ['', 'Schritt'], zeilen },
    antwort: { art: 'auswahl', optionen: optionen(richtig, falsch) },
    hint1: { text: 'Am Anfang wird der Zirkel in einen gegebenen Punkt eingestochen; am Ende wird die gesuchte Linie gezeichnet.', formula: null },
    hint2: { text: 'Ein Schritt kann erst kommen, wenn alle Punkte, die er benutzt, schon konstruiert sind.', formula: null },
    solution: [satz(`Richtige Reihenfolge: ${richtig}.`), satz(`Vollständige Konstruktion: ${s.join(' ')}`), ...(art === 'mittelsenkrechte' ? [satz(`Die ersten beiden Schritte dürfen auch vertauscht werden (${alsText(gueltig[1]!)}); diese Reihenfolge steht nicht zur Auswahl.`)] : [])],
  };
}

export const kon01 = zwGenerator(GENERATOR_ID, 'RS-M6-LB2', 6, [
  (r) => (r.int(0, 2) > 0 ? erkennen(r) : eigenschaft(r)),
  (r) => (r.bool() ? naechsterSchritt(r) : anwenden(r)),
  (r) => reihenfolge(r),
]);
