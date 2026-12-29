// M06-PROP-01: Direkte Proportionalität erkennen und darstellen
// (Jahrgangsstufe 6, P2.2.5 Teil A).
//
// LehrplanPLUS Realschule 6, Lernbereich 6 „Direkte Proportionalität“:
// „erkennen direkt proportionale Zuordnungen aus grafischen und tabellarischen
// Darstellungen sowie in mathematischen Aussagen und Sachsituationen, begründen
// die direkte Proportionalität und verwenden dabei die Begriffe verhältnis- bzw.
// quotientengleich, direkt proportional, Proportionalitätsfaktor und
// Ursprungshalbgerade“; „stellen die direkte Proportionalität grafisch,
// tabellarisch und sprachlich dar“. Belegt an Grundlegende Inhalte Mathematik 6
// (Stand 19.04.2024), S. 21–22 (Quotientengleichheit, k = P : W,
// Ursprungshalbgerade).
//
// Stufe 1: Zuordnungen anhand einer Zuordnungsvorschrift erkennen, eine
//          Zuordnungstabelle beurteilen, typische Gegenbeispiele unterscheiden.
// Stufe 2: Quotientengleichheit prüfen, Proportionalitätsfaktor k bestimmen,
//          fehlende Tabellenwerte ergänzen, Werte an einem Graphen ablesen.
// Stufe 3: zwischen Sachtext, Tabelle und Graph wechseln, Ursprungshalbgeraden
//          erkennen, fehlerhafte Zuordnungen und Aussagen beurteilen.
//
// Bei x = 0 wird nie ein Quotient gebildet; der Ursprung wird getrennt
// betrachtet. Zuordnungsgraphen kommen als deklarative Abbildung
// (ZuordnungsgraphFigure) und sind im SVG-Renderer gezeichnet.

import type {
  GeneratorDefinition,
  GeneratorRequest,
  Hint,
  MathTask,
  Rational,
  SolutionStep,
  TabelleFigure,
  TaskFigure,
  TaskParamValue,
  ZuordnungsGraph,
  ZuordnungsgraphFigure,
} from '../types';
import { add, fromInteger, isInteger, makeRational, mul, sub } from '../rational';
import { createRandom, type RandomSource } from '../random';
import {
  PROP_TOPIC_ID,
  angabeText,
  quotient,
  zahlKatex,
  zahlText,
} from './propHelpers';
import { buildTask, choiceSet, levelOrThrow, shuffle, type ChoiceDraft } from './helpers';

const GENERATOR_ID = 'M06-PROP-01';

interface Prop1Draft {
  readonly variant: string;
  readonly params: Record<string, TaskParamValue | readonly TaskParamValue[]>;
  readonly prompt: string;
  readonly promptFormula: string | null;
  readonly figure: TaskFigure | null;
  readonly answerType: 'number' | 'single_choice';
  readonly expected: Rational;
  /** Geforderte Antwortform; Geldbeträge ohne Formzwang (12 und 12,00 sind gleichwertig). */
  readonly requiredForm: 'integer' | 'any';
  readonly drafts: readonly ChoiceDraft[] | null;
  readonly hint1: Hint;
  readonly hint2: Hint;
  readonly solution: readonly SolutionStep[];
}

/** Formregel: Geldbeträge ohne Formzwang, sonst ganze Zahl bei ganzzahligen Ergebnissen. */
function formFuer(wert: Rational, einheit: string | null): 'integer' | 'any' {
  if (einheit === '€') {
    return 'any';
  }
  return isInteger(wert) ? 'integer' : 'any';
}

function tabelle(spalten: readonly string[], zeilen: readonly (readonly string[])[]): TabelleFigure {
  return { kind: 'tabelle', spalten, zeilen };
}

interface Ware {
  /** Spaltenkopf der x-Werte, z. B. „Anzahl Hefte“. */
  readonly xKopf: string;
  /** Spaltenkopf der y-Werte, z. B. „Preis in €“. */
  readonly yKopf: string;
  /** Einheit der y-Werte (Einheitenzeichen aus der Einheitentabelle). */
  readonly yEinheit: string;
  readonly singular: string;
  readonly plural: string;
  /** Dativ Plural hinter „zu 8 …“. */
  readonly xEinheitDativ: string;
  /** Faktorwerte (y je x), die centgenaue bzw. endliche Dezimalwerte liefern. */
  readonly faktoren: readonly Rational[];
  /** Aussage über eine gegebene Anzahl, z. B. „3 Hefte kosten 4,50 €.“ */
  readonly satz: (anzahl: number, angabe: string) => string;
  /** Frage nach der gesuchten Anzahl. */
  readonly frage: (anzahl: number) => string;
}

const WAREN: readonly Ware[] = [
  {
    xKopf: 'Anzahl Hefte',
    yKopf: 'Preis in €',
    yEinheit: '€',
    singular: 'Heft',
    plural: 'Hefte',
    xEinheitDativ: 'Heften',
    faktoren: [makeRational(1, 2), makeRational(3, 4), fromInteger(1), makeRational(3, 2), fromInteger(2), makeRational(5, 2)],
    satz: (anzahl, angabe) => `${anzahl} Hefte kosten ${angabe}.`,
    frage: (anzahl) => `Wie viel kosten ${anzahl} Hefte?`,
  },
  {
    xKopf: 'Masse in kg',
    yKopf: 'Preis in €',
    yEinheit: '€',
    singular: 'Kilogramm',
    plural: 'Kilogramm',
    xEinheitDativ: 'Kilogramm',
    faktoren: [makeRational(1, 2), makeRational(3, 4), fromInteger(1), makeRational(3, 2), fromInteger(2), makeRational(5, 2), fromInteger(3)],
    satz: (anzahl, angabe) => `${anzahl} kg kosten ${angabe}.`,
    frage: (anzahl) => `Wie viel kosten ${anzahl} kg?`,
  },
  {
    xKopf: 'Anzahl Runden',
    yKopf: 'Zeit in min',
    yEinheit: 'min',
    singular: 'Runde',
    plural: 'Runden',
    xEinheitDativ: 'Runden',
    faktoren: [makeRational(1, 2), makeRational(3, 4), fromInteger(1), makeRational(3, 2), fromInteger(2), makeRational(5, 2)],
    satz: (anzahl, angabe) => `${anzahl} Runden dauern ${angabe}.`,
    frage: (anzahl) => `Wie lange dauern ${anzahl} Runden?`,
  },
  {
    xKopf: 'Anzahl Flaschen',
    yKopf: 'Inhalt in ℓ',
    yEinheit: 'ℓ',
    singular: 'Flasche',
    plural: 'Flaschen',
    xEinheitDativ: 'Flaschen',
    faktoren: [makeRational(1, 4), makeRational(1, 2), makeRational(3, 4), fromInteger(1), makeRational(3, 2), fromInteger(2)],
    satz: (anzahl, angabe) => `${anzahl} Flaschen fassen ${angabe}.`,
    frage: (anzahl) => `Wie viel fassen ${anzahl} Flaschen?`,
  },
];

function wareText(ware: Ware, wert: Rational): string {
  return angabeText(wert, ware.yEinheit);
}

// ---------------------------------------------------------------------------
// Stufe 1: Zuordnungsvorschrift beurteilen
// ---------------------------------------------------------------------------

interface Regel {
  readonly art: 'proportional' | 'nicht-proportional';
  readonly katex: string;
  readonly kontext: string;
  readonly begruendung: string;
}

/** Dezimalzahl mit Komma für KaTeX aus Zehnteln („2{,}5“, „3“). */
const zehntelTex = (z: number): string => (z % 10 === 0 ? String(z / 10) : `${Math.floor(z / 10)}{,}${z % 10}`);

function regelKilopreis(rand: RandomSource): Regel {
  const z = rand.pick([15, 25, 35, 45, 55, 65]);
  const preis = `${Math.floor(z / 10)},${z % 10}`;
  return {
    art: 'proportional',
    katex: `${zehntelTex(z)} \\cdot x`,
    kontext: `Menge x in kg und Preis y in € bei gleichbleibendem Preis von ${preis}0 € je Kilogramm`,
    begruendung: `Hier ist y stets das ${preis}-Fache von x; der Quotient y : x ist konstant.`,
  };
}

function regelHeftpreis(rand: RandomSource): Regel {
  const [ding, k] = rand.pick([['Hefte', 'Heft'], ['Stifte', 'Stift'], ['Karten', 'Karte']] as const);
  const preis = rand.int(2, 6);
  return {
    art: 'proportional',
    katex: `${preis} \\cdot x`,
    kontext: `Anzahl x gleicher ${ding} und Gesamtpreis y in € bei gleichbleibendem Preis von ${preis} € je ${k}`,
    begruendung: `Hier ist y stets das ${preis}-Fache von x; der Quotient y : x ist konstant.`,
  };
}

function regelGrundgebuehr(rand: RandomSource): Regel {
  const [k, g] = [rand.int(2, 3), rand.int(4, 9)];
  return {
    art: 'nicht-proportional',
    katex: `${k} \\cdot x + ${g}`,
    kontext: `Anzahl x gefahrener Kilometer und Fahrpreis y in € bei ${g} € Grundgebühr und ${k} € je Kilometer`,
    begruendung: `Für x = 0 ergibt sich y = ${g}; die Gerade geht nicht durch den Ursprung.`,
  };
}

function regelPumpen(rand: RandomSource): Regel {
  const t = rand.pick([24, 30, 36, 40, 60]);
  return {
    art: 'nicht-proportional',
    katex: `${t} : x`,
    kontext: `Anzahl x gleich starker Pumpen und benötigte Zeit y in min, wenn eine einzige Pumpe ${t} min bräuchte`,
    begruendung: 'Verdoppelt man x, halbiert sich y; der Quotient y : x ist nicht konstant.',
  };
}

function regelBehaelter(rand: RandomSource): Regel {
  const [voll, je] = rand.pick([[120, 4], [100, 5], [80, 4], [150, 10], [90, 6], [200, 8]] as const);
  return {
    art: 'nicht-proportional',
    katex: `${voll} - ${je} \\cdot x`,
    kontext: `Anzahl x entnommener Eimer und Restmenge y in ℓ in einem vollen ${voll}-ℓ-Behälter bei ${je} ℓ je Eimer`,
    begruendung: `Für x = 0 ergibt sich y = ${voll}, und bei wachsendem x nimmt y ab.`,
  };
}

function regelZuordnen(rand: RandomSource): Prop1Draft {
  const richtig = rand.pick([regelKilopreis, regelHeftpreis])(rand);
  const andere = [regelGrundgebuehr(rand), regelPumpen(rand), regelBehaelter(rand)];
  const gewaehlt = shuffle([richtig, ...andere], rand);
  const drafts: ChoiceDraft[] = gewaehlt.map((regel) => ({
    text: regel.kontext,
    formula: `y = ${regel.katex}`,
    correct: regel === richtig,
  }));
  const falsche = andere;
  return {
    variant: 'regel-zuordnen',
    params: {
      art: 'regel-zuordnen',
      richtige_regel: richtig.katex,
      angebotene_regeln: gewaehlt.map((regel) => regel.katex),
    },
    prompt:
      'Vier Zuordnungen werden beschrieben; y ist jeweils die zweite Größe. Genau eine davon ist direkt proportional. Welche?',
    promptFormula: null,
    figure: null,
    answerType: 'single_choice',
    expected: fromInteger(0),
    requiredForm: 'any',
    drafts,
    hint1: {
      text: 'Direkt proportional heißt: Der Quotient y : x ist für alle Paare gleich, und der Graph ist eine Ursprungshalbgerade durch den Ursprung O.',
      formula: null,
    },
    hint2: {
      text: 'Setze in jede Vorschrift x = 1 und x = 2 ein. Nur bei der direkten Proportionalität ist der zweite Wert von y doppelt so groß wie der erste.',
      formula: null,
    },
    solution: [
      {
        text: 'Direkt proportional ist eine Zuordnung genau dann, wenn alle Paare quotientengleich sind, also y : x immer denselben Wert k ergibt.',
        formula: null,
      },
      { text: 'Richtig ist die Zuordnung mit der Vorschrift:', formula: `y = ${richtig.katex}` },
      { text: richtig.begruendung, formula: null },
      ...falsche.flatMap((regel) => [
        { text: 'Nicht direkt proportional ist die Zuordnung mit der Vorschrift:', formula: `y = ${regel.katex}` },
        { text: regel.begruendung, formula: null },
      ]),
      { text: 'Die richtige Antwort ist die Zuordnung mit dem konstanten Quotienten y : x.', formula: null },
    ],
  };
}

function tabellePruefen(rand: RandomSource): Prop1Draft {
  const ware = rand.pick(WAREN);
  const k = rand.pick(ware.faktoren.filter((faktor) => !isInteger(faktor) || faktor.n >= 1));
  const proportional = rand.bool();
  const xs = [2, 4, 6];
  const ys = xs.map((x) => mul(k, fromInteger(x)));
  if (!proportional) {
    ys[2] = add(ys[2] as Rational, fromInteger(rand.int(1, 3)));
  }
  const kFalsch = mul(k, fromInteger(2));
  const kHalb = mul(k, makeRational(1, 2));
  const zeilen = xs.map((x, index) => [String(x), wareText(ware, ys[index] as Rational)]);
  return {
    variant: 'tabelle-pruefen',
    params: {
      art: proportional ? 'proportional' : 'nicht-proportional',
      x: xs,
      y: ys,
      k,
    },
    prompt: `Die Tabelle zeigt eine Zuordnung zwischen x und y (x: ${ware.xKopf}, y: ${ware.yKopf}). Prüfe, ob die Zuordnung direkt proportional ist.`,
    promptFormula: null,
    figure: tabelle([ware.xKopf, ware.yKopf], zeilen),
    answerType: 'single_choice',
    expected: fromInteger(0),
    requiredForm: 'any',
    drafts: [
      { text: `Direkt proportional mit k = ${zahlText(k)}.`, correct: proportional },
      { text: `Direkt proportional mit k = ${zahlText(kFalsch)}.`, correct: false },
      {
        text: 'Nicht direkt proportional, weil die Quotienten nicht gleich sind.',
        correct: !proportional,
      },
      // Q11 (E-10): früher „Umgekehrt proportional.“; ersetzt durch einen weiteren falschen Faktor (Entwurf, MB-4).
      { text: `Direkt proportional mit k = ${zahlText(kHalb)}.`, correct: false },
    ],
    hint1: {
      text: 'Bilde für jede Tabellenzeile den Quotienten y : x. Eine direkte Proportionalität liegt nur vor, wenn alle Quotienten denselben Wert haben.',
      formula: null,
    },
    hint2: {
      text: 'Dividiere jeden y-Wert durch den zugehörigen x-Wert und vergleiche die drei Ergebnisse. Achte darauf, dass kein x-Wert 0 ist.' ,
      formula: null,
    },
    solution: [
      {
        text: 'Für jede Zeile den Quotienten y : x bilden:',
        formula: xs.map((x, index) => `${zahlKatex(ys[index] as Rational)} : ${x}`).join(', \\; '),
      },
      proportional
        ? {
            text: `Alle drei Quotienten ergeben ${zahlText(k)}; die Zuordnung ist also direkt proportional mit dem Proportionalitätsfaktor k = ${zahlText(k)}.`,
            formula: `${zahlKatex(ys[0] as Rational)} : ${xs[0]} = ${zahlKatex(ys[1] as Rational)} : ${xs[1]} = ${zahlKatex(ys[2] as Rational)} : ${xs[2]} = ${zahlKatex(k)}`,
          }
        : {
            text: `Die ersten beiden Zeilen ergeben den Quotienten ${zahlText(quotient(ys[0] as Rational, xs[0] as number))}, die dritte Zeile einen anderen Wert. Die drei Quotienten sind also nicht gleich; damit ist die Zuordnung nicht direkt proportional.`,
            formula: null,
          },
      {
        text: proportional
          ? `Alle Quotienten sind gleich; die richtige Antwort nennt den Proportionalitätsfaktor k = ${zahlText(k)}.`
          : 'Weil die Quotienten nicht gleich sind, ist die richtige Antwort die Aussage über die fehlende Quotientengleichheit.',
        formula: null,
      },
    ],
  };
}

function gegenbeispiel(rand: RandomSource): Prop1Draft {
  const ware = rand.pick(WAREN);
  const k = rand.pick(ware.faktoren);
  const paare = [
    { n1: 3, n2: 2 },
    { n1: 2, n2: 4 },
    { n1: 4, n2: 5 },
    { n1: 5, n2: 8 },
  ];
  const falschIndex = rand.int(0, 3);
  const falschPaar = paare[falschIndex] as { n1: number; n2: number };
  const falschWert = add(mul(k, fromInteger(falschPaar.n2)), fromInteger(rand.int(1, 2)));
  const drafts: ChoiceDraft[] = paare.map((paar, index) => {
    const w1 = mul(k, fromInteger(paar.n1));
    const w2 = index === falschIndex ? falschWert : mul(k, fromInteger(paar.n2));
    return {
      text: `${paar.n1} ${ware.plural} entsprechen ${wareText(ware, w1)}; ${paar.n2} ${ware.plural} entsprechen ${wareText(ware, w2)}.`,
      correct: index === falschIndex,
    };
  });
  const w1Falsch = mul(k, fromInteger(falschPaar.n1));
  // Beispiel im Hinweis: ein Paar aus dieser Aufgabe, das zur direkten Proportionalität passt.
  const probe = paare[falschIndex === 0 ? 1 : 0] as { n1: number; n2: number };
  return {
    variant: 'gegenbeispiel',
    params: {
      art: 'gegenbeispiel',
      k,
      n1: falschPaar.n1,
      n2: falschPaar.n2,
      w1: w1Falsch,
      w2: falschWert,
    },
    prompt: `Vier Angaben beschreiben Zuordnungen: Die erste Zahl ist jeweils die Anzahl der ${ware.plural}, die zweite der zugehörige Wert in ${ware.yEinheit}. Genau eine dieser Angaben ist nicht direkt proportional. Welche?`,
    promptFormula: null,
    figure: null,
    answerType: 'single_choice',
    expected: fromInteger(0),
    requiredForm: 'any',
    drafts,
    hint1: {
      text: 'Vergleiche bei jeder Angabe die beiden Quotienten Wert : Anzahl. Bei einer direkten Proportionalität müssen sie gleich sein.',
      formula: null,
    },
    hint2: {
      text: `Rechne bei jeder Angabe die beiden Quotienten getrennt aus, zum Beispiel ${wareText(ware, mul(k, fromInteger(probe.n1)))} : ${probe.n1} und ${wareText(ware, mul(k, fromInteger(probe.n2)))} : ${probe.n2}. Bei drei Angaben stimmen sie überein, bei einer nicht.`,
      formula: null,
    },
    solution: [
      {
        text: 'Bei einer direkten Proportionalität ist der Quotient Wert : Anzahl für beide Angaben gleich.',
        formula: null,
      },
      {
        text: `Die auffällige Angabe prüfen (${falschPaar.n1} ${ware.plural} und ${falschPaar.n2} ${ware.plural}):`,
        formula: `\\tfrac{${zahlKatex(w1Falsch)}}{${falschPaar.n1}}\\quad\\text{und}\\quad\\tfrac{${zahlKatex(falschWert)}}{${falschPaar.n2}}`,
      },
      {
        text: `Erster Quotient: ${zahlText(quotient(w1Falsch, falschPaar.n1))}. Zweiter Quotient: ${zahlText(quotient(falschWert, falschPaar.n2))}. Die beiden Werte sind verschieden, also ist diese Angabe nicht direkt proportional.`,
        formula: null,
      },
      { text: 'Bei den drei übrigen Angaben stimmen die beiden Quotienten jeweils überein.', formula: null },
    ],
  };
}

// ---------------------------------------------------------------------------
// Stufe 2: Faktor bestimmen, Tabelle ergänzen, Graph ablesen
// ---------------------------------------------------------------------------

function faktorBestimmen(rand: RandomSource): Prop1Draft {
  const ware = rand.pick(WAREN);
  const k = rand.pick(ware.faktoren);
  const xs = [rand.int(2, 4), rand.int(5, 7), rand.int(8, 9)];
  const ys = xs.map((x) => mul(k, fromInteger(x)));
  return {
    variant: 'faktor-bestimmen',
    params: { art: 'faktor-bestimmen', x: xs, y: ys, k, einheit: null },
    prompt: `Die Tabelle gehört zu einer direkt proportionalen Zuordnung. Bestimme den Proportionalitätsfaktor k als Quotient y : x. Gib k als Zahl an (ohne Einheit).`,
    promptFormula: null,
    figure: tabelle([ware.xKopf, ware.yKopf], xs.map((x, index) => [String(x), wareText(ware, ys[index] as Rational)])),
    answerType: 'number',
    expected: k,
    requiredForm: formFuer(k, null),
    drafts: null,
    hint1: {
      text: 'Der Proportionalitätsfaktor ist der Quotient aus dem y-Wert und dem zugehörigen x-Wert: k = y : x.',
      formula: null,
    },
    hint2: {
      text: 'Dividiere den y-Wert der ersten Zeile durch den zugehörigen x-Wert. Dasselbe Ergebnis muss sich aus der zweiten Zeile ergeben; nur dann ist die Zuordnung wirklich quotientengleich.',
      formula: null,
    },
    solution: [
      {
        text: 'Aus der ersten Zeile den Quotienten bilden:',
        formula: `${zahlKatex(ys[0] as Rational)} : ${xs[0]} = ${zahlKatex(k)}`,
      },
      {
        text: 'Gegenprobe mit der zweiten Zeile:',
        formula: `${zahlKatex(ys[1] as Rational)} : ${xs[1]} = ${zahlKatex(k)}`,
      },
      {
        text: `Der Proportionalitätsfaktor ist k = ${zahlText(k)}; die zugehörige Einheit wird bei der Eingabe nicht verlangt.`,
        formula: null,
      },
    ],
  };
}

function tabelleErgaenzen(rand: RandomSource): Prop1Draft {
  const ware = rand.pick(WAREN);
  const k = rand.pick(ware.faktoren);
  const xs = [2, 4, rand.int(5, 9)];
  const ys = xs.map((x) => mul(k, fromInteger(x)));
  const gesucht = xs[2] as number;
  const ergebnis = ys[2] as Rational;
  return {
    variant: 'tabelle-ergaenzen',
    params: { art: 'tabelle-ergaenzen', x: xs, y: ys, k, einheit: ware.yEinheit },
    prompt: `Die Tabelle gehört zu einer direkt proportionalen Zuordnung. Berechne den fehlenden Wert. Gib das Ergebnis in ${ware.yEinheit} an.`,
    promptFormula: null,
    figure: tabelle(
      [ware.xKopf, ware.yKopf],
      [
        [String(xs[0]), wareText(ware, ys[0] as Rational)],
        [String(xs[1]), wareText(ware, ys[1] as Rational)],
        [String(xs[2]), '?'],
      ],
    ),
    answerType: 'number',
    expected: ergebnis,
    requiredForm: formFuer(ergebnis, ware.yEinheit),
    drafts: null,
    hint1: {
      text: 'Bestimme zuerst den Proportionalitätsfaktor k = y : x aus einer vollständigen Zeile und multipliziere ihn danach mit dem gesuchten x-Wert.',
      formula: null,
    },
    hint2: {
      text: `Bilde den Quotienten aus der ersten Zeile und prüfe ihn an der zweiten Zeile. Multipliziere diesen Faktor anschließend mit ${gesucht}.`,
      formula: null,
    },
    solution: [
      {
        text: 'Proportionalitätsfaktor aus der ersten Zeile:',
        formula: `k = ${zahlKatex(ys[0] as Rational)} : ${xs[0]} = ${zahlKatex(k)}`,
      },
      { text: 'Bestätigung mit der zweiten Zeile:', formula: `${zahlKatex(ys[1] as Rational)} : ${xs[1]} = ${zahlKatex(k)}` },
      {
        text: `Fehlenden Wert berechnen (x = ${gesucht}):`,
        formula: `${zahlKatex(k)} \\cdot ${gesucht} = ${zahlKatex(ergebnis)}`,
      },
      { text: `Das Ergebnis lautet ${angabeText(ergebnis, ware.yEinheit)}.`, formula: null },
    ],
  };
}

interface GraphVorlage {
  readonly k: number;
  readonly xMax: number;
  readonly yMax: number;
  readonly teilung: number;
  readonly punkte: readonly number[];
  readonly gesucht: number;
  readonly yEinheit: string;
  readonly xBezeichnung: string;
  /** Einheit der x-Achse; null, wenn die Bezeichnung die Einheit schon nennt („Anzahl Flaschen“). */
  readonly xEinheit: string | null;
  readonly yBezeichnung: string;
  /**
   * Diskreter Sachkontext (Anzahlen von Flaschen): Es gibt nur ganzzahlige x-Werte,
   * deshalb werden ausschließlich zulässige Stützpunkte gezeichnet (keine Halbgerade).
   * Stetiger Sachkontext (Masse in kg): Ursprungshalbgerade.
   */
  readonly diskret: boolean;
}

/**
 * Sachkontexte der Ablesaufgabe. Masse und Preis sind stetig (jede Masse ist
 * möglich → Ursprungshalbgerade); Flaschenanzahlen sind diskret (nur ganze
 * Anzahlen → einzelne Stützpunkte auf der Ursprungshalbgeraden).
 */
const GRAPH_KONTEXTE: readonly {
  readonly yEinheit: string;
  readonly faktoren: readonly number[];
  readonly xBezeichnung: string;
  readonly xEinheit: string | null;
  readonly yBezeichnung: string;
  readonly diskret: boolean;
}[] = [
  { yEinheit: '€', faktoren: [1.5, 2, 2.5, 3, 4], xBezeichnung: 'Menge', xEinheit: 'kg', yBezeichnung: 'Preis', diskret: false },
  { yEinheit: 'ℓ', faktoren: [0.5, 1, 1.5, 2], xBezeichnung: 'Anzahl Flaschen', xEinheit: null, yBezeichnung: 'Inhalt', diskret: true },
];

/**
 * Zulässige Vorlagen für das Ablesen am Graphen. Beide Achsen werden in
 * gleich großen Schritten geteilt; die gesuchte Stelle liegt auf
 * einem Teilstrich der x-Achse, und ihr y-Wert liegt genau auf einem Teilstrich
 * der y-Achse. Damit ist das Ergebnis exakt ablesbar (keine Rundung). Bei diskretem
 * Sachkontext sind alle Teilstrichwerte der x-Achse ganzzahlig (zulässige Anzahlen).
 */
function graphVorlagen(): GraphVorlage[] {
  const vorlagen: GraphVorlage[] = [];
  for (const achse of [
    { xMax: 10, teilung: 5 },
    { xMax: 8, teilung: 4 },
  ]) {
    const schritt = achse.xMax / achse.teilung;
    const teilstriche: number[] = [];
    for (let i = 1; i < achse.teilung; i++) {
      teilstriche.push(i * schritt);
    }
    for (const kontext of GRAPH_KONTEXTE) {
      for (const k of kontext.faktoren) {
        const yMax = k * achse.xMax;
        const schrittY = yMax / achse.teilung;
        for (const gesucht of teilstriche) {
          if (Math.abs((k * gesucht) / schrittY - Math.round((k * gesucht) / schrittY)) > 1e-9) {
            continue;
          }
          if (kontext.diskret && !Number.isInteger(gesucht)) {
            continue;
          }
          vorlagen.push({
            k,
            xMax: achse.xMax,
            yMax,
            teilung: achse.teilung,
            punkte: teilstriche.filter((x) => x !== gesucht),
            gesucht,
            yEinheit: kontext.yEinheit,
            xBezeichnung: kontext.xBezeichnung,
            xEinheit: kontext.xEinheit,
            yBezeichnung: kontext.yBezeichnung,
            diskret: kontext.diskret,
          });
        }
      }
    }
  }
  return vorlagen;
}

const GRAPH_VORLAGEN: readonly GraphVorlage[] = graphVorlagen();

function graphAblesen(rand: RandomSource): Prop1Draft {
  const vorlage = rand.pick(GRAPH_VORLAGEN);
  const ergebnis = makeRational(Math.round(vorlage.k * vorlage.gesucht * 1000), 1000);
  const kRational = makeRational(Math.round(vorlage.k * 1000), 1000);
  const xText = vorlage.xEinheit === null ? vorlage.xBezeichnung : `${vorlage.xBezeichnung} in ${vorlage.xEinheit}`;
  const xWertText = vorlage.xEinheit === null ? `${vorlage.gesucht} Flaschen` : `${vorlage.gesucht} ${vorlage.xEinheit}`;
  const kontrollX = vorlage.punkte[0] as number;
  const kontrollY = makeRational(Math.round(kontrollX * vorlage.k * 1000), 1000);
  const graphen: ZuordnungsGraph[] = [
    {
      kennung: null,
      punkte: [
        { x: 0, y: 0, kennzeichen: null, gesucht: false },
        ...vorlage.punkte.map((x) => ({ x, y: x * vorlage.k, kennzeichen: null, gesucht: false })),
        { x: vorlage.gesucht, y: vorlage.k * vorlage.gesucht, kennzeichen: null, gesucht: true },
      ],
      // Diskrete Anzahlen: nur zulässige (ganzzahlige) Stützpunkte, keine durchgehende Linie.
      verbindung: vorlage.diskret ? 'keine' : 'ursprungshalbgerade',
      achsenabschnitt: 0,
    },
  ];
  const figur: ZuordnungsgraphFigure = {
    kind: 'zuordnungsgraph',
    xAchse: { bezeichnung: vorlage.xBezeichnung, einheit: vorlage.xEinheit, max: vorlage.xMax, teilung: vorlage.teilung },
    yAchse: { bezeichnung: vorlage.yBezeichnung, einheit: vorlage.yEinheit, max: vorlage.yMax, teilung: vorlage.teilung },
    graphen,
    gitter: true,
  };
  const einleitung = vorlage.diskret
    ? `Die eingezeichneten Punkte gehören zu einer direkt proportionalen Zuordnung (${xText}, ${vorlage.yBezeichnung} in ${vorlage.yEinheit}); Flaschen werden nur ganz gezählt, deshalb sind nur einzelne Punkte eingezeichnet.`
    : `Der Graph stellt eine direkt proportionale Zuordnung dar (${xText}, ${vorlage.yBezeichnung} in ${vorlage.yEinheit}).`;
  return {
    variant: 'graph-ablesen',
    params: { art: 'graph-ablesen', k: vorlage.k, x: vorlage.gesucht, y: vorlage.k * vorlage.gesucht, einheit: vorlage.yEinheit },
    prompt: `${einleitung} Die mit ? markierte Stelle gehört zu ${xWertText}. Bestimme den zugehörigen y-Wert mit dem Graphen. Gib das Ergebnis in ${vorlage.yEinheit} an.`,
    promptFormula: null,
    figure: figur,
    answerType: 'number',
    expected: ergebnis,
    requiredForm: formFuer(ergebnis, vorlage.yEinheit),
    drafts: null,
    hint1: {
      text: vorlage.diskret
        ? 'Die Punkte liegen auf einer Halbgeraden durch den Ursprung O. Weil nur ganze Anzahlen vorkommen, sind nur einzelne Punkte eingezeichnet. Lies bei einem Punkt den x-Wert und den y-Wert ab.'
        : 'Der Graph einer direkten Proportionalität ist eine Ursprungshalbgerade: Vom Ursprung O aus steigt die Gerade gleichmäßig. Gehe auf der waagerechten Achse zum markierten x-Wert und lies den y-Wert auf der senkrechten Achse ab.',
      formula: null,
    },
    hint2: {
      text: 'Ein abgelesener Punkt hilft zur Kontrolle: Dividiere seinen y-Wert durch seinen x-Wert. Diesen Faktor multiplizierst du mit dem gesuchten x-Wert.',
      formula: null,
    },
    solution: [
      {
        text: vorlage.diskret
          ? `Die Anzahl der Flaschen ist ganzzahlig, deshalb sind nur einzelne Punkte gezeichnet; sie liegen auf einer Halbgeraden durch O. Der gesuchte y-Wert gehört zu x = ${xWertText}.`
          : `Senkrecht über x = ${xWertText} trifft die Halbgerade die Höhe, die auf der senkrechten Achse abzulesen ist.`,
        formula: null,
      },
      {
        text: 'Zur Kontrolle den Quotienten eines gut ablesbaren Punktes bilden:',
        formula: `\\tfrac{${zahlKatex(kontrollY)}}{${kontrollX}} = ${zahlKatex(kRational)}`,
      },
      {
        text: `Mit diesem Faktor den gesuchten y-Wert bestätigen:`,
        formula: `${zahlKatex(kRational)} \\cdot ${vorlage.gesucht} = ${zahlKatex(ergebnis)}`,
      },
      { text: `Der gesuchte Wert beträgt ${angabeText(ergebnis, vorlage.yEinheit)}.`, formula: null },
    ],
  };
}

// ---------------------------------------------------------------------------
// Stufe 3: Graphauswahl, fehlerhafte Tabelle, Aussagen beurteilen
// ---------------------------------------------------------------------------

interface Auswahlgraph {
  readonly kennung: string;
  readonly graph: ZuordnungsGraph;
  readonly proportional: boolean;
}

const KENNUNGEN = ['A', 'B', 'C', 'D'] as const;

function graphAuswahl(rand: RandomSource): Prop1Draft {
  const kennungen = shuffle([...KENNUNGEN], rand);
  const [kProportional, kB, kC, kD] = kennungen as [string, string, string, string];
  // Lage des proportionalen Graphen und des ersten Ablenkers wechseln, damit nicht immer dieselbe Abbildung erscheint.
  const [mx, my] = rand.pick([[1, 1], [2, 1], [1, 2]] as const);
  const stellen = mx === 2 ? [2, 6, 10] : my === 2 ? [1, 3, 5] : [2, 5, 8];
  // Fallender Ablenker nur, wenn er den proportionalen Graphen nicht in einem markierten Punkt schneidet.
  const fallend = mx === 1 && rand.bool();
  const graphen: Auswahlgraph[] = [
    {
      kennung: kProportional,
      proportional: true,
      graph: {
        kennung: kProportional,
        punkte: [
          { x: 0, y: 0, kennzeichen: null, gesucht: false },
          ...stellen.map((x) => ({ x, y: (x * my) / mx, kennzeichen: null, gesucht: false })),
        ],
        verbindung: 'ursprungshalbgerade',
        achsenabschnitt: 0,
      },
    },
    {
      kennung: kB,
      proportional: false,
      graph: {
        kennung: kB,
        punkte: [
          { x: 0, y: fallend ? 8 : 2, kennzeichen: null, gesucht: false },
          { x: 4, y: fallend ? 6 : 4, kennzeichen: null, gesucht: false },
          { x: 8, y: fallend ? 4 : 6, kennzeichen: null, gesucht: false },
        ],
        verbindung: 'gerade',
        achsenabschnitt: fallend ? 8 : 2,
      },
    },
    {
      kennung: kC,
      proportional: false,
      graph: {
        kennung: kC,
        punkte: [
          { x: 1, y: 3, kennzeichen: null, gesucht: false },
          { x: 4, y: 5, kennzeichen: null, gesucht: false },
          { x: 7, y: 4, kennzeichen: null, gesucht: false },
        ],
        verbindung: 'keine',
        achsenabschnitt: 0,
      },
    },
    {
      kennung: kD,
      proportional: false,
      graph: {
        kennung: kD,
        punkte: [
          { x: 0, y: 1, kennzeichen: null, gesucht: false },
          { x: 2, y: 4, kennzeichen: null, gesucht: false },
          { x: 4, y: 7, kennzeichen: null, gesucht: false },
        ],
        verbindung: 'gerade',
        achsenabschnitt: 1,
      },
    },
  ];
  const figur: ZuordnungsgraphFigure = {
    kind: 'zuordnungsgraph',
    xAchse: { bezeichnung: 'Größe x', einheit: null, max: 10, teilung: 5 },
    yAchse: { bezeichnung: 'Größe y', einheit: null, max: 10, teilung: 5 },
    // Reihenfolge A–D: Das Strichmuster hängt vom Platz in der Abbildung ab, nicht von der
    // mathematischen Richtigkeit (die richtige Kennung ist zufällig, K04).
    graphen: [...graphen].sort((a, b) => a.kennung.localeCompare(b.kennung)).map((eintrag) => eintrag.graph),
    gitter: true,
  };
  return {
    variant: 'graph-auswahl',
    params: { art: 'graph-auswahl', steigung: `${my}:${mx}`, fallend, proportional: kProportional, kennungen: [...kennungen] },
    prompt:
      'Die Abbildung zeigt vier Teilgraphen A bis D einer Zuordnung von x zu y. Genau einer dieser Graphen stellt eine direkt proportionale Zuordnung dar. Welcher?',
    promptFormula: null,
    figure: figur,
    answerType: 'single_choice',
    expected: fromInteger(0),
    requiredForm: 'any',
    drafts: KENNUNGEN.map((kennung) => ({
      text: `Graph ${kennung}`,
      correct: kennung === kProportional,
    })),
    hint1: {
      text: 'Eine direkte Proportionalität wird im Koordinatensystem durch eine Ursprungshalbgerade dargestellt: eine Gerade, die durch den Ursprung O verläuft.',
      formula: null,
    },
    hint2: {
      text: 'Prüfe für jeden Teilgraphen zwei Dinge: Verläuft die Linie durch den Ursprung O? Liegen alle eingezeichneten Punkte auf derselben Geraden?',
      formula: null,
    },
    solution: [
      {
        text: 'Eine direkte Proportionalität liegt genau dann vor, wenn die Darstellung eine Halbgerade durch den Ursprung O ist und alle Punkte darauf liegen.',
        formula: null,
      },
      {
        text: `Graph ${kB} ist eine Gerade, die bei y = 2 beginnt; sie geht nicht durch den Ursprung und ist damit nicht direkt proportional.`,
        formula: null,
      },
      {
        text: `Graph ${kD} beginnt bei y = 1 und geht ebenfalls nicht durch den Ursprung.`,
        formula: null,
      },
      {
        text: `Graph ${kC} besteht aus einzelnen Punkten, die nicht auf einer gemeinsamen Geraden liegen.`,
        formula: null,
      },
      {
        text: `Graph ${kProportional} verläuft durch den Ursprung O, und alle eingezeichneten Punkte liegen auf dieser Halbgeraden; auch der Quotient y : x ist konstant.`,
        formula: null,
      },
    ],
  };
}

function fehlerhafteTabelle(rand: RandomSource): Prop1Draft {
  const ware = rand.pick(WAREN);
  const k = rand.pick(ware.faktoren.filter((faktor) => !isInteger(faktor)));
  const xs = [2, 3, 4, 5];
  const ys = xs.map((x) => mul(k, fromInteger(x)));
  const falschIndex = rand.int(0, 3);
  const abweichung = isInteger(mul(k, fromInteger(1))) ? fromInteger(rand.int(1, 2)) : makeRational(rand.int(1, 2), 2);
  const falschWert = add(ys[falschIndex] as Rational, abweichung);
  ys[falschIndex] = falschWert;
  const richtigWert = mul(k, fromInteger(xs[falschIndex] as number));
  return {
    variant: 'fehlerhafte-tabelle',
    params: { art: 'fehlerhafte-tabelle', k, x: xs, y: ys, zeile: falschIndex + 1 },
    prompt: `Die Tabelle gehört zu einer direkt proportionalen Zuordnung; genau ein eingetragener Wert ist falsch. In welcher Zeile steht der falsche Wert?`,
    promptFormula: null,
    figure: tabelle(
      [ware.xKopf, ware.yKopf],
      xs.map((x, index) => [String(x), wareText(ware, ys[index] as Rational)]),
    ),
    answerType: 'single_choice',
    expected: fromInteger(0),
    requiredForm: 'any',
    drafts: [1, 2, 3, 4].map((zeile) => ({ text: `Zeile ${zeile}`, correct: zeile === falschIndex + 1 })),
    hint1: {
      text: 'Bilde für jede Zeile den Quotienten y : x. Bei einer direkten Proportionalität müssen alle Quotienten gleich sein; der abweichende Quotient gehört zur falschen Zeile.',
      formula: null,
    },
    hint2: {
      text: 'Drei Zeilen liefern denselben Quotienten; sie legen den Proportionalitätsfaktor fest. Berechne mit diesem Faktor den Wert, der in der übrigen Zeile stehen müsste.',
      formula: null,
    },
    solution: [
      {
        text: 'Quotienten der drei übereinstimmenden Zeilen bilden:',
        formula: `k = \\tfrac{${zahlKatex(mul(k, fromInteger(xs[(falschIndex + 1) % 4] as number)))}}{${xs[(falschIndex + 1) % 4]}} = ${zahlKatex(k)}`,
      },
      {
        text: `Mit k = ${zahlText(k)} den richtigen Wert für Zeile ${falschIndex + 1} berechnen:`,
        formula: `${zahlKatex(k)} \\cdot ${xs[falschIndex]} = ${zahlKatex(richtigWert)}`,
      },
      {
        text: `In der Tabelle steht in Zeile ${falschIndex + 1} der Wert ${wareText(ware, falschWert)} statt ${wareText(ware, richtigWert)}. Also ist Zeile ${falschIndex + 1} falsch.`,
        formula: null,
      },
    ],
  };
}

function aussageBeurteilen(rand: RandomSource): Prop1Draft {
  const ware = rand.pick(WAREN);
  const k = rand.pick(ware.faktoren.filter((faktor) => !(faktor.n === faktor.d)) );
  const x1 = rand.int(2, 5);
  const y1 = mul(k, fromInteger(x1));
  const x2 = rand.int(6, 9);
  const richtig = mul(k, fromInteger(x2));
  // Ablenker oberhalb ODER unterhalb des richtigen Werts (K05a): typische Abweichungen sind
  // eine Anzahl daneben (± 1 · k, ± 2 · k) oder eine feste Differenz (± 1, ± 2).
  // Der Wert bleibt positiv (Anzahl > 0 entspricht einer Größe > 0).
  const abweichungen = [k, mul(k, fromInteger(2)), fromInteger(1), fromInteger(2)];
  const nachOben = rand.bool();
  const unten = abweichungen.map((abweichung) => sub(richtig, abweichung)).filter((wert) => wert.n > 0);
  const oben = abweichungen.map((abweichung) => add(richtig, abweichung));
  const falsch = rand.pick(!nachOben && unten.length > 0 ? unten : oben);
  return {
    variant: 'aussage-beurteilen',
    params: { art: 'aussage-beurteilen', k, x1, y1, x2, richtig },
    prompt: `Bei einer direkt proportionalen Zuordnung gehören ${x1} ${ware.plural} und ${wareText(ware, y1)} zusammen. Welche Aussage ist richtig?`,
    promptFormula: null,
    figure: null,
    answerType: 'single_choice',
    expected: fromInteger(0),
    requiredForm: 'any',
    drafts: [
      {
        text: `Zu ${x2} ${ware.xEinheitDativ} gehören ${angabeText(richtig, ware.yEinheit)}.`,
        correct: true,
      },
      {
        text: `Zu ${x2} ${ware.xEinheitDativ} gehören ${angabeText(falsch, ware.yEinheit)}.`,
        correct: false,
      },
      {
        text: `Der Proportionalitätsfaktor beträgt k = ${zahlText(add(k, fromInteger(1)))}.`,
        correct: false,
      },
      {
        text: 'Verdoppelt man die Anzahl, halbiert sich der zugehörige Wert.',
        correct: false,
      },
    ],
    hint1: {
      text: 'Bestimme zuerst den Proportionalitätsfaktor k = y : x aus der gegebenen Angabe. Mit ihm lässt sich der gesuchte Wert berechnen.',
      formula: null,
    },
    hint2: {
      text: `Teile ${wareText(ware, y1)} durch ${x1} und multipliziere das Ergebnis mit ${x2}. Prüfe außerdem, ob die Aussagen über den Faktor und über das Verdoppeln zur direkten Proportionalität passen.`,
      formula: null,
    },
    solution: [
      {
        text: 'Proportionalitätsfaktor aus der gegebenen Angabe:',
        formula: `k = \\tfrac{${zahlKatex(y1)}}{${x1}} = ${zahlKatex(k)}`,
      },
      { text: `Gesuchten Wert berechnen (x = ${x2}):`, formula: `${zahlKatex(k)} \\cdot ${x2} = ${zahlKatex(richtig)}` },
      {
        text: `Bei einer direkten Proportionalität verdoppelt sich der zugehörige Wert, wenn sich die Anzahl verdoppelt; die Aussage über das Halbieren ist deshalb falsch.`,
        formula: null,
      },
      { text: `Richtig ist: Zu ${x2} ${ware.xEinheitDativ} gehören ${angabeText(richtig, ware.yEinheit)}.`, formula: null },
    ],
  };
}

// ---------------------------------------------------------------------------
// Generator
// ---------------------------------------------------------------------------

function level1(request: GeneratorRequest): Prop1Draft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  const art = rand.int(0, 2);
  if (art === 0) return regelZuordnen(rand);
  if (art === 1) return tabellePruefen(rand);
  return gegenbeispiel(rand);
}

function level2(request: GeneratorRequest): Prop1Draft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  const art = rand.int(0, 2);
  if (art === 0) return faktorBestimmen(rand);
  if (art === 1) return tabelleErgaenzen(rand);
  return graphAblesen(rand);
}

function level3(request: GeneratorRequest): Prop1Draft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const art = rand.int(0, 2);
  if (art === 0) return graphAuswahl(rand);
  if (art === 1) return fehlerhafteTabelle(rand);
  return aussageBeurteilen(rand);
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
    const gewaehlt = choiceSet(draft.drafts ?? [], rand, draft.variant === 'graph-auswahl' || draft.variant === 'fehlerhafte-tabelle');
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

export const prop01: GeneratorDefinition = {
  generatorId: GENERATOR_ID,
  topicId: PROP_TOPIC_ID,
  grade: 6,
  generate,
};
