// Herr Unbekannt (M07-ALG-01 bis 03, GW7-25 bis 27, 29, 30, EZ7-05) und Frau Bruchmann (M07-ALG-04, GW7-28) in Termstadt.
//
// ALG-01  Terme zusammenfassen und multiplizieren. ALG-02  Gleichungen mit ganzzahligen Koeffizienten.
// ALG-03  Ungleichungen, Inversionsgesetz, Mengen- und Intervallschreibweise. ALG-04  Gleichungen mit Brüchen und
//         Dezimalzahlen. Grundmenge überall ℚ (Sachaufgaben: ausdrücklich genannt).

import type { ExpectedInterval, GeneratorRequest, Rational } from '../../types';
import type { RandomSource } from '../../random';
import { lcm } from '../../rational';
import { LB7, bruchK, dez, dezK, eine, koeff, m07, optionen, plus, r, satz, schritt, tip, waehle, z } from './helpers';
import type { ZwDraft } from './helpers';

const VAR = ['a', 'b', 'y', 'z'] as const;
const glied = (k: number, v: string, q: GeneratorRequest): string => (k < 0 ? `- ${koeff(-k, v, q)}` : `+ ${koeff(k, v, q)}`);
const erst = (rand: RandomSource, lo: number, hi: number): number => {
  for (;;) {
    const x = rand.int(lo, hi);
    if (x !== 0 && Math.abs(x) !== 1) return x;
  }
};

function koeffizient(rand: RandomSource, q: GeneratorRequest): ZwDraft {
  const v = rand.pick(VAR);
  const n = rand.int(1, 4);
  // Nur Fälle, in denen Vorzeichen oder fehlende Zahl zu deuten sind (AT-E2).
  const k = rand.pick([1, -1, -1, -rand.int(2, 12), -rand.int(2, 12)]);
  const t = n === 1 ? v : `${v}^{${n}}`;
  return {
    variant: 'koeffizient',
    params: { variable: v, n, k },
    prompt: 'Gib den Koeffizienten des Terms an.',
    promptFormula: koeff(k, t, q),
    antwort: { art: 'zahl', wert: k },
    hint1: tip('Der Koeffizient ist der Zahlfaktor vor der Variablen.'),
    hint2: tip('Das Vorzeichen gehört zum Koeffizienten. Steht keine Zahl da, ist der Zahlfaktor 1 oder −1.'),
    solution: [...(Math.abs(k) === 1 ? [schritt('Zahlfaktor ausschreiben:', `${koeff(k, t, q)} = ${k < 0 ? `(${k})` : k} \\cdot ${t}`)] : [schritt('Zahlfaktor vor der Variablen:', String(k))]), satz(`Der Koeffizient ist ${k < 0 ? '−' : ''}${Math.abs(k)}.`)],
  };
}

function gleichartigErkennen(rand: RandomSource, q: GeneratorRequest): ZwDraft {
  const [v, andere] = waehle(rand, VAR, 2) as [string, string];
  const [n, n2, n3] = waehle(rand, [1, 2, 3], 3) as [number, number, number];
  const [k, k2, k3] = waehle(rand, [2, 3, 4, 5, 6, 7, 8, 9, -2, -3, -4, -5, -6, -7, -8, -9], 3) as [number, number, number];
  const t = (x: number, name: string, e: number): string => koeff(x, e === 1 ? name : `${name}^{${e}}`, q);
  const richtig = t(k2, v, n);
  const falsch = [t(k, v, n2), t(k, andere, n), t(k3, v, n3)];
  return {
    variant: 'gleichartig-erkennen',
    params: { variable: v, andere, n, n2, n3, k, k2, k3 },
    prompt: 'Wähle aus: Welcher Term ist gleichartig zu diesem Term?',
    promptFormula: t(k, v, n),
    antwort: { art: 'auswahl', optionen: optionen(richtig, falsch, { richtig, falsch }) },
    hint1: tip('Gleichartige Terme unterscheiden sich nur im Koeffizienten.'),
    hint2: tip('Vergleiche die Variable und ihren Exponenten. Beide müssen übereinstimmen.'),
    solution: [satz('Gleichartige Terme haben dieselbe Variable mit demselben Exponenten. Der Koeffizient darf verschieden sein.'), schritt('Gleichartig sind:', `${t(k, v, n)} \\quad \\text{und} \\quad ${richtig}`)],
  };
}

function zusammenfassen(rand: RandomSource, q: GeneratorRequest): ZwDraft {
  const v = rand.pick(VAR);
  const n = rand.int(1, 3);
  const t = n === 1 ? v : `${v}^{${n}}`;
  for (;;) {
    const k = [erst(rand, 2, 12), erst(rand, -9, 9), erst(rand, -9, 9)] as const;
    const s = k[0] + k[1] + k[2];
    if (s === 0 || Math.abs(s) === 1) continue;
    return {
      variant: 'zusammenfassen',
      params: { variable: v, n, k: [...k] },
      prompt: 'Fasse den Term zusammen. Gib den Koeffizienten des Ergebnisses an.',
      promptFormula: `${koeff(k[0], t, q)} ${glied(k[1], t, q)} ${glied(k[2], t, q)} = \\square \\cdot ${t}`,
      antwort: { art: 'zahl', wert: s },
      hint1: tip('Alle Glieder sind gleichartig: Sie haben dieselbe Variable mit demselben Exponenten.'),
      hint2: tip('Addiere die Koeffizienten. Der Exponent bleibt gleich.'),
      solution: [schritt('Koeffizienten zusammenfassen:', `${k[0]} ${plus(k[1])} ${plus(k[2])} = ${s}`), schritt('Ergebnis:', koeff(s, t, q))],
    };
  }
}

function gleichartig(rand: RandomSource, q: GeneratorRequest): ZwDraft {
  const v = rand.pick(VAR);
  for (;;) {
    const [a, b, c, d] = [rand.int(2, 9), rand.int(2, 9), rand.int(2, 9), rand.int(2, 9)];
    const [p2, p1] = [a + c, b + d];
    const v2 = `${v}^{2}`;
    const f = (x: number, y: number): string => `${koeff(x, v2, q)} + ${koeff(y, v, q)}`;
    const richtig = f(p2, p1);
    const falsch = [koeff(p2 + p1, `${v}^{3}`, q), f(a + b, c + d), koeff(p2, `${v}^{4}`, q) + ` + ${koeff(p1, v2, q)}`];
    if (new Set([richtig, ...falsch]).size < 4) continue;
    const term = `${koeff(a, v2, q)} + ${koeff(b, v, q)} + ${koeff(c, v2, q)} + ${koeff(d, v, q)}`;
    return {
      variant: 'gleichartige-glieder',
      params: { a, b, c, d, variable: v },
      prompt: 'Wähle aus: Welcher Term entsteht, wenn du so weit wie möglich zusammenfasst?',
      promptFormula: term,
      antwort: { art: 'auswahl', optionen: optionen(richtig, falsch, { richtig, falsch }) },
      hint1: tip('Nur gleichartige Glieder darfst du zusammenfassen: gleiche Variable und gleicher Exponent.'),
      hint2: tip('Ordne zuerst:', `${koeff(a, v2, q)} + ${koeff(c, v2, q)} + ${koeff(b, v, q)} + ${koeff(d, v, q)}`),
      solution: [schritt('Quadratische Glieder:', `${koeff(a, v2, q)} + ${koeff(c, v2, q)} = ${koeff(p2, v2, q)}`), schritt('Lineare Glieder:', `${koeff(b, v, q)} + ${koeff(d, v, q)} = ${koeff(p1, v, q)}`), schritt('Ergebnis:', richtig)],
    };
  }
}

function multiplizieren(rand: RandomSource, q: GeneratorRequest): ZwDraft {
  const v = rand.pick(VAR);
  const k = rand.int(2, 9);
  const e = [1, rand.int(2, 5), rand.int(2, 5)];
  const s = e.reduce((x, y) => x + y, 0);
  return {
    variant: 'multiplizieren-exponent',
    params: { variable: v, k, e },
    prompt: 'Multipliziere und fasse zu einem Term zusammen. Gib die Hochzahl an.',
    promptFormula: `${koeff(k, v, q)} \\cdot ${v}^{${e[1]}} \\cdot ${v}^{${e[2]}}`,
    antwort: { art: 'hochzahl', basis: koeff(k, v, q), wert: s },
    hint1: tip('Die Potenzen haben dieselbe Basis. Welches Potenzgesetz passt?'),
    hint2: tip('Addiere die Exponenten. Beachte:', `${v} = ${v}^{1}`),
    solution: [schritt('Exponenten addieren:', `1 + ${e[1]} + ${e[2]} = ${s}`), schritt('Ergebnis:', koeff(k, `${v}^{${s}}`, q))],
  };
}

function klammerPotenz(rand: RandomSource, q: GeneratorRequest): ZwDraft {
  const v = rand.pick(VAR);
  // k = 2 fehlt beim Quadrat: Dort fallen −2² und −2 · 2 zusammen, zwei Antworten wären gleich.
  const [k, n] = rand.bool() ? [rand.int(3, 12), 2] : [rand.int(2, 5), 3];
  const w = (-k) ** n;
  const t = (x: number, m: number): string => koeff(x, m === 1 ? v : `${v}^{${m}}`, q);
  const richtig = t(w, n);
  const falsch = n === 2 ? [t(-w, n), t(-k * n, n), t(w, 1)] : [t(-w, n), t(-k * n, n), t(-k, n)];
  const term = `(${koeff(-k, v, q)})^{${n}}`;
  return {
    variant: 'klammer-potenzieren',
    params: { k: -k, n, variable: v },
    prompt: 'Wähle aus: Welcher Term ist gleichwertig?',
    promptFormula: term,
    antwort: { art: 'auswahl', optionen: optionen(richtig, falsch, { richtig, falsch }) },
    hint1: tip('Alles in der Klammer wird potenziert: Vorzeichen, Zahl und Variable.'),
    hint2: tip(`Der Exponent ${n} ist ${n === 2 ? 'gerade' : 'ungerade'}. Welches Vorzeichen hat das Ergebnis?`),
    solution: [schritt('Faktoren einzeln potenzieren:', `${term} = (-${k})^{${n}} \\cdot ${v}^{${n}}`), schritt('Ergebnis:', richtig)],
  };
}

function produktTerm(rand: RandomSource, q: GeneratorRequest): ZwDraft {
  const v = rand.pick(VAR);
  for (;;) {
    const [a, b] = [rand.int(2, 9), -rand.int(2, 9)];
    const [m, n] = [rand.int(2, 5), rand.int(2, 5)];
    const t = (x: number, e: number): string => koeff(x, `${v}^{${e}}`, q);
    const richtig = t(a * b, m + n);
    const falsch = [t(a * b, m * n), t(a + b, m + n), t(-a * b, m + n)];
    if (new Set([richtig, ...falsch]).size < 4 || a + b === 0) continue;
    const term = `${t(a, m)} \\cdot (${t(b, n)})`;
    return {
      variant: 'terme-multiplizieren',
      params: { a, b, m, n, variable: v },
      prompt: 'Wähle aus: Welcher Term ist gleichwertig?',
      promptFormula: term,
      antwort: { art: 'auswahl', optionen: optionen(richtig, falsch, { richtig, falsch }) },
      hint1: tip('Multipliziere zuerst die Koeffizienten und dann die Potenzen.'),
      hint2: tip('Bei gleicher Basis werden die Exponenten addiert.'),
      solution: [schritt('Ordnen:', `${a} \\cdot (${b}) \\cdot ${v}^{${m}} \\cdot ${v}^{${n}}`), schritt('Ergebnis:', richtig)],
    };
  }
}

function termwert(rand: RandomSource, q: GeneratorRequest): ZwDraft {
  const v = rand.pick(VAR);
  for (;;) {
    const [a, b, c, d] = [rand.int(2, 9), erst(rand, -9, 9), erst(rand, -8, 8), erst(rand, -9, 9)];
    const x = rand.pick([-3, -2, 2, 3, -4, 5, 10]);
    const [k2, k1] = [a + c, b + d];
    if (k2 === 0 || k1 === 0) continue;
    const w = k2 * x * x + k1 * x;
    const v2 = `${v}^{2}`;
    const kurz = `${koeff(k2, v2, q)} ${glied(k1, v, q)}`;
    return {
      variant: 'zusammenfassen-termwert',
      params: { a, b, c, d, x, variable: v },
      prompt: `Fasse den Term zuerst zusammen. Berechne dann den Termwert für ${v} = ${x < 0 ? '−' : ''}${Math.abs(x)}.`,
      promptFormula: `T(${v}) = ${koeff(a, v2, q)} ${glied(b, v, q)} ${glied(c, v2, q)} ${glied(d, v, q)}`,
      antwort: { art: 'zahl', wert: w },
      hint1: tip('Fasse gleichartige Glieder zusammen:', `T(${v}) = ${kurz}`),
      hint2: tip('Setze negative Zahlen in Klammern ein. Potenz vor Punkt vor Strich.'),
      solution: [
        schritt('Zusammenfassen:', `T(${v}) = ${kurz}`),
        schritt('Einsetzen:', `T(${x}) = ${k2} \\cdot ${x < 0 ? `(${x})` : x}^{2} ${plus(k1)} \\cdot ${x < 0 ? `(${x})` : x}`),
        schritt('Berechnen:', `T(${x}) = ${k2 * x * x} ${plus(k1 * x)} = ${w}`),
      ],
    };
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Gleichungen. Koeffizient vor x ohne Malpunkt; die Darstellung nach Missionsstufe übernimmt buildTask (E-03d).

const kx = (k: number): string => (k === 1 ? 'x' : k === -1 ? '-x' : `${k}x`);
const seite = (k: number, b: number): string => (b === 0 ? kx(k) : `${kx(k)} ${plus(b)}`);
const G = { grundmenge: 'Q', loesungsmenge: 'wert' } as const;
const strich = (n: number): string => (n < 0 ? `\\quad |\\, + ${-n}` : `\\quad |\\, - ${n}`);
const geteilt = (k: number): string => `\\quad |\\, : ${k < 0 ? `(${k})` : k}`;

function gleichungEinfach(rand: RandomSource): ZwDraft {
  const a = erst(rand, 2, 9) * rand.pick([1, 1, -1]);
  const x = rand.int(-9, 12);
  const b = erst(rand, -20, 20);
  const c = a * x + b;
  return {
    variant: 'gleichung-zwei-schritte',
    params: { a, b, c, ...G },
    prompt: 'Löse die Gleichung in der Grundmenge ℚ durch Äquivalenzumformungen.',
    promptFormula: `${seite(a, b)} = ${c}`,
    antwort: { art: 'zahl', wert: x },
    hint1: tip('Bringe zuerst die Zahl ohne x auf die andere Seite.'),
    hint2: tip('Nach dem ersten Schritt steht da:', `${kx(a)} = ${c - b}`),
    solution: [schritt('Strichrechnung umkehren:', `${seite(a, b)} = ${c} ${strich(b)}`), schritt('Durch den Koeffizienten dividieren:', `${kx(a)} = ${c - b} ${geteilt(a)}`), schritt('Lösung:', `x = ${x}`), schritt('Lösungsmenge:', `L = \\{${x}\\}`)],
  };
}

function gleichungBeidseitig(rand: RandomSource, bruch: boolean): ZwDraft {
  for (;;) {
    const a = erst(rand, -9, 12);
    const c = erst(rand, -9, 12);
    const k = a - c;
    if (k === 0 || Math.abs(k) === 1 || Math.abs(k) > 12) continue;
    const b = erst(rand, -15, 15);
    const d = erst(rand, -15, 15);
    const x = r(d - b, k);
    if (bruch ? x.d === 1 || x.d > 12 : x.d !== 1 || Math.abs(x.n) > 12) continue;
    return {
      variant: bruch ? 'gleichung-bruchloesung' : 'gleichung-beidseitig',
      params: { a, b, c, d, ...G },
      prompt: bruch ? 'Löse die Gleichung in der Grundmenge ℚ. Gib die Lösung als vollständig gekürzten Bruch an.' : 'Löse die Gleichung in der Grundmenge ℚ durch Äquivalenzumformungen.',
      promptFormula: `${seite(a, b)} = ${seite(c, d)}`,
      antwort: bruch ? { art: 'gekuerzt', wert: x } : { art: 'zahl', wert: x.n },
      hint1: tip('Bringe alle Glieder mit x auf die linke Seite und alle Zahlen auf die rechte Seite.'),
      hint2: tip('Danach steht da:', `${kx(k)} = ${d - b}`),
      solution: [
        schritt('Glieder mit x nach links:', `${seite(a, b)} = ${seite(c, d)} \\quad |\\, ${c < 0 ? `+ ${kx(-c)}` : `- ${kx(c)}`}`),
        schritt('Zahlen nach rechts:', `${seite(k, b)} = ${d} ${strich(b)}`),
        schritt('Durch den Koeffizienten dividieren:', `${kx(k)} = ${d - b} ${geteilt(k)}`),
        schritt('Lösungsmenge:', `x = ${bruchK(x)},\\quad L = \\left\\{${bruchK(x)}\\right\\}`),
      ],
    };
  }
}

/** Grundform aus GI 7 II/III S. 13: beide Seiten zuerst zusammenfassen, z. B. 5x + 6 − 7x = −9 + 3 · 4 (AT-E1). */
function gleichungZusammenfassen(rand: RandomSource): ZwDraft {
  for (;;) {
    const [a, c, b] = [erst(rand, -9, 12), erst(rand, -9, 9), erst(rand, -15, 15)];
    const k = a + c;
    const x = rand.int(-9, 9);
    const [p, q] = [rand.int(2, 6), rand.int(2, 9)];
    const w = k * x + b;
    const m = w - p * q;
    if (k === 0 || Math.abs(k) === 1 || Math.abs(k) > 12 || x === 0 || m === 0 || Math.abs(m) > 60) continue;
    const links = `${seite(a, b)} ${c < 0 ? `- ${kx(-c)}` : `+ ${kx(c)}`}`;
    return {
      variant: 'gleichung-zusammenfassen',
      params: { a, b, c, m, p, q, ...G },
      prompt: 'Fasse zuerst beide Seiten zusammen. Löse dann die Gleichung in der Grundmenge ℚ durch Äquivalenzumformungen.',
      promptFormula: `${links} = ${m} + ${p} \\cdot ${q}`,
      antwort: { art: 'zahl', wert: x },
      hint1: tip('Links sind die Glieder mit x gleichartig. Rechts gilt Punkt vor Strich.'),
      hint2: tip('Nach dem Zusammenfassen steht da:', `${seite(k, b)} = ${w}`),
      solution: [
        schritt('Beide Seiten zusammenfassen:', `${seite(k, b)} = ${w} ${strich(b)}`),
        schritt('Durch den Koeffizienten dividieren:', `${kx(k)} = ${w - b} ${geteilt(k)}`),
        schritt('Lösungsmenge:', `x = ${x},\\quad L = \\{${x}\\}`),
      ],
    };
  }
}

interface SachG {
  readonly id: string;
  readonly text: string;
  readonly gleichung: string;
  readonly x: number;
  readonly einheit: string | null;
  readonly ansatz: string;
  readonly satz: string;
  readonly schritte: readonly string[];
}

function sachGleichung(rand: RandomSource): ZwDraft {
  const art = rand.int(0, 3);
  let s: SachG;
  if (art === 0) {
    // Zwei Tarife: gleiche Kosten
    const x = rand.int(3, 8);
    const [p1, p2] = rand.pick([[2, 5], [3, 5], [2, 4], [3, 7], [4, 6]] as const);
    const g2 = rand.int(1, 5) * 2;
    const g1 = g2 + (p2 - p1) * x;
    s = { id: 'tarife', x, einheit: 'Stunden', text: `Verleih A verlangt für ein E-Bike ${g1} € Grundgebühr und ${p1} € je Stunde. Verleih B verlangt ${g2} € Grundgebühr und ${p2} € je Stunde. Bei wie vielen Stunden kosten beide gleich viel?`, ansatz: 'x steht für die Anzahl der Stunden. Setze die Kosten beider Verleihe gleich.', gleichung: `${p1}x + ${g1} = ${p2}x + ${g2}`, schritte: [`${p1 - p2}x = ${g2 - g1}`, `x = ${x}`], satz: `Bei ${x} Stunden kosten beide Verleihe gleich viel.` };
  } else if (art === 1) {
    const x = rand.int(3, 15);
    const a = rand.int(3, 7);
    const c = rand.int(1, a - 2);
    const b = rand.int(1, 6) * 2;
    const d = (a - c) * x - b;
    if (d <= 0) return sachGleichung(rand);
    s = { id: 'zahlenraetsel', x, einheit: null, text: `Subtrahiert man vom ${a}-Fachen einer Zahl ${b}, erhält man dasselbe, wie wenn man ${c === 1 ? 'zur Zahl selbst' : `zum ${c}-Fachen der Zahl`} ${d} addiert. Berechne die Zahl.`, ansatz: 'x steht für die gesuchte Zahl. Übersetze beide Seiten der Aussage in Terme.', gleichung: `${a}x - ${b} = ${kx(c)} + ${d}`, schritte: [`${a - c}x = ${b + d}`, `x = ${x}`], satz: `Die gesuchte Zahl ist ${x}.` };
  } else if (art === 2) {
    const x = rand.int(3, 14);
    const d = rand.int(2, 9);
    const u = 4 * x + 2 * d;
    s = { id: 'rechteck', x, einheit: 'cm', text: `Ein Rechteck ist ${d} cm länger als breit. Sein Umfang beträgt ${u} cm. Berechne die Breite in cm.`, ansatz: 'x steht für die Maßzahl der Breite in cm. Drücke die Länge mit x aus.', gleichung: `2 \\cdot (x + x + ${d}) = ${u}`, schritte: [`4x + ${2 * d} = ${u}`, `4x = ${u - 2 * d}`, `x = ${x}`], satz: `Das Rechteck ist ${x} cm breit.` };
  } else {
    const x = rand.int(8, 25);
    const n = rand.int(2, 5);
    const rest = rand.int(2, 6);
    const ges = n * x + rest;
    s = { id: 'einkauf', x, einheit: '€', text: `Lea kauft ${n} gleich teure Karten für ein Konzert und ein Getränk für ${rest} €. Sie bezahlt zusammen ${ges} €. Berechne den Preis einer Karte.`, ansatz: 'x steht für den Preis einer Karte in Euro.', gleichung: `${n}x + ${rest} = ${ges}`, schritte: [`${n}x = ${ges - rest}`, `x = ${x}`], satz: `Eine Karte kostet ${x} €.` };
  }
  return {
    variant: 'sachaufgabe-gleichung',
    params: { kontext: s.id, x: s.x, gleichung: s.gleichung, einheit: s.einheit },
    prompt: `${s.text} Stelle dazu eine Gleichung auf und löse sie.`,
    antwort: { art: 'zahl', wert: s.x },
    hint1: tip(s.ansatz),
    hint2: tip('Eine passende Gleichung ist:', s.gleichung),
    solution: [schritt(s.ansatz, s.gleichung), ...s.schritte.map((f) => schritt('Umformen:', f)), satz(s.satz)],
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// Ungleichungen

type Rel = '<' | '>' | '\\leq' | '\\geq';
const RELS: readonly Rel[] = ['<', '>', '\\leq', '\\geq'];
const DREH: Record<Rel, Rel> = { '<': '>', '>': '<', '\\leq': '\\geq', '\\geq': '\\leq' };

function intervallAus(rel: Rel, x: Rational): ExpectedInterval {
  const dabei = rel === '\\leq' || rel === '\\geq';
  return rel === '<' || rel === '\\leq' ? { links: null, rechts: x, linksDabei: false, rechtsDabei: dabei } : { links: x, rechts: null, linksDabei: dabei, rechtsDabei: false };
}

function intervallK(i: ExpectedInterval): string {
  // \mathopen und \mathclose: Sonst setzt KaTeX hinter „]“ den Abstand eines Rechenzeichens („] − 3“).
  return `\\mathopen{${i.linksDabei ? '[' : ']'}}${i.links ? dezK(i.links) : '-\\infty'};\\, ${i.rechts ? dezK(i.rechts) : '\\infty'}\\mathclose{${i.rechtsDabei ? ']' : '['}}`;
}
const intervallT = (i: ExpectedInterval): string => `${i.linksDabei ? '[' : ']'}${i.links ? dez(i.links) : '−∞'}; ${i.rechts ? dez(i.rechts) : '∞'}${i.rechtsDabei ? ']' : '['}`;

const RAND_TIPP = 'Gehört der Randwert dazu (≤ oder ≥), zeigt die Klammer zur Zahl hin nach innen. Sonst zeigt sie nach außen. Bei −∞ und ∞ zeigt sie immer nach außen.';

function ungleichung(rand: RandomSource, art: 'plus' | 'mal' | 'zwei' | 'negativ' | 'negativ-zwei'): ZwDraft {
  const rel = rand.pick(RELS);
  const x = rand.int(-9, 9);
  const a = art === 'plus' ? 1 : rand.int(2, 9) * (art.startsWith('negativ') ? -1 : 1);
  const b = art === 'mal' || art === 'negativ' ? 0 : erst(rand, -15, 15);
  const c = a * x + b;
  const ziel = a < 0 ? DREH[rel] : rel;
  const i = intervallAus(ziel, r(x));
  const solution = [];
  if (b !== 0) solution.push(schritt('Strichrechnung umkehren:', `${seite(a, b)} ${rel} ${c} ${strich(b)}`));
  if (a !== 1) {
    solution.push(schritt(a < 0 ? 'Durch eine negative Zahl dividieren. Das Ungleichheitszeichen dreht sich um (Inversionsgesetz):' : 'Durch den Koeffizienten dividieren:', `${kx(a)} ${rel} ${c - b} ${geteilt(a)}`));
  }
  solution.push(schritt('Ergebnis:', `x ${ziel} ${x}`), schritt('Lösungsmenge als Intervall:', `L = ${intervallK(i)}`));
  return {
    variant: art === 'plus' || art === 'mal' ? 'ungleichung-ein-schritt' : art === 'zwei' ? 'ungleichung-zwei-schritte' : art === 'negativ' ? 'inversionsgesetz' : 'inversionsgesetz-zwei-schritte',
    params: { a, b, c, rel, grundmenge: 'Q' },
    prompt: 'Löse die Ungleichung in der Grundmenge ℚ. Gib die Lösungsmenge als Intervall an.',
    promptFormula: `${seite(a, b)} ${rel} ${c}`,
    antwort: { art: 'intervall', intervall: i },
    hint1: tip(a < 0 ? 'Dividierst du durch eine negative Zahl, dreht sich das Ungleichheitszeichen um.' : 'Forme um wie bei einer Gleichung, bis x allein steht.'),
    hint2: tip(RAND_TIPP),
    solution,
  };
}

function intervallLesen(rand: RandomSource): ZwDraft {
  const x = rand.int(-9, 9);
  const rel = rand.pick(RELS);
  const i = intervallAus(rel, r(x));
  const menge = (q: Rel): string => `\\{x \\mid x ${q} ${x}\\}`;
  const zurMenge = rand.bool();
  const andere = RELS.filter((q) => q !== rel);
  const f = (q: Rel): string => (zurMenge ? menge(q) : intervallK(intervallAus(q, r(x))));
  const ZEICHEN: Record<Rel, string> = { '<': '<', '>': '>', '\\leq': '≤', '\\geq': '≥' };
  const t = (q: Rel): string => (zurMenge ? `x ${ZEICHEN[q]} ${z(x)}` : intervallT(intervallAus(q, r(x))));
  return {
    variant: 'intervall-lesen',
    params: { x, rel, zurMenge },
    prompt: zurMenge ? 'Wähle aus: Welche Mengenschreibweise gehört zum Intervall?' : 'Wähle aus: Welches Intervall gehört zur Menge?',
    promptFormula: zurMenge ? intervallK(i) : menge(rel),
    antwort: { art: 'auswahl', optionen: optionen(t(rel), andere.map(t), { richtig: f(rel), falsch: andere.map(f) }) },
    hint1: tip('Prüfe zuerst: Liegen die Zahlen links oder rechts vom Randwert?'),
    hint2: tip(RAND_TIPP),
    solution: [satz(`Die Menge enthält alle Zahlen, die ${rel === '<' || rel === '\\leq' ? 'kleiner' : 'größer'}${rel.startsWith('\\') ? ' oder gleich' : ' als'} ${x < 0 ? '−' : ''}${Math.abs(x)} sind.`), schritt('Also:', `${menge(rel)} = ${intervallK(i)}`)],
  };
}

function sachUngleichung(rand: RandomSource): ZwDraft {
  const art = rand.int(0, 2);
  const p = rand.int(3, 9);
  let n = rand.int(4, 12);
  const rest = rand.int(1, p - 1);
  let text: string;
  let ungl: string;
  let schr: string;
  let s: string;
  let fest: number;
  if (art === 0) {
    // Busmiete in Zehnerschritten; ein ganzer Bus kostet mehrere hundert Euro.
    n = rand.int(20, 45);
    fest = 10 * rand.int(30, 60);
    const budget = fest + p * n + rest;
    text = `Für einen Ausflug stehen ${budget} € zur Verfügung. Die Busmiete kostet ${fest} € und der Eintritt ${p} € je Person. Wie viele Personen können höchstens mitfahren?`;
    ungl = `${p}x + ${fest} \\leq ${budget}`;
    schr = `${p}x \\leq ${budget - fest}`;
    s = `Es können höchstens ${n} Personen mitfahren.`;
  } else if (art === 1) {
    // Traglast in Schritten von 50 kg, wie sie auf Aufzugschildern steht.
    fest = rand.int(60, 90);
    const kisten = (m: number) => (m - fest) / (p * 10);
    const max = rand.pick(Array.from({ length: 14 }, (_, i) => 50 * (i + 7)).filter((m) => !Number.isInteger(kisten(m)) && kisten(m) >= 3 && kisten(m) < 16));
    n = Math.floor(kisten(max));
    text = `Ein Aufzug darf höchstens ${max} kg tragen. Der Hausmeister wiegt ${fest} kg und nimmt Kisten mit je ${p * 10} kg mit. Wie viele Kisten kann er höchstens mitnehmen?`;
    ungl = `${p * 10}x + ${fest} \\leq ${max}`;
    schr = `${p * 10}x \\leq ${max - fest}`;
    s = `Er kann höchstens ${n} Kisten mitnehmen.`;
  } else {
    fest = rand.int(5, 30);
    const taschengeld = p;
    const ziel = fest + taschengeld * (n - 1) + rest;
    text = `Tim hat ${fest} € gespart und legt jede Woche ${taschengeld} € dazu. Er braucht mindestens ${ziel} €. Nach wie vielen Wochen hat er frühestens genug Geld?`;
    ungl = `${taschengeld}x + ${fest} \\geq ${ziel}`;
    schr = `${taschengeld}x \\geq ${ziel - fest}`;
    s = `Er hat frühestens nach ${n} Wochen genug Geld.`;
  }
  const min = art === 2;
  return {
    variant: 'sachaufgabe-ungleichung',
    params: { art, p, n, rest, fest },
    prompt: text,
    antwort: { art: 'zahl', wert: n },
    hint1: tip('x steht für die gesuchte Anzahl. Übersetze „höchstens“ mit ≤ und „mindestens“ mit ≥.'),
    hint2: tip('Eine passende Ungleichung ist:', ungl),
    solution: [schritt('Ungleichung aufstellen:', ungl), schritt('Umformen:', schr), satz(`Es kommen nur ganze Zahlen infrage. ${min ? `Bei ${n - 1} reicht es noch nicht, bei ${n} schon.` : `Bei ${n} ist die Ungleichung erfüllt, bei ${n + 1} nicht mehr.`}`), satz(s)],
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// Frau Bruchmann: Gleichungen mit Brüchen und Dezimalzahlen

const bx = (p: number, q: number): string => `\\tfrac{${p}}{${q}}x`;

function bruchGleichung(rand: RandomSource, stamm: boolean): ZwDraft {
  const q = rand.int(stamm ? 2 : 3, 9);
  let p = 1;
  if (!stamm) do p = rand.int(2, q === 3 ? 2 : q + 1); while (r(p, q).d !== q);
  const x = q * (rand.int(1, 6) * rand.pick([1, 1, -1]));
  const b = erst(rand, -12, 12);
  const c = (p * x) / q + b;
  return {
    variant: stamm ? 'stammbruch' : 'bruch-koeffizient',
    params: { p, q, b, c, ...G },
    prompt: 'Löse die Gleichung in der Grundmenge ℚ.',
    promptFormula: `${bx(p, q)} ${plus(b)} = ${c}`,
    antwort: { art: 'zahl', wert: x },
    hint1: tip('Bringe zuerst die Zahl ohne x auf die rechte Seite.'),
    hint2: tip(stamm ? `Multipliziere danach mit dem Nenner ${q}. Das ist besser, als durch den Bruch zu dividieren.` : `Multipliziere danach mit dem Kehrwert des Bruchs:`, stamm ? null : `\\tfrac{${q}}{${p}}`),
    solution: [
      schritt('Strichrechnung umkehren:', `${bx(p, q)} ${plus(b)} = ${c} ${strich(b)}`),
      schritt(stamm ? 'Mit dem Nenner multiplizieren:' : 'Mit dem Kehrwert multiplizieren:', `${bx(p, q)} = ${c - b} \\quad |\\, \\cdot ${stamm ? q : `\\tfrac{${q}}{${p}}`}`),
      schritt('Lösungsmenge:', `x = ${x},\\quad L = \\{${x}\\}`),
    ],
  };
}

function dezimalGleichung(rand: RandomSource, einfach: boolean): ZwDraft {
  const k = einfach ? rand.pick([r(1, 2), r(1, 5), r(1, 4), r(1, 10), r(3, 2), r(5, 2)]) : rand.pick([r(2, 5), r(3, 10), r(3, 5), r(6, 5), r(4, 5), r(9, 10), r(7, 10), r(5, 4)]);
  const x = k.d * (einfach ? rand.int(1, 9) : rand.int(1, 6)) * (einfach ? 1 : rand.pick([1, -1]));
  const b = einfach ? r(erst(rand, -9, 9)) : r(erst(rand, -45, 45), 10);
  const kxw = (k.n * x) / k.d;
  const c = r(kxw * b.d + b.n, b.d);
  const bs = b.n < 0 ? `- ${dezK(r(-b.n, b.d))}` : `+ ${dezK(b)}`;
  const um = b.n < 0 ? `+ ${dezK(r(-b.n, b.d))}` : `- ${dezK(b)}`;
  return {
    variant: einfach ? 'dezimal-einfach' : 'dezimal-koeffizient',
    params: { k: dez(k), b: dez(b), c: dez(c), ...G },
    prompt: 'Löse die Gleichung in der Grundmenge ℚ.',
    promptFormula: `${dezK(k)}x ${bs} = ${dezK(c)}`,
    antwort: { art: 'zahl', wert: x },
    hint1: tip('Bringe zuerst die Zahl ohne x auf die rechte Seite.'),
    hint2: tip('Dividiere danach durch den Koeffizienten. Erweitere dabei mit 10 oder 100, damit der Divisor eine ganze Zahl wird.'),
    solution: [schritt('Strichrechnung umkehren:', `${dezK(k)}x ${bs} = ${dezK(c)} \\quad |\\, ${um}`), schritt('Durch den Koeffizienten dividieren:', `${dezK(k)}x = ${kxw} \\quad |\\, : ${dezK(k)}`), schritt('Lösungsmenge:', `x = ${x},\\quad L = \\{${x}\\}`)],
  };
}

function bruchBeidseitig(rand: RandomSource): ZwDraft {
  for (;;) {
    const [p, q] = rand.pick([[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [3, 2]] as const);
    const [s, t] = rand.pick([[1, 3], [1, 4], [1, 2], [1, 6], [2, 5], [1, 5]] as const);
    const diff = r(p * t - s * q, q * t);
    if (diff.n <= 0 || diff.d > 12) continue;
    const x = diff.d * rand.int(1, 3);
    const m = lcm(q, t);
    const b = rand.int(1, 9);
    const d = b + (diff.n * x) / diff.d;
    const [A, C] = [(m * p) / q, (m * s) / t];
    return {
      variant: 'bruch-beidseitig',
      params: { p, q, s, t, b, d, ...G },
      prompt: 'Löse die Gleichung in der Grundmenge ℚ.',
      promptFormula: `${bx(p, q)} + ${b} = ${bx(s, t)} + ${d}`,
      antwort: { art: 'zahl', wert: x },
      hint1: tip(`Multipliziere zuerst beide Seiten mit dem Hauptnenner ${m}. Dann stehen keine Brüche mehr da.`),
      hint2: tip('Jedes Glied wird multipliziert:', `${kx(A)} + ${m * b} = ${kx(C)} + ${m * d}`),
      solution: [
        schritt(`Mit dem Hauptnenner ${m} multiplizieren:`, `${kx(A)} + ${m * b} = ${kx(C)} + ${m * d}`),
        schritt('Glieder mit x nach links, Zahlen nach rechts:', `${kx(A - C)} = ${m * d - m * b}`),
        schritt('Lösungsmenge:', `x = ${x},\\quad L = \\{${x}\\}`),
      ],
    };
  }
}

function bruchSachaufgabe(rand: RandomSource): ZwDraft {
  const q = rand.pick([3, 4, 5, 6, 8]);
  const p = rand.pick([1, 2, 3].filter((k) => k < q && r(k, q).d === q));
  const art = rand.int(0, 2);
  // Glaubhafte Größen: Dieseltank 120 bis 300 ℓ, Buch 120 bis 360 Seiten, Theater 200 bis 600 Plätze.
  const [von, bis] = ([[120, 300], [120, 360], [200, 600]] as const)[art]!;
  const x = q * rand.int(Math.ceil(von / q), Math.floor(bis / q));
  const b = rand.int(10, 60);
  const teil = (p * x) / q;
  const [text, einheit, ansatz, s] = (
    [
      [`Im Tank eines Traktors ist Diesel. Nach der Feldarbeit ${p === 1 ? 'ist' : 'sind'} noch ${p}/${q} davon übrig. Dann werden ${b} ℓ nachgefüllt. Jetzt sind ${teil + b} ℓ im Tank. Wie viel Liter waren am Anfang im Tank?`, 'ℓ', 'x steht für die Füllung am Anfang in Litern.', `Am Anfang waren ${x} ℓ im Tank.`],
      [`Emma hat ${p}/${q} eines Buchs gelesen. Heute liest sie noch ${b} Seiten. Jetzt hat sie ${teil + b} Seiten gelesen. Wie viele Seiten hat das Buch?`, null, 'x steht für die Seitenzahl des Buchs.', `Das Buch hat ${x} Seiten.`],
      [`In einem Theater ${p === 1 ? 'ist' : 'sind'} ${p}/${q} der Plätze verkauft. An der Abendkasse kommen ${b} Karten dazu. Jetzt sind ${teil + b} Plätze belegt. Wie viele Plätze hat das Theater?`, null, 'x steht für die Anzahl aller Plätze.', `Das Theater hat ${x} Plätze.`],
    ] as const
  )[art]!;
  if (art > 0 && teil + b > x) return bruchSachaufgabe(rand);
  return {
    variant: 'sachaufgabe-anteil',
    params: { p, q, b, x, art, einheit },
    prompt: `${text} Stelle eine Gleichung auf und löse sie.`,
    antwort: { art: 'zahl', wert: x },
    hint1: tip(ansatz),
    hint2: tip('Eine passende Gleichung ist:', `${bx(p, q)} + ${b} = ${teil + b}`),
    solution: [schritt('Gleichung aufstellen:', `${bx(p, q)} + ${b} = ${teil + b}`), schritt('Umformen:', `${bx(p, q)} = ${teil}`), schritt(p === 1 ? 'Mit dem Nenner multiplizieren:' : 'Mit dem Kehrwert multiplizieren:', `x = ${teil} \\cdot ${p === 1 ? q : `\\tfrac{${q}}{${p}}`} = ${x}`), satz(s)],
  };
}

export const alg01s7 = m07('M07-ALG-01', LB7.terme, [
  eine(koeffizient, gleichartigErkennen, zusammenfassen, zusammenfassen),
  eine(gleichartig, multiplizieren),
  eine(klammerPotenz, produktTerm, termwert, termwert),
]);
export const alg02s7 = m07('M07-ALG-02', LB7.terme, [
  gleichungEinfach,
  eine((rand) => gleichungBeidseitig(rand, false), gleichungZusammenfassen),
  eine((rand) => gleichungBeidseitig(rand, true), sachGleichung),
]);
export const alg03s7 = m07('M07-ALG-03', LB7.terme, [
  eine((rand) => ungleichung(rand, 'plus'), (rand) => ungleichung(rand, 'mal'), intervallLesen),
  eine((rand) => ungleichung(rand, 'zwei'), (rand) => ungleichung(rand, 'negativ')),
  eine((rand) => ungleichung(rand, 'negativ-zwei'), sachUngleichung),
]);
export const alg04 = m07('M07-ALG-04', LB7.terme, [
  eine((rand) => bruchGleichung(rand, true), (rand) => dezimalGleichung(rand, true)),
  eine((rand) => bruchGleichung(rand, false), (rand) => dezimalGleichung(rand, false)),
  eine(bruchBeidseitig, bruchSachaufgabe),
]);
