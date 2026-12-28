// Jahrgangsstufe 8, Funktionen, Häufigkeiten und Vierfeldertafel (GW8-20 bis GW8-28, EZ8-02, EZ8-03).
import { punkt, skizze } from '../zwHelpers';
import type { BaumdiagrammFigure, GeoSkizzeFigure, TabelleFigure } from '../../types';
import { bruchTex, bruchwert, familie, gekuerzt, ggt, kl, PKT, summe, ungleichNull, waehleFormel, waehleText, z, zahl } from './bau';

/** Ursprungsgerade oder allgemeine Gerade durch zwei Punkte im Koordinatensystem. */
export function geradeBild(p: readonly [string, number, number], q: readonly [string, number, number], weite = 6): GeoSkizzeFigure {
  return skizze({
    punkte: [punkt(p[0], p[1], p[2]), punkt(q[0], q[1], q[2])],
    linien: [{ von: p[0], bis: q[0], art: 'gerade', name: 'g', stil: 'normal' }],
    koordinaten: { xMin: -weite, xMax: weite, yMin: -weite, yMax: weite },
  });
}
const mx = (n: number, d: number): string => {
  const b = bruchTex(n, d);
  return `y = ${b === '1' ? '' : b === '-1' ? '-' : b}x`;
};
const tabelle = (kopf: string, xs: readonly (number | string)[], zeile: string, ys: readonly (number | string)[]): TabelleFigure => ({
  kind: 'tabelle',
  spalten: [kopf, ...xs.map((x) => (typeof x === 'number' ? z(x) : x))],
  zeilen: [[zeile, ...ys.map((y) => (typeof y === 'number' ? z(y) : y))]],
});
/** Steigungen als Dezimalzahl: Zähler, Nenner, KaTeX. */
const DEZIMAL = [[1, 2, '0{,}5'], [-1, 2, '-0{,}5'], [1, 4, '0{,}25'], [3, 4, '0{,}75'], [3, 2, '1{,}5'], [-3, 2, '-1{,}5'], [5, 2, '2{,}5'], [1, 5, '0{,}2'], [-2, 5, '-0{,}4']] as const;
const komma = (f: string): string => f.replace(/(\d)\.(\d)/g, '$1{,}$2');
/** Steigungen mit kleinen Zählern und Nennern. */
export const STEIGUNGEN = [[1, 2], [-1, 2], [2, 3], [-2, 3], [3, 2], [-3, 2], [1, 3], [-1, 3], [3, 4], [-3, 4], [4, 3], [-4, 3], [2, 1], [-2, 1], [3, 1], [-3, 1], [5, 2], [-5, 2]] as const;

export const m08fkt01 = familie('M08-FKT-01', 'RS-M8-LB5', 8, [
  {
    funktionswert: (r) => {
      const [a, t, x] = [r.pick([1, 2, 3, -1, -2]), ungleichNull(r, 9), r.pick([-5, -4, -3, -2, -1, 2, 3, 4])];
      const vor = a === 1 ? '' : a === -1 ? '-' : `${a} \\cdot `;
      return {
        params: { a, t, x },
        text: `Berechne den Funktionswert für x = ${z(x)}.`,
        formel: `y = ${summe([a, 'x^2'], [t, ''])}`,
        antwort: zahl(a * x * x + t),
        tipps: ['Setze die Zahl für x in die Gleichung ein. Negative Zahlen stehen dabei in Klammern.', 'Berechne zuerst das Quadrat, dann das Produkt und zuletzt die Summe.'],
        loesung: [['Einsetzen:', `y = ${vor}${kl(x)}^2 ${t < 0 ? '-' : '+'} ${Math.abs(t)}`], ['Ausrechnen:', `y = ${a * x * x} ${t < 0 ? '-' : '+'} ${Math.abs(t)} = ${a * x * x + t}`]],
      };
    },
    'funktion-erkennen': (r) => {
      const ok = r.bool();
      const xs = [r.int(1, 2), 3, r.int(4, 5), r.int(6, 8)];
      if (!ok) xs[2] = xs[1]!;
      const ys = [r.int(1, 9), r.int(1, 5), r.int(6, 9), r.int(1, 9)];
      const T = ['Ja, zu jedem x-Wert gehört genau ein y-Wert.', 'Nein, zu einem x-Wert gehören zwei verschiedene y-Werte.', 'Nein, ein y-Wert kommt doppelt vor.'];
      const w = ok ? T[0]! : T[1]!;
      return {
        params: { xs, ys },
        text: 'Stellt die Tabelle eine Funktion x ↦ y dar?',
        figur: tabelle('x', xs, 'y', ys),
        antwort: waehleText(w, T.filter((t) => t !== w)),
        tipps: ['Eine Funktion ordnet jedem x-Wert genau einen y-Wert zu.', 'Prüfe, ob ein x-Wert mehrfach mit verschiedenen y-Werten vorkommt.'],
        loesung: [ok ? 'Jeder x-Wert kommt nur einmal vor.' : `Der x-Wert 3 gehört zu ${ys[1]} und zu ${ys[2]}.`, w],
      };
    },
  },
  {
    'x-gesucht': (r) => {
      const [[n, d, m], t, k] = [r.pick(DEZIMAL), ungleichNull(r, 9), ungleichNull(r, 4)];
      const [x, y] = [d * k, n * k + t];
      const term = `${m}x ${t < 0 ? '-' : '+'} ${Math.abs(t)}`;
      return {
        params: { n, d, t, x },
        text: `Für welchen Wert von x hat die Funktion den Funktionswert ${z(y)}?`,
        formel: `y = ${term}`,
        antwort: zahl(x),
        tipps: ['Der Funktionswert ist der y-Wert. Setze ihn für y ein.', 'Löse die entstandene Gleichung nach x auf.'],
        loesung: [['Einsetzen:', `${y} = ${term}`], ['Umformen:', `${m}x = ${n * k}`], ['Lösung:', `x = ${x}`]],
      };
    },
    wertemenge: (r) => {
      const [xs, s, t] = [r.pick([[-2, -1, 0, 1], [-1, 0, 1, 2], [-2, 0, 2], [-3, -1, 1, 3], [-2, -1, 1, 2]]), r.pick([1, -1]), ungleichNull(r, 6)];
      const M = (v: readonly number[]): string => `W = \\{${[...new Set(v)].sort((a, b) => a - b).join('; ')}\\}`;
      const ys = xs.map((x) => s * x * x + t);
      return {
        params: { xs, s, t },
        text: 'Bestimme die Wertemenge der Funktion.',
        formel: `y = ${summe([s, 'x^2'], [t, ''])}, \\quad D = \\{${xs.join('; ')}\\}`,
        antwort: waehleFormel(M(ys), [M(xs.map((x) => s * x * Math.abs(x) + t)), M(xs.map((x) => -s * x * x + t)), M(xs)]),
        tipps: ['Setze jede Zahl der Definitionsmenge für x ein. Das Quadrat einer negativen Zahl ist positiv.', 'Gleiche Funktionswerte stehen in der Wertemenge nur einmal.'],
        loesung: [...xs.map((x, i): [string, string] => [`Für x = ${z(x)}:`, `y = ${s < 0 ? '-' : ''}${kl(x)}^2 ${t < 0 ? '-' : '+'} ${Math.abs(t)} = ${ys[i]}`]), ['Wertemenge:', M(ys)]],
      };
    },
  },
  {
    'vorschrift-zur-tabelle': (r) => {
      const quadratisch = r.bool();
      const [m, s, t] = [r.pick([0.5, -0.5, 1.5, -1.5, 2.5, -2.5]), r.pick([1, -1]), ungleichNull(r, 6)];
      const xs = [-2, 1, 2, 4];
      const lin = (a: number, b: number): string => komma(`y = ${summe([a, 'x'], [b, ''])}`);
      const quad = (a: number, b: number): string => komma(`y = ${summe([a, 'x^2'], [b, ''])}`);
      const f = (x: number): number => (quadratisch ? s * x * x + t : m * x + t);
      const w = quadratisch ? quad(s, t) : lin(m, t);
      // Je eine falsche Gleichung passt zu einem oder zwei Wertepaaren: Ein einzelner Vergleich genügt nicht.
      const falsch = quadratisch ? [lin(-s, t + 2 * s), quad(-s, t), quad(s, -t)] : [quad(1, m + t - 1), lin(-m, t), lin(m, -t)];
      const probe = (x: number): string => komma(`y = ${quadratisch ? `${s < 0 ? '-' : ''}${kl(x)}^2` : `${m} \\cdot ${kl(x)}`} ${t < 0 ? '-' : '+'} ${Math.abs(t)} = ${f(x)}`);
      return {
        params: { quadratisch, m: quadratisch ? s : m, t },
        text: 'Welche Funktionsgleichung passt zur Wertetabelle?',
        figur: tabelle('x', xs, 'y', xs.map((x) => z(f(x)).replace('.', ','))),
        antwort: waehleFormel(w, falsch),
        tipps: ['Setze ein Wertepaar in jede Gleichung ein und streiche, was nicht passt.', 'Ein einziges Wertepaar genügt nicht. Prüfe die übrigen Gleichungen mit weiteren Paaren.'],
        loesung: [['Probe mit x = 1:', probe(1)], ['Probe mit x = −2:', probe(-2)], ['Probe mit x = 4:', probe(4)], ['Alle Wertepaare passen zu:', w]],
      };
    },
    'indirekte-zuordnung': (r) => {
      const k = r.pick([-1, 1]) * r.pick([12, 18, 20, 24, 30, 36, 40, 48, 60]);
      const teiler = [2, 3, 4, 5, 6, 8, 10, 12].filter((t) => k % t === 0);
      const p = r.pick([-1, 1]) * r.pick(teiler);
      const q = r.pick([-1, 1]) * r.pick(teiler.filter((t) => t !== Math.abs(p)));
      return {
        params: { k, p, q },
        text: 'Die Punkte P und Q liegen auf dem Graphen der Funktion (x ≠ 0). Berechne die y-Koordinate von Q.',
        formel: `y = \\frac{k}{x}, \\quad ${PKT('P', p, k / p)}, \\quad ${PKT('Q', q, 'y')}`,
        antwort: zahl(k / q),
        tipps: ['Bestimme zuerst k mit den Koordinaten von P.', 'Bei jedem Punkt des Graphen hat das Produkt aus x und y denselben Wert k.'],
        loesung: [['k berechnen:', `k = ${kl(p)} \\cdot ${kl(k / p)} = ${k}`], ['Einsetzen:', `y = ${kl(k)} : ${kl(q)} = ${k / q}`]],
      };
    },
  },
]);

/** Gitterpunkt auf y = (n/d)·x im sichtbaren Bereich. */
const aufGerade = (n: number, d: number): [number, number] => [d, n];

export const m08ger01 = familie('M08-GER-01', 'RS-M8-LB5', 8, [
  {
    nullstelle: (r) => {
      const [m, x] = [r.pick([-5, -4, -3, -2, 2, 3, 4, 5]), ungleichNull(r, 8)];
      return {
        params: { m, x },
        text: 'Berechne die Nullstelle der Funktion.',
        formel: `y = ${summe([m, 'x'], [-m * x, ''])}`,
        antwort: zahl(x),
        tipps: ['An der Nullstelle schneidet der Graph die x-Achse. Dort ist y = 0.', 'Setze 0 für y ein und löse die Gleichung.'],
        loesung: [['y = 0 setzen:', `0 = ${summe([m, 'x'], [-m * x, ''])}`], ['Umformen:', `${m}x = ${m * x}`], ['Nullstelle:', `x = ${x}`]],
      };
    },
    'steigung-ablesen': (r) => {
      const [n, d] = r.pick(STEIGUNGEN);
      const [x, y] = aufGerade(n, d);
      return {
        params: { n, d },
        text: 'Die Gerade g verläuft durch den Ursprung und den Punkt P. Bestimme ihre Steigung m.',
        figur: geradeBild(['P', x, y], ['O', 0, 0]),
        antwort: bruchwert(n, d),
        tipps: ['Zeichne in Gedanken ein Steigungsdreieck vom Ursprung zum Punkt P.', ['Steigung:', 'm = \\frac{y\\text{-Unterschied}}{x\\text{-Unterschied}}']],
        loesung: [['Ablesen:', PKT('P', x, y)], ['Steigung:', `m = ${d === 1 ? `${n} : 1 = ${n}` : bruchTex(n, d)}`]],
      };
    },
  },
  {
    'steigung-aus-punkt': (r) => {
      const [n, d] = r.pick(STEIGUNGEN);
      const k = r.pick([-3, -2, 2, 3, 4]);
      return {
        params: { n, d, k },
        text: 'Eine Ursprungsgerade y = m · x verläuft durch den Punkt P. Berechne m.',
        formel: PKT('P', d * k, n * k),
        antwort: bruchwert(n, d),
        tipps: ['Setze die Koordinaten von P in die Gleichung y = m · x ein.', 'Dividiere die y-Koordinate durch die x-Koordinate und kürze.'],
        loesung: [['Einsetzen:', `${n * k} = m \\cdot ${kl(d * k)}`], ['Steigung:', `m = ${n * k} : ${kl(d * k)} = ${bruchTex(n, d)}`]],
      };
    },
    'gleichung-zum-graphen': (r) => {
      const [n, d] = r.pick(STEIGUNGEN);
      const [x, y] = aufGerade(n, d);
      return {
        params: { n, d },
        text: 'Welche Gleichung gehört zur Ursprungsgeraden g?',
        figur: geradeBild(['P', x, y], ['O', 0, 0]),
        antwort: waehleFormel(mx(n, d), [mx(-n, d), mx(d * Math.sign(n), Math.abs(n)), mx(-d * Math.sign(n), Math.abs(n)), mx(n + 2 * d, d)]),
        tipps: ['Prüfe zuerst, ob die Gerade steigt oder fällt.', 'Lies den Punkt P ab und bestimme die Steigung als y-Wert geteilt durch x-Wert.'],
        loesung: [['Punkt ablesen:', PKT('P', x, y)], ['Gleichung:', mx(n, d)]],
      };
    },
    'gleichung-zur-tabelle': (r) => {
      const [n, d] = r.pick(STEIGUNGEN);
      const xs = [-2 * d, -d, d, 3 * d];
      return {
        params: { n, d },
        text: 'Welche Gleichung passt zur Wertetabelle?',
        figur: tabelle('x', xs, 'y', xs.map((x) => (x * n) / d)),
        antwort: waehleFormel(mx(n, d), [mx(-n, d), mx(d * Math.sign(n), Math.abs(n)), mx(-d * Math.sign(n), Math.abs(n)), mx(n + 2 * d, d)]),
        tipps: ['Dividiere bei einem Wertepaar y durch x.', 'Der Quotient ist bei jedem Wertepaar gleich. Er ist die Steigung.'],
        loesung: [['Quotient:', `m = ${n} : ${d} = ${bruchTex(n, d)}`.replace(/= (-?\d+) : 1 = .*/, '= $1')], ['Gleichung:', mx(n, d)]],
      };
    },
  },
  {
    orthogonal: (r) => {
      const [n, d] = r.pick(STEIGUNGEN);
      const k = r.pick([-3, -2, 2, 3, 4]);
      return {
        params: { n, d, k },
        text: 'Die Ursprungsgerade g verläuft durch den Punkt P. Die Ursprungsgerade h steht senkrecht auf g. Berechne die Steigung von h.',
        formel: PKT('P', d * k, n * k),
        antwort: bruchwert(-d * Math.sign(n), Math.abs(n)),
        tipps: ['Berechne zuerst die Steigung von g aus den Koordinaten von P.', ['Für senkrechte Geraden gilt:', 'm_1 \\cdot m_2 = -1']],
        loesung: [['Steigung von g:', `m_1 = ${kl(n * k)} : ${kl(d * k)} = ${bruchTex(n, d)}`], ['Steigung von h:', `m_2 = ${bruchTex(-d, n)}`]],
      };
    },
    'fehlende-koordinate': (r) => {
      const [n, d] = r.pick(STEIGUNGEN);
      const [k, l] = [r.pick([-2, -1, 1, 2]), r.pick([-4, -3, 3, 4, 5])];
      return {
        params: { n, d, k, l },
        text: 'Die Punkte P und Q liegen auf derselben Ursprungsgeraden. Berechne die y-Koordinate von Q.',
        formel: `${PKT('P', d * k, n * k)}, \\quad ${PKT('Q', d * l, 'y')}`,
        antwort: zahl(n * l),
        tipps: ['Bestimme zuerst die Steigung der Geraden mit dem Punkt P.', 'Setze dann die x-Koordinate von Q in y = m · x ein.'],
        loesung: [['Steigung:', `m = ${n * k} : ${kl(d * k)} = ${bruchTex(n, d)}`], ['Einsetzen:', `y = ${bruchTex(n, d)} \\cdot ${kl(d * l)} = ${n * l}`]],
      };
    },
  },
]);

interface Tafel {
  readonly thema: string;
  readonly a: string;
  readonly na: string;
  readonly b: string;
  readonly nb: string;
}
const TAFELN: readonly Tafel[] = [
  { thema: 'Besucherinnen und Besucher einer Burg', a: 'mit Führung', na: 'ohne Führung', b: 'Kinder', nb: 'Erwachsene' },
  { thema: 'Fahrgäste einer Seilbahn', a: 'mit Rucksack', na: 'ohne Rucksack', b: 'Bergfahrt', nb: 'Talfahrt' },
  { thema: 'Mitglieder eines Sportvereins', a: 'Fußball', na: 'kein Fußball', b: 'unter 18', nb: 'ab 18' },
  { thema: 'Lose einer Lostrommel', a: 'rot', na: 'blau', b: 'Gewinn', nb: 'Niete' },
  { thema: 'Fahrräder an einer Schule', a: 'mit Licht', na: 'ohne Licht', b: 'Helm dabei', nb: 'kein Helm' },
];
const tafelBild = (t: Tafel, v: readonly (number | null)[]): TabelleFigure => {
  const s = (i: number): string => (v[i] === null ? '' : String(v[i]));
  return {
    kind: 'tabelle',
    spalten: ['', t.a, t.na, 'gesamt'],
    zeilen: [[t.b, s(0), s(1), s(2)], [t.nb, s(3), s(4), s(5)], ['gesamt', s(6), s(7), s(8)]],
  };
};
/** Alle neun Werte einer Tafel; `zeile` legt die beiden Felder der zweiten Zeile fest. */
const tafelWerte = (r: { int(a: number, b: number): number }, zeile?: readonly [number, number]): number[] => {
  const [p, q] = [r.int(5, 40), r.int(5, 40)];
  const [s, u] = zeile ?? [r.int(5, 40), r.int(5, 40)];
  return [p, q, p + q, s, u, s + u, p + s, q + u, p + q + s + u];
};

const ERGEBNISSE = [
  ['Ein Würfel wird einmal geworfen.', 'Es fällt eine gerade Zahl.', 'Es fällt die 4.'],
  ['Ein Würfel wird einmal geworfen.', 'Die Zahl ist größer als 3.', 'Es fällt die 6.'],
  ['Eine Münze wird zweimal geworfen.', 'Mindestens einmal fällt Zahl.', 'Zuerst fällt Kopf, dann Zahl.'],
  ['Aus den Kugeln 1 bis 10 wird eine gezogen.', 'Die Zahl ist durch 3 teilbar.', 'Es wird die 7 gezogen.'],
  ['Ein Glücksrad mit den Feldern 1 bis 8 wird gedreht.', 'Die Zahl ist ungerade.', 'Das Rad bleibt auf der 5 stehen.'],
  ['Aus den Buchstaben A, B, C, D, E wird einer gezogen.', 'Es wird ein Vokal gezogen.', 'Es wird das C gezogen.'],
  ['Zwei verschiedenfarbige Würfel werden geworfen.', 'Die Augensumme ist 3.', 'Die Augensumme ist 12.'],
  ['Aus den Karten 1 bis 12 wird eine gezogen.', 'Die Zahl ist eine Primzahl.', 'Die Zahl ist durch 7 teilbar.'],
  ['Ein Würfel wird einmal geworfen.', 'Die Zahl ist ein Teiler von 6.', 'Die Zahl ist durch 5 teilbar.'],
] as const;

export const m08dat01 = familie('M08-DAT-01', 'RS-M8-LB6', 8, [
  {
    'tafel-ergaenzen': (r) => {
      const t = r.pick(TAFELN);
      const w = tafelWerte(r);
      // Gegeben: Feld a∧b, Summe b, Summe a, Gesamtzahl; gesucht: na∧nb.
      const v = w.map((n, k): number | null => ([0, 2, 6, 8].includes(k) ? n : null));
      return {
        params: { thema: t.thema, w },
        text: `Die Vierfeldertafel zeigt: ${t.thema}. Ergänze sie. Welche Zahl gehört in das Feld „${t.nb} und ${t.na}“?`,
        figur: tafelBild(t, v),
        antwort: zahl(w[4]!),
        tipps: ['Bestimme zuerst ein Feld, zu dem in der Zeile oder Spalte zwei Zahlen bekannt sind.', `Berechne zuerst „${t.nb} gesamt“ und „${t.nb} und ${t.a}“.`],
        loesung: [[`${t.nb} gesamt:`, `${w[8]} - ${w[2]} = ${w[5]}`], [`${t.nb} und ${t.a}:`, `${w[6]} - ${w[0]} = ${w[3]}`], [`${t.nb} und ${t.na}:`, `${w[5]} - ${w[3]} = ${w[4]}`]],
      };
    },
    'ergebnis-oder-ereignis': (r) => {
      const i = r.int(0, ERGEBNISSE.length - 1);
      const [v, mehr, eins] = ERGEBNISSE[i]!;
      const f = r.bool();
      const T = ['Es besteht aus genau einem Ergebnis.', 'Es fasst mehrere Ergebnisse zusammen.', 'Es ist kein Ereignis dieses Zufallsexperiments.'];
      const w = f ? T[1]! : T[0]!;
      return {
        params: { i, f },
        text: `${v} Betrachtet wird: „${f ? mehr : eins}“ Was gilt für dieses Ereignis?`,
        antwort: waehleText(w, T.filter((t) => t !== w)),
        tipps: ['Ein Ergebnis ist genau ein möglicher Ausgang des Zufallsexperiments.', 'Schreibe alle Ausgänge auf, die zur Beschreibung passen, und zähle sie.'],
        loesung: [f ? 'Zur Beschreibung passen mehrere Ausgänge.' : 'Zur Beschreibung passt genau ein Ausgang.', w],
      };
    },
  },
  {
    'tafel-anteil': (r) => {
      const t = r.pick(TAFELN);
      const n = r.pick([20, 25, 40, 50]);
      const u = n === 40 ? 2 * r.int(3, 17) : r.int(4, n - 4);
      const w = tafelWerte(r, [n - u, u]);
      const v = w.map((m, k): number | null => ([0, 2, 3, 8].includes(k) ? m : null));
      const p = (u * 100) / n;
      return {
        params: { thema: t.thema, w },
        text: `Die Vierfeldertafel zeigt: ${t.thema}. Betrachte nur die Zeile „${t.nb}“. Wie groß ist dort die relative Häufigkeit von „${t.na}“ in Prozent?`,
        figur: tafelBild(t, v),
        antwort: zahl(p),
        tipps: [`Berechne zuerst „${t.nb} gesamt“ und „${t.nb} und ${t.na}“.`, `Das Ganze ist hier nur die Zeile „${t.nb}“, nicht die Gesamtzahl.`],
        loesung: [[`${t.nb} gesamt:`, `${w[8]} - ${w[2]} = ${w[5]}`], [`${t.nb} und ${t.na}:`, `${w[5]} - ${w[3]} = ${w[4]}`], ['Relative Häufigkeit:', `\\tfrac{${u}}{${n}} = ${p}\\,\\%`]],
      };
    },
    'baum-mit-haeufigkeiten': (r) => {
      const t = r.pick(TAFELN);
      const w = tafelWerte(r);
      const ast = (text: string, kinder: BaumdiagrammFigure['aeste'] = []) => ({ text, kinder });
      return {
        params: { thema: t.thema, w },
        text: `Das Baumdiagramm zeigt absolute Häufigkeiten für ${w[8]} ${t.thema}. Berechne die relative Häufigkeit am Ast von „${t.nb}“ zu „${t.na}“. Gib sie als Bruch an.`,
        figur: { kind: 'baumdiagramm', stufen: ['1. Merkmal', '2. Merkmal'], aeste: [ast(`${t.b}: ${w[2]}`, [ast(`${t.a}: ${w[0]}`), ast(`${t.na}: ${w[1]}`)]), ast(`${t.nb}: ?`, [ast(`${t.a}: ${w[3]}`), ast(`${t.na}: ?`)])] },
        antwort: bruchwert(w[4]!, w[5]!),
        tipps: [`Berechne zuerst die absoluten Häufigkeiten bei „${t.nb}“ und bei „${t.na}“.`, `Das Ganze ist hier „${t.nb}“, nicht die Gesamtzahl.`],
        loesung: [[`${t.nb}:`, `${w[8]} - ${w[2]} = ${w[5]}`], [`${t.nb} und ${t.na}:`, `${w[5]} - ${w[3]} = ${w[4]}`], ['Relative Häufigkeit:', gekuerzt(w[4]!, w[5]!)]],
      };
    },
  },
  {
    'tafel-aus-text': (r) => {
      const t = r.pick(TAFELN);
      const w = tafelWerte(r);
      return {
        params: { thema: t.thema, w },
        text: `${t.thema}: Insgesamt sind es ${w[8]}. Davon gehören ${w[2]} zu „${t.b}“ und ${w[6]} zu „${t.a}“. Beides trifft auf ${w[0]} zu. Auf wie viele trifft weder „${t.b}“ noch „${t.a}“ zu?`,
        antwort: zahl(w[4]!),
        tipps: ['Lege eine Vierfeldertafel an und trage die vier Zahlen ein.', 'Wer zu beiden Gruppen gehört, darf nicht doppelt abgezogen werden.'],
        loesung: [['Mindestens eines trifft zu:', `${w[2]} + ${w[6]} - ${w[0]} = ${w[2]! + w[3]!}`], ['Keines trifft zu:', `${w[8]} - ${w[2]! + w[3]!} = ${w[4]}`]],
      };
    },
    gewinnchance: (r) => {
      // Der Stand mit mehr Gewinnen hat nicht den größeren Anteil.
      const [viel, p, wenig, q] = r.pick([[80, 45, 50, 60], [200, 35, 60, 45], [120, 25, 40, 55], [150, 30, 50, 38], [75, 40, 25, 64], [250, 24, 80, 35], [60, 55, 40, 65], [125, 32, 50, 44], [80, 45, 40, 45], [150, 30, 60, 30]] as const);
      const tausch = r.bool();
      const [n1, q1, n2, q2] = tausch ? [wenig, q, viel, p] : [viel, p, wenig, q];
      const [g1, g2] = [(n1 * q1) / 100, (n2 * q2) / 100];
      const w = q1 > q2 ? 0 : q2 > q1 ? 1 : 2;
      const T = ['An Stand A, denn die relative Häufigkeit der Gewinne ist dort größer.', 'An Stand B, denn die relative Häufigkeit der Gewinne ist dort größer.', 'An beiden Ständen gleich, denn die relativen Häufigkeiten sind gleich.'];
      return {
        params: { n1, g1, n2, g2 },
        text: `An Stand A gab es bei ${n1} Spielen ${g1} Gewinne, an Stand B bei ${n2} Spielen ${g2} Gewinne. Wo schätzt du die Gewinnchance höher ein?`,
        antwort: waehleText(T[w]!, T.filter((_t, i) => i !== w)),
        tipps: ['Vergleiche nicht die Anzahl der Gewinne, sondern ihren Anteil.', 'Berechne für jeden Stand: Anzahl der Gewinne geteilt durch Anzahl der Spiele.'],
        loesung: [['Stand A:', `\\tfrac{${g1}}{${n1}} = ${q1}\\,\\%`], ['Stand B:', `\\tfrac{${g2}}{${n2}} = ${q2}\\,\\%`], T[w]!],
      };
    },
  },
]);

const VERSUCHE = ['Würfe mit einem Reißnagel, bei denen er auf dem Kopf landet', 'Drehungen eines Glücksrads, bei denen Rot erscheint', 'Freiwürfe, die im Korb landen', 'Lose, die gewinnen', 'Würfe mit einem Kronkorken, bei denen er offen liegen bleibt'] as const;

const AUGEN = [
  ['Es fällt eine gerade Zahl.', [2, 4, 6]],
  ['Es fällt höchstens die 2.', [1, 2]],
  ['Es fällt mindestens die 5.', [5, 6]],
  ['Es fällt eine Primzahl.', [2, 3, 5]],
  ['Die Zahl ist durch 3 teilbar.', [3, 6]],
] as const;

export const m08hfk01 = familie('M08-HFK-01', 'RS-M8-LB6', 8, [
  {
    'relativ-als-bruch': (r) => {
      const [ereignis, augen] = r.pick(AUGEN);
      const h = [1, 2, 3, 4, 5, 6].map(() => r.int(3, 12));
      const n = h.reduce((a, b) => a + b, 0);
      const k = augen.reduce((a, b) => a + h[b - 1]!, 0);
      return {
        params: { h, ereignis },
        text: `Die Tabelle zeigt, wie oft jede Augenzahl beim Würfeln gefallen ist. Berechne die relative Häufigkeit des Ereignisses „${ereignis}“ Gib sie als Bruch an.`,
        figur: tabelle('Augenzahl', [1, 2, 3, 4, 5, 6], 'Anzahl', h),
        antwort: bruchwert(k, n),
        tipps: ['Welche Augenzahlen gehören zum Ereignis? Addiere ihre Anzahlen.', 'Teile diese absolute Häufigkeit durch die Anzahl aller Würfe.'],
        loesung: [['Absolute Häufigkeit:', `${augen.map((a) => h[a - 1]).join(' + ')} = ${k}`], ['Alle Würfe:', `${h.join(' + ')} = ${n}`], ['Relative Häufigkeit:', gekuerzt(k, n)]],
      };
    },
    'relativ-in-prozent': (r) => {
      const n = r.pick([20, 25, 50]);
      const m = Math.floor(n / 4);
      const [a, b, c] = [r.int(2, m), r.int(2, m), r.int(2, m)];
      const h = [a, b, c, n - a - b - c];
      const F = ['Rot', 'Blau', 'Gelb', 'Grün'];
      const [i, j] = r.pick([[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]] as const);
      const k = h[i]! + h[j]!;
      return {
        params: { h, i, j },
        text: `Die Tabelle zeigt, wie oft ein Glücksrad auf jeder Farbe stehen geblieben ist. Berechne die relative Häufigkeit des Ereignisses „${F[i]} oder ${F[j]}“ in Prozent.`,
        figur: tabelle('Farbe', F, 'Anzahl', h),
        antwort: zahl((k * 100) / n),
        tipps: ['Addiere die Anzahlen der beiden Farben und die Anzahlen aller Farben.', 'Schreibe den Anteil als Bruch und erweitere ihn auf den Nenner 100.'],
        loesung: [['Absolute Häufigkeit:', `${h[i]} + ${h[j]} = ${k}`], ['Alle Drehungen:', `${h.join(' + ')} = ${n}`], ['Relative Häufigkeit:', `\\tfrac{${k}}{${n}} = \\tfrac{${(k * 100) / n}}{100} = ${(k * 100) / n}\\,\\%`]],
      };
    },
  },
  {
    'absolut-aus-prozent': (r) => {
      const [n, p, v] = [20 * r.int(2, 15), 5 * r.pick([2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18]), r.pick(VERSUCHE)];
      return {
        params: { n, p, v },
        text: `Gezählt werden ${v}. Bei ${n} Versuchen beträgt die relative Häufigkeit ${p} %. Bei wie vielen Versuchen war das nicht der Fall?`,
        antwort: zahl((n * (100 - p)) / 100),
        tipps: ['Beide Anteile ergeben zusammen 100 %.', 'Berechne den gesuchten Anteil und dann den Prozentwert zur Anzahl der Versuche.'],
        loesung: [['Anteil der übrigen Versuche:', `100\\,\\% - ${p}\\,\\% = ${100 - p}\\,\\%`], ['Absolute Häufigkeit:', `${n} \\cdot \\tfrac{${100 - p}}{100} = ${(n * (100 - p)) / 100}`]],
      };
    },
    gegenanteil: (r) => {
      const n = r.pick([20, 25, 50]);
      const [a, b] = [r.int(3, Math.floor(n / 3)), r.int(3, Math.floor(n / 3))];
      return {
        params: { n, a, b },
        text: `Ein Glücksrad mit den Farben Rot, Blau und Gelb wird ${n}-mal gedreht. Rot erscheint ${a}-mal, Blau ${b}-mal. Wie groß ist die relative Häufigkeit von Gelb in Prozent?`,
        antwort: zahl(((n - a - b) * 100) / n),
        tipps: ['Berechne zuerst, wie oft Gelb erscheint.', 'Teile diese Anzahl durch die Anzahl aller Drehungen und wandle in Prozent um.'],
        loesung: [['Anzahl Gelb:', `${n} - ${a} - ${b} = ${n - a - b}`], ['Relative Häufigkeit:', `\\tfrac{${n - a - b}}{${n}} = ${((n - a - b) * 100) / n}\\,\\%`]],
      };
    },
  },
  {
    'gesamtzahl-gesucht': (r) => {
      const [p, k] = [r.pick([5, 10, 15, 20, 25, 30, 40, 60, 75]), r.int(2, 9)];
      const g = ggt(p, 100);
      const [h, n] = [(p / g) * k * 2, (100 / g) * k * 2];
      const v = r.pick(VERSUCHE);
      return {
        params: { p, n, v },
        text: `Gezählt werden ${v}. Das ist ${h}-mal der Fall, die relative Häufigkeit beträgt ${p} %. Wie viele Versuche waren es insgesamt?`,
        antwort: zahl(n),
        tipps: ['Gesucht ist das Ganze, also der Grundwert.', 'Berechne zuerst, wie viele Versuche 1 % oder 5 % entsprechen.'],
        loesung: [['Gleichung:', `\\tfrac{${h}}{n} = \\tfrac{${p}}{100}`], ['Auflösen:', `n = ${h} \\cdot 100 : ${p} = ${n}`]],
      };
    },
    'zwei-serien': (r) => {
      const [n, m] = r.pick([[20, 30], [30, 20], [40, 60], [60, 40], [30, 70], [70, 30], [20, 80], [80, 20]] as const);
      const p = 10 * r.int(2, 9);
      const q = r.pick([20, 30, 40, 50, 60, 70, 80, 90].filter((k) => k !== p));
      const [h, k, g] = [(n * p) / 100, (m * q) / 100, n + m];
      const e = ((h + k) * 100) / g;
      return {
        params: { n, p, m, q },
        text: `In einer ersten Serie gelingen ${p} % von ${n} Würfen, in einer zweiten ${q} % von ${m} Würfen. Wie groß ist die relative Häufigkeit der gelungenen Würfe für beide Serien zusammen? Gib sie in Prozent an.`,
        antwort: zahl(e),
        tipps: ['Berechne für jede Serie zuerst die Anzahl der gelungenen Würfe.', 'Teile alle gelungenen Würfe durch alle Würfe. Der Mittelwert der beiden Prozentsätze ist falsch, weil die Serien verschieden lang sind.'],
        loesung: [['Gelungene Würfe:', `${h} + ${k} = ${h + k}`], ['Alle Würfe:', `${n} + ${m} = ${g}`], ['Relative Häufigkeit:', `\\tfrac{${h + k}}{${g}} = ${e}\\,\\%`]],
      };
    },
  },
]);
