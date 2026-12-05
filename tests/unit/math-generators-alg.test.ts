// Automatische Prüfungen P2.2.4 Teil A (Terme und Termumformungen):
// 2 Familien × 3 Stufen × 1000 Instanzen, unabh�ängige Referenz (tests/unit/algReference.ts,
// eigene BigInt-Arithmetik und ein eigener Ausdruckauswerter für lineare Terme).
//
// Geprüft: Termwerte und Vorzeichen, Rechenreihenfolge und Klammern, Wertetabellen,
// Termnormalisierung und Äquivalenz (strukturell, nie über einzelne Termwerte),
// Eindeutigkeit aller Antwortoptionen, Gegenbeispiele, Musterlösungen und
// Zwischenschritte (Gleichungsketten), öffentlicher Antwortvalidator,
// Determinismus, JSON-Rundlauf und Fingerprints, unveränderte bisherige Fingerprints.

import { describe, expect, it } from 'vitest';
import type { MathTask, TabelleFigure } from '../../src/math/types';
import { generators, generateTask, getGenerator } from '../../src/math/registry';
import { validateAnswer, validateChoiceAnswer } from '../../src/math/validation';
import { taskFingerprint } from '../../src/math/fingerprint';
import { makeRational } from '../../src/math/rational';
import { maszzahlText } from '../../src/math/units';
import {
  bEq,
  blin,
  bnorm,
  ersetzeTerme,
  linEq,
  linEqNumber,
  linSub,
  linWert,
  parseLin,
  pruefeGleichung,
  pruefeKette,
} from './algReference';

const ALG_IDS = ['M06-ALG-01', 'M06-ALG-02'] as const;
const LEVELS = [1, 2, 3] as const;
const INSTANCES = 1000;

const ERWARTETE_VARIANTEN: Record<string, Record<number, string[]>> = {
  'M06-ALG-01': {
    1: ['termwert-natuerlich', 'termwert-ganzzahl', 'term-zuordnung'],
    2: ['termwert-klammer', 'termwert-dezimal', 'sachkontext-kino', 'sachkontext-schwimmbad', 'sachkontext-fahrrad'],
    3: ['wertetabelle', 'darstellungswechsel', 'termwert-mehrfach', 'geometrie-zusammenhang'],
  },
  'M06-ALG-02': {
    1: ['zusammenfassen', 'rechengesetze-kommutativ-addition', 'rechengesetze-kommutativ-multiplikation', 'rechengesetze-assoziativ-addition', 'aequivalenz-einfach'],
    2: ['ausmultiplizieren', 'ausklammern', 'summanden-umformen'],
    3: ['rechengesetze-kombinieren', 'gegenbeispiel', 'fehler-erkennen'],
  },
};

/** Basis-Fingerprints vor P2.2.4 (aufgezeichnet gegen main, 337ba5d); müssen unverändert bleiben. */
const FINGERPRINT_BASIS: readonly (readonly [string, 1 | 2 | 3, string, string])[] = [
  ['M05-INT-01', 1, 'a', '2B7C4CC9D2DF8B61'],
  ['M05-INT-01', 2, 'b', 'A82E5A205D903320'],
  ['M05-INT-02', 3, 'c', 'D9C82FE951C8DEF2'],
  ['M06-FRAC-01', 1, 'd', 'B416619F1A64563E'],
  ['M06-FRAC-02', 3, 'e', 'BFAC26A2C7575875'],
  ['M05-GRO-01', 1, 'f', '772AC46B176A9161'],
  ['M05-GRO-01', 3, 'g', 'C98C389EFB01320B'],
  ['M05-GRO-05', 2, 'h', 'E2D0FA0E0DD38B9E'],
  ['M05-GEO-01', 1, 'i', 'EFC399FB18ABD171'],
  ['M06-GEO-06', 3, 'j', '4CB2E7CB032BD666'],
  ['M06-FRAC-02', 2, 'k', '770F61B0A50865BD'],
  ['M05-GRO-03', 2, 'l', '69BF1F952C1A0609'],
];

const zahl = (r: { n: number; d: number }): { n: bigint; d: bigint } => bnorm(BigInt(r.n), BigInt(r.d));
const num = (v: unknown): number => v as number;
const rat = (v: unknown): { n: number; d: number } => v as { n: number; d: number };

/** Sichtbarer Text: kein HTML, kein ASCII-Minus vor Ziffern, keine Schrägstrich-Brüche. */
function textHygiene(text: string): string[] {
  const probleme: string[] = [];
  if (text.includes('<') || text.includes('>')) {
    probleme.push(`HTML-Zeichen in „${text}“`);
  }
  if (/\d\s*-\s*\d/.test(text)) {
    probleme.push(`ASCII-Minus zwischen Zahlen in „${text}“`);
  }
  if (/\d\s*\/\s*\d/.test(text)) {
    probleme.push(`Schrägstrich-Bruch in Klartext „${text}“`);
  }
  return probleme;
}

/** Hinweise verraten nicht die Antwort (Ganzzahl-Ergebnisse mit Betrag ≥ 10). */
function hinweisVerrat(task: MathTask): string[] {
  const probleme: string[] = [];
  if (task.answerType === 'single_choice') {
    return probleme;
  }
  const e = task.expected;
  if (e.d === 1 && Math.abs(e.n) >= 10) {
    const muster = new RegExp(`(?<![0-9])${Math.abs(e.n)}(?![0-9])`);
    for (const hinweis of [task.hint1, task.hint2]) {
      if (muster.test(hinweis.text) || (hinweis.formula !== null && muster.test(hinweis.formula))) {
        probleme.push(`Hinweis nennt das Ergebnis ${e.n}`);
      }
    }
  }
  return probleme;
}

/** Musterlösung: alle Formelschritte sind korrekte Gleichungsketten. */
function pruefeLoesung(task: MathTask, ersetzt?: (formel: string) => string): string[] {
  const probleme: string[] = [];
  if (task.solution.length < 2) {
    probleme.push('Musterlösung mit weniger als zwei Schritten.');
  }
  for (const schritt of task.solution) {
    if (schritt.text.length === 0) {
      probleme.push('Leerer Lösungstext.');
    }
    if (schritt.formula === null) {
      continue;
    }
    const formel = ersetzt ? ersetzt(schritt.formula) : schritt.formula;
    probleme.push(...pruefeKette(formel).map((p) => `Lösungsschritt: ${p}`));
  }
  if (task.hint1.text.length === 0 || task.hint2.text.length === 0) {
    probleme.push('Leerer Hinweis.');
  }
  if (task.hint1.formula !== null || task.hint2.formula !== null) {
    probleme.push('Unerwartete Hinweisformel.');
  }
  return probleme;
}

/** Wertetabelle: genau eine gesuchte Zelle, keine doppelten Einsetzwerte, alle angegebenen Zellen stimmen. */
function pruefeWertetabelle(task: MathTask): string[] {
  const probleme: string[] = [];
  const params = task.params;
  if (params['art'] !== 'wertetabelle' && params['art'] !== 'darstellungswechsel') {
    return probleme;
  }
  const figur = task.figure as TabelleFigure;
  if (figur.kind !== 'tabelle') {
    probleme.push('Keine Tabellenabbildung.');
    return probleme;
  }
  const a = params['art'] === 'wertetabelle' ? num(params['a']) : num(params['preisProStueck']);
  const b = params['art'] === 'wertetabelle' ? num(params['b']) : num(params['grundpreis']);
  const gesuchtX = num(params['gesuchtX']);
  const xWerte = (params['xWerte'] as readonly number[]).map((v) => num(v));
  const euro = params['art'] === 'darstellungswechsel';
  const fragezeichen = figur.zeilen.flat().filter((z) => z === '?');
  if (fragezeichen.length !== 1) {
    probleme.push(`Erwartet genau eine gesuchte Zelle, gefunden: ${fragezeichen.length}`);
  }
  if (new Set(xWerte).size !== xWerte.length) {
    probleme.push('Doppelte Einsetzwerte.');
  }
  if (!xWerte.includes(gesuchtX)) {
    probleme.push('Gesuchter Einsetzwert fehlt in der Tabelle.');
  }
  for (let i = 0; i < figur.zeilen.length; i++) {
    const zeile = figur.zeilen[i] as readonly string[];
    if (Number(zeile[0]) !== xWerte[i]) {
      probleme.push(`Zeile ${i}: x-Wert passt nicht zu den Parametern.`);
    }
    if (zeile[1] === '?') {
      if (xWerte[i] !== gesuchtX) {
        probleme.push('Gesuchte Zelle an falscher Stelle.');
      }
      continue;
    }
    const erwartet = euro ? `${a * xWerte[i]! + b} €` : maszzahlText(makeRational(a * xWerte[i]! + b, 1));
    if (zeile[1] !== erwartet) {
      probleme.push(`Zelle (${i}|1): „${zeile[1]}“ ≠ „${erwartet}“`);
    }
  }
  return probleme;
}

/** Erwartungswert aus den Aufgabenparametern (unabhängige BigInt-Referenz). */
function referenzErwartet(task: MathTask): { n: bigint; d: bigint } {
  const p = task.params;
  switch (p['art']) {
    case 'termwert':
      return linWert(blin(num(p['a']), num(p['b'])), bnorm(BigInt(num(p['x'])), 1n));
    case 'termwert-klammer': {
      const x = num(p['x']);
      return linWert(blin(num(p['f']), num(p['f']) * num(p['c']) + num(p['b'])), bnorm(BigInt(x), 1n));
    }
    case 'termwert-dezimal':
      return linWert(
        { a: zahl(rat(p['a'])), b: bnorm(BigInt(num(p['b'])), 1n) },
        bnorm(BigInt(num(p['x'])), 1n),
      );
    case 'sachkontext':
      return linWert(blin(num(p['preisProStueck']), num(p['grundpreis'])), bnorm(BigInt(num(p['anzahl'])), 1n));
    case 'wertetabelle':
      return linWert(blin(num(p['a']), num(p['b'])), bnorm(BigInt(num(p['gesuchtX'])), 1n));
    case 'darstellungswechsel':
      return linWert(blin(num(p['preisProStueck']), num(p['grundpreis'])), bnorm(BigInt(num(p['gesuchtX'])), 1n));
    case 'termwert-mehrfach': {
      const f = num(p['f']);
      const c = num(p['c']);
      const g = num(p['g']);
      const b = num(p['b']);
      return linWert({ a: { n: BigInt(f + g), d: 1n }, b: bnorm(BigInt(f * c + b), 1n) }, bnorm(BigInt(num(p['x'])), 1n));
    }
    case 'geometrie-zusammenhang': {
      const c = num(p['c']);
      const f = num(p['f']);
      const x = num(p['x']);
      return bnorm(BigInt(2 * (x + c) + 2 * f), 1n);
    }
    default:
      throw new Error(`Unbekannte ALG-01-Art: ${String(p['art'])}`);
  }
}

/** Zielform eines ALG-02-Tasks aus den Parametern (unabhängige BigInt-Referenz). */
function referenzZiel(task: MathTask): { a: { n: bigint; d: bigint }; b: { n: bigint; d: bigint } } {
  const p = task.params;
  return {
    a: bnorm(BigInt(num(p['zielA'])), 1n),
    b: bnorm(BigInt(num(p['zielB'])), 1n),
  };
}

function pruefeInstanz(task: MathTask): string[] {
  const probleme: string[] = [];
  if (task.profile !== 'alle' || task.calculatorAllowed !== false || task.grade !== 6 || task.topicId !== 'RS-M6-LB5') {
    probleme.push('Kopfdaten (Profil/Taschenrechner/Jahrgang/Thema).');
  }
  probleme.push(...textHygiene(task.prompt));
  if (task.promptFormula !== null) {
    probleme.push(...textHygiene(task.promptFormula).filter((x) => x.includes('Schrägstrich')));
  }
  probleme.push(...hinweisVerrat(task));
  probleme.push(...pruefeLoesung(task));
  probleme.push(...pruefeWertetabelle(task));

  if (task.answerType === 'number') {
    const erwartet = referenzErwartet(task);
    const istGleich =
      bnorm(BigInt(task.expected.n), BigInt(task.expected.d)).n === erwartet.n &&
      bnorm(BigInt(task.expected.n), BigInt(task.expected.d)).d === erwartet.d;
    if (!istGleich) {
      probleme.push(`Erwartungswert ${task.expected.n}/${task.expected.d} ≠ Referenz ${erwartet.n}/${erwartet.d}`);
    }
    const integer = task.expected.d === 1;
    if (integer !== (task.requiredForm === 'integer')) {
      probleme.push(`requiredForm ${task.requiredForm} passt nicht zum Ergebnis.`);
    }
    const ok = validateAnswer(maszzahlText(task.expected), 'number', task.expected, task.requiredForm, null);
    if (ok.state !== 'correct') {
      probleme.push(`Validator lehnt richtige Antwort ab: ${ok.state}`);
    }
    const falsch = makeRational(task.expected.n + task.expected.d, task.expected.d);
    const schlecht = validateAnswer(maszzahlText(falsch), 'number', task.expected, task.requiredForm, null);
    if (schlecht.state === 'correct') {
      probleme.push('Validator akzeptiert falsche Antwort.');
    }
    if (integer && Math.abs(task.expected.n) > 0) {
      const dezimal = validateAnswer(`${task.expected.n},0`, 'number', task.expected, 'integer', null);
      if (dezimal.state !== 'needs_form') {
        probleme.push(`Ganzzahlform nicht erzwungen: ${dezimal.state}`);
      }
    }
  }
  return probleme;
}

function pruefeSingleChoice(task: MathTask): string[] {
  const probleme: string[] = [];
  if (task.choices === null || task.expectedChoiceId === null) {
    probleme.push('Keine Antwortmöglichkeiten.');
    return probleme;
  }
  if (task.choices.length !== 4) {
    probleme.push(`Erwartet 4 Antwortmöglichkeiten, gefunden ${task.choices.length}`);
  }
  const ids = task.choices.map((c) => c.id);
  if (new Set(ids).size !== ids.length) {
    probleme.push('Doppelte Antwort-IDs.');
  }
  const texte = task.choices.map((c) => c.text);
  if (new Set(texte).size !== texte.length) {
    probleme.push('Doppelte Antworttexte.');
  }
  for (const wahl of task.choices) {
    probleme.push(...textHygiene(wahl.text));
    if (wahl.formula !== undefined && wahl.formula !== null) {
      probleme.push(...textHygiene(wahl.formula).filter((x) => x.includes('Schrägstrich')));
    }
  }
  const index = Number(task.expected.n);
  if (task.choices[index] === undefined) {
    probleme.push('Erwarteter Index außerhalb der Optionen.');
  }
  if (task.choices[index]?.id !== task.expectedChoiceId) {
    probleme.push('expected-Index und expectedChoiceId stimmen nicht überein.');
  }
  const richtig = validateChoiceAnswer(task.expectedChoiceId, task.choices, task.expectedChoiceId);
  if (richtig.state !== 'correct') {
    probleme.push(`Validator lehnt richtige Antwort-ID ab: ${richtig.state}`);
  }
  const andere = task.choices.find((c) => c.id !== task.expectedChoiceId);
  if (andere && validateChoiceAnswer(andere.id, task.choices, task.expectedChoiceId).state !== 'incorrect') {
    probleme.push('Validator akzeptiert falsche Antwort-ID.');
  }
  if (validateChoiceAnswer('X9', task.choices, task.expectedChoiceId).state !== 'invalid_input') {
    probleme.push('Unbekannte Antwort-ID nicht als ungültig bewertet.');
  }
  return probleme;
}

/** Klartext und KaTeX-Formel einer Term-Option m\u00fcssen denselben Term zeigen (K06). */
function pruefeTextFormelTerm(wahl: { text: string; formula?: string | null }): string[] {
  if (wahl.formula === null || wahl.formula === undefined) {
    return [];
  }
  try {
    return linEq(parseLin(wahl.text), parseLin(wahl.formula))
      ? []
      : [`Klartext \u201e${wahl.text}\u201c und Formel \u201e${wahl.formula}\u201c sind nicht derselbe Term.`];
  } catch {
    return [`Term-Option nicht auswertbar: \u201e${wahl.text}\u201c / \u201e${wahl.formula}\u201c`];
  }
}

/** ALG-02: strukturelle Prüfung aller Optionen anhand der unabhängigen Referenz. */
function pruefeAlg02(task: MathTask): string[] {
  const probleme: string[] = [];
  const p = task.params;
  const art = String(p['art']);
  const choices = task.choices;
  if (choices === null || task.expectedChoiceId === null) {
    probleme.push('ALG-02 ohne Antwortmöglichkeiten.');
    return probleme;
  }
  for (const wahl of choices) {
    if (wahl.formula === undefined || wahl.formula === null) {
      probleme.push(`Antwort ${wahl.id} ohne mathematische Formel.`);
    }
  }
  let wahrheiten: boolean[];
  if (art === 'gegenbeispiel') {
    const t1 = blin(num(p['a1']), num(p['b1']));
    const t2 = blin(num(p['a2']), num(p['b2']));
    const xGleich = num(p['xGleich']);
    const xAnders = num(p['xAnders']);
    if (num(p['a1']) === num(p['a2'])) {
      probleme.push('Gegenbeispiel: gleiche Koeffizienten (Terme k\u00f6nnten \u00e4quivalent sein).');
    }
    if (xGleich === xAnders) {
      probleme.push('Gegenbeispiel: beide Belegungen identisch.');
    }
    const vG1 = linWert(t1, bnorm(BigInt(xGleich), 1n));
    const vG2 = linWert(t2, bnorm(BigInt(xGleich), 1n));
    if (!bEq(vG1, vG2) || !bEq(vG1, bnorm(BigInt(num(p['wertGleich'])), 1n))) {
      probleme.push('Behauptete Gleichstelle liefert nicht den behaupteten gleichen Termwert.');
    }
    const vA1 = linWert(t1, bnorm(BigInt(xAnders), 1n));
    const vA2 = linWert(t2, bnorm(BigInt(xAnders), 1n));
    if (bEq(vA1, vA2)) {
      probleme.push('Zweite Belegung liefert gleiche Termwerte (kein Gegenbeispiel).');
    }
    // Jede Option unabh\u00e4ngig bewerten: Belegung und Behauptung aus dem Klartext,
    // angegebene Termwerte in der Formel m\u00fcssen stimmen (Kettenpr\u00fcfung nach Ersetzung).
    const aussagenWahr = choices.map((wahl) => {
      const m = /F\u00fcr x = (\u2212?\d+) sind die Termwerte (gleich|verschieden)/.exec(wahl.text);
      if (m === null) {
        probleme.push(`Gegenbeispiel-Option ohne konkrete Belegung: \u201e${wahl.text}\u201c`);
        return false;
      }
      const z = Number((m[1] as string).replace('\u2212', '-'));
      const behauptetGleich = (m[2] as string) === 'gleich';
      const tatsaechlichGleich = bEq(linWert(t1, bnorm(BigInt(z), 1n)), linWert(t2, bnorm(BigInt(z), 1n)));
      probleme.push(
        ...pruefeKette(ersetzeTerme(wahl.formula as string, t1, t2)).map((x) => `Option ${wahl.id}: ${x}`),
      );
      return behauptetGleich === tatsaechlichGleich;
    });
    // Genau eine Option ist ein g\u00fcltiges Gegenbeispiel (wahre "verschieden"-Aussage).
    wahrheiten = choices.map((wahl, i) => (aussagenWahr[i] ?? false) && /verschieden/.test(wahl.text));
    const promptErsetzt = ersetzeTerme(task.promptFormula as string, t1, t2);
    probleme.push(
      ...pruefeKette(promptErsetzt).map((x) => `Angabe: ${x}`),
      ...pruefeLoesung(task, (f) => ersetzeTerme(f, t1, t2)),
    );
  } else if (art === 'rechengesetze') {
    wahrheiten = choices.map((wahl) => pruefeGleichung(wahl.formula as string));
    probleme.push(...pruefeLoesung(task));
  } else if (art === 'fehler-erkennen') {
    wahrheiten = choices.map((wahl) => pruefeGleichung(wahl.formula as string));
    if (pruefeGleichung(task.promptFormula as string)) {
      probleme.push('Die Schülerbehauptung ist richtig, obwohl die Aufgabe einen Fehler unterstellt.');
    }
    probleme.push(...pruefeLoesung(task));
  } else {
    // Term-Optionen: genau eine Option hat die Zielform.
    const ziel = referenzZiel(task);
    wahrheiten = choices.map((wahl) => linEq(parseLin(wahl.formula as string), ziel));
    if (!linEq(parseLin(task.promptFormula as string), ziel) && art !== 'aequivalenz-einfach') {
      probleme.push('Aufgabenformel hat nicht die Zielnormalform.');
    }
    const formen = choices.map((wahl) => parseLin(wahl.formula as string));
    for (const wahl of choices) {
      probleme.push(...pruefeTextFormelTerm(wahl));
    }
    for (let i = 0; i < formen.length; i++) {
      for (let j = i + 1; j < formen.length; j++) {
        if (linEq(formen[i] as never, formen[j] as never)) {
          probleme.push(`Optionen ${i} und ${j} sind äquivalente Doppelantworten.`);
        }
      }
    }
    probleme.push(...pruefeLoesung(task));
  }
  const richtige = wahrheiten.filter(Boolean).length;
  if (richtige !== 1) {
    probleme.push(`Erwartet genau eine richtige Option, gefunden: ${richtige}`);
  }
  const richtigIndex = wahrheiten.findIndex(Boolean);
  const richtigeId = choices[richtigIndex]?.id;
  if (richtigeId !== task.expectedChoiceId) {
    probleme.push(`Referenz-Richtige (${String(richtigeId)}) ≠ expectedChoiceId (${task.expectedChoiceId})`);
  }
  return probleme;
}

/** ALG-01 term-zuordnung: genau eine Option passt zur Beschreibung. */
function pruefeTermZuordnung(task: MathTask): string[] {
  const probleme: string[] = [];
  const p = task.params;
  const ziel = blin(num(p['a']), num(p['b']));
  const choices = task.choices;
  if (choices === null || task.expectedChoiceId === null) {
    probleme.push('term-zuordnung ohne Antwortmöglichkeiten.');
    return probleme;
  }
  const wahrheiten = choices.map((wahl) => linEq(parseLin(wahl.formula as string), ziel));
  if (wahrheiten.filter(Boolean).length !== 1) {
    probleme.push(`Erwartet genau einen passenden Term, gefunden: ${wahrheiten.filter(Boolean).length}`);
  }
  const index = wahrheiten.findIndex(Boolean);
  if (choices[index]?.id !== task.expectedChoiceId) {
    probleme.push('Passender Term nicht als richtige Antwort markiert.');
  }
  const formen = choices.map((wahl) => parseLin(wahl.formula as string));
  for (const wahl of choices) {
    probleme.push(...pruefeTextFormelTerm(wahl));
  }
  for (let i = 0; i < formen.length; i++) {
    for (let j = i + 1; j < formen.length; j++) {
      if (linEq(formen[i] as never, formen[j] as never)) {
        probleme.push(`Term-Optionen ${i} und ${j} sind äquivalente Doppelantworten.`);
      }
    }
  }
  return probleme;
}

describe('Registry der Terme-Familien', () => {
  it('enthält 22 Familien; ALG-01 und ALG-02 sind registriert (RS-M6-LB5, Jg. 6)', () => {
    expect(generators).toHaveLength(22);
    const ids = generators.map((g) => g.generatorId);
    expect(ids.slice(19, 21)).toEqual([...ALG_IDS]);
    for (const id of ALG_IDS) {
      const g = getGenerator(id);
      expect(g.topicId).toBe('RS-M6-LB5');
      expect(g.grade).toBe(6);
    }
  });

  it('bestehende Fingerprints sind unverändert (12 Basis-Seeds vor P2.2.4)', () => {
    for (const [id, level, seed, fingerprint] of FINGERPRINT_BASIS) {
      expect(generateTask(id, level, seed).fingerprint).toBe(fingerprint);
    }
  });
});

describe(`Generatorprüfungen Terme (2 × 3 × ${INSTANCES} = ${2 * 3 * INSTANCES})`, () => {
  for (const id of ALG_IDS) {
    for (const level of LEVELS) {
      it(`${id} Stufe ${level}: ${INSTANCES} Instanzen, Varianten, Referenz, Ketten, Validator, Determinismus`, () => {
        const gesehen = new Map<string, number>();
        const fingerprints = new Set<string>();
        const probleme: string[] = [];
        for (let i = 0; i < INSTANCES; i++) {
          const seed = `alg-${id}-L${level}-${i}`;
          const task = generateTask(id, level, seed);
          gesehen.set(task.variant, (gesehen.get(task.variant) ?? 0) + 1);
          fingerprints.add(task.fingerprint);
          if (task.generatorId !== id || task.difficulty !== level || task.seed !== seed) {
            probleme.push(`${seed}: Kopfdaten`);
          }
          const wieder = generateTask(id, level, seed);
          if (JSON.stringify(wieder) !== JSON.stringify(task)) {
            probleme.push(`${seed}: nicht deterministisch`);
          }
          if (JSON.stringify(JSON.parse(JSON.stringify(task))) !== JSON.stringify(task)) {
            probleme.push(`${seed}: nicht JSON-stabil`);
          }
          const fp = taskFingerprint({
            prompt: task.prompt,
            promptFormula: task.promptFormula,
            figure: task.figure,
            answerType: task.answerType,
            requiredForm: task.requiredForm,
            targetDenominator: task.targetDenominator,
            choices: task.choices,
          });
          if (fp !== task.fingerprint) {
            probleme.push(`${seed}: Fingerprint`);
          }
          if (id === 'M06-ALG-01') {
            probleme.push(...pruefeInstanz(task));
            if (task.variant === 'term-zuordnung') {
              probleme.push(...pruefeSingleChoice(task));
              probleme.push(...pruefeTermZuordnung(task));
            } else if (task.answerType !== 'number') {
              probleme.push(`${seed}: unerwarteter Antworttyp ${task.answerType}`);
            }
          } else {
            if (task.answerType !== 'single_choice') {
              probleme.push(`${seed}: ALG-02 muss Single Choice sein.`);
            }
            probleme.push(...pruefeSingleChoice(task));
            probleme.push(...pruefeAlg02(task));
          }
          if (probleme.length > 8) {
            break;
          }
        }
        expect(probleme.slice(0, 8)).toEqual([]);
        const erwartet = ERWARTETE_VARIANTEN[id] as Record<number, string[]>;
        expect([...gesehen.keys()].sort()).toEqual([...erwartet[level] as string[]].sort());
        for (const v of erwartet[level] as string[]) {
          expect(gesehen.get(v) ?? 0).toBeGreaterThanOrEqual(10);
        }
        expect(fingerprints.size).toBeGreaterThanOrEqual(100);
      }, 180_000);
    }
  }
});

// ---------------------------------------------------------------------------
// Unabhängige Referenzfälle aus dem Entwicklungsauftrag
// ---------------------------------------------------------------------------

describe('Referenzfälle Termwerte und Umformungen (unabhängige BigInt-Referenz)', () => {
  it('T(x) = 3x + 5 für x = 4 ergibt 17', () => {
    expect(linWert(parseLin('3x + 5'), bnorm(4n, 1n))).toEqual(bnorm(17n, 1n));
  });

  it('T(x) = 2 · (x − 4) + 5 für x = −3 ergibt −9 (Klammern und Vorzeichen)', () => {
    expect(linWert(parseLin('2 \\cdot (x - 4) + 5'), bnorm(-3n, 1n))).toEqual(bnorm(-9n, 1n));
  });

  it('T(x) = 1,5x − 2 ist linear mit Dezimalkoeffizient', () => {
    const lin = parseLin('1{,}5x - 2');
    expect(linEqNumber(lin, { n: 3, d: 2 }, { n: -2, d: 1 })).toBe(true);
    expect(linWert(lin, bnorm(4n, 1n))).toEqual(bnorm(4n, 1n));
  });

  it('3x + 5x = 8x und 4 · (x + 3) = 4x + 12 gelten strukturell', () => {
    expect(pruefeGleichung('3x + 5x = 8x')).toBe(true);
    expect(pruefeGleichung('4 \\cdot (x + 3) = 4x + 12')).toBe(true);
  });

  it('T₁(x) = 3(x + 2) ist stets um 4 größer als T₂(x) = 3x + 2', () => {
    const t1 = parseLin('3 \\cdot (x + 2)');
    const t2 = parseLin('3x + 2');
    const diff = linSub(t1, t2);
    expect(diff.a.n === 0n && diff.b.n === 4n).toBe(true);
    expect(pruefeGleichung(ersetzeTerme('T_1(x) = T_2(x) + 4', t1, t2))).toBe(true);
    expect(pruefeGleichung(ersetzeTerme('T_1(x) = T_2(x)', t1, t2))).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Gegenproben: die Prüfungen erkennen typische Fehler
// ---------------------------------------------------------------------------

describe('Gegenproben (erkennen falscher Umformungen, Vorzeichen, Tabellenwerte, Doppelantworten)', () => {
  it('Vorzeichenfehler in der Klammer wird erkannt', () => {
    expect(pruefeKette('2 \\cdot ((-3) - 4) + 5 = -9')).toEqual([]);
    expect(pruefeKette('2 \\cdot ((-3) + 4) + 5 = -9').length).toBeGreaterThan(0);
    expect(pruefeKette('2 \\cdot (3 - 4) + 5 = -9').length).toBeGreaterThan(0);
  });

  it('Falsches Ausmultiplizieren (Faktor nur auf x) wird erkannt', () => {
    expect(pruefeGleichung('4 \\cdot (x + 3) = 4x + 12')).toBe(true);
    expect(pruefeGleichung('4 \\cdot (x + 3) = 4x + 3')).toBe(false);
    expect(pruefeGleichung('4 \\cdot (x + 3) = 7x')).toBe(false);
  });

  it('Falscher Tabellenwert wird von der Zellenprüfung erkannt', () => {
    const task = findeTask('M06-ALG-01', 3, 'wertetabelle');
    const kaputt = {
      ...task,
      figure: {
        ...(task.figure as TabelleFigure),
        zeilen: (task.figure as TabelleFigure).zeilen.map((z, i) =>
          i === 0 ? [z[0] as string, String(Number(z[1]) + 1)] : [...z],
        ),
      },
    } as MathTask;
    expect(pruefeWertetabelle(kaputt).length).toBeGreaterThan(0);
    expect(pruefeWertetabelle(task)).toEqual([]);
  });

  it('Äquivalente Doppelantworten werden erkannt (Normalformvergleich)', () => {
    const t1 = parseLin('6x + 2');
    const t2 = parseLin('2 + 6x');
    expect(linEq(t1, t2)).toBe(true);
    expect(linEq(parseLin('2x + 6'), t1)).toBe(false);
  });

  it('Gleiche Einzelwerte begründen keine Äquivalenz (unzulässige Äquivalenzbehauptung)', () => {
    const t1 = parseLin('2x + 3');
    const t2 = parseLin('3x + 1');
    expect(linWert(t1, bnorm(2n, 1n))).toEqual(linWert(t2, bnorm(2n, 1n)));
    expect(linEq(t1, t2)).toBe(false);
    expect(pruefeGleichung('2x + 3 = 3x + 1')).toBe(false);
  });

  it('Falsche Antwortposition wird vom öffentlichen Validator abgewiesen', () => {
    const task = findeTask('M06-ALG-02', 2, 'ausmultiplizieren');
    const choices = task.choices as NonNullable<MathTask['choices']>;
    const falscheId = choices.find((c) => c.id !== task.expectedChoiceId)?.id as string;
    expect(validateChoiceAnswer(falscheId, choices, task.expectedChoiceId as string).state).toBe('incorrect');
    expect(() => validateChoiceAnswer('X9', [], 'A')).toThrow();
  });

  it('Fehlerhafte Schülerbehauptung in fehler-erkennen ist falsch, richtige Umformung wahr', () => {
    const task = findeTask('M06-ALG-02', 3, 'fehler-erkennen');
    expect(pruefeGleichung(task.promptFormula as string)).toBe(false);
    const richtige = (task.choices as NonNullable<MathTask['choices']>).find(
      (c) => c.id === task.expectedChoiceId,
    ) as { formula: string };
    expect(pruefeGleichung(richtige.formula)).toBe(true);
  });
});

  it('Funktionsköpfe in Ketten werden geprüft: T(9) = 5x + 3 ist ein Fehler, T(x) = 5x + 3 und T(9) = 48 sind korrekt', () => {
    // Regression gegen den ursprünglichen Fehler (Review K01, Seed review-15).
    expect(pruefeKette('T(9) = 5x + 3').length).toBeGreaterThan(0);
    expect(pruefeKette('T(9) = 5x + 3 = 48').length).toBeGreaterThan(0);
    expect(pruefeKette('T(x) = 5x + 3')).toEqual([]);
    expect(pruefeKette('T(9) = 5 \\cdot 9 + 3 = 48')).toEqual([]);
    expect(pruefeKette('T(9) = 5 \\cdot 9 + 3 = 47').length).toBeGreaterThan(0);
    expect(pruefeKette('K((-4)) = 9 + (-2) \\cdot (-4) = 17')).toEqual([]);
  });

  it('Wertetabellen-Musterlösung unterscheidet allgemeinen Term T(x) und konkreten Termwert T(9)', () => {
    for (let i = 0; i < 200; i++) {
      const task = generateTask('M06-ALG-01', 3, `regression-k01-${i}`);
      if (task.variant !== 'wertetabelle') {
        continue;
      }
      for (const schritt of task.solution) {
        if (schritt.formula === null) {
          continue;
        }
        // Konkreter Termwertkopf T(<zahl>) darf nie gleich einem allgemeinen Term mit x sein.
        expect(schritt.formula).not.toMatch(/^[A-Za-z_]\w*\(-?\d+\) = [^=]*x/);
      }
      expect(pruefeLoesung(task)).toEqual([]);
    }
  });

  it('Gegenbeispielaufgabe: konkrete Belegungen, genau ein g\u00fcltiges Gegenbeispiel (Regression K02)', () => {
    let gefunden = 0;
    for (let i = 0; i < 300; i++) {
      const task = generateTask('M06-ALG-02', 3, `regression-k02-${i}`);
      if (task.variant !== 'gegenbeispiel') {
        continue;
      }
      gefunden++;
      const choices = task.choices as NonNullable<MathTask['choices']>;
      const richtige = choices.find((c) => c.id === task.expectedChoiceId) as { text: string };
      expect(richtige.text).toMatch(/F\u00fcr x = \u2212?\d+ sind die Termwerte verschieden: T\u2081\(-?\d+\) = /);
      const belegungen = new Set(choices.map((c) => /F\u00fcr x = (\u2212?\d+)/.exec(c.text)?.[1]));
      expect(belegungen.size).toBe(2);
    }
    expect(gefunden).toBeGreaterThan(10);
  });

  it('Summanden-Umformung enth\u00e4lt nie einen trivialen 0x-Summanden (Regression K03)', () => {
    let gefunden = 0;
    for (let i = 0; i < 300; i++) {
      const task = generateTask('M06-ALG-02', 2, `regression-k03-${i}`);
      if (task.variant !== 'summanden-umformen') {
        continue;
      }
      gefunden++;
      const a2 = num(task.params['a2']);
      expect(a2).not.toBe(0);
      expect(task.promptFormula).toContain(`${a2}x`);
    }
    expect(gefunden).toBeGreaterThan(10);
  });

/** Sucht die erste Instanz einer Variante (deterministisch, begrenzte Suche). */
function findeTask(id: string, level: 1 | 2 | 3, variante: string): MathTask {
  for (let i = 0; i < 5000; i++) {
    const task = generateTask(id, level, `gegenprobe-${id}-${level}-${i}`);
    if (task.variant === variante) {
      return task;
    }
  }
  throw new Error(`Keine Instanz von ${variante} gefunden.`);
}
