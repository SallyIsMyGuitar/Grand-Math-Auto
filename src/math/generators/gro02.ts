// M05-GRO-02: Einheitenumrechnungen (Jahrgangsstufe 5).
// LehrplanPLUS Realschule 5, Lernbereich 4 (Größen); Grundlegende Inhalte 5
// (Stand 23.04.2025), Abschnitt „Größen und Maßstab“, S. 6–7.
//
// Stufe 1: einfache Umrechnung zwischen zwei Einheiten, ganzzahlige Ergebnisse,
//          beide Richtungen (kleinere und größere Einheit).
// Stufe 2: Kommaschreibweise (eine Seite endliche Dezimalzahl) und einfache
//          Alltagsbrüche (1/2, 1/4, 3/4, 1/5 …).
// Stufe 3: gemischte Einheiten (z. B. 2 h 35 min) und Sachkontexte.
//
// Die Zieleinheit ist immer vorgegeben; die Antwort ist eine Maßzahl. Alle
// Werte sind exakt (rational) und als endliche Dezimalzahl darstellbar.

import type {
  GeneratorDefinition,
  GeneratorRequest,
  Hint,
  MathTask,
  Rational,
  SolutionStep,
  TaskParamValue,
} from '../types';
import type { QuantityKind } from '../units';
import { fromInteger, makeRational } from '../rational';
import { createRandom } from '../random';
import { QUANTITY_KINDS, getUnit, maszzahlKatex, maszzahlText, quantityKatex, quantityText } from '../units';
import { buildTask, levelOrThrow } from './helpers';
import { conversionPairs, decimalDivisors, terminatingDivisor, type ConversionPair } from './groHelpers';

const GENERATOR_ID = 'M05-GRO-02';
const TOPIC_ID = 'RS-M5-LB4';

interface ConversionDraft {
  readonly variant: string;
  readonly params: Record<string, TaskParamValue | readonly TaskParamValue[]>;
  readonly prompt: string;
  readonly promptFormula: string | null;
  readonly figure?: MathTask['figure'];
  readonly wert: Rational;
  readonly von: string;
  readonly nach: string;
  readonly ergebnis: Rational;
  readonly hint1: Hint;
  readonly hint2: Hint;
  readonly solution: readonly SolutionStep[];
}

/** Musterlösung einer Umrechnung: erst die Umrechnungszahl, dann die Rechnung. */
function conversionSteps(wert: Rational, von: string, nach: string, ergebnis: Rational): SolutionStep[] {
  const vonUnit = getUnit(von);
  const nachUnit = getUnit(nach);
  const gross = vonUnit.factor > nachUnit.factor ? vonUnit : nachUnit;
  const klein = vonUnit.factor > nachUnit.factor ? nachUnit : vonUnit;
  const faktor = gross.factor / klein.factor;
  const steps: SolutionStep[] = [
    {
      text: `Umrechnungszahl dieser beiden Einheiten:`,
      formula: `1\\ \\text{${gross.symbol}} = ${faktor}\\ \\text{${klein.symbol}}`,
    },
  ];
  if (von === gross.symbol) {
    steps.push({
      text: `In die kleinere Einheit umrechnen heißt mit der Umrechnungszahl multiplizieren:`,
      formula: `${quantityKatex(wert, von)} = ${maszzahlKatex(wert)} \\cdot ${faktor}\\ \\text{${nach}} = ${quantityKatex(ergebnis, nach)}`,
    });
  } else {
    steps.push({
      text: `In die größere Einheit umrechnen heißt durch die Umrechnungszahl dividieren:`,
      formula: `${quantityKatex(wert, von)} = \\tfrac{${maszzahlKatex(wert)}}{${faktor}}\\ \\text{${nach}} = ${quantityKatex(ergebnis, nach)}`,
    });
  }
  steps.push({
    text: `Die gesuchte Maßzahl ist ${maszzahlText(ergebnis)}; die vollständige Angabe lautet ${quantityText(ergebnis, nach)}.`,
    formula: null,
  });
  return steps;
}

/** Aufgabenabhängige Hinweise: Methode und Anwendung auf die konkreten Daten. */
function conversionHints(wert: Rational, von: string, nach: string): { hint1: Hint; hint2: Hint } {
  const vonUnit = getUnit(von);
  const nachUnit = getUnit(nach);
  const gross = vonUnit.factor > nachUnit.factor ? vonUnit : nachUnit;
  const klein = vonUnit.factor > nachUnit.factor ? nachUnit : vonUnit;
  const faktor = gross.factor / klein.factor;
  const inKleinereEinheit = vonUnit.factor > nachUnit.factor;
  return {
    hint1: {
      text: `Die Umrechnungszahl sagt, wie viele kleinere Einheiten eine größere Einheit enthält. In die kleinere Einheit rechnest du um, indem du mit der Umrechnungszahl multiplizierst; in die größere Einheit, indem du durch die Umrechnungszahl dividierst.`,
      formula: `1\\ \\text{${gross.symbol}} = ${faktor}\\ \\text{${klein.symbol}}`,
    },
    hint2: {
      text: `Die Maßzahl ${maszzahlText(wert)} steht in ${vonUnit.name} und soll in ${nachUnit.name} angegeben werden. ${inKleinereEinheit ? `Multipliziere ${maszzahlText(wert)} mit ${faktor}.` : `Dividiere ${maszzahlText(wert)} durch ${faktor}.`}`,
      formula: null,
    },
  };
}

function targetPrompt(nach: string): string {
  return `Gib die Maßzahl in ${getUnit(nach).name} (${nach}) an.`;
}

function makeDraft(draft: Omit<ConversionDraft, 'hint1' | 'hint2'>): ConversionDraft {
  const hints = conversionHints(draft.wert, draft.von, draft.nach);
  return { ...draft, hint1: hints.hint1, hint2: hints.hint2 };
}

/** Paar, das eine ganzzahlige Umrechnungszahl mit passender Teilbarkeit liefert. */
function pickPair(rand: ReturnType<typeof createRandom>, kind: QuantityKind, predicate: (pair: ConversionPair) => boolean): ConversionPair {
  const passend = conversionPairs(kind).filter(predicate);
  if (passend.length === 0) {
    throw new Error(`Kein passendes Einheitenpaar für ${kind}.`);
  }
  return rand.pick(passend);
}

function level1(request: GeneratorRequest): ConversionDraft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  const kind = rand.pick(QUANTITY_KINDS);
  const pair = rand.pick(conversionPairs(kind));
  const menge = rand.int(1, 9);
  if (rand.bool()) {
    const ergebnis = fromInteger(menge * pair.faktor);
    return makeDraft({
      variant: 'umrechnung-kleinere-einheit',
      params: { groesse: kind, von: pair.gross, nach: pair.klein, wert: menge },
      prompt: `Rechne in die kleinere Einheit um. ${targetPrompt(pair.klein)}`,
      promptFormula: `${quantityKatex(fromInteger(menge), pair.gross)} = \\;?\\ \\text{${pair.klein}}`,
      wert: fromInteger(menge),
      von: pair.gross,
      nach: pair.klein,
      ergebnis,
      solution: conversionSteps(fromInteger(menge), pair.gross, pair.klein, ergebnis),
    });
  }
  const wert = fromInteger(menge * pair.faktor);
  const ergebnis = fromInteger(menge);
  return makeDraft({
    variant: 'umrechnung-groessere-einheit',
    params: { groesse: kind, von: pair.klein, nach: pair.gross, wert: menge * pair.faktor },
    prompt: `Rechne in die größere Einheit um. ${targetPrompt(pair.gross)}`,
    promptFormula: `${quantityKatex(wert, pair.klein)} = \\;?\\ \\text{${pair.gross}}`,
    wert,
    von: pair.klein,
    nach: pair.gross,
    ergebnis,
    solution: conversionSteps(wert, pair.klein, pair.gross, ergebnis),
  });
}

function kommaDraft(kind: QuantityKind, rand: ReturnType<typeof createRandom>): ConversionDraft {
  const pair = rand.pick(conversionPairs(kind));
  const dezimalZuerst = rand.bool();
  if (dezimalZuerst) {
    const nenner = rand.pick(decimalDivisors(pair.faktor));
    const grenze = Math.min(3 * nenner, Math.floor((100000 * nenner) / pair.faktor));
    const kandidaten: number[] = [];
    for (let n = 1; n <= grenze; n++) {
      if (n % nenner !== 0) {
        kandidaten.push(n);
      }
    }
    if (kandidaten.length === 0) {
      throw new Error('Keine Kommazahl im zulässigen Bereich.');
    }
    const n = rand.pick(kandidaten);
    const wert = makeRational(n, nenner);
    const ergebnis = fromInteger((n * pair.faktor) / nenner);
    return makeDraft({
      variant: 'kommaschreibweise',
      params: { groesse: kind, von: pair.gross, nach: pair.klein, wert: { n, d: nenner } },
      prompt: `Die Angabe steht in Kommaschreibweise. Rechne in die kleinere Einheit um. ${targetPrompt(pair.klein)}`,
      promptFormula: `${quantityKatex(wert, pair.gross)} = \\;?\\ \\text{${pair.klein}}`,
      wert,
      von: pair.gross,
      nach: pair.klein,
      ergebnis,
      solution: conversionSteps(wert, pair.gross, pair.klein, ergebnis),
    });
  }
  const nenner = terminatingDivisor(pair.faktor);
  const schritt = pair.faktor / nenner;
  const m = rand.int(1, Math.max(1, nenner - 1));
  const wert = fromInteger(m * schritt);
  const ergebnis = makeRational(m, nenner);
  return makeDraft({
    variant: 'kommaschreibweise',
    params: { groesse: kind, von: pair.klein, nach: pair.gross, wert: m * schritt },
    prompt: `Rechne in die größere Einheit um; das Ergebnis hat Nachkommastellen. ${targetPrompt(pair.gross)}`,
    promptFormula: `${quantityKatex(wert, pair.klein)} = \\;?\\ \\text{${pair.gross}}`,
    wert,
    von: pair.klein,
    nach: pair.gross,
    ergebnis,
    solution: conversionSteps(wert, pair.klein, pair.gross, ergebnis),
  });
}

function alltagsbruchDraft(kind: QuantityKind, rand: ReturnType<typeof createRandom>): ConversionDraft {
  const pair = pickPair(rand, kind, (p) => [2, 4, 5].some((d) => p.faktor % d === 0));
  const nennerKandidaten = [2, 4, 5].filter((d) => pair.faktor % d === 0);
  const nenner = rand.pick(nennerKandidaten);
  const zaehlerKandidaten: number[] = [];
  for (let n = 1; n < nenner; n++) {
    zaehlerKandidaten.push(n);
  }
  const zaehler = rand.pick(zaehlerKandidaten);
  const wert = makeRational(zaehler, nenner);
  const ergebnis = fromInteger((zaehler * pair.faktor) / nenner);
  return makeDraft({
    variant: 'alltagsbruch',
    params: { groesse: kind, von: pair.gross, nach: pair.klein, zaehler, nenner },
    prompt: `Die Angabe ist als Alltagsbruch gegeben. ${targetPrompt(pair.klein)}`,
    promptFormula: `\\tfrac{${zaehler}}{${nenner}}\\ \\text{${pair.gross}} = \\;?\\ \\text{${pair.klein}}`,
    wert,
    von: pair.gross,
    nach: pair.klein,
    ergebnis,
    solution: [
      {
        text: `Umrechnungszahl dieser beiden Einheiten:`,
        formula: `1\\ \\text{${pair.gross}} = ${pair.faktor}\\ \\text{${pair.klein}}`,
      },
      {
        text: `Den Bruchteil der größeren Einheit in die kleinere Einheit umrechnen:`,
        formula: `\\tfrac{${zaehler}}{${nenner}}\\ \\text{${pair.gross}} = \\tfrac{${zaehler}}{${nenner}} \\cdot ${pair.faktor}\\ \\text{${pair.klein}} = ${quantityKatex(ergebnis, pair.klein)}`,
      },
      {
        text: `Die gesuchte Maßzahl ist ${maszzahlText(ergebnis)}; die vollständige Angabe lautet ${quantityText(ergebnis, pair.klein)}.`,
        formula: null,
      },
    ],
  });
}

function level2(request: GeneratorRequest): ConversionDraft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  const kind = rand.pick(QUANTITY_KINDS);
  if (rand.bool()) {
    return kommaDraft(kind, rand);
  }
  return alltagsbruchDraft(kind, rand);
}

interface Scenario {
  readonly von: string;
  readonly nach: string;
  readonly text: (angabe: string) => string;
}

const SCENARIOS: Readonly<Record<QuantityKind, Scenario>> = {
  geld: { von: '€', nach: 'ct', text: (a) => `Ein Heft kostet ${a}. Wie viel Cent sind das?` },
  masse: { von: 'kg', nach: 'g', text: (a) => `Ein Paket Mehl wiegt ${a}. Wie viel Gramm sind das?` },
  laenge: { von: 'km', nach: 'm', text: (a) => `Eine Strecke ist ${a} lang. Wie viel Meter sind das?` },
  zeit: { von: 'h', nach: 'min', text: (a) => `Eine Unterrichtsstunde dauert ${a}. Wie viel Minuten sind das?` },
  hohlmass: { von: 'l', nach: 'ml', text: (a) => `Eine Flasche enthält ${a}. Wie viel Milliliter sind das?` },
};

function gemischtDraft(kind: QuantityKind, rand: ReturnType<typeof createRandom>): ConversionDraft {
  const pair = rand.pick(conversionPairs(kind));
  const ganz = rand.int(1, 4);
  const rest = rand.int(1, Math.min(pair.faktor - 1, 59));
  const gesamt = ganz * pair.faktor + rest;
  const ergebnis = fromInteger(gesamt);
  return makeDraft({
    variant: 'gemischte-einheiten',
    params: { groesse: kind, gross: pair.gross, klein: pair.klein, ganz, rest },
    prompt: `Die Angabe enthält zwei Einheiten derselben Größenart. ${targetPrompt(pair.klein)}`,
    promptFormula: `${ganz}\\ \\text{${pair.gross}}\\ ${rest}\\ \\text{${pair.klein}} = \\;?\\ \\text{${pair.klein}}`,
    wert: fromInteger(gesamt),
    von: pair.klein,
    nach: pair.klein,
    ergebnis,
    solution: [
      {
        text: `Umrechnungszahl dieser beiden Einheiten:`,
        formula: `1\\ \\text{${pair.gross}} = ${pair.faktor}\\ \\text{${pair.klein}}`,
      },
      {
        text: `Zuerst die ganze Anzahl der größeren Einheit umrechnen:`,
        formula: `${ganz}\\ \\text{${pair.gross}} = ${ganz} \\cdot ${pair.faktor}\\ \\text{${pair.klein}} = ${ganz * pair.faktor}\\ \\text{${pair.klein}}`,
      },
      {
        text: `Dann den Rest in der kleineren Einheit addieren:`,
        formula: `${ganz * pair.faktor}\\ \\text{${pair.klein}} + ${rest}\\ \\text{${pair.klein}} = ${quantityKatex(ergebnis, pair.klein)}`,
      },
      {
        text: `Die gesuchte Maßzahl ist ${maszzahlText(ergebnis)}; die vollständige Angabe lautet ${quantityText(ergebnis, pair.klein)}.`,
        formula: null,
      },
    ],
  });
}

function sachkontextDraft(kind: QuantityKind, rand: ReturnType<typeof createRandom>): ConversionDraft {
  const scenario = SCENARIOS[kind];
  const faktor = getUnit(scenario.von).factor / getUnit(scenario.nach).factor;
  const nennerKandidaten = decimalDivisors(faktor);
  const nenner = rand.pick(nennerKandidaten);
  const zaehlerKandidaten: number[] = [];
  const grenze = Math.min(3 * nenner, Math.floor((100000 * nenner) / faktor));
  for (let n = 1; n <= grenze; n++) {
    if (n % nenner !== 0) {
      zaehlerKandidaten.push(n);
    }
  }
  if (zaehlerKandidaten.length === 0) {
    throw new Error('Keine Kommazahl im zulässigen Bereich.');
  }
  const n = rand.pick(zaehlerKandidaten);
  const wert = makeRational(n, nenner);
  const ergebnis = fromInteger((n * faktor) / nenner);
  const angabe = `${maszzahlText(wert)} ${scenario.von}`;
  return makeDraft({
    variant: 'sachkontext',
    params: { groesse: kind, von: scenario.von, nach: scenario.nach, wert: { n, d: nenner } },
    prompt: `${scenario.text(angabe)} ${targetPrompt(scenario.nach)}`,
    promptFormula: null,
    wert,
    von: scenario.von,
    nach: scenario.nach,
    ergebnis,
    solution: conversionSteps(wert, scenario.von, scenario.nach, ergebnis),
  });
}

function level3(request: GeneratorRequest): ConversionDraft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const kind = rand.pick(QUANTITY_KINDS);
  if (rand.bool()) {
    return gemischtDraft(kind, rand);
  }
  return sachkontextDraft(kind, rand);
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
    answerType: 'number',
    expected: draft.ergebnis,
    requiredForm: draft.ergebnis.d === 1 ? 'integer' : 'any',
    targetDenominator: null,
    hint1: draft.hint1,
    hint2: draft.hint2,
    solution: draft.solution,
  });
}

export const gro02: GeneratorDefinition = {
  generatorId: GENERATOR_ID,
  topicId: TOPIC_ID,
  grade: 5,
  generate,
};
