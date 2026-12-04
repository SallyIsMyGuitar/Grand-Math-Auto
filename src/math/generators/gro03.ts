// M05-GRO-03: Rechnen mit Größen (Jahrgangsstufe 5).
// LehrplanPLUS Realschule 5, Lernbereich 4 (Größen); Grundlegende Inhalte 5
// (Stand 23.04.2025), Abschnitt „Größen und Maßstab“, S. 6–7.
//
// Stufe 1: Addition, Subtraktion, Vervielfachen und Teilen gleichartiger Größen
//          in derselben Einheit (ganzzahlig).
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
import { QUANTITY_KINDS, getUnit, maszzahlText, quantityKatex, unitsOf } from '../units';
import { buildTask, levelOrThrow } from './helpers';
import { conversionPairs } from './groHelpers';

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

function rangeFor(factor: number): readonly [number, number] {
  if (factor === 1) {
    return [10, 900];
  }
  if (factor <= 100) {
    return [5, 90];
  }
  return [1, 12];
}

function level1(request: GeneratorRequest): Gro3Draft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  const kind = rand.pick(QUANTITY_KINDS);
  const unit = getUnit(rand.pick(unitsOf(kind)).symbol);
  const [min, max] = rangeFor(unit.factor);
  const art = rand.pick(['summe', 'differenz', 'vielfaches', 'teilung'] as const);
  const einheit = unit.symbol;

  if (art === 'summe' || art === 'differenz') {
    let a = rand.int(min, max);
    let b = rand.int(min, max);
    if (art === 'differenz') {
      if (b > a) {
        const tausch = a;
        a = b;
        b = tausch;
      }
      if (a === b) {
        if (b > min) {
          b -= 1;
        } else {
          a += 1;
        }
      }
    }
    const ergebnis = art === 'summe' ? fromInteger(a + b) : fromInteger(a - b);
    return {
      variant: art,
      params: { art, operanden: [a, b], einheit },
      prompt: `${art === 'summe' ? 'Addiere' : 'Subtrahiere'} die beiden Größen. Gib das Ergebnis in ${unit.name} (${einheit}) an.`,
      promptFormula: `${quantityKatex(fromInteger(a), einheit)} ${art === 'summe' ? '+' : '-'} ${quantityKatex(fromInteger(b), einheit)} = \\;?\\ \\text{${einheit}}`,
      figure: null,
      ergebnis,
      hint1: {
        text: `Beide Angaben stehen bereits in derselben Einheit. ${art === 'summe' ? 'Addiere die Maßzahlen; die Maßeinheit bleibt erhalten.' : 'Subtrahiere die kleinere Maßzahl von der größeren; die Maßeinheit bleibt erhalten.'}`,
        formula: null,
      },
      hint2: {
        text: `Rechne ${a} ${art === 'summe' ? '+' : '-'} ${b} und schreibe die Maßeinheit ${einheit} hinter das Ergebnis.`,
        formula: null,
      },
      solution: [
        {
          text: `Beide Größen haben dieselbe Maßeinheit; die Maßzahlen werden ${art === 'summe' ? 'addiert' : 'subtrahiert'}:`,
          formula: `${a} ${art === 'summe' ? '+' : '-'} ${b} = ${ergebnis.n}`,
        },
        {
          text: `Ergebnis mit Maßeinheit:`,
          formula: `${quantityKatex(fromInteger(a), einheit)} ${art === 'summe' ? '+' : '-'} ${quantityKatex(fromInteger(b), einheit)} = ${quantityKatex(ergebnis, einheit)}`,
        },
        { text: `Das Ergebnis lautet ${maszzahlText(ergebnis)} ${einheit}.`, formula: null },
      ],
    };
  }

  if (art === 'vielfaches') {
    const faktor = rand.int(2, 6);
    const wert = rand.int(min, Math.max(min, Math.floor(max / faktor)));
    const ergebnis = fromInteger(wert * faktor);
    return {
      variant: art,
      params: { art, operanden: [wert], faktor, einheit },
      prompt: `Vervielfache die Größe mit der natürlichen Zahl ${faktor}. Gib das Ergebnis in ${unit.name} (${einheit}) an.`,
      promptFormula: `${faktor} \\cdot ${quantityKatex(fromInteger(wert), einheit)} = \\;?\\ \\text{${einheit}}`,
      figure: null,
      ergebnis,
      hint1: {
        text: `Eine Größe wird mit einer natürlichen Zahl vervielfacht, indem die Maßzahl mit dieser Zahl multipliziert wird; die Maßeinheit bleibt erhalten.`,
        formula: null,
      },
      hint2: {
        text: `Multipliziere die Maßzahl ${wert} mit ${faktor} und behalte die Maßeinheit ${einheit} bei.`,
        formula: null,
      },
      solution: [
        {
          text: `Maßzahl mit dem Faktor multiplizieren:`,
          formula: `${faktor} \\cdot ${wert} = ${wert * faktor}`,
        },
        {
          text: `Ergebnis mit Maßeinheit:`,
          formula: `${faktor} \\cdot ${quantityKatex(fromInteger(wert), einheit)} = ${quantityKatex(ergebnis, einheit)}`,
        },
        { text: `Das Ergebnis lautet ${maszzahlText(ergebnis)} ${einheit}.`, formula: null },
      ],
    };
  }

  const divisor = rand.int(2, 9);
  const wert = rand.int(min, max);
  const dividend = wert * divisor;
  const ergebnis = fromInteger(wert);
  return {
    variant: art,
    params: { art, operanden: [dividend], divisor, einheit },
    prompt: `Teile die Größe durch die natürliche Zahl ${divisor}. Gib das Ergebnis in ${unit.name} (${einheit}) an.`,
    promptFormula: `${quantityKatex(fromInteger(dividend), einheit)} : ${divisor} = \\;?\\ \\text{${einheit}}`,
    figure: null,
    ergebnis,
    hint1: {
      text: `Eine Größe wird durch eine natürliche Zahl ungleich null geteilt, indem die Maßzahl durch diese Zahl dividiert wird; die Maßeinheit bleibt erhalten.`,
      formula: null,
    },
    hint2: {
      text: `Dividiere die Maßzahl ${dividend} durch ${divisor} und behalte die Maßeinheit ${einheit} bei.`,
      formula: null,
    },
    solution: [
      { text: `Maßzahl durch den Divisor dividieren:`, formula: `${dividend} : ${divisor} = ${wert}` },
      {
        text: `Ergebnis mit Maßeinheit:`,
        formula: `${quantityKatex(fromInteger(dividend), einheit)} : ${divisor} = ${quantityKatex(ergebnis, einheit)}`,
      },
      { text: `Das Ergebnis lautet ${maszzahlText(ergebnis)} ${einheit}.`, formula: null },
    ],
  };
}

/** Alltagstaugliche Einheitenpaare der Sachaufgaben (keine Tonne für ein Paket). */
const ALLTAGS_PAARE: Readonly<Record<QuantityKind, readonly string[]>> = {
  geld: ['€/ct'],
  masse: ['kg/g', 'g/mg'],
  laenge: ['m/cm', 'km/m'],
  zeit: ['h/min', 'min/s', 'd/h'],
  hohlmass: ['l/ml', 'hl/l'],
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
  const zielName = getUnit(ziel).name;

  const kontext = sachkontext ? `${SACHKONTEXT[kind](art, a, pair.gross, b, pair.klein)} ` : '';
  const prompt = `${kontext}Gib das Ergebnis in ${zielName} (${ziel}) an.`;

  return {
    variant: sachkontext ? 'sachaufgabe' : 'verschiedene-einheiten',
    params: { groesse: kind, art, a, b, gross: pair.gross, klein: pair.klein, ziel },
    prompt,
    promptFormula: sachkontext
      ? null
      : `${quantityKatex(fromInteger(a), pair.gross)} ${art === 'summe' ? '+' : '-'} ${quantityKatex(fromInteger(b), pair.klein)} = \\;?\\ \\text{${ziel}}`,
    figure: null,
    ergebnis,
    hint1: {
      text: `Die beiden Angaben stehen in verschiedenen Einheiten derselben Größenart. Rechne zuerst beide Angaben in die verlangte Einheit um und verrechne dann die Maßzahlen.`,
      formula: `1\\ \\text{${pair.gross}} = ${pair.faktor}\\ \\text{${pair.klein}}`,
    },
    hint2: {
      text: `Die Umrechnungszahl beträgt ${pair.faktor}: ${a} ${pair.gross} sind ${a * pair.faktor} ${pair.klein}. Schreibe beide Angaben in ${ziel} und verrechne dann die Maßzahlen.`,
      formula: null,
    },
    solution: [
      {
        text: `Umrechnungszahl der beiden Einheiten:`,
        formula: `1\\ \\text{${pair.gross}} = ${pair.faktor}\\ \\text{${pair.klein}}`,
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

const SACHKONTEXT: Readonly<Record<QuantityKind, (art: 'summe' | 'differenz', a: number, gross: string, b: number, klein: string) => string>> = {
  geld: (art, a, gross, b, klein) =>
    art === 'summe'
      ? `Ein Einkauf kostet ${a} ${gross}, dazu kommen ${b} ${klein} für eine Tüte.`
      : `Ein Einkauf kostet ${a} ${gross}; mit einer Ermäßigung werden ${b} ${klein} abgezogen.`,
  masse: (art, a, gross, b, klein) =>
    art === 'summe'
      ? `Auf eine Waage kommen ${a} ${gross} Mehl und ${b} ${klein} Zucker.`
      : `Ein Paket wiegt ${a} ${gross}; die Verpackung wiegt ${b} ${klein}.`,
  laenge: (art, a, gross, b, klein) =>
    art === 'summe'
      ? `Zwei Stäbe sind ${a} ${gross} und ${b} ${klein} lang und werden aneinandergelegt.`
      : `Ein Seil ist ${a} ${gross} lang; ein Stück von ${b} ${klein} wird abgeschnitten.`,
  zeit: (art, a, gross, b, klein) =>
    art === 'summe'
      ? `Ein Arbeitsauftrag braucht ${a} ${gross} Vorbereitung und ${b} ${klein} Ausführung.`
      : `Ein Film dauert ${a} ${gross}; nach ${b} ${klein} beginnt die Pause.`,
  hohlmass: (art, a, gross, b, klein) =>
    art === 'summe'
      ? `In einen Eimer werden ${a} ${gross} Wasser und ${b} ${klein} Saft gefüllt.`
      : `Eine Flasche enthält ${a} ${gross}; daraus werden ${b} ${klein} entnommen.`,
};

interface L3Config {
  readonly kind: QuantityKind;
  readonly gross: string;
  readonly klein: string;
  readonly waren: readonly string[];
  /** Für den Sachkontext der mehrschrittigen Variante verwendbar. */
  readonly koerperlich: boolean;
}

const L3_KINDS: readonly L3Config[] = [
  {
    kind: 'masse',
    gross: 'kg',
    klein: 'g',
    waren: ['Mehl', 'Zucker', 'Reis'],
    koerperlich: true,
  },
  {
    kind: 'hohlmass',
    gross: 'l',
    klein: 'ml',
    waren: ['Saft', 'Wasser', 'Sirup'],
    koerperlich: true,
  },
  {
    kind: 'laenge',
    gross: 'm',
    klein: 'cm',
    waren: ['Kabel', 'Schnur', 'Band'],
    koerperlich: true,
  },
  {
    kind: 'geld',
    gross: '€',
    klein: 'ct',
    waren: ['Hefte', 'Stifte', 'Ordner'],
    koerperlich: false,
  },
];

const KISTEN_WERTE: readonly Rational[] = [
  { n: 1, d: 2 },
  { n: 3, d: 4 },
  { n: 5, d: 4 },
  { n: 5, d: 2 },
  { n: 7, d: 4 },
  { n: 7, d: 2 },
];

function level2(request: GeneratorRequest): Gro3Draft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  const kind = rand.pick(QUANTITY_KINDS);
  return mixedDraft(kind, rand, rand.bool());
}

function level3(request: GeneratorRequest): Gro3Draft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const mehrschrittig = rand.bool();
  const konfig = mehrschrittig ? rand.pick(L3_KINDS.filter((k) => k.koerperlich)) : rand.pick(L3_KINDS);
  const { gross, klein } = konfig;
  const faktor = getUnit(gross).factor / getUnit(klein).factor;

  if (mehrschrittig) {
    const kisten = rand.int(2, 9);
    const jeKiste = rand.pick(KISTEN_WERTE);
    const verpackung = (rand.int(1, 3) * faktor) / 4;
    const ware = mul(fromInteger(kisten), jeKiste);
    const verpackungGross = makeRational(verpackung, faktor);
    const ergebnis = add(ware, verpackungGross);
    return {
      variant: 'mehrschrittig',
      params: {
        groesse: konfig.kind,
        kisten,
        jeKiste: { n: jeKiste.n, d: jeKiste.d },
        verpackung,
        gross,
        klein,
      },
      prompt: `In ${kisten} Kisten ist ${konfig.waren[0] ?? 'Ware'} verpackt, je ${maszzahlText(jeKiste)} ${gross}. Dazu kommt Verpackung mit insgesamt ${verpackung} ${klein}. Wie viel ${getUnit(gross).name} (${gross}) sind es insgesamt?`,
      promptFormula: `${kisten} \\cdot ${quantityKatex(jeKiste, gross)} + ${quantityKatex(fromInteger(verpackung), klein)} = \\;?\\ \\text{${gross}}`,
      figure: null,
      ergebnis,
      hint1: {
        text: `Rechne zuerst die Masse aller Kisten aus (Anzahl mal Masse je Kiste) und forme danach die Verpackung in die größere Einheit um; zum Schluss addierst du beide Anteile.`,
        formula: null,
      },
      hint2: {
        text: `Multipliziere ${maszzahlText(jeKiste)} ${gross} mit ${kisten} und rechne ${verpackung} ${klein} in ${gross} um (Umrechnungszahl ${faktor}).`,
        formula: null,
      },
      solution: [
        {
          text: `Masse aller Kisten:`,
          formula: `${kisten} \\cdot ${quantityKatex(jeKiste, gross)} = ${quantityKatex(ware, gross)}`,
        },
        {
          text: `Verpackung in die größere Einheit umrechnen:`,
          formula: `${quantityKatex(fromInteger(verpackung), klein)} = ${quantityKatex(verpackungGross, gross)}`,
        },
        {
          text: `Beide Anteile addieren:`,
          formula: `${quantityKatex(ware, gross)} + ${quantityKatex(verpackungGross, gross)} = ${quantityKatex(ergebnis, gross)}`,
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
    const wert = rand.pick(KISTEN_WERTE);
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
    spalten: ['Posten', 'Anzahl', `Menge je Stück`],
    zeilen,
  };
  const teilschritte: SolutionStep[] = posten.map((p, index) => ({
    text: `Menge für ${namen[index] ?? 'Ware'} berechnen:`,
    formula: `${p.anzahl} \\cdot ${quantityKatex(p.wert, p.einheit)} = ${quantityKatex(mul(fromInteger(p.anzahl), p.wert), p.einheit)}`,
  }));
  return {
    variant: 'tabelle',
    params: {
      groesse: konfig.kind,
      gross,
      klein,
      anzahlen: posten.map((p) => p.anzahl),
      werte: posten.map((p) => ({ n: p.wert.n, d: p.wert.d })),
      einheiten: posten.map((p) => p.einheit),
    },
    prompt: `Die Tabelle zeigt mehrere Posten mit ihren Mengen. Wie viel ${getUnit(gross).name} (${gross}) sind es insgesamt?`,
    promptFormula: null,
    figure,
    ergebnis,
    hint1: {
      text: `Entnimm der Tabelle je Zeile die Anzahl und die Menge je Stück, berechne daraus die Menge des Postens und addiere alle Posten. Achte auf die Einheiten.`,
      formula: null,
    },
    hint2: {
      text: `Rechne die Zeile mit der kleineren Einheit (${klein}) zuerst in ${gross} um; die Umrechnungszahl beträgt ${faktor}.`,
      formula: null,
    },
    solution: [
      ...teilschritte,
      {
        text: `Alle Posten addieren (in ${gross}):`,
        formula: `${posten
          .map((p) => quantityKatex(mul(fromInteger(p.anzahl), p.wert), p.einheit))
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
