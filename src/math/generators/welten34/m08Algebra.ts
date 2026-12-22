// Jahrgangsstufe 8, Terme, Gleichungen, Extremwerte und Bruchgleichungen (GW8-08 bis GW8-19, EZ8-01).
import { familie, ggt, kl, L, LEER, summe, ungleichNull, waehleFormel, waehleText, zahl } from './bau';

const pot = (v: string, n: number): string => (n === 0 ? '' : n === 1 ? v : n > 9 ? `${v}^{${n}}` : `${v}^${n}`);
/** Malpunkt vor einer Potenz: bleibt auch in den Stufen 2 und 3 stehen (`ohneMalpunktKatex` entfernt nur „Zahl · x“). */
const MAL = '\\cdot {}';
const mono = (k: number, a: number, b = 0): string => summe([k, `${pot('x', a)}${pot('y', b)}`]);
const x2 = (a: number, b: number, c: number): string => summe([a, 'x^2'], [b, 'x'], [c, '']);
/** a · (x + q); bei q = 0 ohne Klammer, bei a = 1 ohne Faktor. */
const mitKlammer = (a: number, q: number): string => (q === 0 ? lin(a, 0) : a === 1 ? lin(1, q) : `${a} \\cdot (${lin(1, q)})`);
const lin = (a: number, b: number): string => summe([a, 'x'], [b, '']);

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
      const [a, m, b, n] = [r.int(2, 5), r.int(2, 4), r.int(2, 5), r.int(1, 4)];
      const k = a * a * b;
      return {
        params: { a, m, b, n },
        text: 'Vereinfache den Term.',
        formel: `(${mono(a, m)})^2 \\cdot ${mono(b, n)}`,
        antwort: waehleFormel(mono(k, 2 * m + n), [mono(a * b, 2 * m + n), mono(k, m + 2 + n === 2 * m + n ? 2 * m + n + 1 : m + 2 + n), mono(k, 2 * m * n === 2 * m + n ? 2 * m + n + 2 : 2 * m * n), mono(2 * k, 2 * m + n)]),
        tipps: ['Löse zuerst die Klammer auf. Das Quadrat gilt für die Zahl und für die Potenz von x.', 'Multipliziere danach die Zahlen und addiere die Exponenten.'],
        loesung: [['Klammer auflösen:', `${mono(a * a, 2 * m)} \\cdot ${mono(b, n)}`], ['Zusammenfassen:', mono(k, 2 * m + n)]],
      };
    },
  },
  {
    'exponent-gesucht': (r) => {
      const [a, m, e, n] = [r.int(2, 4), r.int(2, 4), r.int(2, 3), r.int(1, 5)];
      return {
        params: { a, m, e, n },
        text: 'Vereinfache den Term. Welchen Exponenten hat x im Ergebnis?',
        formel: `(${mono(a, m)})^${e} ${MAL}${pot('x', n)}`,
        antwort: zahl(m * e + n),
        tipps: ['Beim Potenzieren einer Potenz werden die Exponenten multipliziert.', 'Beim Multiplizieren von Potenzen mit gleicher Basis werden die Exponenten addiert.'],
        loesung: [['Klammer auflösen:', `${mono(a ** e, m * e)} ${MAL}${pot('x', n)}`], ['Exponenten addieren:', `${mono(a ** e, m * e + n)}`], `Der Exponent von x ist ${m * e + n}.`],
      };
    },
    'fehlender-faktor': (r) => {
      const [a, k, p, d, q, s] = [r.int(2, 6), r.int(2, 6), r.int(1, 3), r.int(1, 4), r.int(1, 3), r.int(1, 3)];
      return {
        params: { a, k, p, d, q, s },
        text: 'Welcher Faktor gehört in das Kästchen?',
        formel: `${mono(a, p, q)} \\cdot \\square = ${mono(a * k, p + d, q + s)}`,
        antwort: waehleFormel(mono(k, d, s), [mono(a * k - a, d, s === 1 ? 2 : 1), mono(k, p + d, q + s), mono(k, d + 1, s), mono(k, d, s + 1)]),
        tipps: ['Vergleiche Zahlen und Exponenten auf beiden Seiten einzeln.', 'Dividiere die Zahlen und subtrahiere bei jeder Variablen die Exponenten.'],
        loesung: [['Zahlen:', `${a * k} : ${a} = ${k}`], ['Exponenten:', `x{:}\\ ${p + d} - ${p} = ${d}, \\quad y{:}\\ ${q + s} - ${q} = ${s}`], ['Fehlender Faktor:', mono(k, d, s)]],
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
      const [a, b, c, d] = [r.int(2, 9), r.int(1, 9), r.int(2, 9), r.int(1, 9)];
      return {
        params: { a, b, c, d },
        text: 'Löse die Klammer auf und fasse zusammen.',
        formel: `${lin(a, b)} + (${lin(c, -d)})`,
        antwort: waehleFormel(lin(a + c, b - d), [lin(a + c, b + d), lin(a - c === 0 ? 1 : a - c, b - d), lin(a + c, d - b === b - d ? b + d + 1 : d - b), lin(a + c + 1, b - d)]),
        tipps: ['Vor der Klammer steht ein Pluszeichen.', 'Bei einer Plusklammer bleiben alle Vorzeichen in der Klammer erhalten.'],
        loesung: [['Klammer weglassen:', `${lin(a, b)} + ${lin(c, -d)}`], ['Zusammenfassen:', lin(a + c, b - d)]],
      };
    },
  },
  {
    minusklammer: (r) => {
      const [a, b, c, d] = [r.int(4, 12), r.int(1, 9), r.int(1, 3), r.int(1, 9)];
      return {
        params: { a, b, c, d },
        text: 'Löse die Klammer auf und fasse zusammen.',
        formel: `${lin(a, b)} - (${lin(c, -d)})`,
        antwort: waehleFormel(lin(a - c, b + d), [lin(a - c, b - d), lin(a + c, b - d), lin(a + c, b + d)]),
        tipps: ['Vor der Klammer steht ein Minuszeichen.', 'Bei einer Minusklammer ändert sich jedes Vorzeichen in der Klammer.'],
        loesung: [['Klammer auflösen:', `${lin(a, b)} - ${mono(c, 1)} + ${d}`], ['Zusammenfassen:', lin(a - c, b + d)]],
      };
    },
    'zwei-variablen': (r) => {
      const [a, b, c, d] = [r.int(5, 12), r.int(5, 12), r.int(1, 4), r.int(1, 4)];
      const t = (p: number, q: number): string => summe([p, 'x^2y'], [q, 'xy^2']);
      return {
        params: { a, b, c, d },
        text: 'Fasse gleichartige Terme zusammen.',
        formel: `${a}x^2y + ${b}xy^2 - ${c === 1 ? '' : c}x^2y + ${d === 1 ? '' : d}xy^2`,
        antwort: waehleFormel(t(a - c, b + d), [t(a + c, b + d), t(a + d, b - c), summe([a - c + b + d, 'x^3y^3']), t(a - c, b - d)]),
        tipps: ['x²y und xy² sind nicht gleichartig.', 'Fasse die Terme mit x²y und die Terme mit xy² getrennt zusammen.'],
        loesung: [['Terme mit x²y:', `${a} - ${c} = ${a - c}`], ['Terme mit xy²:', `${b} + ${d} = ${b + d}`], ['Ergebnis:', t(a - c, b + d)]],
      };
    },
  },
  {
    'klammer-in-klammer': (r) => {
      const [a, b, c, d] = [r.int(2, 9), r.int(2, 9), r.int(2, 9), r.int(1, 9)];
      return {
        params: { a, b, c, d },
        text: 'Löse die Klammern von innen nach außen auf und fasse zusammen.',
        formel: `${mono(a, 1)} - [${b} - (${lin(c, d)})]`,
        antwort: waehleFormel(lin(a + c, d - b), [lin(a - c === 0 ? a + c + 1 : a - c, -b - d), lin(a + c, -b - d), lin(a + c, b + d)]),
        tipps: ['Beginne mit der runden Klammer. Vor ihr steht ein Minuszeichen.', 'Vor der eckigen Klammer steht wieder ein Minuszeichen: Alle Vorzeichen ändern sich noch einmal.'],
        loesung: [['Runde Klammer:', `${mono(a, 1)} - [${b} - ${mono(c, 1)} - ${d}]`], ['Eckige Klammer:', `${mono(a, 1)} - ${b} + ${mono(c, 1)} + ${d}`], ['Zusammenfassen:', lin(a + c, d - b)]],
      };
    },
    'vereinfachen-und-einsetzen': (r) => {
      const [a, b, c, d] = [r.int(5, 9), r.int(1, 9), r.int(2, 4), r.int(1, 9)];
      const w = ungleichNull(r, 5);
      const e = (a - c) * w + b + d;
      return {
        params: { a, b, c, d, w },
        text: `Vereinfache den Term und berechne dann seinen Wert für x = ${w < 0 ? `−${-w}` : w}.`,
        formel: `(${lin(a, b)}) - (${lin(c, -d)})`,
        antwort: zahl(e),
        tipps: ['Löse zuerst beide Klammern auf und fasse zusammen.', 'Setze die Zahl erst in den vereinfachten Term ein. Negative Zahlen stehen beim Einsetzen in Klammern.'],
        loesung: [['Vereinfachen:', lin(a - c, b + d)], ['Einsetzen:', `${a - c} \\cdot ${kl(w)} + ${b + d} = ${e}`]],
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
      const [a, b, x] = [r.int(1, 6), r.int(1, 6), ungleichNull(r, 6)];
      const e = (a + b) * x + a * b;
      return {
        params: { a, b, x },
        text: 'Löse die Gleichung (Grundmenge ℚ). Gib x an.',
        formel: `(x + ${a})(x + ${b}) = ${x2(1, 0, e)}`,
        antwort: zahl(x),
        tipps: ['Multipliziere die Klammern aus. Jeder Summand wird mit jedem multipliziert.', 'Auf beiden Seiten steht dann x². Subtrahiere es.'],
        loesung: [['Ausmultiplizieren:', `${x2(1, a + b, a * b)} = ${x2(1, 0, e)}`], ['x² subtrahieren und ordnen:', `${mono(a + b, 1)} = ${e - a * b}`], ['Lösung:', `x = ${x}`]],
      };
    },
    grundmenge: (r) => {
      const [a, b] = [r.int(2, 6), r.int(1, 9)];
      const f = r.pick(['negativ', 'natuerlich', 'bruch'] as const);
      const d = f === 'negativ' ? -a * r.int(1, 6) : f === 'natuerlich' ? a * r.int(1, 6) : a * r.int(1, 5) + r.int(1, a - 1);
      const g = ggt(d, a);
      const wert = f === 'bruch' ? `\\tfrac{${d / g}}{${a / g}}` : String(d / a);
      const ok = f === 'natuerlich';
      return {
        params: { a, b, d },
        text: 'Bestimme die Lösungsmenge. Die Grundmenge ist die Menge der natürlichen Zahlen.',
        formel: `${lin(a, b)} = ${b + d}, \\quad G = \\mathbb{N}`,
        antwort: waehleFormel(ok ? L(wert) : LEER, [ok ? LEER : L(wert), L(String(d)), L(String(d + 2 * b + (d + 2 * b === d / a ? 1 : 0)))]),
        tipps: ['Löse die Gleichung zunächst wie gewohnt.', 'Prüfe am Ende, ob die Lösung zur Grundmenge gehört.'],
        loesung: [['Umformen:', `${mono(a, 1)} = ${d}`], ['Division:', `x = ${wert}`], [ok ? 'Die Lösung ist eine natürliche Zahl:' : 'Die Zahl gehört nicht zur Grundmenge:', ok ? L(wert) : LEER]],
      };
    },
  },
  {
    'mit-binomischer-formel': (r) => {
      const [a, x] = [r.int(1, 7), ungleichNull(r, 6)];
      const s = r.pick([1, -1]);
      const e = 2 * s * a * x + a * a;
      return {
        params: { a, s, x },
        text: 'Löse die Gleichung (Grundmenge ℚ). Gib x an.',
        formel: `(x ${s > 0 ? '+' : '-'} ${a})^2 = ${x2(1, 0, e)}`,
        antwort: zahl(x),
        tipps: ['Löse die Klammer mit einer binomischen Formel auf.', 'Subtrahiere x² auf beiden Seiten. Es bleibt eine lineare Gleichung.'],
        loesung: [['Binomische Formel:', `${x2(1, 2 * s * a, a * a)} = ${x2(1, 0, e)}`], ['Ordnen:', `${mono(2 * s * a, 1)} = ${e - a * a}`], ['Lösung:', `x = ${x}`]],
      };
    },
    sonderfall: (r) => {
      const [a, b] = [r.int(2, 6), r.int(1, 7)];
      const alle = r.bool();
      const e = alle ? a * b : a * b + r.int(1, 5);
      const Q = 'L = \\mathbb{Q}';
      return {
        params: { a, b, e },
        text: 'Bestimme die Lösungsmenge.',
        formel: `${a}(x + ${b}) = ${lin(a, e)}, \\quad G = \\mathbb{Q}`,
        antwort: waehleFormel(alle ? Q : LEER, [alle ? LEER : Q, L(0), L(String(b))]),
        tipps: ['Multipliziere die Klammer aus und bringe die Terme mit x auf eine Seite.', 'Fällt x weg, entscheidet die übrige Aussage: Ist sie wahr oder falsch?'],
        loesung: [
          ['Linke Seite ausmultiplizieren:', `${a}(x + ${b}) = ${lin(a, a * b)}`],
          alle ? 'Links steht derselbe Term wie rechts. Die Gleichung ist für jede Zahl wahr.' : [`Subtrahiere auf beiden Seiten ${a}x. Übrig bleibt eine falsche Aussage:`, `${a * b} = ${e}`],
          ['Lösungsmenge:', alle ? Q : LEER],
        ],
      };
    },
  },
]);

const kn = (n: number): string => (n < 0 ? `- ${-n}` : `+ ${n}`);

export const m08bin01 = familie('M08-BIN-01', 'RS-M8-LB3', 8, [
  {
    ausmultiplizieren: (r) => {
      const [a, b, c] = [r.int(2, 9), r.int(2, 6), ungleichNull(r, 9)];
      return {
        params: { a, b, c },
        text: 'Multipliziere aus.',
        formel: `${a}(${lin(b, c)})`,
        antwort: waehleFormel(lin(a * b, a * c), [lin(a * b, c), lin(a * b, -a * c), lin(a + b === a * b ? a * b + 1 : a + b, a * c)]),
        tipps: ['Der Faktor vor der Klammer wird mit jedem Summanden multipliziert.', ['Distributivgesetz:', 'a \\cdot (b + c) = a \\cdot b + a \\cdot c']],
        loesung: [['Jeden Summanden multiplizieren:', `${a} \\cdot ${mono(b, 1)} ${c < 0 ? '-' : '+'} ${a} \\cdot ${Math.abs(c)}`], ['Ergebnis:', lin(a * b, a * c)]],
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
      const [a, b] = [ungleichNull(r, 9), ungleichNull(r, 9)];
      const s = a + b;
      return {
        params: { a, b },
        text: 'Multipliziere die Summenterme und fasse zusammen.',
        formel: `(x ${kn(a)})(x ${kn(b)})`,
        antwort: waehleFormel(x2(1, s, a * b), [x2(1, 0, s === 0 ? a * b + 1 : a * b), x2(1, a * b === s ? s + 1 : a * b, s), x2(1, s, -a * b), x2(1, s + 1, a * b)]),
        tipps: ['Multipliziere jeden Summanden der ersten Klammer mit jedem der zweiten.', 'Es entstehen vier Produkte. Zwei davon sind gleichartig.'],
        loesung: [['Vier Produkte:', `x^2 ${kn(b)}x ${kn(a)}x ${kn(a * b)}`.replace(/([+-]) 1x/g, '$1 x')], ['Zusammenfassen:', x2(1, s, a * b)]],
      };
    },
    'variable-ausklammern': (r) => {
      const [k, p] = [r.int(2, 8), r.int(1, 5)];
      let q = r.int(2, 9);
      while (ggt(p, q) !== 1) q++;
      const s = r.pick([1, -1]);
      return {
        params: { k, p, q, s },
        text: 'Klammere so viel wie möglich aus.',
        formel: x2(k * p, s * k * q, 0),
        antwort: waehleFormel(`${k}x(${lin(p, s * q)})`, [`${k}(${x2(p, s * q, 0)})`, `x(${lin(k * p, s * k * q)})`, `${k}x(${lin(p, s * k * q)})`]),
        tipps: ['Beide Summanden enthalten eine gemeinsame Zahl und die Variable x.', 'Suche die größte Zahl, durch die beide Koeffizienten teilbar sind, und klammere sie zusammen mit x aus.'],
        loesung: [['Gemeinsame Faktoren:', `${k}x \\cdot ${mono(p, 1)} ${s < 0 ? '-' : '+'} ${k}x \\cdot ${q}`], ['Ausklammern:', `${k}x(${lin(p, s * q)})`]],
      };
    },
  },
  {
    'koeffizient-gesucht': (r) => {
      const [a, b, c, d] = [r.int(2, 5), ungleichNull(r, 7), r.int(1, 4), ungleichNull(r, 7)];
      const e = a * d + b * c;
      return {
        params: { a, b, c, d },
        text: 'Multipliziere aus und fasse zusammen. Welche Zahl steht im Ergebnis vor x?',
        formel: `(${lin(a, b)})(${lin(c, d)})`,
        antwort: zahl(e),
        tipps: ['Zwei der vier Produkte enthalten genau einmal x.', `Multipliziere jeweils den Term mit x aus der einen Klammer mit der Zahl aus der anderen.`],
        loesung: [['Produkte mit x:', `${a} \\cdot ${kl(d)} + ${kl(b)} \\cdot ${c} = ${e}`], ['Ausmultipliziert:', x2(a * c, e, b * d)], `Vor x steht die Zahl ${e < 0 ? `−${-e}` : e}.`],
      };
    },
    'flaeche-als-term': (r) => {
      const a = r.int(3, 9);
      const b = r.int(1, a - 1);
      return {
        params: { a, b },
        text: `Ein quadratisches Grundstück hat die Seitenlänge x Meter. Eine Seite wird um ${a} m verlängert, die andere um ${b} m verkürzt. Welcher Term gibt die neue Fläche in Quadratmetern an?`,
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
      const b = r.int(2, 12);
      const f = r.pick(['plus', 'minus', 'dritte'] as const);
      const P = `(x + ${b})^2`;
      const M = `(x - ${b})^2`;
      const D = `(x + ${b})(x - ${b})`;
      const [t, w] = f === 'plus' ? [x2(1, 2 * b, b * b), P] : f === 'minus' ? [x2(1, -2 * b, b * b), M] : [x2(1, 0, -b * b), D];
      return {
        params: { b, f },
        text: 'Schreibe den Term mit einer binomischen Formel als Produkt.',
        formel: t,
        antwort: waehleFormel(w, [P, M, D, `(x + ${b * b})^2`].filter((q) => q !== w)),
        tipps: ['Zähle die Summanden und achte auf die Vorzeichen.', 'Prüfe, von welcher Zahl die letzte Zahl das Quadrat ist.'],
        loesung: [['Quadratzahl erkennen:', `${b * b} = ${b}^2`], ['Als Produkt:', w]],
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

const scheitel = (a: number, m: number, n: number): string => `${a === 1 ? '' : a === -1 ? '-' : a}(x ${m < 0 ? '+' : '-'} ${Math.abs(m)})^2${n === 0 ? '' : ` ${n < 0 ? '-' : '+'} ${Math.abs(n)}`}`;

export const m08ext01 = familie('M08-EXT-01', 'RS-M8-LB3', 8, [
  {
    'extremwert-ablesen': (r) => {
      const [a, m, n] = [r.pick([1, 2, 3, -1, -2, -3]), ungleichNull(r, 8), ungleichNull(r, 9)];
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
      const [a, m, n] = [r.pick([1, 2, 3, -1, -2, -3]), ungleichNull(r, 8), ungleichNull(r, 9)];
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
      const [a, m, n] = [r.pick([2, 3, -1, -2]), ungleichNull(r, 4), ungleichNull(r, 9)];
      return {
        params: { a, m, n },
        text: `Bestimme den ${a > 0 ? 'kleinsten' : 'größten'} Wert, den der Term annehmen kann.`,
        formel: x2(a, -2 * a * m, a * m * m + n),
        antwort: zahl(n),
        tipps: [`Klammere bei den Termen mit x zuerst die Zahl ${a < 0 ? `−${-a}` : a} aus.`, 'Ergänze in der Klammer quadratisch und beachte den Faktor davor.'],
        loesung: [['Ausklammern:', `${a === -1 ? '-' : a}(${x2(1, -2 * m, 0)})${a * m * m + n === 0 ? '' : ` ${kn(a * m * m + n)}`}`], ['Quadratische Ergänzung:', scheitel(a, m, n)], ['Extremwert:', `T_{${a > 0 ? '\\min' : '\\max'}} = ${n}`]],
      };
    },
    'groesste-flaeche': (r) => {
      const [q, was] = [2 * r.int(3, 15), r.pick(['ein Beet', 'ein Gehege', 'eine Spielfläche', 'ein Rastplatz'] as const)];
      const seite = r.bool();
      return {
        params: { q, was, seite },
        text: `Mit ${4 * q} m Zaun wird ${was} rechteckig eingezäunt. Eine Seite ist x Meter lang. ${seite ? 'Bei welcher Seitenlänge x ist die Fläche am größten? Gib x in Metern an.' : 'Wie groß kann die Fläche höchstens werden? Gib sie in Quadratmetern an.'}`,
        antwort: zahl(seite ? q : q * q),
        tipps: [['Beide Seiten zusammen sind halb so lang wie der Zaun. Die Fläche ist also', `A(x) = x \\cdot (${2 * q} - x)`], 'Bringe den Term durch quadratische Ergänzung in die Form mit einer Klammer zum Quadrat.'],
        loesung: [['Flächenterm:', `A(x) = -x^2 + ${2 * q}x`], ['Quadratische Ergänzung:', `A(x) = -(x - ${q})^2 + ${q * q}`], `Die Fläche ist für x = ${q} m am größten und beträgt dann ${q * q} m².`],
      };
    },
  },
]);

const D = (...n: number[]): string => `D = \\mathbb{Q} \\setminus \\{${[...n].sort((p, q) => p - q).join('; ')}\\}`;

export const m08brg01 = familie('M08-BRG-01', 'RS-M8-LB4', 8, [
  {
    definitionsmenge: (r) => {
      const [a, n] = [r.int(2, 12), ungleichNull(r, 9)];
      return {
        params: { a, n },
        text: 'Bestimme die Definitionsmenge des Bruchterms (Grundmenge ℚ).',
        formel: `\\frac{${a}}{${lin(1, -n)}}`,
        antwort: waehleFormel(D(n), [D(-n), D(0), 'D = \\mathbb{Q}']),
        tipps: ['Der Nenner eines Bruchs darf nicht 0 werden.', 'Setze den Nenner gleich 0 und schließe diese Zahl aus.'],
        loesung: [['Nenner gleich 0 setzen:', `${lin(1, -n)} = 0 \\;\\Rightarrow\\; x = ${n}`], ['Diese Zahl ausschließen:', D(n)]],
      };
    },
    'einfache-bruchgleichung': (r) => {
      const [x, b] = [ungleichNull(r, 9), r.int(2, 9)];
      return {
        params: { x, b },
        text: 'Löse die Bruchgleichung. Gib x an.',
        formel: `\\frac{${b * x}}{x} = ${b}, \\quad ${D(0)}`,
        antwort: zahl(x),
        tipps: ['Multipliziere beide Seiten mit x.', 'Prüfe, ob die Lösung zur Definitionsmenge gehört.'],
        loesung: [['Mit x multiplizieren:', `${b * x} = ${mono(b, 1)}`], ['Lösung:', `x = ${x}`], 'Die Lösung gehört zur Definitionsmenge.'],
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
      const [a, b] = [r.int(2, 9), r.int(2, 9)];
      return {
        params: { n, m, a, b },
        text: 'Bestimme die Definitionsmenge der Bruchgleichung (Grundmenge ℚ).',
        formel: `\\frac{${a}}{${lin(1, -n)}} = \\frac{${b}}{${lin(1, -m)}}`,
        antwort: waehleFormel(D(n, m), [m === -n ? D(0) : D(-n, -m), D(n), D(m)]),
        tipps: ['Keiner der beiden Nenner darf 0 werden.', 'Untersuche jeden Nenner einzeln und schließe beide Zahlen aus.'],
        loesung: [['Erster Nenner:', `x = ${n}`], ['Zweiter Nenner:', `x = ${m}`], ['Beide Zahlen ausschließen:', D(n, m)]],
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
      return {
        params: { a, b, p, q },
        text: 'Löse die Bruchgleichung. Gib x an.',
        formel: `\\frac{${a}}{${lin(1, p)}} = \\frac{${b}}{${lin(1, q)}}`,
        antwort: zahl(x),
        tipps: ['Multipliziere über Kreuz und löse die Klammern auf.', 'Bringe die Terme mit x auf eine Seite. Prüfe zum Schluss, ob kein Nenner 0 wird.'],
        loesung: [['Über Kreuz:', `${mitKlammer(a, q)} = ${mitKlammer(b, p)}`], ['Ausmultiplizieren:', `${lin(a, a * q)} = ${lin(b, b * p)}`], ['Lösung:', `x = ${x}`], 'Kein Nenner wird 0. Die Lösung gehört zur Definitionsmenge.'],
      };
    },
    'loesung-ausgeschlossen': (r) => {
      const [n, a] = [ungleichNull(r, 7), r.int(2, 6)];
      const aus = r.bool();
      const x = aus ? n : n + r.pick([-2, -1, 1, 2]);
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
