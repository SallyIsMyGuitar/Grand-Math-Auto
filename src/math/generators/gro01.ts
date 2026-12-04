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
  unitInText,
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
    { text: 'Eine Tafel Schokolade wiegt etwa 100', einheit: 'g' },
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
  /** Begründung der Musterlösung: warum genau die richtige Angabe passt. */
  readonly erklaerung: string;
  /** Hinweis 2: gegenstandsbezogener Vergleich, ohne die Lösung zu nennen. */
  readonly hinweis: string;
}

/** Hinweis 1: Alltagsanker passend zur Größenart (nennt keine Lösung einer Vorlage). */
const ANKER: Readonly<Record<QuantityKind, string>> = {
  geld: 'Vergleiche mit Preisen, die du kennst: Ein Brötchen kostet etwa 0,50 €, ein Kinobesuch etwa 10 €, ein Smartphone mehrere hundert Euro.',
  masse: 'Vergleiche mit Massen, die du kennst: Eine Tafel Schokolade wiegt etwa 100 g, eine Packung Zucker 1 kg, ein Erwachsener etwa 70 kg.',
  laenge: 'Vergleiche mit Längen, die du kennst: Ein Schritt ist etwa 60 cm lang, ein Fünftklässler etwa 1,50 m groß, ein Fußballfeld etwa 100 m lang.',
  zeit: 'Vergleiche mit Zeiten, die du kennst: Ein Lied dauert etwa 3 min, ein Kinofilm etwa 2 h, ein Tag hat 24 h.',
  hohlmass: 'Vergleiche mit Hohlmaßen, die du kennst: Ein Teelöffel fasst etwa 5 ml, eine Milchpackung enthält 1 l, ein Putzeimer fasst etwa 10 l.',
};

const PLAUSIBEL: Readonly<Record<QuantityKind, readonly PlausibelSzenario[]>> = {
  geld: [
    {
      frage: 'Wie viel kostet ein Schulheft ungefähr?',
      einheit: '€',
      richtig: fromInteger(2),
      ablenker: [fromInteger(20), fromInteger(200), makeRational(2, 100)],
      erklaerung: 'Ein Schulheft kostet etwa 2 €. 20 € kostet eher ein Buch, 200 € ein Smartphone, und 0,02 € (2 ct) sind für ein Heft viel zu wenig.',
      hinweis: 'Ein Heft ist etwas teurer als ein Brötchen, aber viel billiger als ein Kinobesuch. Prüfe, welche der vier Angaben dazwischen liegt.',
    },
    {
      frage: 'Wie viel kostet ein einfaches neues Kinderfahrrad ungefähr?',
      einheit: '€',
      richtig: fromInteger(200),
      ablenker: [fromInteger(20), fromInteger(2000), fromInteger(20000)],
      erklaerung: 'Ein einfaches neues Kinderfahrrad kostet etwa 200 €. 20 € reichen nicht einmal für ein Spielzeugrad, 2000 € kostet eher ein hochwertiges Rad für Erwachsene, 20 000 € ein Neuwagen.',
      hinweis: 'Ein Kinderfahrrad kostet viel mehr als ein Kinobesuch (etwa 10 €), aber deutlich weniger als ein Auto. Streiche zuerst die Angaben, die für ein einfaches Kinderfahrrad viel zu klein oder viel zu groß sind.',
    },
  ],
  masse: [
    {
      frage: 'Wie schwer ist ein gewöhnliches Fahrrad für Erwachsene ungefähr?',
      einheit: 'kg',
      richtig: fromInteger(15),
      ablenker: [makeRational(3, 2), fromInteger(150), fromInteger(1500)],
      erklaerung: 'Ein gewöhnliches Fahrrad wiegt etwa 15 kg. 1,5 kg wiegt eher ein Buch, 150 kg ein schweres Motorrad und 1500 kg ein Auto.',
      hinweis: 'Ein Fahrrad kann man noch anheben, es ist aber deutlich schwerer als eine Packung Zucker und viel leichter als ein Erwachsener (etwa 70 kg).',
    },
    {
      frage: 'Wie schwer ist ein Hühnerei ungefähr?',
      einheit: 'g',
      richtig: fromInteger(60),
      ablenker: [fromInteger(6), fromInteger(600), fromInteger(6000)],
      erklaerung: 'Ein Hühnerei wiegt etwa 60 g. 6 g wiegt ein Teelöffel Zucker, 600 g ein Brot und 6000 g (= 6 kg) sechs Packungen Zucker.',
      hinweis: 'Ein Ei liegt leicht in der Hand: Es wiegt weniger als eine Tafel Schokolade (100 g), aber mehr als ein Teelöffel Zucker (etwa 5 g).',
    },
  ],
  laenge: [
    {
      frage: 'Wie lang ist ein Linienbus ungefähr?',
      einheit: 'm',
      richtig: fromInteger(12),
      ablenker: [makeRational(12, 10), fromInteger(120), fromInteger(1200)],
      erklaerung: 'Ein Linienbus ist etwa 12 m lang. 1,2 m lang ist etwa ein Schultisch, 120 m ein ganzes Fußballfeld und 1200 m ein Fußweg von etwa 15 Minuten.',
      hinweis: 'Ein Bus ist viel länger als ein Tisch, aber kürzer als ein Fußballfeld (etwa 100 m). Welche Angabe liegt dazwischen?',
    },
    {
      frage: 'Wie lang ist ein neuer Bleistift ungefähr?',
      einheit: 'cm',
      richtig: fromInteger(18),
      ablenker: [makeRational(18, 10), fromInteger(180), fromInteger(1800)],
      erklaerung: 'Ein neuer Bleistift ist etwa 18 cm lang. 1,8 cm ist etwa so breit wie ein Daumennagel, 180 cm etwa so groß wie ein Erwachsener und 1800 cm (= 18 m) etwa so lang wie ein Gelenkbus.',
      hinweis: 'Ein Bleistift passt in eine Federmappe: Er ist länger als dein Daumen, aber viel kürzer als ein Mensch groß ist.',
    },
  ],
  zeit: [
    {
      frage: 'Wie lange dauert eine Schulstunde ungefähr?',
      einheit: 'min',
      richtig: fromInteger(45),
      ablenker: [makeRational(45, 10), fromInteger(450), fromInteger(4500)],
      erklaerung: 'Eine Schulstunde dauert etwa 45 min. 4,5 min dauert ungefähr ein Lied, 450 min (= 7,5 h) ist mehr als ein ganzer Schultag und 4500 min sind mehr als drei Tage.',
      hinweis: 'Eine Schulstunde ist länger als ein Lied, aber viel kürzer als ein Schultag mit mehreren Stunden.',
    },
    {
      frage: 'Wie lange dauert die reguläre Spielzeit eines Fußballspiels der Erwachsenen (ohne Halbzeitpause und Nachspielzeit) ungefähr?',
      einheit: 'min',
      richtig: fromInteger(90),
      ablenker: [fromInteger(9), fromInteger(900), fromInteger(9000)],
      erklaerung: 'Die reguläre Spielzeit eines Fußballspiels beträgt 2 · 45 min = 90 min (ohne Halbzeitpause und Nachspielzeit). 9 min dauert nur ein Teil einer Halbzeit, 900 min sind 15 h und 9000 min mehr als sechs Tage.',
      hinweis: 'Ein Fußballspiel dauert länger als eine Schulstunde, aber deutlich weniger als ein halber Tag.',
    },
  ],
  hohlmass: [
    {
      frage: 'Wie viel fasst eine Badewanne ungefähr?',
      einheit: 'l',
      richtig: fromInteger(150),
      ablenker: [makeRational(15, 10), fromInteger(15), fromInteger(1500)],
      erklaerung: 'Eine Badewanne fasst etwa 150 l. 1,5 l ist eine große Flasche, 15 l ein Putzeimer und 1500 l ein größeres Planschbecken im Garten.',
      hinweis: 'In eine Badewanne passen viele Eimer Wasser (ein Putzeimer fasst etwa 10 l), aber nicht ein ganzes Planschbecken.',
    },
    {
      frage: 'Wie viel fasst ein gewöhnliches Trinkglas ungefähr?',
      einheit: 'ml',
      richtig: fromInteger(250),
      ablenker: [makeRational(25, 10), fromInteger(25), fromInteger(2500)],
      erklaerung: 'Ein gewöhnliches Trinkglas fasst etwa 250 ml (ein Viertel einer Milchpackung mit 1 l). Ein Teelöffel fasst nur etwa 5 ml, 25 ml passen in ein Schnapsglas und 2500 ml (= 2,5 l) wären zweieinhalb Milchpackungen.',
      hinweis: 'Ein Glas fasst viel mehr als ein Teelöffel (etwa 5 ml), aber deutlich weniger als eine Milchpackung (1 l).',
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
      text: `${ANKER[kind]} Eine realistische Angabe liegt in derselben Größenordnung wie solche Vergleichswerte.`,
      formula: null,
    },
    hint2: {
      text: `${szenario.hinweis} Zur Auswahl stehen: ${drafts.map((d) => d.text).join(', ')}.`,
      formula: null,
    },
    solution: [
      {
        text: `Gesucht ist eine realistische Angabe der Größenart ${QUANTITY_KIND_NAMES[kind]} in ${unitInText(einheit.symbol)}.`,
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

/** Hinweis 2 des Größenvergleichs: die tatsächlich benötigten Umrechnungszahlen der vorkommenden Einheiten. */
function umrechnungsHinweis(konfig: VergleichKonfig, einheiten: readonly string[]): string {
  const ref = getUnit(konfig.ref);
  const zeilen: string[] = [];
  for (const symbol of [...new Set(einheiten)]) {
    if (symbol === ref.symbol) {
      continue;
    }
    const unit = getUnit(symbol);
    zeilen.push(
      unit.factor > ref.factor
        ? `1 ${symbol} = ${unit.factor / ref.factor} ${ref.symbol}`
        : `1 ${ref.symbol} = ${ref.factor / unit.factor} ${symbol}`,
    );
  }
  const zeitHinweis =
    konfig.ref === 's' ? ' Bei Zeitangaben gelten 1 min = 60 s, 1 h = 60 min und 1 d = 24 h, nicht die Zehnerfaktoren.' : '';
  const regel = ' In die kleinere Einheit rechnest du durch Multiplizieren um, in die größere durch Dividieren.';
  return zeilen.length === 0
    ? `Alle Angaben stehen bereits in derselben Einheit; vergleiche direkt die Maßzahlen.`
    : `Benötigte Umrechnungszahlen: ${zeilen.join('; ')}.${zeitHinweis}${regel}`;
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
  const refName = unitInText(konfig.ref);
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
      text: `Größenangaben mit verschiedenen Einheiten lassen sich nur vergleichen, wenn sie in derselben Einheit stehen. Rechne alle Angaben in eine gemeinsame Einheit um (hier: ${refName}) und vergleiche dann die Maßzahlen.`,
      formula: null,
    },
    hint2: {
      text: `${umrechnungsHinweis(konfig, einheiten)}`,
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
