// Unabhängige Prüfung der sichtbaren Aufgabeninhalte von M06-PROP-01/02/03.
//
// Diese Datei enthält die eigentliche Prüflogik der Generator- und
// Gegenproben-Tests: Sie liest Aufgabentext, KaTeX-Formel, Tabellenzellen,
// Graphdaten und Prozentstreifen der fertigen Aufgabe und rechnet daraus
// unabhängig nach. Die Gegenproben in prop-review-regression.test.ts verändern
// gezielt sichtbare Inhalte; jede solche Veränderung muss hier zu einem Befund
// führen.

import type { MathTask } from '../../src/math/types';
import { taskFingerprint } from '../../src/math/fingerprint';
import { pruefeZuordnungsFigur } from '../../src/math/zuordnung';
import { pruefeProzentstreifenFigur } from '../../src/math/prozent';
import { validateAnswer, validateChoiceAnswer } from '../../src/math/validation';
import { renderFigure } from '../../src/geometry/svgRenderer';
import {
  beq,
  bmake,
  bmul,
  bdiv,
  badd,
  bsub,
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
  refErsteGroesse,
  refErsteProzentzahl,
  refFrage,
  refGleichungLoesen,
  refGraphFigure,
  refGroessen,
  refInLiter,
  refIstUrsprungshalbgerade,
  refKausText,
  refNumber,
  refPaareAusText,
  refNumberValue,
  refProzentZahlen,
  refRegelProportional,
  refStreifenFigure,
  refTable,
  refTablePairs,
  refVerhaeltnisgleichung,
  PROP_ZAEHLWOERTER,
} from './propReference';

const PROP_FAMILIES = new Set(['M06-PROP-01', 'M06-PROP-02', 'M06-PROP-03']);
const EINHEIT_PROZENT = '%';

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

/** Anzeige eines exakten Werts; nicht endliche Dezimalzahlen werden als Bruch gezeigt. */
function sichereAnzeige(wert: BigRat, einheit: string | null): string {
  try {
    return refAmount(wert, einheit);
  } catch {
    return einheit === null ? `${wert.n}/${wert.d}` : `${wert.n}/${wert.d} ${einheit}`;
  }
}

/** Prozentwert zu Grundwert und Prozentzahl (exakt). */
function prozentVon(wert: BigRat, prozent: BigRat): BigRat {
  return bdiv(bmul(wert, prozent), { n: 100n, d: 1n });
}

/** Grundwert aus Prozentwert und Prozentzahl (exakt). */
function grundwertAus(pw: BigRat, prozent: BigRat): BigRat {
  return bdiv(bmul(pw, { n: 100n, d: 1n }), prozent);
}

/** Prozentzahl aus Grundwert und Prozentwert (exakt). */
function prozentzahlAus(gw: BigRat, pw: BigRat): BigRat {
  return bdiv(bmul(pw, { n: 100n, d: 1n }), gw);
}

/**
 * Unabhängig aus den sichtbaren Inhalten berechneter Erwartungswert der
 * Prozentaufgaben (M06-PROP-03). Gelesen werden Aufgabentext und – bei
 * Ableseaufgaben – ausschließlich der Prozentstreifen; die Parameter der
 * Aufgabe werden nicht verwendet.
 */
export function refProzentExpected(task: MathTask): BigRat {
  const prompt = task.prompt;
  switch (task.variant) {
    case 'prozentwert-einfach':
    case 'prozentwert-allgemein':
      return prozentVon(refErsteGroesse(prompt).wert, refErsteProzentzahl(prompt));
    case 'grundwert-einfach':
    case 'grundwert-berechnen':
      return grundwertAus(refErsteGroesse(prompt).wert, refErsteProzentzahl(prompt));
    case 'prozentzahl-einfach':
    case 'prozentsatz-berechnen': {
      const [gw, pw] = refGroessen(prompt);
      if (!gw || !pw) {
        throw new Error('Grundwert und Prozentwert nicht lesbar');
      }
      return prozentzahlAus(gw.wert, pw.wert);
    }
    case 'prozentstreifen-ablesen': {
      const figur = refStreifenFigure(task);
      const gesamt = refErsteGroesse(figur.gesamtBeschriftung);
      const gesucht = figur.abschnitte.find((abschnitt) => abschnitt.gesucht);
      if (!gesucht) {
        throw new Error('Kein gesuchter Abschnitt im Prozentstreifen');
      }
      const prozent = refProzentZahlen(gesucht.beschriftung)[0];
      if (prozent === undefined) {
        throw new Error('Prozentsatz des markierten Abschnitts fehlt');
      }
      return prozentVon(gesamt.wert, prozent);
    }
    case 'rabatt': {
      const prozent = refProzentZahlen(prompt);
      if (prozent.length > 0) {
        return prozentVon(refErsteGroesse(prompt).wert, prozent[0] as BigRat);
      }
      const [gw, pw] = refGroessen(prompt);
      if (!gw || !pw) {
        throw new Error('Grundwert und Preisnachlass nicht lesbar');
      }
      return prozentzahlAus(gw.wert, pw.wert);
    }
    case 'preissteigerung': {
      const groessen = refGroessen(prompt);
      if (groessen.length === 2) {
        const alt = groessen[0] as { wert: BigRat };
        const neu = groessen[1] as { wert: BigRat };
        return prozentzahlAus(alt.wert, bsub(neu.wert, alt.wert));
      }
      const prozent = refErsteProzentzahl(prompt);
      const basis = refErsteGroesse(prompt).wert;
      if (refFrage(prompt).includes('neue Preis')) {
        return prozentVon(basis, badd({ n: 100n, d: 1n }, prozent));
      }
      return prozentVon(basis, prozent);
    }
    case 'sportstatistik': {
      const wirfe = /(\d+)-mal/.exec(prompt);
      const treffer = refGroessen(prompt).find((groesse) => groesse.einheit === 'Treffer');
      if (!wirfe) {
        if (!treffer) {
          throw new Error('Treffer nicht lesbar');
        }
        return grundwertAus(treffer.wert, refErsteProzentzahl(prompt));
      }
      const anzahlWuerfe = refNumber(wirfe[1] as string);
      if (!treffer) {
        return prozentVon(anzahlWuerfe, refErsteProzentzahl(prompt));
      }
      return prozentzahlAus(anzahlWuerfe, treffer.wert);
    }
    case 'personengruppe': {
      const frage = refFrage(prompt);
      if (frage.includes('Prozent')) {
        const [gw, pw] = refGroessen(prompt);
        if (!gw || !pw) {
          throw new Error('Gruppe und Jugendliche nicht lesbar');
        }
        return prozentzahlAus(gw.wert, pw.wert);
      }
      const prozent = refErsteProzentzahl(prompt);
      const basis = refErsteGroesse(prompt).wert;
      if (frage.includes('Mitglieder')) {
        return grundwertAus(basis, prozent);
      }
      return prozentVon(basis, prozent);
    }
    case 'fuellstand': {
      const groessen = refGroessen(prompt).map((groesse) => refInLiter(groesse));
      const prozent = refProzentZahlen(prompt)[0];
      if (prozent === undefined) {
        const [gw, pw] = groessen;
        if (!gw || !pw) {
          throw new Error('Füllmengen nicht lesbar');
        }
        return prozentzahlAus(gw, pw);
      }
      const basis = groessen[0] as BigRat;
      if (refFrage(prompt).includes('fasst')) {
        return grundwertAus(basis, prozent);
      }
      return prozentVon(basis, prozent);
    }
    default:
      throw new Error(`Kein Prozentwert für ${task.variant}`);
  }
}

/** Bedeutung einer Antwortmöglichkeit der Größenaufgabe (welche Größe ist benannt?). */
export function refProzentChoiceCorrect(task: MathTask, text: string): boolean {
  const angabe = /beschreibt die Angabe (.+?) in diesem Text\?/.exec(task.prompt)?.[1];
  if (angabe === undefined) {
    throw new Error('Angabe der Größenaufgabe nicht lesbar');
  }
  const [gw, pw] = refGroessen(task.prompt);
  const prozent = refProzentZahlen(task.prompt)[0];
  const istGrundwert = gw !== undefined && angabe === refAmount(gw.wert, gw.einheit);
  const istProzentwert = pw !== undefined && angabe === refAmount(pw.wert, pw.einheit);
  const istProzentsatz = prozent !== undefined && angabe === formatRatGerman(prozent);
  if (text === 'Grundwert GW') {
    return istGrundwert;
  }
  if (text === 'Prozentwert PW') {
    return istProzentwert;
  }
  if (text === 'Prozentsatz p') {
    return istProzentsatz;
  }
  return false;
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
    case 'groesse-erkennen':
      return refProzentChoiceCorrect(task, text);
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

/**
 * Prüft die gezeichneten Abschnittsbreiten gegen die sichtbaren Prozentangaben:
 * maßstäblich müssen die Breiten proportional zu den am Abschnitt stehenden
 * Prozentzahlen sein, schematisch müssen alle Abschnitte gleich breit sein.
 */
function pruefeStreifenbreiten(
  figur: import('../../src/math/types').ProzentstreifenFigure,
  svg: string,
  befunde: string[],
): void {
  const breiten = [...svg.matchAll(/<rect [^>]*data-art="abschnitt"[^>]*\/>/g)].map((treffer) =>
    Number(/width="([^"]+)"/.exec(treffer[0])?.[1] ?? 'NaN'),
  );
  if (breiten.length !== figur.abschnitte.length) {
    befunde.push('Abbildung: Anzahl der gezeichneten Abschnitte passt nicht zu den Daten.');
    return;
  }
  if (breiten.some((breite) => !Number.isFinite(breite) || breite <= 0)) {
    befunde.push('Abbildung: Abschnitt ohne Breite.');
    return;
  }
  const gesamtBreite = breiten.reduce((summe, breite) => summe + breite, 0);
  if (figur.darstellung === 'schematisch') {
    const erste = breiten[0] as number;
    if (breiten.some((breite) => Math.abs(breite - erste) > 0.01)) {
      befunde.push('Abbildung: schematische Darstellung mit ungleichen Abschnittsbreiten.');
    }
    return;
  }
  figur.abschnitte.forEach((abschnitt, index) => {
    const prozent = refProzentZahlen(abschnitt.beschriftung)[0];
    if (prozent === undefined) {
      return;
    }
    const anteil = refNumberValue(prozent) / 100;
    const breite = breiten[index] as number;
    if (Math.abs(breite - anteil * gesamtBreite) > 0.5) {
      befunde.push(
        `Abbildung: Abschnitt „${abschnitt.beschriftung}“ ist nicht proportional gezeichnet (${breite} statt ${anteil * gesamtBreite}).`,
      );
    }
  });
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
  if (figure.kind === 'prozentstreifen') {
    for (const befund of pruefeProzentstreifenFigur(figure)) {
      befunde.push(`Abbildung: ${befund}`);
    }
    const gezeichnet = renderFigure(figure, { id: 'pruefung' });
    if (gezeichnet === null) {
      befunde.push('Abbildung: Prozentstreifen konnte nicht gezeichnet werden.');
      return;
    }
    const [x0, y0, breite, hoehe] = gezeichnet.viewBox;
    for (const label of gezeichnet.beschriftungen) {
      if (
        label.x0 < x0 - 0.01 ||
        label.x1 > x0 + breite + 0.01 ||
        label.y0 < y0 - 0.01 ||
        label.y1 > y0 + hoehe + 0.01
      ) {
        befunde.push(`Abbildung: Beschriftung „${label.text}“ ist abgeschnitten.`);
      }
    }
    for (let i = 0; i < gezeichnet.beschriftungen.length; i++) {
      for (let j = i + 1; j < gezeichnet.beschriftungen.length; j++) {
        const a = gezeichnet.beschriftungen[i];
        const b = gezeichnet.beschriftungen[j];
        if (a === undefined || b === undefined) {
          continue;
        }
        if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) {
          befunde.push(`Abbildung: Beschriftungen „${a.text}“ und „${b.text}“ überlappen sich.`);
        }
      }
    }
    if (gezeichnet.svg.includes('<script')) {
      befunde.push('Abbildung: Skript im SVG.');
    }
    if (!gezeichnet.svg.includes('data-art="prozentstreifen-rahmen"')) {
      befunde.push('Abbildung: Rahmen des Prozentstreifens fehlt.');
    }
    pruefeStreifenbreiten(figure, gezeichnet.svg, befunde);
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
    erwartet = task.generatorId === 'M06-PROP-03' ? refProzentExpected(task) : refPropExpected(task);
  } catch (error) {
    befunde.push(`Referenz nicht berechenbar: ${error instanceof Error ? error.message : String(error)}`);
    return befunde;
  }
  if (!beq(erwartet, bmake(BigInt(task.expected.n), BigInt(task.expected.d)))) {
    befunde.push(
      `Erwarteter Wert ${sichereAnzeige(bmake(BigInt(task.expected.n), BigInt(task.expected.d)), null)} statt ${sichereAnzeige(erwartet, null)}.`,
    );
  }
  const einheit = erwarteteEinheit(task);
  const angezeigt = sichereAnzeige(erwartet, einheit);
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
  if (task.generatorId === 'M06-PROP-03') {
    if (
      einheit !== null &&
      PROP_ZAEHLWOERTER.includes(einheit) &&
      (task.expected.d !== 1 || erwartet.d !== 1n)
    ) {
      befunde.push(`Diskrete Anzahl „${angezeigt}“ ist nicht ganzzahlig.`);
    }
    if (einheit === EINHEIT_PROZENT) {
      if (erwartet.d !== 1n) {
        befunde.push('Prozentzahl ist nicht ganzzahlig (Antwortvertrag: Prozentzahlenwert).');
      }
      if (task.requiredForm !== 'integer') {
        befunde.push('Prozentzahl ohne Formforderung „integer“.');
      }
    }
    for (const text of [task.prompt, task.hint1.text, task.hint2.text, ...task.solution.map((step) => step.text)]) {
      if (/\d%/.test(text)) {
        befunde.push(`Prozentzeichen ohne Leerzeichen in „${text}“`);
      }
    }
    const abbildung = task.figure;
    if (abbildung !== null && abbildung.kind === 'prozentstreifen') {
      const beschriftungen = [
        ...abbildung.abschnitte.map((abschnitt) => abschnitt.beschriftung),
        abbildung.gesamtBeschriftung,
      ];
      if (beschriftungen.some((beschriftung) => beschriftung.includes(angezeigt))) {
        befunde.push(`Die gesuchte Lösung „${angezeigt}“ ist in der Abbildung sichtbar.`);
      }
      if (task.prompt.includes(angezeigt)) {
        befunde.push(`Die gesuchte Lösung „${angezeigt}“ steht im Aufgabentext.`);
      }
    }
  }
  const eingabe = sichereAnzeige(erwartet, null);
  const geprueft = validateAnswer(eingabe, 'number', task.expected, task.requiredForm, task.targetDenominator);
  if (geprueft.state !== 'correct') {
    befunde.push(`Antwortvalidator lehnt ${eingabe} ab (${geprueft.state}).`);
  }
  return befunde;
}
