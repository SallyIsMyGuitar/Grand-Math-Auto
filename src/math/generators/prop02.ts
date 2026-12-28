// M06-PROP-02: Dreisatz und Verhältnisgleichungen
// (Jahrgangsstufe 6, P2.2.5 Teil A).
//
// LehrplanPLUS Realschule 6, Lernbereich 6 „Direkte Proportionalität“:
// „stellen die direkte Proportionalität grafisch, tabellarisch und sprachlich
// dar und nutzen den Dreisatz und Verhältnisgleichungen zur Berechnung fehlender
// Größen auch in Sachverhalten“. Belegt an Grundlegende Inhalte Mathematik 6
// (Stand 19.04.2024), S. 22 (Berechnung fehlender Werte mit Verhältnisgleichung
// und mit Dreisatz).
//
// Stufe 1: einfacher Dreisatz über die Einheit (Stückpreise, Mengen,
//          gleichmäßige Leistungen).
// Stufe 2: Verhältnisgleichungen mit einer gesuchten Größe, Lösen durch Kürzen
//          und Erweitern, einfache Dezimalzahlen.
// Stufe 3: Dreisatz mit Einheitenumrechnung, Angeben aus einer Tabelle,
//          Verhältnisgleichung in einem Sachkontext.
//
// Ausschließlich direkt proportionale Zuordnungen; keine indirekte
// Proportionalität, keine formalen Bruchgleichungsumformungen, keine Rundung.
// Nenner sind nie null (Anzahlen ≥ 2, Divisoren ≥ 2).

import type {
  GeneratorDefinition,
  GeneratorRequest,
  Hint,
  MathTask,
  Rational,
  SolutionStep,
  TabelleFigure,
  TaskParamValue,
} from '../types';
import { div, fromInteger, gcd, isInteger, makeRational, mul } from '../rational';
import { createRandom, type RandomSource } from '../random';
import { convertQuantity, maszzahlText } from '../units';
import { fractionKatex } from '../formatting';
import {
  PROP_TOPIC_ID,
  angabeKatex,
  angabeText,
  dreisatzLoesung,
  zahlKatex,
  zahlText,
} from './propHelpers';
import { buildTask, choiceSet, levelOrThrow, shuffle, type ChoiceDraft } from './helpers';

const GENERATOR_ID = 'M06-PROP-02';

interface Prop2Draft {
  readonly variant: string;
  readonly params: Record<string, TaskParamValue | readonly TaskParamValue[]>;
  readonly prompt: string;
  readonly promptFormula: string | null;
  readonly figure: TabelleFigure | null;
  readonly answerType: 'number' | 'single_choice';
  readonly expected: Rational;
  /** Geforderte Antwortform; Geldbeträge ohne Formzwang (12 und 12,00 sind gleichwertig). */
  readonly requiredForm: 'integer' | 'any';
  readonly drafts: readonly ChoiceDraft[] | null;
  readonly hint1: Hint;
  readonly hint2: Hint;
  readonly solution: readonly SolutionStep[];
}

type Verb = 'kosten' | 'wiegen' | 'dauern' | 'fassen';

interface Ware {
  readonly xKopf: string;
  readonly yKopf: string;
  readonly yEinheit: string;
  readonly singular: string;
  readonly plural: string;
  /** Unbestimmter Artikel im Nominativ Singular („ein Heft“, „eine Dose“; Q12). */
  readonly artikel: 'ein' | 'eine';
  readonly verb: Verb;
  readonly gleich: string;
  /** Wert je Einheit; stets mit höchstens zwei Nachkommastellen. */
  readonly werte: readonly Rational[];
}

const WAREN: readonly Ware[] = [
  {
    xKopf: 'Anzahl Hefte',
    yKopf: 'Preis in €',
    yEinheit: '€',
    singular: 'Heft',
    artikel: 'ein',
    plural: 'Hefte',
    verb: 'kosten',
    gleich: 'Alle Hefte kosten gleich viel.',
    werte: [makeRational(1, 2), makeRational(3, 4), fromInteger(1), makeRational(6, 5), makeRational(3, 2), fromInteger(2), makeRational(12, 5), makeRational(5, 2), fromInteger(3), makeRational(16, 5)],
  },
  {
    xKopf: 'Anzahl Dosen',
    yKopf: 'Preis in €',
    yEinheit: '€',
    singular: 'Dose',
    artikel: 'eine',
    plural: 'Dosen',
    verb: 'kosten',
    gleich: 'Alle Dosen kosten gleich viel.',
    werte: [makeRational(1, 2), makeRational(3, 4), fromInteger(1), makeRational(6, 5), makeRational(3, 2), fromInteger(2), makeRational(12, 5), makeRational(5, 2), fromInteger(3)],
  },
  {
    xKopf: 'Anzahl Runden',
    yKopf: 'Zeit in min',
    yEinheit: 'min',
    singular: 'Runde',
    artikel: 'eine',
    plural: 'Runden',
    verb: 'dauern',
    gleich: 'Eine Läuferin läuft mit gleichbleibendem Tempo; alle Runden sind gleich lang.',
    werte: [makeRational(3, 4), fromInteger(1), makeRational(6, 5), makeRational(3, 2), fromInteger(2), makeRational(12, 5), makeRational(5, 2), fromInteger(3)],
  },
  {
    xKopf: 'Anzahl Flaschen',
    yKopf: 'Inhalt in ℓ',
    yEinheit: 'ℓ',
    singular: 'Flasche',
    artikel: 'eine',
    plural: 'Flaschen',
    verb: 'fassen',
    gleich: 'Alle Flaschen sind gleich groß und gleich voll gefüllt.',
    werte: [makeRational(1, 4), makeRational(1, 2), makeRational(3, 4), fromInteger(1), makeRational(5, 4), makeRational(3, 2), fromInteger(2), makeRational(5, 2)],
  },
  {
    xKopf: 'Anzahl Pakete',
    yKopf: 'Masse in kg',
    yEinheit: 'kg',
    singular: 'Paket',
    artikel: 'ein',
    plural: 'Pakete',
    verb: 'wiegen',
    gleich: 'Alle Pakete sind gleich schwer.',
    werte: [makeRational(1, 4), makeRational(1, 2), makeRational(3, 4), fromInteger(1), makeRational(3, 2), fromInteger(2), makeRational(5, 2)],
  },
];

/** Frage nach dem Wert eines einzelnen Stücks im Kontext (Q12 statt „Wert für eine einzelne Einheit“). */
function frageEinzeln(ware: Ware): string {
  const eins = `${ware.artikel} ${ware.singular}`;
  switch (ware.verb) {
    case 'kosten':
      return `Wie viel kostet ${eins}?`;
    case 'wiegen':
      return `Wie viel wiegt ${eins}?`;
    case 'dauern':
      return `Wie lange dauert ${eins}?`;
    case 'fassen':
      return `Wie viel fasst ${eins}?`;
  }
}

function satz(ware: Ware, anzahl: number, angabe: string): string {
  switch (ware.verb) {
    case 'kosten':
      return `${anzahl} ${ware.plural} kosten ${angabe}.`;
    case 'wiegen':
      return `${anzahl} ${ware.plural} wiegen ${angabe}.`;
    case 'dauern':
      return `${anzahl} ${ware.plural} dauern ${angabe}.`;
    case 'fassen':
      return `${anzahl} ${ware.plural} fassen ${angabe}.`;
  }
}

function frage(ware: Ware, anzahl: number): string {
  switch (ware.verb) {
    case 'kosten':
      return `Wie viel kosten ${anzahl} ${ware.plural}?`;
    case 'wiegen':
      return `Wie viel wiegen ${anzahl} ${ware.plural}?`;
    case 'dauern':
      return `Wie lange dauern ${anzahl} ${ware.plural}?`;
    case 'fassen':
      return `Wie viel fassen ${anzahl} ${ware.plural}?`;
  }
}

/** Gleichheit zweier exakter Werte. */
function gleichWert(a: Rational, b: Rational): boolean {
  return a.n * b.d === b.n * a.d;
}

/**
 * Verrät die Aufgabe ihre Lösung? Ja, wenn der gesuchte Wert numerisch mit einer im
 * Aufgabentext oder in der Abbildung sichtbaren Zahl derselben Größenart übereinstimmt (K02):
 * dann wäre die Antwort „abschreibbar“ bzw. die gesuchte Menge mit der angegebenen identisch.
 * Zählwerte (Anzahl der Hefte) werden nur dort verglichen, wo sie dieselbe Größenart tragen.
 */
function verraetLoesung(erwartet: Rational, sichtbar: readonly (number | Rational)[]): boolean {
  return sichtbar.some((zahl) =>
    gleichWert(erwartet, typeof zahl === 'number' ? fromInteger(zahl) : zahl),
  );
}

/** Formregel: Geldbeträge ohne Formzwang, sonst ganze Zahl bei ganzzahligen Ergebnissen. */
function formFuer(wert: Rational, einheit: string | null): 'integer' | 'any' {
  if (einheit === '€') {
    return 'any';
  }
  return isInteger(wert) ? 'integer' : 'any';
}

// ---------------------------------------------------------------------------
// Stufe 1: Dreisatz über die Einheit
// ---------------------------------------------------------------------------

const DREISATZ_N1: readonly number[] = [2, 3, 4, 5, 6];
const DREISATZ_N2: readonly number[] = [5, 6, 7, 8, 9, 10, 11, 12];
/** Zulässige (gegebene, gesuchte) Anzahlen: nie gleich, gesuchte Anzahl stets verschieden von der gegebenen. */
const DREISATZ_PAARE: readonly { readonly n1: number; readonly n2: number }[] = DREISATZ_N1.flatMap((n1) =>
  DREISATZ_N2.filter((n2) => n2 !== n1).map((n2) => ({ n1, n2 })),
);

function dreisatzAufgabe(rand: RandomSource, variant: string, auswahl: readonly Ware[]): Prop2Draft {
  const ware = rand.pick(auswahl);
  const wert = rand.pick(ware.werte);
  // Endliche Kandidatenlisten (K02): gegebene und gesuchte Anzahl sind verschieden, und der
  // gesuchte Wert stimmt mit keiner sichtbaren Zahl überein.
  const paare = DREISATZ_PAARE.filter(
    ({ n1, n2 }) => !verraetLoesung(mul(wert, fromInteger(n2)), [mul(wert, fromInteger(n1))]),
  );
  const { n1, n2 } = rand.pick(paare);
  const gesamt1 = mul(wert, fromInteger(n1));
  const gesamt2 = mul(wert, fromInteger(n2));
  return {
    variant,
    params: {
      art: variant,
      n1,
      n2,
      wert,
      gesamt1,
      gesamt2,
      einheit: ware.yEinheit,
      zaehlwort: ware.plural,
    },
    prompt: `${ware.gleich} ${satz(ware, n1, angabeText(gesamt1, ware.yEinheit))} ${frage(ware, n2)} Gib das Ergebnis in ${ware.yEinheit} an.`,
    promptFormula: null,
    figure: null,
    answerType: 'number',
    expected: gesamt2,
    requiredForm: formFuer(gesamt2, ware.yEinheit),
    drafts: null,
    hint1: {
      text: `Beim Dreisatz rechnest du zuerst auf ${ware.artikel} ${ware.singular} herunter und dann auf die gesuchte Anzahl hoch. Weil die Zuordnung direkt proportional ist, ergibt die doppelte Anzahl auch den doppelten Wert.`,
      formula: null,
    },
    hint2: {
      text: `Teile ${angabeText(gesamt1, ware.yEinheit)} durch ${n1}, um den Wert für ${ware.artikel} ${ware.singular} zu erhalten, und multipliziere anschließend mit ${n2}.`,
      formula: null,
    },
    solution: dreisatzLoesung({
      anzahl1: n1,
      betrag1: gesamt1,
      anzahl2: n2,
      betrag2: gesamt2,
      singular: ware.singular,
      plural: ware.plural,
      einheit: ware.yEinheit,
      antwort: `Das Ergebnis lautet ${angabeText(gesamt2, ware.yEinheit)}.`,
    }),
  };
}

function dreisatzEinheit(rand: RandomSource): Prop2Draft {
  const ware = rand.pick(WAREN);
  const wert = rand.pick(ware.werte);
  const anzahlen = DREISATZ_N1.filter((n) => !verraetLoesung(wert, [mul(wert, fromInteger(n))]));
  const n1 = rand.pick(anzahlen);
  const gesamt1 = mul(wert, fromInteger(n1));
  return {
    variant: 'dreisatz-einheit',
    params: { art: 'dreisatz-einheit', n1, wert, gesamt1, einheit: ware.yEinheit },
    prompt: `${ware.gleich} ${satz(ware, n1, angabeText(gesamt1, ware.yEinheit))} ${frageEinzeln(ware)} Gib das Ergebnis in ${ware.yEinheit} an.`,
    promptFormula: null,
    figure: null,
    answerType: 'number',
    expected: wert,
    requiredForm: formFuer(wert, ware.yEinheit),
    drafts: null,
    hint1: {
      text: `Rechne von ${n1} ${ware.plural} auf ${ware.artikel} ${ware.singular} herunter. Weil die Zuordnung direkt proportional ist, teilst du dazu die Angabe für alle ${n1} ${ware.plural} durch ${n1}.`,
      formula: null,
    },
    hint2: {
      text: `Teile ${angabeText(gesamt1, ware.yEinheit)} durch ${n1}.`,
      formula: null,
    },
    solution: [
      {
        text: 'Gegeben:',
        formula: `${n1}\\ \\text{${ware.plural}}\\;\\widehat{=}\\;${angabeKatex(gesamt1, ware.yEinheit)}`,
      },
      {
        text: `Beide Seiten durch ${n1} teilen:`,
        formula: `1\\ \\text{${ware.singular}}\\;\\widehat{=}\\;${angabeKatex(wert, ware.yEinheit)}`,
      },
      {
        text: `Der Wert für ${ware.artikel} ${ware.singular} ist ${angabeText(wert, ware.yEinheit)}. Das ist zugleich der Proportionalitätsfaktor der Zuordnung.`,
        formula: null,
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// Stufe 2: Verhältnisgleichungen
// ---------------------------------------------------------------------------

/** Kürzt einen Bruch und gibt (Zähler, Nenner) der gekürzten Form zurück. */
function gekuerzt(a: number, b: number): { p: number; q: number } {
  const g = gcd(a, b);
  return { p: a / g, q: b / g };
}

function verhaeltnisgleichungLoesen(rand: RandomSource): Prop2Draft {
  const { p, q } = { p: rand.int(2, 7), q: rand.int(3, 9) };
  if (p === q) {
    return verhaeltnisgleichungLoesen(rand);
  }
  const { p: kp, q: kq } = gekuerzt(p, q);
  const t = rand.int(2, 5);
  const a = kp * t;
  const b = kq * t;
  const s = rand.int(2, 9);
  const c = kp * s;
  const x = kq * s;
  if (x === c || x === b || x === a || x === kp || x === kq || a === c) {
    return verhaeltnisgleichungLoesen(rand);
  }
  return {
    variant: 'verhaeltnisgleichung-loesen',
    params: { art: 'verhaeltnisgleichung-loesen', a, b, c, x },
    prompt: 'Löse die Verhältnisgleichung. Beide Verhältnisse sind quotientengleich. Gib den Wert für x als Zahl an.',
    promptFormula: `\\tfrac{${a}}{${b}} = \\tfrac{${c}}{x}`,
    figure: null,
    answerType: 'number',
    expected: fromInteger(x),
    requiredForm: 'integer',
    drafts: null,
    hint1: {
      text: 'Bei einer Verhältnisgleichung sind beide Verhältnisse gleichwertig. Kürze zuerst den vollständig bekannten Bruch. Der zweite Bruch entsteht aus dem gekürzten durch Erweitern; vergleiche dafür die beiden Zähler.',
      formula: null,
    },
    hint2: {
      text: `Kürze ${a} und ${b} mit ihrem gemeinsamen Teiler auf ${kp} und ${kq}. Mit welcher Zahl musst du den Zähler ${kp} multiplizieren, um ${c} zu erhalten? Mit derselben Zahl erweiterst du den Nenner ${kq}.`,
      formula: null,
    },
    solution: [
      {
        text: 'Den bekannten Bruch vollständig kürzen:',
        formula: `\\tfrac{${a}}{${b}} = ${fractionKatex(makeRational(kp, kq))}`,
      },
      {
        text: `Den gekürzten Bruch so erweitern, dass der Zähler ${c} entsteht:`,
        formula: `\\tfrac{${kp}}{${kq}} = \\tfrac{${c}}{${x}}`,
      },
      {
        text: `Der gesuchte Nenner ist damit x = ${x}. Zur Probe ergibt auch der rechte Bruch gekürzt denselben Bruch.`,
        formula: null,
      },
    ],
  };
}

function verhaeltnisgleichungKuerzen(rand: RandomSource): Prop2Draft {
  const p = rand.int(2, 7);
  const q = rand.int(3, 9);
  if (p === q || gcd(p, q) !== 1) {
    return verhaeltnisgleichungKuerzen(rand);
  }
  const t = rand.int(2, 5);
  const s = rand.int(2, 9);
  const a = p * t;
  const b = q * t;
  const d = q * s;
  const x = p * s;
  if (x === a || x === b || x === d || x === p || x === q || a === d) {
    return verhaeltnisgleichungKuerzen(rand);
  }
  return {
    variant: 'verhaeltnisgleichung-kuerzen',
    params: { art: 'verhaeltnisgleichung-kuerzen', a, b, d, x },
    prompt: 'Löse die Verhältnisgleichung. Beide Verhältnisse sind quotientengleich. Gib den Wert für x als Zahl an.',
    promptFormula: `\\tfrac{${a}}{${b}} = \\tfrac{x}{${d}}`,
    figure: null,
    answerType: 'number',
    expected: fromInteger(x),
    requiredForm: 'integer',
    drafts: null,
    hint1: {
      text: 'Kürze zuerst den vollständig bekannten Bruch. Der zweite Bruch entsteht aus dem gekürzten durch Erweitern; vergleiche dafür die beiden Nenner.',
      formula: null,
    },
    hint2: {
      text: `Kürze ${a} und ${b} vollständig auf ${p} und ${q}. Mit welcher Zahl musst du den Nenner ${q} multiplizieren, um ${d} zu erhalten? Mit derselben Zahl erweiterst du den Zähler ${p}.`,
      formula: null,
    },
    solution: [
      { text: 'Den bekannten Bruch vollständig kürzen:', formula: `\\tfrac{${a}}{${b}} = ${fractionKatex(makeRational(p, q))}` },
      {
        text: `Den gekürzten Bruch auf den Nenner ${d} erweitern:`,
        formula: `\\tfrac{${p}}{${q}} = \\tfrac{${x}}{${d}}`,
      },
      { text: `Der gesuchte Zähler ist damit x = ${x}.`, formula: null },
    ],
  };
}

/** Eine Gleichungsoption a : b = c : x mit den drei bekannten Zahlen in Lesereihenfolge. */
type Dreier = readonly [Rational, Rational, Rational];

/** Lösungswert von a : b = c : x durch Kreuzmultiplikation (a · x = b · c). */
function loesungswert([a, b, c]: Dreier): Rational {
  return div(mul(b, c), a);
}

/** Endlicher Dezimalbruch (Nenner enthält nur die Faktoren 2 und 5): der Wert ist ohne Rundung darstellbar. */
function istEndlicherDezimalbruch(wert: Rational): boolean {
  let d = wert.d;
  for (const faktor of [2, 5]) {
    while (d % faktor === 0) d /= faktor;
  }
  return d === 1;
}

/**
 * Vier Gleichungsoptionen mit identischer Struktur a : b = c : x (K05b, P2.2.5.3). Je Gleichungsposition
 * stehen genau zwei verschiedene Zahlen, jede genau zweimal: Position a ∈ {n1, a'}, b ∈ {g1, b'},
 * c ∈ {n2, c'}. Die vier Optionen sind die Kombinationen mit gerader Anzahl von Ersetzungen:
 *   richtig  (n1, g1, n2),  (n1, b', c'),  (a', g1, c'),  (a', b', n2).
 * Jede falsche Option unterscheidet sich von der richtigen in genau zwei Plätzen; keine Zahl kommt nur
 * in einer Option vor. Die Ersatzzahlen a' (Anzahl), c' (Anzahl) und b' (Vielfaches des Stückwerts)
 * stammen aus denselben Bereichen wie n1, n2 und g1 und werden aus endlichen Listen gewählt. Zulässig
 * ist eine Wahl nur, wenn die vier Lösungswerte paarweise verschieden, positiv und endliche Dezimalbrüche sind.
 */
function optionsKandidatenBerechnen(
  wert: Rational,
  n1: number,
  n2: number,
): { richtig: Dreier; falsche: readonly (readonly [Dreier, Dreier, Dreier])[] } {
  const g1 = mul(wert, fromInteger(n1));
  const gesamt2 = mul(wert, fromInteger(n2));
  const richtig: Dreier = [fromInteger(n1), g1, fromInteger(n2)];
  const falsche: (readonly [Dreier, Dreier, Dreier])[] = [];
  for (let a = 2; a <= 5; a++) {
    for (let k = 2; k <= 6; k++) {
      for (let c = 6; c <= 9; c++) {
        if (a === n1 || k === n1 || c === n2) continue;
        const a2 = fromInteger(a);
        const b2 = mul(wert, fromInteger(k));
        const c2 = fromInteger(c);
        const b: Dreier = [fromInteger(n1), b2, c2];
        const cc: Dreier = [a2, g1, c2];
        const d: Dreier = [a2, b2, fromInteger(n2)];
        const werte = [gesamt2, loesungswert(b), loesungswert(cc), loesungswert(d)];
        const verschieden = werte.every((w, i) => werte.findIndex((v) => gleichWert(v, w)) === i);
        // Alle sechs Zahlen verschieden: keine Zahl steht in mehreren Positionen (kein neues Häufigkeitsmuster).
        const zahlen = [richtig[0], richtig[1], richtig[2], a2, b2, c2];
        const sechsVerschieden = zahlen.every((z, i) => zahlen.findIndex((v) => gleichWert(v, z)) === i);
        if (verschieden && sechsVerschieden && werte.every((w) => w.n > 0 && istEndlicherDezimalbruch(w))) {
          falsche.push([b, cc, d]);
        }
      }
    }
  }
  return { richtig, falsche };
}

const optionsCache = new Map<string, ReturnType<typeof optionsKandidatenBerechnen>>();

/** Zwischengespeicherte, rein deterministische Kandidatenliste (gleiche Eingabe, gleiche Liste). */
function optionsKandidaten(wert: Rational, n1: number, n2: number): ReturnType<typeof optionsKandidatenBerechnen> {
  const schluessel = `${wert.n}/${wert.d}|${n1}|${n2}`;
  let treffer = optionsCache.get(schluessel);
  if (treffer === undefined) {
    treffer = optionsKandidatenBerechnen(wert, n1, n2);
    optionsCache.set(schluessel, treffer);
  }
  return treffer;
}

function verhaeltnisgleichungAuswahl(rand: RandomSource): Prop2Draft {
  const ware = rand.pick(WAREN);
  // Endliche Kandidatenliste statt Zufallsschleife: alle (Stückwert, n1, n2) mit mindestens einer
  // zulässigen symmetrischen Optionswahl. Die Stelle von x ist konstant: rechter Nenner (a : b = c : x).
  // Der Rang des richtigen Lösungswerts unter den vier Werten wird zufällig vorgegeben (0–3), damit er
  // keine Erkennungsregel liefert; gibt es für den Zielrang keinen Kandidaten, gilt die ganze Liste.
  const eintraege: { wert: Rational; n1: number; n2: number; falsche: readonly [Dreier, Dreier, Dreier]; rang: number }[] = [];
  for (const wert of ware.werte) {
    for (let n1 = 2; n1 <= 5; n1++) {
      for (let n2 = 6; n2 <= 9; n2++) {
        const gesamt = mul(wert, fromInteger(n2));
        for (const falsche of optionsKandidaten(wert, n1, n2).falsche) {
          const rang = falsche.filter((z) => loesungswert(z).n * gesamt.d < gesamt.n * loesungswert(z).d).length;
          eintraege.push({ wert, n1, n2, falsche, rang });
        }
      }
    }
  }
  const zielRang = rand.int(0, 3);
  const passend = eintraege.filter((eintrag) => eintrag.rang === zielRang);
  const { wert, n1, n2, falsche } = rand.pick(passend.length > 0 ? passend : eintraege);
  const gesamt1 = mul(wert, fromInteger(n1));
  const gesamt2 = mul(wert, fromInteger(n2));
  const gewaehlteRichtige = optionsKandidaten(wert, n1, n2).richtig;
  const dreier: Dreier[] = [gewaehlteRichtige, ...falsche];
  const plaetzeMit = (z: Dreier): (Rational | 'x')[] => [z[0], z[1], z[2], 'x'];
  const darstellung = (plaetze: readonly (Rational | 'x')[], text: (wert: Rational) => string): string[] =>
    plaetze.map((platz) => (platz === 'x' ? 'x' : text(platz)));
  const optionen = dreier.map((z) => {
    const plaetze = plaetzeMit(z);
    const t = darstellung(plaetze, zahlText);
    const k = darstellung(plaetze, zahlKatex);
    return {
      text: `${t[0]} : ${t[1]} = ${t[2]} : ${t[3]}`,
      formula: `\\tfrac{${k[0]}}{${k[1]}} = \\tfrac{${k[2]}}{${k[3]}}`,
    };
  });
  const gemischt = shuffle(optionen, rand);
  const eingesetzt = darstellung(
    plaetzeMit(gewaehlteRichtige).map((platz) => (platz === 'x' ? gesamt2 : platz)),
    zahlKatex,
  );
  return {
    variant: 'verhaeltnisgleichung-auswahl',
    params: {
      art: 'verhaeltnisgleichung-auswahl',
      n1,
      n2,
      gesamt1,
      gesamt2,
      gleichungen: optionen.map((option) => option.formula),
    },
    prompt: `${ware.gleich} ${satz(ware, n1, angabeText(gesamt1, ware.yEinheit))} ${frage(ware, n2)} Welche Verhältnisgleichung stellt den Sachverhalt richtig dar?`,
    promptFormula: null,
    figure: null,
    answerType: 'single_choice',
    expected: fromInteger(0),
    requiredForm: 'any',
    drafts: gemischt.map((option) => ({
      text: option.text,
      formula: option.formula,
      correct: option === optionen[0],
    })),
    hint1: {
      text: 'Bei einer direkten Proportionalität sind die Verhältnisse quotientengleich. Entweder steht in beiden Verhältnissen dasselbe (Betrag zu Anzahl), oder es werden gleichartige Größen verglichen (Anzahl zu Anzahl, Betrag zu Betrag).',
      formula: null,
    },
    hint2: {
      text: 'Prüfe für jede Gleichung, welcher Wert sich für x ergibt: Multipliziere dazu über Kreuz und vergleiche das Ergebnis mit einer Überschlagsrechnung.',
      formula: null,
    },
    solution: [
      {
        text: 'Richtig ist die Gleichung, in der beide Verhältnisse quotientengleich aufgebaut sind (gleichartige Größen entsprechen einander):',
        formula: (optionen[0] as { formula: string }).formula,
      },
      {
        text: 'Zur Probe den berechneten Wert für x einsetzen (über Kreuz multiplizieren bzw. Kürzen und Erweitern):',
        formula: `${eingesetzt[0]} : ${eingesetzt[1]} = ${eingesetzt[2]} : ${eingesetzt[3]}`,
      },
      {
        text: `Die Gleichung liefert x = ${zahlText(gesamt2)} ${ware.yEinheit}; die anderen Gleichungen liefern einen anderen Wert.`,
        formula: null,
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// Stufe 3: Einheitenumrechnung, Tabelle, Sachkontext
// ---------------------------------------------------------------------------

const MEHL_KONTEXT = {
  personen: [3, 4, 5, 6, 8] as const,
  grammJePerson: [120, 150, 180, 200] as const,
};

function dreisatzEinheiten(rand: RandomSource): Prop2Draft {
  // Endliche Kandidatenliste (K02): das Ergebnis in kg stimmt mit keiner sichtbaren Zahl überein.
  const kombinationen = MEHL_KONTEXT.personen.flatMap((personen1) =>
    MEHL_KONTEXT.grammJePerson.flatMap((gramm) =>
      ([10, 12, 15, 20] as const)
        .filter(
          (personen2) =>
            !verraetLoesung(convertQuantity(fromInteger(gramm * personen2), 'g', 'kg'), [
              convertQuantity(fromInteger(gramm * personen1), 'g', 'kg'),
            ]),
        )
        .map((personen2) => ({ personen1, gramm, personen2 })),
    ),
  );
  const { personen1, gramm, personen2 } = rand.pick(kombinationen);
  const gesamt1 = gramm * personen1;
  const gesamt2 = gramm * personen2;
  const ergebnis = convertQuantity(fromInteger(gesamt2), 'g', 'kg');
  return {
    variant: 'dreisatz-einheiten',
    params: {
      art: 'dreisatz-einheiten',
      personen1,
      personen2,
      grammJePerson: gramm,
      gesamt1,
      gesamt2,
      einheit: 'kg',
    },
    prompt: `Für ${personen1} Personen werden ${gesamt1} g Mehl benötigt; alle Portionen sind gleich groß. Wie viel Mehl braucht man für ${personen2} Personen? Gib das Ergebnis in Kilogramm (kg) an.`,
    promptFormula: null,
    figure: null,
    answerType: 'number',
    expected: ergebnis,
    requiredForm: formFuer(ergebnis, 'kg'),
    drafts: null,
    hint1: {
      text: 'Rechne zuerst mit dem Dreisatz auf eine Person herunter und dann auf die gesuchte Personenzahl hoch. Anschließend formst du die Masse von Gramm in Kilogramm um.',
      formula: `1\\ \\text{kg} = 1000\\ \\text{g}`,
    },
    hint2: {
      text: `Teile ${gesamt1} g durch ${personen1} und multipliziere mit ${personen2}. Teile das Ergebnis danach durch 1000, um Kilogramm zu erhalten.`,
      formula: null,
    },
    solution: [
      {
        text: 'Gegeben:',
        formula: `${personen1}\\ \\text{Personen}\\;\\widehat{=}\\;${gesamt1}\\ \\text{g}`,
      },
      {
        text: `Beide Seiten durch ${personen1} teilen:`,
        formula: `1\\ \\text{Person}\\;\\widehat{=}\\;${gramm}\\ \\text{g}`,
      },
      {
        text: `Beide Seiten mit ${personen2} vervielfachen:`,
        formula: `${personen2}\\ \\text{Personen}\\;\\widehat{=}\\;${gesamt2}\\ \\text{g}`,
      },
      {
        text: `Von Gramm in Kilogramm umrechnen:`,
        formula: `${gesamt2}\\ \\text{g} = \\tfrac{${gesamt2}}{1000}\\ \\text{kg} = ${zahlKatex(ergebnis)}\\ \\text{kg}`,
      },
      { text: `Das Ergebnis lautet ${maszzahlText(ergebnis)} kg.`, formula: null },
    ],
  };
}

function dreisatzTabelle(rand: RandomSource): Prop2Draft {
  const kombinationen = MEHL_KONTEXT.grammJePerson.flatMap((gramm) =>
    ([3, 4, 5] as const).flatMap((personen1) =>
      ([6, 7, 8] as const).flatMap((personen2) =>
        ([10, 12, 15, 20] as const)
          .filter(
            (personen3) =>
              !verraetLoesung(convertQuantity(fromInteger(gramm * personen3), 'g', 'kg'), [
                convertQuantity(fromInteger(gramm * personen1), 'g', 'kg'),
                convertQuantity(fromInteger(gramm * personen2), 'g', 'kg'),
              ]),
          )
          .map((personen3) => ({ gramm, personen1, personen2, personen3 })),
      ),
    ),
  );
  const { gramm, personen1, personen2, personen3 } = rand.pick(kombinationen);
  const gesamt1 = gramm * personen1;
  const gesamt2 = gramm * personen2;
  const gesamt3 = gramm * personen3;
  const ergebnis = convertQuantity(fromInteger(gesamt3), 'g', 'kg');
  return {
    variant: 'dreisatz-tabelle',
    params: {
      art: 'dreisatz-tabelle',
      personen1,
      personen2,
      personen3,
      grammJePerson: gramm,
      gesamt1,
      gesamt2,
      gesamt3,
    },
    prompt: `Die Tabelle zeigt die benötigte Mehlmenge für verschiedene Personenzahlen; alle Portionen sind gleich groß. Berechne die fehlende Masse. Gib das Ergebnis in Kilogramm (kg) an.`,
    promptFormula: null,
    figure: {
      kind: 'tabelle',
      spalten: ['Anzahl Personen', 'Masse in g'],
      zeilen: [
        [String(personen1), String(gesamt1)],
        [String(personen2), String(gesamt2)],
        [String(personen3), '?'],
      ],
    },
    answerType: 'number',
    expected: ergebnis,
    requiredForm: formFuer(ergebnis, 'kg'),
    drafts: null,
    hint1: {
      text: 'Entnimm einer vollständigen Zeile der Tabelle den Wert für eine Person und prüfe ihn an der zweiten Zeile. Danach rechnest du auf die gesuchte Personenzahl hoch und formst in Kilogramm um.',
      formula: null,
    },
    hint2: {
      text: `Dividiere ${gesamt1} durch ${personen1} und ${gesamt2} durch ${personen2}; beide Ergebnisse müssen gleich sein. Multipliziere diesen Wert mit ${personen3} und teile die Masse anschließend durch 1000.`,
      formula: null,
    },
    solution: [
      {
        text: 'Wert für eine Person aus der ersten Zeile:',
        formula: `${gesamt1}\\ \\text{g} : ${personen1} = ${gramm}\\ \\text{g}`,
      },
      {
        text: 'Kontrolle mit der zweiten Zeile:',
        formula: `${gesamt2}\\ \\text{g} : ${personen2} = ${gramm}\\ \\text{g}`,
      },
      {
        text: `Auf ${personen3} Personen hochrechnen:`,
        formula: `${personen3} \\cdot ${gramm}\\ \\text{g} = ${gesamt3}\\ \\text{g}`,
      },
      {
        text: 'In Kilogramm umrechnen:',
        formula: `${gesamt3}\\ \\text{g} = \\tfrac{${gesamt3}}{1000}\\ \\text{kg} = ${zahlKatex(ergebnis)}\\ \\text{kg}`,
      },
      { text: `Das Ergebnis lautet ${maszzahlText(ergebnis)} kg.`, formula: null },
    ],
  };
}

function verhaeltnisgleichungSachkontext(rand: RandomSource): Prop2Draft {
  const p = rand.int(1, 4);
  const q = rand.int(5, 9);
  const faktor = rand.int(3, 9);
  const gesamt = q * faktor;
  const x = p * faktor;
  if (x === q || x === p || x === gesamt) {
    return verhaeltnisgleichungSachkontext(rand);
  }
  return {
    variant: 'verhaeltnisgleichung-sachkontext',
    params: { art: 'verhaeltnisgleichung-sachkontext', p, q, gesamt, x },
    prompt: `Bei einer Stichprobe von ${q} Losen ${p === 1 ? 'war 1 Gewinn' : `waren ${p} Gewinne`}. Man nimmt an, dass dieses Verhältnis für alle ${gesamt} Lose gilt. Wie viele Gewinne sind unter allen ${gesamt} Losen zu erwarten? Gib das Ergebnis als Zahl an.`,
    promptFormula: `\\tfrac{${p}}{${q}} = \\tfrac{x}{${gesamt}}`,
    figure: null,
    answerType: 'number',
    expected: fromInteger(x),
    requiredForm: 'integer',
    drafts: null,
    hint1: {
      text: 'Das Verhältnis „Gewinne zu Losen“ ist in der Stichprobe und in der Gesamtmenge gleich. Stelle daraus eine Verhältnisgleichung auf; der zweite Bruch entsteht aus dem ersten durch Erweitern. Vergleiche dafür die beiden Nenner.',
      formula: null,
    },
    hint2: {
      text: `Mit welcher Zahl musst du den Nenner ${q} multiplizieren, um ${gesamt} zu erhalten? Mit derselben Zahl erweiterst du den Zähler ${p}.`,
      formula: null,
    },
    solution: [
      {
        text: `Erweiterungsfaktor aus den beiden Nennern bestimmen (${q} soll zu ${gesamt} werden):`,
        formula: `${gesamt} : ${q} = ${faktor}`,
      },
      {
        text: `Den Zähler ${p} mit demselben Faktor multiplizieren:`,
        formula: `${p} \\cdot ${faktor} = ${x}`,
      },
      {
        text: 'Beide Brüche sind damit gleichwertig:',
        formula: `\\tfrac{${p}}{${q}} = \\tfrac{${x}}{${gesamt}}`,
      },
      { text: `Unter allen ${gesamt} Losen sind ${x} ${x === 1 ? 'Gewinn' : 'Gewinne'} zu erwarten.`, formula: null },
    ],
  };
}

// ---------------------------------------------------------------------------
// Generator
// ---------------------------------------------------------------------------

function level1(request: GeneratorRequest): Prop2Draft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  const art = rand.int(0, 2);
  if (art === 0) return dreisatzAufgabe(rand, 'dreisatz-hochrechnen', WAREN.filter((ware) => ware.verb === 'kosten' || ware.verb === 'wiegen'));
  if (art === 1) return dreisatzEinheit(rand);
  return dreisatzAufgabe(rand, 'dreisatz-leistung', WAREN.filter((ware) => ware.verb === 'dauern' || ware.verb === 'fassen'));
}

function level2(request: GeneratorRequest): Prop2Draft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  const art = rand.int(0, 2);
  if (art === 0) return verhaeltnisgleichungLoesen(rand);
  if (art === 1) return verhaeltnisgleichungKuerzen(rand);
  return verhaeltnisgleichungAuswahl(rand);
}

function level3(request: GeneratorRequest): Prop2Draft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const art = rand.int(0, 2);
  if (art === 0) return dreisatzEinheiten(rand);
  if (art === 1) return dreisatzTabelle(rand);
  return verhaeltnisgleichungSachkontext(rand);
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
    const gewaehlt = choiceSet(draft.drafts ?? [], rand);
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

export const prop02: GeneratorDefinition = {
  generatorId: GENERATOR_ID,
  topicId: PROP_TOPIC_ID,
  grade: 6,
  generate,
};
