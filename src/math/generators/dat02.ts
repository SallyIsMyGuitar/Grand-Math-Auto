// M05-DAT-02: Anteile im Kreisdiagramm ablesen und deuten (GW5-48, Frau Zufall).
// LehrplanPLUS Realschule 5, Lernbereich 6. Aufgabenformen nach E-05e (ablesen, auswerten; kein Diagrammeditor).
//
// Die Sektoren sind Vielfache von 1/D (D ∈ {2, 4, 8, 3, 6, 12}); gestrichelte Hilfsradien teilen den Kreis in D gleiche
// Teile, sodass jeder Anteil exakt abzählbar ist. Das Diagramm nennt nur die Kategorien, keine Anteile.
// Niveau 1: Anteil ablesen (D ∈ {2, 4, 3}); Anzahl aus Gesamtzahl (D ∈ {2, 4}).
// Niveau 2: Anzahl aus Gesamtzahl (D ∈ {6, 8, 12}); Anteil zweier Sektoren zusammen.
// Niveau 3: Gesamtzahl aus der Anzahl eines Sektors; Unterschied zweier Anzahlen.

import type { KreisdiagrammFigure, Rational } from '../types';
import type { RandomSource } from '../random';
import { add, makeRational } from '../rational';
import { fractionKatex, fractionPlain } from '../formatting';
import type { ZwDraft } from './zwHelpers';
import { satz, waehle, zwGenerator } from './zwHelpers';

const GENERATOR_ID = 'M05-DAT-02';

interface Kontext {
  readonly id: string;
  readonly titel: string;
  readonly gruppe: string; // „Kinder der Klasse 7a“
  readonly ding: string; // „Kinder“
  readonly einzahl: string; // „Kind“
  /** Vielfaches der Gesamtzahl, damit sie zum Sachverhalt passt (ein Verein hat mehr als 8 Mitglieder). */
  readonly mal: number;
  /** Kleinste und größte sinnvolle Gesamtzahl (Klasse 16 bis 32 Kinder). */
  readonly von: number;
  readonly bis: number;
  readonly kategorien: readonly string[];
  readonly frage: (k: string) => string; // „kommen mit dem Bus“
}

const KONTEXTE: readonly Kontext[] = [
  { id: 'schulweg', titel: 'Schulweg der Klasse 7a', gruppe: 'Kinder der Klasse 7a', ding: 'Kinder', einzahl: 'Kind', mal: 1, von: 16, bis: 32, kategorien: ['Fahrrad', 'Bus', 'zu Fuß', 'Auto'], frage: (k) => (k === 'zu Fuß' ? 'kommen zu Fuß' : `kommen mit dem ${k}`) },
  { id: 'obst', titel: 'Lieblingsobst', gruppe: 'befragten Kinder', ding: 'Kinder', einzahl: 'Kind', mal: 1, von: 16, bis: 120, kategorien: ['Apfel', 'Banane', 'Erdbeere', 'Kirsche'], frage: (k) => `haben ${k === 'Apfel' ? 'den Apfel' : `die ${k}`} als Lieblingsobst genannt` },
  { id: 'pause', titel: 'Pausenverkauf am Montag', gruppe: 'verkauften Pausenbrote', ding: 'Pausenbrote', einzahl: 'Pausenbrot', mal: 5, von: 30, bis: 240, kategorien: ['Brezen', 'Käsesemmeln', 'Vollkornbrote', 'Wurstsemmeln'], frage: (k) => `waren ${k}` },
  { id: 'verein', titel: 'Abteilungen im Sportverein', gruppe: 'Mitglieder', ding: 'Mitglieder', einzahl: 'Mitglied', mal: 10, von: 60, bis: 480, kategorien: ['Fußball', 'Turnen', 'Tennis', 'Leichtathletik'], frage: (k) => `sind in der Abteilung ${k}` },
];

interface Daten {
  readonly k: Kontext;
  readonly D: number;
  readonly teile: readonly number[]; // Zähler zum Nenner D
  readonly fig: KreisdiagrammFigure;
}

function zerlege(rand: RandomSource, D: number, anzahl: number, verschieden: boolean): number[] {
  for (let v = 0; v < 50; v++) {
    const teile: number[] = [];
    let rest = D;
    for (let i = 0; i < anzahl - 1; i++) {
      const maxTeil = rest - (anzahl - 1 - i);
      teile.push(rand.int(1, Math.max(1, Math.min(maxTeil, Math.ceil(D / 2)))));
      rest -= teile[teile.length - 1]!;
    }
    teile.push(rest);
    if (teile.every((t) => t >= 1) && (!verschieden || new Set(teile).size === teile.length)) return teile;
  }
  return anzahl === 3 ? [1, 2, D - 3] : [1, 2, 3, D - 6].filter((t) => t > 0);
}

function daten(rand: RandomSource, nenner: readonly number[], verschieden = false): Daten {
  const k = rand.pick(KONTEXTE);
  const D = rand.pick(nenner);
  const anzahl = D <= 3 ? Math.min(D, 3) : D === 4 ? rand.pick([3, 4]) : rand.pick([3, 4]);
  const teile = D === 2 ? [1, 1] : zerlege(rand, D, anzahl === 3 || D === 3 || (verschieden && D < 12) ? 3 : 4, verschieden);
  const kat = waehle(rand, k.kategorien, teile.length);
  const fig: KreisdiagrammFigure = {
    kind: 'kreisdiagramm',
    titel: k.titel,
    sektoren: teile.map((t, i) => ({ beschriftung: kat[i]!, anteil: makeRational(t, D) })),
    teilung: D,
  };
  return { k, D, teile, fig };
}

const dinge = (k: Kontext, n: number): string => (n === 1 ? k.einzahl : k.ding);

const teilName = (D: number): string => ({ 2: 'Hälften', 3: 'Drittel', 4: 'Viertel', 6: 'Sechstel', 8: 'Achtel', 12: 'Zwölftel' })[D] ?? `${D} Teile`;

function zaehlHinweis(d: Daten): string {
  return `Die gestrichelten Linien teilen den Kreis in ${d.D} gleich große Teile (${teilName(d.D)}).`;
}

function anteilAblesen(rand: RandomSource): ZwDraft {
  const d = daten(rand, [2, 3, 4]);
  const i = rand.int(0, d.teile.length - 1);
  const s = d.fig.sektoren[i]!;
  return {
    variant: 'anteil-ablesen',
    params: { kontext: d.k.id, D: d.D, teile: d.teile, frage: i },
    prompt: `Das Kreisdiagramm zeigt „${d.k.titel}“. Welcher Anteil der ${d.k.gruppe} entfällt auf „${s.beschriftung}“? Gib den Anteil als Bruch an.`,
    figure: d.fig,
    antwort: { art: 'bruch', wert: s.anteil },
    hint1: { text: zaehlHinweis(d), formula: null },
    hint2: { text: `Zähle, wie viele dieser Teile der Sektor „${s.beschriftung}“ umfasst.`, formula: null },
    solution: [
      satz(`Der Sektor „${s.beschriftung}“ umfasst ${d.teile[i]} von ${d.D} gleich großen Teilen.`),
      { text: 'Anteil:', formula: s.anteil.d !== d.D ? `\\frac{${d.teile[i]}}{${d.D}} = ${fractionKatex(s.anteil)}` : fractionKatex(s.anteil) },
      satz(`Auf „${s.beschriftung}“ entfällt ${fractionPlain(s.anteil)} der ${d.k.gruppe}.`),
    ],
  };
}

function gesamtzahl(rand: RandomSource, d: Daten): number {
  const je = d.k.mal * d.D;
  return je * rand.int(Math.max(2, Math.ceil(d.k.von / je)), Math.max(2, Math.floor(d.k.bis / je)));
}

function anzahl(rand: RandomSource, nenner: readonly number[], variant: string): ZwDraft {
  const d = daten(rand, nenner);
  const N = gesamtzahl(rand, d);
  const i = rand.int(0, d.teile.length - 1);
  const s = d.fig.sektoren[i]!;
  const teil = N / d.D;
  const w = teil * d.teile[i]!;
  return {
    variant,
    params: { kontext: d.k.id, D: d.D, teile: d.teile, N, frage: i },
    prompt: `Das Kreisdiagramm zeigt „${d.k.titel}“ für insgesamt ${N} ${d.k.ding}. Wie viele ${d.k.ding} ${d.k.frage(s.beschriftung)}?`,
    figure: d.fig,
    antwort: { art: 'zahl', wert: w },
    hint1: { text: `${zaehlHinweis(d)} Bestimme den Anteil des Sektors „${s.beschriftung}“.`, formula: null },
    hint2: { text: `Ein ${d.D === 2 ? 'halber Kreis' : `${teilName(d.D).replace(/n$/, '')}`} steht für ${N} : ${d.D} = ${teil} ${dinge(d.k, teil)}.`, formula: null },
    solution: [
      satz(`Der Sektor „${s.beschriftung}“ umfasst ${d.teile[i]} von ${d.D} Teilen.`),
      { text: `Ein Teil steht für ${N} : ${d.D} = ${teil} ${dinge(d.k, teil)}, also:`, formula: `${d.teile[i]} \\cdot ${teil} = ${w}` },
      satz(`${w} ${d.k.ding} ${d.k.frage(s.beschriftung)}.`),
    ],
  };
}

function zusammen(rand: RandomSource): ZwDraft {
  const d = daten(rand, [4, 6, 8, 12]);
  const [i, j] = waehle(rand, d.teile.map((_, x) => x), 2) as [number, number];
  const a = d.fig.sektoren[i]!;
  const b = d.fig.sektoren[j]!;
  const summe: Rational = add(a.anteil, b.anteil);
  const zaehler = d.teile[i]! + d.teile[j]!;
  return {
    variant: 'anteil-zusammen',
    params: { kontext: d.k.id, D: d.D, teile: d.teile, i, j },
    prompt: `Das Kreisdiagramm zeigt „${d.k.titel}“. Welcher Anteil entfällt auf „${a.beschriftung}“ und „${b.beschriftung}“ zusammen? Gib den Anteil als Bruch an.`,
    figure: d.fig,
    antwort: { art: 'bruch', wert: summe },
    hint1: { text: zaehlHinweis(d), formula: null },
    hint2: { text: `Zähle die Teile beider Sektoren zusammen und setze sie ins Verhältnis zu allen ${d.D} Teilen.`, formula: null },
    solution: [
      satz(`„${a.beschriftung}“ umfasst ${d.teile[i]}, „${b.beschriftung}“ umfasst ${d.teile[j]} von ${d.D} Teilen.`),
      { text: 'Zusammen:', formula: `\\frac{${zaehler}}{${d.D}}${summe.d !== d.D ? ` = ${fractionKatex(summe)}` : ''}` },
      satz(`Auf beide zusammen entfällt ${fractionPlain(summe)}.`),
    ],
  };
}

function gesamtAusTeil(rand: RandomSource): ZwDraft {
  const d = daten(rand, [3, 4, 6, 8]);
  const N = gesamtzahl(rand, d);
  const i = rand.int(0, d.teile.length - 1);
  const s = d.fig.sektoren[i]!;
  const teil = N / d.D;
  const w = teil * d.teile[i]!;
  return {
    variant: 'gesamt-aus-teil',
    params: { kontext: d.k.id, D: d.D, teile: d.teile, N, frage: i },
    prompt: `Das Kreisdiagramm zeigt „${d.k.titel}“. ${w} ${d.k.ding} ${d.k.frage(s.beschriftung)}. Wie viele ${d.k.ding} sind es insgesamt?`,
    figure: d.fig,
    antwort: { art: 'zahl', wert: N },
    hint1: { text: `${zaehlHinweis(d)} Der Sektor „${s.beschriftung}“ umfasst ${d.teile[i]} davon.`, formula: null },
    hint2: { text: `Berechne zuerst, wie viele ${d.k.ding} ein Teil darstellt: ${w} : ${d.teile[i]}.`, formula: null },
    solution: [
      { text: `${d.teile[i]} von ${d.D} Teilen ${d.teile[i] === 1 ? 'steht' : 'stehen'} für ${w} ${dinge(d.k, w)}. Ein Teil:`, formula: `${w} : ${d.teile[i]} = ${teil}` },
      { text: `Alle ${d.D} Teile:`, formula: `${d.D} \\cdot ${teil} = ${N}` },
      satz(`Insgesamt sind es ${N} ${d.k.ding}.`),
    ],
  };
}

function unterschied(rand: RandomSource): ZwDraft {
  const d = daten(rand, [6, 8, 12], true);
  const N = gesamtzahl(rand, d);
  let [i, j] = waehle(rand, d.teile.map((_, x) => x), 2) as [number, number];
  if (d.teile[i]! < d.teile[j]!) [i, j] = [j, i];
  const teil = N / d.D;
  const a = d.fig.sektoren[i]!;
  const b = d.fig.sektoren[j]!;
  const wa = teil * d.teile[i]!;
  const wb = teil * d.teile[j]!;
  return {
    variant: 'unterschied-anzahl',
    params: { kontext: d.k.id, D: d.D, teile: d.teile, N, i, j },
    prompt: `Das Kreisdiagramm zeigt „${d.k.titel}“ für insgesamt ${N} ${d.k.ding}. Um wie viele ${d.k.ding} ist die Gruppe „${a.beschriftung}“ größer als die Gruppe „${b.beschriftung}“?`,
    figure: d.fig,
    antwort: { art: 'zahl', wert: wa - wb },
    hint1: { text: `${zaehlHinweis(d)} Ein Teil steht für ${N} : ${d.D} ${d.k.ding}.`, formula: null },
    hint2: { text: `Der Unterschied beträgt ${d.teile[i]! - d.teile[j]!} ${d.teile[i]! - d.teile[j]! === 1 ? 'Teil' : 'Teile'}.`, formula: null },
    solution: [
      satz(`Ein Teil steht für ${N} : ${d.D} = ${teil} ${dinge(d.k, teil)}.`),
      satz(`„${a.beschriftung}“: ${d.teile[i]} Teile = ${wa} ${d.k.ding}; „${b.beschriftung}“: ${d.teile[j]} Teile = ${wb} ${d.k.ding}.`),
      { text: 'Unterschied:', formula: `${wa} - ${wb} = ${wa - wb}` },
      satz(`Die Gruppe „${a.beschriftung}“ ist um ${wa - wb} ${d.k.ding} größer.`),
    ],
  };
}

export const dat02 = zwGenerator(GENERATOR_ID, 'RS-M5-LB6', 5, [
  (r) => (r.bool() ? anteilAblesen(r) : anzahl(r, [2, 4], 'anzahl')),
  (r) => (r.bool() ? anzahl(r, [6, 8, 12], 'anzahl-feiner') : zusammen(r)),
  (r) => (r.bool() ? gesamtAusTeil(r) : unterschied(r)),
]);
