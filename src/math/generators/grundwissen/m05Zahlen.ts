// GK-2 Herr Ziffer (Jgst. 5, LB 1 und LB 2): Zahlenmengen, Fachbegriffe, Potenzen, Runden, Teilbarkeit, Rechenvorteile,
// Zahlengerade, Betrag und Vorzeichen. Fachlich zu prüfen, nicht freigegeben.
import type { ZahlengeradeFigure } from '../../types';
import { abs, familie, felder, kl, reihenfolge, waehle, waehleFormel, waehleText, z, zahl, ziehe } from './bau';

const LB1 = 'RS-M5-LB1';
const LB2 = 'RS-M5-LB2';

const N = '\\mathbb{N}';
const N0 = '\\mathbb{N}_0';
const Z = '\\mathbb{Z}';

// ---------------------------------------------------------------------------
// M05-GW-01 Zahlenmengen und Fachbegriffe (GW5-01, GW5-02)
// ---------------------------------------------------------------------------

type Op = '+' | '-' | '*' | ':';
const OPS: Record<Op, { term: string; teile: readonly [string, string]; zeichen: string; art: string }> = {
  '+': { term: 'Summe', teile: ['Summand', 'Summand'], zeichen: '+', art: 'addiert' },
  '-': { term: 'Differenz', teile: ['Minuend', 'Subtrahend'], zeichen: '-', art: 'subtrahiert' },
  '*': { term: 'Produkt', teile: ['Faktor', 'Faktor'], zeichen: '\\cdot', art: 'multipliziert' },
  ':': { term: 'Quotient', teile: ['Dividend', 'Divisor'], zeichen: ':', art: 'dividiert' },
};
const ALLE_BEGRIFFE = ['Summand', 'Minuend', 'Subtrahend', 'Faktor', 'Dividend', 'Divisor', 'Summe', 'Differenz', 'Produkt', 'Quotient'];

const MENGEN = {
  wahr: [`0 \\in ${N0}`, `0 \\notin ${N}`, `0 \\in ${Z}`],
  falsch: [`0 \\in ${N}`, `0 \\notin ${N0}`, `0 \\notin ${Z}`],
};

export const M05_GW_01 = familie('M05-GW-01', LB1, 5, [
  {
    fachbegriff: (r) => {
      const op = r.pick(['+', '-', '*', ':'] as const);
      const o = OPS[op];
      const [a, b] =
        op === '*' ? [r.int(3, 12), r.int(13, 25)] : op === ':' ? ((d) => [d * r.int(13, 20), d] as const)(r.int(3, 9)) : [r.int(41, 98), r.int(12, 39)];
      const stelle = r.int(0, 2);
      const richtig = stelle === 2 ? o.term : o.teile[stelle]!;
      const formel = `${a} ${o.zeichen} ${b}`;
      return {
        params: { op, a, b, stelle },
        text: stelle === 2 ? 'Wähle aus: Wie heißt dieser Term?' : `Wähle aus: Wie heißt die Zahl ${stelle === 0 ? a : b} in diesem Term?`,
        formel,
        antwort: waehleText(richtig, waehle(r, ALLE_BEGRIFFE.filter((x) => x !== richtig), 3)),
        tipps: [`In diesem Term wird ${o.art}. Jede Rechenart hat eigene Fachbegriffe.`, 'Überlege, ob nach dem ganzen Term oder nach einer der beiden Zahlen gefragt ist.'],
        loesung: [`Der ganze Term ist eine ${op === '*' ? 'Multiplikation und heißt Produkt' : op === ':' ? 'Division und heißt Quotient' : op === '+' ? 'Addition und heißt Summe' : 'Subtraktion und heißt Differenz'}.`, o.teile[0] === o.teile[1] ? `Beide Zahlen heißen ${o.teile[0]}.` : `Die Zahl ${a} ist der ${o.teile[0]}, die Zahl ${b} ist der ${o.teile[1]}.`, `Gesucht ist also der Begriff „${richtig}“.`],
      };
    },
    zugehoerigkeit: (r) => {
      const n = r.int(2, 40);
      const m = r.int(2, 40);
      const wahr = [`-${n} \\in ${Z}`, `-${n} \\notin ${N}`, `${m} \\in ${Z}`, `-${n} \\notin ${N0}`, ...MENGEN.wahr];
      const falsch = [`-${n} \\in ${N}`, `-${n} \\in ${N0}`, `-${n} \\notin ${Z}`, `${m} \\notin ${Z}`, ...MENGEN.falsch];
      const richtig = r.pick(wahr);
      return {
        params: { n, m, aussage: richtig },
        text: 'Wähle die wahre Aussage aus.',
        antwort: waehleFormel(richtig, waehle(r, falsch, 3)),
        tipps: [['Das Zeichen ∈ bedeutet „ist Element von“, ∉ bedeutet „ist nicht Element von“. Die natürlichen Zahlen beginnen mit 1:', `${N} = \\{1;\\ 2;\\ 3;\\ \\ldots\\}`], ['Kommt die Null dazu, schreibt man:', `${N0} = \\{0;\\ 1;\\ 2;\\ 3;\\ \\ldots\\}`]],
        loesung: [['Zu den ganzen Zahlen gehören die natürlichen Zahlen, die Null und die negativen ganzen Zahlen:', `${Z} = \\{\\ldots;\\ -2;\\ -1;\\ 0;\\ 1;\\ 2;\\ \\ldots\\}`], ['Wahr ist deshalb nur:', richtig]],
      };
    },
  },
  {
    vergleichszeichen: (r) => {
      const [a, b, c] = [-r.int(2, 20), r.int(2, 15), -r.int(2, 20)];
      const links = a + b;
      const rechts = r.int(0, 3) === 0 ? links : c;
      const zeichen = links < rechts ? '<' : links > rechts ? '>' : '=';
      return {
        params: { a, b, rechts },
        text: 'Welches Zeichen gehört in das Kästchen, damit eine wahre Aussage entsteht? Wähle aus.',
        formel: `${a} + ${b} \\;\\square\\; ${rechts}`,
        antwort: waehleFormel(zeichen, ['<', '>', '='].filter((x) => x !== zeichen)),
        tipps: ['Berechne zuerst den Wert der Summe auf der linken Seite.', 'Auf der Zahlengeraden liegt die kleinere Zahl weiter links.'],
        loesung: [['Linke Seite berechnen:', `${a} + ${b} = ${links}`], ['Beide Seiten vergleichen:', `${links} ${zeichen} ${rechts}`]],
      };
    },
    'term-aus-worten': (r) => {
      if (r.bool()) {
        const d = r.int(3, 9);
        const q = r.int(4, 12);
        const b = r.int(11, 39);
        const a = d * q + b;
        return {
          params: { a, b, d },
          text: `Dividiere die Differenz aus ${a} und ${b} durch ${d}. Berechne den Wert des Terms.`,
          antwort: zahl(q),
          tipps: ['Schreibe zuerst den Term auf. Die Differenz gehört in eine Klammer.', `Bei „Differenz aus ${a} und ${b}“ ist ${a} der Minuend.`],
          loesung: [['Term aufstellen:', `(${a} - ${b}) : ${d}`], ['Klammer zuerst berechnen:', `(${a} - ${b}) : ${d} = ${a - b} : ${d} = ${q}`]],
        };
      }
      const [a, b, c] = [r.int(3, 9), r.int(3, 9), r.int(12, 60)];
      return {
        params: { a, b, c },
        text: `Addiere zu ${c} das Produkt aus ${a} und ${b}. Berechne den Wert des Terms.`,
        antwort: zahl(c + a * b),
        tipps: ['Schreibe zuerst den Term auf: Welche Zahl ist der erste Summand?', 'Beachte „Punkt vor Strich“.'],
        loesung: [['Term aufstellen:', `${c} + ${a} \\cdot ${b}`], ['Produkt zuerst berechnen:', `${c} + ${a} \\cdot ${b} = ${c} + ${a * b} = ${c + a * b}`]],
      };
    },
  },
  {
    'fehlender-teil': (r) => {
      const [d, q] = [r.int(4, 12), r.int(6, 15)];
      const art = r.int(0, 2);
      if (art === 0)
        return {
          params: { art, d, q },
          text: `Der Divisor ist ${d}, der Wert des Quotienten ist ${q}. Berechne den Dividenden.`,
          antwort: zahl(d * q),
          tipps: ['Der Dividend ist die Zahl, die geteilt wird.', 'Nutze die Umkehraufgabe zur Division.'],
          loesung: [['Gleichung aufschreiben:', `\\square : ${d} = ${q}`], ['Umkehraufgabe:', `${q} \\cdot ${d} = ${q * d}`]],
        };
      const [m, s] = [r.int(60, 140), r.int(15, 55)];
      if (art === 1)
        return {
          params: { art, m, s },
          text: `Der Minuend ist ${m}, der Wert der Differenz ist ${m - s}. Berechne den Subtrahenden.`,
          antwort: zahl(s),
          tipps: ['Der Subtrahend ist die Zahl, die abgezogen wird.', 'Schreibe die Rechnung mit einem Kästchen für die gesuchte Zahl auf.'],
          loesung: [['Gleichung aufschreiben:', `${m} - \\square = ${m - s}`], ['Subtrahend berechnen:', `${m} - ${m - s} = ${s}`]],
        };
      return {
        params: { art, m, s },
        text: `Der Subtrahend ist ${s}, der Wert der Differenz ist ${m}. Berechne den Minuenden.`,
        antwort: zahl(m + s),
        tipps: ['Der Minuend ist die Zahl, von der abgezogen wird.', 'Nutze die Umkehraufgabe zur Subtraktion.'],
        loesung: [['Gleichung aufschreiben:', `\\square - ${s} = ${m}`], ['Umkehraufgabe:', `${m} + ${s} = ${m + s}`]],
      };
    },
    'worte-verschachtelt': (r) => {
      const [a, b, c, d] = [r.int(3, 9), r.int(3, 9), r.int(14, 25), r.int(5, 12)];
      return {
        params: { a, b, c, d },
        text: `Multipliziere die Summe aus ${a} und ${b} mit der Differenz aus ${c} und ${d}. Berechne den Wert des Terms.`,
        antwort: zahl((a + b) * (c - d)),
        tipps: ['Der Term besteht aus zwei Klammern. Welches Rechenzeichen steht dazwischen?', 'Berechne beide Klammern, bevor du multiplizierst.'],
        loesung: [['Term aufstellen:', `(${a} + ${b}) \\cdot (${c} - ${d})`], ['Klammern berechnen und multiplizieren:', `${a + b} \\cdot ${c - d} = ${(a + b) * (c - d)}`]],
      };
    },
    'menge-zaehlen': (r) => {
      const [a, b] = [-r.int(2, 9), r.int(2, 9)];
      const [l, k] = [r.bool(), r.bool()];
      const [von, bis] = [l ? a : a + 1, k ? b : b - 1];
      const liste = Array.from({ length: bis - von + 1 }, (_, i) => von + i);
      return {
        params: { a, b, linksGleich: l, rechtsGleich: k },
        text: 'Gib an, wie viele ganze Zahlen x die Bedingung erfüllen.',
        formel: `${a} ${l ? '\\leq' : '<'} x ${k ? '\\leq' : '<'} ${b}`,
        antwort: zahl(liste.length),
        tipps: ['Schreibe alle passenden Zahlen der Reihe nach auf. Vergiss die Null nicht.', 'Bei ≤ gehört die Grenze dazu, bei < nicht.'],
        loesung: [['Passende Zahlen aufschreiben:', liste.join(';\\ ')], `Das sind ${liste.length} Zahlen.`],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M05-GW-02 Potenzen und Quadratzahlen (GW5-03, GW5-04, GW5-06)
// ---------------------------------------------------------------------------

const POTENZEN: readonly (readonly [number, number])[] = [
  ...[3, 4, 5, 6, 7].map((e) => [2, e] as const),
  ...[3, 4].map((e) => [3, e] as const),
  [4, 3], [5, 3], [6, 3], [10, 3], [10, 4], [10, 5], [10, 6], [20, 2], [30, 2], [1, 8], [20, 3], [5, 4], [4, 4], [50, 2], [7, 3],
];
const mal = (a: number, n: number): string => Array.from({ length: n }, () => a).join(' \\cdot ');

export const M05_GW_02 = familie('M05-GW-02', LB1, 5, [
  {
    'potenz-schreiben': (r) => {
      const [a, n] = ziehe(r, (q) => [q.int(2, 12), q.int(3, 7)] as const, ([x, y]) => x !== y);
      return {
        params: { a, n },
        text: 'Schreibe das Produkt als Potenz. Gib Basis und Exponent an.',
        formel: mal(a, n),
        antwort: felder([['Basis:'], a], [['Exponent:'], n]),
        tipps: ['Die Basis ist der Faktor, der immer wieder vorkommt.', 'Der Exponent gibt an, wie oft dieser Faktor vorkommt. Zähle genau.'],
        loesung: [`Der Faktor ${a} kommt ${n}-mal vor.`, ['Als Potenz:', `${mal(a, n)} = ${a}^{${n}}`], `Die Basis ist ${a}, der Exponent ist ${n}.`],
      };
    },
    quadratzahl: (r) => {
      const n = r.int(2, 20);
      return {
        params: { n },
        text: 'Berechne die Quadratzahl.',
        formel: `${n}^2`,
        antwort: zahl(n * n),
        tipps: ['Eine Zahl zu quadrieren heißt, sie mit sich selbst zu multiplizieren.', n > 10 ? 'Zerlege einen Faktor in Zehner und Einer und addiere die Teilprodukte.' : 'Diese Aufgabe steht im kleinen Einmaleins.'],
        loesung: [['Als Produkt schreiben und berechnen:', `${n}^2 = ${n} \\cdot ${n} = ${n * n}`]],
      };
    },
  },
  {
    potenzwert: (r) => {
      const [a, n] = r.pick(POTENZEN);
      return {
        params: { a, n },
        text: 'Berechne den Wert der Potenz.',
        formel: `${a}^{${n}}`,
        antwort: zahl(a ** n),
        tipps: ['Schreibe die Potenz zuerst als Produkt aus gleichen Faktoren.', 'Der Exponent gibt die Anzahl der Faktoren an. Rechne Schritt für Schritt.'],
        loesung: [['Als Produkt schreiben und berechnen:', `${a}^{${n}} = ${mal(a, n)} = ${a ** n}`]],
      };
    },
    'quadratzahl-umkehr': (r) => {
      const n = r.int(6, 20);
      return {
        params: { n },
        text: 'Welche natürliche Zahl gehört in das Kästchen? Gib sie an.',
        formel: `\\square^2 = ${n * n}`,
        antwort: zahl(n),
        tipps: ['Gesucht ist die Zahl, die mit sich selbst multipliziert die angegebene Quadratzahl ergibt.', 'Achte auf die letzte Ziffer der Quadratzahl. Sie schränkt die Einerziffer der gesuchten Zahl ein.'],
        loesung: [['Passende Quadratzahl finden:', `${n} \\cdot ${n} = ${n * n}`], ['Also gilt:', `${n}^2 = ${n * n}`]],
      };
    },
    'potenz-benennen': (r) => {
      const [a, n] = ziehe(r, (q) => [q.int(2, 9), q.int(2, 6)] as const, ([x, y]) => x !== y && x * y !== x ** y);
      const wahr = [`${a} ist die Basis der Potenz.`, `${n} ist der Exponent der Potenz.`, `Die Potenz ist ein Produkt aus ${n} gleichen Faktoren.`];
      return {
        params: { a, n },
        text: 'Welche Aussage über diese Potenz ist wahr? Wähle aus.',
        formel: `${a}^{${n}}`,
        antwort: waehleText(r.pick(wahr), waehle(r, [`${n} ist die Basis der Potenz.`, `${a} ist der Exponent der Potenz.`, `Die Potenz ist ein Produkt aus ${a} gleichen Faktoren.`, `Die Potenz bedeutet ${a} · ${n}.`], 3)),
        tipps: ['Die Basis heißt auch Grundzahl, der Exponent heißt auch Hochzahl.', 'Schreibe die Potenz als Produkt.'],
        loesung: [['Die Potenz als Produkt:', `${a}^{${n}} = ${mal(a, n)}`], `Die Basis ist ${a}, der Exponent ist ${n}. Der Exponent gibt die Anzahl der gleichen Faktoren an.`],
      };
    },
  },
  {
    'potenz-vor-punkt': (r) => {
      const [a, b, c] = ziehe(r, (q) => [q.int(20, 90), q.int(2, 6), q.int(3, 9)] as const, ([x, y, w]) => x > 0 && y * w * w < 400);
      const minus = a + 200 > b * c * c && r.bool();
      const s = minus ? a + 200 : a;
      const e = minus ? s - b * c * c : s + b * c * c;
      const vz = minus ? '-' : '+';
      return {
        params: { s, b, c, minus },
        text: 'Berechne den Wert des Terms.',
        formel: `${s} ${vz} ${b} \\cdot ${c}^2`,
        antwort: zahl(e),
        tipps: ['Es gilt: Potenz vor Punkt vor Strich.', 'Der Exponent gehört nur zu der Zahl, an der er steht.'],
        loesung: [['Zuerst die Potenz:', `${s} ${vz} ${b} \\cdot ${c}^2 = ${s} ${vz} ${b} \\cdot ${c * c}`], ['Dann Punkt vor Strich:', `${s} ${vz} ${b * c * c} = ${e}`]],
      };
    },
    'eckige-klammer': (r) => {
      const t = ziehe(
        r,
        (q) => ({ a: q.int(2, 9), b: q.int(2, 9), c: q.int(3, 9), d: q.int(2, 7), e: q.int(2, 9) }),
        (x) => (x.a + x.b) * x.c - x.d ** 2 > 0 && ((x.a + x.b) * x.c - x.d ** 2) % x.e === 0 && (x.a + x.b) * x.c - x.d ** 2 > x.e,
      );
      const { a, b, c, d, e } = t;
      const innen = (a + b) * c - d * d;
      return {
        params: { ...t },
        text: 'Berechne den Wert des Terms.',
        formel: `[(${a} + ${b}) \\cdot ${c} - ${d}^2] : ${e}`,
        antwort: zahl(innen / e),
        tipps: ['Berechne Klammern von innen nach außen: zuerst die runde, dann die eckige Klammer.', 'In der eckigen Klammer gilt wieder: Potenz vor Punkt vor Strich.'],
        loesung: [['Runde Klammer und Potenz:', `[${a + b} \\cdot ${c} - ${d * d}] : ${e}`], ['Eckige Klammer:', `[${(a + b) * c} - ${d * d}] : ${e} = ${innen} : ${e}`], ['Dividieren:', `${innen} : ${e} = ${innen / e}`]],
      };
    },
    'klammer-quadrat': (r) => {
      const { a, b, c, d } = ziehe(r, (q) => ({ a: q.int(100, 400), b: q.int(12, 25), c: q.int(5, 15), d: q.int(2, 9) }), (x) => x.b - x.c >= 3 && x.b - x.c <= 12 && x.a > (x.b - x.c) ** 2);
      const q = b - c;
      return {
        params: { a, b, c, d },
        text: 'Berechne den Wert des Terms.',
        formel: `${a} - [(${b} - ${c})^2 - ${d}]`,
        antwort: zahl(a - (q * q - d)),
        tipps: ['Beginne mit der inneren Klammer. Der Exponent gehört zur ganzen runden Klammer.', 'Berechne dann die eckige Klammer vollständig, bevor du sie abziehst.'],
        loesung: [['Runde Klammer:', `${a} - [${q}^2 - ${d}]`], ['Potenz und eckige Klammer:', `${a} - [${q * q} - ${d}] = ${a} - ${q * q - d}`], ['Subtrahieren:', `${a} - ${q * q - d} = ${a - (q * q - d)}`]],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M05-GW-03 Natürliche Zahlen runden (GW5-09)
// ---------------------------------------------------------------------------

const STELLEN = [
  [10, 'Zehner', 'Einerziffer'],
  [100, 'Hunderter', 'Zehnerziffer'],
  [1000, 'Tausender', 'Hunderterziffer'],
  [10000, 'Zehntausender', 'Tausenderziffer'],
  [100000, 'Hunderttausender', 'Zehntausenderziffer'],
] as const;
const runde = (n: number, s: number): number => Math.floor(n / s + 0.5) * s;

function rundeAufgabe(n: number, [s, name, folge]: (typeof STELLEN)[number]) {
  const ziffer = Math.floor(n / (s / 10)) % 10;
  return {
    params: { n, stelle: s },
    text: `Runde die Zahl auf ${name}.`,
    formel: String(n),
    antwort: zahl(runde(n, s)),
    tipps: [`Entscheidend ist die Ziffer rechts neben der Rundungsstelle, hier die ${folge}.`, 'Bei 0, 1, 2, 3, 4 wird abgerundet, bei 5, 6, 7, 8, 9 wird aufgerundet.'],
    loesung: [`Die ${folge} ist ${ziffer}. Also wird ${ziffer >= 5 ? 'aufgerundet' : 'abgerundet'}.`, ['Gerundet:', `${n} \\approx ${runde(n, s)}`]],
  } as const;
}

export const M05_GW_03 = familie('M05-GW-03', LB1, 5, [
  {
    'zehner-hunderter': (r) => rundeAufgabe(ziehe(r, (q) => q.int(211, 9899), (n) => n % 100 !== 0 && n % 10 !== 0 && Math.floor(n / 10) % 10 !== 9), r.pick([STELLEN[0], STELLEN[1]])),
    tausender: (r) => rundeAufgabe(ziehe(r, (q) => q.int(1101, 98899), (n) => n % 1000 !== 0), STELLEN[2]),
  },
  {
    'grosse-stelle': (r) => {
      const st = r.pick([STELLEN[2], STELLEN[3], STELLEN[4]]);
      return rundeAufgabe(ziehe(r, (q) => q.int(st[0] * 11, st[0] * 95), (n) => n % st[0] !== 0), st);
    },
    uebertrag: (r) => {
      const st = r.pick([STELLEN[0], STELLEN[1], STELLEN[2]]);
      const s = st[0];
      // An der Rundungsstelle steht eine 9 und es wird aufgerundet.
      const n = r.int(11, 98) * s * 10 + 9 * s + r.int(5, 9) * (s / 10) + (s > 10 ? r.int(0, s / 10 - 1) : 0);
      const a = rundeAufgabe(n, st);
      return { ...a, tipps: [a.tipps[0], 'Wird eine 9 aufgerundet, entsteht ein Übertrag auf die nächste Stelle.'] };
    },
  },
  {
    'kleinste-groesste-zahl': (r) => {
      const [s, name] = r.pick([STELLEN[0], STELLEN[1], STELLEN[2]]);
      const g = r.int(12, 89) * s;
      const kleinste = r.bool();
      const e = kleinste ? g - s / 2 : g + s / 2 - 1;
      return {
        params: { g, stelle: s, kleinste },
        text: `Eine natürliche Zahl wurde auf ${name} gerundet. Das Ergebnis ist die unten angegebene Zahl. Gib die ${kleinste ? 'kleinste' : 'größte'} Zahl an, die gerundet worden sein kann.`,
        formel: String(g),
        antwort: zahl(e),
        tipps: ['Überlege, welche Zahlen aufgerundet und welche abgerundet diese gerundete Zahl ergeben.', kleinste ? 'Aufgerundet wird ab der Ziffer 5.' : 'Abgerundet wird bis zur Ziffer 4. Alle Ziffern danach dürfen beliebig groß sein.'],
        loesung: [`Alle Zahlen von ${g - s / 2} bis ${g + s / 2 - 1} ergeben gerundet ${g}.`, ['Kontrolle:', `${e} \\approx ${g}, \\quad ${kleinste ? e - 1 : e + 1} \\approx ${kleinste ? g - s : g + s}`], `Die gesuchte Zahl ist ${e}.`],
      };
    },
    ueberschlag: (r) => {
      const [a, b, c] = ziehe(r, (q) => [q.int(2101, 8899), q.int(1101, 6899), q.int(210, 990)] as const, (x) => x.every((v) => v % 100 !== 0));
      const [ra, rb, rc] = [a, b, c].map((v) => runde(v, 100)) as [number, number, number];
      return {
        params: { a, b, c },
        text: 'Mache einen Überschlag: Runde jede Zahl auf Hunderter und berechne dann den Wert des Terms mit den gerundeten Zahlen.',
        formel: `${a} + ${b} - ${c}`,
        antwort: zahl(ra + rb - rc),
        tipps: ['Runde zuerst jede Zahl einzeln. Rechne erst danach.', 'Beim Runden auf Hunderter entscheidet die Zehnerziffer.'],
        loesung: [['Einzeln runden:', `${a} \\approx ${ra}, \\quad ${b} \\approx ${rb}, \\quad ${c} \\approx ${rc}`], ['Mit den gerundeten Zahlen rechnen:', `${ra} + ${rb} - ${rc} = ${ra + rb - rc}`]],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M05-GW-04 Primzahlen und Teilbarkeit (GW5-10, GW5-12)
// ---------------------------------------------------------------------------

const istPrim = (n: number): boolean => n > 1 && Array.from({ length: Math.floor(Math.sqrt(n)) - 1 }, (_, i) => i + 2).every((t) => n % t !== 0);
const PRIM = Array.from({ length: 98 }, (_, i) => i + 2).filter(istPrim);
const KEINE = [1, 9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63, 65, 69, 75, 77, 81, 85, 87, 91, 93, 95];
const quersumme = (n: number): number => [...String(n)].reduce((s, c) => s + Number(c), 0);
const teilerVon = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1).filter((t) => n % t === 0);

const REGEL: Record<number, string> = {
  2: 'Eine Zahl ist durch 2 teilbar, wenn ihre letzte Ziffer durch 2 teilbar ist.',
  3: 'Eine Zahl ist durch 3 teilbar, wenn ihre Quersumme durch 3 teilbar ist.',
  5: 'Eine Zahl ist durch 5 teilbar, wenn ihre letzte Ziffer 0 oder 5 ist.',
  9: 'Eine Zahl ist durch 9 teilbar, wenn ihre Quersumme durch 9 teilbar ist.',
  25: 'Eine Zahl ist durch 25 teilbar, wenn ihre letzten beiden Ziffern 00, 25, 50 oder 75 sind.',
  100: 'Eine Zahl ist durch 100 teilbar, wenn sie mindestens zwei Endnullen hat.',
  1000: 'Eine Zahl ist durch 1000 teilbar, wenn sie mindestens drei Endnullen hat.',
};
const begruendung = (n: number, t: number): string =>
  t === 3 || t === 9
    ? `${n} hat die Quersumme ${quersumme(n)}. Diese ist ${quersumme(n) % t === 0 ? '' : 'nicht '}durch ${t} teilbar.`
    : t === 25
      ? `Die letzten beiden Ziffern von ${n} sind ${String(n).slice(-2)}.`
      : t >= 100
        ? `${n} hat ${/0*$/.exec(String(n))![0].length} Endnullen.`
        : `Die letzte Ziffer von ${n} ist ${n % 10}.`;

export const M05_GW_04 = familie('M05-GW-04', LB1, 5, [
  {
    'primzahl-waehlen': (r) => {
      const p = r.pick(PRIM);
      const falsch = waehle(r, KEINE, 3);
      return {
        params: { p, falsch },
        text: 'Welche dieser Zahlen ist eine Primzahl? Wähle aus.',
        antwort: waehleText(String(p), falsch.map(String)),
        tipps: ['Eine Primzahl hat genau zwei Teiler: 1 und sich selbst.', 'Prüfe jede Zahl mit den Teilbarkeitsregeln für 2, 3 und 5. Prüfe danach auch die 7.'],
        loesung: [...falsch.map((f) => (f === 1 ? 'Die Zahl 1 hat nur einen Teiler. Sie ist keine Primzahl.' : `${f} ist durch ${teilerVon(f)[1]} teilbar und deshalb keine Primzahl.`)), `${p} hat genau zwei Teiler, nämlich 1 und ${p}. Also ist ${p} eine Primzahl.`],
      };
    },
    'teilbar-waehlen': (r) => {
      const t = r.pick([2, 3, 5, 9, 25, 100]);
      const zug = (ja: boolean): number =>
        ziehe(r, (q) => (t >= 100 ? q.int(12, 98) * (ja ? 100 : q.pick([10, 5, 1])) : t === 25 && ja ? q.int(5, 60) * 25 : q.int(112, 1998)), (n) => (n % t === 0) === ja && n > 99);
      const n = zug(true);
      const falsch = ziehe(r, () => [zug(false), zug(false), zug(false)], (l) => new Set(l).size === 3);
      return {
        params: { t, n, falsch },
        text: `Welche dieser Zahlen ist durch ${t} teilbar? Wähle aus.`,
        antwort: waehleText(String(n), falsch.map(String)),
        tipps: ['Du musst nicht dividieren. Nutze die passende Teilbarkeitsregel.', REGEL[t]!],
        loesung: [REGEL[t]!, begruendung(n, t), `Also ist ${n} durch ${t} teilbar. Die anderen Zahlen erfüllen die Regel nicht.`],
      };
    },
  },
  {
    'ziffer-ergaenzen': (r) => {
      const t = r.pick([3, 9]);
      const [a, b, c] = [r.int(1, 9), r.int(0, 9), r.int(0, 9)];
      const groesste = t === 3 && r.bool();
      const passend = Array.from({ length: 10 }, (_, i) => i).filter((x) => (a + b + c + x) % t === 0);
      const e = groesste ? passend[passend.length - 1]! : passend[0]!;
      return {
        params: { t, a, b, c, groesste },
        text: `Gib die ${groesste ? 'größte' : 'kleinste'} Ziffer an, die du in das Kästchen einsetzen kannst, damit die Zahl durch ${t} teilbar ist.`,
        formel: `${a}${b}\\,\\square\\,${c}`,
        antwort: zahl(e),
        tipps: [REGEL[t]!, 'Addiere die drei bekannten Ziffern. Welche Ziffer fehlt bis zur nächsten passenden Quersumme?'],
        loesung: [['Quersumme der bekannten Ziffern:', `${a} + ${b} + ${c} = ${a + b + c}`], `Mögliche Ziffern: ${passend.join('; ')}.`, `Die ${groesste ? 'größte' : 'kleinste'} mögliche Ziffer ist ${e}, denn die Quersumme ist dann ${a + b + c + e}.`],
      };
    },
    'naechste-primzahl': (r) => {
      const n = r.int(8, 80);
      const p = PRIM.find((x) => x > n)!;
      const dazwischen = Array.from({ length: p - n - 1 }, (_, i) => n + 1 + i);
      return {
        params: { n },
        text: `Gib die kleinste Primzahl an, die größer als ${n} ist.`,
        antwort: zahl(p),
        tipps: [`Prüfe die Zahlen nach ${n} der Reihe nach.`, 'Gerade Zahlen größer als 2 kannst du sofort ausschließen. Prüfe danach die Teiler 3, 5 und 7.'],
        loesung: [...dazwischen.map((d) => `${d} ist durch ${teilerVon(d)[1]} teilbar und deshalb keine Primzahl.`), `${p} hat nur die Teiler 1 und ${p}. Die gesuchte Primzahl ist ${p}.`],
      };
    },
    'teiler-aussage': (r) => {
      const ts = waehle(r, [3, 9, 5, 25, 2], 4);
      const wahrTeilbar = r.bool();
      const aussage = (t: number, wahr: boolean): string => {
        const ja = r.bool();
        const n = ziehe(r, (q) => q.int(101, 999), (x) => (x % t === 0) === (ja === wahr));
        return `${t} ${ja ? '\\mid' : '\\nmid'} ${n}`;
      };
      const richtig = aussage(ts[0]!, true);
      const n = Number(/(\d+)$/.exec(richtig)![1]);
      return {
        params: { richtig, wahrTeilbar },
        text: 'Welche Aussage ist wahr? Wähle aus. Das Zeichen ∣ bedeutet „ist Teiler von“, ∤ bedeutet „ist nicht Teiler von“.',
        antwort: waehleFormel(richtig, ts.slice(1).map((t) => aussage(t, false))),
        tipps: ['Prüfe jede Aussage mit der passenden Teilbarkeitsregel.', 'Für 3 und 9 brauchst du die Quersumme, für 2, 5 und 25 die letzten Ziffern.'],
        loesung: [REGEL[ts[0]!]!, begruendung(n, ts[0]!), ['Wahr ist deshalb:', richtig]],
      };
    },
  },
  {
    'zwei-bedingungen': (r) => {
      const [t1, t2] = r.pick([[2, 3], [5, 3], [2, 9], [5, 9]] as const);
      const { a, b, c, passend } = ziehe(
        r,
        (q) => {
          const [x, y, w] = [q.int(1, 9), q.int(0, 9), q.int(0, 9)];
          return { a: x, b: y, c: w, passend: Array.from({ length: 10 }, (_, i) => i).filter((e) => e % t1 === 0 && (x + y + w + e) % t2 === 0) };
        },
        (x) => x.passend.length > 0,
      );
      const e = passend[0]!;
      return {
        params: { t1, t2, a, b, c },
        text: `Die Zahl soll durch ${t1} und durch ${t2} teilbar sein. Gib die kleinste passende Ziffer für das Kästchen an.`,
        formel: `${a}${b}${c}\\,\\square`,
        antwort: zahl(e),
        tipps: [REGEL[t1]!, REGEL[t2]!],
        loesung: [`Wegen der Teilbarkeit durch ${t1} kommen nur diese Endziffern infrage: ${(t1 === 2 ? [0, 2, 4, 6, 8] : [0, 5]).join('; ')}.`, ['Quersumme der bekannten Ziffern:', `${a} + ${b} + ${c} = ${a + b + c}`], `Mit der Ziffer ${e} ist die Quersumme ${a + b + c + e}, also durch ${t2} teilbar.`, `Die kleinste passende Ziffer ist ${e}.`],
      };
    },
    'primzahlen-zaehlen': (r) => {
      const a = r.int(1, 40);
      const b = a + r.int(12, 25);
      const liste = PRIM.filter((p) => p > a && p < b);
      return {
        params: { a, b },
        text: `Wie viele Primzahlen liegen zwischen ${a} und ${b}? Die beiden Grenzen zählen nicht mit.`,
        antwort: zahl(liste.length),
        tipps: ['Schreibe die ungeraden Zahlen zwischen den Grenzen auf. Die einzige gerade Primzahl ist 2.', 'Streiche alle Zahlen, die durch 3, 5 oder 7 teilbar und selbst keine dieser Zahlen sind.'],
        loesung: [`Primzahlen zwischen ${a} und ${b}: ${liste.join('; ')}.`, `Das sind ${liste.length}.`],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M05-GW-05 Rechenvorteile (GW5-05, GW5-07, GW5-08)
// ---------------------------------------------------------------------------

export const M05_GW_05 = familie('M05-GW-05', LB1, 5, [
  {
    'summe-geschickt': (r) => {
      const h = r.int(1, 4) * 100;
      const a = ziehe(r, (q) => q.int(17, h - 13), (x) => x % 10 !== 0);
      const b = r.int(21, 89);
      return {
        params: { a, b, c: h - a },
        text: 'Rechne vorteilhaft.',
        formel: `${a} + ${b} + ${h - a}`,
        antwort: zahl(h + b),
        tipps: ['Bei einer Summe darfst du die Summanden vertauschen.', 'Suche zwei Summanden, die zusammen eine glatte Zahl ergeben.'],
        loesung: [['Summanden vertauschen (Kommutativgesetz) und zusammenfassen (Assoziativgesetz):', `${a} + ${b} + ${h - a} = (${a} + ${h - a}) + ${b}`], ['Berechnen:', `${h} + ${b} = ${h + b}`]],
      };
    },
    'produkt-geschickt': (r) => {
      const [a, c] = r.pick([[25, 4], [5, 2], [125, 8], [50, 2], [5, 20], [2, 50], [4, 25], [20, 5], [8, 125]] as const);
      const b = ziehe(r, (q) => q.int(7, 48), (x) => x % 10 !== 0);
      return {
        params: { a, b, c },
        text: 'Rechne vorteilhaft.',
        formel: `${a} \\cdot ${b} \\cdot ${c}`,
        antwort: zahl(a * b * c),
        tipps: ['Bei einem Produkt darfst du die Faktoren vertauschen.', 'Suche zwei Faktoren, deren Produkt eine Stufenzahl ist.'],
        loesung: [['Faktoren vertauschen (Kommutativgesetz) und zusammenfassen (Assoziativgesetz):', `${a} \\cdot ${b} \\cdot ${c} = (${a} \\cdot ${c}) \\cdot ${b}`], ['Berechnen:', `${a * c} \\cdot ${b} = ${a * b * c}`]],
      };
    },
    'rechnen-mit-null': (r) => {
      const [a, b, c, d] = waehle(r, Array.from({ length: 60 }, (_, i) => i + 2), 4) as [number, number, number, number];
      const richtig = `${a} : 0`;
      return {
        params: { a, b, c, d },
        text: 'Welcher Term ist nicht definiert? Wähle aus.',
        antwort: waehleFormel(richtig, waehle(r, [`0 : ${b}`, `${c} \\cdot 0`, `${d} - 0`, `0 + ${b}`, `0 \\cdot ${d}`], 3)),
        tipps: ['Überlege zu jeder Division die Umkehraufgabe.', 'Gibt es eine Zahl, die mit 0 multipliziert eine andere Zahl als 0 ergibt?'],
        loesung: [`Wäre ${a} : 0 eine Zahl, müsste diese Zahl mit 0 multipliziert ${a} ergeben. Jede Zahl mal 0 ist aber 0.`, ['Durch 0 kann man nicht dividieren. Nicht definiert ist also:', richtig]],
      };
    },
  },
  {
    'faktor-ausklammern': (r) => {
      const f = ziehe(r, (q) => q.int(6, 39), (x) => x % 10 !== 0);
      const s = r.pick([10, 20, 100]);
      const minus = r.bool();
      const b = minus ? r.int(2, 9) : ziehe(r, (q) => q.int(2, s - 2), (x) => x % 10 !== 0);
      const a = minus ? s + b : s - b;
      const o = minus ? '-' : '+';
      return {
        params: { f, a, b, minus },
        text: 'Rechne vorteilhaft.',
        formel: `${f} \\cdot ${a} ${o} ${f} \\cdot ${b}`,
        antwort: zahl(f * s),
        tipps: ['Beide Produkte haben einen gemeinsamen Faktor.', 'Nutze das Distributivgesetz und klammere den gemeinsamen Faktor aus.'],
        loesung: [['Gemeinsamen Faktor ausklammern (Distributivgesetz):', `${f} \\cdot ${a} ${o} ${f} \\cdot ${b} = ${f} \\cdot (${a} ${o} ${b})`], ['Berechnen:', `${f} \\cdot ${s} = ${f * s}`]],
      };
    },
    'gemeinsamer-divisor': (r) => {
      const t = r.int(3, 9);
      const q = r.pick([10, 20, 30, 40, 50, 100]);
      const q2 = r.int(2, 9);
      const minus = r.bool();
      const [a, b] = minus ? [(q + q2) * t, q2 * t] : [(q - q2) * t, q2 * t];
      const o = minus ? '-' : '+';
      return {
        params: { a, b, t, minus },
        text: 'Rechne vorteilhaft.',
        formel: `${a} : ${t} ${o} ${b} : ${t}`,
        antwort: zahl(q),
        tipps: ['In beiden Quotienten wird durch dieselbe Zahl dividiert.', `Fasse zuerst die Dividenden in einer Klammer zusammen und dividiere dann durch ${t}.`],
        loesung: [['Distributivgesetz anwenden:', `${a} : ${t} ${o} ${b} : ${t} = (${a} ${o} ${b}) : ${t}`], ['Berechnen:', `${q * t} : ${t} = ${q}`]],
      };
    },
  },
  {
    'produkt-zerlegen': (r) => {
      const s = r.pick([100, 200, 300, 1000]);
      const d = r.int(1, 4);
      const f = r.int(3, 9);
      return {
        params: { s, d, f },
        text: 'Rechne vorteilhaft mit dem Distributivgesetz. Fülle die Felder aus.',
        formel: `${s - d} \\cdot ${f}`,
        antwort: felder([`= (${s} -`, d, `) \\cdot ${f}`], [`= ${s * f} -`, d * f], ['=', (s - d) * f]),
        tipps: [`Wie viel fehlt vom ersten Faktor bis zur glatten Zahl ${s}?`, `Multipliziere beide Zahlen in der Klammer mit ${f}.`],
        loesung: [['Faktor als Differenz schreiben:', `${s - d} \\cdot ${f} = (${s} - ${d}) \\cdot ${f}`], ['Distributivgesetz:', `${s} \\cdot ${f} - ${d} \\cdot ${f} = ${s * f} - ${d * f}`], ['Berechnen:', `${s * f} - ${d * f} = ${(s - d) * f}`]],
      };
    },
    'dividend-zerlegen': (r) => {
      const t = r.int(3, 9);
      const h = r.pick([100, 200, 300]);
      const k = r.int(1, 6);
      const minus = r.bool();
      const o = minus ? '-' : '+';
      const e = minus ? h - k : h + k;
      return {
        params: { t, h, k, minus },
        text: 'Rechne vorteilhaft mit dem Distributivgesetz. Fülle die Felder aus.',
        formel: `${e * t} : ${t}`,
        antwort: felder([`= (${h * t} ${o}`, k * t, `) : ${t}`], [`= ${h} ${o}`, k], ['=', e]),
        tipps: [`Zerlege den Dividenden so, dass ${h * t} vorkommt.`, `Dividiere beide Zahlen in der Klammer durch ${t}.`],
        loesung: [['Dividend zerlegen:', `${e * t} : ${t} = (${h * t} ${o} ${k * t}) : ${t}`], ['Distributivgesetz:', `${h * t} : ${t} ${o} ${k * t} : ${t} = ${h} ${o} ${k}`], ['Berechnen:', `${h} ${o} ${k} = ${e}`]],
      };
    },
    'drei-produkte': (r) => {
      const f = r.pick([7, 8, 9, 12, 13, 15, 24, 36]);
      const { a, b, c } = ziehe(r, (q) => ({ a: q.int(21, 89), b: q.int(12, 89), c: q.int(3, 39) }), (x) => x.a + x.b - x.c === 100 && x.a % 10 !== 0 && x.b % 10 !== 0);
      return {
        params: { f, a, b, c },
        text: 'Rechne vorteilhaft.',
        formel: `${f} \\cdot ${a} + ${b} \\cdot ${f} - ${f} \\cdot ${c}`,
        antwort: zahl(f * 100),
        tipps: [`Welcher Faktor kommt in allen drei Produkten vor? Beachte: Faktoren darf man vertauschen.`, 'Klammere den gemeinsamen Faktor aus und berechne zuerst die Klammer.'],
        loesung: [['Gemeinsamen Faktor ausklammern:', `${f} \\cdot (${a} + ${b} - ${c})`], ['Klammer berechnen und multiplizieren:', `${f} \\cdot 100 = ${f * 100}`]],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M05-GW-06 Zahlengerade, Gegenzahl und Betrag (GW5-16, GW5-17)
// ---------------------------------------------------------------------------

function zahlengerade(start: number, schritt: number, striche: number, beschriftet: readonly number[], punkte: Readonly<Record<string, number>>): ZahlengeradeFigure {
  return {
    kind: 'zahlengerade',
    teilstriche: striche,
    beschriftungen: beschriftet.map((s) => ({ strich: s, text: z(start + s * schritt) })),
    punkte: Object.entries(punkte).map(([name, strich]) => ({ name, strich })),
  };
}

export const M05_GW_06 = familie('M05-GW-06', LB2, 5, [
  {
    'punkt-ablesen': (r) => {
      const schritt = r.pick([1, 2, 5, 10]);
      const nullStrich = r.int(6, 9);
      const p = ziehe(r, (q) => q.int(1, 11), (x) => x !== nullStrich && x !== nullStrich + 2);
      const e = (p - nullStrich) * schritt;
      return {
        params: { schritt, nullStrich, p },
        text: 'Lies ab: Welche Zahl gehört zum Punkt P?',
        figur: zahlengerade(-nullStrich * schritt, schritt, 12, [nullStrich, nullStrich + 2], { P: p }),
        antwort: zahl(e),
        tipps: ['Bestimme zuerst, um wie viel die Zahlen von einem Teilstrich zum nächsten zunehmen.', 'Links von der Null stehen die negativen Zahlen.'],
        loesung: [`Von 0 bis ${2 * schritt} sind es zwei Abschnitte. Ein Abschnitt entspricht also ${schritt}.`, `P liegt ${Math.abs(p - nullStrich)} ${Math.abs(p - nullStrich) === 1 ? 'Abschnitt' : 'Abschnitte'} ${p < nullStrich ? 'links' : 'rechts'} von der Null.`, `Zum Punkt P gehört die Zahl ${z(e)}.`],
      };
    },
    gegenzahl: (r) => {
      const n = r.pick([-1, 1]) * r.int(2, 120);
      return {
        params: { n },
        text: `Gib die Gegenzahl von ${z(n)} an.`,
        antwort: zahl(-n),
        tipps: ['Zahl und Gegenzahl liegen auf der Zahlengeraden auf verschiedenen Seiten der Null.', 'Beide haben von der Null denselben Abstand. Nur das Vorzeichen ändert sich.'],
        loesung: [`${z(n)} ist ${Math.abs(n)} Einheiten von der Null entfernt.`, `Auf der anderen Seite der Null liegt mit gleichem Abstand die Zahl ${z(-n)}.`],
      };
    },
    betrag: (r) => {
      const n = r.int(0, 4) === 0 ? r.int(2, 99) : -r.int(2, 150);
      return {
        params: { n },
        text: 'Gib den Betrag an.',
        formel: abs(n),
        antwort: zahl(Math.abs(n)),
        tipps: ['Der Betrag einer Zahl ist ihr Abstand von der Null auf der Zahlengeraden.', 'Ein Abstand ist nie negativ.'],
        loesung: [`Die Zahl ${z(n)} hat von der Null den Abstand ${Math.abs(n)}.`, ['Also gilt:', `${abs(n)} = ${Math.abs(n)}`]],
      };
    },
  },
  {
    ordnen: (r) => {
      const n = ziehe(r, (q) => Array.from({ length: 5 }, () => q.int(-30, 30)), (l) => new Set(l).size === 5 && l.filter((x) => x < 0).length >= 3).sort((a, b) => a - b);
      return {
        params: { zahlen: n },
        text: 'Ordne die Zahlen. Beginne mit der kleinsten Zahl.',
        antwort: reihenfolge(n.map((x) => z(x))),
        tipps: ['Auf der Zahlengeraden steht die kleinere Zahl weiter links.', 'Von zwei negativen Zahlen ist diejenige kleiner, die weiter von der Null entfernt ist.'],
        loesung: ['Zuerst kommen die negativen Zahlen, beginnend mit dem größten Betrag.', ['Geordnet:', n.join(' < ')]],
      };
    },
    'zahlen-mit-betrag': (r) => {
      const n = r.int(2, 90);
      return {
        params: { n },
        text: `Welche beiden ganzen Zahlen haben den Betrag ${n}? Gib zuerst die kleinere Zahl an.`,
        antwort: felder([['kleinere Zahl:'], -n], [['größere Zahl:'], n]),
        tipps: ['Der Betrag ist der Abstand von der Null.', 'Diesen Abstand gibt es links und rechts von der Null.'],
        loesung: [['Beide Zahlen haben von der Null denselben Abstand:', `${abs(-n)} = ${abs(n)} = ${n}`], `Die kleinere Zahl ist ${z(-n)}, die größere Zahl ist ${n}.`],
      };
    },
    'zwei-punkte-ablesen': (r) => {
      const schritt = r.pick([2, 5, 10, 20, 50]);
      const nullStrich = r.int(6, 8);
      const [a, b] = ziehe(r, (q) => [q.int(0, nullStrich - 2), q.int(1, 11)] as const, ([x, y]) => x !== y && y !== nullStrich && y !== nullStrich - 1 && x !== nullStrich - 1);
      return {
        params: { schritt, nullStrich, a, b },
        text: 'Lies die Zahlen ab, die zu den Punkten A und B gehören.',
        figur: zahlengerade(-nullStrich * schritt, schritt, 12, [nullStrich - 1, nullStrich], { A: a, B: b }),
        antwort: felder([['A:'], (a - nullStrich) * schritt], [['B:'], (b - nullStrich) * schritt]),
        tipps: ['Bestimme zuerst, welcher Wert zu einem Abschnitt gehört.', 'Zähle von der Null aus in Schritten nach links oder nach rechts.'],
        loesung: [`Ein Abschnitt entspricht ${schritt}.`, `A liegt ${nullStrich - a} Abschnitte links von der Null: ${z((a - nullStrich) * schritt)}.`, `B liegt ${Math.abs(b - nullStrich)} ${Math.abs(b - nullStrich) === 1 ? 'Abschnitt' : 'Abschnitte'} ${b < nullStrich ? 'links' : 'rechts'} von der Null: ${z((b - nullStrich) * schritt)}.`],
      };
    },
  },
  {
    'mit-betraegen-rechnen': (r) => {
      const [a, b, c] = [-r.int(5, 40), -r.int(5, 40), r.int(2, 9)];
      const e = Math.abs(a) - c * Math.abs(b);
      return {
        params: { a, b, c },
        text: 'Berechne den Wert des Terms.',
        formel: `${abs(a)} - ${c} \\cdot ${abs(b)}`,
        antwort: zahl(e),
        tipps: ['Bestimme zuerst beide Beträge.', 'Danach gilt „Punkt vor Strich“. Das Ergebnis selbst darf negativ sein.'],
        loesung: [['Beträge bestimmen:', `${abs(a)} = ${-a}, \\quad ${abs(b)} = ${-b}`], ['Einsetzen und berechnen:', `${-a} - ${c} \\cdot ${-b} = ${-a} - ${c * -b} = ${e}`]],
      };
    },
    'betrag-einer-summe': (r) => {
      const [a, b] = ziehe(r, (q) => [-q.int(12, 60), q.int(5, 50)] as const, ([x, y]) => x + y < 0);
      return {
        params: { a, b },
        text: 'Berechne den Wert des Terms.',
        formel: `${abs(`${a} + ${b}`)} + ${abs(a)}`,
        antwort: zahl(-(a + b) - a),
        tipps: ['Die Betragsstriche wirken wie eine Klammer: Berechne zuerst, was dazwischen steht.', 'Nimm danach den Betrag und addiere erst zum Schluss.'],
        loesung: [['Erster Betrag:', `${abs(`${a} + ${b}`)} = ${abs(a + b)} = ${-(a + b)}`], ['Zweiter Betrag:', `${abs(a)} = ${-a}`], ['Addieren:', `${-(a + b)} + ${-a} = ${-(a + b) - a}`]],
      };
    },
    mitte: (r) => {
      const [a, h] = [-r.int(3, 40), r.int(3, 25)];
      const b = a + 2 * h;
      return {
        params: { a, b },
        text: `Welche ganze Zahl liegt auf der Zahlengeraden genau in der Mitte zwischen ${z(a)} und ${z(b)}? Berechne sie.`,
        antwort: zahl(a + h),
        tipps: ['Wie groß ist der Abstand der beiden Zahlen?', `Gehe von ${z(a)} aus um den halben Abstand nach rechts.`],
        loesung: [['Abstand der beiden Zahlen:', `${b} - ${kl(a)} = ${2 * h}`], ['Halber Abstand:', `${2 * h} : 2 = ${h}`], ['Mitte:', `${a} + ${h} = ${a + h}`]],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M05-GW-07 Vorzeichen und Rechenzeichen, Klammern auflösen (GW5-18, GW5-21, GW5-06)
// ---------------------------------------------------------------------------

/** Glied einer Summe ohne Klammer: Zeichen und Zahl. */
const glied = (n: number): string => (n < 0 ? `- ${-n}` : `+ ${n}`);

export const M05_GW_07 = familie('M05-GW-07', LB2, 5, [
  {
    'vorzeichen-oder-rechenzeichen': (r) => {
      const [a, b] = [r.int(2, 30), r.int(2, 30)];
      const art = r.int(0, 2);
      const V = 'Vorzeichen';
      const R = 'Rechenzeichen';
      const [formel, eins, zwei] = art === 0 ? [`(-${a}) - ${b}`, V, R] : art === 1 ? [`${a} - (-${b})`, R, V] : [`(-${a}) + (-${b})`, V, V];
      const satz = (x: string, y: string): string => (x === y ? `Beide Minuszeichen sind ${x}.` : `Das erste Minuszeichen ist ein ${x}, das zweite ein ${y}.`);
      const alle = [satz(V, R), satz(R, V), satz(V, V), satz(R, R)];
      const richtig = satz(eins, zwei);
      return {
        params: { a, b, art },
        text: 'Welche Aussage über die beiden Minuszeichen ist wahr? Wähle aus.',
        formel,
        antwort: waehleText(richtig, alle.filter((x) => x !== richtig)),
        tipps: ['Ein Vorzeichen gehört zu einer Zahl. Es gibt an, ob sie positiv oder negativ ist.', 'Ein Rechenzeichen steht zwischen zwei Zahlen. Es gibt an, was gerechnet wird.'],
        loesung: ['Steht das Minus mit der Zahl in einer Klammer, ist es das Vorzeichen dieser Zahl.', 'Steht das Minus zwischen zwei Zahlen, ist es das Rechenzeichen „subtrahiere“.', richtig],
      };
    },
    'klammer-aufloesen': (r) => {
      const b = r.pick([-1, 1]) * r.int(2, 40);
      const a = ziehe(r, (q) => q.int(5, 60), (x) => x !== Math.abs(b));
      const minus = r.bool();
      const e = minus ? -b : b;
      const formel = `${a} ${minus ? '-' : '+'} (${b > 0 ? '+' : '-'}${Math.abs(b)})`;
      return {
        params: { a, b, minus },
        text: 'Löse die Klammer auf. Wähle die passende Schreibweise ohne Klammer aus.',
        formel,
        antwort: waehleFormel(`${a} ${glied(e)}`, [`${a} ${glied(-e)}`, `-${a} ${glied(e)}`, `-${a} ${glied(-e)}`]),
        tipps: ['Vor der Klammer steht das Rechenzeichen, in der Klammer das Vorzeichen.', 'Gleiche Zeichen ergeben Plus, verschiedene Zeichen ergeben Minus.'],
        loesung: [`Rechenzeichen und Vorzeichen sind ${minus === b < 0 ? 'gleich' : 'verschieden'}. Zusammen ergeben sie ${e > 0 ? 'Plus' : 'Minus'}.`, ['Ohne Klammer:', `${formel} = ${a} ${glied(e)}`]],
      };
    },
  },
  {
    'summe-vereinfachen': (r) => {
      const [a, b, c] = ziehe(r, (q) => [1, 2, 3].map(() => q.pick([-1, 1]) * q.int(3, 30)) as [number, number, number], (l) => new Set(l.map(Math.abs)).size === 3);
      const [m1, m2] = [r.bool(), r.bool()];
      const k = (n: number): string => `(${n > 0 ? '+' : '-'}${Math.abs(n)})`;
      const [x, y] = [m1 ? -b : b, m2 ? -c : c];
      const formel = `${k(a)} ${m1 ? '-' : '+'} ${k(b)} ${m2 ? '-' : '+'} ${k(c)}`;
      const kurz = (p: number, q: number, s: number): string => `${p} ${glied(q)} ${glied(s)}`;
      return {
        params: { a, b, c, m1, m2 },
        text: 'Schreibe die Summe vereinfacht ohne Klammern. Wähle aus.',
        formel,
        antwort: waehleFormel(kurz(a, x, y), waehle(r, [kurz(a, -x, y), kurz(a, x, -y), kurz(a, -x, -y), kurz(-a, x, y)], 3)),
        tipps: ['Löse die Klammern der Reihe nach auf.', 'Gleiche Zeichen ergeben Plus, verschiedene Zeichen ergeben Minus.'],
        loesung: [['Klammern auflösen:', `${formel} = ${kurz(a, x, y)}`]],
      };
    },
    'vereinfachen-und-rechnen': (r) => {
      const [a, b, c] = [-r.int(3, 40), -r.int(3, 40), r.int(3, 40)];
      return {
        params: { a, b, c },
        text: 'Löse zuerst die Klammern auf. Berechne dann den Wert des Terms.',
        formel: `(${a}) - (${b}) - (+${c})`,
        antwort: zahl(a - b - c),
        tipps: ['Gleiche Zeichen ergeben Plus, verschiedene Zeichen ergeben Minus.', 'Rechne nach dem Auflösen der Klammern von links nach rechts.'],
        loesung: [['Klammern auflösen:', `${a} ${glied(-b)} ${glied(-c)}`], ['Von links nach rechts rechnen:', `${a - b} ${glied(-c)} = ${a - b - c}`]],
      };
    },
  },
  {
    'vier-glieder': (r) => {
      const [a, b, c, d] = [r.pick([-1, 1]) * r.int(5, 40), -r.int(5, 40), r.pick([-1, 1]) * r.int(5, 40), -r.int(5, 40)];
      const k = (n: number): string => `(${n > 0 ? '+' : '-'}${Math.abs(n)})`;
      const e = a - b + c + d;
      const plus = [a, -b, c, d].filter((x) => x > 0);
      const minus = [a, -b, c, d].filter((x) => x < 0);
      return {
        params: { a, b, c, d },
        text: 'Löse zuerst die Klammern auf. Fasse dann geschickt zusammen und berechne den Wert des Terms.',
        formel: `${k(a)} - ${k(b)} + ${k(c)} + ${k(d)}`,
        antwort: zahl(e),
        tipps: ['Schreibe den Term zuerst ohne Klammern auf.', 'Fasse alle positiven und alle negativen Glieder getrennt zusammen.'],
        loesung: [['Klammern auflösen:', `${a} ${glied(-b)} ${glied(c)} ${glied(d)}`], ['Positive und negative Glieder getrennt zusammenfassen:', `${plus.reduce((s, x) => s + x, 0)} - ${-minus.reduce((s, x) => s + x, 0)}`], ['Ergebnis:', `${e}`]],
      };
    },
    'eckige-klammer': (r) => {
      const [a, b, c, d] = [-r.int(5, 30), r.int(5, 30), -r.int(5, 30), r.int(5, 30)];
      const innen = c + d;
      const mitte = b - innen;
      return {
        params: { a, b, c, d },
        text: 'Berechne den Wert des Terms.',
        formel: `${a} - [${b} - (${c} + ${d})]`,
        antwort: zahl(a - mitte),
        tipps: ['Berechne die Klammern von innen nach außen.', 'Setze ein negatives Zwischenergebnis in eine Klammer, bevor du weiterrechnest.'],
        loesung: [['Runde Klammer:', `${c} + ${d} = ${innen}`], ['Eckige Klammer:', `${b} - ${kl(innen)} = ${mitte}`], ['Ergebnis:', `${a} - ${kl(mitte)} = ${a - mitte}`]],
      };
    },
  },
]);

export const zahlenGeneratoren = [M05_GW_01, M05_GW_02, M05_GW_03, M05_GW_04, M05_GW_05, M05_GW_06, M05_GW_07];
