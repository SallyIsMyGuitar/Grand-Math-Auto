// M05-KOM-01: Anzahl von Möglichkeiten mit dem Baumdiagramm bestimmen (Zählprinzip) (GW5-15, Frau Zufall).
// LehrplanPLUS Realschule 5, Lernbereich 1. Aufgabenformen nach E-05f: Anzahl bestimmen, Baumdiagramm auswerten,
// fehlende Einträge ergänzen (Auswahl); kein Baumdiagrammeditor.
//
// Niveau 1: Zählprinzip mit zwei Stufen; Pfade eines Baumdiagramms zählen.
// Niveau 2: Zählprinzip mit drei Stufen; fehlenden Eintrag im Baumdiagramm wählen.
// Niveau 3: ohne Wiederholung (Ziffern, Plätze); Baumdiagramm ohne Wiederholung auswerten.

import type { BaumKnoten, BaumdiagrammFigure } from '../types';
import type { RandomSource } from '../random';
import type { ZwDraft } from './zwHelpers';
import { optionen, satz, waehle, zwGenerator } from './zwHelpers';

const GENERATOR_ID = 'M05-KOM-01';

interface Stufe {
  readonly name: string; // Spaltenüberschrift, z. B. „Hose“
  readonly plural: string; // „Hosen“
  readonly dinge: readonly string[];
}

interface Kontext2 {
  readonly id: string;
  readonly person: string;
  readonly tun: string; // „ein Outfit aus einer Hose und einem T-Shirt zusammenstellen“
  readonly stufen: readonly [Stufe, Stufe];
}

const KONTEXTE2: readonly Kontext2[] = [
  { id: 'outfit', person: 'Lena', tun: 'eine Hose und ein T-Shirt anziehen', stufen: [{ name: 'Hose', plural: 'Hosen', dinge: ['Jeans', 'Shorts', 'Jogginghose', 'Stoffhose'] }, { name: 'T-Shirt', plural: 'T-Shirts', dinge: ['rot', 'blau', 'gelb', 'grün', 'weiß'] }] },
  { id: 'eis', person: 'Tom', tun: 'einen Eisbecher aus einer Eissorte und einer Soße wählen', stufen: [{ name: 'Eissorte', plural: 'Eissorten', dinge: ['Vanille', 'Schoko', 'Erdbeer', 'Zitrone'] }, { name: 'Soße', plural: 'Soßen', dinge: ['Karamell', 'Kirsch', 'Schoko', 'Himbeer', 'Nuss'] }] },
  { id: 'pause', person: 'Aylin', tun: 'sich in der Pause ein Pausenbrot und ein Getränk kaufen', stufen: [{ name: 'Pausenbrot', plural: 'Pausenbrote', dinge: ['Breze', 'Käsesemmel', 'Vollkornbrot', 'Wurstsemmel'] }, { name: 'Getränk', plural: 'Getränke', dinge: ['Wasser', 'Apfelschorle', 'Kakao', 'Tee', 'Milch'] }] },
  { id: 'fahrrad', person: 'Jonas', tun: 'ein Fahrrad in einer Farbe mit einer Klingel aussuchen', stufen: [{ name: 'Farbe', plural: 'Farben', dinge: ['schwarz', 'rot', 'silber', 'blau'] }, { name: 'Klingel', plural: 'Klingeln', dinge: ['Glocke', 'Hupe', 'Ding-Dong', 'Mini', 'Retro'] }] },
];


function zaehl2(rand: RandomSource): ZwDraft {
  const k = rand.pick(KONTEXTE2);
  const n1 = rand.int(2, 6);
  const n2 = rand.int(2, 7);
  return {
    variant: 'zaehlprinzip-zwei',
    params: { kontext: k.id, n1, n2 },
    prompt: `${k.person} hat ${n1} ${k.stufen[0].plural} und ${n2} ${k.stufen[1].plural} zur Auswahl und möchte ${k.tun}. Wie viele Möglichkeiten gibt es?`,
    antwort: { art: 'zahl', wert: n1 * n2 },
    hint1: { text: `Stell dir ein Baumdiagramm vor: In der ersten Stufe gibt es ${n1} Äste (${k.stufen[0].plural}), an jedem davon ${n2} Äste (${k.stufen[1].plural}).`, formula: null },
    hint2: { text: 'Zählprinzip: Multipliziere die Anzahlen der Möglichkeiten auf jeder Stufe.', formula: null },
    solution: [{ text: 'Zählprinzip:', formula: `${n1} \\cdot ${n2} = ${n1 * n2}` }, satz(`Es gibt ${n1 * n2} Möglichkeiten.`)],
  };
}

function zaehl3(rand: RandomSource): ZwDraft {
  const n = [rand.int(2, 4), rand.int(2, 4), rand.int(2, 3)] as const;
  const p = n[0] * n[1] * n[2];
  return {
    variant: 'zaehlprinzip-drei',
    params: { n: [...n] },
    prompt: `Die Schulmensa bietet ${n[0]} Vorspeisen, ${n[1]} Hauptgerichte und ${n[2]} Nachspeisen an. Ein Menü besteht aus einer Vorspeise, einem Hauptgericht und einer Nachspeise. Wie viele verschiedene Menüs sind möglich?`,
    antwort: { art: 'zahl', wert: p },
    hint1: { text: 'Das Baumdiagramm hätte drei Stufen: Vorspeise, Hauptgericht, Nachspeise.', formula: null },
    hint2: { text: 'Multipliziere die Anzahlen aller drei Stufen.', formula: null },
    solution: [{ text: 'Zählprinzip:', formula: `${n[0]} \\cdot ${n[1]} \\cdot ${n[2]} = ${p}` }, satz(`Es sind ${p} verschiedene Menüs möglich.`)],
  };
}

function baum(stufe1: readonly string[], stufe2: (a: string) => readonly string[]): BaumKnoten[] {
  return stufe1.map((a) => ({ text: a, kinder: stufe2(a).map((b) => ({ text: b, kinder: [] })) }));
}

function baumZaehlen(rand: RandomSource): ZwDraft {
  const k = rand.pick(KONTEXTE2);
  const s1 = waehle(rand, k.stufen[0].dinge, rand.int(2, 3));
  const s2 = waehle(rand, k.stufen[1].dinge, rand.int(2, 4));
  const fig: BaumdiagrammFigure = { kind: 'baumdiagramm', stufen: [k.stufen[0].name, k.stufen[1].name], aeste: baum(s1, () => s2) };
  const p = s1.length * s2.length;
  return {
    variant: 'baum-zaehlen',
    params: { kontext: k.id, s1, s2 },
    prompt: `${k.person} möchte ${k.tun}. Das Baumdiagramm zeigt alle Möglichkeiten. Wie viele Möglichkeiten gibt es?`,
    figure: fig,
    antwort: { art: 'zahl', wert: p },
    hint1: { text: 'Jeder Weg von links bis ganz nach rechts ist eine Möglichkeit.', formula: null },
    hint2: { text: `Zähle die Einträge in der letzten Spalte oder rechne: ${s1.length} Äste in der ersten Stufe, an jedem ${s2.length} Äste.`, formula: null },
    solution: [{ text: 'Anzahl der Pfade:', formula: `${s1.length} \\cdot ${s2.length} = ${p}` }, satz(`Es gibt ${p} Möglichkeiten.`)],
  };
}

function baumErgaenzen(rand: RandomSource): ZwDraft {
  const k = rand.pick(KONTEXTE2);
  const s1 = waehle(rand, k.stufen[0].dinge, rand.int(2, 3));
  const s2 = waehle(rand, k.stufen[1].dinge, rand.int(3, 4));
  const ast = rand.int(0, s1.length - 1);
  const fehlt = rand.int(0, s2.length - 1);
  const aeste = baum(s1, () => s2).map((knoten, i) =>
    i !== ast ? knoten : { ...knoten, kinder: knoten.kinder.map((c, j) => (j === fehlt ? { text: '?', kinder: [] } : c)) },
  );
  const fig: BaumdiagrammFigure = { kind: 'baumdiagramm', stufen: [k.stufen[0].name, k.stufen[1].name], aeste };
  const richtig = s2[fehlt]!;
  const falsch = [...s2.filter((x) => x !== richtig).slice(0, 2), s1[ast]!].filter((x) => x !== richtig);
  return {
    variant: 'baum-ergaenzen',
    params: { kontext: k.id, s1, s2, ast, fehlt },
    prompt: `${k.person} möchte ${k.tun} und hat alle Möglichkeiten in einem Baumdiagramm notiert. Ein Eintrag fehlt. Wähle aus: Welcher Eintrag gehört an die Stelle mit dem Fragezeichen?`,
    figure: fig,
    antwort: { art: 'auswahl', optionen: optionen(richtig, waehle(rand, [...new Set(falsch)], 3)) },
    hint1: { text: `An jedem Ast der ersten Stufe stehen in der zweiten Stufe dieselben ${k.stufen[1].plural}.`, formula: null },
    hint2: { text: 'Vergleiche den unvollständigen Ast mit einem vollständigen Ast.', formula: null },
    solution: [satz(`Ein vollständiger Ast enthält: ${s2.join(', ')}.`), satz(`Beim Ast „${s1[ast]}“ fehlt „${richtig}“.`)],
  };
}

function ohneWiederholung(rand: RandomSource): ZwDraft {
  const art = rand.pick(['ziffern-zwei', 'ziffern-drei', 'siegertreppchen'] as const);
  if (art === 'siegertreppchen') {
    const n = rand.int(4, 9);
    const plaetze = rand.pick([2, 3] as const);
    const faktoren = Array.from({ length: plaetze }, (_, i) => n - i);
    const p = faktoren.reduce((x, y) => x * y, 1);
    return {
      variant: 'plaetze',
      params: { art, n, plaetze },
      prompt: `Bei einem Wettlauf starten ${n} Kinder. Wie viele Möglichkeiten gibt es für die Besetzung der Plätze ${plaetze === 2 ? '1 und 2' : '1, 2 und 3'}, wenn es keine gleichen Zeiten gibt?`,
      antwort: { art: 'zahl', wert: p },
      hint1: { text: `Für Platz 1 kommen ${n} Kinder in Frage. Wer schon einen Platz hat, kann keinen zweiten bekommen.`, formula: null },
      hint2: { text: plaetze === 2 ? `Für Platz 2 bleiben noch ${n - 1} Kinder.` : `Für Platz 2 bleiben ${n - 1}, für Platz 3 noch ${n - 2} Kinder.`, formula: null },
      solution: [{ text: 'Zählprinzip ohne Wiederholung:', formula: `${faktoren.join(' \\cdot ')} = ${p}` }, satz(`Es gibt ${p} Möglichkeiten.`)],
    };
  }
  const stellen = art === 'ziffern-zwei' ? 2 : 3;
  const ziffern = waehle(rand, [1, 2, 3, 4, 5, 6, 7, 8, 9], stellen === 2 ? rand.int(3, 6) : rand.int(3, 5)).sort((a, b) => a - b);
  const n = ziffern.length;
  const faktoren = Array.from({ length: stellen }, (_, i) => n - i);
  const p = faktoren.reduce((x, y) => x * y, 1);
  return {
    variant: art,
    params: { art, ziffern },
    prompt: `Aus den Ziffern ${ziffern.slice(0, -1).join(', ')} und ${ziffern[n - 1]} sollen ${stellen === 2 ? 'zweistellige' : 'dreistellige'} Zahlen gebildet werden. Jede Ziffer darf in einer Zahl höchstens einmal vorkommen. Wie viele Zahlen sind möglich?`,
    antwort: { art: 'zahl', wert: p },
    hint1: { text: `Für die erste Stelle gibt es ${n} Möglichkeiten. Eine verwendete Ziffer fällt danach weg.`, formula: null },
    hint2: { text: `Für jede weitere Stelle gibt es eine Möglichkeit weniger.`, formula: null },
    solution: [{ text: 'Zählprinzip ohne Wiederholung:', formula: `${faktoren.join(' \\cdot ')} = ${p}` }, satz(`Es sind ${p} Zahlen möglich.`)],
  };
}

const NAMEN = ['Anna', 'Ben', 'Cem', 'Dana', 'Emil'];

function baumOhneWiederholung(rand: RandomSource): ZwDraft {
  const leute = waehle(rand, NAMEN, rand.int(3, 4)).sort();
  const fig: BaumdiagrammFigure = {
    kind: 'baumdiagramm',
    stufen: ['Klassensprecher', 'Stellvertreter'],
    aeste: baum(leute, (a) => leute.filter((b) => b !== a)),
  };
  const n = leute.length;
  return {
    variant: 'baum-ohne-wiederholung',
    params: { leute },
    prompt: `${leute.slice(0, -1).join(', ')} und ${leute[n - 1]} kandidieren für das Amt des Klassensprechers und des Stellvertreters. Niemand kann beide Ämter haben. Das Baumdiagramm zeigt alle Möglichkeiten. Wie viele Möglichkeiten gibt es?`,
    figure: fig,
    antwort: { art: 'zahl', wert: n * (n - 1) },
    hint1: { text: 'Jeder Weg von links nach rechts ist eine Möglichkeit.', formula: null },
    hint2: { text: `In der ersten Stufe gibt es ${n} Äste, an jedem nur noch ${n - 1}, weil die gewählte Person wegfällt.`, formula: null },
    solution: [{ text: 'Zählprinzip ohne Wiederholung:', formula: `${n} \\cdot ${n - 1} = ${n * (n - 1)}` }, satz(`Es gibt ${n * (n - 1)} Möglichkeiten.`)],
  };
}

export const kom01 = zwGenerator(GENERATOR_ID, 'RS-M5-LB1', 5, [
  (r) => (r.bool() ? zaehl2(r) : baumZaehlen(r)),
  (r) => (r.bool() ? zaehl3(r) : baumErgaenzen(r)),
  (r) => (r.bool() ? ohneWiederholung(r) : baumOhneWiederholung(r)),
]);
