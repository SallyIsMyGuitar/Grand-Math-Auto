// M05-GRO-01: Größenvorstellungen und Einheiten (Jahrgangsstufe 5).
// LehrplanPLUS Realschule 5, Lernbereich 4 (Größen): „unterscheiden bei Größen
// die Begriffe Maßzahl und Maßeinheit, verwenden je nach Alltagssituation
// passende Maßeinheiten und nutzen Größenvorstellungen zum Schätzen von Größen“.
//
// Stufe 1: passende Maßeinheit derselben Größenart wählen; Maßzahl und Maßeinheit
//          beim Einheitenwechsel (dieselbe Größe in anderer Einheit) erkennen.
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
  unitKatex,
  unitInText,
  unitIntoText,
  unitsOf,
} from '../units';
import { geldText } from './groHelpers';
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
    { text: 'Ein Paar Turnschuhe kostet etwa 70', einheit: '€' },
    { text: 'Eine Fotokopie kostet etwa 10', einheit: 'ct' },
  ],
  masse: [
    { text: 'Ein gepackter Schulrucksack wiegt etwa 6', einheit: 'kg' },
    { text: 'Ein Smartphone wiegt etwa 180', einheit: 'g' },
    { text: 'Ein ausgewachsener Elefant wiegt etwa 5', einheit: 't' },
    { text: 'Eine Büroklammer wiegt etwa 500', einheit: 'mg' },
  ],
  laenge: [
    { text: 'Ein Klassenzimmer ist etwa 8', einheit: 'm' },
    { text: 'Ein Bleistift ist etwa 18', einheit: 'cm' },
    { text: 'Eine 1-€-Münze hat eine Dicke von etwa 2', einheit: 'mm' },
    { text: 'Ein langes Schullineal ist etwa 3', einheit: 'dm' },
    { text: 'Eine Marathonstrecke ist etwa 42', einheit: 'km' },
  ],
  zeit: [
    { text: 'Eine Schulstunde dauert etwa 45', einheit: 'min' },
    { text: 'Eine Nacht im Dezember dauert etwa 16', einheit: 'h' },
    { text: 'Ein 100-m-Lauf dauert im Sportunterricht etwa 16', einheit: 's' },
    { text: 'Die Sommerferien in Bayern dauern etwa 43', einheit: 'd' },
  ],
  hohlmass: [
    { text: 'Eine Badewanne fasst etwa 150', einheit: 'ℓ' },
    { text: 'Ein Trinkglas fasst etwa 250', einheit: 'mℓ' },
    { text: 'Eine große Regentonne fasst etwa 3', einheit: 'hℓ' },
    { text: 'Ein Esslöffel fasst etwa 15', einheit: 'mℓ' },
  ],
};

/**
 * Passende Maßeinheit wählen. Ablenker sind zuerst die anderen Einheiten derselben Größenart (Größenvorstellung nötig);
 * nur wenn es davon zu wenige gibt (Geld, Hohlmaß), kommen Einheiten anderer Größenarten dazu (AN-E4).
 */
function einheitWaehlen(rand: ReturnType<typeof createRandom>): Gro1Draft {
  const kind = rand.pick(QUANTITY_KINDS);
  const situation = rand.pick(SITUATIONEN[kind]);
  const gleicheArt = unitsOf(kind)
    .map((u) => u.symbol)
    .filter((symbol) => symbol !== situation.einheit);
  const eigene = shuffle(gleicheArt, rand).slice(0, 3);
  const fremde = shuffle(QUANTITY_KINDS.filter((k) => k !== kind), rand)
    .slice(0, 3 - eigene.length)
    .map((k) => rand.pick(unitsOf(k)).symbol);
  const optionen = [situation.einheit, ...eigene, ...fremde];
  const fremdText =
    fremde.length === 0
      ? ''
      : ` Nicht zur Größenart ${QUANTITY_KIND_NAMES[kind]} ${fremde.length === 1 ? 'gehört' : 'gehören'}: ${fremde
          .map((symbol) => `${symbol} (${QUANTITY_KIND_NAMES[getUnit(symbol).kind]})`)
          .join(', ')}.`;
  return {
    variant: 'einheit-waehlen',
    params: { art: 'einheit-waehlen', groesse: kind, einheit: situation.einheit, optionen },
    prompt: `${situation.text} … Welche Maßeinheit passt?`,
    hint1: { text: ANKER[kind], formula: null },
    hint2: {
      text: `Es geht um die Größenart ${QUANTITY_KIND_NAMES[kind]}. Setze die passenden Maßeinheiten nacheinander ein und prüfe, welche Angabe realistisch ist.`,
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
        text: `Mit ${eigene.length > 1 ? `${eigene.slice(0, -1).join(', ')} oder ${eigene[eigene.length - 1]!}` : eigene.join('')} wäre die Angabe viel zu groß oder viel zu klein.${fremdText}`,
        formula: null,
      },
    ],
    expectedText: situation.einheit,
    drafts: optionen.map((text) => ({ text, correct: text === situation.einheit })),
  };
}

interface Angabe {
  /** Angabe im Aufgabentext, z. B. „3,50 €“. */
  readonly angabe: string;
  readonly wert: Rational;
  readonly einheit: string;
  readonly ziel: string;
  /** Falsche Maßzahlen in der Zieleinheit (falscher Umrechnungsfaktor, falsche Richtung, Zeit dezimal gerechnet). */
  readonly falsch: readonly Rational[];
}

const ANGABEN: readonly Angabe[] = [
  { angabe: '3,50 €', wert: makeRational(7, 2), einheit: '€', ziel: 'ct', falsch: [fromInteger(35), fromInteger(3500), makeRational(35, 1000)] },
  { angabe: '250 g', wert: fromInteger(250), einheit: 'g', ziel: 'kg', falsch: [makeRational(5, 2), fromInteger(25), makeRational(25, 1000)] },
  { angabe: '47,5 ℓ', wert: makeRational(95, 2), einheit: 'ℓ', ziel: 'hℓ', falsch: [makeRational(475, 100), fromInteger(4750), makeRational(475, 10000)] },
  { angabe: '12 km', wert: fromInteger(12), einheit: 'km', ziel: 'm', falsch: [fromInteger(120), fromInteger(1200), makeRational(12, 1000)] },
  { angabe: '0,75 kg', wert: makeRational(3, 4), einheit: 'kg', ziel: 'g', falsch: [makeRational(75, 10), fromInteger(75), fromInteger(7500)] },
  { angabe: '90 min', wert: fromInteger(90), einheit: 'min', ziel: 'h', falsch: [makeRational(9, 10), fromInteger(9), makeRational(13, 10)] },
  { angabe: '150 min', wert: fromInteger(150), einheit: 'min', ziel: 'h', falsch: [makeRational(3, 2), fromInteger(15), makeRational(23, 10)] },
  { angabe: '2,5 t', wert: makeRational(5, 2), einheit: 't', ziel: 'kg', falsch: [fromInteger(25), fromInteger(250), fromInteger(25000)] },
  { angabe: '35 mm', wert: fromInteger(35), einheit: 'mm', ziel: 'cm', falsch: [fromInteger(350), makeRational(35, 100), makeRational(35, 1000)] },
  { angabe: '1,2 m', wert: makeRational(6, 5), einheit: 'm', ziel: 'cm', falsch: [fromInteger(12), fromInteger(1200), makeRational(12, 1000)] },
  { angabe: '75 cm', wert: fromInteger(75), einheit: 'cm', ziel: 'm', falsch: [makeRational(75, 10), makeRational(75, 1000), fromInteger(7500)] },
  { angabe: '0,4 ℓ', wert: makeRational(2, 5), einheit: 'ℓ', ziel: 'mℓ', falsch: [fromInteger(4), fromInteger(40), fromInteger(4000)] },
];

/** Dieselbe Größe mit anderer Maßeinheit: Zusammenhang von Maßzahl und Maßeinheit (AN-E4). */
function masszahlEinheit(rand: ReturnType<typeof createRandom>): Gro1Draft {
  const { angabe, wert, einheit, ziel, falsch } = rand.pick(ANGABEN);
  const ergebnis = convertQuantity(wert, einheit, ziel);
  const richtig = `${maszzahlText(ergebnis)} ${ziel}`;
  const kleiner = getUnit(ziel).factor < getUnit(einheit).factor;
  const faktor = kleiner ? getUnit(einheit).factor / getUnit(ziel).factor : getUnit(ziel).factor / getUnit(einheit).factor;
  const drafts: ChoiceDraft[] = [
    { text: richtig, correct: true },
    ...falsch.map((f) => ({ text: `${maszzahlText(f)} ${ziel}`, correct: false })),
  ];
  return {
    variant: 'masszahl-einheit',
    params: { art: 'masszahl-einheit', angabe, wert, einheit, ziel, optionen: drafts.map((d) => d.text) },
    prompt: `Welche Angabe ist genauso groß wie ${angabe}?`,
    hint1: {
      text: `Eine Größe besteht aus Maßzahl und Maßeinheit. Bei einer kleineren Maßeinheit brauchst du eine größere Maßzahl, bei einer größeren Maßeinheit eine kleinere Maßzahl.`,
      formula: null,
    },
    hint2: {
      text: `Umrechnungszahl: ${kleiner ? `1 ${einheit} = ${faktor} ${ziel}` : `1 ${ziel} = ${faktor} ${einheit}`}.`,
      formula: null,
    },
    solution: [
      {
        text: kleiner
          ? `Die Maßeinheit ${ziel} ist kleiner als ${einheit}. Die Maßzahl wird deshalb mit ${faktor} multipliziert:`
          : `Die Maßeinheit ${ziel} ist größer als ${einheit}. Die Maßzahl wird deshalb durch ${faktor} dividiert:`,
        formula: `${einheit === '€' ? `${geldText(wert).replace(',', '{,}')}\\ ${unitKatex('€')}` : quantityKatex(wert, einheit)} = ${quantityKatex(ergebnis, ziel)}`,
      },
      { text: `Richtig ist also ${richtig}.`, formula: null },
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
  laenge: 'Vergleiche mit Längen, die du kennst: Ein Schritt ist etwa 60 cm lang, ein Siebtklässler etwa 1,60 m groß, ein Fußballfeld etwa 100 m lang.',
  zeit: 'Vergleiche mit Zeiten, die du kennst: Ein Lied dauert etwa 3 min, ein Kinofilm etwa 2 h, ein Tag hat 24 h.',
  hohlmass: 'Vergleiche mit Hohlmaßen, die du kennst: Ein Teelöffel fasst etwa 5 mℓ, eine Milchpackung enthält 1 ℓ, ein Putzeimer fasst etwa 10 ℓ.',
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
    {
      frage: 'Wie viel kostet eine Kugel Eis in der Eisdiele ungefähr?',
      einheit: '€',
      richtig: fromInteger(2),
      ablenker: [makeRational(2, 100), fromInteger(20), fromInteger(200)],
      erklaerung: 'Eine Kugel Eis kostet etwa 2 €. Für 0,02 € (2 ct) bekommt man nichts, für 20 € etwa zwei große Pizzen und für 200 € ein Fahrrad.',
      hinweis: 'Ein Eis kannst du dir vom Taschengeld kaufen. Es ist viel billiger als ein Kinobesuch.',
    },
    {
      frage: 'Wie viel kostet eine Pizza in einem Restaurant ungefähr?',
      einheit: '€',
      richtig: fromInteger(12),
      ablenker: [makeRational(12, 10), fromInteger(120), fromInteger(1200)],
      erklaerung: 'Eine Pizza im Restaurant kostet etwa 12 €. Für 1,20 € bekommt man etwa zwei Brötchen, 120 € kosten gute Sportschuhe und 1200 € ein neuer Computer.',
      hinweis: 'Eine Pizza im Restaurant kostet ähnlich viel wie ein Kinobesuch.',
    },
    {
      frage: 'Wie viel kostet ein gebundenes Jugendbuch ungefähr?',
      einheit: '€',
      richtig: fromInteger(15),
      ablenker: [makeRational(15, 100), fromInteger(150), fromInteger(1500)],
      erklaerung: 'Ein gebundenes Jugendbuch kostet etwa 15 €. Für 0,15 € bekommt man nicht einmal ein Brötchen, 150 € kostet eher ein einfaches Kinderfahrrad und 1500 € eine große Urlaubsreise.',
      hinweis: 'Ein Buch kostet etwas mehr als ein Kinobesuch, aber viel weniger als ein Smartphone.',
    },
    {
      frage: 'Wie viel kostet ein neuer Kleinwagen ungefähr?',
      einheit: '€',
      richtig: fromInteger(20000),
      ablenker: [fromInteger(20), fromInteger(200), fromInteger(2000)],
      erklaerung: 'Ein neuer Kleinwagen kostet etwa 20 000 €. 20 € kostet ein Brettspiel, 200 € ein einfaches Kinderfahrrad und 2000 € ein gutes E-Bike.',
      hinweis: 'Ein neues Auto kostet viel mehr als ein Smartphone oder ein Fahrrad.',
    },
    {
      frage: 'Wie viel kostet ein Liter Milch im Supermarkt ungefähr?',
      einheit: '€',
      richtig: fromInteger(1),
      ablenker: [fromInteger(10), fromInteger(100), makeRational(1, 100)],
      erklaerung: 'Ein Liter Milch kostet etwa 1 €. 10 € kostet ein Kinobesuch, 100 € kosten gute Sportschuhe und für 0,01 € (1 ct) bekommt man nichts.',
      hinweis: 'Milch kostet etwas mehr als ein Brötchen, aber viel weniger als ein Kinobesuch.',
    },
    {
      frage: 'Wie viel kostet ein einfacher Schulrucksack ungefähr?',
      einheit: '€',
      richtig: fromInteger(50),
      ablenker: [makeRational(5, 10), fromInteger(5), fromInteger(5000)],
      erklaerung: 'Ein einfacher Schulrucksack kostet etwa 50 €. 0,50 € kostet ein Brötchen, 5 € kostet ein Etui oder ein Taschenbuch und 5000 € ein Gebrauchtwagen.',
      hinweis: 'Ein Rucksack kostet mehr als ein Kinobesuch, aber viel weniger als ein Auto.',
    },
    {
      frage: 'Wie viel kostet ein neuer Bleistift ungefähr?',
      einheit: '€',
      richtig: fromInteger(1),
      ablenker: [makeRational(1, 100), fromInteger(10), fromInteger(100)],
      erklaerung: 'Ein neuer Bleistift kostet etwa 1 €. 0,01 € (1 ct) ist viel zu wenig, 10 € kostet eher ein Kinobesuch und 100 € kosten gute Sportschuhe.',
      hinweis: 'Ein Bleistift kostet etwas mehr als ein Brötchen, aber viel weniger als ein Kinobesuch.',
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
    {
      frage: 'Wie schwer ist eine Katze ungefähr?',
      einheit: 'kg',
      richtig: fromInteger(4),
      ablenker: [makeRational(4, 10), fromInteger(40), fromInteger(400)],
      erklaerung: 'Eine Katze wiegt etwa 4 kg. 0,4 kg wiegen vier Tafeln Schokolade, 40 kg ein Schulkind und 400 kg ein Pferd.',
      hinweis: 'Eine Katze kannst du leicht hochheben. Sie ist aber schwerer als eine Packung Zucker.',
    },
    {
      frage: 'Wie schwer ist ein Auto ungefähr?',
      einheit: 'kg',
      richtig: fromInteger(1500),
      ablenker: [fromInteger(15), fromInteger(150), fromInteger(15000)],
      erklaerung: 'Ein Auto wiegt etwa 1500 kg. 15 kg wiegt ein Fahrrad, 150 kg wiegen zwei Erwachsene und 15 000 kg ein Reisebus.',
      hinweis: 'Ein Auto ist viel schwerer als mehrere Erwachsene zusammen, aber leichter als ein Reisebus.',
    },
    {
      frage: 'Wie schwer ist ein Apfel ungefähr?',
      einheit: 'g',
      richtig: fromInteger(150),
      ablenker: [makeRational(15, 10), fromInteger(15), fromInteger(1500)],
      erklaerung: 'Ein Apfel wiegt etwa 150 g. 1,5 g wiegt etwa eine Büroklammer, 15 g wiegen drei Blatt Papier und 1500 g (= 1,5 kg) eine große Flasche Wasser.',
      hinweis: 'Ein Apfel ist etwas schwerer als eine Tafel Schokolade.',
    },
    {
      frage: 'Wie schwer ist ein gepackter Schulrucksack ungefähr?',
      einheit: 'kg',
      richtig: fromInteger(5),
      ablenker: [makeRational(5, 100), fromInteger(50), fromInteger(500)],
      erklaerung: 'Ein gepackter Schulrucksack wiegt etwa 5 kg. 0,05 kg (= 50 g) wiegt ein Schulheft, 50 kg wiegt ein Schulkind und 500 kg ein Pferd.',
      hinweis: 'Du kannst den Rucksack gut tragen. Er ist aber deutlich schwerer als eine Packung Zucker.',
    },
    {
      frage: 'Wie schwer ist ein ausgewachsener Elefant ungefähr?',
      einheit: 't',
      richtig: fromInteger(5),
      ablenker: [makeRational(5, 100), makeRational(5, 10), fromInteger(500)],
      erklaerung: 'Ein ausgewachsener Elefant wiegt etwa 5 t. 0,05 t (= 50 kg) wiegt ein Schulkind, 0,5 t (= 500 kg) ein Pferd und 500 t wiegt ein voll beladenes sehr großes Flugzeug.',
      hinweis: 'Ein Elefant ist schwerer als ein Auto (etwa 1,5 t), aber viel leichter als ein großes Flugzeug.',
    },
    {
      frage: 'Wie schwer ist ein Fußball ungefähr?',
      einheit: 'g',
      richtig: fromInteger(430),
      ablenker: [makeRational(43, 10), fromInteger(43), fromInteger(4300)],
      erklaerung: 'Ein Fußball wiegt etwa 430 g. 4,3 g wiegt etwa ein Blatt Papier, 43 g ein Schokoriegel und 4300 g (= 4,3 kg) eine Katze.',
      hinweis: 'Ein Fußball ist schwerer als eine Tafel Schokolade, aber leichter als eine Packung Zucker.',
    },
    {
      frage: 'Wie schwer ist ein Brief mit zwei Blättern Papier ungefähr?',
      einheit: 'g',
      richtig: fromInteger(15),
      ablenker: [makeRational(15, 100), fromInteger(1500), fromInteger(15000)],
      erklaerung: 'Ein Brief mit zwei Blättern wiegt etwa 15 g. 0,15 g wiegt etwa ein kleiner Papierschnipsel, 1500 g (= 1,5 kg) eine große Flasche Wasser und 15 000 g (= 15 kg) ein Fahrrad.',
      hinweis: 'Ein Brief ist viel leichter als eine Tafel Schokolade, aber ein Blatt Papier wiegt schon etwa 5 g.',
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
    {
      frage: 'Wie hoch ist eine Zimmertür ungefähr?',
      einheit: 'm',
      richtig: fromInteger(2),
      ablenker: [makeRational(2, 10), fromInteger(20), fromInteger(200)],
      erklaerung: 'Eine Zimmertür ist etwa 2 m hoch. 0,2 m (= 20 cm) ist etwa so lang wie ein Bleistift, 20 m ist ein Haus mit sechs Stockwerken hoch und 200 m ein sehr hoher Turm.',
      hinweis: 'Ein Erwachsener passt gerade gut durch die Tür.',
    },
    {
      frage: 'Wie lang ist ein Auto ungefähr?',
      einheit: 'm',
      richtig: fromInteger(4),
      ablenker: [makeRational(4, 10), fromInteger(40), fromInteger(400)],
      erklaerung: 'Ein Auto ist etwa 4 m lang. 0,4 m (= 40 cm) ist kürzer als ein Schritt, 40 m sind länger als drei Busse und 400 m ist eine Runde auf der Laufbahn lang.',
      hinweis: 'Ein Auto ist länger als ein Bett, aber kürzer als ein Bus.',
    },
    {
      frage: 'Wie dick ist eine 2-Euro-Münze ungefähr?',
      einheit: 'mm',
      richtig: fromInteger(2),
      ablenker: [makeRational(2, 100), fromInteger(20), fromInteger(200)],
      erklaerung: 'Eine 2-Euro-Münze ist etwa 2 mm dick. 0,02 mm ist dünner als ein Blatt Papier, 20 mm (= 2 cm) ist etwa ein dickes Buch dick und 200 mm sind 20 cm.',
      hinweis: 'Fünf solche Münzen übereinander sind etwa so hoch wie dein Finger breit ist.',
    },
    {
      frage: 'Wie weit ist es mit dem Auto von München nach Nürnberg ungefähr?',
      einheit: 'km',
      richtig: fromInteger(170),
      ablenker: [makeRational(17, 10), fromInteger(17), fromInteger(1700)],
      erklaerung: 'Von München nach Nürnberg sind es etwa 170 km. 1,7 km gehst du in etwa 25 Minuten zu Fuß, 17 km fährst du in etwa einer Stunde mit dem Rad und 1700 km sind es bis nach Süditalien.',
      hinweis: 'Mit dem Auto fährt man auf dieser Strecke etwa zwei Stunden. Auf der Autobahn schafft man in einer Stunde etwa 100 km.',
    },
    {
      frage: 'Wie hoch ist ein Schultisch ungefähr?',
      einheit: 'cm',
      richtig: fromInteger(75),
      ablenker: [makeRational(75, 10), fromInteger(750), fromInteger(7500)],
      erklaerung: 'Ein Schultisch ist etwa 75 cm hoch. 7,5 cm ist etwa so breit wie deine Hand, 750 cm (= 7,50 m) ist ein Einfamilienhaus hoch und 7500 cm (= 75 m) ein hoher Kirchturm.',
      hinweis: 'Ein Tisch reicht einem stehenden Kind etwa bis zur Hüfte.',
    },
    {
      frage: 'Wie lang ist eine Ameise ungefähr?',
      einheit: 'mm',
      richtig: fromInteger(6),
      ablenker: [fromInteger(60), fromInteger(600), fromInteger(6000)],
      erklaerung: 'Eine Ameise ist etwa 6 mm lang. 60 mm (= 6 cm) ist ein Finger lang, 600 mm (= 60 cm) ein Schritt und 6000 mm (= 6 m) ein Lieferwagen.',
      hinweis: 'Eine Ameise ist kürzer als ein Fingernagel breit ist.',
    },
    {
      frage: 'Wie lang ist ein Klassenzimmer ungefähr?',
      einheit: 'm',
      richtig: fromInteger(9),
      ablenker: [makeRational(9, 10), fromInteger(90), fromInteger(900)],
      erklaerung: 'Ein Klassenzimmer ist etwa 9 m lang. 0,9 m (= 90 cm) ist eine Tür breit, 90 m ist ein Fußballfeld lang und 900 m läuft man in etwa einer Viertelstunde.',
      hinweis: 'Ein Klassenzimmer ist länger als ein Auto, aber viel kürzer als ein Fußballfeld.',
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
    {
      frage: 'Wie lange dauert das Zähneputzen ungefähr?',
      einheit: 'min',
      richtig: fromInteger(3),
      ablenker: [makeRational(3, 100), fromInteger(30), fromInteger(300)],
      erklaerung: 'Zähneputzen dauert etwa 3 min. 0,03 min sind nicht einmal 2 Sekunden, 30 min dauert ein Mittagessen und 300 min sind 5 Stunden.',
      hinweis: 'Beim Zähneputzen kannst du ein kurzes Lied hören, aber keine ganze Schulstunde füllen.',
    },
    {
      frage: 'Wie lange schläft ein Kind in deinem Alter in einer Nacht ungefähr?',
      einheit: 'h',
      richtig: fromInteger(9),
      ablenker: [makeRational(9, 10), fromInteger(90), fromInteger(900)],
      erklaerung: 'Ein Kind schläft in der Nacht etwa 9 h. 0,9 h ist weniger als eine Stunde, 90 h sind mehr als drei Tage und 900 h mehr als fünf Wochen.',
      hinweis: 'Ein Tag hat 24 h. Wie viele Stunden liegen zwischen Einschlafen und Aufwachen?',
    },
    {
      frage: 'Wie lange brauchst du ungefähr für einen Fußweg von 1 km?',
      einheit: 'min',
      richtig: fromInteger(15),
      ablenker: [makeRational(15, 10), fromInteger(150), fromInteger(1500)],
      erklaerung: 'Für 1 km braucht man zu Fuß etwa 15 min. In 1,5 min schafft man etwa 100 m, 150 min sind zweieinhalb Stunden und 1500 min sind mehr als ein Tag.',
      hinweis: 'Du gehst länger als ein Lied dauert, aber kürzer als eine Schulstunde.',
    },
    {
      frage: 'Wie lange braucht ein hart gekochtes Ei in kochendem Wasser ungefähr?',
      einheit: 'min',
      richtig: fromInteger(10),
      ablenker: [makeRational(1, 10), fromInteger(100), fromInteger(1000)],
      erklaerung: 'Ein hart gekochtes Ei braucht etwa 10 min. 0,1 min sind nur 6 Sekunden, 100 min dauert etwa ein Kinofilm und 1000 min sind mehr als 16 Stunden.',
      hinweis: 'Das Ei kocht länger als ein Lied dauert, ist aber lange vor dem Ende einer Schulstunde fertig.',
    },
    {
      frage: 'Wie lange brauchen schnelle Schülerinnen und Schüler für einen 50-m-Lauf ungefähr?',
      einheit: 's',
      richtig: fromInteger(8),
      ablenker: [makeRational(8, 10), fromInteger(80), fromInteger(800)],
      erklaerung: 'Ein schneller 50-m-Lauf dauert etwa 8 s. In 0,8 s schafft niemand 50 m, in 80 s geht man die Strecke gemütlich und 800 s sind mehr als 13 Minuten.',
      hinweis: 'Beim Sprint schafft man in jeder Sekunde mehrere Meter. Zähle in Gedanken die Sekunden mit.',
    },
    {
      frage: 'Wie lange dauern die Sommerferien in Bayern ungefähr?',
      einheit: 'd',
      richtig: fromInteger(44),
      ablenker: [fromInteger(4), fromInteger(440), fromInteger(4400)],
      erklaerung: 'Die Sommerferien dauern etwa sechs Wochen, das sind ungefähr 44 Tage. 4 Tage hat ein langes Wochenende, 440 Tage sind mehr als ein Jahr und 4400 Tage etwa zwölf Jahre.',
      hinweis: 'Die Sommerferien dauern länger als ein Monat, aber viel kürzer als ein Jahr.',
    },
    {
      frage: 'Wie lange dauert ein Flug von München nach Berlin ungefähr?',
      einheit: 'min',
      richtig: fromInteger(65),
      ablenker: [makeRational(65, 10), fromInteger(650), fromInteger(6500)],
      erklaerung: 'Ein Flug von München nach Berlin dauert etwa 65 min. 6,5 min reichen nicht einmal für Start und Landung, 650 min sind fast 11 Stunden und 6500 min mehr als vier Tage.',
      hinweis: 'Mit dem Auto braucht man etwa sechs Stunden. Das Flugzeug ist viel schneller, aber länger als eine Schulstunde ist es unterwegs.',
    },
  ],
  hohlmass: [
    {
      frage: 'Wie viel fasst eine Badewanne ungefähr?',
      einheit: 'ℓ',
      richtig: fromInteger(150),
      ablenker: [makeRational(15, 10), fromInteger(15), fromInteger(1500)],
      erklaerung: 'Eine Badewanne fasst etwa 150 ℓ. 1,5 ℓ ist eine große Flasche, 15 ℓ ein Putzeimer und 1500 ℓ ein größeres Planschbecken im Garten.',
      hinweis: 'In eine Badewanne passen viele Eimer Wasser (ein Putzeimer fasst etwa 10 ℓ), aber nicht ein ganzes Planschbecken.',
    },
    {
      frage: 'Wie viel fasst ein gewöhnliches Trinkglas ungefähr?',
      einheit: 'mℓ',
      richtig: fromInteger(250),
      ablenker: [makeRational(25, 10), fromInteger(25), fromInteger(2500)],
      erklaerung: 'Ein gewöhnliches Trinkglas fasst etwa 250 mℓ (ein Viertel einer Milchpackung mit 1 ℓ). Ein Teelöffel fasst nur etwa 5 mℓ, 25 mℓ sind gerade einmal fünf Teelöffel voll und 2500 mℓ (= 2,5 ℓ) wären zweieinhalb Milchpackungen.',
      hinweis: 'Ein Glas fasst viel mehr als ein Teelöffel (etwa 5 mℓ), aber deutlich weniger als eine Milchpackung (1 ℓ).',
    },
    {
      frage: 'Wie viel fasst ein großer Kochtopf für Nudeln ungefähr?',
      einheit: 'ℓ',
      richtig: fromInteger(5),
      ablenker: [makeRational(5, 100), fromInteger(50), fromInteger(500)],
      erklaerung: 'Ein großer Kochtopf fasst etwa 5 ℓ. 0,05 ℓ (= 50 mℓ) sind etwa drei Esslöffel, 50 ℓ fasst der Tank eines Autos und 500 ℓ fassen etwa drei Badewannen.',
      hinweis: 'In einen Kochtopf passen mehrere Milchpackungen, aber weniger als in einen Putzeimer.',
    },
    {
      frage: 'Wie viel fasst eine Kaffeetasse ungefähr?',
      einheit: 'mℓ',
      richtig: fromInteger(150),
      ablenker: [makeRational(15, 10), fromInteger(15), fromInteger(1500)],
      erklaerung: 'Eine Kaffeetasse fasst etwa 150 mℓ. 1,5 mℓ sind einige Tropfen, 15 mℓ fasst ein Esslöffel und 1500 mℓ (= 1,5 ℓ) eine große Flasche.',
      hinweis: 'Eine Tasse fasst viel mehr als ein Löffel, aber deutlich weniger als eine Milchpackung.',
    },
    {
      frage: 'Wie viel fasst der Tank eines Autos mit Benzinmotor ungefähr?',
      einheit: 'ℓ',
      richtig: fromInteger(50),
      ablenker: [makeRational(5, 10), fromInteger(5), fromInteger(5000)],
      erklaerung: 'Der Tank eines Autos fasst etwa 50 ℓ. 0,5 ℓ fasst eine kleine Trinkflasche, 5 ℓ ein kleiner Kanister und 5000 ℓ ein großer Öltank im Keller.',
      hinweis: 'In den Tank passen mehrere Putzeimer Benzin, aber weniger als in eine Badewanne.',
    },
    {
      frage: 'Wie viel fasst eine Regentonne im Garten ungefähr?',
      einheit: 'ℓ',
      richtig: fromInteger(200),
      ablenker: [fromInteger(2), fromInteger(20), fromInteger(20000)],
      erklaerung: 'Eine Regentonne fasst etwa 200 ℓ. 2 ℓ fasst eine große Flasche, 20 ℓ fassen zwei Putzeimer und 20 000 ℓ ein Gartenschwimmbecken.',
      hinweis: 'In eine Regentonne passen viele Putzeimer Wasser, aber viel weniger als in ein Schwimmbecken.',
    },
    {
      frage: 'Wie viel fasst ein Esslöffel ungefähr?',
      einheit: 'mℓ',
      richtig: fromInteger(15),
      ablenker: [makeRational(15, 100), fromInteger(150), fromInteger(1500)],
      erklaerung: 'Ein Esslöffel fasst etwa 15 mℓ. 0,15 mℓ sind nur wenige Tropfen, 150 mℓ fasst eine Kaffeetasse und 1500 mℓ (= 1,5 ℓ) eine große Flasche.',
      hinweis: 'Ein Esslöffel ist größer als ein Teelöffel, aber viel kleiner als eine Tasse.',
    },
    {
      frage: 'Wie viel fasst eine Gießkanne für den Garten ungefähr?',
      einheit: 'ℓ',
      richtig: fromInteger(10),
      ablenker: [makeRational(1, 100), fromInteger(100), fromInteger(1000)],
      erklaerung: 'Eine Gießkanne fasst etwa 10 ℓ. 0,01 ℓ (= 10 mℓ) sind zwei Teelöffel, 100 ℓ füllen eine Badewanne mehr als zur Hälfte und 1000 ℓ ein großer Wassertank.',
      hinweis: 'In eine Gießkanne passen mehrere Milchpackungen Wasser. Eine volle Gießkanne kannst du noch tragen.',
    },
    {
      frage: 'Wie viel fasst eine Trinkflasche für die Schule ungefähr?',
      einheit: 'mℓ',
      richtig: fromInteger(500),
      ablenker: [fromInteger(5), fromInteger(50), fromInteger(50000)],
      erklaerung: 'Eine Trinkflasche für die Schule fasst etwa 500 mℓ. 5 mℓ fasst ein Teelöffel, 50 mℓ sind nur etwa drei Esslöffel und 50 000 mℓ (= 50 ℓ) der Tank eines Autos.',
      hinweis: 'Eine Trinkflasche fasst mehr als ein Trinkglas, aber weniger als eine Milchpackung.',
    },
  ],
};

function plausibelDraft(kind: QuantityKind, rand: ReturnType<typeof createRandom>): Gro1Draft {
  const fall = rand.int(0, PLAUSIBEL[kind].length - 1);
  const szenario = PLAUSIBEL[kind][fall]!;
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
      fall,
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
      text: `${szenario.hinweis}`,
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
    ref: 'mℓ',
    einheiten: ['mℓ', 'ℓ', 'hℓ'],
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
  const refZiel = unitIntoText(konfig.ref);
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
        text: `Die Angabe ${text} in ${refZiel} umrechnen:`,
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
      text: `Größenangaben mit verschiedenen Einheiten lassen sich nur vergleichen, wenn sie in derselben Einheit stehen. Rechne alle Angaben in eine gemeinsame Einheit um (hier: ${refZiel}) und vergleiche dann die Maßzahlen.`,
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
