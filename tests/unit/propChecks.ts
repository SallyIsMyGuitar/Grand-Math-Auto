// Unabhängige Prüfung der sichtbaren Aufgabeninhalte von M06-PROP-01/02/03.
//
// Diese Datei enthält die eigentliche Prüflogik der Generator- und
// Gegenproben-Tests: Sie liest Aufgabentext, KaTeX-Formel, Tabellenzellen,
// Graphdaten und Prozentstreifen der fertigen Aufgabe und rechnet daraus
// unabhängig nach. Die Gegenproben in prop-review-regression.test.ts verändern
// gezielt sichtbare Inhalte; jede solche Veränderung muss hier zu einem Befund
// führen.

import type { MathTask, ZuordnungsgraphFigure } from '../../src/math/types';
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
  refDreisatzText,
  refGleichwertig,
  refGraphFigure,
  refGroessen,
  refLosText,
  refMehlText,
  refPunkteAufUrsprungsgerade,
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
      // Auch diskrete Graphen (nur Stützpunkte) liegen auf einer Ursprungsgeraden; ob die
      // Verbindungsart zum Sachkontext passt, prüft pruefeGraphKontext.
      const { proportional, k } = refPunkteAufUrsprungsgerade(graph);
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
      // Zahlen und Einheit stammen aus dem sichtbaren Sachtext, nicht aus den Parametern.
      const text = refDreisatzText(task.prompt);
      if (text.n2 === null) {
        throw new Error('Gesuchte Anzahl im Sachtext nicht lesbar');
      }
      return bmul(bdiv(text.gesamt1, text.n1), text.n2);
    }
    case 'dreisatz-einheit': {
      const text = refDreisatzText(task.prompt);
      return bdiv(text.gesamt1, text.n1);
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
      // Sichtbarer Sachtext: Personenzahlen und Masse in g; Ergebnis in kg.
      const text = refMehlText(task.prompt);
      const jePerson = bdiv(text.gramm1, text.personen1);
      return bdiv(bmul(jePerson, text.personen2), { n: 1000n, d: 1n });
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
      const menge = refMengenaussage(text);
      if (menge !== null) {
        return beq(menge.y, bmul(k, menge.x));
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

/** „Zu 8 Flaschen gehören 16 ℓ.“ → x = 8, y = 16; null bei anderen Aussagen. */
export function refMengenaussage(text: string): { x: BigRat; y: BigRat } | null {
  const treffer = /^Zu (\d+) .+ gehören (\d+(?:,\d+)?)[\s\u00a0\u202f]\S+\.$/.exec(text);
  return treffer ? { x: refNumber(treffer[1] as string), y: refNumber(treffer[2] as string) } : null;
}

/** Proportionalitätsfaktor aus der sichtbaren Angabe der Aussagenaufgabe. */
function refFaktorAusAngabe(task: MathTask): BigRat {
  const angabe = /gehören (\d+) [A-Za-zÄÖÜäöüß]+ und (\d+(?:,\d+)?) /.exec(task.prompt);
  if (!angabe) {
    throw new Error('Angabe der Aussagenaufgabe nicht lesbar');
  }
  return bdiv(refNumber(angabe[2] as string), refNumber(angabe[1] as string));
}

/** Erwarteter Wert der Gleichungsauswahl (aus dem sichtbaren Aufgabentext). */
function verhaeltnisAuswahlErwartet(task: MathTask): BigRat {
  const text = refDreisatzText(task.prompt);
  if (text.n2 === null) {
    throw new Error('Gesuchte Anzahl im Sachtext nicht lesbar');
  }
  return bmul(bdiv(text.gesamt1, text.n1), text.n2);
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
      for (const befund of pruefeGraphSvg(figure, gezeichnet.svg)) {
        befunde.push(`Abbildung: ${befund}`);
      }
      // Die SVG-Metadaten (Beschreibung, data-Attribute) dürfen die Lösung nicht klassifizieren.
      if (/Ursprungshalbgerade|ursprungshalbgerade/.test(gezeichnet.svg)) {
        befunde.push('Abbildung: SVG nennt die Ursprungshalbgerade ausdrücklich.');
      }
    }
    pruefeGraphKontext(task, figure, befunde);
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

// ---------------------------------------------------------------------------
// P2.2.5.1: zusätzliche unabhängige Prüfungen (K01–K08)
// ---------------------------------------------------------------------------

function zahlAusAnzeige(text: string): number {
  return Number(text.replace(',', '.'));
}

/**
 * Liest den gezeichneten Zuordnungsgraphen wie eine Schülerin oder ein Schüler: Aus den
 * sichtbaren Teilstrichbeschriftungen der beiden Achsen und den Bildpunkten der
 * gezeichneten Punkte, Linien und der Hilfslinie der gesuchten Stelle werden Koordinaten
 * abgelesen und mit den Abbildungsdaten verglichen. Dadurch fallen falsche Beschriftungen
 * (z. B. verdoppelte y-Teilstrichwerte) auf, auch wenn Punkte und Daten stimmen.
 */
export function pruefeGraphSvg(figur: ZuordnungsgraphFigure, svg: string): string[] {
  const befunde: string[] = [];
  const ursprung = /<path d="M([-\d.]+) ([-\d.]+)L[^"]*"[^>]*data-art="x-achse"/.exec(svg);
  if (!ursprung) {
    return ['Achsen: Ursprung im SVG nicht lesbar.'];
  }
  const ux = Number(ursprung[1]);
  const uy = Number(ursprung[2]);
  const texte = [...svg.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)" text-anchor="(\w+)"[^>]*>([^<]*)<\/text>/g)].map(
    (treffer) => ({
      x: Number(treffer[1]),
      y: Number(treffer[2]),
      anker: treffer[3] as string,
      text: treffer[4] as string,
    }),
  );
  const zahlen = texte.filter((eintrag) => /^\d+(?:,\d+)?$/.test(eintrag.text));
  const xTicks = zahlen.filter((eintrag) => eintrag.anker === 'middle' && Math.abs(eintrag.y - (uy + 14)) < 1);
  const yTicks = zahlen.filter((eintrag) => eintrag.anker === 'end' && Math.abs(eintrag.x - (ux - 7)) < 1);
  if (xTicks.length !== figur.xAchse.teilung) {
    befunde.push(`x-Achse: ${xTicks.length} sichtbare Teilstrichwerte statt ${figur.xAchse.teilung}.`);
  }
  if (yTicks.length !== figur.yAchse.teilung) {
    befunde.push(`y-Achse: ${yTicks.length} sichtbare Teilstrichwerte statt ${figur.yAchse.teilung}.`);
  }
  // Skala: Wert je Bildpunkt Abstand vom Ursprung; alle sichtbaren Teilstriche müssen dieselbe Skala ergeben.
  const skala = (ticks: typeof xTicks, abstand: (t: (typeof xTicks)[number]) => number): number | null => {
    let r: number | null = null;
    for (const tick of ticks) {
      const rt = zahlAusAnzeige(tick.text) / abstand(tick);
      if (r === null) {
        r = rt;
      } else if (Math.abs(rt - r) > 1e-3 * Math.abs(r)) {
        befunde.push(`Teilstrichbeschriftung „${tick.text}“ passt nicht zur Skala der Achse.`);
      }
    }
    return r;
  };
  const rx = skala(xTicks, (tick) => tick.x - ux);
  const ry = skala(yTicks, (tick) => uy - tick.y);
  if (rx === null || ry === null) {
    return [...befunde, 'Achsen: Skala nicht lesbar.'];
  }
  const lesX = (px: number): number => rx * (px - ux);
  const lesY = (py: number): number => ry * (uy - py);
  const nahe = (a: number, b: number, achsenMax: number): boolean => Math.abs(a - b) <= 0.02 * achsenMax;

  const kreise = [...svg.matchAll(/<circle cx="([-\d.]+)" cy="([-\d.]+)"[^>]*data-art="zuordnungspunkt"\/>/g)].map(
    (treffer) => ({ x: Number(treffer[1]), y: Number(treffer[2]) }),
  );
  // Bei diskreten Stützpunkten gehört der gesuchte Stützpunkt zu den gezeichneten Punkten (Ablesen), bei
  // durchgehender Linie nicht (der y-Wert wird an der Linie abgelesen).
  const sichtbar = figur.graphen.flatMap((graph) =>
    graph.punkte.filter((punkt) => !punkt.gesucht || graph.verbindung === 'keine'),
  );
  if (kreise.length !== sichtbar.length) {
    befunde.push(`Es sind ${kreise.length} Punkte gezeichnet statt ${sichtbar.length}.`);
  } else {
    kreise.forEach((kreis, index) => {
      const punkt = sichtbar[index] as { x: number; y: number };
      if (!nahe(lesX(kreis.x), punkt.x, figur.xAchse.max) || !nahe(lesY(kreis.y), punkt.y, figur.yAchse.max)) {
        befunde.push(
          `Punkt wird als (${lesX(kreis.x).toFixed(2)}|${lesY(kreis.y).toFixed(2)}) abgelesen statt (${punkt.x}|${punkt.y}).`,
        );
      }
    });
  }
  const hilfslinien = [...svg.matchAll(/<path d="M([-\d.]+) [-\d.]+L[-\d.]+ ([-\d.]+)"[^>]*data-art="gesucht-hilfslinie"\/>/g)].map(
    (treffer) => ({ x: Number(treffer[1]), yEnde: Number(treffer[2]) }),
  );
  const gesucht = figur.graphen.flatMap((graph) =>
    graph.punkte.filter((punkt) => punkt.gesucht).map((punkt) => ({ ...punkt, diskret: graph.verbindung === 'keine' })),
  );
  if (hilfslinien.length !== gesucht.length) {
    befunde.push('Hilfslinie der gesuchten Stelle fehlt oder ist überzählig.');
  } else {
    hilfslinien.forEach((linie, index) => {
      const soll = gesucht[index] as { x: number; y: number; diskret: boolean };
      if (!nahe(lesX(linie.x), soll.x, figur.xAchse.max)) {
        befunde.push(`Gesuchte Stelle wird bei x = ${lesX(linie.x).toFixed(2)} statt ${soll.x} abgelesen.`);
      }
      if (soll.diskret && !nahe(lesY(linie.yEnde), soll.y, figur.yAchse.max)) {
        befunde.push(`Hilfslinie der gesuchten Stelle endet nicht am gesuchten Stützpunkt (y = ${soll.y}).`);
      }
    });
  }
  // Gezeichnete Linien liegen auf der Geraden durch die sichtbaren Punkte des Teilgraphen.
  const linien = [...svg.matchAll(/<path d="M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)"[^>]*data-art="(?:graphlinie|ursprungshalbgerade|gerade)"/g)].map((treffer) => ({
    a: [Number(treffer[1]), Number(treffer[2])] as const,
    b: [Number(treffer[3]), Number(treffer[4])] as const,
  }));
  const verbundene = figur.graphen.filter((graph) => graph.verbindung !== 'keine');
  if (linien.length !== verbundene.length) {
    befunde.push(`Es sind ${linien.length} Linien gezeichnet statt ${verbundene.length}.`);
  } else {
    linien.forEach((linie, index) => {
      const offen = (verbundene[index] as ZuordnungsgraphFigure['graphen'][number]).punkte.filter((punkt) => !punkt.gesucht);
      const p0 = offen[0];
      const p1 = offen.find((punkt) => punkt.x !== (p0?.x ?? 0));
      if (!p0 || !p1) {
        return;
      }
      const steigung = (p1.y - p0.y) / (p1.x - p0.x);
      for (const ende of [linie.a, linie.b]) {
        const soll = p0.y + steigung * (lesX(ende[0]) - p0.x);
        if (!nahe(lesY(ende[1]), soll, figur.yAchse.max)) {
          befunde.push('Gezeichnete Linie verläuft nicht durch die abgelesenen Punkte.');
          break;
        }
      }
    });
  }
  return befunde;
}

/**
 * Sachkontext des Ablesegraphen (K01): Flaschenanzahlen sind diskret (nur ganzzahlige
 * Stützpunkte, keine Halbgerade), Massen und Preise stetig (Ursprungshalbgerade).
 */
function pruefeGraphKontext(task: MathTask, figur: ZuordnungsgraphFigure, befunde: string[]): void {
  if (task.variant !== 'graph-ablesen') {
    return;
  }
  const graph = figur.graphen[0];
  if (!graph) {
    return;
  }
  // Zählgrößen („Anzahl …“, Flaschen) sind diskret, Massen stetig.
  const diskret = /^Anzahl/.test(figur.xAchse.bezeichnung) || /Flasche/.test(task.prompt);
  if (diskret) {
    if (graph.verbindung !== 'keine') {
      befunde.push('Diskrete Flaschenanzahl ist als durchgehende Linie dargestellt.');
    }
    for (const punkt of graph.punkte) {
      if (!Number.isInteger(punkt.x)) {
        befunde.push(`Flaschenanzahl ${punkt.x} ist keine ganze Zahl.`);
      }
      if (punkt.gesucht && !Number.isInteger(punkt.x)) {
        befunde.push('Gesuchte Ablesestelle ist keine zulässige (ganzzahlige) Anzahl.');
      }
    }
  } else if (graph.verbindung !== 'ursprungshalbgerade') {
    befunde.push('Stetige Zuordnung ist nicht als Ursprungshalbgerade dargestellt.');
  }
}

/**
 * Sichtbare Zahlen und Einheiten der Sachtexte gegen das Rechenmodell (Parameter)
 * abgleichen und die Lösung auf Verrat prüfen (K02).
 */
function pruefeSachtext(task: MathTask, befunde: string[]): void {
  const gleich = (a: BigRat, b: BigRat): boolean => beq(a, b);
  const zahl = (wert: number): BigRat => ({ n: BigInt(wert), d: 1n });
  try {
    switch (task.variant) {
      case 'dreisatz-hochrechnen':
      case 'dreisatz-leistung':
      case 'dreisatz-einheit':
      case 'verhaeltnisgleichung-auswahl': {
        const text = refDreisatzText(task.prompt);
        if (!gleich(text.n1, zahl(paramNum(task, 'n1')))) {
          befunde.push('Sachtext: Anzahl weicht vom Rechenmodell ab.');
        }
        if (!gleich(text.gesamt1, paramRat(task, 'gesamt1'))) {
          befunde.push('Sachtext: Angabe weicht vom Rechenmodell ab.');
        }
        if (task.variant !== 'verhaeltnisgleichung-auswahl') {
          if (text.einheit !== erwarteteEinheit(task)) {
            befunde.push(`Sachtext: Einheit ${text.einheit} weicht vom Rechenmodell ab.`);
          }
        }
        if (task.variant === 'dreisatz-einheit') {
          if (text.n2 !== null) {
            befunde.push('Sachtext: unerwartete gesuchte Anzahl.');
          }
        } else {
          if (text.n2 === null || !gleich(text.n2, zahl(paramNum(task, 'n2')))) {
            befunde.push('Sachtext: gesuchte Anzahl weicht vom Rechenmodell ab.');
          }
          if (text.n2 !== null && gleich(text.n1, text.n2)) {
            befunde.push('Gesuchte Anzahl stimmt mit der gegebenen überein.');
          }
          if (text.n2 !== null && gleich(bmul(bdiv(text.gesamt1, text.n1), text.n2), text.gesamt1)) {
            befunde.push('Die gesuchte Menge stimmt mit der angegebenen überein.');
          }
        }
        break;
      }
      case 'dreisatz-einheiten': {
        const text = refMehlText(task.prompt);
        if (!gleich(text.personen1, zahl(paramNum(task, 'personen1')))) {
          befunde.push('Sachtext: Personenzahl weicht vom Rechenmodell ab.');
        }
        if (!gleich(text.gramm1, paramRat(task, 'gesamt1'))) {
          befunde.push('Sachtext: Masse in g weicht vom Rechenmodell ab.');
        }
        if (!gleich(text.personen2, zahl(paramNum(task, 'personen2')))) {
          befunde.push('Sachtext: gesuchte Personenzahl weicht vom Rechenmodell ab.');
        }
        break;
      }
      case 'verhaeltnisgleichung-sachkontext': {
        const text = refLosText(task.prompt);
        if (
          !gleich(text.p, zahl(paramNum(task, 'p'))) ||
          !gleich(text.q, zahl(paramNum(task, 'q'))) ||
          !gleich(text.gesamt, zahl(paramNum(task, 'gesamt')))
        ) {
          befunde.push('Sachtext: Zahlen des Losbeispiels weichen vom Rechenmodell ab.');
        }
        break;
      }
      default:
        break;
    }
  } catch (error) {
    befunde.push(`Sachtext nicht lesbar: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Maskierungsfehler in KaTeX (K06): fehlender Rückstrich vor Makros („48cdot 100“) oder
 * Steuerzeichen, die ein einfacher Rückstrich in einem Zeichenkettenliteral erzeugt („\t“).
 */
export function katexMaskierungsbefunde(text: string): string[] {
  const befunde: string[] = [];
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(text)) {
    befunde.push(`Steuerzeichen (fehlerhafte Maskierung) in „${text}“`);
  }
  const ohneTexte = text.replace(/\\text\{[^}]*\}/g, '');
  const fehlend = /(?<![\\A-Za-z])(cdot|tfrac|dfrac|frac|widehat|times|quad|approx|ldots|div)(?![A-Za-z])/.exec(ohneTexte);
  if (fehlend) {
    befunde.push(`KaTeX-Makro „${fehlend[1] as string}“ ohne Rückstrich in „${text}“`);
  }
  return befunde;
}

function pruefeKatexMaskierung(task: MathTask, befunde: string[]): void {
  const texte: string[] = [task.prompt, task.hint1.text, task.hint2.text];
  const formeln: string[] = [];
  for (const formel of [task.promptFormula, task.hint1.formula, task.hint2.formula]) {
    if (formel !== null && formel !== undefined) {
      formeln.push(formel);
    }
  }
  for (const schritt of task.solution) {
    texte.push(schritt.text);
    if (schritt.formula !== null) {
      formeln.push(schritt.formula);
    }
  }
  for (const choice of task.choices ?? []) {
    texte.push(choice.text);
    if (choice.formula !== null && choice.formula !== undefined) {
      formeln.push(choice.formula);
    }
  }
  for (const text of [...texte, ...formeln]) {
    befunde.push(...katexMaskierungsbefunde(text));
  }
}

/**
 * Hinweise zu Verhältnisgleichungen (K03): Sie müssen zur dargestellten Gleichung passen –
 * kein Kürzen bei nicht kürzbarem Bruch, Erweitern anhand der bekannten entsprechenden
 * Größen (Zähler bzw. Nenner), kein Verweis auf die Unbekannte und keine verratene Lösung.
 */
function pruefeVerhaeltnisHinweise(task: MathTask, befunde: string[]): void {
  if (
    task.variant !== 'verhaeltnisgleichung-loesen' &&
    task.variant !== 'verhaeltnisgleichung-kuerzen' &&
    task.variant !== 'verhaeltnisgleichung-sachkontext'
  ) {
    return;
  }
  if (task.promptFormula === null) {
    return;
  }
  const { links, rechts } = refVerhaeltnisgleichung(task.promptFormula);
  const hinweise = `${task.hint1.text} ${task.hint2.text}`;
  const bekannt = links.zaehler !== 'x' && links.nenner !== 'x' ? links : rechts;
  const ggt = (a: bigint, b: bigint): bigint => (b === 0n ? a : ggt(b, a % b));
  if (bekannt.zaehler !== 'x' && bekannt.nenner !== 'x') {
    const kuerzbar = ggt(bekannt.zaehler.n, bekannt.nenner.n) > 1n;
    if (/kürze/i.test(hinweise) && !kuerzbar) {
      befunde.push('Hinweis verlangt Kürzen, obwohl der bekannte Bruch nicht kürzbar ist.');
    }
    if (!/kürze/i.test(hinweise) && kuerzbar && task.variant !== 'verhaeltnisgleichung-sachkontext') {
      befunde.push('Hinweis nennt das Kürzen des bekannten Bruchs nicht.');
    }
  }
  if (/zugehörige[rn]? (Nenner|Zähler)|gesuchte[rn]? (Nenner|Zähler)/.test(hinweise)) {
    befunde.push('Hinweis verweist auf den unbekannten Zähler oder Nenner statt auf die bekannten entsprechenden Größen.');
  }
  const unbekannterNenner = rechts.nenner === 'x' || links.nenner === 'x';
  const entsprechend = unbekannterNenner ? 'Zähler' : 'Nenner';
  if (!hinweise.includes(entsprechend)) {
    befunde.push(`Hinweis erklärt das Erweitern nicht anhand der bekannten ${entsprechend}.`);
  }
  const bekannteZahlen = [links.zaehler, links.nenner, rechts.zaehler, rechts.nenner]
    .filter((wert): wert is BigRat => wert !== 'x')
    .map((wert) => formatRatGerman(wert));
  const gegenueber = unbekannterNenner
    ? (rechts.nenner === 'x' ? rechts.zaehler : links.zaehler)
    : (rechts.zaehler === 'x' ? rechts.nenner : links.nenner);
  if (gegenueber !== 'x' && !new RegExp(`(?<![\\d,])${formatRatGerman(gegenueber)}(?![\\d,])`).test(task.hint2.text)) {
    befunde.push('Hinweis 2 nennt die bekannte entsprechende Größe der gesuchten Stelle nicht.');
  }
  const loesung = formatRatGerman(bmake(BigInt(task.expected.n), BigInt(task.expected.d)));
  if (new RegExp(`(?<![\\d,])${loesung}(?![\\d,])`).test(hinweise)) {
    befunde.push('Hinweis nennt die Lösung.');
  }
  void bekannteZahlen;
}

/**
 * Symmetrische Häufigkeitsstruktur der Gleichungsoptionen (K05b, P2.2.5.3): Je Position
 * (Zähler links, Nenner links, Zähler rechts) kommen genau zwei verschiedene Zahlen vor, jede
 * genau zweimal; keine Zahl steht nur in einer einzigen Option; die vier Lösungswerte sind
 * paarweise verschieden.
 */
export function gleichungsSymmetrieBefunde(formeln: readonly string[]): string[] {
  const befunde: string[] = [];
  if (formeln.length !== 4) {
    return ['Genau vier Gleichungsoptionen erwartet.'];
  }
  const zahlen = formeln.map((formel) => {
    const { links, rechts } = refVerhaeltnisgleichung(formel);
    return [links.zaehler, links.nenner, rechts.zaehler].map((wert) =>
      wert === 'x' ? 'x' : `${wert.n}/${wert.d}`,
    );
  });
  for (let position = 0; position < 3; position++) {
    const zaehler = new Map<string, number>();
    for (const optionsZahlen of zahlen) {
      const wert = optionsZahlen[position] as string;
      zaehler.set(wert, (zaehler.get(wert) ?? 0) + 1);
    }
    if (zaehler.size !== 2 || [...zaehler.values()].some((anzahl) => anzahl !== 2)) {
      befunde.push(
        `Gleichungsposition ${position + 1}: erwartet zwei verschiedene Zahlen je zweimal, gefunden ${[...zaehler.entries()].map(([zahl, anzahl]) => `${zahl}×${anzahl}`).join(', ')}.`,
      );
    }
  }
  const vorkommen = new Map<string, number>();
  for (const optionsZahlen of zahlen) {
    for (const zahl of new Set(optionsZahlen)) {
      vorkommen.set(zahl, (vorkommen.get(zahl) ?? 0) + 1);
    }
  }
  for (const [zahl, anzahl] of vorkommen) {
    if (anzahl < 2) {
      befunde.push(`Die Zahl ${zahl} kommt nur in einer Option vor (Sonderzahl).`);
    }
  }
  const werte = formeln.map((formel) => {
    const { links, rechts } = refVerhaeltnisgleichung(formel);
    return refGleichungLoesen(links, rechts);
  });
  for (let i = 0; i < werte.length; i++) {
    for (let j = i + 1; j < werte.length; j++) {
      if (beq(werte[i] as BigRat, werte[j] as BigRat)) {
        befunde.push(`Die Lösungswerte der Optionen ${i + 1} und ${j + 1} stimmen überein.`);
      }
    }
  }
  return befunde;
}

/**
 * Verhältnisgleichungs-Auswahl (K05b): alle Optionen mit der Unbekannten an derselben
 * Position, paarweise nicht gleichwertig (verschiedener Lösungswert).
 */
function pruefeGleichungsOptionen(task: MathTask, befunde: string[]): void {
  if (task.variant !== 'verhaeltnisgleichung-auswahl' || task.choices === null) {
    return;
  }
  const formeln = task.choices.map((choice) => choice.formula ?? '');
  const positionen = formeln.map((formel) => {
    const { links, rechts } = refVerhaeltnisgleichung(formel);
    return [links.zaehler, links.nenner, rechts.zaehler, rechts.nenner].findIndex((wert) => wert === 'x');
  });
  if (new Set(positionen).size !== 1) {
    befunde.push('Die Position der Unbekannten x unterscheidet sich zwischen den Antwortmöglichkeiten.');
  }
  befunde.push(...gleichungsSymmetrieBefunde(formeln));
  for (let i = 0; i < formeln.length; i++) {
    for (let j = i + 1; j < formeln.length; j++) {
      if (refGleichwertig(formeln[i] as string, formeln[j] as string)) {
        befunde.push(`Antwortmöglichkeiten ${i + 1} und ${j + 1} sind mathematisch gleichwertig.`);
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
  pruefeKatexMaskierung(task, befunde);
  pruefeSachtext(task, befunde);
  pruefeVerhaeltnisHinweise(task, befunde);
  pruefeGleichungsOptionen(task, befunde);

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
  // Einzahl nach 1: „1 Kind“, „1 Person“.
  const angezeigt = sichereAnzeige(erwartet, einheit)
    .replace(/^1 Kinder$/, '1 Kind')
    .replace(/^1 Personen$/, '1 Person');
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
