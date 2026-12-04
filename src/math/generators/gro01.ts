// M05-GRO-01: Größenvorstellungen und Einheiten (Jahrgangsstufe 5).
// LehrplanPLUS Realschule 5, Lernbereich 4 (Größen): „unterscheiden bei Größen
// die Begriffe Maßzahl und Maßeinheit, verwenden je nach Alltagssituation
// passende Maßeinheiten und nutzen Größenvorstellungen zum Schätzen von Größen“.
//
// Stufe 1: Maßzahl und Maßeinheit unterscheiden; passende Maßeinheit wählen.
// Stufe 2: plausible Größenangaben und realistische Größenordnungen erkennen
//          (Geld, Masse, Länge, Zeit, Hohlmaß).
// Stufe 3: Größenangaben in verschiedenen Einheiten vergleichen und die größte
//          bzw. kleinste bestimmen.
//
// Alle Aufgaben sind Single-Choice-Aufgaben mit genau einer richtigen Antwort.
// Schätzaufgaben werden als Auswahl eindeutig plausibler Größenangaben gestellt
// (keine frei einzugebenden, toleranzabhängigen Ergebnisse).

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
import {
  QUANTITY_KINDS,
  QUANTITY_KIND_NAMES,
  convertQuantity,
  getUnit,
  maszzahlText,
  quantityKatex,
  unitsOf,
} from '../units';
import { buildTask, choiceSet, levelOrThrow, shuffle, type ChoiceDraft } from './helpers';

const GENERATOR_ID = 'M05-GRO-01';
const TOPIC_ID = 'RS-M5-LB4';

interface Gro1Draft {
  readonly variant: string;
  readonly params: Record<string, TaskParamValue | readonly TaskParamValue[]>;
  readonly prompt: string;
  readonly hint1: Hint;
  readonly hint2: Hint;
  readonly solution: readonly SolutionStep[];
  readonly expectedText: string;
  readonly drafts: readonly ChoiceDraft[];
}

/** Endliche Dezimalzahl (Nenner nur aus den Primfaktoren 2 und 5). */
function terminates(value: Rational): boolean {
  let d = value.d;
  while (d % 2 === 0) {
    d /= 2;
  }
  while (d % 5 === 0) {
    d /= 5;
  }
  return d === 1;
}

interface Situation {
  readonly text: string;
  readonly einheit: string;
}

const SITUATIONEN: Readonly<Record<QuantityKind, readonly Situation[]>> = {
  geld: [
    { text: 'Ein Schulheft kostet etwa 2', einheit: '€' },
    { text: 'Ein Radiergummi kostet etwa 50', einheit: 'ct' },
  ],
  masse: [
    { text: 'Ein Sack Kartoffeln wiegt etwa 5', einheit: 'kg' },
    { text: 'Eine Briefmarke wiegt etwa 1', einheit: 'g' },
  ],
  laenge: [
    { text: 'Ein Klassenzimmer ist etwa 8', einheit: 'm' },
    { text: 'Ein Bleistift ist etwa 18', einheit: 'cm' },
  ],
  zeit: [
    { text: 'Eine Schulstunde dauert etwa 45', einheit: 'min' },
    { text: 'Ein Tag hat 24', einheit: 'h' },
  ],
  hohlmass: [
    { text: 'Eine Badewanne fasst etwa 150', einheit: 'l' },
    { text: 'Ein Trinkglas fasst etwa 250', einheit: 'ml' },
  ],
};

function einheitWaehlen(rand: ReturnType<typeof createRandom>): Gro1Draft {
  const kind = rand.pick(QUANTITY_KINDS);
  const situation = rand.pick(SITUATIONEN[kind]);
  const andere = QUANTITY_KINDS.filter((k) => k !== kind);
  const fremde: string[] = [];
  for (const k of andere) {
    fremde.push(rand.pick(unitsOf(k)).symbol);
  }
  const ablenker = fremde.slice(0, 3);
  const optionen = [situation.einheit, ...ablenker];
  const erklaerung = ablenker
    .map((symbol) => `${symbol} (${QUANTITY_KIND_NAMES[getUnit(symbol).kind]})`)
    .join(', ');
  return {
    variant: 'einheit-waehlen',
    params: { art: 'einheit-waehlen', groesse: kind, einheit: situation.einheit, optionen },
    prompt: `${situation.text} … Welche Maßeinheit passt?`,
    hint1: {
      text: `Die Maßeinheit muss zur Größenart der beschriebenen Sache passen: Geld wird in € oder ct angegeben, Massen in t, kg, g oder mg, Längen in km, m, dm, cm oder mm, Zeiten in d, h, min oder s und Hohlmaße in hl, l oder ml.`,
      formula: null,
    },
    hint2: {
      text: `Prüfe, um welche Größenart es in der Aussage geht (${QUANTITY_KIND_NAMES[kind]}), und wähle die Maßeinheit dieser Größenart.`,
      formula: null,
    },
    solution: [
      {
        text: `Die Angabe beschreibt eine Größe der Größenart ${QUANTITY_KIND_NAMES[kind]}. Eine Größenangabe besteht immer aus Maßzahl und Maßeinheit.`,
        formula: null,
      },
      {
        text: `Passend ist ${getUnit(situation.einheit).name} (${situation.einheit}): Die Angabe „${situation.text} ${situation.einheit}“ ist realistisch.`,
        formula: null,
      },
      {
        text: `Die übrigen Möglichkeiten gehören zu anderen Größenarten und passen deshalb nicht: ${erklaerung}.`,
        formula: null,
      },
    ],
    expectedText: situation.einheit,
    drafts: optionen.map((text) => ({ text, correct: text === situation.einheit })),
  };
}

interface Angabe {
  readonly angabe: string;
  readonly masszahl: string;
  readonly einheit: string;
}

const ANGABEN: readonly Angabe[] = [
  { angabe: '3,50 €', masszahl: '3,50', einheit: '€' },
  { angabe: '250 g', masszahl: '250', einheit: 'g' },
  { angabe: '47,5 l', masszahl: '47,5', einheit: 'l' },
  { angabe: '12 km', masszahl: '12', einheit: 'km' },
  { angabe: '0,75 kg', masszahl: '0,75', einheit: 'kg' },
];

function masszahlEinheit(rand: ReturnType<typeof createRandom>): Gro1Draft {
  const angabe = rand.pick(ANGABEN);
  const richtig = `Die Maßzahl ist ${angabe.masszahl}, die Maßeinheit ist ${angabe.einheit}.`;
  const drafts: ChoiceDraft[] = [
    { text: richtig, correct: true },
    { text: `Die Maßzahl ist ${angabe.einheit}, die Maßeinheit ist ${angabe.masszahl}.`, correct: false },
    { text: `Die Angabe enthält keine Maßeinheit.`, correct: false },
    { text: `Die Maßeinheit ist ${angabe.einheit}, eine Maßzahl fehlt.`, correct: false },
  ];
  return {
    variant: 'masszahl-einheit',
    params: {
      art: 'masszahl-einheit',
      angabe: angabe.angabe,
      masszahl: angabe.masszahl,
      einheit: angabe.einheit,
      optionen: drafts.map((d) => d.text),
    },
    prompt: `Die Angabe ${angabe.angabe} besteht aus Maßzahl und Maßeinheit. Welche Aussage ist richtig?`,
    hint1: {
      text: `Die Maßzahl ist die Zahl in der Angabe; sie gibt an, wie oft die Maßeinheit vorkommt. Die Maßeinheit ist das Einheitenzeichen hinter der Zahl und benennt die Größenart.`,
      formula: null,
    },
    hint2: {
      text: `In der Angabe ${angabe.angabe} steht die Zahl ${angabe.masszahl} vor dem Einheitenzeichen ${angabe.einheit}.`,
      formula: null,
    },
    solution: [
      {
        text: `Eine Größenangabe besteht aus Maßzahl und Maßeinheit; die Maßzahl ist die Zahl, die Maßeinheit ist das Einheitenzeichen.`,
        formula: null,
      },
      {
        text: `In ${angabe.angabe} ist ${angabe.masszahl} die Maßzahl und ${getUnit(angabe.einheit).name} (${angabe.einheit}) die Maßeinheit.`,
        formula: null,
      },
      { text: `Richtig ist also: ${richtig}`, formula: null },
    ],
    expectedText: richtig,
    drafts,
  };
}

interface PlausibelSzenario {
  readonly frage: string;
  readonly einheit: string;
  readonly richtig: Rational;
  readonly ablenker: readonly Rational[];
  readonly erklaerung: string;
}

const PLAUSIBEL: Readonly<Record<QuantityKind, readonly PlausibelSzenario[]>> = {
  geld: [
    {
      frage: 'Wie viel kostet ein Schulheft ungefähr?',
      einheit: '€',
      richtig: fromInteger(2),
      ablenker: [fromInteger(20), fromInteger(200), makeRational(1, 5)],
      erklaerung: 'Ein Schulheft kostet etwa 2 €. 20 € wären eher ein Buch, 200 € ein Fahrrad und 0,2 € höchstens ein einzelnes Blatt.',
    },
    {
      frage: 'Wie viel kostet ein Fahrrad ungefähr?',
      einheit: '€',
      richtig: fromInteger(400),
      ablenker: [fromInteger(40), fromInteger(4000), makeRational(4, 10)],
      erklaerung: 'Ein Fahrrad kostet etwa 400 €. 40 € wären ein Spielzeug, 4000 € ein Auto und 0,4 € ein Kaugummi.',
    },
  ],
  masse: [
    {
      frage: 'Wie schwer ist ein Fahrrad ungefähr?',
      einheit: 'kg',
      richtig: fromInteger(12),
      ablenker: [fromInteger(120), fromInteger(1200), makeRational(12, 100)],
      erklaerung: 'Ein Fahrrad wiegt etwa 12 kg. 120 kg entsprechen eher einem Erwachsenen, 1200 kg einem Kleinwagen und 0,12 kg einem Apfel.',
    },
    {
      frage: 'Wie schwer ist ein Ei ungefähr?',
      einheit: 'g',
      richtig: fromInteger(60),
      ablenker: [fromInteger(600), fromInteger(6), fromInteger(6000)],
      erklaerung: 'Ein Ei wiegt etwa 60 g. 600 g wären ein Paket Mehl, 6 g eine Briefmarke und 6000 g ein voller Eimer Wasser.',
    },
  ],
  laenge: [
    {
      frage: 'Wie lang ist ein Schulbus ungefähr?',
      einheit: 'm',
      richtig: fromInteger(12),
      ablenker: [fromInteger(120), fromInteger(1200), makeRational(12, 10)],
      erklaerung: 'Ein Schulbus ist etwa 12 m lang. 120 m wären ein ganzes Stadion, 1200 m ein längerer Spaziergang und 1,2 m etwa ein Tisch.',
    },
    {
      frage: 'Wie lang ist ein Bleistift ungefähr?',
      einheit: 'cm',
      richtig: fromInteger(18),
      ablenker: [fromInteger(180), fromInteger(1800), makeRational(18, 10)],
      erklaerung: 'Ein Bleistift ist etwa 18 cm lang. 180 cm entsprechen einer Türhöhe, 1800 cm einem Schulhaus und 1,8 cm einer Büroklammer.',
    },
  ],
  zeit: [
    {
      frage: 'Wie lange dauert eine Schulstunde ungefähr?',
      einheit: 'min',
      richtig: fromInteger(45),
      ablenker: [fromInteger(450), makeRational(45, 10), fromInteger(4)],
      erklaerung: 'Eine Schulstunde dauert etwa 45 min. 450 min wären über sieben Stunden, 4,5 min ein Lied und 4 min eine kurze Pause.',
    },
    {
      frage: 'Wie lange dauert ein Fußballspiel mit Pause ungefähr?',
      einheit: 'min',
      richtig: fromInteger(90),
      ablenker: [fromInteger(900), fromInteger(9), makeRational(9, 10)],
      erklaerung: 'Ein Fußballspiel mit Pause dauert etwa 90 min. 900 min wären 15 Stunden, 9 min eine kleine Übung und 0,9 min knapp eine Minute.',
    },
  ],
  hohlmass: [
    {
      frage: 'Wie viel fasst eine Badewanne ungefähr?',
      einheit: 'l',
      richtig: fromInteger(150),
      ablenker: [fromInteger(15), fromInteger(1500), makeRational(15, 10)],
      erklaerung: 'Eine Badewanne fasst etwa 150 l. 15 l wären ein Putzeimer, 1500 l ein kleines Schwimmbecken und 1,5 l eine große Flasche.',
    },
    {
      frage: 'Wie viel fasst ein Trinkglas ungefähr?',
      einheit: 'ml',
      richtig: fromInteger(250),
      ablenker: [fromInteger(25), fromInteger(2500), makeRational(25, 10)],
      erklaerung: 'Ein Trinkglas fasst etwa 250 ml. 25 ml wären ein Schnapsglas, 2500 ml ein großer Eimer und 2,5 ml ein Teelöffel.',
    },
  ],
};

function plausibelDraft(kind: QuantityKind, rand: ReturnType<typeof createRandom>): Gro1Draft {
  const szenario = rand.pick(PLAUSIBEL[kind]);
  const einheit = getUnit(szenario.einheit);
  const richtig = `${maszzahlText(szenario.richtig)} ${einheit.symbol}`;
  const drafts: ChoiceDraft[] = [
    { text: richtig, correct: true },
    ...szenario.ablenker.map((wert) => ({ text: `${maszzahlText(wert)} ${einheit.symbol}`, correct: false })),
  ];
  const ablenkerTexte = szenario.ablenker.map((wert) => `${maszzahlText(wert)} ${einheit.symbol}`).join(', ');
  return {
    variant: `plausibel-${kind}`,
    params: {
      art: 'plausibel',
      groesse: kind,
      einheit: einheit.symbol,
      wert: { n: szenario.richtig.n, d: szenario.richtig.d },
      optionen: drafts.map((d) => d.text),
    },
    prompt: `${szenario.frage}`,
    hint1: {
      text: `Vergleiche die Angaben mit bekannten Größen aus dem Alltag: Eine Tafel Schokolade wiegt etwa 100 g, ein Liter Milch passt in eine Packung, ein Schulweg ist einige hundert Meter lang. Eine realistische Angabe liegt in derselben Größenordnung wie solche Vergleichswerte.`,
      formula: null,
    },
    hint2: {
      text: `Die vier Angaben unterscheiden sich um Zehnerpotenzen (${[richtig, ablenkerTexte].join('; ')}). Nur eine davon liegt in der Größenordnung der erfragten Sache.`,
      formula: null,
    },
    solution: [
      {
        text: `Gesucht ist eine realistische Angabe der Größenart ${QUANTITY_KIND_NAMES[kind]} in ${einheit.name} (${einheit.symbol}).`,
        formula: null,
      },
      { text: szenario.erklaerung, formula: null },
      { text: `Richtig ist also ${richtig}.`, formula: null },
    ],
    expectedText: richtig,
    drafts,
  };
}

interface VergleichKonfig {
  readonly ref: string;
  readonly einheiten: readonly string[];
  readonly basiswerte: readonly number[];
}

const VERGLEICH: Readonly<Record<QuantityKind, VergleichKonfig>> = {
  geld: { ref: 'ct', einheiten: ['ct', '€'], basiswerte: [125, 150, 175, 200, 225, 250, 300, 350] },
  masse: {
    ref: 'g',
    einheiten: ['mg', 'g', 'kg', 't'],
    basiswerte: [200, 250, 300, 400, 500, 600, 750, 800, 1000, 1250, 1500, 2000, 2500],
  },
  laenge: {
    ref: 'cm',
    einheiten: ['mm', 'cm', 'dm', 'm', 'km'],
    basiswerte: [20, 25, 40, 50, 80, 100, 125, 150, 200, 250, 300, 500, 1000],
  },
  zeit: {
    ref: 's',
    einheiten: ['s', 'min', 'h', 'd'],
    basiswerte: [30, 45, 60, 90, 120, 150, 180, 240, 300, 600, 900, 1800, 3600],
  },
  hohlmass: {
    ref: 'ml',
    einheiten: ['ml', 'l', 'hl'],
    basiswerte: [200, 250, 300, 400, 500, 600, 750, 800, 1000, 1250, 1500, 2000, 2500],
  },
};

/** Stellt einen Basiswert in einer zulässigen Einheit dar (exakt, endliche Dezimalzahl). */
function presentValue(baseValue: number, ref: string, unit: string): Rational | null {
  const refFaktor = getUnit(ref).factor;
  const unitFaktor = getUnit(unit).factor;
  const wert = makeRational(baseValue * refFaktor, unitFaktor);
  if (wert.n <= 0 || wert.n > 100000 * wert.d) {
    return null;
  }
  if (!terminates(wert)) {
    return null;
  }
  const text = maszzahlText(wert);
  if (text.replace(',', '').length > 6) {
    return null;
  }
  return wert;
}

function vergleichDraft(kind: QuantityKind, rand: ReturnType<typeof createRandom>, groesste: boolean): Gro1Draft {
  const konfig = VERGLEICH[kind];
  const basiswerte = shuffle(konfig.basiswerte, rand).slice(0, 4);
  const angaben: Rational[] = [];
  const einheiten: string[] = [];
  const texte: string[] = [];
  for (const basiswert of basiswerte) {
    const moeglich = konfig.einheiten
      .map((unit) => ({ unit, wert: presentValue(basiswert, konfig.ref, unit) }))
      .filter((eintrag): eintrag is { unit: string; wert: Rational } => eintrag.wert !== null);
    const gewaehlt = rand.pick(moeglich);
    angaben.push(gewaehlt.wert);
    einheiten.push(gewaehlt.unit);
    texte.push(`${maszzahlText(gewaehlt.wert)} ${gewaehlt.unit}`);
  }
  let zielIndex = 0;
  for (let i = 1; i < basiswerte.length; i++) {
    const wert = basiswerte[i] as number;
    const best = basiswerte[zielIndex] as number;
    if (groesste ? wert > best : wert < best) {
      zielIndex = i;
    }
  }
  const expectedText = texte[zielIndex] as string;
  const drafts: ChoiceDraft[] = texte.map((text, index) => ({ text, correct: index === zielIndex }));
  const refName = getUnit(konfig.ref).name;
  const umrechnungen: SolutionStep[] = texte.flatMap((text, index) => {
    const angabe = angaben[index] as Rational;
    const einheit = einheiten[index] as string;
    if (einheit === konfig.ref) {
      const unveraendert: SolutionStep[] = [{ text: `Die Angabe ${text} steht bereits in ${refName}.`, formula: null }];
      return unveraendert;
    }
    const refWert = convertQuantity(angabe, einheit, konfig.ref);
    const schritt: SolutionStep[] = [
      {
        text: `Die Angabe ${text} in ${refName} umrechnen:`,
        formula: `${quantityKatex(angabe, einheit)} = ${quantityKatex(refWert, konfig.ref)}`,
      },
    ];
    return schritt;
  });
  return {
    variant: groesste ? 'groesste' : 'kleinste',
    params: {
      art: groesste ? 'groesste' : 'kleinste',
      groesse: kind,
      angaben: angaben.map((a) => ({ n: a.n, d: a.d })),
      einheiten,
      optionen: texte,
    },
    prompt: `Welche der folgenden Angaben ist am ${groesste ? 'größten' : 'kleinsten'}?`,
    hint1: {
      text: `Größenangaben mit verschiedenen Einheiten lassen sich nur vergleichen, wenn sie in derselben Einheit stehen. Rechne alle Angaben in eine gemeinsame Einheit um (hier ${refName}) und vergleiche dann die Maßzahlen.`,
      formula: null,
    },
    hint2: {
      text: `Die Umrechnungszahlen in ${refName} betragen 10, 100 oder 1000; achte darauf, ob du multiplizieren (kleinere Einheit) oder dividieren (größere Einheit) musst.`,
      formula: null,
    },
    solution: [
      ...umrechnungen,
      {
        text: `Vergleich der Maßzahlen in ${refName}: ${basiswerte.map((wert) => `${wert} ${konfig.ref}`).join(', ')}.`,
        formula: null,
      },
      { text: `Am ${groesste ? 'größten' : 'kleinsten'} ist ${expectedText}.`, formula: null },
    ],
    expectedText,
    drafts,
  };
}

function level1(request: GeneratorRequest): Gro1Draft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  return rand.bool() ? einheitWaehlen(rand) : masszahlEinheit(rand);
}

function level2(request: GeneratorRequest): Gro1Draft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  return plausibelDraft(rand.pick(QUANTITY_KINDS), rand);
}

function level3(request: GeneratorRequest): Gro1Draft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const kind = rand.pick(QUANTITY_KINDS);
  return vergleichDraft(kind, rand, rand.bool());
}

function generate(request: GeneratorRequest): MathTask {
  const level = levelOrThrow(request.level);
  const draft = level === 1 ? level1(request) : level === 2 ? level2(request) : level3(request);
  const rand = createRandom(`${GENERATOR_ID}|Auswahl|L${level}|${request.seed}`);
  const gewaehlt = choiceSet(draft.drafts, rand);
  return buildTask({
    generatorId: GENERATOR_ID,
    topicId: TOPIC_ID,
    grade: 5,
    request,
    variant: draft.variant,
    params: draft.params,
    prompt: draft.prompt,
    promptFormula: null,
    answerType: 'single_choice',
    expected: fromInteger(gewaehlt.expectedIndex),
    requiredForm: 'any',
    targetDenominator: null,
    choices: gewaehlt.choices,
    expectedChoiceId: gewaehlt.expectedChoiceId,
    hint1: draft.hint1,
    hint2: draft.hint2,
    solution: draft.solution,
  });
}

export const gro01: GeneratorDefinition = {
  generatorId: GENERATOR_ID,
  topicId: TOPIC_ID,
  grade: 5,
  generate,
};
