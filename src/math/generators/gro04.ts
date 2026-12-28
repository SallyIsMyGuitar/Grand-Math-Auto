// M05-GRO-04: Maßstab (Jahrgangsstufe 5).
// LehrplanPLUS Realschule 5, Lernbereich 4 (Größen); Grundlegende Inhalte 5
// (Stand 23.04.2025), Abschnitt „Größen und Maßstab“, S. 6–7 (Maßstab 1 : 25 000,
// Maßstab 4 : 1).
//
// Stufe 1: einfache Verkleinerungen 1 : n, beide Längen in derselben Einheit.
// Stufe 2: Maßstab bestimmen, Karten- und Modellkontexte mit Umrechnung
//          zwischen cm und m bzw. km.
// Stufe 3: mehrschrittige Maßstabsaufgaben und einfache Vergrößerungen n : 1,
//          einschließlich der Bestimmung eines Vergrößerungsmaßstabs (Antwortform ? : 1).
//
// Strukturierte Antwortform (params.antwortform): '1:?' (Verkleinerung, gesucht ist die
// Zahl nach dem Doppelpunkt) bzw. '?:1' (Vergrößerung, gesucht ist die Zahl vor dem
// Doppelpunkt). Die erwartete Antwort ist in beiden Fällen die gesuchte Zahl.
//
// Keine Flächen- oder Volumenmaßstäbe. Maßstabsgetreue Zeichenaufgaben sind
// Bestandteil des Lehrplans, benötigen aber eine geeignete Benutzeroberfläche
// und sind zurückgestellt (siehe DECISIONS.md, T60).

import type {
  GeneratorDefinition,
  GeneratorRequest,
  Hint,
  MathTask,
  Rational,
  SolutionStep,
  TaskParamValue,
} from '../types';
import { fromInteger, makeRational, mul } from '../rational';
import { createRandom } from '../random';
import { maszzahlText, quantityKatex, unitTex } from '../units';
import { buildTask, levelOrThrow } from './helpers';

const GENERATOR_ID = 'M05-GRO-04';
const TOPIC_ID = 'RS-M5-LB4';

interface MassstabDraft {
  readonly variant: string;
  readonly params: Record<string, TaskParamValue | readonly TaskParamValue[]>;
  readonly prompt: string;
  readonly promptFormula: string | null;
  readonly ergebnis: Rational;
  readonly hint1: Hint;
  readonly hint2: Hint;
  readonly solution: readonly SolutionStep[];
}

const KLEINE_MASSSTAEBE = [10, 20, 25, 50, 100] as const;
const GROSSE_MASSSTAEBE = [1000, 2500, 5000, 10000, 25000, 50000] as const;

/** Umrechnung cm → km als exakter Wert (nur bei ganzzahligem Hundertstel sinnvoll). */
function cmInKm(cm: number): Rational {
  return makeRational(cm, 100_000);
}

function ergebnisStep(ergebnis: Rational, einheit: string): SolutionStep {
  return { text: `Das Ergebnis lautet ${maszzahlText(ergebnis)} ${einheit}.`, formula: null };
}

function level1(request: GeneratorRequest): MassstabDraft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  const massstab = rand.pick(KLEINE_MASSSTAEBE);
  const zeichnung = rand.int(2, 8);
  const wirklich = zeichnung * massstab;

  if (rand.bool()) {
    const ergebnis = fromInteger(wirklich);
    return {
      variant: 'wirkliche-laenge',
      params: { aufgabe: 'wirkliche-laenge', zeichnung, massstab, einheit: 'cm' },
      prompt: `Eine Strecke ist auf einer Zeichnung ${zeichnung} cm lang. Der Maßstab beträgt 1 : ${massstab}. Wie lang ist die Strecke in Wirklichkeit? Gib das Ergebnis in Zentimetern (cm) an.`,
      promptFormula: `\\text{Maßstab } 1 : ${massstab}`,
      ergebnis,
      hint1: {
        text: `Der Maßstab 1 : ${massstab} bedeutet: 1 cm auf der Zeichnung entspricht ${massstab} cm in Wirklichkeit. Die wirkliche Länge ist also ${massstab}-mal so groß wie die Länge auf der Zeichnung.`,
        formula: null,
      },
      hint2: {
        text: `Multipliziere die Länge auf der Zeichnung (${zeichnung} cm) mit ${massstab}. Beide Längen bleiben in Zentimetern.`,
        formula: null,
      },
      solution: [
        {
          text: `Der Maßstab 1 : ${massstab} bedeutet: 1 cm auf der Zeichnung entspricht ${massstab} cm in Wirklichkeit.`,
          formula: null,
        },
        {
          text: `Zeichnungslänge mit der Maßstabszahl multiplizieren:`,
          formula: `${zeichnung}\\ \\text{cm} \\cdot ${massstab} = ${wirklich}\\ \\text{cm}`,
        },
        ergebnisStep(ergebnis, 'cm'),
      ],
    };
  }

  const ergebnis = fromInteger(zeichnung);
  return {
    variant: 'zeichnungslaenge',
    params: { aufgabe: 'zeichnungslaenge', wirklich, massstab, einheit: 'cm' },
    prompt: `Eine Strecke ist in Wirklichkeit ${wirklich} cm lang und soll im Maßstab 1 : ${massstab} gezeichnet werden. Wie lang wird die Strecke auf der Zeichnung? Gib das Ergebnis in Zentimetern (cm) an.`,
    promptFormula: `\\text{Maßstab } 1 : ${massstab}`,
    ergebnis,
    hint1: {
      text: `Der Maßstab 1 : ${massstab} bedeutet: 1 cm auf der Zeichnung entspricht ${massstab} cm in Wirklichkeit. Die Zeichnungslänge ist also der ${massstab}. Teil der wirklichen Länge.`,
      formula: null,
    },
    hint2: {
      text: `Dividiere die wirkliche Länge (${wirklich} cm) durch ${massstab}. Beide Längen bleiben in Zentimetern.`,
      formula: null,
    },
    solution: [
      {
        text: `Der Maßstab 1 : ${massstab} bedeutet: 1 cm auf der Zeichnung entspricht ${massstab} cm in Wirklichkeit.`,
        formula: null,
      },
      {
        text: `Wirkliche Länge durch die Maßstabszahl dividieren:`,
        formula: `${wirklich}\\ \\text{cm} : ${massstab} = ${zeichnung}\\ \\text{cm}`,
      },
      ergebnisStep(ergebnis, 'cm'),
    ],
  };
}

function karteDraft(massstab: number, zeichnung: number, rand: ReturnType<typeof createRandom>): MassstabDraft {
  const wirklichCm = zeichnung * massstab;
  const modell = rand.bool();
  if (!modell) {
    const ergebnis = cmInKm(wirklichCm);
    return {
      variant: 'karte',
      params: { aufgabe: 'karte', zeichnung, massstab, ziel: 'km' },
      prompt: `Auf einer Karte im Maßstab 1 : ${massstab} ist eine Strecke ${zeichnung} cm lang. Wie lang ist die Strecke in Wirklichkeit? Gib das Ergebnis in Kilometern (km) an.`,
      promptFormula: `\\text{Maßstab } 1 : ${massstab}`,
      ergebnis,
      hint1: {
        text: `Rechne zuerst mit dem Maßstab in Zentimeter um und forme das Ergebnis danach in Kilometer um. 1 km entspricht 100 000 cm.`,
        formula: `1\\ \\text{km} = 100000\\ \\text{cm}`,
      },
      hint2: {
        text: `Multipliziere ${zeichnung} cm mit ${massstab} und dividiere das Ergebnis anschließend durch 100 000.`,
        formula: null,
      },
      solution: [
        {
          text: `Zuerst die wirkliche Länge in Zentimetern berechnen:`,
          formula: `${zeichnung}\\ \\text{cm} \\cdot ${massstab} = ${wirklichCm}\\ \\text{cm}`,
        },
        {
          text: `Dann in Kilometer umrechnen:`,
          formula: `${wirklichCm}\\ \\text{cm} = ${quantityKatex(ergebnis, 'km')}`,
        },
        ergebnisStep(ergebnis, 'km'),
      ],
    };
  }
  const ergebnis = makeRational(wirklichCm, 100);
  return {
    variant: 'modell',
    params: { aufgabe: 'modell', modell: zeichnung, massstab, ziel: 'm' },
    prompt: `Ein Modell im Maßstab 1 : ${massstab} ist ${zeichnung} cm lang. Wie lang ist das Original? Gib das Ergebnis in Metern (m) an.`,
    promptFormula: `\\text{Maßstab } 1 : ${massstab}`,
    ergebnis,
    hint1: {
      text: `Rechne zuerst mit dem Maßstab in Zentimeter um und forme das Ergebnis danach in Meter um. 1 m entspricht 100 cm.`,
      formula: `1\\ \\text{m} = 100\\ \\text{cm}`,
    },
    hint2: {
      text: `Multipliziere ${zeichnung} cm mit ${massstab} und dividiere das Ergebnis anschließend durch 100.`,
      formula: null,
    },
    solution: [
      {
        text: `Zuerst die wirkliche Länge in Zentimetern berechnen:`,
        formula: `${zeichnung}\\ \\text{cm} \\cdot ${massstab} = ${wirklichCm}\\ \\text{cm}`,
      },
      {
        text: `Dann in Meter umrechnen:`,
        formula: `${wirklichCm}\\ \\text{cm} = ${quantityKatex(ergebnis, 'm')}`,
      },
      ergebnisStep(ergebnis, 'm'),
    ],
  };
}

function level2(request: GeneratorRequest): MassstabDraft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  if (rand.bool()) {
    const massstab = rand.pick(GROSSE_MASSSTAEBE);
    const zeichnung = rand.int(2, 8);
    return karteDraft(massstab, zeichnung, rand);
  }
  const massstab = rand.pick([1000, 2500, 5000, 10000, 25000, 50000, 100000] as const);
  const zeichnung = rand.int(2, 8);
  const wirklichCm = zeichnung * massstab;
  const inKm = wirklichCm % 100_000 === 0;
  const wirklich = inKm ? wirklichCm / 100_000 : wirklichCm / 100;
  const einheitWirklich = inKm ? 'km' : 'm';
  return {
    variant: 'massstab-bestimmen',
    params: {
      aufgabe: 'massstab-bestimmen',
      zeichnung,
      wirklich,
      einheitZeichnung: 'cm',
      einheitWirklich,
      form: 'verkleinerung',
      antwortform: '1:?',
    },
    prompt: `Auf einer Karte ist eine Strecke ${zeichnung} cm lang. In Wirklichkeit ist dieselbe Strecke ${wirklich} ${einheitWirklich} lang. Gib den Maßstab in der Form 1 : ? an.`,
    promptFormula: `1 : \\;?`,
    ergebnis: fromInteger(massstab),
    hint1: {
      text: `Beide Längen müssen in derselben Einheit stehen, bevor du den Maßstab bestimmst. Bringe zuerst die wirkliche Länge in Zentimeter und teile sie dann durch die Zeichnungslänge.`,
      formula: `1\\ ${unitTex(einheitWirklich)} = ${einheitWirklich === 'km' ? '100000' : '100'}\\ \\text{cm}`,
    },
    hint2: {
      text: `Die wirkliche Länge beträgt ${wirklichCm} cm. Dividiere diese Länge durch die Zeichnungslänge ${zeichnung} cm.`,
      formula: null,
    },
    solution: [
      {
        text: `Beide Längen in dieselbe Einheit bringen:`,
        formula: `${wirklich}\\ ${unitTex(einheitWirklich)} = ${wirklichCm}\\ \\text{cm}`,
      },
      {
        text: `Wirkliche Länge durch die Zeichnungslänge teilen:`,
        formula: `${wirklichCm}\\ \\text{cm} : ${zeichnung}\\ \\text{cm} = ${massstab}`,
      },
      { text: `Der Maßstab lautet 1 : ${massstab}.`, formula: null },
    ],
  };
}

/** Gegenstände mit realistischer wirklicher Länge in cm (für Vergrößerungen). */
const KLEINE_GEGENSTAENDE: readonly { readonly artikel: string; readonly name: string; readonly pronomen: string; readonly cm: number }[] = [
  { artikel: 'Eine', name: 'Büroklammer', pronomen: 'sie', cm: 3 },
  { artikel: 'Ein', name: 'Bleistiftspitzer', pronomen: 'er', cm: 2 },
  { artikel: 'Eine', name: 'Schraube', pronomen: 'sie', cm: 4 },
  { artikel: 'Ein', name: 'Radiergummi', pronomen: 'er', cm: 5 },
  { artikel: 'Ein', name: 'Schlüssel', pronomen: 'er', cm: 6 },
];

function vergroesserungMassstabDraft(rand: ReturnType<typeof createRandom>): MassstabDraft {
  const gegenstand = rand.pick(KLEINE_GEGENSTAENDE);
  const massstab = rand.pick([2, 3, 4, 5, 10] as const);
  const wirklich = gegenstand.cm;
  const zeichnung = wirklich * massstab;
  return {
    variant: 'massstab-vergroesserung',
    params: {
      aufgabe: 'massstab-vergroesserung',
      zeichnung,
      wirklich,
      einheitZeichnung: 'cm',
      einheitWirklich: 'cm',
      form: 'vergroesserung',
      antwortform: '?:1',
    },
    prompt: `${gegenstand.artikel} ${gegenstand.name} ist in Wirklichkeit ${wirklich} cm lang. Auf einer Zeichnung ist ${gegenstand.pronomen} ${zeichnung} cm lang. Gib den Maßstab der Zeichnung in der Form ? : 1 an.`,
    promptFormula: `\\;? : 1`,
    ergebnis: fromInteger(massstab),
    hint1: {
      text: `Bei einer Vergrößerung ist die Zeichnung länger als das Original. Beim Maßstab ? : 1 steht vor dem Doppelpunkt die Zeichnungslänge, nach dem Doppelpunkt die wirkliche Länge. Bestimme, wie oft die wirkliche Länge in der Zeichnungslänge enthalten ist.`,
      formula: null,
    },
    hint2: {
      text: `Beide Längen sind in Zentimetern angegeben. Dividiere die Zeichnungslänge ${zeichnung} cm durch die wirkliche Länge ${wirklich} cm.`,
      formula: null,
    },
    solution: [
      {
        text: `Beide Längen stehen bereits in derselben Einheit; die Zeichnungslänge ist größer, also liegt eine Vergrößerung vor.`,
        formula: null,
      },
      {
        text: `Zeichnungslänge durch die wirkliche Länge teilen:`,
        formula: `${zeichnung}\\ \\text{cm} : ${wirklich}\\ \\text{cm} = ${massstab}`,
      },
      { text: `Der Maßstab lautet ${massstab} : 1.`, formula: null },
    ],
  };
}

/** Insekten mit realistischer Körperlänge in mm. */
const INSEKTEN = [
  { name: 'Ameise', ein: 'eine Ameise', der: 'die Ameise', min: 3, max: 12 },
  { name: 'Marienkäfer', ein: 'ein Marienkäfer', der: 'der Marienkäfer', min: 5, max: 8 },
  { name: 'Stubenfliege', ein: 'eine Stubenfliege', der: 'die Stubenfliege', min: 6, max: 9 },
  { name: 'Honigbiene', ein: 'eine Honigbiene', der: 'die Honigbiene', min: 11, max: 15 },
] as const;

function level3(request: GeneratorRequest): MassstabDraft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const zweig = rand.int(0, 2);
  if (zweig === 2) {
    return vergroesserungMassstabDraft(rand);
  }
  if (zweig === 0) {
    const massstab = rand.pick([10000, 25000, 50000] as const);
    const a = rand.int(2, 6);
    let b = rand.int(2, 6);
    if (b === a) {
      b = a === 6 ? 5 : a + 1;
    }
    const gesamt = a + b;
    const wirklichCm = gesamt * massstab;
    const ergebnis = cmInKm(wirklichCm);
    return {
      variant: 'karte-mehrschrittig',
      params: { aufgabe: 'karte-mehrschrittig', teile: [a, b], massstab, ziel: 'km' },
      prompt: `Ein Wanderweg besteht aus zwei Teilstücken. Auf einer Karte im Maßstab 1 : ${massstab} sind die Teilstücke ${a} cm und ${b} cm lang. Wie lang ist der ganze Wanderweg in Wirklichkeit? Gib das Ergebnis in Kilometern (km) an.`,
      promptFormula: `\\text{Maßstab } 1 : ${massstab}`,
      ergebnis,
      hint1: {
        text: `Fasse zuerst beide Teilstücke zu einer Gesamtlänge auf der Karte zusammen, rechne dann mit dem Maßstab in Zentimeter um und forme zum Schluss in Kilometer um.`,
        formula: `1\\ \\text{km} = 100000\\ \\text{cm}`,
      },
      hint2: {
        text: `Die Karte zeigt insgesamt ${gesamt} cm. Multipliziere mit ${massstab} und dividiere durch 100 000.`,
        formula: null,
      },
      solution: [
        {
          text: `Beide Teilstücke auf der Karte addieren:`,
          formula: `${a}\\ \\text{cm} + ${b}\\ \\text{cm} = ${gesamt}\\ \\text{cm}`,
        },
        {
          text: `Mit dem Maßstab auf die wirkliche Länge schließen:`,
          formula: `${gesamt}\\ \\text{cm} \\cdot ${massstab} = ${wirklichCm}\\ \\text{cm}`,
        },
        {
          text: `In Kilometer umrechnen:`,
          formula: `${wirklichCm}\\ \\text{cm} = ${quantityKatex(ergebnis, 'km')}`,
        },
        ergebnisStep(ergebnis, 'km'),
      ],
    };
  }

  const tier = rand.pick(INSEKTEN);
  // Wirkliche Länge in ganzen Millimetern passend zum Tier; die Bildlänge ist eine ganze Zahl von Zentimetern bis 30 cm.
  const kandidaten = [10, 20, 30, 50].flatMap((m) => Array.from({ length: tier.max - tier.min + 1 }, (_, i) => ({ massstab: m, bild: ((tier.min + i) * m) / 10 }))).filter((k) => k.bild <= 30);
  const { massstab, bild } = rand.pick(kandidaten);
  const wirklichCm = makeRational(bild, massstab);
  const ergebnis = mul(wirklichCm, fromInteger(10));
  return {
    variant: 'vergroesserung',
    params: { aufgabe: 'vergroesserung', tier: tier.name, bild, massstab, form: 'vergroesserung', ziel: 'mm' },
    prompt: `Auf einem Bild im Maßstab ${massstab} : 1 ist ${tier.ein} ${bild} cm lang. Wie lang ist ${tier.der} in Wirklichkeit? Gib das Ergebnis in Millimetern (mm) an.`,
    promptFormula: `\\text{Maßstab } ${massstab} : 1`,
    ergebnis,
    hint1: {
      text: `Beim Maßstab ${massstab} : 1 ist das Bild ${massstab}-mal so groß wie die Wirklichkeit. Dividiere zuerst die Bildlänge durch ${massstab} und forme das Ergebnis danach in Millimeter um (1 cm = 10 mm).`,
      formula: `1\\ \\text{cm} = 10\\ \\text{mm}`,
    },
    hint2: {
      text: `Dividiere ${bild} cm durch ${massstab} und multipliziere das Ergebnis anschließend mit 10.`,
      formula: null,
    },
    solution: [
      {
        text: `Bildlänge durch die Maßstabszahl dividieren:`,
        formula: `${bild}\\ \\text{cm} : ${massstab} = ${quantityKatex(wirklichCm, 'cm')}`,
      },
      {
        text: `In Millimeter umrechnen:`,
        formula: `${quantityKatex(wirklichCm, 'cm')} = ${quantityKatex(ergebnis, 'mm')}`,
      },
      ergebnisStep(ergebnis, 'mm'),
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
    answerType: 'number',
    expected: draft.ergebnis,
    requiredForm: draft.ergebnis.d === 1 ? 'integer' : 'any',
    targetDenominator: null,
    hint1: draft.hint1,
    hint2: draft.hint2,
    solution: draft.solution,
  });
}

export const gro04: GeneratorDefinition = {
  generatorId: GENERATOR_ID,
  topicId: TOPIC_ID,
  grade: 5,
  generate,
};
