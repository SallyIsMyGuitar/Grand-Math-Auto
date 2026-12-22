// Unabhängige Referenz für die Proportionalitäts-Generatoren M06-PROP-01/02
// (P2.2.5 Teil A).
//
// Bewusst getrennt von src/math: eigene Auswertung mit BigInt, eigene
// Tabellen- und Textanalyse. Grundlage sind – wo möglich – die tatsächlich
// sichtbaren Aufgabeninhalte (Aufgabentext, KaTeX-Formel, Tabellenzellen,
// Graphdaten) und nicht die Produktionsparameter.

import type {
  MathTask,
  ProzentstreifenFigure,
  TabelleFigure,
  ZuordnungsgraphFigure,
} from '../../src/math/types';
import { bmake, bmul, bdiv, beq, formatRatGerman, type BigRat } from './mathReference';

/** Vorgesehene Varianten je Familie und Stufe; alle müssen tatsächlich auftreten. */
export const PROP_VARIANTS: Readonly<Record<string, Readonly<Record<number, readonly string[]>>>> = {
  'M06-PROP-01': {
    1: ['regel-zuordnen', 'tabelle-pruefen', 'gegenbeispiel'],
    2: ['faktor-bestimmen', 'tabelle-ergaenzen', 'graph-ablesen'],
    3: ['graph-auswahl', 'fehlerhafte-tabelle', 'aussage-beurteilen'],
  },
  'M06-PROP-02': {
    1: ['dreisatz-hochrechnen', 'dreisatz-einheit', 'dreisatz-leistung'],
    2: ['verhaeltnisgleichung-loesen', 'verhaeltnisgleichung-kuerzen', 'verhaeltnisgleichung-auswahl'],
    3: ['dreisatz-einheiten', 'dreisatz-tabelle', 'verhaeltnisgleichung-sachkontext'],
  },
  'M06-PROP-03': {
    1: ['prozentwert-einfach', 'grundwert-einfach', 'prozentzahl-einfach', 'groesse-erkennen'],
    2: ['prozentwert-allgemein', 'grundwert-berechnen', 'prozentsatz-berechnen', 'prozentstreifen-ablesen'],
    3: ['rabatt', 'preissteigerung', 'sportstatistik', 'personengruppe', 'fuellstand'],
  },
};

/** Zählwörter, deren Werte ganzzahlig sein müssen (diskrete Anzahlen). */
export const PROP_ZAEHLWOERTER: readonly string[] = [
  'Kinder',
  'Personen',
  'Mitglieder',
  'Jugendliche',
  'Treffer',
  'Würfe',
];

/** Deutsche Zahl (Komma oder Punkt) exakt als Bruch; Einheiten und Leerzeichen werden entfernt. */
export function refNumber(text: string): BigRat {
  const cleaned = text
    .replaceAll(/\\text\{[^}]*\}/g, '')
    .replaceAll(/\\[a-zA-Z]+/g, '')
    .replaceAll('{,}', ',')
    .replaceAll('\\', '')
    .replaceAll('\u2212', '-')
    .replaceAll(/[€%]/g, '')
    .replaceAll(/[A-Za-zÄÖÜäöüß²³ℓ]/g, '')
    .replaceAll(/\s/g, '');
  const match = /^(-?\d+)(?:[,.](\d+))?$/.exec(cleaned);
  if (!match) {
    throw new Error(`Keine Zahl in „${text}“`);
  }
  const negativ = (match[1] ?? '').startsWith('-');
  const ganz = BigInt((match[1] ?? '0').replace('-', '') || '0');
  const nach = match[2] ?? '';
  const zaehler = BigInt(`${ganz}${nach}`) * (negativ ? -1n : 1n);
  return bmake(zaehler, 10n ** BigInt(nach.length));
}

/** Erwartete Anzeige eines Zahlenwerts: ganze Euro ohne, sonst zwei Nachkommastellen (FF-F1). */
export function refAmount(value: BigRat, einheit: string | null): string {
  if (einheit === '€') {
    const zent = bmul(value, { n: 100n, d: 1n });
    if (zent.d !== 1n) {
      throw new Error(`Geldbetrag nicht centgenau: ${formatRatGerman(value)}`);
    }
    const negativ = zent.n < 0n;
    const abs = negativ ? -zent.n : zent.n;
    const euro = abs / 100n;
    const rest = abs % 100n;
    return `${negativ ? '-' : ''}${euro}${rest === 0n ? '' : `,${rest.toString().padStart(2, '0')}`}${einheit === null ? '' : ' €'}`;
  }
  const text = formatRatGerman(value);
  return einheit === null ? text : `${text} ${einheit}`;
}

/** Alle sichtbaren Texte einer Aufgabe (ohne Lösungsformeln). */
export function refVisibleTexts(task: MathTask): string[] {
  const teile = [task.prompt, task.hint1.text, task.hint2.text];
  if (task.choices) {
    for (const choice of task.choices) {
      teile.push(choice.text);
    }
  }
  for (const step of task.solution) {
    teile.push(step.text);
  }
  return teile;
}

/** Alle Lösungsformeln, die eine Gleichheits- oder Entspricht-Kette sind. */
export function refChains(task: MathTask): string[] {
  return task.solution
    .map((step) => step.formula)
    .filter((formula): formula is string => formula !== null && (formula.includes('=') || formula.includes('\\widehat{=}')));
}

/** Enthält die Formel freie Variablen (x, k) außerhalb von KaTeX-Makros? */
export function hatFreieVariable(formula: string): boolean {
  const ohneTexte = formula.replace(/\\text\{[^}]*\}/g, '');
  const ohneMakros = ohneTexte.replace(/\\[a-zA-Z]+/g, '');
  return /[A-Za-z]/.test(ohneMakros);
}

// ---------------------------------------------------------------------------
// Tabellen und Graphen aus den sichtbaren Daten
// ---------------------------------------------------------------------------

export function refTable(task: MathTask): TabelleFigure {
  const figure = task.figure;
  if (!figure || figure.kind !== 'tabelle') {
    throw new Error('Aufgabe ohne Tabellenabbildung');
  }
  return figure;
}

/** Zahlenwerte der ersten beiden Spalten einer Tabelle (ohne „?“-Zelle). */
export function refTablePairs(task: MathTask): { x: BigRat; y: BigRat }[] {
  const figure = refTable(task);
  const paare: { x: BigRat; y: BigRat }[] = [];
  for (const zeile of figure.zeilen) {
    const [links, rechts] = zeile;
    if (links === undefined || rechts === undefined) {
      throw new Error('Tabellenzeile unvollständig');
    }
    if (rechts === '?' || links === '?') {
      continue;
    }
    paare.push({ x: refNumber(links), y: refNumber(rechts) });
  }
  return paare;
}

export function refGraphFigure(task: MathTask): ZuordnungsgraphFigure {
  const figure = task.figure;
  if (!figure || figure.kind !== 'zuordnungsgraph') {
    throw new Error('Aufgabe ohne Zuordnungsgraphen');
  }
  return figure;
}

/**
 * Unabhängige Prüfung, ob ein Teilgraph eine Ursprungshalbgerade darstellt:
 * Verbindungsart, Ursprungsnähe und konstanter Quotient der Punkte (x > 0).
 */
export function refIstUrsprungshalbgerade(
  graph: ZuordnungsgraphFigure['graphen'][number],
): { proportional: boolean; k: number | null } {
  if (graph.verbindung !== 'ursprungshalbgerade' || graph.achsenabschnitt !== 0) {
    return { proportional: false, k: null };
  }
  let k: number | null = null;
  for (const punkt of graph.punkte) {
    if (punkt.x === 0) {
      if (punkt.y !== 0) {
        return { proportional: false, k: null };
      }
      continue;
    }
    const quotient = punkt.y / punkt.x;
    if (k === null) {
      k = quotient;
    } else if (Math.abs(quotient - k) > 1e-9) {
      return { proportional: false, k: null };
    }
  }
  return { proportional: k !== null && k > 0, k };
}

// ---------------------------------------------------------------------------
// Regeln der Graphauswahl-L1-Aufgabe (y = … · x)
// ---------------------------------------------------------------------------

/** Wertet eine Zuordnungsvorschrift der Form y = f(x) an der Stelle x aus. */
export function refRegelWert(formula: string, x: number): number {
  const rechts = formula.replace(/^y\s*=\s*/, '').trim();
  const produkt = /^(\d+(?:\{,\}\d+)?)\s*\\cdot\s*x$/.exec(rechts);
  if (produkt) {
    return Number((produkt[1] ?? '0').replace('{,}', '.')) * x;
  }
  const summe = /^(\d+(?:\{,\}\d+)?)\s*\\cdot\s*x\s*\+\s*(\d+)$/.exec(rechts);
  if (summe) {
    return Number((summe[1] ?? '0').replace('{,}', '.')) * x + Number(summe[2]);
  }
  const quotient = /^(\d+)\s*:\s*x$/.exec(rechts);
  if (quotient) {
    if (x === 0) {
      throw new Error('Division durch null in der Zuordnungsvorschrift');
    }
    return Number(quotient[1]) / x;
  }
  const differenz = /^(\d+)\s*-\s*(\d+(?:\{,\}\d+)?)\s*\\cdot\s*x$/.exec(rechts);
  if (differenz) {
    return Number(differenz[1]) - Number((differenz[2] ?? '0').replace('{,}', '.')) * x;
  }
  throw new Error(`Unbekannte Zuordnungsvorschrift: ${formula}`);
}

/**
 * Direkt proportional im Sinne der Aufgabe: f(0) = 0, f(1) > 0 und f(2) = 2 · f(1).
 * Die Vorschrift „a : x“ hat bei x = 0 eine Definitionslücke und ist deshalb
 * nie direkt proportional; sie wird ohne Auswertung bei x = 0 abgelehnt.
 */
export function refRegelProportional(formula: string): boolean {
  const rechts = formula.replace(/^y\s*=\s*/, '').trim();
  if (/^\d+\s*:\s*x$/.test(rechts)) {
    return false;
  }
  const f0 = refRegelWert(formula, 0);
  const f1 = refRegelWert(formula, 1);
  const f2 = refRegelWert(formula, 2);
  return Math.abs(f0) < 1e-12 && f1 > 0 && Math.abs(f2 - 2 * f1) < 1e-12;
}

/** Liest die Vorhersage „k = …“ aus einem Antworttext. */
export function refKausText(text: string): BigRat | null {
  const match = /k\s*=\s*(-?\d+(?:,\d+)?)/.exec(text);
  return match ? refNumber(match[1] as string) : null;
}

/** Liest die beiden Wertepaare „n Einheiten … wert; m Einheiten … wert“ aus einem Antworttext. */
export function refPaareAusText(text: string): { n1: BigRat; w1: BigRat; n2: BigRat; w2: BigRat } | null {
  const zahlen = [...text.matchAll(/(\d+(?:,\d+)?)/g)].map((treffer) => refNumber(treffer[1] as string));
  if (zahlen.length !== 4) {
    return null;
  }
  const [n1, w1, n2, w2] = zahlen as [BigRat, BigRat, BigRat, BigRat];
  return { n1, w1, n2, w2 };
}

export interface RefSeite {
  readonly zaehler: BigRat | 'x';
  readonly nenner: BigRat | 'x';
}

/** Zerlegt „\\tfrac{p}{q} = \\tfrac{r}{s}“ in die vier Bestandteile; 'x' bleibt Kennung. */
export function refVerhaeltnisgleichung(formula: string): { links: RefSeite; rechts: RefSeite } {
  const brueche = [...formula.matchAll(/\\[tg]?frac\{((?:[^{}]|\{[^{}]*\})*)\}{((?:[^{}]|\{[^{}]*\})*)\}/g)];
  if (brueche.length !== 2 || !formula.includes('=')) {
    throw new Error(`Keine Verhältnisgleichung: ${formula}`);
  }
  const seite = (index: number): RefSeite => {
    const treffer = brueche[index];
    if (!treffer) {
      throw new Error(`Bruch ${index} fehlt: ${formula}`);
    }
    const zaehler = treffer[1] ?? '';
    const nenner = treffer[2] ?? '';
    return {
      zaehler: zaehler === 'x' ? 'x' : refNumber(zaehler),
      nenner: nenner === 'x' ? 'x' : refNumber(nenner),
    };
  };
  return { links: seite(0), rechts: seite(1) };
}

/**
 * Löst p/q = r/s exakt nach der einzigen freien Stelle x auf
 * (Kreuzmultiplikation p · s = r · q).
 */
export function refGleichungLoesen(links: RefSeite, rechts: RefSeite): BigRat {
  const freie = [links.zaehler, links.nenner, rechts.zaehler, rechts.nenner].filter((wert) => wert === 'x');
  if (freie.length !== 1) {
    throw new Error('Genau eine freie Stelle erwartet');
  }
  if (links.zaehler === 'x') {
    return bdiv(bmul(rechts.zaehler as BigRat, links.nenner as BigRat), rechts.nenner as BigRat);
  }
  if (links.nenner === 'x') {
    return bdiv(bmul(links.zaehler as BigRat, rechts.nenner as BigRat), rechts.zaehler as BigRat);
  }
  if (rechts.zaehler === 'x') {
    return bdiv(bmul(links.zaehler as BigRat, rechts.nenner as BigRat), links.nenner as BigRat);
  }
  return bdiv(bmul(links.nenner as BigRat, rechts.zaehler as BigRat), links.zaehler as BigRat);
}

/** Gleitkommanäherung eines exakten Bruchs (nur für Quotientenvergleiche). */
export function refNumberValue(value: BigRat): number {
  return Number(value.n) / Number(value.d);
}

/** Gleichheit zweier exakter Brüche. */
export function refGleich(a: BigRat, b: BigRat): boolean {
  return beq(a, b);
}


// ---------------------------------------------------------------------------
// Prozentrechnung (P2.2.5 Teil B): unabhängiges Lesen der sichtbaren Angaben
// ---------------------------------------------------------------------------

/** Einheiten, die in den Sachtexten der Prozentaufgaben vorkommen (längere zuerst). */
const EINHEIT_MUSTER = '€|hℓ|mℓ|ℓ|kg|g|Kinder|Kind|Personen|Person|Mitglieder|Jugendliche|Treffer|Würfe';

/** „1 Kind“ und „20 Kinder“ sind dieselbe Größenart. */
const MEHRZAHL: Readonly<Record<string, string>> = { Kind: 'Kinder', Person: 'Personen' };

/** Alle Prozentzahlen eines Textes in der Reihenfolge ihres Auftretens. */
export function refProzentZahlen(text: string): BigRat[] {
  return [...text.matchAll(/(\d+(?:,\d+)?)\s*%/g)].map((treffer) => refNumber(treffer[1] as string));
}

export interface RefGroesse {
  readonly wert: BigRat;
  readonly einheit: string;
}

/** Alle Größenangaben „Zahl Einheit“ eines Textes in der Reihenfolge ihres Auftretens. */
export function refGroessen(text: string): RefGroesse[] {
  const muster = new RegExp(`(\\d+(?:,\\d+)?)\\s*(${EINHEIT_MUSTER})(?![A-Za-zÄÖÜäöüß²³ℓ])`, 'g');
  return [...text.matchAll(muster)].map((treffer) => ({
    wert: refNumber(treffer[1] as string),
    einheit: MEHRZAHL[treffer[2] as string] ?? (treffer[2] as string),
  }));
}

/** Erste Größenangabe; wirft, wenn keine vorhanden ist. */
export function refErsteGroesse(text: string): RefGroesse {
  const erste = refGroessen(text)[0];
  if (!erste) {
    throw new Error(`Keine Größenangabe in „${text}“`);
  }
  return erste;
}

/** Erste Prozentzahl; wirft, wenn keine vorhanden ist. */
export function refErsteProzentzahl(text: string): BigRat {
  const erste = refProzentZahlen(text)[0];
  if (!erste) {
    throw new Error(`Keine Prozentzahl in „${text}“`);
  }
  return erste;
}

/** Letzter Satz (oder die letzten beiden Sätze) eines Aufgabentextes; enthält die Frage. */
export function refFrage(text: string): string {
  return text.split('. ').slice(-2).join('. ');
}

/** Volumenangabe in Liter (hℓ = 100 ℓ, mℓ = 0,001 ℓ). */
export function refInLiter(groesse: RefGroesse): BigRat {
  if (groesse.einheit === 'hℓ') {
    return bmul(groesse.wert, { n: 100n, d: 1n });
  }
  if (groesse.einheit === 'mℓ') {
    return bdiv(groesse.wert, { n: 1000n, d: 1n });
  }
  return groesse.wert;
}

export function refStreifenFigure(task: MathTask): ProzentstreifenFigure {
  const figure = task.figure;
  if (!figure || figure.kind !== 'prozentstreifen') {
    throw new Error('Aufgabe ohne Prozentstreifen');
  }
  return figure;
}

// ---------------------------------------------------------------------------
// P2.2.5.1: Sachtexte (Dreisatz) und Graphen aus den sichtbaren Inhalten lesen
// ---------------------------------------------------------------------------

export interface RefDreisatzText {
  readonly n1: BigRat;
  readonly gesamt1: BigRat;
  readonly einheit: string;
  /** Gesuchte Anzahl; null bei der Frage nach dem Wert einer einzelnen Einheit. */
  readonly n2: BigRat | null;
}

/**
 * Liest „N Dinge kosten/wiegen/dauern/fassen Betrag Einheit.“ und die gesuchte Anzahl
 * („Wie viel … M Dinge?“) aus einem Dreisatz-Sachtext. Zahlen und Einheiten stammen
 * ausschließlich aus dem sichtbaren Text.
 */
export function refDreisatzText(prompt: string): RefDreisatzText {
  const satz = /(\d+) [A-Za-zÄÖÜäöüß]+ (?:kosten|wiegen|dauern|fassen) (\d+(?:,\d+)?) (€|kg|min|ℓ)\./.exec(prompt);
  if (!satz) {
    throw new Error('Gegebene Angabe des Sachtextes nicht lesbar');
  }
  const frage = /Wie (?:viel|lange) (?:kosten|wiegen|dauern|fassen) (\d+) [A-Za-zÄÖÜäöüß]+\?/.exec(prompt);
  return {
    n1: refNumber(satz[1] as string),
    gesamt1: refNumber(satz[2] as string),
    einheit: satz[3] as string,
    n2: frage ? refNumber(frage[1] as string) : null,
  };
}

export interface RefMehlText {
  readonly personen1: BigRat;
  readonly gramm1: BigRat;
  readonly personen2: BigRat;
}

/** Liest „Für N Personen werden G g Mehl benötigt … für M Personen?“ (Einheitenaufgabe, Stufe 3). */
export function refMehlText(prompt: string): RefMehlText {
  const treffer = /Für (\d+) Personen werden (\d+) g Mehl benötigt.*? für (\d+) Personen\?/.exec(prompt);
  if (!treffer) {
    throw new Error('Mehl-Sachtext nicht lesbar');
  }
  return {
    personen1: refNumber(treffer[1] as string),
    gramm1: refNumber(treffer[2] as string),
    personen2: refNumber(treffer[3] as string),
  };
}

/** Liest „Stichprobe von q Losen waren p Gewinne … alle g Lose“ (Verhältnisgleichung im Sachkontext). */
export function refLosText(prompt: string): { p: BigRat; q: BigRat; gesamt: BigRat } {
  const treffer = /Stichprobe von (\d+) Losen (?:war|waren) (\d+) .*?alle (\d+) Lose/.exec(prompt);
  if (!treffer) {
    throw new Error('Los-Sachtext nicht lesbar');
  }
  return {
    q: refNumber(treffer[1] as string),
    p: refNumber(treffer[2] as string),
    gesamt: refNumber(treffer[3] as string),
  };
}

/**
 * Unabhängiger Proportionalitätstest für die Punkte eines Teilgraphen (auch ohne
 * durchgehende Verbindung): alle Punkte mit x > 0 haben denselben Quotienten, Punkte
 * mit x = 0 liegen im Ursprung.
 */
export function refPunkteAufUrsprungsgerade(
  graph: ZuordnungsgraphFigure['graphen'][number],
): { proportional: boolean; k: number | null } {
  if (graph.achsenabschnitt !== 0) {
    return { proportional: false, k: null };
  }
  let k: number | null = null;
  for (const punkt of graph.punkte) {
    if (punkt.x === 0) {
      if (punkt.y !== 0) {
        return { proportional: false, k: null };
      }
      continue;
    }
    const quotient = punkt.y / punkt.x;
    if (k === null) {
      k = quotient;
    } else if (Math.abs(quotient - k) > 1e-9) {
      return { proportional: false, k: null };
    }
  }
  return { proportional: k !== null && k > 0, k };
}

/** Gleichwertigkeit zweier Verhältnisgleichungen derselben Unbekannten: gleicher Lösungswert. */
export function refGleichwertig(a: string, b: string): boolean {
  const la = refVerhaeltnisgleichung(a);
  const lb = refVerhaeltnisgleichung(b);
  return beq(refGleichungLoesen(la.links, la.rechts), refGleichungLoesen(lb.links, lb.rechts));
}
