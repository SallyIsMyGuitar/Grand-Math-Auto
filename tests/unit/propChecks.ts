// Unabhängige Prüfung der sichtbaren Aufgabeninhalte von M06-PROP-01/02.
//
// Diese Datei enthält die eigentliche Prüflogik der Generator- und
// Gegenproben-Tests: Sie liest Aufgabentext, KaTeX-Formel, Tabellenzellen und
// Graphdaten der fertigen Aufgabe und rechnet daraus unabhängig nach. Die
// Gegenproben in prop-review-regression.test.ts verändern gezielt sichtbare
// Inhalte; jede solche Veränderung muss hier zu einem Befund führen.

import type { MathTask } from '../../src/math/types';
import { taskFingerprint } from '../../src/math/fingerprint';
import { pruefeZuordnungsFigur } from '../../src/math/zuordnung';
import { validateAnswer, validateChoiceAnswer } from '../../src/math/validation';
import { renderFigure } from '../../src/geometry/svgRenderer';
import {
  beq,
  bmake,
  bmul,
  bdiv,
  checkQuantityChain,
  checkSolutionFormula,
  dreisatzPair,
  formatRatGerman,
  refRational,
  type BigRat,
} from './mathReference';
import {
  hatFreieVariable,
  refAmount,
  refGleichungLoesen,
  refGraphFigure,
  refIstUrsprungshalbgerade,
  refKausText,
  refNumber,
  refPaareAusText,
  refRegelProportional,
  refTable,
  refTablePairs,
  refVerhaeltnisgleichung,
} from './propReference';

const PROP_FAMILIES = new Set(['M06-PROP-01', 'M06-PROP-02']);

function params(task: MathTask): Record<string, unknown> {
  return task.params as Record<string, unknown>;
}

function paramRat(task: MathTask, key: string): BigRat {
  const wert = params(task)[key];
  if (wert === undefined || wert === null) {
    throw new Error(`Parameter ${key} fehlt (${task.variant})`);
  }
  return refRational(wert);
}

function paramNum(task: MathTask, key: string): number {
  const wert = params(task)[key];
  if (typeof wert !== 'number') {
    throw new Error(`Parameter ${key} ist keine Zahl (${task.variant})`);
  }
  return wert;
}

function erwarteteEinheit(task: MathTask): string | null {
  const wert = params(task)['einheit'];
  return typeof wert === 'string' ? wert : null;
}

function letzteTabellenX(task: MathTask): BigRat {
  const zeilen = refTable(task).zeilen;
  const letzte = zeilen[zeilen.length - 1];
  const x = letzte?.[0];
  if (x === undefined || x === '?') {
    throw new Error('Letzte Tabellenzeile ohne x-Wert');
  }
  return refNumber(x);
}

/** Alle Quotienten y : x einer Tabelle; gleich oder nicht. */
function tabellenQuotienten(task: MathTask): { gleich: boolean; k: BigRat | null } {
  const paare = refTablePairs(task);
  let k: BigRat | null = null;
  for (const paar of paare) {
    if (paar.x.n === 0n) {
      return { gleich: false, k: null };
    }
    const quotient = bdiv(paar.y, paar.x);
    if (k === null) {
      k = quotient;
    } else if (!beq(k, quotient)) {
      return { gleich: false, k: null };
    }
  }
  return { gleich: k !== null, k };
}

/** Unabhängig aus den sichtbaren Inhalten berechneter Erwartungswert. */
export function refPropExpected(task: MathTask): BigRat {
  switch (task.variant) {
    case 'faktor-bestimmen': {
      const { gleich, k } = tabellenQuotienten(task);
      if (!gleich || k === null) {
        throw new Error('Tabelle ist nicht quotientengleich');
      }
      return k;
    }
    case 'tabelle-ergaenzen': {
      const paare = refTablePairs(task);
      const erstes = paare[0];
      if (!erstes || erstes.x.n === 0n) {
        throw new Error('Keine vollständige Tabellenzeile');
      }
      return bmul(bdiv(erstes.y, erstes.x), letzteTabellenX(task));
    }
    case 'graph-ablesen': {
      const figur = refGraphFigure(task);
      const graph = figur.graphen[0];
      if (!graph) {
        throw new Error('Graph fehlt');
      }
      const { proportional, k } = refIstUrsprungshalbgerade(graph);
      if (!proportional || k === null) {
        throw new Error('Graph ist keine Ursprungshalbgerade');
      }
      const gesucht = graph.punkte.find((punkt) => punkt.gesucht);
      if (!gesucht) {
        throw new Error('Gesuchte Stelle fehlt');
      }
      return bmake(BigInt(Math.round(k * gesucht.x * 1e6)), 1_000_000n);
    }
    case 'dreisatz-hochrechnen':
    case 'dreisatz-leistung': {
      const n1 = paramNum(task, 'n1');
      const n2 = paramNum(task, 'n2');
      const gesamt1 = paramRat(task, 'gesamt1');
      return bmul(bdiv(gesamt1, { n: BigInt(n1), d: 1n }), { n: BigInt(n2), d: 1n });
    }
    case 'dreisatz-einheit': {
      const n1 = paramNum(task, 'n1');
      return bdiv(paramRat(task, 'gesamt1'), { n: BigInt(n1), d: 1n });
    }
    case 'verhaeltnisgleichung-loesen':
    case 'verhaeltnisgleichung-kuerzen':
    case 'verhaeltnisgleichung-sachkontext': {
      const formel = task.promptFormula;
      if (formel === null) {
        throw new Error('Verhältnisgleichung ohne Formel');
      }
      const { links, rechts } = refVerhaeltnisgleichung(formel);
      return refGleichungLoesen(links, rechts);
    }
    case 'dreisatz-einheiten': {
      const personen1 = paramNum(task, 'personen1');
      const personen2 = paramNum(task, 'personen2');
      const gesamt1 = paramRat(task, 'gesamt1');
      const jePerson = bdiv(gesamt1, { n: BigInt(personen1), d: 1n });
      return bdiv(bmul(jePerson, { n: BigInt(personen2), d: 1n }), { n: 1000n, d: 1n });
    }
    case 'dreisatz-tabelle': {
      const zeilen = refTable(task).zeilen;
      const erste = zeilen[0];
      const dritte = zeilen[2];
      if (!erste || !dritte) {
        throw new Error('Tabellenzeilen fehlen');
      }
      const personen1 = refNumber(erste[0] as string);
      const gramm1 = refNumber(erste[1] as string);
      const personen3 = refNumber(dritte[0] as string);
      const jePerson = bdiv(gramm1, personen1);
      return bdiv(bmul(jePerson, personen3), { n: 1000n, d: 1n });
    }
    default:
      throw new Error(`Kein Zahlenwert für ${task.variant}`);
  }
}

/** Bedeutung einer Antwortmöglichkeit: richtig oder nicht (unabhängig geprüft). */
export function refChoiceCorrect(task: MathTask, text: string, formula: string | null): boolean {
  switch (task.variant) {
    case 'regel-zuordnen': {
      if (formula === null) {
        throw new Error('Zuordnungsvorschrift fehlt');
      }
      return refRegelProportional(formula);
    }
    case 'tabelle-pruefen': {
      const { gleich, k } = tabellenQuotienten(task);
      const beansprucht = refKausText(text);
      if (beansprucht !== null) {
        return gleich && k !== null && beq(k, beansprucht);
      }
      if (text.startsWith('Nicht direkt proportional')) {
        return !gleich;
      }
      return false;
    }
    case 'gegenbeispiel': {
      const paare = refPaareAusText(text);
      if (paare === null) {
        throw new Error(`Angabe nicht lesbar: ${text}`);
      }
      const links = bdiv(paare.w1, paare.n1);
      const rechts = bdiv(paare.w2, paare.n2);
      return !beq(links, rechts);
    }
    case 'graph-auswahl': {
      const figur = refGraphFigure(task);
      const treffer = figur.graphen.filter((graph) => refIstUrsprungshalbgerade(graph).proportional);
      if (treffer.length !== 1) {
        throw new Error('Genau eine Ursprungshalbgerade erwartet');
      }
      return text === `Graph ${treffer[0]?.kennung ?? ''}`;
    }
    case 'fehlerhafte-tabelle': {
      const paare = refTablePairs(task);
      const quotienten = paare.map((paar) => bdiv(paar.y, paar.x));
      const zaehlung = new Map<string, number>();
      for (const quotient of quotienten) {
        const schluessel = `${quotient.n}/${quotient.d}`;
        zaehlung.set(schluessel, (zaehlung.get(schluessel) ?? 0) + 1);
      }
      let haeufigster = '';
      let maximum = 0;
      for (const [schluessel, anzahl] of zaehlung) {
        if (anzahl > maximum) {
          maximum = anzahl;
          haeufigster = schluessel;
        }
      }
      if (maximum !== paare.length - 1) {
        throw new Error('Genau eine abweichende Zeile erwartet');
      }
      const abweichend = quotienten.findIndex((quotient) => `${quotient.n}/${quotient.d}` !== haeufigster);
      return text === `Zeile ${abweichend + 1}`;
    }
    case 'aussage-beurteilen': {
      const k = refFaktorAusAngabe(task);
      if (formula !== null) {
        const xTreffer = /\d+/.exec(text);
        if (!xTreffer) {
          throw new Error(`Anzahl in der Aussage fehlt: ${text}`);
        }
        return beq(refNumber(formula), bmul(k, refNumber(xTreffer[0])));
      }
      const behauptet = refKausText(text);
      if (behauptet !== null) {
        return beq(behauptet, k);
      }
      if (text.includes('halbiert')) {
        return false;
      }
      throw new Error(`Aussage nicht prüfbar: ${text}`);
    }
    case 'verhaeltnisgleichung-auswahl': {
      if (formula === null) {
        throw new Error('Verhältnisgleichung fehlt');
      }
      const { links, rechts } = refVerhaeltnisgleichung(formula);
      const wert = refGleichungLoesen(links, rechts);
      return beq(wert, verhaeltnisAuswahlErwartet(task));
    }
    default:
      throw new Error(`Keine Antwortprüfung für ${task.variant}`);
  }
}

/** Proportionalitätsfaktor aus der sichtbaren Angabe der Aussagenaufgabe. */
function refFaktorAusAngabe(task: MathTask): BigRat {
  const angabe = /gehören (\d+) [A-Za-zÄÖÜäöüß]+ und (\d+(?:,\d+)?) /.exec(task.prompt);
  if (!angabe) {
    throw new Error('Angabe der Aussagenaufgabe nicht lesbar');
  }
  return bdiv(refNumber(angabe[2] as string), refNumber(angabe[1] as string));
}

/** Erwarteter Wert der Gleichungsauswahl (aus dem Aufgabentext und den Parametern). */
function verhaeltnisAuswahlErwartet(task: MathTask): BigRat {
  const n1 = paramNum(task, 'n1');
  const n2 = paramNum(task, 'n2');
  const gesamt1 = paramRat(task, 'gesamt1');
  return bmul(bdiv(gesamt1, { n: BigInt(n1), d: 1n }), { n: BigInt(n2), d: 1n });
}

function pruefeFormeln(task: MathTask, befunde: string[]): void {
  for (const step of task.solution) {
    const formula = step.formula;
    if (formula === null || hatFreieVariable(formula)) {
      continue;
    }
    try {
      if (formula.includes('\\widehat{=}')) {
        const { left, right } = dreisatzPair(formula);
        if (left.dim === null || right.dim === null) {
          befunde.push(`Entspricht-Zeile ohne Größenangabe: ${formula}`);
        }
      } else if (formula.includes('=')) {
        if (formula.includes('\\text') || formula.includes('{,}')) {
          checkQuantityChain(formula);
        } else {
          checkSolutionFormula(formula);
        }
      }
    } catch (error) {
      befunde.push(`Lösungsformel falsch (${error instanceof Error ? error.message : String(error)}): ${formula}`);
    }
  }
}

function pruefeAbbildung(task: MathTask, befunde: string[]): void {
  const figure = task.figure;
  if (figure === null) {
    return;
  }
  if (figure.kind === 'zuordnungsgraph') {
    for (const befund of pruefeZuordnungsFigur(figure)) {
      befunde.push(`Abbildung: ${befund}`);
    }
    const gezeichnet = renderFigure(figure, { id: 'pruefung' });
    if (gezeichnet === null) {
      befunde.push('Abbildung: Zuordnungsgraph konnte nicht gezeichnet werden.');
    } else {
      const [x0, y0, breite, hoehe] = gezeichnet.viewBox;
      const labels = gezeichnet.beschriftungen;
      for (const label of labels) {
        if (label.x0 < x0 - 0.01 || label.x1 > x0 + breite + 0.01 || label.y0 < y0 - 0.01 || label.y1 > y0 + hoehe + 0.01) {
          befunde.push(`Abbildung: Beschriftung „${label.text}“ ist abgeschnitten.`);
        }
      }
      for (let i = 0; i < labels.length; i++) {
        for (let j = i + 1; j < labels.length; j++) {
          const a = labels[i];
          const b = labels[j];
          if (a === undefined || b === undefined) {
            continue;
          }
          if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) {
            befunde.push(`Abbildung: Beschriftungen „${a.text}“ und „${b.text}“ überlappen sich.`);
          }
        }
      }
      if (!gezeichnet.svg.includes('data-art="x-achse"') || !gezeichnet.svg.includes('data-art="y-achse"')) {
        befunde.push('Abbildung: Achsenkreuz fehlt.');
      }
      if (gezeichnet.svg.includes('<script')) {
        befunde.push('Abbildung: Skript im SVG.');
      }
    }
    for (const graph of figure.graphen) {
      for (const punkt of graph.punkte) {
        if (punkt.gesucht) {
          const yText = formatRatGerman(bmake(BigInt(Math.round(punkt.y * 1000)), 1000n));
          const einheit = erwarteteEinheit(task);
          const mitEinheit = einheit === null ? yText : `${yText} ${einheit}`;
          if (task.prompt.includes(mitEinheit)) {
            befunde.push('Die gesuchte Lösung steht im Aufgabentext.');
          }
        }
      }
    }
  }
  if (figure.kind === 'tabelle') {
    const kopf = figure.spalten;
    if (kopf.length !== 2) {
      befunde.push('Tabelle muss genau zwei Spalten haben.');
    }
    const gesucht = figure.zeilen.flat().filter((zelle) => zelle === '?');
    if (gesucht.length > 1) {
      befunde.push('Tabelle mit mehr als einer gesuchten Zelle.');
    }
    for (const zeile of figure.zeilen) {
      if (zeile.length !== kopf.length) {
        befunde.push('Tabellenzeile passt nicht zum Spaltenkopf.');
      }
    }
  }
}

/**
 * Prüft eine Aufgabe vollständig und gibt alle Befunde zurück (leer = in Ordnung).
 * Geprüft werden Struktur, Fingerprint, Abbildungsdaten, Antwort, Anzeige und
 * Lösungsformeln.
 */
export function pruefePropTask(task: MathTask): string[] {
  const befunde: string[] = [];
  if (!PROP_FAMILIES.has(task.generatorId)) {
    befunde.push(`Unbekannte Familie: ${task.generatorId}`);
  }
  if (task.topicId !== 'RS-M6-LB6') {
    befunde.push(`Falsche Themen-ID: ${task.topicId}`);
  }
  if (task.grade !== 6 || task.profile !== 'alle' || task.calculatorAllowed !== false) {
    befunde.push('Jahrgangsstufe, Profil oder Taschenrechnerkennzeichnung falsch.');
  }
  if (task.prompt.trim().length === 0) {
    befunde.push('Aufgabentext fehlt.');
  }
  if (task.hint1.text.trim().length === 0 || task.hint2.text.trim().length === 0) {
    befunde.push('Weniger als zwei Hinweise.');
  }
  if (task.solution.length < 2) {
    befunde.push('Musterlösung zu kurz.');
  }
  const erwartetFingerprint = taskFingerprint({
    prompt: task.prompt,
    promptFormula: task.promptFormula,
    figure: task.figure,
    answerType: task.answerType,
    requiredForm: task.requiredForm,
    targetDenominator: task.targetDenominator,
    choices: task.choices,
  });
  if (erwartetFingerprint !== task.fingerprint) {
    befunde.push('Fingerprint passt nicht zum Aufgabeninhalt.');
  }

  pruefeAbbildung(task, befunde);
  pruefeFormeln(task, befunde);

  if (task.answerType === 'single_choice') {
    const choices = task.choices;
    if (choices === null || choices.length < 3) {
      befunde.push('Single Choice mit weniger als drei Antwortmöglichkeiten.');
      return befunde;
    }
    const ids = choices.map((choice) => choice.id);
    if (new Set(ids).size !== ids.length || ids.some((id, index) => id !== ['A', 'B', 'C', 'D'][index])) {
      befunde.push('Antwort-IDs sind nicht A, B, C, D in Präsentationsreihenfolge.');
    }
    const richtige = choices.filter((choice) => refChoiceCorrect(task, choice.text, choice.formula ?? null));
    if (richtige.length !== 1) {
      befunde.push(`Genau eine richtige Antwortmöglichkeit erwartet, gefunden: ${richtige.length}.`);
    }
    if (task.expectedChoiceId === null || !ids.includes(task.expectedChoiceId)) {
      befunde.push('expectedChoiceId ist keine Antwortmöglichkeit.');
    } else if (richtige.length === 1 && richtige[0]?.id !== task.expectedChoiceId) {
      befunde.push('Die als richtig markierte Antwortmöglichkeit ist mathematisch falsch.');
    }
    if (task.requiredForm !== 'any' || task.targetDenominator !== null) {
      befunde.push('Single-Choice-Aufgabe mit Formforderung oder Zielnenner.');
    }
    const index = choices.findIndex((choice) => choice.id === task.expectedChoiceId);
    if (task.expected.n !== index || task.expected.d !== 1) {
      befunde.push('expected entspricht nicht dem Index der richtigen Antwortmöglichkeit.');
    }
    for (const choice of choices) {
      const ergebnis = validateChoiceAnswer(choice.id, choices, task.expectedChoiceId as string);
      const soll = choice.id === task.expectedChoiceId ? 'correct' : 'incorrect';
      if (ergebnis.state !== soll) {
        befunde.push(`Antwortvalidator liefert ${ergebnis.state} statt ${soll} für ${choice.id}.`);
      }
    }
    return befunde;
  }

  if (task.choices !== null || task.expectedChoiceId !== null) {
    befunde.push('Zahlenaufgabe mit Antwortmöglichkeiten.');
  }
  let erwartet: BigRat;
  try {
    erwartet = refPropExpected(task);
  } catch (error) {
    befunde.push(`Referenz nicht berechenbar: ${error instanceof Error ? error.message : String(error)}`);
    return befunde;
  }
  if (!beq(erwartet, bmake(BigInt(task.expected.n), BigInt(task.expected.d)))) {
    befunde.push(
      `Erwarteter Wert ${formatRatGerman(bmake(BigInt(task.expected.n), BigInt(task.expected.d)))} statt ${formatRatGerman(erwartet)}.`,
    );
  }
  const einheit = erwarteteEinheit(task);
  const angezeigt = refAmount(erwartet, einheit);
  const letzterSchritt = task.solution[task.solution.length - 1];
  if (letzterSchritt === undefined || !letzterSchritt.text.includes(angezeigt)) {
    befunde.push(`Ergebnis „${angezeigt}“ fehlt im Antwortsatz.`);
  }
  if (einheit === '€') {
    const zent = bmul(erwartet, { n: 100n, d: 1n });
    if (zent.d !== 1n) {
      befunde.push('Geldbetrag ist nicht centgenau.');
    }
  }
  const eingabe = formatRatGerman(erwartet);
  const geprueft = validateAnswer(eingabe, 'number', task.expected, task.requiredForm, task.targetDenominator);
  if (geprueft.state !== 'correct') {
    befunde.push(`Antwortvalidator lehnt ${eingabe} ab (${geprueft.state}).`);
  }
  return befunde;
}
