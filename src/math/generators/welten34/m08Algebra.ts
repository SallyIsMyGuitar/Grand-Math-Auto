// Jahrgangsstufe 8, Terme, Gleichungen, Extremwerte und Bruchgleichungen (GW8-08 bis GW8-19, EZ8-01).
import { familie, ggt, kl, L, LEER, summe, ungleichNull, waehleFormel, waehleText, z, zahl } from './bau';

const pot = (v: string, n: number): string => (n === 0 ? '' : n === 1 ? v : n > 9 || n < 0 ? `${v}^{${n}}` : `${v}^${n}`);
/** Malpunkt vor einer Potenz: bleibt auch in den Stufen 2 und 3 stehen (`ohneMalpunktKatex` entfernt nur „Zahl · x“). */
const MAL = '\\cdot {}';
const mono = (k: number, a: number, b = 0): string => summe([k, `${pot('x', a)}${pot('y', b)}`]);
const x2 = (a: number, b: number, c: number): string => summe([a, 'x^2'], [b, 'x'], [c, '']);
/** a · (x + q); bei q = 0 ohne Klammer, bei a = 1 ohne Faktor. */
const mitKlammer = (a: number, q: number): string => (q === 0 ? lin(a, 0) : a === 1 ? lin(1, q) : `${a} \\cdot (${lin(1, q)})`);
const kn = (n: number): string => (n < 0 ? `- ${-n}` : `+ ${n}`);
const lin = (a: number, b: number): string => summe([a, 'x'], [b, '']);
/** Dezimalpunkte einer zusammengesetzten Formel als deutsches Komma. */
const komma = (f: string): string => f.replace(/(\d)\.(\d)/g, '$1{,}$2');

export const m08pot01 = familie('M08-POT-01', 'RS-M8-LB3', 8, [
  {
    produkt: (r) => {
      const [a, b, m, n] = [r.int(2, 9), r.int(2, 9), r.int(1, 4), r.int(2, 5)];
      return {
        params: { a, b, m, n },
        text: 'Vereinfache das Produkt.',
        formel: `${mono(a, m)} \\cdot ${mono(b, n)}`,
        antwort: waehleFormel(mono(a * b, m + n), [mono(a * b, m * n === m + n ? m + n + 1 : m * n), mono(a + b === a * b ? a * b + 1 : a + b, m + n), mono(a * b, m + n + 1)]),
        tipps: ['Multipliziere die Zahlen miteinander und fasse die Potenzen von x zusammen.', ['Potenzen mit gleicher Basis:', 'x^m \\cdot x^n = x^{m+n}']],
        loesung: [['Zahlen und Potenzen sortieren:', `${a} \\cdot ${b} ${MAL}${pot('x', m)} ${MAL}${pot('x', n)}`], ['Exponenten addieren:', `${a * b} ${MAL}x^{${m}+${n}} = ${mono(a * b, m + n)}`]],
      };
    },
    'potenz-einer-klammer': (r) => {
      const [a, m, e] = [r.int(2, 5), r.int(1, 4), r.int(2, 3)];
      const k = a ** e;
      return {
        params: { a, m, e },
        text: 'Löse die Klammer auf.',
        formel: `(${mono(a, m)})^${e}`,
        antwort: waehleFormel(mono(k, m * e), [mono(a, m * e), mono(a * e === k ? k + a : a * e, m * e), mono(k, m + e === m * e ? m + e + 1 : m + e), mono(k, m * e + 2)]),
        tipps: ['Der Exponent außen gilt für jeden Faktor in der Klammer.', ['Potenzgesetze:', '(a \\cdot b)^n = a^n \\cdot b^n, \\quad (x^m)^n = x^{m \\cdot n}']],
        loesung: [['Jeden Faktor potenzieren:', `${a}^${e} ${MAL}${m === 1 ? 'x' : `(${pot('x', m)})`}^${e}`], ['Ausrechnen:', mono(k, m * e)]],
      };
    },
  },
  {
    'zwei-variablen': (r) => {
      const [a, b] = [r.int(2, 7), -r.int(2, 7)];
      const [p, q, s, t] = [r.int(1, 4), r.int(1, 3), r.int(1, 3), r.int(1, 4)];
      return {
        params: { a, b, p, q, s, t },
        text: 'Vereinfache das Produkt.',
        formel: `${mono(a, p, q)} \\cdot (${mono(b, s, t)})`,
        antwort: waehleFormel(mono(a * b, p + s, q + t), [mono(-a * b, p + s, q + t), mono(a * b, p + s + 1, q + t), mono(a * b, p + s, q + t + 1), mono(a + b === 0 ? a : a + b, p + s, q + t)]),
        tipps: ['Sortiere: zuerst die Zahlen, dann x, dann y.', 'Addiere die Exponenten nur bei gleicher Variable und achte auf das Vorzeichen.'],
        loesung: [['Sortieren:', `${a} \\cdot (${b}) ${MAL}${pot('x', p)} ${MAL}${pot('x', s)} \\cdot ${pot('y', q)} \\cdot ${pot('y', t)}`], ['Zusammenfassen:', mono(a * b, p + s, q + t)]],
      };
    },
    'klammer-mal-potenz': (r) => {
      const e = r.pick([2, 3]);
      const [a, m, p] = [e === 3 ? r.int(2, 3) : r.int(2, 5), r.int(1, 3), r.int(1, 2)];
      const [b, n, q] = [r.int(2, 5), r.int(1, 4), r.int(1, 3)];
      const k = (-a) ** e * b;
      const [i, j] = [m * e + n, p * e + q];
      return {
        params: { a, m, p, e, b, n, q },
        text: 'Vereinfache den Term.',
        formel: `(${mono(-a, m, p)})^${e} \\cdot ${mono(b, n, q)}`,
        antwort: waehleFormel(mono(k, i, j), [mono(-k, i, j), mono(k, m + e + n === i ? i + 1 : m + e + n, p + e + q === j ? j + 1 : p + e + q), mono(-a * b, i, j), mono(-a * e * b, i, j)]),
        tipps: ['Löse zuerst die Klammer auf. Der Exponent gilt für die Zahl mit ihrem Vorzeichen und für jede Variable.', 'Multipliziere danach die Zahlen und addiere die Exponenten gleicher Variablen.'],
        loesung: [['Klammer auflösen:', `${mono((-a) ** e, m * e, p * e)} \\cdot ${mono(b, n, q)}`], ['Zusammenfassen:', mono(k, i, j)]],
      };
    },
  },
  {
    'exponent-gesucht': (r) => {
      const [a, m, e] = [r.int(2, 4), r.int(2, 4), r.int(2, 3)];
      const n = r.pick([2, 3, 4, 5, 6, 7, 8, 9].filter((k) => m * e - k !== 0 && m * e - k !== 1));
      return {
        params: { a, m, e, n },
        text: 'Vereinfache den Term (x ≠ 0). Welchen Exponenten hat x im Ergebnis?',
        formel: `(${mono(a, m)})^${e} ${MAL}${pot('x', -n)}`,
        antwort: zahl(m * e - n),
        tipps: ['Beim Potenzieren einer Potenz werden die Exponenten multipliziert.', 'Beim Multiplizieren von Potenzen mit gleicher Basis werden die Exponenten addiert. Achte auf den negativen Exponenten.'],
        loesung: [['Klammer auflösen:', `${mono(a ** e, m * e)} ${MAL}${pot('x', -n)}`], ['Exponenten addieren:', `${m * e} + (-${n}) = ${m * e - n}`], `Der Exponent von x ist ${z(m * e - n)}.`],
      };
    },
    'negativer-exponent': (r) => {
      const [a, b, m, p, q] = [r.int(2, 5), r.int(2, 3), r.int(1, 4), r.int(1, 2), r.int(1, 6)];
      const n = m + r.int(1, 4);
      const k = -a * b ** 3;
      const [i, j] = [m - n, 3 * p + q];
      return {
        params: { a, b, m, n, p, q },
        text: 'Vereinfache den Term (x ≠ 0).',
        formel: `${mono(a, m)} \\cdot (${mono(-b, 0, p)})^3 ${MAL}${pot('x', -n)} \\cdot ${pot('y', q)}`,
        antwort: waehleFormel(mono(k, i, j), [mono(-k, i, j), mono(k, m + n, j), mono(k, i, p + 3 + q === j ? j + 1 : p + 3 + q), mono(-3 * a * b, i, j)]),
        tipps: ['Löse zuerst die Klammer auf und sortiere dann: Zahlen, x, y.', 'Addiere die Exponenten gleicher Variablen. Ein negativer Exponent bleibt dabei negativ.'],
        loesung: [['Klammer auflösen:', `${mono(a, m)} \\cdot (${mono(-(b ** 3), 0, 3 * p)}) ${MAL}${pot('x', -n)} \\cdot ${pot('y', q)}`], ['Exponenten von x und y:', `${m} + (-${n}) = ${i}, \\quad ${3 * p} + ${q} = ${j}`], ['Zusammenfassen:', mono(k, i, j)]],
      };
    },
    'fehlender-faktor': (r) => {
      const [a, k, p, d, q, s] = [r.int(2, 6), r.pick([-1, 1]) * r.int(2, 6), r.int(1, 3), r.int(1, 4), r.int(1, 3), r.int(1, 3)];
      return {
        params: { a, k, p, d, q, s },
        text: 'Welcher Faktor gehört in das Kästchen?',
        formel: `${mono(a, p, q)} \\cdot \\square = ${mono(a * k, p + d, q + s)}`,
        antwort: waehleFormel(mono(k, d, s), [mono(-k, d, s), mono(a * k - a, d, s === 1 ? 2 : 1), mono(k, p + d, q + s), mono(k, d, s + 1)]),
        tipps: ['Vergleiche Zahlen und Exponenten auf beiden Seiten einzeln.', 'Dividiere die Zahlen und subtrahiere bei jeder Variablen die Exponenten.'],
        loesung: [['Zahlen:', `${kl(a * k)} : ${a} = ${k}`], ['Exponenten:', `x{:}\\ ${p + d} - ${p} = ${d}, \\quad y{:}\\ ${q + s} - ${q} = ${s}`], ['Fehlender Faktor:', mono(k, d, s)]],
      };
    },
  },
]);

export const m08alg01 = familie('M08-ALG-01', 'RS-M8-LB3', 8, [
  {
    'gleichartige-terme': (r) => {
      const [a, b, c, d] = [r.int(3, 9), r.int(2, 9), r.int(1, 2), r.int(1, 8)];
      return {
        params: { a, b, c, d },
        text: 'Fasse gleichartige Terme zusammen.',
        formel: `${mono(a, 2)} + ${mono(b, 1)} - ${mono(c, 2)} + ${mono(d, 1)}`,
        antwort: waehleFormel(x2(a - c, b + d, 0), [x2(a + c, b + d, 0), mono(a - c + b + d, 2), mono(a - c + b + d, 3), x2(a - c, b + d + 1, 0)]),
        tipps: ['Nur Terme mit derselben Variablen und demselben Exponenten sind gleichartig.', 'Fasse zuerst die Terme mit x² und dann die Terme mit x zusammen.'],
        loesung: [['Sortieren:', `${mono(a, 2)} - ${mono(c, 2)} + ${mono(b, 1)} + ${mono(d, 1)}`], ['Zusammenfassen:', x2(a - c, b + d, 0)]],
      };
    },
    plusklammer: (r) => {
      const [a, b] = [r.int(4, 9), r.int(2, 9)];
      const c = r.int(2, a - 1);
      const t = (p: number, q: number): string => summe([p, 'x'], [q, 'y']);
      return {
        params: { a, b, c },
        text: 'Löse die Klammer auf und fasse zusammen.',
        formel: `${mono(a, 1)} + (${mono(b, 0, 1)} - ${mono(c, 1)})`,
        antwort: waehleFormel(t(a - c, b), [t(a + c, b), t(a - c, -b), mono(a - c + b, 1, 1)]),
        tipps: ['Vor der Klammer steht ein Pluszeichen. Alle Vorzeichen in der Klammer bleiben erhalten.', 'Nur Terme mit derselben Variablen sind gleichartig.'],
        loesung: [['Klammer weglassen:', `${mono(a, 1)} + ${mono(b, 0, 1)} - ${mono(c, 1)}`], ['Zusammenfassen:', t(a - c, b)]],
      };
    },
  },
  {
    minusklammer: (r) => {
      const [b, c, d] = [r.int(2, 7), r.int(2, 9), r.int(1, 9)];
      const a = r.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6].filter((k) => k + b !== 0));
      return {
        params: { a, b, c, d },
        text: 'Löse die Klammer auf und fasse zusammen.',
        formel: `${mono(a, 2)} - (${x2(-b, -c, d)})`,
        antwort: waehleFormel(x2(a + b, c, -d), [x2(a + b, -c, d), x2(a - b, -c, d), x2(a + b, c, d)]),
        tipps: ['Vor der Klammer steht ein Minuszeichen.', 'Bei einer Minusklammer ändert sich jedes Vorzeichen in der Klammer.'],
        loesung: [['Klammer auflösen:', `${mono(a, 2)} + ${b}x^2 + ${c}x - ${d}`], ['Zusammenfassen:', x2(a + b, c, -d)]],
      };
    },
    'zwei-variablen': (r) => {
      const [a, b, e] = [r.int(2, 9), r.int(2, 9), r.int(2, 9)];
      const [c, d] = [r.pick([2, 3, 4, 5, 6, 7, 8, 9].filter((k) => k !== a)), r.pick([5, 6, 7, 8, 9, 10, 11, 12].filter((k) => k !== b))];
      const t = (p: number, q: number, s: number): string => summe([p, 'xy^2'], [q, 'y^3'], [s, 'xy']);
      return {
        params: { a, b, c, d, e },
        text: 'Fasse gleichartige Terme zusammen.',
        formel: `${a}xy^2 + ${b}y^3 - ${c}y^2x - ${d}y^3 + ${e}xy`,
        antwort: waehleFormel(t(a - c, b - d, e), [t(a + c, b + d, e), t(a - c + e, b - d, 0), t(c - a, d - b, e), t(a, b - d, e - c)]),
        tipps: ['Die Reihenfolge der Faktoren ist gleichgültig: xy² und y²x sind gleichartig.', 'Der Term mit xy ist zu keinem anderen gleichartig. Er bleibt stehen.'],
        loesung: [['Terme mit xy²:', `${a} - ${c} = ${a - c}`], ['Terme mit y³:', `${b} - ${d} = ${b - d}`], ['Ergebnis:', t(a - c, b - d, e)]],
      };
    },
  },
  {
    'klammer-in-klammer': (r) => {
      const [a, b, c, d] = [r.int(2, 9), r.int(2, 9), r.int(2, 9), r.int(2, 9)];
      return {
        params: { a, b, c, d },
        text: 'Löse die Klammern von innen nach außen auf und fasse zusammen.',
        formel: `${mono(a, 2)} - [${mono(b, 1)} - (${x2(c, -d, 0)})]`,
        antwort: waehleFormel(x2(a + c, -b - d, 0), [x2(a - c, -b - d, 0), x2(a + c, d - b, 0), x2(a + c, b + d, 0)]),
        tipps: ['Beginne mit der runden Klammer. Vor ihr steht ein Minuszeichen.', 'Vor der eckigen Klammer steht wieder ein Minuszeichen: Alle Vorzeichen ändern sich noch einmal.'],
        loesung: [['Runde Klammer:', `${mono(a, 2)} - [${b}x - ${c}x^2 + ${d}x]`], ['Eckige Klammer:', `${mono(a, 2)} - ${b}x + ${c}x^2 - ${d}x`], ['Zusammenfassen:', x2(a + c, -b - d, 0)]],
      };
    },
    'vereinfachen-und-einsetzen': (r) => {
      const [a, b, c, d] = [r.int(5, 9), r.int(1, 6), r.int(2, 4), r.int(1, 6)];
      const w = r.pick([-5, -4, -3, -2, 2, 3]);
      const e = (a - c) * w * w + (b + d) * w;
      return {
        params: { a, b, c, d, w },
        text: `Vereinfache den Term und berechne dann seinen Wert für x = ${z(w)}.`,
        formel: `(${x2(a, b, 0)}) - (${x2(c, -d, 0)})`,
        antwort: zahl(e),
        tipps: ['Löse zuerst beide Klammern auf und fasse zusammen.', 'Setze die Zahl erst in den vereinfachten Term ein. Negative Zahlen stehen beim Einsetzen in Klammern.'],
        loesung: [['Vereinfachen:', x2(a - c, b + d, 0)], ['Einsetzen:', `${a - c === 1 ? '' : `${a - c} \\cdot `}${kl(w)}^2 + ${b + d} \\cdot ${kl(w)}`], ['Ausrechnen:', `${(a - c) * w * w} ${kn((b + d) * w)} = ${e}`]],
      };
    },
  },
]);

export const m08gle01 = familie('M08-GLE-01', 'RS-M8-LB3', 8, [
  {
    'variable-auf-beiden-seiten': (r) => {
      const c = r.int(1, 5);
      const a = c + r.int(1, 5);
      const [x, b] = [ungleichNull(r, 9), r.int(1, 12)];
      const d = (a - c) * x + b;
      return {
        params: { a, b, c, x },
        text: 'Löse die Gleichung (Grundmenge ℚ). Gib x an.',
        formel: `${lin(a, b)} = ${lin(c, d)}`,
        antwort: zahl(x),
        tipps: ['Bringe alle Terme mit x auf eine Seite und alle Zahlen auf die andere.', `Subtrahiere zuerst auf beiden Seiten den kleineren Term mit x.`],
        loesung: [['Terme mit x auf eine Seite:', `${lin(a - c, b)} = ${d}`], ...(a - c === 1 ? [] : [['Zahlen auf die andere Seite:', `${mono(a - c, 1)} = ${d - b}`] as const]), ['Lösung:', `x = ${x}`]],
      };
    },
    'mit-klammer': (r) => {
      const [a, b, x] = [r.int(2, 6), r.int(1, 8), ungleichNull(r, 8)];
      const c = r.int(1, a - 1);
      const d = a * (x + b) - c * x;
      return {
        params: { a, b, c, x },
        text: 'Löse die Gleichung (Grundmenge ℚ). Gib x an.',
        formel: `${a}(x + ${b}) = ${lin(c, d)}`,
        antwort: zahl(x),
        tipps: ['Multipliziere zuerst die Klammer aus.', 'Bringe dann die Terme mit x auf eine Seite und die Zahlen auf die andere.'],
        loesung: [['Ausmultiplizieren:', `${lin(a, a * b)} = ${lin(c, d)}`], ...(a - c === 1 ? [] : [['Ordnen:', `${mono(a - c, 1)} = ${d - a * b}`] as const]), ['Lösung:', `x = ${x}`]],
      };
    },
  },
  {
    'produkt-von-summen': (r) => {
      const [a, b, x] = [ungleichNull(r, 7), ungleichNull(r, 7), ungleichNull(r, 6)];
      // Nach dem Subtrahieren von x² bleibt s · x übrig; s ist weder 0 noch ±1.
      const c = r.pick([-5, -4, -3, -2, 2, 3, 4, 5].filter((k) => Math.abs(a + b - k) > 1));
      const s = a + b - c;
      const e = s * x + a * b;
      return {
        params: { a, b, c, x },
        text: 'Löse die Gleichung (Grundmenge ℚ). Gib x an.',
        formel: `(${lin(1, a)})(${lin(1, b)}) = ${x2(1, c, e)}`,
        antwort: zahl(x),
        tipps: ['Multipliziere die Klammern aus. Jeder Summand wird mit jedem multipliziert.', 'Auf beiden Seiten steht dann x². Subtrahiere es und sammle die Terme mit x auf einer Seite.'],
        loesung: [['Ausmultiplizieren:', `${x2(1, a + b, a * b)} = ${x2(1, c, e)}`], ['x² subtrahieren und ordnen:', `${mono(s, 1)} = ${e - a * b}`], ['Lösung:', `x = ${x}`]],
      };
    },
    grundmenge: (r) => {
      const [a, b, c] = [r.int(2, 6), ungleichNull(r, 9), r.int(2, 6)];
      const f = r.pick(['negativ', 'natuerlich', 'bruch'] as const);
      const ganz = r.bool();
      const d = f === 'negativ' ? -a * r.int(1, 6) : f === 'natuerlich' ? a * r.int(1, 6) : a * r.int(1, 5) + r.int(1, a - 1);
      const g = ggt(d, a);
      const wert = f === 'bruch' ? `\\tfrac{${d / g}}{${a / g}}` : String(d / a);
      const ok = f === 'natuerlich' || (ganz && f === 'negativ');
      const art = ganz ? 'ganze' : 'natürliche';
      return {
        params: { a, b, c, d, ganz },
        text: `Bestimme die Lösungsmenge. Die Grundmenge ist die Menge der ${art}n Zahlen.`,
        formel: `${lin(a + c, b)} = ${lin(c, b + d)}, \\quad G = \\mathbb{${ganz ? 'Z' : 'N'}}`,
        antwort: waehleFormel(ok ? L(wert) : LEER, [ok ? LEER : L(wert), L(String(d)), L(String(d + 2 * b + (d + 2 * b === d / a ? 1 : 0)))]),
        tipps: ['Bringe zuerst alle Terme mit x auf eine Seite und löse die Gleichung.', 'Prüfe am Ende, ob die Lösung zur Grundmenge gehört.'],
        loesung: [['Ordnen:', `${mono(a, 1)} = ${d}`], ['Division:', `x = ${wert}`], [ok ? `Die Lösung ist eine ${art} Zahl:` : 'Die Zahl gehört nicht zur Grundmenge:', ok ? L(wert) : LEER]],
      };
    },
  },
  {
    'mit-binomischer-formel': (r) => {
      const [a, b, x] = [r.int(1, 6), r.int(1, 6), ungleichNull(r, 6)];
      const s = r.pick([1, -1]);
      const q = a * a + b * b;
      const e = 2 * s * a * x + q;
      return {
        params: { a, b, s, x },
        text: 'Löse die Gleichung (Grundmenge ℚ). Gib x an.',
        formel: `(${lin(1, s * a)})^2 - (x + ${b})(x - ${b}) = ${e}`,
        antwort: zahl(x),
        tipps: ['Wende zwei binomische Formeln an. Setze das zweite Ergebnis zunächst in eine Klammer.', 'Vor dieser Klammer steht ein Minuszeichen. Danach fällt x² weg.'],
        loesung: [['Binomische Formeln:', `${x2(1, 2 * s * a, a * a)} - (${x2(1, 0, -b * b)}) = ${e}`], ['Zusammenfassen:', `${lin(2 * s * a, q)} = ${e}`], ['Ordnen:', `${mono(2 * s * a, 1)} = ${e - q}`], ['Lösung:', `x = ${x}`]],
      };
    },
    sonderfall: (r) => {
      const [a, s] = [r.int(1, 7), r.pick([1, -1])];
      const alle = r.bool();
      const e = alle ? a * a : a * a + r.int(1, 5);
      const Q = 'L = \\mathbb{Q}';
      return {
        params: { a, s, e },
        text: 'Bestimme die Lösungsmenge.',
        formel: `(${lin(1, s * a)})^2 = x \\cdot (${lin(1, 2 * s * a)}) + ${e}, \\quad G = \\mathbb{Q}`,
        antwort: waehleFormel(alle ? Q : LEER, [alle ? LEER : Q, L(0), L(String(-s * a))]),
        tipps: ['Wende links eine binomische Formel an und multipliziere rechts aus.', 'Fallen alle Terme mit x weg, entscheidet die übrige Aussage: Ist sie wahr oder falsch?'],
        loesung: [
          ['Linke Seite:', x2(1, 2 * s * a, a * a)],
          ['Rechte Seite:', x2(1, 2 * s * a, e)],
          alle ? 'Links steht derselbe Term wie rechts. Die Gleichung ist für jede Zahl wahr.' : ['Alle Terme mit x fallen weg. Übrig bleibt eine falsche Aussage:', `${a * a} = ${e}`],
          ['Lösungsmenge:', alle ? Q : LEER],
        ],
      };
    },
  },
]);

export const m08bin01 = familie('M08-BIN-01', 'RS-M8-LB3', 8, [
  {
    ausmultiplizieren: (r) => {
      const [a, b, c] = [r.int(2, 6), r.int(2, 6), ungleichNull(r, 9)];
      return {
        params: { a, b, c },
        text: 'Multipliziere aus.',
        formel: `${a}x \\cdot (${lin(b, c)})`,
        antwort: waehleFormel(x2(a * b, a * c, 0), [x2(a * b, 0, c), x2(a * b, -a * c, 0), lin(a * b, a * c)]),
        tipps: ['Der Faktor vor der Klammer wird mit jedem Summanden multipliziert.', ['Distributivgesetz:', 'a \\cdot (b + c) = a \\cdot b + a \\cdot c']],
        loesung: [['Jeden Summanden multiplizieren:', `${a}x \\cdot ${mono(b, 1)} ${c < 0 ? '-' : '+'} ${a}x \\cdot ${Math.abs(c)}`], ['Ergebnis:', x2(a * b, a * c, 0)]],
      };
    },
    ausklammern: (r) => {
      const [k, p] = [r.int(2, 9), r.int(1, 6)];
      let q = r.int(2, 9);
      while (ggt(p, q) !== 1) q++;
      return {
        params: { k, p, q },
        text: 'Klammere den größtmöglichen gemeinsamen Faktor aus.',
        formel: lin(k * p, k * q),
        antwort: waehleFormel(`${k}(${lin(p, q)})`, [`${k}(${lin(p, k * q)})`, `${k}(${lin(k * p, q)})`, `${k}(${lin(p, q + 1)})`]),
        tipps: ['Suche die größte Zahl, durch die beide Summanden teilbar sind.', 'Zur Probe kannst du die Klammer wieder ausmultiplizieren.'],
        loesung: [['Gemeinsamer Faktor:', `${k} \\cdot ${mono(p, 1)} + ${k} \\cdot ${q}`], ['Ausklammern:', `${k}(${lin(p, q)})`]],
      };
    },
  },
  {
    'summen-multiplizieren': (r) => {
      const [p, q, a] = [r.int(2, 4), r.int(1, 4), ungleichNull(r, 7)];
      const b = r.pick([-7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7].filter((k) => p * k + a * q !== 0));
      const m = p * b + a * q;
      return {
        params: { p, q, a, b },
        text: 'Multipliziere die Summenterme und fasse zusammen.',
        formel: `(${lin(p, a)})(${lin(q, b)})`,
        antwort: waehleFormel(x2(p * q, m, a * b), [x2(p * q, 0, a * b), x2(p * q, m, -a * b), x2(p * q, p * b - a * q, a * b), x2(p * q, a + b, a * b)]),
        tipps: ['Multipliziere jeden Summanden der ersten Klammer mit jedem der zweiten.', 'Es entstehen vier Produkte. Zwei davon sind gleichartig.'],
        loesung: [['Vier Produkte:', summe([p * q, 'x^2'], [p * b, 'x'], [a * q, 'x'], [a * b, ''])], ['Zusammenfassen:', x2(p * q, m, a * b)]],
      };
    },
    'variable-ausklammern': (r) => {
      const [k, p] = [r.int(2, 8), r.int(1, 5)];
      let q = r.int(2, 9);
      while (ggt(p, q) !== 1) q++;
      const s = r.pick([1, -1]);
      const t = (u: number, v: number): string => summe([u, 'y'], [v, 'x']);
      return {
        params: { k, p, q, s },
        text: 'Klammere so viel wie möglich aus.',
        formel: summe([k * p, 'xy^2'], [s * k * q, 'x^2y']),
        antwort: waehleFormel(`${k}xy \\cdot (${t(p, s * q)})`, [`xy \\cdot (${t(k * p, s * k * q)})`, `${k}xy \\cdot (${t(p, s * k * q)})`, `${k}xy \\cdot (${summe([p, 'x'], [s * q, 'y'])})`]),
        tipps: ['Beide Summanden enthalten eine gemeinsame Zahl und die Variablen x und y.', 'Suche die größte Zahl, durch die beide Koeffizienten teilbar sind, und klammere sie zusammen mit xy aus.'],
        loesung: [['Gemeinsame Faktoren:', `${k}xy \\cdot ${mono(p, 0, 1)} ${s < 0 ? '-' : '+'} ${k}xy \\cdot ${q}x`], ['Ausklammern:', `${k}xy \\cdot (${t(p, s * q)})`]],
      };
    },
  },
  {
    'koeffizient-gesucht': (r) => {
      const [a, b, c, d, u, v] = [r.int(2, 5), ungleichNull(r, 7), r.int(1, 4), ungleichNull(r, 7), ungleichNull(r, 6), ungleichNull(r, 6)];
      const e = a * d + b * c;
      return {
        params: { a, b, c, d, u, v },
        text: 'Multipliziere aus und fasse zusammen. Welche Zahl steht im Ergebnis vor x?',
        formel: `(${lin(a, b)})(${lin(c, d)}) - (${lin(1, u)})(${lin(1, v)})`,
        antwort: zahl(e - u - v),
        tipps: ['Multipliziere beide Produkte aus. Setze das zweite Ergebnis zunächst in eine Klammer.', 'Vor der zweiten Klammer steht ein Minuszeichen. Fasse dann nur die Terme mit x zusammen.'],
        loesung: [['Erstes Produkt:', x2(a * c, e, b * d)], ['Zweites Produkt:', x2(1, u + v, u * v)], ['Zahl vor x:', `${e} - ${kl(u + v)} = ${e - u - v}`]],
      };
    },
    'flaeche-als-term': (r) => {
      const a = r.int(3, 9);
      const b = r.int(1, a - 1);
      return {
        params: { a, b },
        text: `Ein quadratisches Grundstück hat die Seitenlänge x Meter. Eine Seite wird um ${a} m verlängert, die andere um ${b} m verkürzt. Dabei ist x größer als ${b}. Welcher Term gibt die neue Fläche in Quadratmetern an?`,
        antwort: waehleFormel(x2(1, a - b, -a * b), [x2(1, 0, a - b), x2(1, a - b, a * b), x2(1, a + b, -a * b)]),
        tipps: ['Stelle die beiden neuen Seitenlängen als Terme auf.', 'Multipliziere die beiden Klammern und fasse zusammen.'],
        loesung: [['Neue Seitenlängen:', `(x + ${a}) \\text{ und } (x - ${b})`], ['Fläche:', `(x + ${a})(x - ${b}) = ${x2(1, a - b, -a * b)}`]],
      };
    },
  },
]);

const F1 = '(a + b)^2 = a^2 + 2ab + b^2';
const F2 = '(a - b)^2 = a^2 - 2ab + b^2';
const F3 = '(a + b)(a - b) = a^2 - b^2';

export const m08bin02 = familie('M08-BIN-02', 'RS-M8-LB3', 8, [
  {
    'quadrat-einer-summe': (r) => {
      const b = r.int(2, 12);
      const s = r.pick([1, -1]);
      return {
        params: { b, s },
        text: 'Wende eine binomische Formel an.',
        formel: `(x ${s > 0 ? '+' : '-'} ${b})^2`,
        antwort: waehleFormel(x2(1, 2 * s * b, b * b), [x2(1, 0, b * b), x2(1, s * b, b * b), x2(1, 0, -b * b), x2(1, -2 * s * b, b * b)]),
        tipps: ['Vergiss den mittleren Summanden nicht.', ['Binomische Formel:', s > 0 ? F1 : F2]],
        loesung: [['Einsetzen:', `x^2 ${s > 0 ? '+' : '-'} 2 \\cdot x \\cdot ${b} + ${b}^2`], ['Ergebnis:', x2(1, 2 * s * b, b * b)]],
      };
    },
    'summe-mal-differenz': (r) => {
      const b = r.int(2, 12);
      const u = r.bool();
      return {
        params: { b, u },
        text: 'Wende eine binomische Formel an.',
        formel: u ? `(x + ${b})(x - ${b})` : `(x - ${b})(x + ${b})`,
        antwort: waehleFormel(x2(1, 0, -b * b), [x2(1, 0, b * b), x2(1, 0, -2 * b === -b * b ? -3 * b : -2 * b), x2(1, -2 * b, -b * b)]),
        tipps: ['In den Klammern stehen dieselben Zahlen mit verschiedenem Rechenzeichen.', ['Dritte binomische Formel:', F3]],
        loesung: [['Dritte binomische Formel:', `x^2 - ${b}^2`], ['Ergebnis:', x2(1, 0, -b * b)]],
      };
    },
  },
  {
    'mit-koeffizient': (r) => {
      const [a, b, s] = [r.int(2, 6), r.int(1, 7), r.pick([1, -1])];
      return {
        params: { a, b, s },
        text: 'Wende eine binomische Formel an.',
        formel: `(${lin(a, s * b)})^2`,
        antwort: waehleFormel(x2(a * a, 2 * s * a * b, b * b), [x2(a, 2 * s * a * b, b * b), x2(a * a, s * a * b, b * b), x2(a * a, 0, b * b), x2(a * a, 2 * s * a * b, -b * b)]),
        tipps: ['Auch die Zahl vor x wird quadriert.', ['Binomische Formel:', s > 0 ? F1 : F2]],
        loesung: [['Einsetzen:', `(${a}x)^2 ${s > 0 ? '+' : '-'} 2 \\cdot ${a}x \\cdot ${b} + ${b}^2`], ['Ergebnis:', x2(a * a, 2 * s * a * b, b * b)]],
      };
    },
    faktorisieren: (r) => {
      const a = r.int(2, 5);
      const b = r.pick([2, 3, 4, 5, 6, 7, 8, 9].filter((k) => ggt(a, k) === 1));
      const f = r.pick(['plus', 'minus', 'dritte'] as const);
      const P = `(${lin(a, b)})^2`;
      const M = `(${lin(a, -b)})^2`;
      const D = `(${lin(a, b)})(${lin(a, -b)})`;
      const [t, w] = f === 'plus' ? [x2(a * a, 2 * a * b, b * b), P] : f === 'minus' ? [x2(a * a, -2 * a * b, b * b), M] : [x2(a * a, 0, -b * b), D];
      return {
        params: { a, b, f },
        text: 'Schreibe den Term mit einer binomischen Formel als Produkt.',
        formel: t,
        antwort: waehleFormel(w, [...[P, M, D].filter((q) => q !== w), `(${lin(a * a, f === 'plus' ? b : -b)})^2`]),
        tipps: ['Zähle die Summanden und achte auf die Vorzeichen.', 'Prüfe, wovon der erste und der letzte Summand das Quadrat sind.'],
        loesung: [['Quadrate erkennen:', `${a * a}x^2 = (${a}x)^2, \\quad ${b * b} = ${b}^2`], ['Als Produkt:', w]],
      };
    },
  },
  {
    'glied-ergaenzen': (r) => {
      const a = r.int(1, 5);
      let b = r.int(2, 9);
      while (ggt(a, b) !== 1) b++;
      return {
        params: { a, b },
        text: 'Welche positive Zahl gehört in das Kästchen, damit der Term ein Quadrat nach der ersten binomischen Formel ist?',
        formel: `${a === 1 ? '' : a * a}x^2 + \\square\\, x + ${b * b}`,
        antwort: zahl(2 * a * b),
        tipps: ['Bestimme zuerst, welche Terme quadriert wurden.', ['Der mittlere Summand ist das doppelte Produkt:', '2 \\cdot a \\cdot b']],
        loesung: [['Quadrate erkennen:', `${a === 1 ? 'x^2' : `(${a}x)^2`} \\text{ und } ${b}^2`], ['Doppeltes Produkt:', `2 \\cdot ${mono(a, 1)} \\cdot ${b} = ${mono(2 * a * b, 1)}`], `In das Kästchen gehört ${2 * a * b}.`],
      };
    },
    'hohe-potenzen': (r) => {
      const a = r.int(2, 9);
      const b = r.pick([2, 3, 4, 5, 6, 7, 8, 9].filter((k) => ggt(a, k) === 1));
      const [m, n] = [r.int(1, 3), r.int(2, 4)];
      const [u, v] = [mono(a, m), mono(b, 0, n)];
      return {
        params: { a, b, m, n },
        text: 'Schreibe den Term mit einer binomischen Formel als Produkt.',
        formel: `${mono(a * a, 2 * m)} - ${mono(b * b, 0, 2 * n)}`,
        antwort: waehleFormel(`(${u} + ${v})(${u} - ${v})`, [`(${u} - ${v})^2`, `(${mono(a, 2 * m)} + ${mono(b, 0, 2 * n)})(${mono(a, 2 * m)} - ${mono(b, 0, 2 * n)})`, `(${u} + ${v})^2`]),
        tipps: ['Eine Differenz von zwei Quadraten gehört zur dritten binomischen Formel.', ['Eine gerade Hochzahl kannst du halbieren:', 'x^{2n} = (x^n)^2']],
        loesung: [['Quadrate erkennen:', `(${u})^2 - (${v})^2`], ['Dritte binomische Formel:', `(${u} + ${v})(${u} - ${v})`]],
      };
    },
    'geschickt-rechnen': (r) => {
      const [m, d] = [10 * r.int(2, 9), r.int(1, 4)];
      return {
        params: { m, d },
        text: 'Rechne geschickt mit der dritten binomischen Formel.',
        formel: `${m + d} \\cdot ${m - d}`,
        antwort: zahl(m * m - d * d),
        tipps: ['Beide Zahlen liegen gleich weit von einer Zehnerzahl entfernt.', ['Dritte binomische Formel:', F3]],
        loesung: [['Zerlegen:', `(${m} + ${d})(${m} - ${d}) = ${m}^2 - ${d}^2`], ['Ausrechnen:', `${m * m} - ${d * d} = ${m * m - d * d}`]],
      };
    },
  },
]);

const scheitel = (a: number, m: number, n: number): string => `${a === 1 ? '' : a === -1 ? '-' : komma(String(a))}(x ${m < 0 ? '+' : '-'} ${Math.abs(m)})^2${n === 0 ? '' : ` ${n < 0 ? '-' : '+'} ${Math.abs(n)}`}`;

export const m08ext01 = familie('M08-EXT-01', 'RS-M8-LB3', 8, [
  {
    'extremwert-ablesen': (r) => {
      const [a, m, n] = [r.pick([1, 2, 3, 0.5, -0.5, -1, -2, -3]), ungleichNull(r, 8), ungleichNull(r, 9)];
      const wert = r.bool();
      return {
        params: { a, m, n, wert },
        text: wert ? 'Lies den Extremwert des Terms ab.' : 'Für welchen Wert von x nimmt der Term seinen Extremwert an?',
        formel: scheitel(a, m, n),
        antwort: zahl(wert ? n : m),
        tipps: ['Das Quadrat in der Klammer ist mindestens 0.', 'Der Extremwert wird angenommen, wenn die Klammer den Wert 0 hat.'],
        loesung: [['Die Klammer hat den Wert 0 für', `x = ${m}`], ['Der Term hat dann den Wert', `T_{${a > 0 ? '\\min' : '\\max'}} = ${n}`]],
      };
    },
    'art-des-extremwerts': (r) => {
      const [a, m, n] = [r.pick([1, 2, 3, 0.5, -0.5, -1, -2, -3]), ungleichNull(r, 8), ungleichNull(r, 9)];
      const zz = (k: number): string => (k < 0 ? `−${-k}` : String(k));
      const T = (k: 'Minimum' | 'Maximum', w: number): string => `${k} mit dem Wert ${zz(w)}`;
      const art = a > 0 ? 'Minimum' : 'Maximum';
      const gegen = a > 0 ? 'Maximum' : 'Minimum';
      return {
        params: { a, m, n },
        text: 'Welchen Extremwert hat der Term?',
        formel: scheitel(a, m, n),
        antwort: waehleText(T(art, n), [T(gegen, n), T(art, m === n ? -n : m), T(gegen, m === n ? -n : m)]),
        tipps: ['Entscheidend für die Art ist das Vorzeichen vor der Klammer.', 'Steht vor dem Quadrat eine positive Zahl, gibt es einen kleinsten Wert, sonst einen größten.'],
        loesung: [`Die Zahl vor der Klammer ist ${a > 0 ? 'positiv' : 'negativ'}. Der Term hat ein ${art}.`, `Der Wert ist ${zz(n)}.`],
      };
    },
  },
  {
    'quadratisch-ergaenzen': (r) => {
      const [m, n] = [ungleichNull(r, 6), ungleichNull(r, 9)];
      const c = m * m + n;
      return {
        params: { m, n },
        text: 'Forme den Term durch quadratische Ergänzung um.',
        formel: x2(1, -2 * m, c),
        antwort: waehleFormel(scheitel(1, m, n), [scheitel(1, -m, n), scheitel(1, m, c === 0 ? n + 1 : c), scheitel(1, 2 * m, n)]),
        tipps: ['Halbiere die Zahl vor x und quadriere sie.', 'Addiere und subtrahiere dieses Quadrat. Dann kannst du eine binomische Formel anwenden.'],
        loesung: [['Quadratisch ergänzen:', `${x2(1, -2 * m, m * m)} - ${m * m}${c === 0 ? '' : ` ${kn(c)}`}`], ['Binomische Formel:', scheitel(1, m, n)]],
      };
    },
    'extremwert-berechnen': (r) => {
      const [m, n] = [ungleichNull(r, 6), ungleichNull(r, 9)];
      const c = m * m + n;
      return {
        params: { m, n },
        text: 'Bestimme den kleinsten Wert, den der Term annehmen kann.',
        formel: x2(1, -2 * m, c),
        antwort: zahl(n),
        tipps: ['Forme den Term durch quadratische Ergänzung um.', 'Den kleinsten Wert hat der Term, wenn die Klammer 0 ist.'],
        loesung: [['Quadratische Ergänzung:', `${x2(1, -2 * m, c)} = ${scheitel(1, m, n)}`], ['Kleinster Wert:', `T_{\\min} = ${n} \\text{ für } x = ${m}`]],
      };
    },
  },
  {
    'ergaenzung-mit-faktor': (r) => {
      const a = r.pick([2, 3, 0.5, -1, -2, -3]);
      const [m, n] = [a === 0.5 ? 2 * ungleichNull(r, 3) : ungleichNull(r, 4), ungleichNull(r, 9)];
      const c = a * m * m + n;
      return {
        params: { a, m, n },
        text: `Bestimme den ${a > 0 ? 'kleinsten' : 'größten'} Wert, den der Term annehmen kann.`,
        formel: komma(x2(a, -2 * a * m, c)),
        antwort: zahl(n),
        tipps: [`Klammere bei den Termen mit x zuerst die Zahl ${z(a).replace('.', ',')} aus.`, 'Ergänze in der Klammer quadratisch und beachte den Faktor davor.'],
        loesung: [['Ausklammern:', `${a === -1 ? '-' : komma(String(a))}(${x2(1, -2 * m, 0)})${c === 0 ? '' : ` ${kn(c)}`}`], ['Quadratische Ergänzung:', scheitel(a, m, n)], ['Extremwert:', `T_{${a > 0 ? '\\min' : '\\max'}} = ${n}`]],
      };
    },
    'groesste-flaeche': (r) => {
      const was = r.pick(['ein Beet', 'ein Gehege', 'eine Spielfläche', 'ein Rastplatz'] as const);
      const [mauer, seite] = [r.bool(), r.bool()];
      const q = mauer ? r.int(3, 15) : 2 * r.int(3, 15);
      const frage = seite ? 'Bei welcher Seitenlänge x ist die Fläche am größten? Gib x in Metern an.' : 'Wie groß kann die Fläche höchstens werden? Gib sie in Quadratmetern an.';
      const max = mauer ? 2 * q * q : q * q;
      return {
        params: { q, was, mauer, seite },
        text: mauer
          ? `An einer langen Mauer wird ${was} rechteckig eingezäunt. An der Mauer ist kein Zaun nötig, für die drei anderen Seiten reichen ${4 * q} m Zaun. Die beiden Seiten senkrecht zur Mauer sind je x Meter lang. ${frage}`
          : `Mit ${4 * q} m Zaun wird ${was} rechteckig eingezäunt. Eine Seite ist x Meter lang. ${frage}`,
        antwort: zahl(seite ? q : max),
        tipps: [
          mauer ? ['Die Seite parallel zur Mauer ist so lang wie der restliche Zaun. Die Fläche ist also', `A(x) = x \\cdot (${4 * q} - 2x)`] : ['Beide Seiten zusammen sind halb so lang wie der Zaun. Die Fläche ist also', `A(x) = x \\cdot (${2 * q} - x)`],
          'Bringe den Term durch quadratische Ergänzung in die Form mit einer Klammer zum Quadrat.',
        ],
        loesung: [['Flächenterm:', `A(x) = ${mauer ? '-2x^2' : '-x^2'} + ${mauer ? 4 * q : 2 * q}x`], ['Quadratische Ergänzung:', `A(x) = ${mauer ? '-2' : '-'}(x - ${q})^2 + ${max}`], `Die Fläche ist für x = ${q} m am größten und beträgt dann ${max} m².`],
      };
    },
  },
]);

const D = (...n: number[]): string => `D = \\mathbb{Q} \\setminus \\{${[...n].sort((p, q) => p - q).join('; ')}\\}`;

export const m08brg01 = familie('M08-BRG-01', 'RS-M8-LB4', 8, [
  {
    definitionsmenge: (r) => {
      const [a, p, n] = [r.int(2, 12), r.int(1, 5), ungleichNull(r, 9)];
      const nenner = lin(p, -p * n);
      return {
        params: { a, p, n },
        text: 'Bestimme die Definitionsmenge des Bruchterms (Grundmenge ℚ).',
        formel: `\\frac{${a}}{${nenner}}`,
        antwort: waehleFormel(D(n), [D(-n), p === 1 ? D(0) : D(p * n), 'D = \\mathbb{Q}']),
        tipps: ['Der Nenner eines Bruchs darf nicht 0 werden.', 'Setze den Nenner gleich 0, löse die Gleichung und schließe diese Zahl aus.'],
        loesung: [['Nenner gleich 0 setzen:', `${nenner} = 0 \\;\\Rightarrow\\; x = ${n}`], ['Diese Zahl ausschließen:', D(n)]],
      };
    },
    'einfache-bruchgleichung': (r) => {
      const [k, b, c] = [ungleichNull(r, 9), ungleichNull(r, 9), r.int(2, 9)];
      const x = k - b;
      return {
        params: { k, b, c },
        text: 'Löse die Bruchgleichung. Gib x an.',
        formel: `\\frac{${c * k}}{${lin(1, b)}} = ${c}, \\quad ${D(-b)}`,
        antwort: zahl(x),
        tipps: ['Multipliziere beide Seiten mit dem Nenner. Setze ihn dabei in eine Klammer.', 'Löse die lineare Gleichung und prüfe, ob die Lösung zur Definitionsmenge gehört.'],
        loesung: [['Mit dem Nenner multiplizieren:', `${c * k} = ${c}(${lin(1, b)})`], ['Ausmultiplizieren:', `${c * k} = ${lin(c, c * b)}`], ['Lösung:', `x = ${x}`], 'Die Lösung gehört zur Definitionsmenge.'],
      };
    },
  },
  {
    'ueber-kreuz': (r) => {
      const [c, d] = r.pick([[1, 2], [2, 3], [3, 4], [2, 5], [3, 2], [4, 3], [5, 4], [3, 5], [5, 2]] as const);
      const [k, b] = [r.int(1, 5), ungleichNull(r, 7)];
      const x = d * k - b;
      return {
        params: { c, d, k, b },
        text: 'Löse die Bruchgleichung. Gib x an.',
        formel: `\\frac{${c * k}}{${lin(1, b)}} = \\frac{${c}}{${d}}, \\quad ${D(-b)}`,
        antwort: zahl(x),
        tipps: ['Multipliziere über Kreuz: Zähler mal gegenüberliegender Nenner.', 'Löse danach die lineare Gleichung und prüfe die Definitionsmenge.'],
        loesung: [['Über Kreuz multiplizieren:', `${c * k} \\cdot ${d} = ${c === 1 ? lin(1, b) : `${c}(${lin(1, b)})`}`], ['Ausrechnen:', `${c * k * d} = ${lin(c, c * b)}`], ['Lösung:', `x = ${x}`]],
      };
    },
    'definitionsmenge-zwei-nenner': (r) => {
      const n = ungleichNull(r, 8);
      let m = ungleichNull(r, 8);
      if (m === n) m = -n;
      const [a, b, q] = [r.int(2, 9), r.int(2, 9), r.int(2, 5)];
      return {
        params: { n, m, a, b, q },
        text: 'Bestimme die Definitionsmenge der Bruchgleichung (Grundmenge ℚ).',
        formel: `\\frac{${a}}{${lin(1, -n)}} = \\frac{${b}}{${lin(q, -q * m)}}`,
        antwort: waehleFormel(D(n, m), [m === -n ? D(0) : D(-n, -m), q * m === n ? D(m) : D(n, q * m), D(n)]),
        tipps: ['Keiner der beiden Nenner darf 0 werden.', 'Untersuche jeden Nenner einzeln und schließe beide Zahlen aus.'],
        loesung: [['Erster Nenner:', `${lin(1, -n)} = 0 \\;\\Rightarrow\\; x = ${n}`], ['Zweiter Nenner:', `${lin(q, -q * m)} = 0 \\;\\Rightarrow\\; x = ${m}`], ['Beide Zahlen ausschließen:', D(n, m)]],
      };
    },
  },
  {
    'zwei-nenner': (r) => {
      // a : (x + p) = b : (x + q) mit ganzer Lösung x: a(x + q) = b(x + p).
      const u = r.int(1, 5);
      const v = u + r.int(1, 4);
      const k = r.int(1, 3);
      const x = ungleichNull(r, 6);
      const g = ggt(u, v);
      const f = r.int(1, 3);
      const [a, b] = [(u / g) * f, (v / g) * f];
      const [p, q] = [u * k - x, v * k - x];
      // Wie im Grundwissen auch mit „3 − x“ im Nenner: Zähler und Nenner des zweiten Bruchs tragen dann das andere Vorzeichen.
      const gedreht = q < 0 && r.bool();
      const [n2, minus] = [summe([-q, ''], [-1, 'x']), `-${b}${p === 0 ? 'x' : `(${lin(1, p)})`}`];
      return {
        params: { a, b, p, q, gedreht },
        text: 'Löse die Bruchgleichung (Grundmenge ℚ). Gib x an.',
        formel: `\\frac{${a}}{${lin(1, p)}} = ${gedreht ? `\\frac{-${b}}{${n2}}` : `\\frac{${b}}{${lin(1, q)}}`}`,
        antwort: zahl(x),
        tipps: ['Multipliziere über Kreuz und löse die Klammern auf.', 'Bringe die Terme mit x auf eine Seite. Prüfe zum Schluss, ob kein Nenner 0 wird.'],
        loesung: [
          ['Über Kreuz:', gedreht ? `${a === 1 ? n2 : `${a}(${n2})`} = ${minus}` : `${mitKlammer(a, q)} = ${mitKlammer(b, p)}`],
          ['Ausmultiplizieren:', gedreht ? `${summe([-a * q, ''], [-a, 'x'])} = ${lin(-b, -b * p)}` : `${lin(a, a * q)} = ${lin(b, b * p)}`], ['Lösung:', `x = ${x}`],
          'Kein Nenner wird 0. Die Lösung gehört zur Definitionsmenge.',
        ],
      };
    },
    'loesung-ausgeschlossen': (r) => {
      const [n, a] = [ungleichNull(r, 7), r.int(2, 6)];
      const aus = r.bool();
      // x ≠ 0, sonst steht rechts ein Bruch mit dem Zähler 0 (BU-E2).
      const x = aus ? n : n + r.pick([-2, -1, 1, 2].filter((d) => n + d !== 0));
      return {
        params: { n, a, x },
        text: 'Bestimme die Lösungsmenge der Bruchgleichung (Grundmenge ℚ).',
        formel: `\\frac{${mono(a, 1)}}{${lin(1, -n)}} = \\frac{${a * x}}{${lin(1, -n)}}`,
        antwort: waehleFormel(aus ? LEER : L(x), [aus ? L(x) : LEER, L(-x === x ? 9 : -x), L(a * x === x ? 10 : a * x)]),
        tipps: ['Bestimme zuerst die Definitionsmenge.', 'Beide Nenner sind gleich. Vergleiche die Zähler und prüfe dann, ob die Lösung erlaubt ist.'],
        loesung: [['Definitionsmenge:', D(n)], ['Zähler vergleichen:', `${mono(a, 1)} = ${a * x} \\;\\Rightarrow\\; x = ${x}`], [aus ? 'Diese Zahl ist ausgeschlossen:' : 'Diese Zahl gehört zur Definitionsmenge:', aus ? LEER : L(x)]],
      };
    },
  },
]);
