// M05-GRO-05: Dreisatz (Jahrgangsstufe 5).
// LehrplanPLUS Realschule 5, Lernbereich 4 (Größen): „wenden den Dreisatz bei
// sachbezogenen Aufgaben zur Berechnung fehlender Größen an“; Grundlegende
// Inhalte 5 (Stand 23.04.2025), Abschnitt „Größen und Maßstab“, S. 6–7.
//
// Stufe 1: einfache Vermehrfachung oder Teilung mit ganzzahligen Zwischenwerten.
// Stufe 2: klassischer Dreisatz über den Wert für eine Einheit (Geld, Masse,
//          Länge, Zeit, Hohlmaß) mit exakten einfachen Kommawerten.
// Stufe 3: mehrschrittige Sachaufgaben mit zusätzlicher Einheitenumrechnung und
//          Entnahme der Angaben aus einer einfachen Tabelle.
//
// Ausschließlich direkt proportionale Zuordnungen; keine indirekte
// Proportionalität, keine Prozentrechnung. Die Musterlösung zeigt den
// schulüblichen Dreisatz mit dem amtlichen Zeichen „entspricht“
// (≙, KaTeX \widehat{=}, siehe Zeichenkatalog S. 3).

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
import { div, fromInteger, makeRational, mul } from '../rational';
import { createRandom } from '../random';
import { QUANTITY_KINDS, maszzahlText, quantityKatex } from '../units';
import { geldText } from './groHelpers';
import { buildTask, levelOrThrow } from './helpers';

const GENERATOR_ID = 'M05-GRO-05';
const TOPIC_ID = 'RS-M5-LB4';

/** Dreisatzzeichen „entspricht“ laut Zeichenkatalog (S. 3). */
const ENTSPRICHT = '\\;\\widehat{=}\\;';

interface DreisatzDraft {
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

interface KindKontext {
  readonly einheit: string;
  readonly ding: string;
  /** Akkusativ für „auf … herunterrechnen“ und „für …“. */
  readonly eins: string;
  readonly mehrzahl: string;
  /** Satz, der die direkte Proportionalität eindeutig festlegt (gleiche Stücke, gleiches Tempo, …). */
  readonly gleich: string;
  /** Sachkontext mit gegebener Anzahl und Angabe. */
  readonly satz: (anzahl: number, angabe: string) => string;
  /** Frage nach der gesuchten Anzahl. */
  readonly frage: (anzahl: number) => string;
  /** Wertebereich je Stück für Stufe 2 (Kommawerte), passend zum Gegenstand. */
  readonly kommaWerte: readonly Rational[];
}

const KONTEXTE: Readonly<Record<QuantityKind, KindKontext>> = {
  geld: {
    einheit: '€',
    ding: 'Dose',
    eins: 'eine Dose',
    mehrzahl: 'Dosen',
    gleich: 'Alle Dosen kosten gleich viel.',
    satz: (anzahl, angabe) => `${anzahl} Dosen kosten ${angabe}.`,
    frage: (anzahl) => `Wie viel kosten ${anzahl} Dosen?`,
    kommaWerte: [
      { n: 6, d: 5 },
      { n: 3, d: 2 },
      { n: 17, d: 10 },
      { n: 5, d: 2 },
      { n: 7, d: 2 },
      { n: 9, d: 2 },
    ],
  },
  masse: {
    einheit: 'kg',
    ding: 'Beutel',
    eins: 'einen Beutel',
    mehrzahl: 'Beutel',
    gleich: 'Alle Beutel Kartoffeln sind gleich schwer.',
    satz: (anzahl, angabe) => `${anzahl} Beutel wiegen ${angabe}.`,
    frage: (anzahl) => `Wie viel wiegen ${anzahl} Beutel?`,
    kommaWerte: [
      { n: 3, d: 4 },
      { n: 3, d: 2 },
      { n: 5, d: 2 },
      { n: 9, d: 2 },
    ],
  },
  laenge: {
    einheit: 'm',
    ding: 'Stange',
    eins: 'eine Stange',
    mehrzahl: 'Stangen',
    gleich: 'Alle Stangen sind gleich lang.',
    satz: (anzahl, angabe) => `${anzahl} Stangen sind zusammen ${angabe} lang.`,
    frage: (anzahl) => `Wie lang sind ${anzahl} Stangen zusammen?`,
    kommaWerte: [
      { n: 6, d: 5 },
      { n: 3, d: 2 },
      { n: 9, d: 4 },
      { n: 5, d: 2 },
      { n: 7, d: 2 },
    ],
  },
  zeit: {
    einheit: 'min',
    ding: 'Runde',
    eins: 'eine Runde',
    mehrzahl: 'Runden',
    gleich: 'Eine Läuferin läuft mit gleichbleibendem Tempo; alle Runden sind gleich lang.',
    satz: (anzahl, angabe) => `${anzahl} Runden dauern ${angabe}.`,
    frage: (anzahl) => `Wie lange dauern ${anzahl} Runden?`,
    kommaWerte: [
      { n: 9, d: 4 },
      { n: 5, d: 2 },
      { n: 7, d: 2 },
      { n: 18, d: 5 },
      { n: 9, d: 2 },
    ],
  },
  hohlmass: {
    einheit: 'ℓ',
    ding: 'Eimer',
    eins: 'einen Eimer',
    mehrzahl: 'Eimer',
    gleich: 'Alle Eimer sind gleich groß und gleich voll gefüllt.',
    satz: (anzahl, angabe) => `${anzahl} Eimer fassen ${angabe}.`,
    frage: (anzahl) => `Wie viel fassen ${anzahl} Eimer?`,
    kommaWerte: [
      { n: 9, d: 2 },
      { n: 15, d: 2 },
      { n: 17, d: 2 },
      { n: 21, d: 2 },
    ],
  },
};

/** Angabe für den Aufgabentext; Geldbeträge mit zwei Nachkommastellen (reine Darstellung). */
function angabeText(kind: QuantityKind, wert: Rational): string {
  return kind === 'geld' ? `${geldText(wert)} €` : `${maszzahlText(wert)} ${KONTEXTE[kind].einheit}`;
}

function dreisatzSteps(
  menge1: number,
  wert1: Rational,
  menge2: number,
  wert2: Rational,
  einheit: string,
  singular: string,
  plural: string,
  eins: string,
): SolutionStep[] {
  const einheitWert = div(wert1, fromInteger(menge1));
  return [
    {
      text: `Gegeben:`,
      formula: `${menge1}\\ \\text{${plural}} ${ENTSPRICHT} ${quantityKatex(wert1, einheit)}`,
    },
    {
      text: `Durch ${menge1} teilen, um den Wert für ${eins} zu erhalten:`,
      formula: `1\\ \\text{${singular}} ${ENTSPRICHT} ${quantityKatex(einheitWert, einheit)}`,
    },
    {
      text: `Mit ${menge2} vervielfachen:`,
      formula: `${menge2}\\ \\text{${plural}} ${ENTSPRICHT} ${quantityKatex(wert2, einheit)}`,
    },
  ];
}

function level1(request: GeneratorRequest): DreisatzDraft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  const kind = rand.pick(QUANTITY_KINDS);
  const kontext = KONTEXTE[kind];
  const einheitswert = rand.int(2, 9);
  const menge1 = rand.int(2, 6);
  // Gesuchte Anzahl 2 bis 9, nie gleich der gegebenen (sonst stünde die Antwort im Text).
  const gezogen = rand.int(2, 8);
  const menge2 = gezogen >= menge1 ? gezogen + 1 : gezogen;
  const wert1 = fromInteger(einheitswert * menge1);
  const wert2 = fromInteger(einheitswert * menge2);
  const mehr = menge2 > menge1;
  const angabe1 = angabeText(kind, wert1);
  return {
    variant: mehr ? 'vervielfachen' : 'teilen',
    params: {
      art: mehr ? 'vervielfachen' : 'teilen',
      menge1,
      menge2,
      wert1: einheitswert * menge1,
      einheit: kontext.einheit,
    },
    prompt: `${kontext.gleich} ${kontext.satz(menge1, angabe1)} ${kontext.frage(menge2)} Gib das Ergebnis in ${kontext.einheit} an.`,
    promptFormula: null,
    figure: null,
    ergebnis: wert2,
    hint1: {
      text: `Beim Dreisatz rechnest du zuerst auf ${kontext.eins} herunter und danach auf die gesuchte Anzahl hoch. Die Zuordnung ist direkt proportional: Zur doppelten Anzahl gehört der doppelte Wert.`,
      formula: null,
    },
    hint2: {
      text: `Dividiere ${angabe1} durch ${menge1}; du erhältst den Wert für ${kontext.eins}. Multipliziere diesen Wert anschließend mit ${menge2}.`,
      formula: null,
    },
    solution: [
      ...dreisatzSteps(menge1, wert1, menge2, wert2, kontext.einheit, kontext.ding, kontext.mehrzahl, kontext.eins),
      { text: `Das Ergebnis lautet ${maszzahlText(wert2)} ${kontext.einheit}.`, formula: null },
    ],
  };
}

function level2(request: GeneratorRequest): DreisatzDraft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  const kind = rand.pick(QUANTITY_KINDS);
  const kontext = KONTEXTE[kind];
  const einheitswert = rand.pick(kontext.kommaWerte);
  const menge1 = rand.int(2, 7);
  let menge2 = rand.int(2, 9);
  if (menge2 === menge1) {
    menge2 = menge1 === 9 ? 8 : menge1 + 1;
  }
  const wert1 = mul(einheitswert, fromInteger(menge1));
  const wert2 = mul(einheitswert, fromInteger(menge2));
  const mehr = menge2 > menge1;
  const angabe1 = angabeText(kind, wert1);
  return {
    variant: `dreisatz-${kind}`,
    params: {
      art: 'dreisatz',
      menge1,
      menge2,
      wert1: { n: wert1.n, d: wert1.d },
      einheit: kontext.einheit,
    },
    prompt: `${kontext.gleich} ${kontext.satz(menge1, angabe1)} ${kontext.frage(menge2)} Gib das Ergebnis in ${kontext.einheit} an.`,
    promptFormula: null,
    figure: null,
    ergebnis: wert2,
    hint1: {
      text: `Beim Dreisatz bestimmst du zuerst den Wert für ${kontext.eins}, indem du durch die gegebene Anzahl dividierst. Danach multiplizierst du mit der gesuchten Anzahl.`,
      formula: null,
    },
    hint2: {
      text: `Dividiere ${angabe1} durch ${menge1}. Das Ergebnis multiplizierst du mit ${menge2}; es muss ${mehr ? 'größer' : 'kleiner'} als ${angabe1} sein.`,
      formula: null,
    },
    solution: [
      ...dreisatzSteps(menge1, wert1, menge2, wert2, kontext.einheit, kontext.ding, kontext.mehrzahl, kontext.eins),
      { text: `Das Ergebnis lautet ${maszzahlText(wert2)} ${kontext.einheit}.`, formula: null },
    ],
  };
}

const GRAMM_JE_STUECK = [100, 150, 200, 250, 300, 350, 400, 450, 500, 600, 750] as const;
const GERADE_MENGEN = [2, 4, 6, 8, 10, 12] as const;

function level3(request: GeneratorRequest): DreisatzDraft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const grammJeStueck = rand.pick(GRAMM_JE_STUECK);
  const menge1 = rand.int(2, 8);
  // Zweite Angabe unterscheidet sich von der ersten (keine identischen Tabellenzeilen).
  const menge2 = rand.pick(GERADE_MENGEN.filter((m) => m !== menge1));
  const wert1 = grammJeStueck * menge1;
  const wert2 = grammJeStueck * menge2;
  const ergebnis = makeRational(wert2, 1000);

  if (rand.bool()) {
    return {
      variant: 'dreisatz-einheiten',
      params: {
        art: 'dreisatz-einheiten',
        menge1,
        menge2,
        wert1,
        einheit: 'g',
        ziel: 'kg',
      },
      prompt: `Ein Kabel hat auf der ganzen Länge die gleiche Masse je Meter. ${menge1} m des Kabels wiegen ${wert1} g. Wie viel wiegen ${menge2} m dieses Kabels? Gib das Ergebnis in Kilogramm (kg) an.`,
      promptFormula: null,
      figure: null,
      ergebnis,
      hint1: {
        text: `Rechne zuerst mit dem Dreisatz auf 1 m herunter und dann auf die gesuchte Länge hoch. Anschließend formst du die Masse von Gramm in Kilogramm um (1 kg = 1000 g).`,
        formula: `1\\ \\text{kg} = 1000\\ \\text{g}`,
      },
      hint2: {
        text: `Dividiere ${wert1} g durch ${menge1}, multipliziere mit ${menge2} und teile das Ergebnis durch 1000.`,
        formula: null,
      },
      solution: [
        { text: `Gegeben:`, formula: `${menge1}\\ \\text{m} ${ENTSPRICHT} ${wert1}\\ \\text{g}` },
        {
          text: `Durch ${menge1} teilen (Masse für 1 m):`,
          formula: `1\\ \\text{m} ${ENTSPRICHT} ${grammJeStueck}\\ \\text{g}`,
        },
        {
          text: `Mit ${menge2} vervielfachen:`,
          formula: `${menge2}\\ \\text{m} ${ENTSPRICHT} ${wert2}\\ \\text{g}`,
        },
        {
          text: `In Kilogramm umrechnen:`,
          formula: `${wert2}\\ \\text{g} = ${quantityKatex(ergebnis, 'kg')}`,
        },
        { text: `Das Ergebnis lautet ${maszzahlText(ergebnis)} kg.`, formula: null },
      ],
    };
  }

  // Gesuchte Anzahl unterscheidet sich von beiden Tabellenzeilen; sie kann kleiner oder größer sein.
  const menge3 = rand.pick([5, 8, 10, 12, 14, 16, 18, 20].filter((m) => m !== menge1 && m !== menge2));
  const wert3 = grammJeStueck * menge3;
  const ergebnisTabelle = makeRational(wert3, 1000);
  const figure: TaskFigure = {
    kind: 'tabelle',
    spalten: ['Anzahl Schrauben', 'Masse'],
    zeilen: [
      [String(menge1), `${wert1} g`],
      [String(menge2), `${wert2} g`],
    ],
  };
  const vergleich = makeRational(wert2, 1000);
  return {
    variant: 'dreisatz-tabelle',
    params: {
      art: 'dreisatz-tabelle',
      menge1,
      menge2,
      menge3,
      wert1,
      wert2,
      einheit: 'g',
      ziel: 'kg',
    },
    prompt: `Die Tabelle zeigt die Masse großer Industrieschrauben, die alle gleich schwer sind. Wie viel wiegen ${menge3} solcher Schrauben? Gib das Ergebnis in Kilogramm (kg) an.`,
    promptFormula: null,
    figure,
    ergebnis: ergebnisTabelle,
    hint1: {
      text: `Entnimm der Tabelle eine Zeile, rechne mit dem Dreisatz auf eine Schraube herunter und prüfe das Ergebnis an der zweiten Zeile; beide Zeilen müssen dieselbe Masse je Schraube ergeben. Danach rechnest du auf die gesuchte Stückzahl hoch und formst in Kilogramm um.`,
      formula: `1\\ \\text{kg} = 1000\\ \\text{g}`,
    },
    hint2: {
      text: `Dividiere ${wert1} g durch ${menge1} und ${wert2} g durch ${menge2}; beide Ergebnisse müssen gleich sein. Multipliziere diesen Wert anschließend mit ${menge3} und teile durch 1000.`,
      formula: null,
    },
    solution: [
      {
        text: `Wert für eine Schraube aus der ersten Zeile:`,
        formula: `${wert1}\\ \\text{g} : ${menge1} = ${grammJeStueck}\\ \\text{g}`,
      },
      {
        text: `Kontrolle mit der zweiten Zeile:`,
        formula: `${wert2}\\ \\text{g} : ${menge2} = ${grammJeStueck}\\ \\text{g}`,
      },
      {
        text: `Auf ${menge3} Schrauben hochrechnen:`,
        formula: `${menge3} \\cdot ${grammJeStueck}\\ \\text{g} = ${wert3}\\ \\text{g}`,
      },
      {
        text: `In Kilogramm umrechnen:`,
        formula: `${wert3}\\ \\text{g} = ${quantityKatex(ergebnisTabelle, 'kg')}`,
      },
      {
        text: `Plausibilitätskontrolle: ${menge3} Schrauben sind ${menge3 > menge2 ? 'mehr' : 'weniger'} als ${menge2} Schrauben; deshalb ist ihre Masse ${menge3 > menge2 ? 'größer' : 'kleiner'} als die von ${menge2} Schrauben (${maszzahlText(ergebnisTabelle)} kg gegenüber ${maszzahlText(vergleich)} kg). Das Ergebnis ist schlüssig.`,
        formula: null,
      },
      { text: `Das Ergebnis lautet ${maszzahlText(ergebnisTabelle)} kg.`, formula: null },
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

export const gro05: GeneratorDefinition = {
  generatorId: GENERATOR_ID,
  topicId: TOPIC_ID,
  grade: 5,
  generate,
};
