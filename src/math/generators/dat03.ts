// M05-DAT-03: Entwicklungen im Liniendiagramm ablesen (GW5-49, Frau Zufall).
// LehrplanPLUS Realschule 5, Lernbereich 6. Aufgabenformen nach E-05e (ablesen, auswerten; kein Diagrammeditor).
//
// Niveau 1: Wert zu einem Zeitpunkt ablesen; Zeitpunkt mit dem größten Wert (Auswahl).
// Niveau 2: Zunahme zwischen zwei Zeitpunkten; Zeitraum mit der größten Zunahme (Auswahl).
// Niveau 3: Wert auf einer unbeschrifteten Gitterlinie ablesen; Abnahme zwischen zwei Zeitpunkten.
// Alle Werte liegen auf Gitterlinien; die Zeitpunkte haben gleiche Abstände.

import type { DiagrammFigure } from '../types';
import type { RandomSource } from '../random';
import type { ZwDraft } from './zwHelpers';
import { optionen, satz, waehle, zwGenerator } from './zwHelpers';

const GENERATOR_ID = 'M05-DAT-03';
const TEILUNG = 10;

interface Kontext {
  readonly id: string;
  readonly titel: string;
  readonly katBez: string;
  readonly kurz: readonly string[];
  readonly zeit: (i: number) => string; // „um 8 Uhr“
  readonly achse: string;
  readonly einheit: string; // für Antwortsätze, z. B. „°C“
  readonly schritte: readonly number[];
  readonly steigend: boolean; // Werte nur zunehmend (Wachstum)
  readonly frage: (zeit: string) => string;
  readonly zunahme: (von: string, bis: string) => string;
  readonly abnahme: (von: string, bis: string) => string;
  readonly antwort: (zeit: string, w: number) => string;
  readonly hoechst: string;
}

const UHR = ['8 Uhr', '10 Uhr', '12 Uhr', '14 Uhr', '16 Uhr', '18 Uhr'];

const KONTEXTE: readonly Kontext[] = [
  {
    id: 'temperatur', titel: 'Temperatur an einem Apriltag', katBez: 'Uhrzeit', kurz: UHR, zeit: (i) => `um ${UHR[i]}`,
    achse: 'Temperatur in °C', einheit: '°C', schritte: [1, 2], steigend: false,
    frage: (z) => `Wie hoch war die Temperatur ${z}? Gib das Ergebnis in °C an.`,
    zunahme: (a, b) => `Um wie viel Grad Celsius ist die Temperatur von ${a.replace('um ', '')} bis ${b.replace('um ', '')} gestiegen?`,
    abnahme: (a, b) => `Um wie viel Grad Celsius ist die Temperatur von ${a.replace('um ', '')} bis ${b.replace('um ', '')} gesunken?`,
    antwort: (z, w) => `${z.replace(/^u/, 'U')} betrug die Temperatur ${w} °C.`,
    hoechst: 'Zu welcher Uhrzeit war die Temperatur am höchsten?',
  },
  {
    id: 'sonnenblume', titel: 'Wachstum einer Sonnenblume', katBez: 'Alter in Wochen', kurz: ['1', '2', '3', '4', '5', '6'],
    zeit: (i) => `nach ${i + 1} ${i === 0 ? 'Woche' : 'Wochen'}`, achse: 'Höhe in cm', einheit: 'cm', schritte: [10, 20], steigend: true,
    frage: (z) => `Wie hoch war die Sonnenblume ${z}? Gib das Ergebnis in cm an.`,
    zunahme: (a, b) => `Um wie viele Zentimeter ist die Sonnenblume zwischen der Messung ${a} und der Messung ${b} gewachsen?`,
    abnahme: () => '',
    antwort: (z, w) => `${z.replace(/^n/, 'N')} war die Sonnenblume ${w} cm hoch.`,
    hoechst: '',
  },
  {
    id: 'bus', titel: 'Fahrgäste im Stadtbus', katBez: 'Uhrzeit', kurz: ['6 Uhr', '8 Uhr', '10 Uhr', '12 Uhr', '14 Uhr', '16 Uhr'],
    zeit: (i) => `um ${['6 Uhr', '8 Uhr', '10 Uhr', '12 Uhr', '14 Uhr', '16 Uhr'][i]}`, achse: 'Anzahl der Fahrgäste', einheit: 'Fahrgäste', schritte: [5, 10], steigend: false,
    frage: (z) => `Wie viele Fahrgäste saßen ${z} im Bus?`,
    zunahme: (a, b) => `Wie viele Fahrgäste saßen ${b} mehr im Bus als ${a}?`,
    abnahme: (a, b) => `Wie viele Fahrgäste saßen ${b} weniger im Bus als ${a}?`,
    antwort: (z, w) => `${z.replace(/^u/, 'U')} saßen ${w} Fahrgäste im Bus.`,
    hoechst: 'Zu welcher Uhrzeit saßen die meisten Fahrgäste im Bus?',
  },
];

interface Daten {
  readonly k: Kontext;
  readonly schritt: number;
  readonly v: readonly number[]; // Werte in Gitterlinien (1 … 10)
  readonly fig: DiagrammFigure;
}

function daten(rand: RandomSource, beschriftungAlle: 1 | 2, nur?: (k: Kontext) => boolean): Daten {
  const k = rand.pick(KONTEXTE.filter(nur ?? (() => true)));
  const schritt = rand.pick(k.schritte);
  let v: number[];
  if (k.steigend) {
    v = waehle(rand, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 6).sort((a, b) => a - b);
  } else {
    v = [];
    let x = rand.int(2, 6);
    for (let i = 0; i < 6; i++) {
      v.push(x);
      let next = x;
      for (let t = 0; t < 10 && (next === x || next < 1 || next > 10); t++) next = x + rand.pick([-3, -2, -1, 1, 2, 3, 4]);
      x = next >= 1 && next <= 10 && next !== x ? next : x > 5 ? x - 1 : x + 1;
    }
  }
  const fig: DiagrammFigure = {
    kind: 'diagramm', art: 'linie', titel: k.titel, kategorienBezeichnung: k.katBez, kategorien: k.kurz,
    werte: v.map((w) => w * schritt), achse: { bezeichnung: k.achse, max: TEILUNG * schritt, teilung: TEILUNG, beschriftungAlle },
  };
  return { k, schritt, v, fig };
}

const ablesHinweis = (d: Daten, i: number): ZwDraft['hint1'] => ({ text: `Suche den Punkt über „${d.k.kurz[i]}“ und gehe waagrecht nach links zur Achse.`, formula: null });

function ablesen(rand: RandomSource, alle: 1 | 2): ZwDraft {
  for (let t = 0; t < 20; t++) {
    const d = daten(rand, alle);
    const kandidaten = d.v.map((w, i) => (alle === 1 || w % 2 === 1 ? i : -1)).filter((i) => i >= 0);
    if (kandidaten.length === 0) continue;
    const i = rand.pick(kandidaten);
    const w = d.fig.werte[i]!;
    return {
      variant: alle === 1 ? 'ablesen' : 'zwischenwert',
      params: { kontext: d.k.id, schritt: d.schritt, werte: d.fig.werte, frage: i },
      prompt: `Das Liniendiagramm zeigt „${d.k.titel}“.${alle === 2 ? ' Nur jede zweite Gitterlinie ist beschriftet.' : ''} ${d.k.frage(d.k.zeit(i))}`,
      figure: d.fig,
      antwort: { art: 'zahl', wert: w },
      hint1: alle === 1 ? ablesHinweis(d, i) : { text: `Bestimme zuerst, welchen Wert der Abstand zwischen zwei beschrifteten Linien angibt.`, formula: null },
      hint2: { text: `Von einer Gitterlinie zur nächsten sind es ${d.schritt} ${d.k.einheit}.`, formula: null },
      solution: [satz(`Der Punkt über „${d.k.kurz[i]}“ liegt bei ${w}.`), satz(d.k.antwort(d.k.zeit(i), w))],
    };
  }
  return ablesen(rand, 1);
}

function hoechster(rand: RandomSource): ZwDraft {
  for (let t = 0; t < 20; t++) {
    const d = daten(rand, 1, (k) => !k.steigend);
    const max = Math.max(...d.v);
    if (d.v.filter((x) => x === max).length !== 1) continue;
    const i = d.v.indexOf(max);
    const andere = waehle(rand, d.k.kurz.filter((_, x) => x !== i), 3);
    return {
      variant: 'hoechster-wert',
      params: { kontext: d.k.id, schritt: d.schritt, werte: d.fig.werte },
      prompt: `Das Liniendiagramm zeigt „${d.k.titel}“. Wähle aus: ${d.k.hoechst}`,
      figure: d.fig,
      antwort: { art: 'auswahl', optionen: optionen(d.k.kurz[i]!, andere) },
      hint1: { text: 'Suche den höchsten Punkt der Linie.', formula: null },
      hint2: { text: 'Lies unter dem höchsten Punkt die Uhrzeit ab.', formula: null },
      solution: [satz(`Der höchste Punkt liegt über „${d.k.kurz[i]}“ (${d.fig.werte[i]} ${d.k.einheit}).`), satz(`Richtig ist: ${d.k.kurz[i]}.`)],
    };
  }
  return ablesen(rand, 1);
}

function veraenderung(rand: RandomSource, richtung: 'zunahme' | 'abnahme', alle: 1 | 2): ZwDraft {
  for (let t = 0; t < 30; t++) {
    const d = daten(rand, alle, richtung === 'abnahme' ? (k) => !k.steigend : undefined);
    const paare: [number, number][] = [];
    for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) if (richtung === 'zunahme' ? d.v[b]! > d.v[a]! : d.v[b]! < d.v[a]!) paare.push([a, b]);
    if (paare.length === 0) continue;
    const [a, b] = rand.pick(paare);
    const wa = d.fig.werte[a]!;
    const wb = d.fig.werte[b]!;
    const diff = Math.abs(wb - wa);
    const frage = richtung === 'zunahme' ? d.k.zunahme(d.k.zeit(a), d.k.zeit(b)) : d.k.abnahme(d.k.zeit(a), d.k.zeit(b));
    return {
      variant: richtung,
      params: { kontext: d.k.id, schritt: d.schritt, werte: d.fig.werte, a, b, beschriftungAlle: alle },
      prompt: `Das Liniendiagramm zeigt „${d.k.titel}“.${alle === 2 ? ' Nur jede zweite Gitterlinie ist beschriftet.' : ''} ${frage}`,
      figure: d.fig,
      antwort: { art: 'zahl', wert: diff },
      hint1: { text: `Lies die Werte über „${d.k.kurz[a]}“ und „${d.k.kurz[b]}“ ab.`, formula: null },
      hint2: { text: `Von einer Gitterlinie zur nächsten sind es ${d.schritt} ${d.k.einheit}. Subtrahiere den kleineren vom größeren Wert.`, formula: null },
      solution: [
        satz(`„${d.k.kurz[a]}“: ${wa} ${d.k.einheit}; „${d.k.kurz[b]}“: ${wb} ${d.k.einheit}.`),
        { text: richtung === 'zunahme' ? 'Zunahme:' : 'Abnahme:', formula: `${Math.max(wa, wb)} - ${Math.min(wa, wb)} = ${diff}` },
        satz(`Die ${richtung === 'zunahme' ? 'Zunahme' : 'Abnahme'} beträgt ${diff} ${d.k.einheit}.`),
      ],
    };
  }
  return ablesen(rand, alle);
}

function groessterAnstieg(rand: RandomSource): ZwDraft {
  for (let t = 0; t < 30; t++) {
    const d = daten(rand, 1);
    const anstiege = d.v.slice(1).map((w, i) => w - d.v[i]!);
    const max = Math.max(...anstiege);
    if (max <= 0 || anstiege.filter((x) => x === max).length !== 1) continue;
    const i = anstiege.indexOf(max);
    const name = (x: number): string => (d.k.id === 'sonnenblume' ? `von Woche ${x + 1} bis Woche ${x + 2}` : `von ${d.k.kurz[x]} bis ${d.k.kurz[x + 1]}`);
    const andere = waehle(rand, anstiege.map((_, x) => x).filter((x) => x !== i), 3).map(name);
        return {
      variant: 'groesster-anstieg',
      params: { kontext: d.k.id, schritt: d.schritt, werte: d.fig.werte },
      prompt: `Das Liniendiagramm zeigt „${d.k.titel}“. Wähle aus: In welchem Zeitraum zwischen zwei aufeinanderfolgenden Messungen ist der Wert am stärksten gestiegen?`,
      figure: d.fig,
      antwort: { art: 'auswahl', optionen: optionen(name(i), andere) },
      hint1: { text: 'Wo die Linie am steilsten nach oben geht, ist der Anstieg am größten.', formula: null },
      hint2: { text: 'Berechne für jeden Abschnitt zwischen zwei Messungen den Unterschied der Werte.', formula: null },
      solution: [
        satz(`Anstiege: ${anstiege.map((a, x) => `${name(x)}: ${a > 0 ? '+' : a < 0 ? '\u2212' : ''}${Math.abs(a) * d.schritt}`).join('; ')}.`),
        satz(`Am größten ist der Anstieg ${name(i)} (${max * d.schritt} ${d.k.einheit}).`),
      ],
    };
  }
  return veraenderung(rand, 'zunahme', 1);
}

export const dat03 = zwGenerator(GENERATOR_ID, 'RS-M5-LB6', 5, [
  (r) => (r.bool() ? ablesen(r, 1) : hoechster(r)),
  (r) => (r.bool() ? veraenderung(r, 'zunahme', 1) : groessterAnstieg(r)),
  (r) => (r.bool() ? ablesen(r, 2) : veraenderung(r, 'abnahme', 2)),
]);
