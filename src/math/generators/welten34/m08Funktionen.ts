// Jahrgangsstufe 8, Funktionen, Häufigkeiten und Vierfeldertafel (GW8-20 bis GW8-28, EZ8-02, EZ8-03).
import { punkt, skizze } from '../zwHelpers';
import type { GeoSkizzeFigure, TabelleFigure } from '../../types';
import { bruchTex, bruchwert, familie, ggt, kl, PKT, summe, ungleichNull, waehleFormel, waehleText, z, zahl } from './bau';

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
/** Steigungen mit kleinen Zählern und Nennern. */
export const STEIGUNGEN = [[1, 2], [-1, 2], [2, 3], [-2, 3], [3, 2], [-3, 2], [1, 3], [-1, 3], [3, 4], [-3, 4], [4, 3], [-4, 3], [2, 1], [-2, 1], [3, 1], [-3, 1], [5, 2], [-5, 2]] as const;

export const m08fkt01 = familie('M08-FKT-01', 'RS-M8-LB5', 8, [
  {
    funktionswert: (r) => {
      const [m, t, x] = [ungleichNull(r, 6), ungleichNull(r, 9), ungleichNull(r, 6)];
      return {
        params: { m, t, x },
        text: `Berechne den Funktionswert für x = ${z(x)}.`,
        formel: `y = ${summe([m, 'x'], [t, ''])}`,
        antwort: zahl(m * x + t),
        tipps: ['Setze die Zahl für x in die Gleichung ein.', 'Setze negative Zahlen beim Einsetzen in Klammern und rechne Punkt vor Strich.'],
        loesung: [['Einsetzen:', `y = ${m} \\cdot ${kl(x)} ${t < 0 ? '-' : '+'} ${Math.abs(t)}`], ['Ausrechnen:', `y = ${m * x + t}`]],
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
      const [m, t, x] = [r.pick([-5, -4, -3, -2, 2, 3, 4, 5]), ungleichNull(r, 9), ungleichNull(r, 8)];
      const y = m * x + t;
      return {
        params: { m, t, x },
        text: `Für welchen Wert von x hat die Funktion den Funktionswert ${z(y)}?`,
        formel: `y = ${summe([m, 'x'], [t, ''])}`,
        antwort: zahl(x),
        tipps: ['Der Funktionswert ist der y-Wert. Setze ihn für y ein.', 'Löse die entstandene Gleichung nach x auf.'],
        loesung: [['Einsetzen:', `${y} = ${summe([m, 'x'], [t, ''])}`], ['Umformen:', `${m}x = ${y - t}`], ['Lösung:', `x = ${x}`]],
      };
    },
    wertemenge: (r) => {
      const [a, m, t] = [r.int(0, 3), r.int(2, 5), r.int(1, 6)];
      const xs = [a, a + 1, a + 2];
      const M = (v: readonly number[]): string => `W = \\{${v.join('; ')}\\}`;
      const ys = xs.map((x) => m * x + t);
      return {
        params: { a, m, t },
        text: 'Bestimme die Wertemenge der Funktion.',
        formel: `y = ${summe([m, 'x'], [t, ''])}, \\quad D = \\{${xs.join('; ')}\\}`,
        antwort: waehleFormel(M(ys), [M(xs), M(xs.map((x) => m * x)), M(ys.map((y) => y + m))]),
        tipps: ['Die Wertemenge enthält alle Funktionswerte.', 'Setze jede Zahl der Definitionsmenge für x ein.'],
        loesung: [...xs.map((x, i): [string, string] => [`Für x = ${x}:`, `y = ${m} \\cdot ${x} + ${t} = ${ys[i]}`]), ['Wertemenge:', M(ys)]],
      };
    },
  },
  {
    'vorschrift-zur-tabelle': (r) => {
      const [m, t] = [ungleichNull(r, 5), ungleichNull(r, 6)];
      const xs = [-2, 0, 1, 3];
      const f = (a: number, b: number): string => `y = ${summe([a, 'x'], [b, ''])}`;
      return {
        params: { m, t },
        text: 'Welche Funktionsgleichung passt zur Wertetabelle?',
        figur: tabelle('x', xs, 'y', xs.map((x) => m * x + t)),
        antwort: waehleFormel(f(m, t), [f(t === m ? -m : t, m === t ? t : m), f(-m, t), f(m, -t)]),
        tipps: ['Betrachte zuerst den y-Wert für x = 0.', 'Prüfe die Gleichung danach mit einem zweiten Wertepaar.'],
        loesung: [['Für x = 0 gilt:', `y = ${t}`], ['Für x = 1 gilt:', `y = ${m + t}`], ['Beide Wertepaare passen zu:', f(m, t)]],
      };
    },
    'indirekte-zuordnung': (r) => {
      const k = r.pick([12, 18, 20, 24, 30, 36, 40, 48, 60]);
      const x = r.pick([2, 3, 4, 5, 6, 8, 10].filter((t) => k % t === 0));
      const rueck = r.bool();
      return {
        params: { k, x, rueck },
        text: rueck ? `Für welchen Wert von x hat die Funktion den Funktionswert ${k / x}?` : `Berechne den Funktionswert für x = −${x}.`,
        formel: `y = \\frac{${k}}{x}, \\quad D = \\mathbb{Q} \\setminus \\{0\\}`,
        antwort: zahl(rueck ? x : -k / x),
        tipps: ['Setze den bekannten Wert in die Gleichung ein.', rueck ? 'Multipliziere mit x und löse die Gleichung.' : 'Achte beim Dividieren auf das Vorzeichen.'],
        loesung: rueck ? [['Einsetzen:', `${k / x} = \\frac{${k}}{x}`], ['Mit x multiplizieren und dividieren:', `x = ${k} : ${k / x} = ${x}`]] : [['Einsetzen:', `y = ${k} : (-${x}) = ${-k / x}`]],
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
      return {
        params: { n, d },
        text: 'Die Ursprungsgerade h steht senkrecht auf g. Bestimme die Steigung von h.',
        formel: `g{:}\\ ${mx(n, d)}`,
        antwort: bruchwert(-d * Math.sign(n), Math.abs(n)),
        tipps: [['Für senkrechte Geraden gilt:', 'm_1 \\cdot m_2 = -1'], 'Bilde den Kehrbruch der Steigung und ändere das Vorzeichen.'],
        loesung: [['Steigung von g:', `m_1 = ${bruchTex(n, d)}`], ['Steigung von h:', `m_2 = ${bruchTex(-d, n)}`]],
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
const tafelWerte = (r: { int(a: number, b: number): number }): number[] => {
  const [p, q, s, u] = [r.int(5, 40), r.int(5, 40), r.int(5, 40), r.int(5, 40)];
  return [p, q, p + q, s, u, s + u, p + s, q + u, p + q + s + u];
};

const ERGEBNISSE = [
  ['Ein Würfel wird einmal geworfen.', 'Es fällt eine gerade Zahl.', 'Es fällt die 4.'],
  ['Ein Würfel wird einmal geworfen.', 'Die Zahl ist größer als 3.', 'Es fällt die 6.'],
  ['Eine Münze wird zweimal geworfen.', 'Mindestens einmal fällt Zahl.', 'Zuerst fällt Kopf, dann Zahl.'],
  ['Aus den Kugeln 1 bis 10 wird eine gezogen.', 'Die Zahl ist durch 3 teilbar.', 'Es wird die 7 gezogen.'],
  ['Ein Glücksrad mit den Feldern 1 bis 8 wird gedreht.', 'Die Zahl ist ungerade.', 'Das Rad bleibt auf der 5 stehen.'],
] as const;

export const m08dat01 = familie('M08-DAT-01', 'RS-M8-LB6', 8, [
  {
    'tafel-ein-schritt': (r) => {
      const t = r.pick(TAFELN);
      const w = tafelWerte(r);
      const [i, e] = r.pick([[2, 0], [2, 1], [5, 3], [5, 4], [6, 0], [7, 4]] as const);
      const [x, y] = ({ 2: [0, 1], 5: [3, 4], 6: [0, 3], 7: [1, 4] } as const)[i];
      const summeGesucht = r.bool();
      const ziel = summeGesucht ? i : e;
      const v = w.map((n, k): number | null => (k === ziel ? null : n));
      const andere = e === x ? y : x;
      const N = [`${t.b} und ${t.a}`, `${t.b} und ${t.na}`, `${t.b} gesamt`, `${t.nb} und ${t.a}`, `${t.nb} und ${t.na}`, `${t.nb} gesamt`, `${t.a} gesamt`, `${t.na} gesamt`];
      return {
        params: { thema: t.thema, w, gesucht: ziel },
        text: `Die Vierfeldertafel zeigt: ${t.thema}. Welche Zahl fehlt im Feld „${N[ziel]}“?`,
        figur: tafelBild(t, v),
        antwort: zahl(w[ziel]!),
        tipps: ['In jeder Zeile und jeder Spalte steht außen die Summe.', summeGesucht ? 'Addiere die beiden zugehörigen Felder.' : 'Ziehe das bekannte Feld von der Summe ab.'],
        loesung: [summeGesucht ? ['Summe:', `${w[x]} + ${w[y]} = ${w[i]}`] : ['Differenz:', `${w[i]} - ${w[andere]} = ${w[ziel]}`]],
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
    'tafel-zwei-schritte': (r) => {
      const t = r.pick(TAFELN);
      const w = tafelWerte(r);
      // Gegeben: Feld a∧b, Summe b, Summe a, Gesamtzahl; gesucht: na∧nb.
      const v = w.map((n, k): number | null => ([0, 2, 6, 8].includes(k) ? n : null));
      return {
        params: { thema: t.thema, w },
        text: `Die Vierfeldertafel zeigt: ${t.thema}. Ergänze sie im Kopf. Welche Zahl gehört in das Feld „${t.nb} und ${t.na}“?`,
        figur: tafelBild(t, v),
        antwort: zahl(w[4]!),
        tipps: ['Bestimme zuerst ein Feld, zu dem in der Zeile oder Spalte zwei Zahlen bekannt sind.', `Berechne zuerst „${t.nb} gesamt“ und „${t.nb} und ${t.a}“.`],
        loesung: [[`${t.nb} gesamt:`, `${w[8]} - ${w[2]} = ${w[5]}`], [`${t.nb} und ${t.a}:`, `${w[6]} - ${w[0]} = ${w[3]}`], [`${t.nb} und ${t.na}:`, `${w[5]} - ${w[3]} = ${w[4]}`]],
      };
    },
    'baum-mit-haeufigkeiten': (r) => {
      const t = r.pick(TAFELN);
      const w = tafelWerte(r);
      return {
        params: { thema: t.thema, w },
        text: `Ein Baumdiagramm zeigt ${w[8]} ${t.thema.replace(/ einer .*| eines .*| an .*/, '')}. Es verzweigt sich zuerst in „${t.b}“ (${w[2]}) und „${t.nb}“. Von „${t.nb}“ führt ein Ast zu „${t.a}“ (${w[3]}) und einer zu „${t.na}“. Welche Zahl steht am Ende dieses letzten Astes?`,
        antwort: zahl(w[4]!),
        tipps: ['Die Zahlen an den Verzweigungen ergeben zusammen die Zahl davor.', `Berechne zuerst die Zahl bei „${t.nb}“.`],
        loesung: [[`${t.nb}:`, `${w[8]} - ${w[2]} = ${w[5]}`], [`${t.nb} und ${t.na}:`, `${w[5]} - ${w[3]} = ${w[4]}`]],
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
      const [n1, n2] = r.pick([[20, 50], [40, 50], [25, 100], [50, 80], [20, 25], [40, 100]] as const);
      const p1 = r.pick([20, 30, 40, 60]);
      const p2 = r.pick([20, 30, 40, 60].filter((p) => p !== p1));
      const q2 = Number.isInteger((n2 * p2) / 100) ? p2 : p1 === 20 ? 40 : 20;
      const q1 = Number.isInteger((n1 * p1) / 100) ? p1 : q2 === 20 ? 40 : 20;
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

export const m08hfk01 = familie('M08-HFK-01', 'RS-M8-LB6', 8, [
  {
    'relativ-als-bruch': (r) => {
      const n = r.pick([20, 24, 25, 30, 40, 50, 60]);
      const h = r.int(3, n - 3);
      const v = r.pick(VERSUCHE);
      return {
        params: { n, h, v },
        text: `Gezählt werden ${v}. Bei ${n} Versuchen ist das ${h}-mal der Fall. Gib die relative Häufigkeit als Bruch an.`,
        antwort: bruchwert(h, n),
        tipps: ['Die absolute Häufigkeit gibt an, wie oft das Ereignis eingetreten ist.', 'Teile die absolute Häufigkeit durch die Anzahl aller Versuche.'],
        loesung: [['Relative Häufigkeit:', `\\tfrac{${h}}{${n}}${ggt(h, n) > 1 ? ` = ${bruchTex(h, n)}` : ''}`]],
      };
    },
    'relativ-in-prozent': (r) => {
      const n = r.pick([20, 25, 50, 100, 200]);
      const h = r.int(2, 9) * (n / 10 >= 1 && n % 10 === 0 ? n / 10 : 1);
      const v = r.pick(VERSUCHE);
      return {
        params: { n, h, v },
        text: `Gezählt werden ${v}. Bei ${n} Versuchen ist das ${h}-mal der Fall. Gib die relative Häufigkeit in Prozent an.`,
        antwort: zahl((h * 100) / n),
        tipps: ['Teile die absolute Häufigkeit durch die Anzahl der Versuche.', 'Erweitere oder kürze den Bruch auf den Nenner 100.'],
        loesung: [['Relative Häufigkeit:', `${n === 100 ? '' : `\\tfrac{${h}}{${n}} = `}\\tfrac{${(h * 100) / n}}{100} = ${(h * 100) / n}\\,\\%`]],
      };
    },
  },
  {
    'absolut-aus-prozent': (r) => {
      const [n, p, v] = [20 * r.int(2, 15), 5 * r.int(2, 18), r.pick(VERSUCHE)];
      return {
        params: { n, p, v },
        text: `Gezählt werden ${v}. Bei ${n} Versuchen beträgt die relative Häufigkeit ${p} %. Wie groß ist die absolute Häufigkeit?`,
        antwort: zahl((n * p) / 100),
        tipps: ['Die absolute Häufigkeit ist der Anteil an allen Versuchen.', 'Berechne den Prozentwert zur Anzahl der Versuche.'],
        loesung: [['Absolute Häufigkeit:', `${n} \\cdot \\tfrac{${p}}{100} = ${(n * p) / 100}`]],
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
      const n = r.pick([20, 40, 50]);
      const m = 100 - n;
      const h = r.int(4, n - 4);
      const q = r.int(10, m - 5);
      return {
        params: { n, h, m, q },
        text: `In einer ersten Serie gelingen ${h} von ${n} Würfen, in einer zweiten ${q} von ${m} Würfen. Wie groß ist die relative Häufigkeit der gelungenen Würfe für beide Serien zusammen? Gib sie in Prozent an.`,
        antwort: zahl(h + q),
        tipps: ['Fasse beide Serien zu einer zusammen.', 'Addiere die gelungenen Würfe und addiere alle Würfe. Die Prozentsätze darfst du nicht addieren.'],
        loesung: [['Gelungene Würfe:', `${h} + ${q} = ${h + q}`], ['Alle Würfe:', `${n} + ${m} = 100`], ['Relative Häufigkeit:', `\\tfrac{${h + q}}{100} = ${h + q}\\,\\%`]],
      };
    },
  },
]);
