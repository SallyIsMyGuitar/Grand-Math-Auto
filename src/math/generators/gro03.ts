// M05-GRO-03: Rechnen mit Größen (Jahrgangsstufe 5).
// LehrplanPLUS Realschule 5, Lernbereich 4 (Größen); Grundlegende Inhalte 5
// (Stand 23.04.2025), Abschnitt „Größen und Maßstab“, S. 6–7.
//
// Stufe 1: Addition, Subtraktion, Vervielfachen und Teilen gleichartiger Größen
//          in derselben Einheit (große Einheiten in Kommaschreibweise).
// Stufe 2: Rechnen mit unterschiedlichen Einheiten derselben Größenart,
//          Kommaschreibweise und einfache Sachaufgaben.
// Stufe 3: mehrschrittige Sachaufgaben und Entnahme der Angaben aus einer
//          einfachen Tabelle (deklarative Daten, kein Renderer).
//
// Nur gleichartige Größen werden verrechnet; Massen, Längen und Hohlmaße
// bleiben positiv, Divisionen haben einen Divisor ungleich null. Die
// Zieleinheit ist immer vorgegeben.

import type {
  GeneratorDefinition,
  GeneratorRequest,
  Hint,
  MathTask,
  Rational,
  SolutionStep,
  TaskFigure,
  TaskParamValue,
} from '../types';
import type { QuantityKind } from '../units';
import { fromInteger, makeRational, add, sub, mul } from '../rational';
import { createRandom } from '../random';
import { QUANTITY_KINDS, convertQuantity, getUnit, maszzahlText, quantityKatex, unitInText, unitsOf, unitTex } from '../units';
import { buildTask, levelOrThrow } from './helpers';
import { conversionPairs, geldText } from './groHelpers';
import { MINUS } from '../formatting';

const GENERATOR_ID = 'M05-GRO-03';
const TOPIC_ID = 'RS-M5-LB4';

interface Gro3Draft {
  readonly variant: string;
  readonly params: Record<string, TaskParamValue | readonly TaskParamValue[]>;
  readonly prompt: string;
  readonly promptFormula: string | null;
  readonly figure: TaskFigure | null;
  readonly ergebnis: Rational;
  readonly hint1: Hint;
  readonly hint2: Hint;
  readonly solution: readonly SolutionStep[];
}

/** Zulässige Werte je Einheit auf Niveau 1: Vielfache `k` von 1/`nenner` · `schritt`. */
interface Wertebereich {
  readonly nenner: number;
  readonly schritt: number;
  readonly min: number;
  readonly max: number;
}

/**
 * Große Einheiten in Kommaschreibweise, kleine Einheiten und Zeiten ganzzahlig. Reine Rechnungen wie 4 ℓ + 8 ℓ liegen
 * unter dem Niveau der Zielgruppe (AN-E4).
 */
const WERTE: Readonly<Record<string, Wertebereich>> = {
  '€': { nenner: 20, schritt: 1, min: 25, max: 400 },
  t: { nenner: 10, schritt: 1, min: 12, max: 95 },
  kg: { nenner: 20, schritt: 1, min: 5, max: 200 },
  g: { nenner: 1, schritt: 5, min: 25, max: 190 },
  mg: { nenner: 1, schritt: 5, min: 25, max: 190 },
  km: { nenner: 10, schritt: 1, min: 12, max: 250 },
  m: { nenner: 20, schritt: 1, min: 15, max: 240 },
  dm: { nenner: 10, schritt: 1, min: 12, max: 95 },
  cm: { nenner: 10, schritt: 1, min: 12, max: 400 },
  mm: { nenner: 1, schritt: 1, min: 15, max: 250 },
  d: { nenner: 1, schritt: 1, min: 12, max: 90 },
  h: { nenner: 1, schritt: 1, min: 12, max: 90 },
  min: { nenner: 1, schritt: 1, min: 15, max: 180 },
  s: { nenner: 1, schritt: 1, min: 15, max: 180 },
  'hℓ': { nenner: 10, schritt: 1, min: 12, max: 80 },
  'ℓ': { nenner: 20, schritt: 1, min: 10, max: 200 },
  'mℓ': { nenner: 1, schritt: 5, min: 25, max: 190 },
};

/** Zieht eine Maßzahl; bei Kommaschreibweise nie ganzzahlig. */
function zieheWert(rand: ReturnType<typeof createRandom>, w: Wertebereich, max: number): Rational {
  const k = rand.int(w.min, Math.max(w.min, max));
  return makeRational((k % w.nenner === 0 && w.nenner > 1 ? k + 1 : k) * w.schritt, w.nenner);
}

/** Geldbeträge mit zwei Nachkommastellen, sonst die kürzeste Dezimalschreibweise. */
const mzText = (wert: Rational, einheit: string): string => (einheit === '€' ? geldText(wert) : maszzahlText(wert));
const mzTex = (wert: Rational, einheit: string): string => mzText(wert, einheit).replace(',', '{,}');
const groesseTex = (wert: Rational, einheit: string): string => `${mzTex(wert, einheit)}\\ ${unitTex(einheit)}`;

function level1(request: GeneratorRequest): Gro3Draft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  const kind = rand.pick(QUANTITY_KINDS);
  // Cent-Beträge unter 1 € bleiben außen vor: zu leicht und als Preise meist unrealistisch.
  const einheit = rand.pick(unitsOf(kind).filter((u) => u.symbol in WERTE)).symbol;
  const bereich = WERTE[einheit] as Wertebereich;
  const art = rand.pick(['summe', 'differenz', 'vielfaches', 'teilung'] as const);
  const mz = (wert: Rational): string => mzText(wert, einheit);
  const tex = (wert: Rational): string => mzTex(wert, einheit);
  const gr = (wert: Rational): string => groesseTex(wert, einheit);
  const komma = bereich.nenner > 1;

  if (art === 'summe' || art === 'differenz') {
    let a = zieheWert(rand, bereich, bereich.max);
    let b = zieheWert(rand, bereich, bereich.max);
    if (art === 'differenz') {
      if (b.n * a.d > a.n * b.d) {
        [a, b] = [b, a];
      }
      if (a.n * b.d === b.n * a.d) {
        // Gleiche Werte: Minuend um eine ganze Einheit bzw. um fünf Schritte vergrößern (Kommaschreibweise bleibt).
        a = add(a, fromInteger(komma ? 1 : 5 * bereich.schritt));
      }
    }
    const zeichen = art === 'summe' ? '+' : '-';
    const ergebnis = art === 'summe' ? add(a, b) : sub(a, b);
    return {
      variant: art,
      params: { art, operanden: [a, b], einheit },
      prompt: `${art === 'summe' ? 'Addiere' : 'Subtrahiere'} die beiden Größen. Gib das Ergebnis in ${unitInText(einheit)} an.`,
      promptFormula: `${gr(a)} ${zeichen} ${gr(b)} = \\;?\\ ${unitTex(einheit)}`,
      figure: null,
      ergebnis,
      hint1: {
        text: `Beide Angaben stehen bereits in derselben Einheit. ${art === 'summe' ? 'Addiere die Maßzahlen; die Maßeinheit bleibt erhalten.' : 'Subtrahiere die kleinere Maßzahl von der größeren; die Maßeinheit bleibt erhalten.'}`,
        formula: null,
      },
      hint2: {
        text: `Rechne ${mz(a)} ${art === 'summe' ? '+' : MINUS} ${mz(b)}${komma ? '. Schreibe dabei Komma unter Komma' : ''} und ergänze die Maßeinheit ${einheit}.`,
        formula: null,
      },
      solution: [
        {
          text: `Beide Größen haben dieselbe Maßeinheit; die Maßzahlen werden ${art === 'summe' ? 'addiert' : 'subtrahiert'}:`,
          formula: `${tex(a)} ${zeichen} ${tex(b)} = ${tex(ergebnis)}`,
        },
        { text: `Ergebnis mit Maßeinheit:`, formula: `${gr(a)} ${zeichen} ${gr(b)} = ${gr(ergebnis)}` },
        { text: `Das Ergebnis lautet ${mz(ergebnis)} ${einheit}.`, formula: null },
      ],
    };
  }

  if (art === 'vielfaches') {
    const faktor = rand.int(3, 8);
    const wert = zieheWert(rand, bereich, Math.floor(bereich.max / faktor));
    const ergebnis = mul(wert, fromInteger(faktor));
    return {
      variant: art,
      params: { art, operanden: [wert], faktor, einheit },
      prompt: `Vervielfache die Größe mit der natürlichen Zahl ${faktor}. Gib das Ergebnis in ${unitInText(einheit)} an.`,
      promptFormula: `${faktor} \\cdot ${gr(wert)} = \\;?\\ ${unitTex(einheit)}`,
      figure: null,
      ergebnis,
      hint1: {
        text: `Eine Größe wird mit einer natürlichen Zahl vervielfacht, indem die Maßzahl mit dieser Zahl multipliziert wird; die Maßeinheit bleibt erhalten.`,
        formula: null,
      },
      hint2: {
        text: `Multipliziere die Maßzahl ${mz(wert)} mit ${faktor} und behalte die Maßeinheit ${einheit} bei.`,
        formula: null,
      },
      solution: [
        { text: `Maßzahl mit dem Faktor multiplizieren:`, formula: `${faktor} \\cdot ${tex(wert)} = ${tex(ergebnis)}` },
        { text: `Ergebnis mit Maßeinheit:`, formula: `${faktor} \\cdot ${gr(wert)} = ${gr(ergebnis)}` },
        { text: `Das Ergebnis lautet ${mz(ergebnis)} ${einheit}.`, formula: null },
      ],
    };
  }

  // Teilung rückwärts erzeugt: Ergebnis · Divisor = Ausgangsgröße.
  const divisor = rand.int(3, 9);
  const wert = zieheWert(rand, bereich, Math.floor(bereich.max / 2));
  const dividend = mul(wert, fromInteger(divisor));
  return {
    variant: art,
    params: { art, operanden: [dividend], divisor, einheit },
    prompt: `Teile die Größe durch die natürliche Zahl ${divisor}. Gib das Ergebnis in ${unitInText(einheit)} an.`,
    promptFormula: `${gr(dividend)} : ${divisor} = \\;?\\ ${unitTex(einheit)}`,
    figure: null,
    ergebnis: wert,
    hint1: {
      text: `Eine Größe wird durch eine natürliche Zahl ungleich null geteilt, indem die Maßzahl durch diese Zahl dividiert wird; die Maßeinheit bleibt erhalten.`,
      formula: null,
    },
    hint2: {
      text: `Dividiere die Maßzahl ${mz(dividend)} durch ${divisor} und behalte die Maßeinheit ${einheit} bei.`,
      formula: null,
    },
    solution: [
      { text: `Maßzahl durch den Divisor dividieren:`, formula: `${tex(dividend)} : ${divisor} = ${tex(wert)}` },
      { text: `Ergebnis mit Maßeinheit:`, formula: `${gr(dividend)} : ${divisor} = ${gr(wert)}` },
      { text: `Das Ergebnis lautet ${mz(wert)} ${einheit}.`, formula: null },
    ],
  };
}

/** Alltagstaugliche Einheitenpaare der Sachaufgaben: Größenordnung des Gegenstands passt zu beiden Einheiten. */
const ALLTAGS_PAARE: Readonly<Record<QuantityKind, readonly string[]>> = {
  geld: ['€/ct'],
  masse: ['kg/g'],
  laenge: ['m/cm'],
  zeit: ['h/min'],
  hohlmass: ['ℓ/mℓ'],
};

/** Summe oder Differenz mit zwei verschiedenen Einheiten derselben Größenart. */
function mixedDraft(kind: QuantityKind, rand: ReturnType<typeof createRandom>, sachkontext: boolean): Gro3Draft {
  const erlaubt = ALLTAGS_PAARE[kind];
  const pair = rand.pick(
    conversionPairs(kind).filter(
      (p) => p.faktor % 4 === 0 && (!sachkontext || erlaubt.includes(`${p.gross}/${p.klein}`)),
    ),
  );
  const art: 'summe' | 'differenz' = rand.bool() ? 'summe' : 'differenz';
  const a = rand.int(1, 4);
  const viertel = rand.int(1, 3);
  const b = (viertel * pair.faktor) / 4;
  const zielGross = rand.bool();
  const ziel = zielGrobUnit(zielGross, pair);

  const aZiel = ziel === pair.gross ? fromInteger(a) : fromInteger(a * pair.faktor);
  const bZiel = ziel === pair.klein ? fromInteger(b) : makeRational(b, pair.faktor);
  const ergebnis = art === 'summe' ? add(aZiel, bZiel) : sub(aZiel, bZiel);
  if (ergebnis.n <= 0) {
    throw new Error('Nicht positive Größe erzeugt.');
  }
  const kontext = sachkontext ? `${SACHKONTEXT[kind](art, a, pair.gross, b, pair.klein)} ` : '';
  const prompt = `${kontext}Gib das Ergebnis in ${unitInText(ziel)} an.`;

  return {
    variant: sachkontext ? 'sachaufgabe' : 'verschiedene-einheiten',
    params: { groesse: kind, art, a, b, gross: pair.gross, klein: pair.klein, ziel },
    prompt,
    promptFormula: sachkontext
      ? null
      : `${quantityKatex(fromInteger(a), pair.gross)} ${art === 'summe' ? '+' : '-'} ${quantityKatex(fromInteger(b), pair.klein)} = \\;?\\ ${unitTex(ziel)}`,
    figure: null,
    ergebnis,
    hint1: {
      text: `Die beiden Angaben stehen in verschiedenen Einheiten derselben Größenart. Rechne zuerst beide Angaben in die verlangte Einheit um und verrechne dann die Maßzahlen.`,
      formula: `1\\ ${unitTex(pair.gross)} = ${pair.faktor}\\ ${unitTex(pair.klein)}`,
    },
    hint2: {
      text: `Die Umrechnungszahl beträgt ${pair.faktor}: ${a} ${pair.gross} sind ${a * pair.faktor} ${pair.klein}. Schreibe beide Angaben in ${ziel} und verrechne dann die Maßzahlen.`,
      formula: null,
    },
    solution: [
      {
        text: `Umrechnungszahl der beiden Einheiten:`,
        formula: `1\\ ${unitTex(pair.gross)} = ${pair.faktor}\\ ${unitTex(pair.klein)}`,
      },
      ...(pair.gross === ziel
        ? []
        : [
            {
              text: `Erste Angabe in die Zieleinheit umrechnen:`,
              formula: `${quantityKatex(fromInteger(a), pair.gross)} = ${quantityKatex(aZiel, ziel)}`,
            },
          ]),
      ...(pair.klein === ziel
        ? []
        : [
            {
              text: `Zweite Angabe in die Zieleinheit umrechnen:`,
              formula: `${quantityKatex(fromInteger(b), pair.klein)} = ${quantityKatex(bZiel, ziel)}`,
            },
          ]),
      {
        text: `Nun sind beide Angaben gleichartig; ${art === 'summe' ? 'addieren' : 'subtrahieren'}:`,
        formula: `${quantityKatex(aZiel, ziel)} ${art === 'summe' ? '+' : '-'} ${quantityKatex(bZiel, ziel)} = ${quantityKatex(ergebnis, ziel)}`,
      },
      { text: `Das Ergebnis lautet ${maszzahlText(ergebnis)} ${ziel}.`, formula: null },
    ],
  };
}

function zielGrobUnit(zielGrob: boolean, pair: { gross: string; klein: string }): string {
  return zielGrob ? pair.gross : pair.klein;
}

/** Sachtexte mit eindeutiger Fragestellung; die gesuchte Größe steht im Text, die Zieleinheit im Zusatzsatz. */
const SACHKONTEXT: Readonly<Record<QuantityKind, (art: 'summe' | 'differenz', a: number, gross: string, b: number, klein: string) => string>> = {
  geld: (art, a, gross, b, klein) =>
    art === 'summe'
      ? `Ein Einkauf kostet ${a} ${gross}, dazu kommen ${b} ${klein} für eine Tüte. Wie viel kostet alles zusammen?`
      : `Ein Einkauf kostet ${a} ${gross}; mit einem Gutschein werden ${b} ${klein} abgezogen. Wie viel muss bezahlt werden?`,
  masse: (art, a, gross, b, klein) =>
    art === 'summe'
      ? `Auf eine Waage kommen ${a} ${gross} Mehl und ${b} ${klein} Zucker. Wie schwer ist beides zusammen?`
      : `Ein Paket wiegt mit Verpackung ${a} ${gross}; die Verpackung allein wiegt ${b} ${klein}. Wie schwer ist der Inhalt ohne Verpackung?`,
  laenge: (art, a, gross, b, klein) =>
    art === 'summe'
      ? `Zwei Stäbe sind ${a} ${gross} und ${b} ${klein} lang und werden aneinandergelegt. Wie lang sind sie zusammen?`
      : `Ein Seil ist ${a} ${gross} lang; ein Stück von ${b} ${klein} wird abgeschnitten. Wie lang ist der Rest?`,
  zeit: (art, a, gross, b, klein) =>
    art === 'summe'
      ? `Ein Bastelprojekt braucht ${a} ${gross} für die Vorbereitung und ${b} ${klein} für die Ausführung. Wie lange dauert es insgesamt?`
      : `Ein Film dauert ohne Pause insgesamt ${a} ${gross}. Nach ${b} ${klein} wird die Vorführung unterbrochen. Wie lang ist der Teil des Films, der danach noch zu sehen ist?`,
  hohlmass: (art, a, gross, b, klein) =>
    art === 'summe'
      ? `In einen Krug werden ${a} ${gross} Wasser und ${b} ${klein} Saft gefüllt. Wie viel Flüssigkeit ist im Krug?`
      : `Ein Kanister enthält ${a} ${gross}; daraus werden ${b} ${klein} entnommen. Wie viel Flüssigkeit bleibt im Kanister?`,
};

interface L3Config {
  readonly kind: QuantityKind;
  readonly gross: string;
  readonly klein: string;
  /** Tabellenposten (Gegenstände, deren Größe zur Größenart passt). */
  readonly waren: readonly string[];
  /** Spaltenüberschrift der Tabelle und Fragesatz zur Größenart. */
  readonly spalte: string;
  readonly tabellenFrage: string;
  /** Mehrschrittige Sachaufgabe: Stückwerte der gleichartigen Teile (Größenordnung passt zum Gegenstand). */
  readonly stueckWerte: readonly Rational[];
  /** Bezeichnung des Gesamtwerts in Hinweisen und Lösung („Masse“, „Länge“, „Flüssigkeitsmenge“). */
  readonly gesamtWort: string;
  /** Aufgabentext der mehrschrittigen Variante (nur für Kinds mit Sachbezug). */
  readonly mehrschrittig: ((anzahl: number, jeStueck: string, zusatz: string) => string) | null;
}

const L3_KINDS: readonly L3Config[] = [
  {
    kind: 'masse',
    gross: 'kg',
    klein: 'g',
    waren: ['Mehl', 'Zucker', 'Reis'],
    spalte: 'Masse je Packung',
    tabellenFrage: 'Wie viel wiegen alle Packungen zusammen?',
    stueckWerte: [
      { n: 1, d: 2 },
      { n: 3, d: 4 },
      { n: 5, d: 4 },
      { n: 3, d: 2 },
      { n: 5, d: 2 },
    ],
    gesamtWort: 'Masse',
    mehrschrittig: (anzahl, jeStueck, zusatz) =>
      `Für ein Fest werden ${anzahl} Beutel Äpfel mit je ${jeStueck} kg gekauft. Zusätzlich werden ${zusatz} g Nüsse gekauft. Wie viel Kilogramm Lebensmittel sind es insgesamt?`,
  },
  {
    kind: 'hohlmass',
    gross: 'ℓ',
    klein: 'mℓ',
    waren: ['Saft', 'Wasser', 'Sirup'],
    spalte: 'Inhalt je Flasche',
    tabellenFrage: 'Wie viel Flüssigkeit ist es insgesamt?',
    stueckWerte: [
      { n: 1, d: 2 },
      { n: 3, d: 4 },
      { n: 5, d: 4 },
      { n: 3, d: 2 },
    ],
    gesamtWort: 'Flüssigkeitsmenge',
    mehrschrittig: (anzahl, jeStueck, zusatz) =>
      `Für ein Schulfest werden ${anzahl} Flaschen Apfelsaft mit je ${jeStueck} ℓ bereitgestellt. Außerdem steht ein Krug mit ${zusatz} mℓ Wasser da. Wie viel Liter Flüssigkeit sind es insgesamt?`,
  },
  {
    kind: 'laenge',
    gross: 'm',
    klein: 'cm',
    waren: ['Kabel', 'Schnur', 'Band'],
    spalte: 'Länge je Stück',
    tabellenFrage: 'Wie lang sind alle Stücke zusammen?',
    stueckWerte: [
      { n: 1, d: 2 },
      { n: 3, d: 4 },
      { n: 3, d: 2 },
      { n: 5, d: 2 },
      { n: 7, d: 2 },
    ],
    gesamtWort: 'Länge',
    mehrschrittig: (anzahl, jeStueck, zusatz) =>
      `Für eine Lichterkette werden ${anzahl} Kabelstücke mit je ${jeStueck} m verwendet. Zusätzlich wird ein weiteres Kabelstück von ${zusatz} cm benötigt. Wie viel Meter Kabel werden insgesamt gebraucht?`,
  },
  {
    kind: 'geld',
    gross: '€',
    klein: 'ct',
    waren: ['Hefte', 'Stifte', 'Ordner'],
    spalte: 'Preis je Stück',
    tabellenFrage: 'Wie viel kosten alle Posten zusammen?',
    stueckWerte: [
      { n: 1, d: 2 },
      { n: 3, d: 4 },
      { n: 5, d: 4 },
      { n: 3, d: 2 },
      { n: 5, d: 2 },
    ],
    gesamtWort: 'Gesamtpreis',
    mehrschrittig: null,
  },
];

function level2(request: GeneratorRequest): Gro3Draft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  const kind = rand.pick(QUANTITY_KINDS);
  return mixedDraft(kind, rand, rand.bool());
}

function level3(request: GeneratorRequest): Gro3Draft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const mehrschrittig = rand.bool();
  const konfig = mehrschrittig ? rand.pick(L3_KINDS.filter((k) => k.mehrschrittig !== null)) : rand.pick(L3_KINDS);
  const { gross, klein } = konfig;
  const faktor = getUnit(gross).factor / getUnit(klein).factor;

  if (mehrschrittig && konfig.mehrschrittig !== null) {
    const anzahl = rand.int(2, 9);
    const jeStueck = rand.pick(konfig.stueckWerte);
    const zusatz = (rand.int(1, 3) * faktor) / 4;
    const teil = mul(fromInteger(anzahl), jeStueck);
    const zusatzGross = makeRational(zusatz, faktor);
    const ergebnis = add(teil, zusatzGross);
    const wort = konfig.gesamtWort;
    return {
      variant: 'mehrschrittig',
      params: {
        groesse: konfig.kind,
        anzahl,
        jeStueck: { n: jeStueck.n, d: jeStueck.d },
        zusatz,
        gross,
        klein,
        ziel: gross,
      },
      prompt: `${konfig.mehrschrittig(anzahl, maszzahlText(jeStueck), String(zusatz))} Gib das Ergebnis in ${unitInText(gross)} an.`,
      promptFormula: null,
      figure: null,
      ergebnis,
      hint1: {
        text: `Rechne zuerst den Gesamtwert der ${anzahl} gleichartigen Teile aus (Anzahl mal Wert je Teil). Forme dann die Zusatzangabe in ${getUnit(gross).name} um und addiere beide Anteile.`,
        formula: null,
      },
      hint2: {
        text: `Multipliziere ${maszzahlText(jeStueck)} ${gross} mit ${anzahl}; rechne ${zusatz} ${klein} mit der Umrechnungszahl ${faktor} in ${gross} um und addiere.`,
        formula: null,
      },
      solution: [
        {
          text: `${wort} der ${anzahl} gleichartigen Teile:`,
          formula: `${anzahl} \\cdot ${quantityKatex(jeStueck, gross)} = ${quantityKatex(teil, gross)}`,
        },
        {
          text: `Zusatzangabe in die größere Einheit umrechnen:`,
          formula: `${quantityKatex(fromInteger(zusatz), klein)} = ${quantityKatex(zusatzGross, gross)}`,
        },
        {
          text: `Beide Anteile addieren:`,
          formula: `${quantityKatex(teil, gross)} + ${quantityKatex(zusatzGross, gross)} = ${quantityKatex(ergebnis, gross)}`,
        },
        { text: `Insgesamt sind es ${maszzahlText(ergebnis)} ${gross}.`, formula: null },
      ],
    };
  }

  const postenAnzahl = rand.bool() ? 2 : 3;
  const namen = konfig.waren;
  const posten: { anzahl: number; wert: Rational; einheit: string }[] = [];
  const zeilen: string[][] = [];
  let summe = fromInteger(0);
  for (let i = 0; i < postenAnzahl; i++) {
    const anzahl = rand.int(2, 6);
    const wert = rand.pick(konfig.stueckWerte);
    const inKlein = i === 1;
    const einheit = inKlein ? klein : gross;
    const wertAngezeigt = inKlein ? mul(wert, fromInteger(faktor)) : wert;
    posten.push({ anzahl, wert: wertAngezeigt, einheit });
    zeilen.push([namen[i] ?? 'Ware', String(anzahl), `${maszzahlText(wertAngezeigt)} ${einheit}`]);
    const inGross = inKlein ? wert : wertAngezeigt;
    summe = add(summe, mul(fromInteger(anzahl), inGross));
  }
  const ergebnis = summe;
  const figure: TaskFigure = {
    kind: 'tabelle',
    spalten: ['Posten', 'Anzahl', konfig.spalte],
    zeilen,
  };
  const teilschritte: SolutionStep[] = posten.map((p, index) => ({
    text: `Teilwert für ${namen[index] ?? 'Ware'} berechnen:`,
    formula: `${p.anzahl} \\cdot ${quantityKatex(p.wert, p.einheit)} = ${quantityKatex(mul(fromInteger(p.anzahl), p.wert), p.einheit)}`,
  }));
  const inGross = (p: (typeof posten)[number]): Rational => convertQuantity(mul(fromInteger(p.anzahl), p.wert), p.einheit, gross);
  const umrechnungen: SolutionStep[] = posten
    .filter((p) => p.einheit !== gross)
    .map((p) => ({
      text: `In ${getUnit(gross).name} umrechnen:`,
      formula: `${quantityKatex(mul(fromInteger(p.anzahl), p.wert), p.einheit)} = ${quantityKatex(inGross(p), gross)}`,
    }));
  return {
    variant: 'tabelle',
    params: {
      groesse: konfig.kind,
      gross,
      klein,
      ziel: gross,
      anzahlen: posten.map((p) => p.anzahl),
      werte: posten.map((p) => ({ n: p.wert.n, d: p.wert.d })),
      einheiten: posten.map((p) => p.einheit),
    },
    prompt: `Die Tabelle zeigt mehrere Posten mit Anzahl und ${konfig.spalte}. ${konfig.tabellenFrage} Gib das Ergebnis in ${unitInText(gross)} an.`,
    promptFormula: null,
    figure,
    ergebnis,
    hint1: {
      text: `Entnimm der Tabelle je Zeile die Anzahl und den Wert je Stück, berechne daraus den Wert des Postens und addiere alle Posten. Achte auf die Einheiten.`,
      formula: null,
    },
    hint2: {
      text: `Rechne die Zeile mit der kleineren Einheit (${klein}) zuerst in ${gross} um; die Umrechnungszahl beträgt ${faktor}.`,
      formula: null,
    },
    solution: [
      ...teilschritte,
      ...umrechnungen,
      {
        text: `Alle Posten addieren (in ${gross}):`,
        formula: `${posten
          .map((p) => quantityKatex(inGross(p), gross))
          .join(' + ')} = ${quantityKatex(ergebnis, gross)}`,
      },
      { text: `Insgesamt sind es ${maszzahlText(ergebnis)} ${gross}.`, formula: null },
    ],
  };
}

function generate(request: GeneratorRequest): MathTask {
  const level = levelOrThrow(request.level);
  const draft = level === 1 ? level1(request) : level === 2 ? level2(request) : level3(request);
  return buildTask({
    generatorId: GENERATOR_ID,
    topicId: TOPIC_ID,
    grade: 5,
    request,
    variant: draft.variant,
    params: draft.params,
    prompt: draft.prompt,
    promptFormula: draft.promptFormula,
    figure: draft.figure,
    answerType: 'number',
    expected: draft.ergebnis,
    requiredForm: draft.ergebnis.d === 1 ? 'integer' : 'any',
    targetDenominator: null,
    hint1: draft.hint1,
    hint2: draft.hint2,
    solution: draft.solution,
  });
}

export const gro03: GeneratorDefinition = {
  generatorId: GENERATOR_ID,
  topicId: TOPIC_ID,
  grade: 5,
  generate,
};
