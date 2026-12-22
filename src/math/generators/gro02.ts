// M05-GRO-02: Einheitenumrechnungen (Jahrgangsstufe 5).
// LehrplanPLUS Realschule 5, Lernbereich 4 (Größen); Grundlegende Inhalte 5
// (Stand 23.04.2025), Abschnitt „Größen und Maßstab“, S. 6–7.
//
// Stufe 1: einfache Umrechnung zwischen zwei Einheiten, ganzzahlige Ergebnisse,
//          beide Richtungen (kleinere und größere Einheit).
// Stufe 2: Kommaschreibweise (eine Seite endliche Dezimalzahl) und einfache
//          Alltagsbrüche (1/2, 1/4, 3/4, 1/5 …).
// Stufe 3: gemischte Einheiten (z. B. 2 h 35 min) und Sachkontexte mit gemischten
//          Einheiten, die in einer gemeinsamen größeren Einheit mit Komma
//          anzugeben sind (z. B. 2 km 350 m = 2,35 km).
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
import { QUANTITY_KINDS, getUnit, maszzahlKatex, maszzahlText, quantityKatex, quantityText, unitInText, unitTex } from '../units';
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
  /** Eigene Hinweise für Aufgaben, deren Schritte nicht einer einfachen Umrechnung entsprechen. */
  readonly hint1Override?: Hint;
  readonly hint2Override?: Hint;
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
      formula: `1\\ ${unitTex(gross.symbol)} = ${faktor}\\ ${unitTex(klein.symbol)}`,
    },
  ];
  if (von === gross.symbol) {
    steps.push({
      text: `In die kleinere Einheit umrechnen heißt mit der Umrechnungszahl multiplizieren:`,
      formula: `${quantityKatex(wert, von)} = ${maszzahlKatex(wert)} \\cdot ${faktor}\\ ${unitTex(nach)} = ${quantityKatex(ergebnis, nach)}`,
    });
  } else {
    steps.push({
      text: `In die größere Einheit umrechnen heißt durch die Umrechnungszahl dividieren:`,
      formula: `${quantityKatex(wert, von)} = \\tfrac{${maszzahlKatex(wert)}}{${faktor}}\\ ${unitTex(nach)} = ${quantityKatex(ergebnis, nach)}`,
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
      formula: `1\\ ${unitTex(gross.symbol)} = ${faktor}\\ ${unitTex(klein.symbol)}`,
    },
    hint2: {
      text: `Die Maßzahl ${maszzahlText(wert)} steht in ${vonUnit.dativ} und soll in ${nachUnit.dativ} angegeben werden. ${inKleinereEinheit ? `Multipliziere ${maszzahlText(wert)} mit ${faktor}.` : `Dividiere ${maszzahlText(wert)} durch ${faktor}.`}`,
      formula: null,
    },
  };
}

function targetPrompt(nach: string): string {
  return `Gib die Maßzahl in ${unitInText(nach)} an.`;
}

function makeDraft(draft: Omit<ConversionDraft, 'hint1' | 'hint2'>): ConversionDraft {
  const hints = conversionHints(draft.wert, draft.von, draft.nach);
  return { ...draft, hint1: draft.hint1Override ?? hints.hint1, hint2: draft.hint2Override ?? hints.hint2 };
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
      promptFormula: `${quantityKatex(fromInteger(menge), pair.gross)} = \\;?\\ ${unitTex(pair.klein)}`,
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
    promptFormula: `${quantityKatex(wert, pair.klein)} = \\;?\\ ${unitTex(pair.gross)}`,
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
      promptFormula: `${quantityKatex(wert, pair.gross)} = \\;?\\ ${unitTex(pair.klein)}`,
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
    promptFormula: `${quantityKatex(wert, pair.klein)} = \\;?\\ ${unitTex(pair.gross)}`,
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
    promptFormula: `\\tfrac{${zaehler}}{${nenner}}\\ ${unitTex(pair.gross)} = \\;?\\ ${unitTex(pair.klein)}`,
    wert,
    von: pair.gross,
    nach: pair.klein,
    ergebnis,
    hint2Override: {
      text: `Berechne den Bruchteil von ${pair.faktor}: Teile ${pair.faktor} durch den Nenner ${nenner} und multipliziere mit dem Zähler ${zaehler}.`,
      formula: null,
    },
    solution: [
      {
        text: `Umrechnungszahl dieser beiden Einheiten:`,
        formula: `1\\ ${unitTex(pair.gross)} = ${pair.faktor}\\ ${unitTex(pair.klein)}`,
      },
      {
        text: `Den Bruchteil der größeren Einheit in die kleinere Einheit umrechnen:`,
        formula: `\\tfrac{${zaehler}}{${nenner}}\\ ${unitTex(pair.gross)} = \\tfrac{${zaehler}}{${nenner}} \\cdot ${pair.faktor}\\ ${unitTex(pair.klein)} = ${quantityKatex(ergebnis, pair.klein)}`,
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
  readonly gross: string;
  readonly klein: string;
  /** Maßzahlen der größeren Einheit (ganzzahlig). */
  readonly ganz: readonly [number, number];
  /** Maßzahlen der kleineren Einheit, die als Rest im Sachkontext vorkommen (ergeben endliche Dezimalzahlen). */
  readonly rest: readonly number[];
  readonly text: (ganz: string, rest: string) => string;
  readonly frage: string;
}

/** Realistische Wertebereiche je Größenart; Gegenstand und Größe passen zusammen. */
const SCENARIOS: Readonly<Record<QuantityKind, Scenario>> = {
  geld: {
    gross: '€',
    klein: 'ct',
    ganz: [2, 25],
    rest: [5, 10, 20, 25, 40, 50, 75, 90],
    text: (g, r) => `Ein Einkauf kostet ${g} € und ${r} ct.`,
    frage: 'Wie viel Euro sind das?',
  },
  masse: {
    gross: 'kg',
    klein: 'g',
    ganz: [1, 6],
    rest: [50, 100, 125, 200, 250, 350, 400, 500, 750],
    text: (g, r) => `Ein Paket wiegt ${g} kg und ${r} g.`,
    frage: 'Wie viel Kilogramm sind das?',
  },
  laenge: {
    gross: 'km',
    klein: 'm',
    ganz: [1, 9],
    rest: [100, 150, 200, 250, 350, 400, 500, 750],
    text: (g, r) => `Ein Wanderweg ist ${g} km und ${r} m lang.`,
    frage: 'Wie viel Kilometer sind das?',
  },
  zeit: {
    gross: 'h',
    klein: 'min',
    ganz: [1, 4],
    rest: [6, 12, 15, 24, 30, 36, 42, 45, 48],
    text: (g, r) => `Ein Film dauert ${g} h und ${r} min.`,
    frage: 'Wie viele Stunden sind das?',
  },
  hohlmass: {
    gross: 'ℓ',
    klein: 'mℓ',
    ganz: [1, 5],
    rest: [100, 125, 200, 250, 350, 400, 500, 750],
    text: (g, r) => `In einem Krug sind ${g} ℓ und ${r} mℓ Wasser.`,
    frage: 'Wie viel Liter sind das?',
  },
};

function gemischtDraft(kind: QuantityKind, rand: ReturnType<typeof createRandom>): ConversionDraft {
  const pair = rand.pick(conversionPairs(kind));
  const ganz = rand.int(1, 4);
  const rest = rand.int(1, Math.min(pair.faktor - 1, 59));
  const gesamt = ganz * pair.faktor + rest;
  const ergebnis = fromInteger(gesamt);
  return makeDraft({
    variant: 'gemischte-einheiten',
    params: { groesse: kind, gross: pair.gross, klein: pair.klein, ganz, rest, nach: pair.klein },
    prompt: `Die Angabe enthält zwei Einheiten derselben Größenart. ${targetPrompt(pair.klein)}`,
    promptFormula: `${ganz}\\ ${unitTex(pair.gross)}\\ ${rest}\\ ${unitTex(pair.klein)} = \\;?\\ ${unitTex(pair.klein)}`,
    wert: fromInteger(gesamt),
    von: pair.klein,
    nach: pair.klein,
    ergebnis,
    hint1Override: {
      text: `Die Angabe besteht aus zwei Teilen. Rechne den Teil in der größeren Einheit in die kleinere Einheit um (mit der Umrechnungszahl multiplizieren) und addiere dann den Rest.`,
      formula: `1\\ ${unitTex(pair.gross)} = ${pair.faktor}\\ ${unitTex(pair.klein)}`,
    },
    hint2Override: {
      text: `${ganz} ${pair.gross} sind ${ganz * pair.faktor} ${pair.klein}. Addiere dazu die restlichen ${rest} ${pair.klein}.`,
      formula: null,
    },
    solution: [
      {
        text: `Umrechnungszahl dieser beiden Einheiten:`,
        formula: `1\\ ${unitTex(pair.gross)} = ${pair.faktor}\\ ${unitTex(pair.klein)}`,
      },
      {
        text: `Zuerst die ganze Anzahl der größeren Einheit umrechnen:`,
        formula: `${ganz}\\ ${unitTex(pair.gross)} = ${ganz} \\cdot ${pair.faktor}\\ ${unitTex(pair.klein)} = ${ganz * pair.faktor}\\ ${unitTex(pair.klein)}`,
      },
      {
        text: `Dann den Rest in der kleineren Einheit addieren:`,
        formula: `${ganz * pair.faktor}\\ ${unitTex(pair.klein)} + ${rest}\\ ${unitTex(pair.klein)} = ${quantityKatex(ergebnis, pair.klein)}`,
      },
      {
        text: `Die gesuchte Maßzahl ist ${maszzahlText(ergebnis)}; die vollständige Angabe lautet ${quantityText(ergebnis, pair.klein)}.`,
        formula: null,
      },
    ],
  });
}

/** Gemischte Angabe im Sachkontext: Der kleinere Teil wird umgerechnet, dann addiert; Ergebnis mit Komma. */
function sachkontextDraft(kind: QuantityKind, rand: ReturnType<typeof createRandom>): ConversionDraft {
  const scenario = SCENARIOS[kind];
  const { gross, klein } = scenario;
  const faktor = getUnit(gross).factor / getUnit(klein).factor;
  const ganz = rand.int(scenario.ganz[0], scenario.ganz[1]);
  const rest = rand.pick(scenario.rest);
  const restGross = makeRational(rest, faktor);
  const ergebnis = makeRational(ganz * faktor + rest, faktor);
  return makeDraft({
    variant: 'sachkontext',
    params: { groesse: kind, gross, klein, ganz, rest, nach: gross },
    prompt: `${scenario.text(String(ganz), String(rest))} ${scenario.frage} ${targetPrompt(gross)}`,
    promptFormula: null,
    wert: fromInteger(ganz * faktor + rest),
    von: klein,
    nach: gross,
    ergebnis,
    hint1Override: {
      text: `Die Angabe besteht aus zwei Teilen. Gesucht ist alles in ${getUnit(gross).dativ}: Rechne nur den kleineren Teil mit der Umrechnungszahl in die größere Einheit um (dividieren) und addiere ihn zum ganzen Teil.`,
      formula: `1\\ ${unitTex(gross)} = ${faktor}\\ ${unitTex(klein)}`,
    },
    hint2Override: {
      text: `${rest} ${klein} = (${rest} : ${faktor}) ${gross} = ${maszzahlText(restGross)} ${gross}. Addiere dazu ${ganz} ${gross}.`,
      formula: null,
    },
    solution: [
      {
        text: `Umrechnungszahl dieser beiden Einheiten:`,
        formula: `1\\ ${unitTex(gross)} = ${faktor}\\ ${unitTex(klein)}`,
      },
      {
        text: `Den kleineren Teil in die größere Einheit umrechnen (dividieren):`,
        formula: `${quantityKatex(fromInteger(rest), klein)} = ${quantityKatex(restGross, gross)}`,
      },
      {
        text: `Beide Teile in derselben Einheit addieren:`,
        formula: `${quantityKatex(fromInteger(ganz), gross)} + ${quantityKatex(restGross, gross)} = ${quantityKatex(ergebnis, gross)}`,
      },
      {
        text: `Die gesuchte Maßzahl ist ${maszzahlText(ergebnis)}; die vollständige Angabe lautet ${quantityText(ergebnis, gross)}.`,
        formula: null,
      },
    ],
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
