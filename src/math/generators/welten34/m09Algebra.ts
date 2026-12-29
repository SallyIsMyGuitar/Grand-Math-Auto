// Jahrgangsstufe 9, reelle Zahlen, lineare Funktionen, Gleichungssysteme und Wahrscheinlichkeit (GW9-01 bis GW9-05,
// GW9-20 bis GW9-34, EZ9-05).
import type { RandomSource } from '../../random';
import { ziehe } from '../grundwissen/bau';
import { bruchTex, bruchwert, familie, ggt, kl, L, LEER, PKT, summe, ungleichNull, waehleFormel, waehleText, z, zahl } from './bau';
import { geradeBild, STEIGUNGEN } from './m08Funktionen';

const wurzel = (n: number | string): string => `\\sqrt{${n}}`;
const kw = (k: number, n: number | string): string => `${k === 1 ? '' : k === -1 ? '-' : k}${wurzel(n)}`;
const N = '\\mathbb{N}';
const Z = '\\mathbb{Z}';
const Q = '\\mathbb{Q}';
const R = '\\mathbb{R}';
const NICHTQUADRAT = [2, 3, 5, 6, 7, 10, 11, 13] as const;

function zahlAus(r: RandomSource, menge: 'N' | 'Z' | 'Q' | 'R'): string {
  const n = r.int(2, 12);
  const [p, q] = r.pick([[1, 2], [2, 3], [3, 4], [5, 6], [7, 3], [9, 4]] as const);
  switch (menge) {
    case 'N': return r.pick([String(n + 3), wurzel(n * n), `\\tfrac{${3 * n}}{3}`]);
    case 'Z': return r.pick([`-${n}`, `-${wurzel(n * n)}`, `-\\tfrac{${2 * n}}{2}`]);
    case 'Q': return r.pick([`\\tfrac{${p}}{${q}}`, `-\\tfrac{${p}}{${q}}`, `${n}{,}5`, `-0{,}${n % 10 === 0 ? 3 : n % 10}`, wurzel(`\\tfrac{${p * p}}{${q * q}}`)]);
    case 'R': return r.pick([wurzel(r.pick(NICHTQUADRAT)), `-${wurzel(r.pick(NICHTQUADRAT))}`, '\\pi', `2${wurzel(r.pick(NICHTQUADRAT))}`]);
  }
}

export const m09zah01 = familie('M09-ZAH-01', 'RS-M9-LB1', 9, [
  {
    'kleinste-menge': (r) => {
      const m = r.pick(['N', 'Z', 'Q', 'R'] as const);
      const M = { N, Z, Q, R };
      const x = zahlAus(r, m);
      const W = { N: 'Sie ist eine natürliche Zahl.', Z: 'Sie ist eine negative ganze Zahl.', Q: 'Sie lässt sich als Bruch ganzer Zahlen schreiben, ist aber keine ganze Zahl.', R: 'Sie lässt sich nicht als Bruch ganzer Zahlen schreiben.' };
      return {
        params: { x },
        text: 'Welche ist die kleinste Zahlenmenge, zu der die Zahl gehört?',
        formel: x,
        antwort: waehleFormel(M[m], [N, Z, Q, R].filter((k) => k !== M[m])),
        tipps: ['Vereinfache die Zahl zuerst so weit wie möglich.', ['Die Mengen sind ineinander enthalten:', `${N} \\subset ${Z} \\subset ${Q} \\subset ${R}`]],
        loesung: [W[m], ['Kleinste passende Menge:', M[m]]],
      };
    },
  },
  {
    'irrationale-zahl': (r) => {
      const irr = zahlAus(r, 'R');
      const F = [zahlAus(r, 'Q'), zahlAus(r, 'N'), zahlAus(r, 'Z')];
      return {
        params: { irr, F },
        text: 'Welche Zahl ist irrational?',
        antwort: waehleFormel(irr, F),
        tipps: ['Eine irrationale Zahl lässt sich nicht als Bruch ganzer Zahlen schreiben.', 'Prüfe bei jeder Wurzel, ob unter ihr eine Quadratzahl oder ein Bruch aus Quadratzahlen steht.'],
        loesung: ['Die anderen Zahlen lassen sich als Bruch ganzer Zahlen schreiben.', ['Irrational ist:', irr]],
      };
    },
  },
  {
    'wahre-aussage': (r) => {
      const wahr = ['Jede ganze Zahl ist auch eine rationale Zahl.', 'Jede natürliche Zahl ist auch eine reelle Zahl.', 'Jede irrationale Zahl ist eine reelle Zahl.', 'Zwischen zwei verschiedenen rationalen Zahlen liegt immer eine weitere rationale Zahl.', 'Das Produkt zweier irrationaler Zahlen kann eine natürliche Zahl sein.'];
      const falsch = ['Jede Quadratwurzel ist irrational.', 'Jede reelle Zahl ist rational.', 'Jede rationale Zahl ist eine ganze Zahl.', 'Jede negative Zahl ist eine ganze Zahl.', 'Die Summe zweier irrationaler Zahlen ist immer irrational.', 'Jeder unendliche Dezimalbruch ist irrational.'];
      const [i, k, w] = [r.int(0, 4), r.int(0, 5), r.int(1, 2)];
      return {
        params: { i, k, w },
        text: 'Welche Aussage ist wahr?',
        antwort: waehleText(wahr[i]!, [0, 1, 2].map((n) => falsch[(k + n * w) % 6]!)),
        tipps: ['Suche zu jeder Aussage ein Gegenbeispiel.', 'Teste mit Zahlen wie −0,5 oder mit Quadratwurzeln aus 4 und 2.'],
        loesung: [`Wahr ist: ${wahr[i]}`, 'Zu jeder anderen Aussage gibt es ein Gegenbeispiel.'],
      };
    },
  },
]);

export const m09wur01 = familie('M09-WUR-01', 'RS-M9-LB1', 9, [
  {
    'wurzel-berechnen': (r) => {
      const [a, f] = [r.int(4, 20), r.pick([1, 10])];
      const n = f === 10 ? (a % 9) + 2 : a;
      return {
        params: { n: n * f },
        text: 'Berechne die Quadratwurzel.',
        formel: wurzel((n * f) ** 2),
        antwort: zahl(n * f),
        tipps: ['Gesucht ist die nicht negative Zahl, deren Quadrat unter der Wurzel steht.', f === 10 ? 'Zwei Nullen unter der Wurzel ergeben eine Null im Ergebnis.' : 'Erinnere dich an die Quadratzahlen bis 400.'],
        loesung: [['Probe:', `${n * f}^2 = ${(n * f) ** 2}`], ['Ergebnis:', `${wurzel((n * f) ** 2)} = ${n * f}`]],
      };
    },
    abschaetzen: (r) => {
      const k = r.int(2, 14);
      const n = r.int(k * k + 1, (k + 1) ** 2 - 1);
      const T = (u: number): string => `zwischen ${u} und ${u + 1}`;
      return {
        params: { n },
        text: 'Zwischen welchen benachbarten ganzen Zahlen liegt die Wurzel?',
        formel: wurzel(n),
        antwort: waehleText(T(k), [T(k + 1), T(k - 1), T(Math.max(k + 2, Math.floor(n / 2)))]),
        tipps: ['Suche die Quadratzahlen direkt unter und direkt über der Zahl.', 'Ziehe aus diesen beiden Quadratzahlen die Wurzel.'],
        loesung: [['Benachbarte Quadratzahlen:', `${k * k} < ${n} < ${(k + 1) ** 2}`], ['Wurzeln:', `${k} < ${wurzel(n)} < ${k + 1}`]],
      };
    },
  },
  {
    'quadratische-gleichung': (r) => {
      const [a, f] = [r.int(2, 15), r.pick(['zwei', 'zwei', 'keine', 'eine'] as const)];
      const c = f === 'zwei' ? a * a : f === 'keine' ? -a * a : 0;
      const zwei = L(`-${a}; ${a}`);
      const w = f === 'zwei' ? zwei : f === 'keine' ? LEER : L(0);
      return {
        params: { c },
        text: 'Bestimme die Lösungsmenge (Grundmenge ℝ).',
        formel: `x^2 = ${c}`,
        antwort: waehleFormel(w, f === 'eine' ? [LEER, L('-1; 1'), `L = ${R}`] : [zwei, L(a), LEER, L(-a)].filter((q) => q !== w)),
        tipps: ['Überlege, welche Zahlen quadriert die rechte Seite ergeben.', 'Beachte: Ein Quadrat ist nie negativ. Bei einer positiven Zahl gibt es zwei Lösungen.'],
        loesung: [f === 'zwei' ? ['Zwei Zahlen haben dieses Quadrat:', `${a}^2 = (-${a})^2 = ${c}`] : f === 'keine' ? 'Kein Quadrat einer reellen Zahl ist negativ.' : 'Nur 0 hat das Quadrat 0.', ['Lösungsmenge:', w]],
      };
    },
    'wurzel-aus-bruch': (r) => {
      const [p, q] = r.pick([[2, 3], [3, 4], [5, 6], [3, 5], [7, 8], [5, 2], [4, 3], [9, 10], [7, 5], [11, 12], [8, 3], [1, 7], [4, 9]] as const);
      const k = r.int(1, 3);
      return {
        params: { p, q, k },
        text: 'Berechne die Quadratwurzel als Bruch.',
        formel: wurzel(`\\frac{${p * p * k}}{${q * q * k}}`),
        antwort: bruchwert(p, q),
        tipps: [k === 1 ? 'Ziehe die Wurzel aus Zähler und Nenner einzeln.' : 'Kürze zuerst den Bruch unter der Wurzel.', ['Wurzelgesetz:', '\\sqrt{\\tfrac{a}{b}} = \\tfrac{\\sqrt{a}}{\\sqrt{b}}']],
        loesung: [...(k === 1 ? [] : [['Kürzen:', wurzel(`\\tfrac{${p * p}}{${q * q}}`)] as const]), ['Wurzel ziehen:', bruchTex(p, q)]],
      };
    },
  },
  {
    'gleichung-umstellen': (r) => {
      const [a, x, b] = [r.int(2, 6), r.int(2, 9), ungleichNull(r, 20)];
      return {
        params: { a, x, b },
        text: 'Bestimme die positive Lösung der Gleichung.',
        formel: `${summe([a, 'x^2'], [b, ''])} = ${a * x * x + b}`,
        antwort: zahl(x),
        tipps: ['Stelle die Gleichung zuerst nach x² um.', 'Ziehe danach die Wurzel. Gefragt ist nur die positive Lösung.'],
        loesung: [['Umstellen:', `${a}x^2 = ${a * x * x}`], ['Dividieren:', `x^2 = ${x * x}`], ['Positive Lösung:', `x = ${x}`]],
      };
    },
    'anzahl-der-loesungen': (r) => {
      const [a, b, f] = [r.int(2, 6), r.int(1, 12), r.pick([1, 0, -1])];
      const c = b + f * a * r.int(1, 9);
      const T = ['keine Lösung', 'genau eine Lösung', 'zwei Lösungen'];
      const w = T[f + 1]!;
      return {
        params: { a, b, c },
        text: 'Wie viele Lösungen hat die Gleichung in ℝ?',
        formel: `${a}x^2 + ${b} = ${c}`,
        antwort: waehleText(w, T.filter((t) => t !== w)),
        tipps: ['Stelle nach x² um. Du musst die Lösungen nicht ausrechnen.', 'Entscheide, ob auf der anderen Seite eine positive Zahl, 0 oder eine negative Zahl steht.'],
        loesung: [['Umstellen:', `x^2 = ${(c - b) / a}`], f > 0 ? 'Die Zahl ist positiv: Es gibt zwei Lösungen.' : f === 0 ? 'Die Zahl ist 0: Es gibt genau eine Lösung.' : 'Die Zahl ist negativ: Es gibt keine Lösung.'],
      };
    },
  },
]);

export const m09wur02 = familie('M09-WUR-02', 'RS-M9-LB1', 9, [
  {
    'produkt-von-wurzeln': (r) => {
      const n = r.pick(NICHTQUADRAT);
      const [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [1, 5], [2, 1], [3, 1], [3, 2]] as const);
      return {
        params: { n, p, q },
        text: 'Berechne das Produkt.',
        formel: `${wurzel(n * p * p)} \\cdot ${wurzel(n * q * q)}`,
        antwort: zahl(n * p * q),
        tipps: ['Schreibe beide Faktoren unter eine gemeinsame Wurzel.', ['Wurzelgesetz:', '\\sqrt{a} \\cdot \\sqrt{b} = \\sqrt{a \\cdot b}']],
        loesung: [['Gemeinsame Wurzel:', wurzel(n * n * p * p * q * q)], ['Wurzel ziehen:', String(n * p * q)]],
      };
    },
    'quotient-von-wurzeln': (r) => {
      const [n, q] = [r.pick([2, 3, 5, 6, 7]), r.int(2, 9)];
      return {
        params: { n, q },
        text: 'Berechne den Quotienten.',
        formel: `\\frac{${wurzel(n * q * q)}}{${wurzel(n)}}`,
        antwort: zahl(q),
        tipps: ['Schreibe Zähler und Nenner unter eine gemeinsame Wurzel.', ['Wurzelgesetz:', '\\frac{\\sqrt{a}}{\\sqrt{b}} = \\sqrt{\\frac{a}{b}}']],
        loesung: [['Gemeinsame Wurzel:', `${wurzel(`\\tfrac{${n * q * q}}{${n}}`)} = ${wurzel(q * q)}`], ['Wurzel ziehen:', String(q)]],
      };
    },
  },
  {
    'teilweise-radizieren': (r) => {
      const [k, n] = [r.int(2, 9), r.pick([2, 3, 5, 6, 7])];
      return {
        params: { k, n },
        text: 'Ziehe teilweise die Wurzel.',
        formel: wurzel(k * k * n),
        antwort: waehleFormel(kw(k, n), [kw(n, k * k === n ? k + 1 : k), kw(k * k, n), kw(k + 1, n)]),
        tipps: ['Zerlege die Zahl unter der Wurzel in ein Produkt mit einer möglichst großen Quadratzahl.', 'Ziehe nur aus der Quadratzahl die Wurzel. Der andere Faktor bleibt unter der Wurzel.'],
        loesung: [['Zerlegen:', `${wurzel(`${k * k} \\cdot ${n}`)} = ${wurzel(k * k)} \\cdot ${wurzel(n)}`], ['Ergebnis:', kw(k, n)]],
      };
    },
    'gleiche-wurzeln': (r) => {
      const [a, b, n] = [r.int(3, 9), r.int(2, 9), r.pick([2, 3, 5, 6, 7])];
      const s = r.pick([1, -1]);
      const e = a + s * b || 1;
      const bb = s < 0 && a === b ? a - 1 : b;
      return {
        params: { a, b: bb, n, s },
        text: 'Fasse zusammen.',
        formel: `${kw(a, n)} ${s > 0 ? '+' : '-'} ${kw(bb, n)}`,
        antwort: waehleFormel(kw(e, n), [kw(e, 2 * n), kw(a * bb === e ? e + 2 : a * bb, n), String(e * n), kw(e + 1, n)]),
        tipps: ['Gleiche Wurzeln werden wie gleiche Variablen zusammengefasst.', 'Rechne nur mit den Zahlen vor den Wurzeln. Die Zahl unter der Wurzel bleibt gleich.'],
        loesung: [['Vorfaktoren zusammenfassen:', `(${a} ${s > 0 ? '+' : '-'} ${bb}) \\cdot ${wurzel(n)}`], ['Ergebnis:', kw(e, n)]],
      };
    },
  },
  {
    'mit-variablen': (r) => {
      const [k, n] = [r.int(2, 9), r.pick([1, 2, 3, 5])];
      const hoch = r.pick([2, 4]);
      const X = hoch === 2 ? 'x' : 'x^2';
      const w = `${k}${X}${n === 1 ? '' : ` \\cdot ${wurzel(n)}`}`;
      return {
        params: { k, n, hoch },
        text: 'Vereinfache den Wurzelterm.',
        formel: `${wurzel(`${k * k * n}x^${hoch}`)} \\quad (x \\ge 0)`,
        antwort: waehleFormel(w, [`${k * k}${X}${n === 1 ? '' : ` \\cdot ${wurzel(n)}`}`, `${k}x^${hoch}${n === 1 ? '' : ` \\cdot ${wurzel(n)}`}`, n === 1 ? `${k + 1}${X}` : `${k * n}${X}`]),
        tipps: ['Zerlege in Faktoren, aus denen du die Wurzel ziehen kannst.', ['Für nicht negatives x gilt:', hoch === 2 ? '\\sqrt{x^2} = x' : '\\sqrt{x^4} = x^2']],
        loesung: [['Zerlegen:', `${wurzel(k * k)} \\cdot ${wurzel(`x^${hoch}`)}${n === 1 ? '' : ` \\cdot ${wurzel(n)}`}`], ['Ergebnis:', w]],
      };
    },
    'radizieren-und-zusammenfassen': (r) => {
      const [a, b, n] = [r.int(2, 7), r.int(2, 7), r.pick([2, 3, 5, 6, 7])];
      return {
        params: { a, b, n },
        text: 'Ziehe teilweise die Wurzel und fasse zusammen. Welche Zahl gehört in das Kästchen?',
        formel: `${wurzel(a * a * n)} + ${wurzel(b * b * n)} = \\square \\cdot ${wurzel(n)}`,
        antwort: zahl(a + b),
        tipps: ['Zerlege beide Zahlen in eine Quadratzahl und denselben Restfaktor.', 'Wurzeln verschiedener Zahlen darfst du nicht einfach addieren. Erst nach dem teilweisen Radizieren sind sie gleichartig.'],
        loesung: [['Teilweise radizieren:', `${wurzel(a * a * n)} = ${kw(a, n)}, \\quad ${wurzel(b * b * n)} = ${kw(b, n)}`], ['Zusammenfassen:', `${kw(a, n)} + ${kw(b, n)} = ${kw(a + b, n)}`]],
      };
    },
  },
]);

const gl = (n: number, d: number, t: number): string => {
  const m = bruchTex(n, d);
  const mx = m === '0' ? '' : `${m === '1' ? '' : m === '-1' ? '-' : m}x`;
  return `y = ${mx === '' ? String(t) : t === 0 ? mx : `${mx} ${t < 0 ? '-' : '+'} ${Math.abs(t)}`}`;
};

export const m09lin01 = familie('M09-LIN-01', 'RS-M9-LB5', 9, [
  {
    'steigung-und-achsenabschnitt': (r) => {
      const [m, t] = [ungleichNull(r, 7), ungleichNull(r, 9)];
      const dreh = r.bool();
      const T = (a: number, b: number): string => `m = ${a}, \\; t = ${b}`;
      return {
        params: { m, t, dreh },
        text: 'Lies die Steigung m und den y-Achsenabschnitt t ab.',
        formel: dreh ? `y = ${summe([t, ''], [m, 'x'])}` : `y = ${summe([m, 'x'], [t, ''])}`,
        antwort: waehleFormel(T(m, t), [T(t === m ? -m : t, m), T(-m, t), T(m, -t)]),
        tipps: ['Vergleiche mit der Form y = m · x + t.', 'Die Steigung steht vor x. Beachte auch die Vorzeichen.'],
        loesung: [['Geordnet:', `y = ${summe([m, 'x'], [t, ''])}`], ['Ablesen:', T(m, t)]],
      };
    },
    'achsenabschnitt-ablesen': (r) => {
      const [n, d] = r.pick(STEIGUNGEN.filter(([a]) => Math.abs(a) <= 3));
      const t = r.pick([-3, -2, -1, 1, 2, 3]);
      const s = t + n > 6 || t + n < -6 ? -1 : 1;
      return {
        params: { n, d, t },
        text: 'Lies den y-Achsenabschnitt t der Geraden g ab.',
        figur: geradeBild(['P', 0, t], ['Q', s * d, t + s * n]),
        antwort: zahl(t),
        tipps: ['Suche den Schnittpunkt der Geraden mit der y-Achse.', 'Der y-Achsenabschnitt ist die y-Koordinate dieses Punkts. Unterhalb der x-Achse ist er negativ.'],
        loesung: [['Schnittpunkt mit der y-Achse:', PKT('P', 0, t)], ['y-Achsenabschnitt:', `t = ${t}`]],
      };
    },
  },
  {
    'steigung-aus-zwei-punkten': (r) => {
      const [n, d] = r.pick(STEIGUNGEN);
      const [k, x, y] = [r.int(1, 3), r.int(-5, 3), r.int(-5, 4)];
      return {
        params: { n, d, k, x, y },
        text: 'Eine Gerade verläuft durch A und B. Berechne ihre Steigung.',
        formel: `${PKT('A', x, y)}, \\quad ${PKT('B', x + k * d, y + k * n)}`,
        antwort: bruchwert(n, d),
        tipps: ['Teile den Unterschied der y-Koordinaten durch den Unterschied der x-Koordinaten.', ['Formel:', 'm = \\frac{y_B - y_A}{x_B - x_A}']],
        loesung: [['Einsetzen:', `m = \\frac{${y + k * n} - ${kl(y)}}{${x + k * d} - ${kl(x)}} = \\frac{${k * n}}{${k * d}}`], ['Steigung:', `m = ${bruchTex(n, d)}`]],
      };
    },
    'gleichung-zum-graphen': (r) => {
      const [n, d] = r.pick(STEIGUNGEN.filter(([a]) => Math.abs(a) <= 3));
      const t = r.pick([-3, -2, -1, 1, 2, 3]);
      return {
        params: { n, d, t },
        text: 'Welche Gleichung gehört zur Geraden g?',
        figur: geradeBild(['P', 0, t], ['Q', d, t + n]),
        antwort: waehleFormel(gl(n, d, t), [gl(-n, d, t), gl(n, d, -t), gl(d * Math.sign(n), Math.abs(n), t), gl(-n, d, -t)]),
        tipps: ['Lies zuerst den y-Achsenabschnitt ab.', 'Bestimme die Steigung mit einem Steigungsdreieck zwischen P und Q.'],
        loesung: [['y-Achsenabschnitt:', `t = ${t}`], ['Steigung:', `m = ${bruchTex(n, d)}`], ['Gleichung:', gl(n, d, t)]],
      };
    },
  },
  {
    'tarife-vergleichen': (r) => {
      // Übliche Leihpreise je Stunde.
      const [was, von, bis] = r.pick([['ein Tretboot', 8, 14], ['ein Ruderboot', 8, 12], ['ein Mountainbike', 5, 9], ['ein E-Bike', 6, 12]] as const);
      const [n, a, diff] = [r.int(2, 8), r.int(von, bis), r.int(1, 4)];
      const [g, b] = [n * diff, a + diff];
      return {
        params: { n, a, g, b, was },
        text: `Du leihst ${was}. Tarif A: ${g} € Grundgebühr und ${a} € pro Stunde. Tarif B: keine Grundgebühr, dafür ${b} € pro Stunde. Nach wie vielen Stunden kosten beide Tarife gleich viel?`,
        antwort: zahl(n),
        tipps: ['Nenne die Zahl der Stunden x und die Kosten y. Stelle für jeden Tarif eine Geradengleichung auf.', 'Bei gleichen Kosten haben beide Geraden denselben y-Wert. Setze die Terme gleich.'],
        loesung: [['Tarif A:', `y = ${summe([a, 'x'], [g, ''])}`], ['Tarif B:', `y = ${summe([b, 'x'])}`], ['Gleichsetzen:', `${summe([a, 'x'], [g, ''])} = ${summe([b, 'x'])} \\;\\Rightarrow\\; x = ${n}`], `Nach ${n} Stunden kosten beide Tarife ${n * b} €.`],
      };
    },
    'nullstelle-berechnen': (r) => {
      const [n, d] = r.pick(STEIGUNGEN);
      const k = r.pick([-3, -2, -1, 1, 2, 3]);
      return {
        params: { n, d, k },
        text: 'Berechne die Nullstelle der linearen Funktion.',
        formel: gl(n, d, -n * k),
        antwort: zahl(d * k),
        tipps: ['An der Nullstelle ist y = 0.', d === 1 ? 'Löse die Gleichung nach x auf.' : 'Löse nach x auf. Dividiere durch einen Bruch, indem du mit dem Kehrbruch multiplizierst.'],
        loesung: [['y = 0 setzen:', `0 = ${gl(n, d, -n * k).slice(4)}`], ['Umstellen:', `${gl(n, d, 0).slice(4)} = ${n * k}`], ['Nullstelle:', `x = ${d * k}`]],
      };
    },
    'punkt-auf-gerade': (r) => {
      const [n, d] = r.pick(STEIGUNGEN);
      const [t, x] = [ungleichNull(r, 6), d * r.pick([-3, -2, 2, 3])];
      const y = (n * x) / d + t;
      const auf = PKT('P', x, y);
      return {
        params: { n, d, t, x },
        text: 'Welcher Punkt liegt auf der Geraden?',
        formel: gl(n, d, t),
        antwort: waehleFormel(auf, [PKT('P', x, y + 1), PKT('P', x, y - 2 * t), PKT('P', -x, y), PKT('P', x, y - 1)]),
        tipps: ['Setze die x-Koordinate jedes Punkts in die Gleichung ein.', 'Der Punkt liegt auf der Geraden, wenn dabei seine y-Koordinate herauskommt.'],
        loesung: [['Einsetzen:', `y = ${bruchTex(n, d)} \\cdot ${kl(x)} ${t < 0 ? '-' : '+'} ${Math.abs(t)} = ${y}`], ['Auf der Geraden liegt:', auf]],
      };
    },
  },
]);

export const m09lin02 = familie('M09-LIN-02', 'RS-M9-LB5', 9, [
  {
    'parallele-gerade': (r) => {
      const [n, d] = r.pick(STEIGUNGEN);
      const [t, u] = [ungleichNull(r, 6), ungleichNull(r, 6)];
      const uu = u === t ? -u : u;
      return {
        params: { n, d, t, uu },
        text: 'Welche Gerade ist parallel zu g?',
        formel: `g{:}\\ ${gl(n, d, t)}`,
        antwort: waehleFormel(gl(n, d, uu), [gl(-n, d, t), gl(d * Math.sign(n), Math.abs(n), t), gl(-d * Math.sign(n), Math.abs(n), uu), gl(n + d, d, t)]),
        tipps: ['Parallele Geraden haben dieselbe Steigung.', 'Der y-Achsenabschnitt spielt für die Richtung keine Rolle.'],
        loesung: [['Steigung von g:', `m = ${bruchTex(n, d)}`], ['Dieselbe Steigung hat:', gl(n, d, uu)]],
      };
    },
    'besondere-gerade': (r) => {
      const c = ungleichNull(r, 9);
      const f = r.pick(['x', 'y', 'o'] as const);
      const T = { x: 'Parallele zur y-Achse', y: 'Parallele zur x-Achse', o: 'Ursprungsgerade' };
      return {
        params: { c, f },
        text: 'Welche besondere Gerade beschreibt die Gleichung?',
        formel: f === 'x' ? `x = ${c}` : f === 'y' ? `y = ${c}` : `y = ${summe([c, 'x'])}`,
        antwort: waehleText(T[f], Object.values(T).filter((t) => t !== T[f])),
        tipps: ['Überlege dir zwei Punkte, die die Gleichung erfüllen.', 'Welche Koordinate ist bei allen Punkten gleich? Oder liegt der Ursprung auf der Geraden?'],
        loesung: [f === 'x' ? `Alle Punkte haben die x-Koordinate ${z(c)}.` : f === 'y' ? `Alle Punkte haben die y-Koordinate ${z(c)}.` : 'Für x = 0 ist auch y = 0.', `Es ist eine ${T[f]}.`],
      };
    },
  },
  {
    'orthogonale-steigung': (r) => {
      const [n, d] = r.pick(STEIGUNGEN);
      const t = ungleichNull(r, 7);
      return {
        params: { n, d, t },
        text: 'Die Gerade h steht senkrecht auf g. Bestimme die Steigung von h.',
        formel: `g{:}\\ ${gl(n, d, t)}`,
        antwort: bruchwert(-d * Math.sign(n), Math.abs(n)),
        tipps: [['Für senkrechte Geraden gilt:', 'm_1 \\cdot m_2 = -1'], 'Der y-Achsenabschnitt spielt keine Rolle. Bilde den Kehrbruch und ändere das Vorzeichen.'],
        loesung: [['Steigung von g:', `m_1 = ${bruchTex(n, d)}`], ['Steigung von h:', `m_2 = ${bruchTex(-d, n)}`]],
      };
    },
    'punkt-und-steigung': (r) => {
      const [n, d] = r.pick(STEIGUNGEN);
      const [k, t] = [r.pick([-2, -1, 1, 2, 3]), ungleichNull(r, 8)];
      const y = n * k + t;
      return {
        params: { n, d, k, t },
        text: 'Eine Gerade hat die Steigung m und verläuft durch den Punkt P. Berechne den y-Achsenabschnitt t.',
        formel: `m = ${bruchTex(n, d)}, \\quad ${PKT('P', d * k, y)}`,
        antwort: zahl(t),
        tipps: ['Setze m und die Koordinaten von P in y = m · x + t ein.', 'Löse die Gleichung nach t auf.'],
        loesung: [['Einsetzen:', `${y} = ${bruchTex(n, d)} \\cdot ${kl(d * k)} + t`], ['Ausrechnen:', `${y} = ${n * k} + t`], ['Lösung:', `t = ${t}`]],
      };
    },
  },
  {
    'gerade-durch-zwei-punkte': (r) => {
      const [n, d] = r.pick(STEIGUNGEN);
      const [k, l, t] = [r.pick([-2, -1]), r.pick([1, 2]), ungleichNull(r, 5)];
      return {
        params: { n, d, k, l, t },
        text: 'Welche Gleichung hat die Gerade durch A und B?',
        formel: `${PKT('A', d * k, n * k + t)}, \\quad ${PKT('B', d * l, n * l + t)}`,
        antwort: waehleFormel(gl(n, d, t), [gl(-n, d, t), gl(n, d, -t), gl(d * Math.sign(n), Math.abs(n), t), gl(n, d, t + n || t + 2 * n)]),
        tipps: ['Berechne zuerst die Steigung aus den Koordinaten.', 'Setze dann einen der Punkte ein und berechne t.'],
        loesung: [['Steigung:', `m = \\frac{${n * (l - k)}}{${d * (l - k)}} = ${bruchTex(n, d)}`], ['B einsetzen:', `${n * l + t} = ${bruchTex(n, d)} \\cdot ${d * l} + t \\;\\Rightarrow\\; t = ${t}`], ['Gleichung:', gl(n, d, t)]],
      };
    },
    'lot-durch-punkt': (r) => {
      const [n, d] = r.pick(STEIGUNGEN);
      const [s, t, k] = [ungleichNull(r, 6), ungleichNull(r, 7), r.pick([-2, -1, 1, 2])];
      // h: m = −d/n; Punkt mit x = n·k → y = −d·k + t
      return {
        params: { n, d, s, t, k },
        text: 'Die Gerade h verläuft durch P und steht senkrecht auf g. Berechne den y-Achsenabschnitt von h.',
        formel: `g{:}\\ ${gl(n, d, s)}, \\quad ${PKT('P', n * k, -d * k + t)}`,
        antwort: zahl(t),
        tipps: ['Bestimme zuerst die Steigung von h mit der Bedingung für senkrechte Geraden.', 'Setze dann diese Steigung und die Koordinaten von P in y = m · x + t ein.'],
        loesung: [['Steigung von h:', `m = ${bruchTex(-d, n)}`], ['Einsetzen:', `${-d * k + t} = ${bruchTex(-d, n)} \\cdot ${kl(n * k)} + t`], ['Lösung:', `t = ${-d * k + t} - ${kl(-d * k)} = ${t}`]],
      };
    },
  },
]);

const sys = (a: string, b: string): string => `\\begin{aligned} \\text{I}{:}&\\ ${a} \\\\ \\text{II}{:}&\\ ${b} \\end{aligned}`;
const xy = (a: number, b: number): string => summe([a, 'x'], [b, 'y']);
const Lp = (x: number, y: number): string => `L = \\{(${x} \\mid ${y})\\}`;

export const m09lgs01 = familie('M09-LGS-01', 'RS-M9-LB6', 9, [
  {
    probe: (r) => {
      const [x, y] = [ungleichNull(r, 6), ungleichNull(r, 6)];
      const [a, b] = [r.int(1, 4), r.int(1, 4)];
      const [c, d] = [r.int(1, 4), -r.int(1, 4)];
      return {
        params: { x, y, a, b, c, d },
        text: 'Welches Zahlenpaar (x | y) löst das Gleichungssystem?',
        formel: sys(`${xy(a, b)} = ${a * x + b * y}`, `${xy(c, d)} = ${c * x + d * y}`),
        antwort: waehleFormel(Lp(x, y).slice(4), [Lp(x, -y).slice(4), Lp(-x, y).slice(4), Lp(x + b, y - a).slice(4), Lp(x + 1, y).slice(4)]),
        tipps: ['Setze jedes Paar in beide Gleichungen ein.', 'Ein Paar ist nur dann Lösung, wenn es beide Gleichungen erfüllt.'],
        loesung: [['Probe in I:', `${a} \\cdot ${kl(x)} + ${b} \\cdot ${kl(y)} = ${a * x + b * y}`], ['Probe in II:', `${c} \\cdot ${kl(x)} - ${-d} \\cdot ${kl(y)} = ${c * x + d * y}`]],
      };
    },
    'gleichsetzen-einfach': (r) => {
      const [x, y] = [ungleichNull(r, 7), ungleichNull(r, 9)];
      const m = r.int(1, 4);
      const n = -r.int(1, 4);
      return {
        params: { x, y, m, n },
        text: 'Löse das Gleichungssystem mit dem Gleichsetzungsverfahren. Gib x an.',
        formel: sys(`y = ${summe([m, 'x'], [y - m * x, ''])}`, `y = ${summe([n, 'x'], [y - n * x, ''])}`),
        antwort: zahl(x),
        tipps: ['Beide Gleichungen sind nach y aufgelöst. Setze die rechten Seiten gleich.', 'Löse die Gleichung nach x auf.'],
        loesung: [['Gleichsetzen:', `${summe([m, 'x'], [y - m * x, ''])} = ${summe([n, 'x'], [y - n * x, ''])}`], ['Ordnen:', `${m - n}x = ${(m - n) * x}`], ['Lösung:', `x = ${x}`]],
      };
    },
  },
  {
    einsetzen: (r) => {
      const [x, y] = [ungleichNull(r, 6), ungleichNull(r, 8)];
      const [m, a, b] = [r.int(1, 4), r.int(1, 5), r.int(2, 4)];
      const t = y - m * x;
      return {
        params: { x, y, m, a, b },
        text: 'Löse das Gleichungssystem mit dem Einsetzungsverfahren. Gib y an.',
        formel: sys(`y = ${summe([m, 'x'], [t, ''])}`, `${xy(a, b)} = ${a * x + b * y}`),
        antwort: zahl(y),
        tipps: ['Setze den Term für y aus Gleichung I in Gleichung II ein. Schreibe ihn in Klammern.', 'Berechne zuerst x und setze das Ergebnis in Gleichung I ein.'],
        loesung: [['Einsetzen:', `${summe([a, 'x'])} + ${b}(${summe([m, 'x'], [t, ''])}) = ${a * x + b * y}`], ['Lösen:', `${a + b * m}x = ${(a + b * m) * x} \\;\\Rightarrow\\; x = ${x}`], ['In I einsetzen:', `y = ${m} \\cdot ${kl(x)}${t === 0 ? '' : ` ${t < 0 ? '-' : '+'} ${Math.abs(t)}`} = ${y}`]],
      };
    },
    schnittpunkt: (r) => {
      const [x, y] = [r.pick([-3, -2, -1, 1, 2, 3]), r.pick([-3, -2, -1, 1, 2, 3])];
      const [m, n] = r.pick([[1, -1], [2, -1], [1, -2], [2, 1], [-2, 1], [3, 1], [-1, -2]] as const);
      return {
        params: { x, y, m, n },
        text: 'Zwei Geraden gehören zu einem linearen Gleichungssystem. Berechne ihren Schnittpunkt.',
        formel: sys(`y = ${summe([m, 'x'], [y - m * x, ''])}`, `y = ${summe([n, 'x'], [y - n * x, ''])}`),
        antwort: waehleFormel(PKT('S', x, y), [PKT('S', y === x ? -x : y, x), PKT('S', -x, -y), PKT('S', x, y + 1), PKT('S', x + 1, y)]),
        tipps: ['Der Schnittpunkt liegt auf beiden Geraden. Er ist die Lösung des Gleichungssystems.', 'Setze die beiden Terme gleich oder prüfe die Punkte durch Einsetzen.'],
        loesung: [['Gleichsetzen liefert:', `x = ${x}`], ['Einsetzen in I:', `y = ${m === 1 ? x : m === -1 ? `-${kl(x)}` : `${m} \\cdot ${kl(x)}`}${y === m * x ? '' : ` ${y - m * x < 0 ? '-' : '+'} ${Math.abs(y - m * x)}`} = ${y}`], ['Schnittpunkt:', PKT('S', x, y)]],
      };
    },
  },
  {
    eintrittspreise: (r) => {
      const [k, e] = [r.int(3, 8), r.int(9, 15)];
      const [a, b, c, d] = [r.int(1, 2), r.int(1, 3), r.int(3, 4), r.int(1, 3)];
      const p = [[a, b], [c, d]] as const;
      const det = a * d - b * c;
      const dd = det === 0 ? d + 1 : d;
      const kind = r.bool();
      const wort = (n: number, s: string, pl: string): string => (n === 1 ? `ein ${s}` : `${['', '', 'zwei', 'drei', 'vier'][n]} ${pl}`);
      const satz = (n: number, m: number): string => `${wort(n, 'Kind', 'Kinder')} und ${m === 1 ? 'eine erwachsene Person' : `${['', '', 'zwei', 'drei', 'vier'][m]} Erwachsene`}`;
      const gross = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
      return {
        params: { k, e, a, b, c, d: dd, kind },
        text: `Eintritt ins Freibad: ${gross(satz(p[0][0], p[0][1]))} zahlen zusammen ${a * k + b * e} €. ${gross(satz(c, dd))} zahlen zusammen ${c * k + dd * e} €. Wie viel Euro kostet der Eintritt für ${kind ? 'ein Kind' : 'eine erwachsene Person'}?`,
        antwort: zahl(kind ? k : e),
        tipps: ['Wähle x für den Kinderpreis und y für den Erwachsenenpreis. Stelle zwei Gleichungen auf.', 'Vervielfache die Gleichungen so, dass beim Subtrahieren eine Variable wegfällt.'],
        loesung: [['Gleichungssystem:', sys(`${xy(a, b)} = ${a * k + b * e}`, `${xy(c, dd)} = ${c * k + dd * e}`)], ['Lösung:', `x = ${k}, \\quad y = ${e}`], `Ein Kind zahlt ${k} €, eine erwachsene Person ${e} €.`],
      };
    },
    'einsetzen-mit-umstellen': (r) => {
      const [x, y] = [ungleichNull(r, 6), ungleichNull(r, 6)];
      const [a, b, c] = [r.int(2, 5), r.int(2, 5), r.int(2, 5)];
      return {
        params: { x, y, a, b, c },
        text: 'Löse das Gleichungssystem. Gib x an.',
        formel: sys(`x + ${a}y = ${x + a * y}`, `${b}x - ${c}y = ${b * x - c * y}`),
        antwort: zahl(x),
        tipps: ['Stelle Gleichung I nach x um.', 'Setze den Term für x in Klammern in Gleichung II ein und berechne zuerst y.'],
        loesung: [['I nach x umstellen:', `x = ${x + a * y} - ${a}y`], ['In II einsetzen:', `${b}(${x + a * y} - ${a}y) - ${c}y = ${b * x - c * y}`], ['Lösen:', `-${a * b + c}y = ${-(a * b + c) * y} \\;\\Rightarrow\\; y = ${y}`], ['In I einsetzen:', `x = ${x + a * y} - ${a} \\cdot ${kl(y)} = ${x}`]],
      };
    },
  },
]);

const ANZ = ['genau eine Lösung', 'keine Lösung', 'unendlich viele Lösungen'] as const;

export const m09lgs02 = familie('M09-LGS-02', 'RS-M9-LB6', 9, [
  {
    addieren: (r) => {
      const [x, y] = [ungleichNull(r, 7), ungleichNull(r, 7)];
      const [a, b, c] = [r.int(1, 5), r.int(1, 5), r.int(1, 5)];
      return {
        params: { x, y, a, b, c },
        text: 'Löse das Gleichungssystem mit dem Additionsverfahren. Gib x an.',
        formel: sys(`${xy(a, b)} = ${a * x + b * y}`, `${xy(c, -b)} = ${c * x - b * y}`),
        antwort: zahl(x),
        tipps: ['Die Zahlen vor y sind Gegenzahlen.', 'Addiere die linken und die rechten Seiten. Dann fällt y weg.'],
        loesung: [['I + II:', `${a + c}x = ${(a + c) * x}`], ['Lösung:', `x = ${x}`]],
      };
    },
    'was-faellt-weg': (r) => {
      const [x, y, a, b] = [ungleichNull(r, 6), ungleichNull(r, 6), r.int(2, 6), r.int(2, 6)];
      const u = r.bool();
      const c = u ? -a : r.int(2, 6);
      const d = u ? r.int(1, 6) : -b;
      const T = ['Durch Addieren fällt x weg.', 'Durch Addieren fällt y weg.', 'Durch Addieren fällt keine Variable weg.'];
      return {
        params: { x, y, a, b, c, d },
        text: 'Was geschieht, wenn du die beiden Gleichungen addierst?',
        formel: sys(`${xy(a, b)} = ${a * x + b * y}`, `${xy(c, d)} = ${c * x + d * y}`),
        antwort: waehleText(T[u ? 0 : 1]!, T.filter((_t, i) => i !== (u ? 0 : 1))),
        tipps: ['Vergleiche die Zahlen vor x und die Zahlen vor y.', 'Eine Variable fällt weg, wenn die Zahlen vor ihr zusammen 0 ergeben.'],
        loesung: [['Addieren:', `${xy(a + c, b + d)} = ${(a + c) * x + (b + d) * y}`], T[u ? 0 : 1]!],
      };
    },
  },
  {
    'mit-faktor': (r) => {
      const [x, y] = [ungleichNull(r, 6), ungleichNull(r, 6)];
      const [a, b, f, c] = [r.int(1, 4), r.int(1, 4), r.int(2, 3), r.int(1, 5)];
      return {
        params: { x, y, a, b, f, c },
        text: 'Löse das Gleichungssystem mit dem Additionsverfahren. Gib x an.',
        formel: sys(`${xy(a, b)} = ${a * x + b * y}`, `${xy(c, -b * f)} = ${c * x - b * f * y}`),
        antwort: zahl(x),
        tipps: ['Multipliziere Gleichung I so, dass vor y Gegenzahlen stehen.', `Multipliziere Gleichung I auf beiden Seiten mit ${f} und addiere dann.`],
        loesung: [[`I mal ${f}:`, `${xy(a * f, b * f)} = ${f * (a * x + b * y)}`], ['Addieren:', `${a * f + c}x = ${(a * f + c) * x}`], ['Lösung:', `x = ${x}`]],
      };
    },
    'anzahl-der-loesungen': (r) => {
      const [m, t, i] = [ungleichNull(r, 5), ungleichNull(r, 7), r.int(0, 2)];
      const n = i === 0 ? (-m === m ? m + 1 : -m) : m;
      const u = i === 1 ? -t : t;
      const LAGE = ['Die Geraden schneiden sich in einem Punkt.', 'Die Geraden sind parallel und verschieden.', 'Die Geraden sind identisch.'];
      const f = r.int(2, 3);
      return {
        params: { m, t, i, f },
        text: 'Wie viele Lösungen hat das Gleichungssystem?',
        formel: sys(`y = ${summe([m, 'x'], [t, ''])}`, `${f}y = ${summe([f * n, 'x'], [f * u, ''])}`),
        antwort: waehleText(ANZ[i]!, ANZ.filter((_a, k) => k !== i)),
        tipps: ['Bringe die zweite Gleichung in die Form y = m · x + t.', 'Vergleiche Steigungen und y-Achsenabschnitte der beiden Geraden.'],
        loesung: [['Zweite Gleichung:', `y = ${summe([n, 'x'], [u, ''])}`], LAGE[i]!, `Das System hat ${ANZ[i]}.`],
      };
    },
  },
  {
    'parameter-gesucht': (r) => {
      const [a, b, f] = [r.int(1, 5), r.int(1, 5), r.int(2, 4)];
      const [c, k] = [ungleichNull(r, 8), ungleichNull(r, 5)];
      const un = r.bool();
      return {
        params: { a, b, f, c, k, un },
        text: un ? 'Für welche Zahl im Kästchen hat das Gleichungssystem unendlich viele Lösungen?' : 'Für welche Zahl im Kästchen hat das Gleichungssystem keine Lösung?',
        formel: un ? sys(`${xy(a, b)} = ${c}`, `${xy(a * f, b * f)} = \\square`) : sys(`${xy(a, b)} = ${c}`, `${a * f}x + \\square y = ${c * f + k}`),
        antwort: zahl(un ? c * f : b * f),
        tipps: [un ? 'Bei unendlich vielen Lösungen beschreiben beide Gleichungen dieselbe Gerade.' : 'Bei keiner Lösung sind die Geraden parallel und verschieden.', 'Vergleiche die Zahlen vor x: Mit welchem Faktor entsteht II aus I?'],
        loesung: [[`I mal ${f}:`, `${xy(a * f, b * f)} = ${c * f}`], un ? ['Beide Gleichungen stimmen überein für', `\\square = ${c * f}`] : ['Gleiche linke Seiten, verschiedene rechte Seiten für', `\\square = ${b * f}`]],
      };
    },
    zahlenraetsel: (r) => {
      const y = r.int(3, 20);
      const x = y + r.int(1, 15);
      const f = r.int(2, 3);
      const gr = r.bool();
      const mal = f === 2 ? 'Doppelte' : 'Dreifache';
      return {
        params: { x, y, f, gr },
        text: `Zwei Zahlen haben zusammen die Summe ${x + y}. Addiert man zum ${mal}n der ersten Zahl die zweite, erhält man ${f * x + y}. Wie heißt die ${gr ? 'erste' : 'zweite'} Zahl?`,
        antwort: zahl(gr ? x : y),
        tipps: ['Nenne die Zahlen x und y und stelle zwei Gleichungen auf.', 'In beiden Gleichungen kommt y genau einmal vor. Subtrahiere sie.'],
        loesung: [['Gleichungssystem:', sys(`x + y = ${x + y}`, `${f}x + y = ${f * x + y}`)], ['II − I:', f === 2 ? `x = ${x}` : `${summe([f - 1, 'x'])} = ${(f - 1) * x} \\;\\Rightarrow\\; x = ${x}`], ['Einsetzen:', `y = ${x + y} - ${x} = ${y}`]],
      };
    },
  },
]);

/** Laplace-Ereignisse: Beschreibung, günstige und mögliche Ergebnisse. */
const EREIGNISSE = [
  ['Ein Würfel wird geworfen.', 'Es fällt eine gerade Zahl.', 3, 6],
  ['Ein Würfel wird geworfen.', 'Es fällt eine Zahl größer als 4.', 2, 6],
  ['Ein Würfel wird geworfen.', 'Es fällt eine Primzahl.', 3, 6],
  ['Ein Würfel wird geworfen.', 'Es fällt höchstens eine 5.', 5, 6],
  ['Aus Kugeln mit den Zahlen 1 bis 20 wird eine gezogen.', 'Die Zahl ist durch 5 teilbar.', 4, 20],
  ['Aus Kugeln mit den Zahlen 1 bis 20 wird eine gezogen.', 'Die Zahl ist eine Quadratzahl.', 4, 20],
  ['Aus Kugeln mit den Zahlen 1 bis 20 wird eine gezogen.', 'Die Zahl ist durch 3 teilbar.', 6, 20],
  ['Aus Kugeln mit den Zahlen 1 bis 20 wird eine gezogen.', 'Die Zahl ist einstellig.', 9, 20],
  ['Ein Glücksrad mit acht gleich großen Feldern von 1 bis 8 wird gedreht.', 'Die Zahl ist kleiner als 4.', 3, 8],
  ['Ein Glücksrad mit acht gleich großen Feldern von 1 bis 8 wird gedreht.', 'Die Zahl ist ungerade.', 4, 8],
  ['Eine Münze wird zweimal geworfen.', 'Es fällt genau einmal Zahl.', 2, 4],
  ['Eine Münze wird zweimal geworfen.', 'Es fällt mindestens einmal Zahl.', 3, 4],
  ['Eine Karte wird aus 32 Karten mit vier gleich häufigen Farben gezogen.', 'Es wird eine Herzkarte gezogen.', 8, 32],
  ['Eine Karte wird aus 32 Karten mit vier gleich häufigen Farben gezogen.', 'Es wird eines der vier Asse gezogen.', 4, 32],
] as const;

export const m09wkt01 = familie('M09-WKT-01', 'RS-M9-LB7', 9, [
  {
    laplace: (r) => {
      const i = r.int(0, EREIGNISSE.length - 1);
      const [v, e, g, m] = EREIGNISSE[i]!;
      return {
        params: { i },
        text: `${v} Bestimme die Wahrscheinlichkeit für „${e}“ als Bruch.`,
        antwort: bruchwert(g, m),
        tipps: ['Zähle zuerst alle möglichen Ergebnisse, dann die günstigen.', ['Laplace-Wahrscheinlichkeit:', 'P(E) = \\frac{\\text{Anzahl der günstigen Ergebnisse}}{\\text{Anzahl aller möglichen Ergebnisse}}']],
        loesung: [`Es gibt ${m} mögliche und ${g} günstige Ergebnisse.`, ['Wahrscheinlichkeit:', `P(E) = \\tfrac{${g}}{${m}}${ggt(g, m) > 1 ? ` = ${bruchTex(g, m)}` : ''}`]],
      };
    },
    'maechtigkeit-ergebnisraum': (r) => {
      const [a, b, art] = [r.int(2, 6), r.int(2, 8), r.pick(['gleich', 'zwei'] as const)];
      const f = ['', '', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht'];
      return {
        params: { a, b: art === 'gleich' ? a : b, art },
        text: art === 'gleich' ? `Ein Glücksrad mit ${f[a]} verschiedenen Feldern wird zweimal nacheinander gedreht. Die Reihenfolge wird beachtet. Wie viele Ergebnisse enthält der Ergebnisraum Ω?` : `Zuerst wird ein Glücksrad mit ${f[a]} verschiedenen Feldern gedreht, dann eines mit ${f[b]} verschiedenen Feldern. Wie viele Ergebnisse enthält der Ergebnisraum Ω?`,
        antwort: zahl(a * (art === 'gleich' ? a : b)),
        tipps: ['Zu jedem Ergebnis der ersten Drehung gehören alle Ergebnisse der zweiten.', 'Stelle dir ein Baumdiagramm vor und zähle die Enden der Äste.'],
        loesung: [['Zählprinzip:', `${a} \\cdot ${art === 'gleich' ? a : b} = ${a * (art === 'gleich' ? a : b)}`]],
      };
    },
  },
  {
    gegenereignis: (r) => {
      const d = r.pick([5, 6, 8, 10, 12, 20]);
      const n = r.int(1, d - 1);
      const was = r.pick(['ein Los gewinnt', 'das Glücksrad auf Rot stehen bleibt', 'eine Kugel blau ist', 'ein Freiwurf gelingt', 'es am Ausflugstag regnet'] as const);
      return {
        params: { n, d, was },
        text: `Die Wahrscheinlichkeit, dass ${was}, beträgt P(E). Berechne die Wahrscheinlichkeit des Gegenereignisses als Bruch.`,
        formel: `P(E) = \\tfrac{${n}}{${d}}`,
        antwort: bruchwert(d - n, d),
        tipps: ['Entweder tritt das Ereignis ein oder das Gegenereignis.', 'Beide Wahrscheinlichkeiten ergeben zusammen 1.'],
        loesung: [['Gegenereignis:', `1 - \\tfrac{${n}}{${d}} = \\tfrac{${d - n}}{${d}}${ggt(d - n, d) > 1 ? ` = ${bruchTex(d - n, d)}` : ''}`]],
      };
    },
    'laplace-experiment-erkennen': (r) => {
      const ja = ['eine Münze werfen', 'einen Spielwürfel werfen', 'aus gut gemischten, gleichen Kugeln eine ziehen', 'ein Glücksrad mit gleich großen Feldern drehen'];
      const nein = ['einen Reißnagel werfen', 'einen Kronkorken werfen', 'ein Glücksrad mit verschieden großen Feldern drehen', 'einen Baustein werfen', 'einen Elfmeter schießen', 'eine Streichholzschachtel werfen'];
      const [i, k, w] = [r.int(0, 3), r.int(0, 5), r.int(1, 2)];
      return {
        params: { i, k, w },
        text: 'Welcher Versuch ist ein Laplace-Experiment?',
        antwort: waehleText(ja[i]!, [0, 1, 2].map((n) => nein[(k + n * w) % 6]!)),
        tipps: ['Bei einem Laplace-Experiment sind alle Ergebnisse gleich wahrscheinlich.', 'Achte auf Form und Aufteilung: Sind alle Ausgänge gleichberechtigt?'],
        loesung: ['Nur bei einem Versuch sind alle Ergebnisse gleich wahrscheinlich.', `Laplace-Experiment: ${ja[i]}.`],
      };
    },
  },
  {
    'schaetzwert-nutzen': (r) => {
      const n = r.pick([200, 400, 500, 1000]);
      const p = 5 * r.int(3, 17);
      const m = 20 * r.int(2, 6);
      return {
        params: { n, p, m },
        text: `Ein Reißnagel wurde ${n}-mal geworfen und landete ${(n * p) / 100}-mal auf dem Kopf. Wie oft ist das bei ${m} weiteren Würfen ungefähr zu erwarten?`,
        antwort: zahl((m * p) / 100),
        tipps: ['Bei vielen Würfen ist die relative Häufigkeit ein guter Näherungswert für die Wahrscheinlichkeit.', 'Berechne zuerst die relative Häufigkeit und dann diesen Anteil von den weiteren Würfen.'],
        loesung: [['Relative Häufigkeit:', `\\tfrac{${(n * p) / 100}}{${n}} = ${p}\\,\\%`], ['Erwartete Anzahl:', `${m} \\cdot \\tfrac{${p}}{100} = ${(m * p) / 100}`]],
      };
    },
    'bester-schaetzwert': (r) => {
      const N0 = [20, 100, 2000] as const;
      const p = ziehe(r, (q) => [q.int(2, 9) * 10, q.int(30, 60), q.int(41, 58)], (w) => new Set(w).size === 3 && w[2] !== 50);
      const T = (q: number): string => `etwa ${q} %`;
      return {
        params: { p },
        text: `Ein Kronkorken wird in drei Serien geworfen. Er landet mit der offenen Seite oben: bei ${N0[0]} Würfen zu ${p[0]} %, bei ${N0[1]} Würfen zu ${p[1]} %, bei ${N0[2]} Würfen zu ${p[2]} %. Welcher Wert eignet sich am besten als Schätzwert für die Wahrscheinlichkeit?`,
        antwort: waehleText(T(p[2]!), [T(p[0]!), T(p[1]!), 'genau 50 %, da es zwei Seiten gibt']),
        tipps: ['Bei wenigen Würfen schwankt die relative Häufigkeit stark.', 'Je mehr Würfe, desto stabiler wird die relative Häufigkeit.'],
        loesung: ['Nach dem empirischen Gesetz der großen Zahlen ist die längste Serie am aussagekräftigsten.', `Bei ${N0[2]} Würfen beträgt die relative Häufigkeit ${p[2]} %.`],
      };
    },
    'fehlende-kugeln': (r) => {
      const [n, d] = r.pick([[1, 2], [1, 3], [1, 4], [2, 5], [3, 4], [2, 3], [3, 5]] as const);
      const k = r.int(2, 6);
      return {
        params: { n, d, k },
        text: `In einer Urne liegen ${n * k} rote und einige blaue Kugeln. Die Wahrscheinlichkeit für „Rot“ beträgt P(Rot). Wie viele blaue Kugeln sind es?`,
        formel: `P(\\text{Rot}) = \\tfrac{${n}}{${d}}`,
        antwort: zahl((d - n) * k),
        tipps: ['Berechne zuerst, wie viele Kugeln insgesamt in der Urne liegen.', 'Erweitere den Bruch so, dass im Zähler die Anzahl der roten Kugeln steht.'],
        loesung: [['Erweitern:', `\\tfrac{${n}}{${d}} = \\tfrac{${n * k}}{${d * k}}`], ['Blaue Kugeln:', `${d * k} - ${n * k} = ${(d - n) * k}`]],
      };
    },
  },
]);

export const m09wkt02 = familie('M09-WKT-02', 'RS-M9-LB7', 9, [
  {
    'gluecksrad-anteil': (r) => {
      const [w, n, d] = r.pick([[30, 1, 12], [36, 1, 10], [45, 1, 8], [60, 1, 6], [72, 1, 5], [90, 1, 4], [120, 1, 3], [135, 3, 8], [144, 2, 5], [180, 1, 2], [240, 2, 3]] as const);
      const f = r.pick(['rot', 'blau', 'grün', 'gelb'] as const);
      return {
        params: { w, f },
        text: `Der Winkel des Felds „${f}“ auf einem Glücksrad beträgt ${w}°. Mit welcher Wahrscheinlichkeit bleibt das Rad auf diesem Feld stehen? Gib einen Bruch an.`,
        antwort: bruchwert(n, d),
        tipps: ['Die Wahrscheinlichkeit entspricht dem Anteil am ganzen Kreis.', 'Teile den Winkel durch 360° und kürze.'],
        loesung: [['Anteil:', `\\tfrac{${w}}{360} = \\tfrac{${n}}{${d}}`]],
      };
    },
    'lostrommel-prozent': (r) => {
      const n = r.pick([20, 25, 50, 200, 500]);
      const p = r.int(1, 9) * (n === 25 ? 4 : n === 20 ? 5 : 2);
      return {
        params: { n, p },
        text: `In einer Lostrommel sind ${n} Lose, davon ${n * p === 100 ? 'ist 1 Los ein Gewinn' : `sind ${(n * p) / 100} Lose Gewinne`}. Mit wie viel Prozent Wahrscheinlichkeit ist das erste Los ein Gewinn?`,
        antwort: zahl(p),
        tipps: ['Jedes Los wird mit derselben Wahrscheinlichkeit gezogen.', 'Teile die Anzahl der Gewinne durch die Anzahl aller Lose und schreibe den Anteil in Prozent.'],
        loesung: [['Anteil:', `\\tfrac{${(n * p) / 100}}{${n}} = \\tfrac{${p}}{100} = ${p}\\,\\%`]],
      };
    },
  },
  {
    'anzahl-der-gewinne': (r) => {
      const [n, p, niete] = [20 * r.int(3, 20), 5 * r.int(1, 9), r.bool()];
      return {
        params: { n, p, niete },
        text: `In einer Lostrommel sind ${n} Lose. Die Wahrscheinlichkeit für einen Gewinn beträgt beim ersten Zug ${p} %. Wie viele ${niete ? 'Nieten' : 'Gewinne'} sind in der Trommel?`,
        antwort: zahl(niete ? (n * (100 - p)) / 100 : (n * p) / 100),
        tipps: ['Die Wahrscheinlichkeit gibt den Anteil der Gewinne an.', niete ? 'Bestimme zuerst den Anteil der Nieten.' : 'Berechne den Prozentwert zur Anzahl aller Lose.'],
        loesung: niete ? [['Anteil der Nieten:', `100\\,\\% - ${p}\\,\\% = ${100 - p}\\,\\%`], ['Anzahl:', `${n} \\cdot \\tfrac{${100 - p}}{100} = ${(n * (100 - p)) / 100}`]] : [['Anzahl:', `${n} \\cdot \\tfrac{${p}}{100} = ${(n * p) / 100}`]],
      };
    },
    'winkel-am-gluecksrad': (r) => {
      const p = 5 * r.int(1, 18);
      return {
        params: { p },
        text: `Ein Glücksrad soll mit einer Wahrscheinlichkeit von ${p} % auf „Gewinn“ stehen bleiben. Welchen Winkel muss das Gewinnfeld haben? Gib ihn in Grad an.`,
        antwort: zahl((360 * p) / 100),
        tipps: ['Das ganze Glücksrad hat 360°.', 'Berechne den Prozentwert von 360°.'],
        loesung: [['Winkel:', `360^\\circ \\cdot \\tfrac{${p}}{100} = ${(360 * p) / 100}^\\circ`]],
      };
    },
  },
  {
    'anteil-vom-anteil': (r) => {
      const n = 100 * r.int(1, 5);
      const [a, p, q] = [10 * r.int(2, 8), 10 * r.int(1, 9), 10 * r.int(1, 9)];
      const [g1, g2] = [(n * a * p) / 10000, (n * (100 - a) * q) / 10000];
      return {
        params: { n, a, p, q },
        text: `Von ${n} Losen sind ${a} % rot, die übrigen blau. ${p} % der roten und ${q} % der blauen Lose gewinnen. Wie viele Lose gewinnen insgesamt?`,
        antwort: zahl(g1 + g2),
        tipps: ['Berechne zuerst, wie viele rote und wie viele blaue Lose es gibt.', 'Berechne die Gewinne für jede Farbe einzeln. Die Prozentsätze haben verschiedene Grundwerte.'],
        loesung: [['Rote und blaue Lose:', `${(n * a) / 100} \\text{ und } ${(n * (100 - a)) / 100}`], ['Gewinne:', `${(n * a) / 100} \\cdot \\tfrac{${p}}{100} + ${(n * (100 - a)) / 100} \\cdot \\tfrac{${q}}{100} = ${g1} + ${g2}`], `Insgesamt gewinnen ${g1 + g2} Lose.`],
      };
    },
    'lose-hinzufuegen': (r) => {
      const [n, d] = r.pick([[1, 2], [1, 3], [1, 4], [1, 5]] as const);
      const g = r.int(3, 12);
      const alt = (d - n) * g - r.int(1, 2 * g > 9 ? 9 : 2);
      const nieten = Math.max(1, alt);
      return {
        params: { d, g, nieten },
        text: `In einer Trommel liegen ${g} Gewinne und ${nieten === 1 ? 'eine Niete' : `${nieten} Nieten`}. Wie viele Nieten müssen dazukommen, damit die Gewinnwahrscheinlichkeit beim ersten Zug P(Gewinn) beträgt?`,
        formel: `P(\\text{Gewinn}) = \\tfrac{${n}}{${d}}`,
        antwort: zahl(d * g - g - nieten),
        tipps: ['Die Anzahl der Gewinne bleibt gleich. Bestimme, wie viele Lose es am Ende insgesamt sein müssen.', 'Ziehe von dieser Anzahl alle Lose ab, die schon in der Trommel liegen.'],
        loesung: [['Lose am Ende:', `${g} \\cdot ${d} = ${d * g}`], ['Dazu kommen:', `${d * g} - ${g} - ${nieten} = ${d * g - g - nieten}`]],
      };
    },
  },
]);
