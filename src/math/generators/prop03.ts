// M06-PROP-03: Prozentrechnung (Jahrgangsstufe 6, P2.2.5 Teil B).
//
// LehrplanPLUS Realschule 6, Lernbereich 6 „Direkte Proportionalität“; belegt an
// den Grundlegenden Inhalten Mathematik 6 (Stand 19.04.2024), S. 22–23:
// Prozentrechnung als Sonderfall der direkten Proportionalität mit den amtlichen
// Bezeichnungen GW (Grundwert), PW (Prozentwert) und p (Prozentzahl bzw.
// Prozentsatz p %). Der Gesamtstreifen der Veranschaulichung entspricht 100 %.
//
// Stufe 1: einfache Prozentsätze (10 %, 20 %, 25 %, 50 %, 75 %), Erkennen der
//          drei Grundgrößen, einfache Berechnungen.
// Stufe 2: allgemeinere Prozentsätze, alle drei Grundaufgaben, rationale Zahlen
//          mit Dezimalkomma, Ablesen am Prozentstreifen.
// Stufe 3: einstufige Rabatte und Preissteigerungen, Sportstatistik, Anteile von
//          Personengruppen, Füllstände mit Einheitenumrechnung.
//
// Je Aufgabe genau eine gesuchte Größe. Keine Zinsrechnung, keine mehrstufigen
// prozentualen Veränderungen, keine Rückwärtsrechnung mit verändertem Grundwert,
// keine Rundung. Prozentzahlen sind ganzzahlig; bei Prozentsatzaufgaben ist der
// Antwortvertrag der Prozentzahlenwert (15 bei vorgegebenem Prozentzeichen).
// Personenzahlen und andere diskrete Anzahlen sind ganzzahlig, Geldbeträge
// centgenau; der Grundwert ist positiv, es wird nie durch null geteilt.

import type {
  GeneratorDefinition,
  GeneratorRequest,
  Hint,
  MathTask,
  ProzentstreifenFigure,
  Rational,
  SolutionStep,
  TaskParamValue,
} from '../types';
import { div, fromInteger, isInteger, makeRational, mul, sub } from '../rational';
import { createRandom, type RandomSource } from '../random';
import { getUnit, maszzahlKatex, maszzahlText, quantityKatex, quantityText, unitTex } from '../units';
import { PROZENT_GESAMT, prozentZahlKatex, prozentZahlText } from '../prozent';
import { ENTSPRICHT, PROP_TOPIC_ID, euroKatex, euroText, zahlKatex } from './propHelpers';
import { buildTask, choiceSet, levelOrThrow, type ChoiceDraft } from './helpers';

const GENERATOR_ID = 'M06-PROP-03';
const EINHEIT_PROZENT = '%';

interface Prop3Draft {
  readonly variant: string;
  readonly params: Record<string, TaskParamValue | readonly TaskParamValue[]>;
  readonly prompt: string;
  readonly promptFormula: string | null;
  readonly figure: ProzentstreifenFigure | null;
  readonly answerType: 'number' | 'single_choice';
  readonly expected: Rational;
  readonly requiredForm: 'integer' | 'any';
  readonly drafts: readonly ChoiceDraft[] | null;
  readonly hint1: Hint;
  readonly hint2: Hint;
  readonly solution: readonly SolutionStep[];
}

// ---------------------------------------------------------------------------
// Schreibweisen und Antwortvertrag
// ---------------------------------------------------------------------------

/** Prozentzahl p als exakter Anteil p/100. */
function anteil(p: number): Rational {
  return makeRational(p, PROZENT_GESAMT);
}

/** Ist die Einheit in der amtlichen Einheitentabelle enthalten (€, ℓ, hℓ, kg, min, …)? */
function istTabelleEinheit(einheit: string): boolean {
  try {
    getUnit(einheit);
    return true;
  } catch {
    return false;
  }
}

/** Einzahl der Zählwörter („1 Person“, „1 Kind“). */
const EINZAHL: Readonly<Record<string, string>> = { Personen: 'Person', Kinder: 'Kind' };

/** Zeitwörter der Sachtexte in der Einzahl: „1 Kind … besucht“ statt „besuchen“. */
const VERB_EINZAHL: Readonly<Record<string, string>> = { besuchen: 'besucht', nehmen: 'nimmt', spielen: 'spielt' };

/** Passt das Zeitwort eines Satzteils an, wenn genau eine Person oder ein Kind gemeint ist. */
function satzteil(text: string, wert: Rational, einheit: string): string {
  if (!(wert.n === 1 && wert.d === 1 && einheit in EINZAHL)) {
    return text;
  }
  return text.replace(/besuchen|nehmen|spielen/, (verb) => VERB_EINZAHL[verb] ?? verb);
}

/** Größenangabe in Klartext und KaTeX; Geldbeträge wie `geldText`, Zählwörter ohne Einheitentabelle. */
function menge(wert: Rational, einheit: string): { readonly text: string; readonly katex: string } {
  if (einheit === '€') {
    return { text: euroText(wert), katex: euroKatex(wert) };
  }
  if (istTabelleEinheit(einheit)) {
    return { text: quantityText(wert, einheit), katex: quantityKatex(wert, einheit) };
  }
  const zaehlwort = wert.n === 1 && wert.d === 1 ? (EINZAHL[einheit] ?? einheit) : einheit;
  return {
    text: `${maszzahlText(wert)} ${zaehlwort}`,
    katex: `${maszzahlKatex(wert)}\\ ${unitTex(zaehlwort)}`,
  };
}

/** Ist der Wert in der Einheit exakt darstellbar (Geld centgenau, Zählwörter ganzzahlig)? */
function istExakt(wert: Rational, einheit: string): boolean {
  if (einheit === '€') {
    return isInteger(mul(wert, fromInteger(100)));
  }
  if (istTabelleEinheit(einheit)) {
    return true;
  }
  return isInteger(wert);
}

/** Formforderung: Geldbeträge ohne Formzwang, sonst ganze Zahl bei ganzzahligen Ergebnissen. */
function formFuer(wert: Rational, einheit: string): 'integer' | 'any' {
  if (einheit === '€') {
    return 'any';
  }
  return isInteger(wert) ? 'integer' : 'any';
}

// ---------------------------------------------------------------------------
// Prozentstreifen
// ---------------------------------------------------------------------------

/** Streifen zum Prozentwert: der Abschnitt zum Prozentsatz p ist gesucht (maßstäblich). */
function streifenProzentwert(input: {
  readonly gw: Rational;
  readonly p: number;
  readonly einheit: string;
}): ProzentstreifenFigure {
  const rest = PROZENT_GESAMT - input.p;
  return {
    kind: 'prozentstreifen',
    abschnitte: [
      { anteil: anteil(input.p), beschriftung: `${input.p} % ≙ ?`, gesucht: true },
      { anteil: anteil(rest), beschriftung: `${rest} %`, gesucht: false },
    ],
    gesamtBeschriftung: `100 % ≙ ${menge(input.gw, input.einheit).text}`,
    darstellung: 'massstaeblich',
  };
}

/** Streifen zum Grundwert: der Gesamtstreifen ist gesucht (maßstäblich). */
function streifenGrundwert(input: {
  readonly pw: Rational;
  readonly p: number;
  readonly einheit: string;
}): ProzentstreifenFigure {
  const rest = PROZENT_GESAMT - input.p;
  return {
    kind: 'prozentstreifen',
    abschnitte: [
      {
        anteil: anteil(input.p),
        beschriftung: `${input.p} % ≙ ${menge(input.pw, input.einheit).text}`,
        gesucht: false,
      },
      { anteil: anteil(rest), beschriftung: 'Rest', gesucht: false },
    ],
    gesamtBeschriftung: '100 % ≙ ?',
    darstellung: 'massstaeblich',
  };
}

/**
 * Streifen zum Prozentsatz: die Prozentzahl des markierten Abschnitts ist
 * gesucht. Deshalb schematische Darstellung – eine maßstäbliche Teilfläche würde
 * die Rechenaufgabe erledigen.
 */
function streifenProzentsatz(input: {
  readonly gw: Rational;
  readonly pw: Rational;
  readonly p: number;
  readonly einheit: string;
}): ProzentstreifenFigure {
  const rest = PROZENT_GESAMT - input.p;
  return {
    kind: 'prozentstreifen',
    abschnitte: [
      {
        anteil: anteil(input.p),
        beschriftung: `${menge(input.pw, input.einheit).text} ≙ ?`,
        gesucht: true,
      },
      {
        anteil: anteil(rest),
        beschriftung: menge(sub(input.gw, input.pw), input.einheit).text,
        gesucht: false,
      },
    ],
    gesamtBeschriftung: `100 % ≙ ${menge(input.gw, input.einheit).text}`,
    darstellung: 'schematisch',
  };
}

// ---------------------------------------------------------------------------
// Musterlösungen (Dreisatz bevorzugt, sonst exakte Gleichungskette)
// ---------------------------------------------------------------------------

/** Lösung zur Grundaufgabe „Prozentwert gesucht“. */
function loesungProzentwert(input: {
  readonly gw: Rational;
  readonly p: number;
  readonly pw: Rational;
  readonly einheit: string;
}): SolutionStep[] {
  const g = menge(input.gw, input.einheit);
  const w = menge(input.pw, input.einheit);
  const je = div(input.gw, fromInteger(PROZENT_GESAMT));
  if (istExakt(je, input.einheit)) {
    return [
      {
        text: `Gegeben: Der Grundwert ${g.text} entspricht 100 %.`,
        formula: `100\\ \\text{\\%}${ENTSPRICHT}${g.katex}`,
      },
      {
        text: 'Beide Seiten durch 100 teilen, um den Wert für ein Prozent zu erhalten:',
        formula: `1\\ \\text{\\%}${ENTSPRICHT}${menge(je, input.einheit).katex}`,
      },
      {
        text: `Beide Seiten mit ${input.p} vervielfachen:`,
        formula: `${input.p}\\ \\text{\\%}${ENTSPRICHT}${w.katex}`,
      },
      { text: `Der Prozentwert beträgt ${w.text}.`, formula: null },
    ];
  }
  return [
    {
      text: 'Prozentwert = Grundwert · Prozentzahl : 100',
      formula: `${g.katex}\\cdot ${input.p} : ${PROZENT_GESAMT} = ${w.katex}`,
    },
    { text: `Der Prozentwert beträgt ${w.text}.`, formula: null },
  ];
}

/** Lösung zur Grundaufgabe „Grundwert gesucht“. */
function loesungGrundwert(input: {
  readonly gw: Rational;
  readonly p: number;
  readonly pw: Rational;
  readonly einheit: string;
}): SolutionStep[] {
  const g = menge(input.gw, input.einheit);
  const w = menge(input.pw, input.einheit);
  const je = div(input.pw, fromInteger(input.p));
  if (istExakt(je, input.einheit)) {
    return [
      {
        text: `Gegeben: Der Prozentwert ${w.text} entspricht ${input.p} %.`,
        formula: `${input.p}\\ \\text{\\%}${ENTSPRICHT}${w.katex}`,
      },
      {
        text: `Beide Seiten durch ${input.p} teilen, um den Wert für ein Prozent zu erhalten:`,
        formula: `1\\ \\text{\\%}${ENTSPRICHT}${menge(je, input.einheit).katex}`,
      },
      {
        text: 'Beide Seiten mit 100 vervielfachen:',
        formula: `100\\ \\text{\\%}${ENTSPRICHT}${g.katex}`,
      },
      { text: `Der Grundwert beträgt ${g.text}.`, formula: null },
    ];
  }
  return [
    {
      text: 'Grundwert = Prozentwert · 100 : Prozentzahl',
      formula: `${w.katex}\\cdot ${PROZENT_GESAMT} : ${input.p} = ${g.katex}`,
    },
    { text: `Der Grundwert beträgt ${g.text}.`, formula: null },
  ];
}

/** Lösung zur Grundaufgabe „Prozentsatz gesucht“. */
function loesungProzentsatz(input: {
  readonly gw: Rational;
  readonly p: number;
  readonly pw: Rational;
  readonly einheit: string;
}): SolutionStep[] {
  const g = menge(input.gw, input.einheit);
  const w = menge(input.pw, input.einheit);
  const pText = prozentZahlText(fromInteger(input.p));
  const pKatex = prozentZahlKatex(fromInteger(input.p));
  const je = div(input.gw, fromInteger(PROZENT_GESAMT));
  if (istExakt(je, input.einheit) && istExakt(input.pw, input.einheit)) {
    return [
      {
        text: `Gegeben: Der Grundwert ${g.text} entspricht 100 %.`,
        formula: `${g.katex}${ENTSPRICHT}100\\ \\text{\\%}`,
      },
      {
        text: 'Beide Seiten durch 100 teilen, um den Wert für ein Prozent zu erhalten:',
        formula: `1\\ \\text{\\%}${ENTSPRICHT}${menge(je, input.einheit).katex}`,
      },
      {
        text: `Der Prozentwert ${w.text} gehört zum Prozentsatz ${pText}:`,
        formula: `${w.katex}${ENTSPRICHT}${pKatex}`,
      },
      { text: `Der Prozentsatz beträgt ${pText}.`, formula: null },
    ];
  }
  return [
    {
      text: 'Prozentzahl = Prozentwert · 100 : Grundwert',
      formula: `${w.katex}\\cdot ${PROZENT_GESAMT} : ${g.katex} = ${input.p}`,
    },
    { text: `Der Prozentsatz beträgt ${pText}.`, formula: null },
  ];
}

/**
 * Lösung mit einheitenloser Rechenzeile: nötig, wenn Grundwert und Prozentwert
 * verschiedene Zählwörter tragen (Würfe und Treffer). Die Einheiten stehen im
 * Text des Lösungsschritts und im Antwortsatz.
 */
function loesungProzentwertZahlen(input: {
  readonly gw: Rational;
  readonly p: number;
  readonly pw: Rational;
  readonly gwText: string;
  readonly antwort: string;
}): SolutionStep[] {
  return [
    {
      text: `Prozentwert = Grundwert · Prozentzahl : 100; der Grundwert ist ${input.gwText}.`,
      formula: `${zahlKatex(input.gw)}\\cdot ${input.p} : ${PROZENT_GESAMT} = ${zahlKatex(input.pw)}`,
    },
    { text: input.antwort, formula: null },
  ];
}

/** Lösung „Grundwert gesucht“ mit einheitenloser Rechenzeile. */
function loesungGrundwertZahlen(input: {
  readonly gw: Rational;
  readonly p: number;
  readonly pw: Rational;
  readonly pwText: string;
  readonly antwort: string;
}): SolutionStep[] {
  return [
    {
      text: `Grundwert = Prozentwert · 100 : Prozentzahl; der Prozentwert ist ${input.pwText}.`,
      formula: `${zahlKatex(input.pw)}\\cdot ${PROZENT_GESAMT} : ${input.p} = ${zahlKatex(input.gw)}`,
    },
    { text: input.antwort, formula: null },
  ];
}

/** Lösung „Prozentsatz gesucht“ mit einheitenloser Rechenzeile. */
function loesungProzentsatzZahlen(input: {
  readonly gw: Rational;
  readonly p: number;
  readonly pw: Rational;
  readonly antwort: string;
}): SolutionStep[] {
  return [
    {
      text: 'Prozentzahl = Prozentwert · 100 : Grundwert',
      formula: `${zahlKatex(input.pw)}\\cdot ${PROZENT_GESAMT} : ${zahlKatex(input.gw)} = ${input.p}`,
    },
    { text: input.antwort, formula: null },
  ];
}

// ---------------------------------------------------------------------------
// Hinweise
// ---------------------------------------------------------------------------

function hinweiseProzentwert(gw: Rational, p: number, einheit: string): { h1: Hint; h2: Hint } {
  const g = menge(gw, einheit);
  return {
    h1: {
      text: `Der Grundwert ${g.text} ist das Ganze, also 100 %. Gesucht ist der Teil, der zu ${p} % gehört.`,
      formula: null,
    },
    h2: {
      text: `Rechne zuerst auf 1 % herunter: Teile ${g.text} durch 100. Vervielfache das Ergebnis anschließend mit ${p}.`,
      formula: null,
    },
  };
}

function hinweiseGrundwert(pw: Rational, p: number, einheit: string): { h1: Hint; h2: Hint } {
  const w = menge(pw, einheit);
  return {
    h1: {
      text: `Der Prozentwert ${w.text} ist ein Teil des Ganzen. Gesucht ist das Ganze, also der Grundwert zu 100 %.`,
      formula: null,
    },
    h2: {
      text: `Rechne zuerst auf 1 % herunter: Teile ${w.text} durch ${p}. Vervielfache das Ergebnis anschließend mit 100.`,
      formula: null,
    },
  };
}

function hinweiseProzentsatz(gw: Rational, pw: Rational, einheit: string): { h1: Hint; h2: Hint } {
  const g = menge(gw, einheit);
  const w = menge(pw, einheit);
  return {
    h1: {
      text: `Vergleiche den Teil mit dem Ganzen: ${w.text} ist der Prozentwert, ${g.text} der Grundwert zu 100 %.`,
      formula: null,
    },
    h2: {
      text: `Rechne zuerst aus, wie viel 1 % des Grundwerts ist (${g.text} : 100). Zähle dann, wie oft dieser Wert in ${w.text.replace(/ Kinder$/, ' Kindern')} enthalten ist; das ist die Prozentzahl.`,
      formula: null,
    },
  };
}

// ---------------------------------------------------------------------------
// Sachkontexte und Wertebereiche
// ---------------------------------------------------------------------------

/**
 * Realistische Personenzahlen je Kontext (Q13, MB-4; Grenzwerte zur fachlichen Prüfung durch den Game Director):
 * Klasse 20 bis 32 Kinder, Schule 300 bis 800 Kinder, Verein 40 bis 300 Mitglieder. Bei Klassengrößen passt nicht jeder
 * Prozentsatz zu jeder Zahl; `prozentsatzFuer` wählt dann nur Prozentsätze mit ganzzahligem Prozentwert.
 */
const KLASSENGROESSEN: readonly Rational[] = [20, 24, 25, 28, 30, 32].map((n) => fromInteger(n));
const SCHULGROESSEN: readonly Rational[] = [300, 400, 500, 600, 800].map((n) => fromInteger(n));
const VEREINSGROESSEN: readonly Rational[] = [40, 60, 80, 100, 120, 160, 200, 240, 300].map((n) => fromInteger(n));

/** Prozentsatz aus `saetze`, dessen Prozentwert bei Zählwörtern ganzzahlig ist (Geld und Liter: jeder Satz). */
function prozentsatzFuer(rand: RandomSource, gw: Rational, saetze: readonly number[], einheit: string): number {
  if (einheit === '€' || einheit === 'ℓ') return rand.pick(saetze);
  const passend = saetze.filter((p) => isInteger(mul(gw, anteil(p))));
  if (passend.length === 0) throw new Error(`Kein ganzzahliger Prozentwert für ${gw.n}`);
  return rand.pick(passend);
}
const GELDWERTE: readonly Rational[] = [40, 60, 80, 120, 160, 200, 240, 320, 400, 480, 600, 800].map((n) =>
  fromInteger(n),
);
const LITERVERTE: readonly Rational[] = [200, 400, 600, 800, 1000, 2000, 4000, 8000].map((n) => fromInteger(n));

interface ProzentwertKontext {
  readonly praefix: string;
  readonly suffix: string;
  readonly handlung: string;
  readonly frage: string;
  readonly einheit: string;
  readonly werte: readonly Rational[];
}

const PROZENTWERT_KONTEXTE: readonly ProzentwertKontext[] = [
  {
    praefix: 'Für eine Klassenfahrt wurden',
    suffix: 'gesammelt',
    handlung: 'übernimmt der Förderverein',
    frage: 'Wie viel Euro übernimmt der Förderverein?',
    einheit: '€',
    werte: GELDWERTE,
  },
  {
    praefix: 'Ein Fahrrad kostet',
    suffix: '',
    handlung: 'werden angezahlt',
    frage: 'Wie viel Euro werden angezahlt?',
    einheit: '€',
    werte: GELDWERTE,
  },
  {
    praefix: 'Eine Stadtbibliothek plant',
    suffix: 'für neue Bücher ein',
    handlung: 'sind schon ausgegeben',
    frage: 'Wie viel Euro sind schon ausgegeben?',
    einheit: '€',
    werte: GELDWERTE,
  },
  {
    praefix: 'In einer Schule lernen',
    suffix: '',
    handlung: 'sind in der fünften Jahrgangsstufe',
    frage: 'Wie viele Kinder sind das?',
    einheit: 'Kinder',
    werte: SCHULGROESSEN,
  },
  {
    praefix: 'Ein Sportverein hat',
    suffix: '',
    handlung: 'spielen Fußball',
    frage: 'Wie viele Mitglieder sind das?',
    einheit: 'Mitglieder',
    werte: VEREINSGROESSEN,
  },
  {
    praefix: 'Ein Schwimmbecken fasst',
    suffix: '',
    handlung: 'sind eingefüllt',
    frage: 'Wie viel Liter sind eingefüllt?',
    einheit: 'ℓ',
    werte: LITERVERTE,
  },
];

const PROZENTWERT_KONTEXTE_ALLGEMEIN: readonly ProzentwertKontext[] = [
  {
    praefix: 'Ein Kühlschrank kostet',
    suffix: '',
    handlung: 'werden beim Kauf angezahlt',
    frage: 'Wie viel Euro werden angezahlt?',
    einheit: '€',
    werte: [],
  },
  {
    praefix: 'Ein Sportverein hat',
    suffix: 'für neue Trikots eingeplant',
    handlung: 'sind schon verbraucht',
    frage: 'Wie viel Euro sind schon verbraucht?',
    einheit: '€',
    werte: [],
  },
  {
    praefix: 'In einem Betrieb arbeiten',
    suffix: '',
    handlung: 'sind im Außendienst',
    frage: 'Wie viele Personen sind das?',
    einheit: 'Personen',
    werte: [],
  },
  {
    praefix: 'Ein Wassertank fasst',
    suffix: '',
    handlung: 'sind verdunstet',
    frage: 'Wie viel Liter sind verdunstet?',
    einheit: 'ℓ',
    werte: [],
  },
];

interface GrundwertKontext {
  readonly einheit: string;
  readonly bezug: string;
  readonly ganzes: string;
  readonly frage: string;
  readonly werte: readonly Rational[];
}

const GRUNDWERT_KONTEXTE: readonly GrundwertKontext[] = [
  {
    einheit: 'Kinder',
    bezug: 'einer Klasse besuchen die Musik-AG',
    ganzes: 'der Klasse',
    frage: 'Wie viele Kinder sind in der Klasse?',
    werte: KLASSENGROESSEN,
  },
  {
    einheit: '€',
    bezug: 'eines Fahrradpreises wurden angezahlt',
    ganzes: 'des Preises',
    frage: 'Wie viel Euro kostet das Fahrrad?',
    werte: GELDWERTE,
  },
  {
    einheit: 'ℓ',
    bezug: 'eines Tanks sind eingefüllt',
    ganzes: 'des Tanks',
    frage: 'Wie viel Liter fasst der Tank?',
    werte: LITERVERTE,
  },
  {
    einheit: 'Personen',
    bezug: 'eines Vereins nehmen an einem Ausflug teil',
    ganzes: 'des Vereins',
    frage: 'Wie viele Mitglieder hat der Verein?',
    werte: VEREINSGROESSEN,
  },
];

interface ProzentsatzKontext {
  readonly einheit: string;
  readonly kopf: string;
  readonly satzVor: string;
  readonly satzNach: string;
  readonly frage: string;
}

const PROZENTSATZ_KONTEXTE: readonly ProzentsatzKontext[] = [
  {
    einheit: 'Kinder',
    kopf: 'In einer Klasse sind',
    satzVor: '',
    satzNach: ' davon spielen Basketball.',
    frage: 'Wie viel Prozent der Klasse sind das?',
  },
  {
    einheit: '€',
    kopf: 'Ein Fahrrad kostet',
    satzVor: 'Im Schlussverkauf werden ',
    satzNach: ' gespart.',
    frage: 'Wie viel Prozent des Preises sind das?',
  },
  {
    einheit: 'ℓ',
    kopf: 'Ein Tank fasst',
    satzVor: 'Es sind ',
    satzNach: ' eingefüllt.',
    frage: 'Wie viel Prozent des Tanks sind das?',
  },
];

function sachPrompt(kontext: ProzentwertKontext, gw: Rational, p: number): string {
  const g = menge(gw, kontext.einheit);
  const kopf =
    kontext.suffix === '' ? `${kontext.praefix} ${g.text}.` : `${kontext.praefix} ${g.text} ${kontext.suffix}.`;
  return `${kopf} ${p} % davon ${kontext.handlung}. ${kontext.frage}`;
}

function grundwertPrompt(kontext: GrundwertKontext, pw: Rational, p: number): string {
  const w = menge(pw, kontext.einheit);
  return `${w.text} ${satzteil(kontext.bezug, pw, kontext.einheit)}; das sind ${p} % ${kontext.ganzes}. ${kontext.frage}`;
}

function prozentsatzPrompt(kontext: ProzentsatzKontext, gw: Rational, pw: Rational): string {
  const g = menge(gw, kontext.einheit);
  const w = menge(pw, kontext.einheit);
  return `${kontext.kopf} ${g.text}. ${kontext.satzVor}${w.text}${satzteil(kontext.satzNach, pw, kontext.einheit)} ${kontext.frage}`;
}

/**
 * Grundwert und Prozentsatz der Stufen 2 (allgemeine Prozentsätze), Prozentwert exakt darstellbar (Geld centgenau,
 * Zählwörter ganzzahlig). Wertebereiche je Kontext (Q13, Q14, MS-3; zur fachlichen Prüfung): Geld 200 € bis 1200 €
 * (Fahrrad, Kühlschrank, Bücheretat, Trikots), Kinder einer Klasse wie `KLASSENGROESSEN`, Personen (Betrieb, Verein) wie
 * `VEREINSGROESSEN`, Liter 40 ℓ bis 3000 ℓ.
 */
function paarFuer(rand: RandomSource, einheit: string): { p: number; gw: Rational } {
  if (einheit === 'Kinder' || einheit === 'Personen' || einheit === 'Mitglieder') {
    const groessen = einheit === 'Kinder' ? KLASSENGROESSEN : VEREINSGROESSEN;
    const paare = groessen.flatMap((gw) => P_ALLGEMEIN.filter((p) => isInteger(mul(gw, anteil(p)))).map((p) => ({ p, gw })));
    return rand.pick(paare);
  }
  const p = rand.pick(P_ALLGEMEIN);
  const durchFuenf = p % 5 === 0;
  if (einheit === '€') {
    return { p, gw: fromInteger(durchFuenf ? 20 * rand.int(10, 60) : 100 * rand.int(2, 12)) };
  }
  const schritt = durchFuenf ? 20 : 100;
  return { p, gw: fromInteger(schritt * rand.int(2, 30)) };
}

// ---------------------------------------------------------------------------
// Stufe 1
// ---------------------------------------------------------------------------

function prozentwertEinfach(rand: RandomSource): Prop3Draft {
  const kontext = rand.pick(PROZENTWERT_KONTEXTE);
  const gw = rand.pick(kontext.werte);
  const p = prozentsatzFuer(rand, gw, [10, 20, 25, 50, 75], kontext.einheit);
  const pw = mul(gw, anteil(p));
  const h = hinweiseProzentwert(gw, p, kontext.einheit);
  return {
    variant: 'prozentwert-einfach',
    params: { art: 'prozentwert-einfach', p, gw, pw, einheit: kontext.einheit },
    prompt: sachPrompt(kontext, gw, p),
    promptFormula: null,
    figure: rand.bool() ? streifenProzentwert({ gw, p, einheit: kontext.einheit }) : null,
    answerType: 'number',
    expected: pw,
    requiredForm: formFuer(pw, kontext.einheit),
    drafts: null,
    hint1: h.h1,
    hint2: h.h2,
    solution: loesungProzentwert({ gw, p, pw, einheit: kontext.einheit }),
  };
}

function grundwertEinfach(rand: RandomSource): Prop3Draft {
  const kontext = rand.pick(GRUNDWERT_KONTEXTE);
  const gw = rand.pick(kontext.werte);
  const p = prozentsatzFuer(rand, gw, [20, 25, 50], kontext.einheit);
  const pw = mul(gw, anteil(p));
  const h = hinweiseGrundwert(pw, p, kontext.einheit);
  return {
    variant: 'grundwert-einfach',
    params: { art: 'grundwert-einfach', p, gw, pw, einheit: kontext.einheit },
    prompt: grundwertPrompt(kontext, pw, p),
    promptFormula: null,
    figure: streifenGrundwert({ pw, p, einheit: kontext.einheit }),
    answerType: 'number',
    expected: gw,
    requiredForm: formFuer(gw, kontext.einheit),
    drafts: null,
    hint1: h.h1,
    hint2: h.h2,
    solution: loesungGrundwert({ gw, p, pw, einheit: kontext.einheit }),
  };
}

function groesseErkennen(rand: RandomSource): Prop3Draft {
  const geld = rand.bool();
  const einheit = geld ? '€' : 'Kinder';
  const gw = geld ? rand.pick(GELDWERTE) : rand.pick(KLASSENGROESSEN);
  const p = prozentsatzFuer(rand, gw, [10, 20, 25, 50], einheit);
  const pw = mul(gw, anteil(p));
  const g = menge(gw, einheit);
  const w = menge(pw, einheit);
  const zielArt = rand.int(0, 2);
  const ziel = zielArt === 0 ? g.text : zielArt === 1 ? w.text : String(p);
  const aussage = geld
    ? `Für ein Klassenfest wurden ${g.text} gesammelt. ${w.text} davon stammen aus Spenden. Das sind ${p} % der Gesamtsumme.`
    : `In einer Klasse sind ${g.text}. ${w.text} davon spielen Basketball. Das sind ${p} % der Klasse.`;
  const bezeichnung = zielArt === 0 ? 'Grundwert GW' : zielArt === 1 ? 'Prozentwert PW' : 'Prozentsatz p';
  const drafts: readonly ChoiceDraft[] = [
    { text: 'Grundwert GW', correct: zielArt === 0 },
    { text: 'Prozentwert PW', correct: zielArt === 1 },
    { text: 'Prozentsatz p', correct: zielArt === 2 },
  ];
  return {
    variant: 'groesse-erkennen',
    params: { art: 'groesse-erkennen', p, gw, pw, einheit, ziel: zielArt },
    prompt: `${aussage} Welche Größe beschreibt die Angabe ${ziel} in diesem Text?`,
    promptFormula: null,
    figure: null,
    answerType: 'single_choice',
    expected: fromInteger(0),
    requiredForm: 'any',
    drafts,
    hint1: {
      text: 'Der Grundwert ist immer das Ganze (100 %). Der Prozentwert ist der Teil davon. Der Prozentsatz gibt an, wie groß dieser Teil im Verhältnis zum Ganzen ist.',
      formula: null,
    },
    hint2: {
      text: `Prüfe, ob die Angabe ${ziel} das Ganze, einen Teil des Ganzen oder eine Prozentangabe beschreibt. Eine Prozentangabe steht im Text direkt vor dem Prozentzeichen.`,
      formula: null,
    },
    solution: [
      {
        text: `Der Grundwert GW ist das Ganze und entspricht 100 %; hier ist das ${g.text}.`,
        formula: null,
      },
      { text: `Der Prozentwert PW ist der Teil des Ganzen; hier ist das ${w.text}.`, formula: null },
      {
        text: `Der Prozentsatz p gibt den Anteil dieses Teils am Ganzen an; hier ist das ${p} %.`,
        formula: null,
      },
      { text: `Die Zahl ${ziel} beschreibt den ${bezeichnung}.`, formula: null },
    ],
  };
}

/** Einfache Prozentsatzaufgabe mit den Grundprozentsätzen der Stufe 1. */
function prozentzahlEinfach(rand: RandomSource): Prop3Draft {
  const kontext = rand.pick(PROZENTSATZ_KONTEXTE);
  const gw = rand.pick(
    kontext.einheit === '€' ? GELDWERTE : kontext.einheit === 'ℓ' ? LITERVERTE : KLASSENGROESSEN,
  );
  const p = prozentsatzFuer(rand, gw, [10, 20, 25, 50, 75], kontext.einheit);
  const pw = mul(gw, anteil(p));
  const h = hinweiseProzentsatz(gw, pw, kontext.einheit);
  return {
    variant: 'prozentzahl-einfach',
    params: { art: 'prozentzahl-einfach', p, gw, pw, einheit: EINHEIT_PROZENT },
    prompt: prozentsatzPrompt(kontext, gw, pw),
    promptFormula: null,
    figure: null,
    answerType: 'number',
    expected: fromInteger(p),
    requiredForm: 'integer',
    drafts: null,
    hint1: h.h1,
    hint2: h.h2,
    solution: loesungProzentsatz({ gw, p, pw, einheit: kontext.einheit }),
  };
}

// ---------------------------------------------------------------------------
// Stufe 2
// ---------------------------------------------------------------------------

const P_ALLGEMEIN: readonly number[] = [5, 12, 15, 18, 22, 24, 35, 40, 45, 55, 65, 85];

function prozentwertAllgemein(rand: RandomSource): Prop3Draft {
  const kontext = rand.pick(PROZENTWERT_KONTEXTE_ALLGEMEIN);
  const { p, gw } = paarFuer(rand, kontext.einheit);
  const pw = mul(gw, anteil(p));
  const h = hinweiseProzentwert(gw, p, kontext.einheit);
  return {
    variant: 'prozentwert-allgemein',
    params: { art: 'prozentwert-allgemein', p, gw, pw, einheit: kontext.einheit },
    prompt: sachPrompt({ ...kontext, werte: [gw] }, gw, p),
    promptFormula: null,
    figure: rand.bool() ? streifenProzentwert({ gw, p, einheit: kontext.einheit }) : null,
    answerType: 'number',
    expected: pw,
    requiredForm: formFuer(pw, kontext.einheit),
    drafts: null,
    hint1: h.h1,
    hint2: h.h2,
    solution: loesungProzentwert({ gw, p, pw, einheit: kontext.einheit }),
  };
}

function grundwertBerechnen(rand: RandomSource): Prop3Draft {
  const kontext = rand.pick(GRUNDWERT_KONTEXTE);
  const { p, gw } = paarFuer(rand, kontext.einheit);
  const pw = mul(gw, anteil(p));
  const h = hinweiseGrundwert(pw, p, kontext.einheit);
  return {
    variant: 'grundwert-berechnen',
    params: { art: 'grundwert-berechnen', p, gw, pw, einheit: kontext.einheit },
    prompt: grundwertPrompt(kontext, pw, p),
    promptFormula: null,
    figure: rand.bool() ? streifenGrundwert({ pw, p, einheit: kontext.einheit }) : null,
    answerType: 'number',
    expected: gw,
    requiredForm: formFuer(gw, kontext.einheit),
    drafts: null,
    hint1: h.h1,
    hint2: h.h2,
    solution: loesungGrundwert({ gw, p, pw, einheit: kontext.einheit }),
  };
}

function prozentsatzBerechnen(rand: RandomSource): Prop3Draft {
  const kontext = rand.pick(PROZENTSATZ_KONTEXTE);
  const { p, gw } = paarFuer(rand, kontext.einheit);
  const pw = mul(gw, anteil(p));
  const h = hinweiseProzentsatz(gw, pw, kontext.einheit);
  return {
    variant: 'prozentsatz-berechnen',
    params: { art: 'prozentsatz-berechnen', p, gw, pw, einheit: EINHEIT_PROZENT },
    prompt: prozentsatzPrompt(kontext, gw, pw),
    promptFormula: null,
    figure: streifenProzentsatz({ gw, pw, p, einheit: kontext.einheit }),
    answerType: 'number',
    expected: fromInteger(p),
    requiredForm: 'integer',
    drafts: null,
    hint1: h.h1,
    hint2: h.h2,
    solution: loesungProzentsatz({ gw, p, pw, einheit: kontext.einheit }),
  };
}

function prozentstreifenAblesen(rand: RandomSource): Prop3Draft {
  const einheit = rand.pick(['€', 'Kinder', 'ℓ']);
  const { p, gw } = paarFuer(rand, einheit);
  const pw = mul(gw, anteil(p));
  const gegenstand =
    einheit === '€'
      ? 'einen Geldbetrag'
      : einheit === 'Kinder'
        ? 'die Kinder einer Klasse'
        : 'die Füllmenge eines Tanks';
  const frage =
    einheit === '€'
      ? 'Wie viel Euro gehören zu diesem Abschnitt?'
      : einheit === 'Kinder'
        ? 'Wie viele Kinder gehören zu diesem Abschnitt?'
        : 'Wie viel Liter gehören zu diesem Abschnitt?';
  const h = hinweiseProzentwert(gw, p, einheit);
  return {
    variant: 'prozentstreifen-ablesen',
    params: { art: 'prozentstreifen-ablesen', p, gw, pw, einheit },
    prompt: `Der Prozentstreifen stellt ${gegenstand} dar. Der markierte Abschnitt ist gesucht. ${frage}`,
    promptFormula: null,
    figure: streifenProzentwert({ gw, p, einheit }),
    answerType: 'number',
    expected: pw,
    requiredForm: formFuer(pw, einheit),
    drafts: null,
    hint1: {
      text: 'Der ganze Streifen entspricht 100 %. Den Prozentsatz des markierten Abschnitts liest du am Abschnitt selbst ab, den Grundwert unter dem Streifen.',
      formula: null,
    },
    hint2: h.h2,
    solution: loesungProzentwert({ gw, p, pw, einheit }),
  };
}

// ---------------------------------------------------------------------------
// Stufe 3
// ---------------------------------------------------------------------------

const GEGENSTAENDE: readonly string[] = ['Fahrrad', 'Schreibtisch', 'Kühlschrank', 'Sofa', 'Fernseher'];

function rabatt(rand: RandomSource): Prop3Draft {
  const gegenstand = rand.pick(GEGENSTAENDE);
  const p = rand.pick([5, 10, 15, 20, 25, 30, 40, 50]);
  const gw = fromInteger(10 * rand.int(20, 60));
  const pw = mul(gw, anteil(p));
  const g = menge(gw, '€');
  const w = menge(pw, '€');
  if (rand.bool()) {
    return {
      variant: 'rabatt',
      params: { art: 'rabatt', modus: 'prozent', p, gw, pw, einheit: EINHEIT_PROZENT },
      prompt: `Ein ${gegenstand} kostet ${g.text}. Der Preis wird um ${w.text} gesenkt. Wie viel Prozent beträgt der Preisnachlass?`,
      promptFormula: null,
      figure: null,
      answerType: 'number',
      expected: fromInteger(p),
      requiredForm: 'integer',
      drafts: null,
      hint1: {
        text: `Der bisherige Preis ${g.text} ist der Grundwert zu 100 %. Der Preisnachlass ${w.text} wird mit diesem Grundwert verglichen.`,
        formula: null,
      },
      hint2: {
        text: `Rechne aus, wie viel 1 % des bisherigen Preises ist (${g.text} : 100). Zähle dann, wie oft dieser Wert in ${w.text} enthalten ist.`,
        formula: null,
      },
      solution: loesungProzentsatz({ gw, p, pw, einheit: '€' }),
    };
  }
  const h = hinweiseProzentwert(gw, p, '€');
  return {
    variant: 'rabatt',
    params: { art: 'rabatt', modus: 'prozentwert', p, gw, pw, einheit: '€' },
    prompt: `Ein ${gegenstand} kostet ${g.text}. Der Preis wird um ${p} % gesenkt. Um wie viel Euro wird der Preis gesenkt?`,
    promptFormula: null,
    figure: null,
    answerType: 'number',
    expected: pw,
    requiredForm: 'any',
    drafts: null,
    hint1: h.h1,
    hint2: h.h2,
    solution: loesungProzentwert({ gw, p, pw, einheit: '€' }),
  };
}

function preissteigerung(rand: RandomSource): Prop3Draft {
  const gegenstand = rand.pick(['Smartphone', 'Fahrrad', 'Fernseher', 'Ferienlager']);
  const p = rand.pick([5, 8, 10, 12, 15, 20, 25]);
  const gw = fromInteger(10 * rand.int(15, 60));
  const pw = mul(gw, anteil(p));
  const neu = mul(gw, anteil(PROZENT_GESAMT + p));
  const g = menge(gw, '€');
  const w = menge(pw, '€');
  const modus = rand.int(0, 2);
  if (modus === 0) {
    const h = hinweiseProzentwert(gw, p, '€');
    return {
      variant: 'preissteigerung',
      params: { art: 'preissteigerung', modus: 'prozentwert', p, gw, pw, einheit: '€' },
      prompt: `Ein ${gegenstand} kostet bisher ${g.text}. Der Preis steigt um ${p} %. Um wie viel Euro steigt der Preis?`,
      promptFormula: null,
      figure: null,
      answerType: 'number',
      expected: pw,
      requiredForm: 'any',
      drafts: null,
      hint1: h.h1,
      hint2: h.h2,
      solution: loesungProzentwert({ gw, p, pw, einheit: '€' }),
    };
  }
  if (modus === 1) {
    const h = hinweiseProzentsatz(gw, pw, '€');
    return {
      variant: 'preissteigerung',
      params: { art: 'preissteigerung', modus: 'prozentsatz', p, gw, pw, einheit: EINHEIT_PROZENT },
      prompt: `Ein ${gegenstand} kostet bisher ${g.text}. Ab Januar liegt der Preis bei ${menge(neu, '€').text}. Wie viel Prozent beträgt die Preiserhöhung?`,
      promptFormula: null,
      figure: null,
      answerType: 'number',
      expected: fromInteger(p),
      requiredForm: 'integer',
      drafts: null,
      hint1: {
        text: `Der bisherige Preis ${g.text} ist der Grundwert zu 100 %. Die Erhöhung ist der Unterschied zum neuen Preis.`,
        formula: null,
      },
      hint2: h.h2,
      solution: [
        {
          text: 'Erhöhung in Euro als Differenz der beiden Preise:',
          formula: `${menge(neu, '€').katex} - ${g.katex} = ${w.katex}`,
        },
        ...loesungProzentsatz({ gw, p, pw, einheit: '€' }),
      ],
    };
  }
  return {
    variant: 'preissteigerung',
    params: { art: 'preissteigerung', modus: 'neuer-preis', p, gw, pw, einheit: '€' },
    prompt: `Ein ${gegenstand} kostet bisher ${g.text}. Der Preis steigt um ${p} %. Wie viel Euro beträgt der neue Preis?`,
    promptFormula: null,
    figure: null,
    answerType: 'number',
    expected: neu,
    requiredForm: 'any',
    drafts: null,
    hint1: {
      text: `Der bisherige Preis ${g.text} entspricht 100 %. Die Erhöhung kommt als zweiter Schritt dazu.`,
      formula: null,
    },
    hint2: {
      text: `Berechne zuerst die Erhöhung: ${g.text} : 100 ergibt den Wert für 1 %, vervielfacht mit ${p} die Erhöhung in Euro. Addiere sie anschließend zum bisherigen Preis.`,
      formula: null,
    },
    solution: [
      {
        text: 'Erhöhung in Euro (Prozentwert):',
        formula: `${g.katex}\\cdot ${p} : ${PROZENT_GESAMT} = ${w.katex}`,
      },
      {
        text: 'Bisheriger Preis plus Erhöhung:',
        formula: `${g.katex} + ${w.katex} = ${menge(neu, '€').katex}`,
      },
      { text: `Der neue Preis beträgt ${menge(neu, '€').text}.`, formula: null },
    ],
  };
}

function sportstatistik(rand: RandomSource): Prop3Draft {
  const wirfe = 20 * rand.int(1, 4);
  const p = rand.pick([10, 20, 25, 40, 50, 60, 75, 80]);
  const treffer = mul(fromInteger(wirfe), anteil(p));
  const t = maszzahlText(treffer);
  const modus = rand.int(0, 2);
  if (modus === 0) {
    return {
      variant: 'sportstatistik',
      params: { art: 'sportstatistik', modus: 'prozent', p, wirfe, treffer, einheit: EINHEIT_PROZENT },
      prompt: `Eine Handballspielerin wirft in mehreren Spielen zusammen ${wirfe}-mal auf das Tor und erzielt ${t} Treffer. Wie viel Prozent ihrer Würfe waren Treffer?`,
      promptFormula: null,
      figure: null,
      answerType: 'number',
      expected: fromInteger(p),
      requiredForm: 'integer',
      drafts: null,
      hint1: {
        text: `Die ${wirfe} Würfe sind das Ganze (100 %), die ${t} Treffer sind der Teil davon.`,
        formula: null,
      },
      hint2: {
        text: `Rechne zuerst aus, wie viel 1 % der Würfe ist (${wirfe} : 100). Zähle dann, wie oft dieser Wert in ${t} enthalten ist.`,
        formula: null,
      },
      solution: loesungProzentsatzZahlen({
        gw: fromInteger(wirfe),
        p,
        pw: treffer,
        antwort: `Die Trefferquote beträgt ${prozentZahlText(fromInteger(p))}.`,
      }),
    };
  }
  if (modus === 1) {
    return {
      variant: 'sportstatistik',
      params: { art: 'sportstatistik', modus: 'treffer', p, wirfe, treffer, einheit: 'Treffer' },
      prompt: `Eine Handballspielerin wirft in mehreren Spielen zusammen ${wirfe}-mal auf das Tor. ${p} % ihrer Würfe waren Treffer. Wie viele Treffer hat sie erzielt?`,
      promptFormula: null,
      figure: null,
      answerType: 'number',
      expected: treffer,
      requiredForm: 'integer',
      drafts: null,
      hint1: {
        text: `Die ${wirfe} Würfe sind der Grundwert zu 100 %. Gesucht ist der Teil, der zu ${p} % gehört.`,
        formula: null,
      },
      hint2: {
        text: `Teile ${wirfe} durch 100, um den Wert für 1 % zu erhalten, und vervielfache das Ergebnis mit ${p}.`,
        formula: null,
      },
      solution: loesungProzentwertZahlen({
        gw: fromInteger(wirfe),
        p,
        pw: treffer,
        gwText: `${wirfe} Würfe`,
        antwort: `Sie hat ${t} Treffer erzielt.`,
      }),
    };
  }
  return {
    variant: 'sportstatistik',
    params: { art: 'sportstatistik', modus: 'wuerfe', p, wirfe, treffer, einheit: 'Würfe' },
    prompt: `Eine Handballspielerin erzielt in mehreren Spielen zusammen ${t} Treffer; das sind ${p} % ihrer Würfe. Wie oft hat sie geworfen?`,
    promptFormula: null,
    figure: null,
    answerType: 'number',
    expected: fromInteger(wirfe),
    requiredForm: 'integer',
    drafts: null,
    hint1: {
      text: `Die ${t} Treffer sind ein Teil der Würfe; gesucht ist das Ganze (100 %).`,
      formula: null,
    },
    hint2: {
      text: `Teile ${t} durch ${p}, um den Wert für 1 % zu erhalten, und vervielfache das Ergebnis mit 100.`,
      formula: null,
    },
    solution: loesungGrundwertZahlen({
      gw: fromInteger(wirfe),
      p,
      pw: treffer,
      pwText: `${t} Treffer`,
      antwort: `Zusammen waren es ${wirfe} Würfe.`,
    }),
  };
}

function personengruppe(rand: RandomSource): Prop3Draft {
  const p = rand.pick([10, 20, 25, 40, 50, 60, 75]);
  const gw = fromInteger(20 * rand.int(2, 20));
  const pw = mul(gw, anteil(p));
  const g = menge(gw, 'Personen');
  const w = menge(pw, 'Personen');
  const modus = rand.int(0, 2);
  if (modus === 0) {
    const h = hinweiseProzentsatz(gw, pw, 'Personen');
    return {
      variant: 'personengruppe',
      params: { art: 'personengruppe', modus: 'prozent', p, gw, pw, einheit: EINHEIT_PROZENT },
      prompt: `In einem Verein sind ${g.text}. ${w.text} davon sind Jugendliche. Wie viel Prozent der Mitglieder sind Jugendliche?`,
      promptFormula: null,
      figure: null,
      answerType: 'number',
      expected: fromInteger(p),
      requiredForm: 'integer',
      drafts: null,
      hint1: h.h1,
      hint2: h.h2,
      solution: loesungProzentsatz({ gw, p, pw, einheit: 'Personen' }),
    };
  }
  if (modus === 1) {
    const h = hinweiseProzentwert(gw, p, 'Personen');
    return {
      variant: 'personengruppe',
      params: { art: 'personengruppe', modus: 'prozentwert', p, gw, pw, einheit: 'Personen' },
      prompt: `In einem Verein sind ${g.text}. ${p} % davon sind Jugendliche. Wie viele Jugendliche sind das?`,
      promptFormula: null,
      figure: null,
      answerType: 'number',
      expected: pw,
      requiredForm: 'integer',
      drafts: null,
      hint1: h.h1,
      hint2: h.h2,
      solution: loesungProzentwert({ gw, p, pw, einheit: 'Personen' }),
    };
  }
  const h = hinweiseGrundwert(pw, p, 'Personen');
  return {
    variant: 'personengruppe',
    params: { art: 'personengruppe', modus: 'grundwert', p, gw, pw, einheit: 'Personen' },
    prompt: `In einem Verein sind ${maszzahlText(pw)} Jugendliche. Sie stellen ${p} % aller Mitglieder. Wie viele Mitglieder hat der Verein?`,
    promptFormula: null,
    figure: null,
    answerType: 'number',
    expected: gw,
    requiredForm: 'integer',
    drafts: null,
    hint1: h.h1,
    hint2: h.h2,
    solution: loesungGrundwert({ gw, p, pw, einheit: 'Personen' }),
  };
}

function fuellstand(rand: RandomSource): Prop3Draft {
  const p = rand.pick([10, 20, 25, 40, 50, 60, 75]);
  const liter = 20 * rand.int(10, 60);
  const inHektoliter = rand.bool() && liter % 100 === 0;
  const gross = inHektoliter ? makeRational(liter, 100) : fromInteger(liter);
  const gw = fromInteger(liter);
  const pw = mul(gw, anteil(p));
  const g = menge(gross, inHektoliter ? 'hℓ' : 'ℓ');
  const w = menge(pw, 'ℓ');
  const modus = rand.int(0, 2);
  const umrechnung = inHektoliter
    ? 'Rechne zuerst die Füllmenge in Liter um (1 hℓ = 100 ℓ). '
    : '';
  if (modus === 0) {
    return {
      variant: 'fuellstand',
      params: { art: 'fuellstand', modus: 'prozentwert', p, gw, pw, einheit: 'ℓ' },
      prompt: `Ein Tank fasst ${g.text}. Er ist zu ${p} % gefüllt. Wie viel Liter sind im Tank?${inHektoliter ? ' Gib das Ergebnis in Litern an.' : ''}`,
      promptFormula: null,
      figure: streifenProzentwert({ gw, p, einheit: 'ℓ' }),
      answerType: 'number',
      expected: pw,
      requiredForm: 'integer',
      drafts: null,
      hint1: {
        text: `Der Tank fasst ${g.text}, das sind 100 %. Gesucht ist der Teil, der zu ${p} % gehört.`,
        formula: null,
      },
      hint2: {
        text: `${umrechnung}Teile den Tankinhalt in Litern durch 100 und vervielfache das Ergebnis mit ${p}.`,
        formula: null,
      },
      solution: [
        ...(inHektoliter
          ? [{ text: 'In Liter umrechnen:', formula: `${g.katex} = ${maszzahlKatex(gw)}\\ \\ell` }]
          : []),
        ...loesungProzentwert({ gw, p, pw, einheit: 'ℓ' }),
      ],
    };
  }
  if (modus === 1) {
    return {
      variant: 'fuellstand',
      params: { art: 'fuellstand', modus: 'prozentsatz', p, gw, pw, einheit: EINHEIT_PROZENT },
      prompt: `Ein Tank fasst ${g.text}. Es sind ${w.text} eingefüllt. Wie viel Prozent des Tanks sind gefüllt?`,
      promptFormula: null,
      figure: null,
      answerType: 'number',
      expected: fromInteger(p),
      requiredForm: 'integer',
      drafts: null,
      hint1: {
        text: `Der ganze Tank ${g.text} entspricht 100 %, die eingefüllte Menge ${w.text} ist der Teil davon.`,
        formula: null,
      },
      hint2: {
        text: `${umrechnung}Rechne aus, wie viel 1 % des Tankinhalts ist, und zähle, wie oft dieser Wert in ${w.text} enthalten ist.`,
        formula: null,
      },
      solution: [
        ...(inHektoliter
          ? [{ text: 'In Liter umrechnen:', formula: `${g.katex} = ${maszzahlKatex(gw)}\\ \\ell` }]
          : []),
        ...loesungProzentsatz({ gw, p, pw, einheit: 'ℓ' }),
      ],
    };
  }
  return {
    variant: 'fuellstand',
    params: { art: 'fuellstand', modus: 'grundwert', p, gw, pw, einheit: 'ℓ' },
    prompt: `Ein Tank ist zu ${p} % gefüllt. Das sind ${w.text}. Wie viel Liter fasst der Tank?`,
    promptFormula: null,
    figure: null,
    answerType: 'number',
    expected: gw,
    requiredForm: 'integer',
    drafts: null,
    hint1: {
      text: `Die eingefüllte Menge ${w.text} entspricht ${p} %. Gesucht ist der ganze Tank (100 %).`,
      formula: null,
    },
    hint2: {
      text: `Teile ${w.text} durch ${p}, um den Wert für 1 % zu erhalten, und vervielfache das Ergebnis mit 100.`,
      formula: null,
    },
    solution: loesungGrundwert({ gw, p, pw, einheit: 'ℓ' }),
  };
}

// ---------------------------------------------------------------------------
// Generator
// ---------------------------------------------------------------------------

function level1(request: GeneratorRequest): Prop3Draft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  const art = rand.int(0, 3);
  if (art === 0) return prozentwertEinfach(rand);
  if (art === 1) return grundwertEinfach(rand);
  if (art === 2) return prozentzahlEinfach(rand);
  return groesseErkennen(rand);
}

function level2(request: GeneratorRequest): Prop3Draft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  const art = rand.int(0, 3);
  if (art === 0) return prozentwertAllgemein(rand);
  if (art === 1) return grundwertBerechnen(rand);
  if (art === 2) return prozentsatzBerechnen(rand);
  return prozentstreifenAblesen(rand);
}

function level3(request: GeneratorRequest): Prop3Draft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const art = rand.int(0, 4);
  if (art === 0) return rabatt(rand);
  if (art === 1) return preissteigerung(rand);
  if (art === 2) return sportstatistik(rand);
  if (art === 3) return personengruppe(rand);
  return fuellstand(rand);
}

function generate(request: GeneratorRequest): MathTask {
  const level = levelOrThrow(request.level);
  const draft = level === 1 ? level1(request) : level === 2 ? level2(request) : level3(request);
  const basis = {
    generatorId: GENERATOR_ID,
    topicId: PROP_TOPIC_ID,
    grade: 6 as const,
    request,
    variant: draft.variant,
    params: draft.params,
    prompt: draft.prompt,
    promptFormula: draft.promptFormula,
    figure: draft.figure,
    hint1: draft.hint1,
    hint2: draft.hint2,
    solution: draft.solution,
  };
  if (draft.answerType === 'single_choice') {
    const rand = createRandom(`${GENERATOR_ID}|Auswahl|L${level}|${request.seed}`);
    const gewaehlt = choiceSet(draft.drafts ?? [], rand);
    return buildTask({
      ...basis,
      answerType: 'single_choice',
      expected: fromInteger(gewaehlt.expectedIndex),
      requiredForm: 'any',
      targetDenominator: null,
      choices: gewaehlt.choices,
      expectedChoiceId: gewaehlt.expectedChoiceId,
    });
  }
  return buildTask({
    ...basis,
    answerType: 'number',
    expected: draft.expected,
    requiredForm: draft.requiredForm,
    targetDenominator: null,
  });
}

export const prop03: GeneratorDefinition = {
  generatorId: GENERATOR_ID,
  topicId: PROP_TOPIC_ID,
  grade: 6,
  generate,
};
