// M05-DAT-01: Daten in Säulen- und Balkendiagrammen ablesen und auswerten (GW5-47, Frau Zufall).
// LehrplanPLUS Realschule 5, Lernbereich 6 „Daten“. Aufgabenformen nach E-05e: ablesen, auswerten (kein Diagrammeditor).
//
// Niveau 1: Wert ablesen; Unterschied zweier Werte (alle Gitterlinien beschriftet).
// Niveau 2: Summe aller Werte; zwei Werte zusammen mit einem dritten vergleichen.
// Niveau 3: Wert auf einer unbeschrifteten Gitterlinie ablesen; Unterschied zwischen größtem und kleinstem Wert.
// Alle Werte liegen exakt auf Gitterlinien (AF10); das Diagramm zeigt keine Zahlenwerte an den Säulen.

import type { DiagrammFigure } from '../types';
import type { RandomSource } from '../random';
import type { ZwDraft } from './zwHelpers';
import { satz, waehle, zwGenerator } from './zwHelpers';

const GENERATOR_ID = 'M05-DAT-01';

interface Kontext {
  readonly id: string;
  readonly titel: string;
  readonly katBez: string;
  readonly kurz: readonly string[];
  readonly lang: readonly string[];
  readonly achse: string;
  readonly ding: string; // Pluralform der gezählten Dinge
  readonly einzahl: string;
  readonly schritte: readonly number[];
  readonly frage: (k: string) => string;
  readonly mehr: (a: string, b: string) => string;
  readonly gesamt: string;
  readonly zusammen: (a: string, b: string, c: string) => string;
  readonly antwort: (k: string, w: string) => string;
}

/** Kontext „Anzahl je Tag/Monat“: am Montag, im Januar. */
function zeitKontext(id: string, titel: string, katBez: string, kurz: string[], lang: string[], praep: string, ding: string, einzahl: string, verb: string, schritte: number[]): Kontext {
  return {
    id, titel, katBez, kurz, lang, achse: 'Anzahl', ding, einzahl, schritte,
    frage: (k) => `Wie viele ${ding} wurden ${praep} ${k} ${verb}?`,
    mehr: (a, b) => `Wie viele ${ding} wurden ${praep} ${a} mehr ${verb} als ${praep} ${b}?`,
    gesamt: `Wie viele ${ding} wurden insgesamt ${verb}?`,
    zusammen: (a, b, c) => `Wie viele ${ding} wurden ${praep} ${a} und ${praep} ${b} zusammen mehr ${verb} als ${praep} ${c}?`,
    antwort: (k, w) => `${praep.replace(/^./, (c) => c.toUpperCase())} ${k} ${w.startsWith('1 ') ? 'wurde' : 'wurden'} ${w} ${verb}.`,
  };
}

const TAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

const KONTEXTE: readonly Kontext[] = [
  zeitKontext('brezen', 'Verkaufte Brezen', 'Wochentag', ['Mo', 'Di', 'Mi', 'Do', 'Fr'], TAGE.slice(0, 5), 'am', 'Brezen', 'Breze', 'verkauft', [5, 10]),
  zeitKontext('freibad', 'Besucher im Freibad', 'Wochentag', ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'], TAGE, 'am', 'Besucher', 'Besucher', 'gezählt', [20, 50]),
  zeitKontext('buecher', 'Ausgeliehene Bücher der Stadtbibliothek', 'Monat', ['Jan', 'Feb', 'Mär', 'Apr', 'Mai'], ['Januar', 'Februar', 'März', 'April', 'Mai'], 'im', 'Bücher', 'Buch', 'ausgeliehen', [10, 25]),
  {
    id: 'sport', titel: 'Lieblingssportarten der Klasse 7b', katBez: 'Sportart', kurz: ['Fußball', 'Schwimmen', 'Turnen', 'Tanzen', 'Reiten'], lang: ['Fußball', 'Schwimmen', 'Turnen', 'Tanzen', 'Reiten'],
    achse: 'Anzahl der Kinder', ding: 'Kinder', einzahl: 'Kind', schritte: [1],
    frage: (k) => `Wie viele Kinder haben ${k} als Lieblingssportart genannt?`,
    mehr: (a, b) => `Wie viele Kinder mehr haben ${a} als ${b} genannt?`,
    gesamt: 'Wie viele Kinder haben insgesamt eine Lieblingssportart genannt?',
    zusammen: (a, b, c) => `Um wie viele Kinder ist die Gruppe, die ${a} oder ${b} genannt hat, größer als die Gruppe, die ${c} genannt hat?`,
    antwort: (k, w) => `${w} ${w.startsWith('1 ') ? 'hat' : 'haben'} ${k} genannt.`,
  },
  {
    id: 'tore', titel: 'Tore in der Hinrunde', katBez: 'Spielerin', kurz: ['Ida', 'Lea', 'Mia', 'Nora', 'Ella'], lang: ['Ida', 'Lea', 'Mia', 'Nora', 'Ella'],
    achse: 'Anzahl der Tore', ding: 'Tore', einzahl: 'Tor', schritte: [1, 2],
    frage: (k) => `Wie viele Tore hat ${k} erzielt?`,
    mehr: (a, b) => `Wie viele Tore hat ${a} mehr erzielt als ${b}?`,
    gesamt: 'Wie viele Tore haben die Spielerinnen insgesamt erzielt?',
    zusammen: (a, b, c) => `Wie viele Tore haben ${a} und ${b} zusammen mehr erzielt als ${c}?`,
    antwort: (k, w) => `${k} hat ${w} erzielt.`,
  },
];

const TEILUNG = 10;

interface Daten {
  readonly k: Kontext;
  readonly schritt: number;
  readonly vielfache: readonly number[]; // Werte in Gitterlinien
  readonly fig: DiagrammFigure;
}

/** Werte als verschiedene Vielfache des Schritts, größter und kleinster eindeutig. */
function daten(rand: RandomSource, beschriftungAlle: 1 | 2): Daten {
  const k = rand.pick(KONTEXTE);
  const schritt = rand.pick(k.schritte);
  const vielfache = waehle(rand, [1, 2, 3, 4, 5, 6, 7, 8, 9], k.kurz.length);
  const art = rand.bool() ? 'saeulen' : 'balken';
  const fig: DiagrammFigure = {
    kind: 'diagramm',
    art,
    titel: k.titel,
    kategorienBezeichnung: k.katBez,
    kategorien: k.kurz,
    werte: vielfache.map((v) => v * schritt),
    achse: { bezeichnung: k.achse, max: TEILUNG * schritt, teilung: TEILUNG, beschriftungAlle },
  };
  return { k, schritt, vielfache, fig };
}

/** Anzahl mit passender Einzahl/Mehrzahl, z. B. „1 Tor“, „3 Tore“. */
const anz = (d: Daten, n: number): string => `${n} ${n === 1 ? d.k.einzahl : d.k.ding}`;

const SAEULE = (d: Daten): string => (d.fig.art === 'saeulen' ? 'Säule' : 'Balken');

function frageWert(d: Daten, i: number): string {
  return d.k.frage(d.k.lang[i]!);
}

function ablesenHinweise(d: Daten, i: number): Pick<ZwDraft, 'hint1' | 'hint2'> {
  const s = SAEULE(d);
  return {
    hint1: { text: `Suche ${s === 'Säule' ? 'die Säule' : 'den Balken'} für „${d.k.kurz[i]}“ und gehe vom Ende ${s === 'Säule' ? 'der Säule waagrecht nach links' : 'des Balkens senkrecht nach unten'} zur Achse.`, formula: null },
    hint2: { text: `Der Abstand zwischen zwei Gitterlinien entspricht ${anz(d, d.schritt)}.`, formula: null },
  };
}

function ablesen(rand: RandomSource): ZwDraft {
  const d = daten(rand, 1);
  const i = rand.int(0, d.k.kurz.length - 1);
  const w = d.fig.werte[i]!;
  return {
    variant: 'ablesen',
    params: { kontext: d.k.id, art: d.fig.art, schritt: d.schritt, werte: d.fig.werte, frage: i },
    prompt: `Das Diagramm zeigt „${d.k.titel}“. Lies ab: ${frageWert(d, i)}`,
    figure: d.fig,
    antwort: { art: 'zahl', wert: w },
    ...ablesenHinweise(d, i),
    solution: [satz(`${SAEULE(d) === 'Säule' ? 'Die Säule' : 'Der Balken'} für „${d.k.kurz[i]}“ endet bei ${w}.`), satz(d.k.antwort(d.k.lang[i]!, anz(d, w)))],
  };
}

function unterschied(rand: RandomSource, variant: 'unterschied' | 'spannweite', beschriftungAlle: 1 | 2): ZwDraft {
  const d = daten(rand, beschriftungAlle);
  let i: number;
  let j: number;
  if (variant === 'spannweite') {
    i = d.vielfache.indexOf(Math.max(...d.vielfache));
    j = d.vielfache.indexOf(Math.min(...d.vielfache));
  } else {
    [i, j] = waehle(rand, d.k.kurz.map((_, x) => x), 2) as [number, number];
    if (d.vielfache[i]! < d.vielfache[j]!) [i, j] = [j, i];
  }
  const a = d.fig.werte[i]!;
  const b = d.fig.werte[j]!;
  const prompt =
    variant === 'spannweite'
      ? `Das Diagramm zeigt „${d.k.titel}“. Bestimme den Unterschied zwischen dem größten und dem kleinsten Wert.`
      : `Das Diagramm zeigt „${d.k.titel}“. ${d.k.mehr(d.k.lang[i]!, d.k.lang[j]!)}`;
  return {
    variant,
    params: { kontext: d.k.id, art: d.fig.art, schritt: d.schritt, werte: d.fig.werte, i, j, beschriftungAlle },
    prompt,
    figure: d.fig,
    antwort: { art: 'zahl', wert: a - b },
    hint1: {
      text: variant === 'spannweite' ? `Suche ${SAEULE(d) === 'Säule' ? 'die längste und die kürzeste Säule' : 'den längsten und den kürzesten Balken'} und lies beide Werte ab.` : `Lies zuerst beide Werte ab: „${d.k.kurz[i]}“ und „${d.k.kurz[j]}“.`,
      formula: null,
    },
    hint2: { text: `Der Abstand zwischen zwei Gitterlinien entspricht ${anz(d, d.schritt)}. Subtrahiere dann den kleineren vom größeren Wert.`, formula: null },
    solution: [
      satz(`„${d.k.kurz[i]}“: ${anz(d, a)}; „${d.k.kurz[j]}“: ${anz(d, b)}.`),
      { text: 'Unterschied:', formula: `${a} - ${b} = ${a - b}` },
      satz(`Der Unterschied beträgt ${anz(d, a - b)}.`),
    ],
  };
}

function summe(rand: RandomSource): ZwDraft {
  const d = daten(rand, 1);
  const s = d.fig.werte.reduce((x, y) => x + y, 0);
  return {
    variant: 'summe',
    params: { kontext: d.k.id, art: d.fig.art, schritt: d.schritt, werte: d.fig.werte },
    prompt: `Das Diagramm zeigt „${d.k.titel}“. ${d.k.gesamt}`,
    figure: d.fig,
    antwort: { art: 'zahl', wert: s },
    hint1: { text: 'Lies jeden Wert einzeln ab und schreibe ihn auf.', formula: null },
    hint2: { text: `Addiere alle ${d.fig.werte.length} Werte. Der Abstand zwischen zwei Gitterlinien entspricht ${anz(d, d.schritt)}.`, formula: null },
    solution: [satz(`Abgelesene Werte: ${d.k.kurz.map((k, i) => `${k} ${d.fig.werte[i]}`).join(', ')}.`), { text: 'Summe:', formula: `${d.fig.werte.join(' + ')} = ${s}` }, satz(`Insgesamt sind es ${s} ${d.k.ding}.`)],
  };
}

function zusammenVergleich(rand: RandomSource): ZwDraft {
  const d = daten(rand, 1);
  // Verglichen wird mit einem der drei größten Werte; die beiden Summanden sind zusammen immer größer.
  const absteigend = d.vielfache.map((_, x) => x).sort((x, y) => d.vielfache[y]! - d.vielfache[x]!);
  const paare = (c: number): [number, number][] =>
    absteigend.flatMap((x, p) => absteigend.slice(p + 1).map((y): [number, number] => [x, y])).filter(([x, y]) => x !== c && y !== c && d.vielfache[x]! + d.vielfache[y]! > d.vielfache[c]!);
  const c = rand.pick(absteigend.slice(0, 3).filter((x) => paare(x).length > 0));
  const [i, j] = rand.pick(paare(c));
  const [a, b, v] = [d.fig.werte[i]!, d.fig.werte[j]!, d.fig.werte[c]!];
  return {
    variant: 'zusammen-vergleich',
    params: { kontext: d.k.id, art: d.fig.art, schritt: d.schritt, werte: d.fig.werte, i, j, c },
    prompt: `Das Diagramm zeigt „${d.k.titel}“. ${d.k.zusammen(d.k.lang[i]!, d.k.lang[j]!, d.k.lang[c]!)}`,
    figure: d.fig,
    antwort: { art: 'zahl', wert: a + b - v },
    hint1: { text: `Lies zuerst die drei Werte ab: „${d.k.kurz[i]}“, „${d.k.kurz[j]}“ und „${d.k.kurz[c]}“.`, formula: null },
    hint2: { text: `Der Abstand zwischen zwei Gitterlinien entspricht ${anz(d, d.schritt)}. Addiere die ersten beiden Werte und subtrahiere dann den dritten.`, formula: null },
    solution: [
      satz(`„${d.k.kurz[i]}“: ${anz(d, a)}; „${d.k.kurz[j]}“: ${anz(d, b)}; „${d.k.kurz[c]}“: ${anz(d, v)}.`),
      { text: 'Zusammen:', formula: `${a} + ${b} = ${a + b}` },
      { text: 'Unterschied:', formula: `${a + b} - ${v} = ${a + b - v}` },
      satz(`Der Unterschied beträgt ${anz(d, a + b - v)}.`),
    ],
  };
}

function zwischenwert(rand: RandomSource): ZwDraft {
  // Wie ablesen, aber nur jede zweite Gitterlinie beschriftet; gefragt ist ein Wert auf einer unbeschrifteten Linie.
  for (let versuch = 0; versuch < 20; versuch++) {
    const d = daten(rand, 2);
    const ungerade = d.vielfache.map((v, i) => (v % 2 === 1 ? i : -1)).filter((i) => i >= 0);
    if (ungerade.length === 0) continue;
    const i = rand.pick(ungerade);
    const w = d.fig.werte[i]!;
    return {
      variant: 'zwischenwert',
      params: { kontext: d.k.id, art: d.fig.art, schritt: d.schritt, werte: d.fig.werte, frage: i },
      prompt: `Das Diagramm zeigt „${d.k.titel}“. Nur jede zweite Gitterlinie ist beschriftet. Lies ab: ${frageWert(d, i)}`,
      figure: d.fig,
      antwort: { art: 'zahl', wert: w },
      hint1: { text: `Bestimme zuerst, wie viele ${d.k.ding} der Abstand zwischen zwei beschrifteten Linien angibt.`, formula: null },
      hint2: { text: `Zwischen zwei beschrifteten Linien liegt genau eine unbeschriftete Linie; sie liegt in der Mitte. Der Abstand zwischen zwei Gitterlinien entspricht ${anz(d, d.schritt)}.`, formula: null },
      solution: [satz(`Zwei beschriftete Linien liegen ${2 * d.schritt} auseinander; von einer Gitterlinie zur nächsten sind es also ${d.schritt}.`), satz(`${SAEULE(d) === 'Säule' ? 'Die Säule' : 'Der Balken'} für „${d.k.kurz[i]}“ endet zwischen ${w - d.schritt} und ${w + d.schritt}, also bei ${w}.`), satz(d.k.antwort(d.k.lang[i]!, anz(d, w)))],
    };
  }
  return ablesen(rand);
}

export const dat01 = zwGenerator(GENERATOR_ID, 'RS-M5-LB6', 5, [
  (r) => (r.bool() ? ablesen(r) : unterschied(r, 'unterschied', 1)),
  (r) => (r.bool() ? summe(r) : zusammenVergleich(r)),
  (r) => (r.bool() ? zwischenwert(r) : unterschied(r, 'spannweite', 2)),
]);
