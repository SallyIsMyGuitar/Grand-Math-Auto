// Automatische Generatorprüfungen P2.2.2 (Größen, Lernbereich 4 Jahrgangsstufe 5):
// 5 Familien × 3 Schwierigkeitsstufen × 1000 deterministische Seeds
// = 15 000 geprüfte Aufgabeninstanzen (zusammen mit P2.2.1: 30 000).
//
// Je Instanz geprüft:
// - Determinismus und verlustfreier JSON-Rundlauf,
// - unabhängige BigInt-Referenz aus den Aufgabenparametern (eigene Einheitentabelle
//   in tests/unit/mathReference.ts, NICHT die Produkttabelle src/math/units.ts),
// - jede Gleichungskette der Musterlösung (Wert und Größenart exakt),
// - Dreisatzzeilen auf gleiches Verhältnis und richtiges Endergebnis,
// - Familie- und variantenspezifische Grenzen,
// - Darstellbarkeit der richtigen Antwort mit dem vorhandenen Parser,
// - Single-Choice: genau eine richtige Option, stabile IDs, Validierung über die ID.

import { describe, expect, it } from 'vitest';
import type { MathTask } from '../../src/math/types';
import { generateTask, generators } from '../../src/math/registry';
import { canonicalSeed } from '../../src/math/random';
import { makeRational, fromInteger } from '../../src/math/rational';
import { validateAnswer, validateChoiceAnswer } from '../../src/math/validation';
import { canonicalContentJson, taskFingerprint } from '../../src/math/fingerprint';
import { convertQuantity, getUnit, unitsOf } from '../../src/math/units';
import {
  beq,
  bmake,
  bmul,
  checkQuantityChain,
  dreisatzPair,
  formatRatGerman,
  refConvert,
  refRational,
  refUnit,
  referenceChoiceText,
  referenceQuantityExpected,
  type BigRat,
  type Quantity,
} from './mathReference';

const GRO_FAMILY_IDS = ['M05-GRO-01', 'M05-GRO-02', 'M05-GRO-03', 'M05-GRO-04', 'M05-GRO-05'] as const;
const LEVELS = [1, 2, 3] as const;
const INSTANCES = 1000;
const TOPIC = 'RS-M5-LB4';

/** Vorgesehene Varianten je Familie und Stufe; alle müssen tatsächlich auftreten. */
const EXPECTED_VARIANTS: Record<string, Record<number, string[]>> = {
  'M05-GRO-01': {
    1: ['einheit-waehlen', 'masszahl-einheit'],
    2: ['plausibel-geld', 'plausibel-masse', 'plausibel-laenge', 'plausibel-zeit', 'plausibel-hohlmass'],
    3: ['groesste', 'kleinste'],
  },
  'M05-GRO-02': {
    1: ['umrechnung-kleinere-einheit', 'umrechnung-groessere-einheit'],
    2: ['kommaschreibweise', 'alltagsbruch'],
    3: ['gemischte-einheiten', 'sachkontext'],
  },
  'M05-GRO-03': {
    1: ['summe', 'differenz', 'vielfaches', 'teilung'],
    2: ['verschiedene-einheiten', 'sachaufgabe'],
    3: ['mehrschrittig', 'tabelle'],
  },
  'M05-GRO-04': {
    1: ['wirkliche-laenge', 'zeichnungslaenge'],
    2: ['massstab-bestimmen', 'karte', 'modell'],
    3: ['karte-mehrschrittig', 'vergroesserung', 'massstab-vergroesserung'],
  },
  'M05-GRO-05': {
    1: ['vervielfachen', 'teilen'],
    2: ['dreisatz-geld', 'dreisatz-masse', 'dreisatz-laenge', 'dreisatz-zeit', 'dreisatz-hohlmass'],
    3: ['dreisatz-einheiten', 'dreisatz-tabelle'],
  },
};

/** Maßstabsaufgaben, bei denen die Antwort eine einheitenlose Zahl der Antwortform 1 : ? bzw. ? : 1 ist. */
function istMassstabsbestimmung(task: MathTask): boolean {
  return task.variant === 'massstab-bestimmen' || task.variant === 'massstab-vergroesserung';
}

function params(task: MathTask): Record<string, unknown> {
  return task.params as Record<string, unknown>;
}

function toBig(task: MathTask): BigRat {
  return bmake(BigInt(task.expected.n), BigInt(task.expected.d));
}

/** Einheit der erwarteten Antwort je Familie und Variante. */
function answerUnit(task: MathTask, p: Record<string, unknown>): string {
  switch (task.generatorId) {
    case 'M05-GRO-02':
      return typeof p['nach'] === 'string' ? p['nach'] : String(p['klein']);
    case 'M05-GRO-03':
      return typeof p['ziel'] === 'string' ? p['ziel'] : typeof p['einheit'] === 'string' ? p['einheit'] : String(p['gross']);
    case 'M05-GRO-04':
      if (typeof p['ziel'] === 'string') return p['ziel'];
      if (typeof p['einheit'] === 'string') return p['einheit'];
      if (p['aufgabe'] === 'vergroesserung') return 'mm';
      return 'cm';
    case 'M05-GRO-05':
      return typeof p['ziel'] === 'string' ? p['ziel'] : String(p['einheit']);
    default:
      throw new Error(`Keine Antworteinheit für ${task.generatorId}`);
  }
}

function allTexts(task: MathTask): string[] {
  return [
    task.prompt,
    task.hint1.text,
    task.hint2.text,
    ...task.solution.map((step) => step.text),
    ...(task.choices ?? []).map((choice) => choice.text),
  ];
}

function checkTexts(task: MathTask): void {
  for (const text of allTexts(task)) {
    expect(text, `Bruch mit Schrägstrich im sichtbaren Text: ${text}`).not.toMatch(/\d\s*\/\s*\d/);
    expect(text, `ASCII-Minus vor Zahl: ${text}`).not.toMatch(/(^|[\s(])-\d/);
    expect(text, `Formelsyntax im Klartext: ${text}`).not.toContain('\\');
    expect(text, `Doppeltes Leerzeichen: ${text}`).not.toContain('  ');
    for (const verboten of ['kgN', 'Zähhler', 'Rechen schrittweise', 'undefined', 'NaN']) {
      expect(text).not.toContain(verboten);
    }
  }
  // Maßzahl und Maßeinheit sind durch ein Leerzeichen getrennt (amtliche Schreibweise).
  expect(task.prompt).not.toMatch(/\d(€|ct|km|kg|mg|mm|cm|dm|hl|ml|min|t|g|m|l|h|d|s)\b/);
}

/** Prüft alle Rechenausdrücke der Musterlösung unabhängig. */
function checkSolution(task: MathTask): void {
  const einheit = answerUnit(task, params(task));
  // Bei der Maßstabsbestimmung ist die Antwort eine einheitenlose Zahl (1 : n).
  const dimErwartet = istMassstabsbestimmung(task) ? null : refUnit(einheit).kind;
  const expectedInBase = bmul(toBig(task), { n: dimErwartet === null ? 1n : refUnit(einheit).factor, d: 1n });
  let letzteKette: Quantity | null = null;
  const paare: { left: Quantity; right: Quantity }[] = [];
  for (const step of task.solution) {
    if (step.formula === null) {
      continue;
    }
    if (step.formula.includes('\\widehat{=}')) {
      paare.push(dreisatzPair(step.formula));
      continue;
    }
    const wert = checkQuantityChain(step.formula);
    letzteKette = wert;
  }
  if (letzteKette !== null) {
    const letzte = letzteKette;
    expect(
      beq(letzte.value, expectedInBase),
      `Endwert der Musterlösung passt nicht: ${letzte.value.n}/${letzte.value.d} (${String(letzte.dim)})`,
    ).toBe(true);
    expect(letzte.dim).toBe(dimErwartet);
  } else {
    // Reine Dreisatzlösung: das Ergebnis steht in der letzten Entspricht-Zeile.
    expect(paare.length).toBeGreaterThan(0);
  }

  if (task.generatorId === 'M05-GRO-05' && paare.length > 0) {
    const erstes = paare[0] as { left: Quantity; right: Quantity };
    const verhaeltnis: BigRat = { n: erstes.right.value.n * erstes.left.value.d, d: erstes.right.value.d * erstes.left.value.n };
    for (const paar of paare) {
      expect(beq(bdivRat(paar.right.value, paar.left.value), verhaeltnis), 'Dreisatzverhältnis nicht konstant').toBe(true);
      if (task.difficulty < 3) {
        expect(paar.left.dim, 'Dreisatzmenge muss ein Zählwort sein').toMatch(/^wort:/);
      }
    }
    const letztes = paare[paare.length - 1] as { left: Quantity; right: Quantity };
    expect(beq(letztes.right.value, expectedInBase), 'Letzte Dreisatzzeile nennt nicht das Ergebnis').toBe(true);
    if (task.difficulty < 3) {
      const menge1 = BigInt(Number(params(task)['menge1']));
      expect(beq(erstes.left.value, { n: menge1, d: 1n })).toBe(true);
      const einheitsschritt = paare[1] as { left: Quantity; right: Quantity };
      expect(beq(einheitsschritt.left.value, { n: 1n, d: 1n })).toBe(true);
    }
  }
  expect(paare.length > 0 && task.generatorId !== 'M05-GRO-05').toBe(false);

  // Schlusssatz nennt Zahlenwert und Einheit.
  const schluss = task.solution[task.solution.length - 1];
  expect(schluss?.formula ?? null).toBeNull();
  const schlussText = (schluss as { text: string }).text;
  if (istMassstabsbestimmung(task)) {
    const zahl = formatRatGerman(toBig(task));
    expect(schlussText).toContain(params(task)['antwortform'] === '?:1' ? `${zahl} : 1` : `1 : ${zahl}`);
  } else {
    const wert = formatRatGerman(toBig(task));
    // Geldbeträge dürfen mit zwei Nachkommastellen stehen (7,40 €).
    const geld = `${wert.includes(',') ? wert.padEnd(wert.indexOf(',') + 3, '0') : `${wert},00`} €`;
    expect(schlussText.includes(`${wert} ${einheit}`) || (einheit === '€' && schlussText.includes(geld)), schlussText).toBe(true);
  }
}

function bdivRat(a: BigRat, b: BigRat): BigRat {
  return { n: a.n * b.d, d: a.d * b.n };
}

function checkNumericAnswer(task: MathTask): void {
  const p = params(task);
  const einheit = answerUnit(task, p);
  expect(task.answerType).toBe('number');
  expect(task.choices).toBeNull();
  expect(task.expectedChoiceId).toBeNull();
  const ref = referenceQuantityExpected(task.generatorId, p);
  expect(beq(ref, toBig(task)), 'unabhängige Referenz weicht ab').toBe(true);
  // Antwortform: ganzzahlige Ergebnisse strikt als ganze Zahl, sonst ohne Formzwang.
  expect(task.requiredForm).toBe(task.expected.d === 1 ? 'integer' : 'any');
  // Das erwartete Ergebnis ist als endliche Dezimalzahl darstellbar und akzeptierbar.
  const angezeigt = formatRatGerman(toBig(task));
  expect(angezeigt).toMatch(/^\d+(,\d+)?$/);
  expect(task.expected.n).toBeGreaterThan(0);
  const richtig = validateAnswer(angezeigt, 'number', task.expected, task.requiredForm, null);
  expect(richtig.state, `richtige Eingabe ${angezeigt} ${einheit} abgelehnt`).toBe('correct');
  const falsch = validateAnswer(angezeigt.replace(/\d$/, (d) => String((Number(d) + 1) % 10)), 'number', task.expected, task.requiredForm, null);
  if (falsch.state !== 'invalid_input') {
    expect(falsch.state, 'falscher Wert muss incorrect sein').toBe('incorrect');
  }
  for (const einheitVonTask of [einheit]) {
    expect(getUnit(einheitVonTask).symbol).toBe(einheitVonTask);
  }
}

function checkChoice(task: MathTask): void {
  const p = params(task);
  expect(task.answerType).toBe('single_choice');
  expect(task.requiredForm).toBe('any');
  expect(task.targetDenominator).toBeNull();
  const choices = task.choices;
  expect(choices).not.toBeNull();
  const list = choices as NonNullable<MathTask['choices']>;
  expect(list.length).toBe(4);
  expect(new Set(list.map((c) => c.id))).toEqual(new Set(['A', 'B', 'C', 'D']));
  expect(new Set(list.map((c) => c.text)).size).toBe(4);
  for (const choice of list) {
    expect(choice.text.length).toBeGreaterThan(0);
    expect(choice.text.trim()).toBe(choice.text);
  }
  const correct = referenceChoiceText(task.generatorId, p);
  const richtigeOptionen = list.filter((choice) => choice.text === correct);
  expect(richtigeOptionen, `genau eine richtige Option erwartet: ${correct}`).toHaveLength(1);
  const richtige = richtigeOptionen[0] as { id: string; text: string };
  expect(task.expectedChoiceId).toBe(richtige.id);
  const index = list.findIndex((choice) => choice.id === richtige.id);
  expect(task.expected.n).toBe(index);
  expect(task.expected.d).toBe(1);

  const expectedChoiceId = task.expectedChoiceId as string;
  expect(validateChoiceAnswer(expectedChoiceId, list, expectedChoiceId).state).toBe('correct');
  for (const choice of list) {
    if (choice.id !== expectedChoiceId) {
      expect(validateChoiceAnswer(choice.id, list, expectedChoiceId).state).toBe('incorrect');
    }
  }
  for (const unbekannt of ['', 'E', 'a', 'A ', '1']) {
    if (list.some((choice) => choice.id === unbekannt)) {
      continue;
    }
    expect(validateChoiceAnswer(unbekannt, list, expectedChoiceId).state).toBe('invalid_input');
  }
  expect(() => validateAnswer('A', 'single_choice', fromInteger(0), 'any', null)).toThrow();
}

/** Varianten- und familienspezifische Grenzen. */
function checkFamilyLimits(task: MathTask): void {
  const p = params(task);
  expect(task.grade).toBe(5);
  expect(task.topicId).toBe(TOPIC);
  switch (task.generatorId) {
    case 'M05-GRO-01':
      expect(task.promptFormula).toBeNull();
      expect(task.figure).toBeNull();
      if (task.variant === 'einheit-waehlen') {
        const optionen = p['optionen'] as string[];
        const einheit = String(p['einheit']);
        expect(optionen).toContain(einheit);
        const art = refUnit(einheit).kind;
        const gleicheArt = optionen.filter((symbol) => refUnit(symbol).kind === art);
        // Ablenker sind zuerst die anderen Einheiten derselben Größenart (AN-E4).
        const vorhanden = unitsOf(getUnit(einheit).kind).length;
        expect(gleicheArt).toHaveLength(Math.min(4, vorhanden));
      }
      if (task.variant === 'plausibel-*' || task.variant.startsWith('plausibel-')) {
        const einheit = String(p['einheit']);
        const optionen = p['optionen'] as string[];
        for (const option of optionen) {
          expect(option.endsWith(` ${einheit}`)).toBe(true);
        }
        const werte = optionen.map((option) => option.slice(0, option.length - einheit.length - 1));
        expect(new Set(werte).size).toBe(werte.length);
      }
      if (task.difficulty === 3) {
        const angaben = (p['angaben'] as { n: number; d: number }[]).map((value) => refRational(value));
        const einheiten = p['einheiten'] as string[];
        expect(angaben).toHaveLength(4);
        const basis = angaben.map((wert, index) => refConvert(wert, einheiten[index] as string, einheiten[0] as string));
        const texte = basis.map((wert) => `${wert.n}/${wert.d}`);
        expect(new Set(texte).size).toBe(4);
      }
      break;
    case 'M05-GRO-02': {
      const von = typeof p['von'] === 'string' ? p['von'] : String(p['gross']);
      const nach = String(p['nach'] ?? p['klein']);
      expect(refUnit(von).kind).toBe(refUnit(nach).kind);
      if (p['ganz'] === undefined) {
        expect(von).not.toBe(nach);
      }
      if (task.difficulty === 1) {
        expect(task.expected.d).toBe(1);
        const wert = refRational(p['wert']);
        expect(wert.d).toBe(1n);
        // ganzzahlige Umrechnung: Produkt bzw. Quotient exakt
        expect(beq(refConvert(wert, von, nach), toBig(task))).toBe(true);
      }
      if (task.variant === 'alltagsbruch') {
        const zaehler = BigInt(Number(p['zaehler']));
        const nenner = BigInt(Number(p['nenner']));
        expect([2n, 4n, 5n]).toContain(nenner);
        expect(zaehler > 0n && zaehler < nenner).toBe(true);
      }
      if (task.variant === 'kommaschreibweise') {
        const hatKomma =
          (p['wert'] !== undefined && refRational(p['wert']).d !== 1n) || task.expected.d !== 1;
        expect(hatKomma).toBe(true);
      }
      if (task.variant === 'gemischte-einheiten') {
        const ganz = BigInt(Number(p['ganz']));
        const rest = BigInt(Number(p['rest']));
        expect(ganz > 0n).toBe(true);
        const faktor = BigInt(getUnit(String(p['gross'])).factor / getUnit(String(p['klein'])).factor);
        expect(rest > 0n && rest < faktor).toBe(true);
        expect(beq(toBig(task), { n: ganz * faktor + rest, d: 1n })).toBe(true);
      }
      if (task.variant === 'sachkontext') {
        expect(task.prompt).toMatch(/Wie viel|Wie lang|Wie lange/);
        expect(task.promptFormula).toBeNull();
      }
      break;
    }
    case 'M05-GRO-03': {
      expect(task.expected.n).toBeGreaterThan(0);
      if (task.difficulty === 1) {
        const art = String(p['art']);
        const einheit = String(p['einheit']);
        const operanden = (p['operanden'] as unknown[]).map((value) => refRational(value));
        if (art === 'summe' || art === 'differenz') {
          expect(operanden).toHaveLength(2);
          for (const operand of operanden) expect(operand.n > 0n).toBe(true);
          const [a, b] = operanden as [BigRat, BigRat];
          if (art === 'differenz') expect(a.n * b.d > b.n * a.d).toBe(true);
        }
        if (art === 'vielfaches') {
          const faktor = BigInt(Number(p['faktor']));
          expect(faktor >= 2n).toBe(true);
          expect(beq(toBig(task), { n: (operanden[0] as BigRat).n * faktor, d: (operanden[0] as BigRat).d })).toBe(true);
        }
        if (art === 'teilung') {
          const divisor = BigInt(Number(p['divisor']));
          expect(divisor >= 2n).toBe(true);
          expect(beq({ n: toBig(task).n * divisor, d: toBig(task).d }, operanden[0] as BigRat)).toBe(true);
        }
        if (typeof p['faktor'] === 'string' || typeof p['divisor'] === 'number') {
          expect(refUnit(einheit).kind).toBeTruthy();
        }
      }
      if (task.difficulty === 2) {
        const gross = String(p['gross']);
        const klein = String(p['klein']);
        expect(refUnit(gross).factor > refUnit(klein).factor).toBe(true);
        const ziel = String(p['ziel']);
        expect([gross, klein]).toContain(ziel);
        const rechtes = refConvert(bmake(BigInt(Number(p['b'])), 1n), klein, ziel);
        expect(rechtes.n > 0n).toBe(true);
      }
      if (task.difficulty === 3) {
        const gross = String(p['gross']);
        const klein = String(p['klein']);
        expect(refUnit(gross).kind).toBe(refUnit(klein).kind);
        if (task.variant === 'tabelle') {
          const figure = task.figure;
          expect(figure?.kind).toBe('tabelle');
          if (figure && figure.kind === 'tabelle') {
            const anzahlen = p['anzahlen'] as number[];
            expect(figure.zeilen).toHaveLength(anzahlen.length);
            expect(figure.spalten).toHaveLength(3);
            for (const zeile of figure.zeilen) {
              expect(zeile).toHaveLength(3);
            }
          }
          expect(task.promptFormula).toBeNull();
        } else {
          expect(task.figure).toBeNull();
        }
      }
      break;
    }
    case 'M05-GRO-04': {
      const aufgabe = String(p['aufgabe']);
      expect(task.expected.n).toBeGreaterThan(0);
      if (aufgabe === 'vergroesserung') {
        const massstab = BigInt(Number(p['massstab']));
        expect(massstab >= 2n).toBe(true);
        expect(task.prompt).toContain(`${massstab} : 1`);
      } else if (aufgabe === 'massstab-vergroesserung') {
        expect(p['antwortform']).toBe('?:1');
        expect(task.prompt).toContain('? : 1');
        expect(task.promptFormula).toContain('? : 1');
        expect(task.expected.d).toBe(1);
        expect(task.expected.n).toBeGreaterThanOrEqual(2);
        // Zeichnung ist länger als das Original; Antwort = Zeichnungslänge : wirkliche Länge
        expect(beq(toBig(task), bmake(BigInt(Number(p['zeichnung'])), BigInt(Number(p['wirklich'])))) ).toBe(true);
      } else if (aufgabe === 'massstab-bestimmen') {
        expect(p['antwortform']).toBe('1:?');
        expect(task.prompt).toContain('1 : ?');
        expect(task.promptFormula).toContain('1 : ');
        expect(task.expected.d).toBe(1);
        const wirklich = refConvert(bmake(BigInt(Number(p['wirklich'])), 1n), String(p['einheitWirklich']), 'cm');
        const massstab = toBig(task);
        expect(beq(wirklich, { n: massstab.n * BigInt(Number(p['zeichnung'])), d: massstab.d })).toBe(true);
      } else {
        expect(task.prompt).toContain(`1 : ${String(p['massstab'])}`);
        expect(task.promptFormula).toContain(`1 : ${String(p['massstab'])}`);
      }
      if (task.difficulty === 1) {
        expect(task.expected.d).toBe(1);
        expect(String(p['einheit'])).toBe('cm');
      }
      break;
    }
    case 'M05-GRO-05': {
      const menge1 = BigInt(Number(p['menge1']));
      const menge2 = BigInt(Number(p['menge2']));
      expect(menge1 >= 2n).toBe(true);
      expect(menge2 >= 2n).toBe(true);
      expect(task.expected.n).toBeGreaterThan(0);
      const wert1 = refRational(p['wert1']);
      if (task.difficulty === 1) {
        expect(wert1.d).toBe(1n);
        expect(wert1.n % menge1).toBe(0n);
        expect(task.expected.d).toBe(1);
        expect(menge2).not.toBe(menge1);
        expect(task.variant).toBe(menge2 > menge1 ? 'vervielfachen' : 'teilen');
      }
      if (task.difficulty === 3 && task.variant === 'dreisatz-tabelle') {
        const menge3 = BigInt(Number(p['menge3']));
        expect(menge3 > 0n).toBe(true);
        expect(task.figure?.kind).toBe('tabelle');
        // Plausibilitätskontrolle wird im Aufgabentext nicht vorweggenommen.
        expect(task.prompt).not.toContain('Plausibilität');
      }
      expect(task.prompt).toContain('Gib das Ergebnis in');
      expect(wert1.n > 0n).toBe(true);
      break;
    }
    default:
      throw new Error(`Unbekannte Familie: ${task.generatorId}`);
  }
}

function checkTask(task: MathTask, generatorId: string, level: 1 | 2 | 3, seed: string): void {
  expect(task.generatorId).toBe(generatorId);
  expect(task.difficulty).toBe(level);
  expect(task.seed).toBe(seed);
  expect(task.profile).toBe('alle');
  expect(task.calculatorAllowed).toBe(false);
  expect(task.fingerprint).toMatch(/^[0-9A-F]{16}$/);
  expect(task.prompt.length).toBeGreaterThan(9);
  expect(task.hint1.text.length).toBeGreaterThan(20);
  expect(task.hint2.text.length).toBeGreaterThan(20);
  expect(task.hint1.text).not.toBe(task.hint2.text);
  expect(task.solution.length).toBeGreaterThan(0);

  expect(JSON.parse(JSON.stringify(task))).toEqual(task);
  expect(generateTask(generatorId, level, seed)).toEqual(task);

  checkTexts(task);
  checkFamilyLimits(task);
  if (task.answerType === 'single_choice') {
    expect(referenceQuantityExpectedIsUnused(task)).toBe(true);
    checkChoice(task);
  } else {
    checkNumericAnswer(task);
    checkSolution(task);
  }
  // Fingerprint deckt den präsentierten Inhalt einschließlich der Antwortmöglichkeiten ab.
  const inhalt = {
    prompt: task.prompt,
    promptFormula: task.promptFormula,
    figure: task.figure,
    answerType: task.answerType,
    requiredForm: task.requiredForm,
    targetDenominator: task.targetDenominator,
    choices: task.choices === null ? null : task.choices.map((choice) => choice.text),
  };
  expect(taskFingerprint(inhalt)).toBe(task.fingerprint);
  expect(canonicalContentJson(inhalt)).toContain(task.prompt);
}

function referenceQuantityExpectedIsUnused(task: MathTask): boolean {
  expect(() => referenceQuantityExpected(task.generatorId, params(task))).toThrow();
  return true;
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('Registry der Größen-Familien', () => {
  it('enthält die fünf Größen-Familien zusätzlich zu den bestehenden fünf', () => {
    const ids = generators.map((g) => g.generatorId);
    for (const id of GRO_FAMILY_IDS) {
      expect(ids).toContain(id);
    }
    expect(ids.slice(0, 10)).toHaveLength(10);
    for (const g of generators.filter((eintrag) => eintrag.generatorId.startsWith('M05-GRO'))) {
      expect(g.topicId).toBe(TOPIC);
      expect(g.grade).toBe(5);
    }
  });
});

describe('Generatorprüfungen Größen (5 × 3 × 1000 = 15000)', () => {
  for (const generatorId of GRO_FAMILY_IDS) {
    for (const level of LEVELS) {
      it(`${generatorId} Stufe ${level}: ${INSTANCES} Instanzen, alle Varianten treten auf`, () => {
        const seen = new Map<string, number>();
        const fingerprints = new Set<string>();
        for (let i = 0; i < INSTANCES; i++) {
          const seed = canonicalSeed(generatorId, level, i);
          const task = generateTask(generatorId, level, seed);
          checkTask(task, generatorId, level, seed);
          seen.set(task.variant, (seen.get(task.variant) ?? 0) + 1);
          fingerprints.add(task.fingerprint);
        }
        const erwartet = (EXPECTED_VARIANTS[generatorId] as Record<number, string[]>)[level] as string[];
        expect([...seen.keys()].sort()).toEqual([...erwartet].sort());
        for (const haeufigkeit of seen.values()) {
          expect(haeufigkeit).toBeGreaterThan(20);
        }
        const minimum = generatorId === 'M05-GRO-04' ? 60 : 200;
        expect(fingerprints.size).toBeGreaterThan(minimum);
      });
    }
  }
});

describe('Amtliche Umrechnungszahlen (Grundlegende Inhalte 5, S. 6–7)', () => {
  const faelle: [string, string, number][] = [
    ['€', 'ct', 100],
    ['h', 'min', 60],
    ['min', 's', 60],
    ['d', 'h', 24],
    ['t', 'kg', 1000],
    ['kg', 'g', 1000],
    ['g', 'mg', 1000],
    ['km', 'm', 1000],
    ['m', 'dm', 10],
    ['m', 'cm', 100],
    ['m', 'mm', 1000],
    ['dm', 'cm', 10],
    ['cm', 'mm', 10],
    ['hℓ', 'ℓ', 100],
    ['ℓ', 'mℓ', 1000],
  ];

  it('Produkttabelle und unabhängige Referenz stimmen mit den amtlichen Zahlen überein', () => {
    for (const [von, nach, faktor] of faelle) {
      expect(convertQuantity(fromInteger(1), von, nach)).toEqual({ n: faktor, d: 1 });
      expect(refConvert(bmake(1n, 1n), von, nach)).toEqual(bmake(BigInt(faktor), 1n));
    }
  });

  it('amtliche Beispiele aus den Grundlegenden Inhalten 5 werden exakt abgebildet', () => {
    const beispiele: [string, string, { n: number; d: number }, { n: number; d: number }][] = [
      ['€', 'ct', { n: 323, d: 100 }, { n: 323, d: 1 }],
      ['ct', '€', { n: 6721, d: 1 }, { n: 6721, d: 100 }],
      ['h', 'min', { n: 3, d: 4 }, { n: 45, d: 1 }],
      ['min', 's', { n: 1, d: 2 }, { n: 30, d: 1 }],
      ['h', 'd', { n: 72, d: 1 }, { n: 3, d: 1 }],
      ['t', 'kg', { n: 1, d: 4 }, { n: 250, d: 1 }],
      ['kg', 'g', { n: 3, d: 2 }, { n: 1500, d: 1 }],
      ['cm', 'dm', { n: 450, d: 1 }, { n: 45, d: 1 }],
      ['km', 'cm', { n: 3, d: 1 }, { n: 300000, d: 1 }],
      ['m', 'cm', { n: 135, d: 100 }, { n: 135, d: 1 }],
      ['cm', 'm', { n: 50, d: 1 }, { n: 1, d: 2 }],
      ['ℓ', 'mℓ', { n: 1, d: 2 }, { n: 500, d: 1 }],
      ['hℓ', 'ℓ', { n: 25, d: 1 }, { n: 2500, d: 1 }],
      ['ℓ', 'mℓ', { n: 3, d: 4 }, { n: 750, d: 1 }],
    ];
    for (const [von, nach, wert, erwartet] of beispiele) {
      expect(convertQuantity(makeRational(wert.n, wert.d), von, nach)).toEqual(erwartet);
    }
  });

  it('nichtdezimale Zeitfaktoren werden nicht mit Dezimalfaktoren verwechselt', () => {
    // 1,5 h sind 90 min (nicht 150 min); 2,30 € sind 230 ct (nicht 203 ct).
    expect(convertQuantity(makeRational(15, 10), 'h', 'min')).toEqual({ n: 90, d: 1 });
    expect(convertQuantity(makeRational(230, 100), '€', 'ct')).toEqual({ n: 230, d: 1 });
    expect(convertQuantity(makeRational(90, 1), 'min', 'h')).toEqual({ n: 3, d: 2 });
    expect(convertQuantity(fromInteger(100), 'min', 'h')).toEqual({ n: 5, d: 3 });
  });
});

describe('Single-Choice-Vertrag (M05-GRO-01)', () => {
  it('Fingerprint hängt von den präsentierten Optionen ab, nicht von der ID der richtigen Antwort', () => {
    const basis = {
      prompt: 'Welche Maßeinheit passt?',
      promptFormula: null,
      figure: null,
      answerType: 'single_choice',
      requiredForm: 'any',
      targetDenominator: null,
    };
    const a = taskFingerprint({ ...basis, choices: ['kg', 'km', 'min', 'ℓ'] });
    const b = taskFingerprint({ ...basis, choices: ['kg', 'km', 'min', 'ℓ'] });
    const reihenfolge = taskFingerprint({ ...basis, choices: ['km', 'kg', 'min', 'ℓ'] });
    const inhalt = taskFingerprint({ ...basis, choices: ['kg', 'km', 'min', 'hℓ'] });
    expect(a).toBe(b);
    expect(a).not.toBe(reihenfolge);
    expect(a).not.toBe(inhalt);
    expect(taskFingerprint({ ...basis, choices: null })).not.toBe(a);
  });

  it('die richtige Option wird über die ID gefunden, nicht über den Text', () => {
    const task = generateTask('M05-GRO-01', 1, 'choice/1');
    const choices = task.choices as NonNullable<MathTask['choices']>;
    const expectedChoiceId = task.expectedChoiceId as string;
    const richtig = choices.find((choice) => choice.id === expectedChoiceId);
    expect(richtig).toBeDefined();
    expect(validateChoiceAnswer(expectedChoiceId, choices, expectedChoiceId).state).toBe('correct');
    expect(validateChoiceAnswer('Z', choices, expectedChoiceId).state).toBe('invalid_input');
    expect(validateChoiceAnswer('', choices, expectedChoiceId).state).toBe('invalid_input');
  });

  it('alle Stufen liefern vier eindeutige Optionen mit stabilen IDs', () => {
    for (const level of LEVELS) {
      for (let i = 0; i < INSTANCES; i++) {
        const task = generateTask('M05-GRO-01', level, `choice/${i}`);
        const choices = task.choices as NonNullable<MathTask['choices']>;
        expect(choices.map((choice) => choice.id)).toEqual(['A', 'B', 'C', 'D']);
        expect(new Set(choices.map((choice) => choice.text)).size).toBe(choices.length);
      }
    }
  });
});

describe('Determinismus und Varianz der Antwortmöglichkeiten', () => {
  it('die Präsentationsreihenfolge variiert über die Seeds, bleibt aber deterministisch', () => {
    const positionen = new Set<number>();
    for (let i = 0; i < 200; i++) {
      const task = generateTask('M05-GRO-01', 1, `order/${i}`);
      positionen.add(task.expected.n);
      expect(generateTask('M05-GRO-01', 1, `order/${i}`)).toEqual(task);
    }
    expect(positionen.size).toBeGreaterThan(1);
  });
});

describe('Grenzen und Sonderfälle der Größen-Familien', () => {
  const sample = (generatorId: string, level: 1 | 2 | 3, prefix = 'cover'): MathTask[] =>
    Array.from({ length: INSTANCES }, (_, i) => generateTask(generatorId, level, `${prefix}/${i}`));

  it('M05-GRO-02 deckt alle fünf Größenarten und beide Richtungen ab', () => {
    const arten = new Set<string>();
    let kleiner = 0;
    let groesser = 0;
    for (const task of sample('M05-GRO-02', 1)) {
      const p = params(task);
      arten.add(String(p['groesse']));
      if (task.variant === 'umrechnung-kleinere-einheit') kleiner++;
      if (task.variant === 'umrechnung-groessere-einheit') groesser++;
    }
    expect([...arten].sort()).toEqual(['geld', 'hohlmass', 'laenge', 'masse', 'zeit']);
    expect(kleiner).toBeGreaterThan(300);
    expect(groesser).toBeGreaterThan(300);
  });

  it('M05-GRO-02 Stufe 1 liefert ausschließlich ganzzahlige Ergebnisse', () => {
    for (const task of sample('M05-GRO-02', 1)) {
      expect(task.expected.d).toBe(1);
      expect(task.requiredForm).toBe('integer');
    }
  });

  it('M05-GRO-02 Stufe 2 enthält Kommaschreibweise und Alltagsbrüche', () => {
    const tasks = sample('M05-GRO-02', 2);
    const bruch = tasks.filter((task) => task.variant === 'alltagsbruch');
    const komma = tasks.filter((task) => task.variant === 'kommaschreibweise');
    expect(bruch.length).toBeGreaterThan(300);
    expect(komma.length).toBeGreaterThan(300);
    expect(new Set(bruch.map((task) => params(task)['nenner'])).size).toBe(3);
    expect(tasks.some((task) => task.promptFormula?.includes('\\tfrac'))).toBe(true);
  });

  it('M05-GRO-03 verrechnet nur gleichartige Größen und liefert positive Werte', () => {
    for (const level of LEVELS) {
      for (const task of sample('M05-GRO-03', level)) {
        expect(task.expected.n).toBeGreaterThan(0);
        const p = params(task);
        const einheit = answerUnit(task, p);
        expect(refUnit(einheit).kind).toBeTruthy();
      }
    }
  });

  it('M05-GRO-03 Stufe 2 stellt immer gleiche Einheiten her', () => {
    for (const task of sample('M05-GRO-03', 2)) {
      const p = params(task);
      const gross = String(p['gross']);
      const klein = String(p['klein']);
      expect(gross).not.toBe(klein);
      expect(getUnit(gross).factor).toBeGreaterThan(getUnit(klein).factor);
      expect([gross, klein]).toContain(String(p['ziel']));
    }
  });

  it('M05-GRO-04 bestimmt den Maßstab in der Form 1 : ? und nutzt keine Flächenmaßstäbe', () => {
    const tasks = sample('M05-GRO-04', 2);
    const bestimmung = tasks.filter((task) => task.variant === 'massstab-bestimmen');
    expect(bestimmung.length).toBeGreaterThan(200);
    for (const task of bestimmung) {
      expect(task.prompt).toContain('1 : ?');
      expect(task.expected.d).toBe(1);
    }
    for (const level of LEVELS) {
      for (const task of sample('M05-GRO-04', level)) {
        expect(task.prompt).not.toMatch(/Fläche|Volumen|cm²|m²/);
      }
    }
  });

  it('M05-GRO-04 Stufe 1 hält beide Längen in derselben Einheit', () => {
    for (const task of sample('M05-GRO-04', 1)) {
      expect(params(task)['einheit']).toBe('cm');
      expect(task.prompt).toContain('Zentimetern (cm)');
    }
  });

  it('M05-GRO-05 hält direkte Proportionalität ein und liefert ganzzahlige Stufe-1-Werte', () => {
    for (const task of sample('M05-GRO-05', 1)) {
      const p = params(task);
      const wert1 = refRational(p['wert1']);
      const menge1 = BigInt(Number(p['menge1']));
      expect(wert1.d).toBe(1n);
      expect(wert1.n % menge1).toBe(0n);
      const einheit = String(p['einheit']);
      expect(refConvert(wert1, einheit, einheit)).toEqual(wert1);
    }
    for (const level of LEVELS) {
      for (const task of sample('M05-GRO-05', level)) {
        const p = params(task);
        const menge1 = bmake(BigInt(Number(p['menge1'])), 1n);
        const menge2 = bmake(BigInt(Number(p['menge3'] ?? p['menge2'])), 1n);
        const wert1 = refRational(p['wert1']);
        const einheit = String(p['einheit']);
        const ziel = typeof p['ziel'] === 'string' ? String(p['ziel']) : einheit;
        const erwartet = refConvert(div0(wert1, menge1, menge2), einheit, ziel);
        expect(beq(erwartet, toBig(task))).toBe(true);
      }
    }
  });

  it('M05-GRO-05 nennt das Dreisatzschema und keine indirekte Proportionalität', () => {
    for (const level of LEVELS) {
      for (const task of sample('M05-GRO-05', level)) {
        for (const text of allTexts(task)) {
          expect(text).not.toMatch(/indirekt|umgekehrt proportional|Prozent/);
        }
        if (task.variant === 'dreisatz-tabelle') {
          continue;
        }
        const zeilen = task.solution.filter((step) => (step.formula ?? '').includes('\\widehat{=}'));
        expect(zeilen.length).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('M05-GRO-01 Stufe 2 deckt alle fünf Größenarten ab', () => {
    const arten = new Set(sample('M05-GRO-01', 2).map((task) => task.variant.replace('plausibel-', '')));
    expect([...arten].sort()).toEqual(['geld', 'hohlmass', 'laenge', 'masse', 'zeit']);
  });
});

/** Kleine Hilfe: (wert / menge1) * menge2 exakt. */
function div0(wert: BigRat, menge1: BigRat, menge2: BigRat): BigRat {
  return { n: wert.n * menge2.n * menge1.d, d: wert.d * menge1.n * menge2.d };
}

describe('Aufgabenvertrag: neue Felder', () => {
  it('numerische Familien setzen choices und expectedChoiceId auf null', () => {
    for (const task of [
      generateTask('M05-GRO-02', 1, 'feld/1'),
      generateTask('M05-GRO-03', 2, 'feld/2'),
      generateTask('M05-GRO-04', 3, 'feld/3'),
      generateTask('M05-GRO-05', 1, 'feld/4'),
    ]) {
      expect(task.choices).toBeNull();
      expect(task.expectedChoiceId).toBeNull();
    }
  });

  it('Tabellen sind JSON-kompatibel und ohne Renderer', () => {
    const tabellen = [
      ...Array.from({ length: 50 }, (_, i) => generateTask('M05-GRO-03', 3, `tab/${i}`)),
      ...Array.from({ length: 50 }, (_, i) => generateTask('M05-GRO-05', 3, `tab/${i}`)),
    ].filter((task) => task.figure !== null);
    expect(tabellen.length).toBeGreaterThan(20);
    for (const task of tabellen) {
      const figure = task.figure;
      if (figure === null || figure.kind !== 'tabelle') {
        continue;
      }
      expect(figure.spalten.length).toBeGreaterThan(0);
      for (const zeile of figure.zeilen) {
        expect(zeile).toHaveLength(figure.spalten.length);
        for (const zelle of zeile) {
          expect(typeof zelle).toBe('string');
          expect(zelle.length).toBeGreaterThan(0);
        }
      }
      expect(JSON.parse(JSON.stringify(figure))).toEqual(figure);
    }
  });
});

describe('Referenzprüfer erkennt Fehler (Sensitivität)', () => {
  it('erkennt falsche Gleichungsketten und falsche Einheiten', () => {
    expect(() => checkQuantityChain('2\\ \\text{kg} = 2500\\ \\text{g}')).toThrow();
    expect(() => checkQuantityChain('2\\ \\text{kg} = 2000\\ \\text{g}')).not.toThrow();
    expect(() => checkQuantityChain('1\\ \\text{kg} = 100\\ \\text{cm}')).toThrow();
    expect(() => checkQuantityChain('1\\ \\text{h} = 60\\ \\text{min}')).not.toThrow();
    expect(() => checkQuantityChain('1\\ \\text{h} = 100\\ \\text{min}')).toThrow();
    expect(() => checkQuantityChain('2\\ \\text{kg} + 300\\ \\text{g} = 2{,}3\\ \\text{kg}')).not.toThrow();
    expect(() => checkQuantityChain('2\\ \\text{kg} + 300\\ \\text{g} = 2{,}03\\ \\text{kg}')).toThrow();
    expect(() => checkQuantityChain('100000\\ \\text{cm} : 4\\ \\text{cm} = 25000')).not.toThrow();
    expect(() => checkQuantityChain('100000\\ \\text{cm} : 4\\ \\text{cm} = 24000')).toThrow();
    expect(() => checkQuantityChain('\\tfrac{3}{4}\\ \\ell = 750\\ \\text{m}\\ell')).not.toThrow();
    expect(() => checkQuantityChain('\\tfrac{3}{4}\\ \\ell = 700\\ \\text{m}\\ell')).toThrow();
  });

  it('erkennt eine falsche Dreisatzzeile und ein falsches Verhältnis', () => {
    expect(dreisatzPair('6\\ \\text{Dosen} \\;\\widehat{=}\\; 18\\ \\text{€}').right.value).toEqual(bmake(1800n, 1n));
    expect(() => checkQuantityChain('6\\ \\text{Dosen} \\;\\widehat{=}\\; 18\\ \\text{€}')).toThrow();
    expect(() => dreisatzPair('6\\ \\text{Dosen} = 18\\ \\text{€}')).toThrow();
  });

  it('die unabhängige Referenz bildet die amtlichen Umrechnungen exakt ab', () => {
    expect(refConvert(bmake(1n, 1n), 'h', 'min')).toEqual(bmake(60n, 1n));
    expect(refConvert(bmake(1n, 1n), '€', 'ct')).toEqual(bmake(100n, 1n));
    expect(refConvert(bmake(3n, 1n), 'km', 'cm')).toEqual(bmake(300000n, 1n));
    expect(formatRatGerman(bmake(1n, 8n))).toBe('0,125');
    expect(formatRatGerman(bmake(57n, 4n))).toBe('14,25');
    expect(() => formatRatGerman(bmake(1n, 3n))).toThrow();
  });

  it('erkennt fehlerhafte Größenparameter der Referenz', () => {
    expect(() => referenceQuantityExpected('M05-GRO-03', { art: 'summe', operanden: [1, 2], einheit: 'kg' })).not.toThrow();
    expect(() => refConvert(bmake(1n, 1n), 'kg', 'km')).toThrow();
    expect(() => refRational('keine Zahl')).toThrow();
  });
});
