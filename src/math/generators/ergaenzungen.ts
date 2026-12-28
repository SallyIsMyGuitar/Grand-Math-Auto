// Ergänzungen aus dem Sichtabgleich mit dem Grundwissen 7 bis 9 (LA-1): Aufgabenformen, die in den Katalogen Termstadt,
// Achsenburg und Wurzelburg stehen, bisher aber keine eigene Variante hatten. Eigene Familien, damit die freigegebenen
// Familien unverändert bleiben. Fachlich abgenommen (LA-F1).
// Änderungen und Ergänzungen der Qualitätsdurchsicht M07 bis M09 sind noch nicht fachlich freigegeben.
import type { BaumdiagrammFigure, GeneratorDefinition, GeoSkizzeFigure, TabelleFigure, ZuordnungsGraph, ZuordnungsgraphFigure } from '../types';
import { bruchTex, familie, felder, kl, punkt, skizze, summe, waehleBild, waehleFormel, waehleText, z, zahl, ziehe } from './grundwissen/bau';
import { bruchwert, PKT, ungleichNull } from './welten34/bau';
import { bruch } from './zwHelpers';

const RAND = [punkt('Rl', -8, 0, false), punkt('Rr', 8, 0, false)];

type Bereich = 'kreis' | 'streifen' | 'halbebene' | 'halbebeneB';
function bereichBild(art: Bereich, a: number): GeoSkizzeFigure {
  if (art === 'kreis') return skizze({ punkte: [punkt('M', 0, 0), ...RAND], kreise: [{ mittelpunkt: 'M', radius: a, flaeche: true }] });
  if (art === 'streifen') {
    const ecken = [punkt('U', -7, -a, false), punkt('V', 7, -a, false), punkt('W', 7, a, false), punkt('X', -7, a, false)];
    return skizze({
      punkte: [...ecken, punkt('G', -7, 0, false), punkt('H', 7, 0, false)],
      polygone: [{ punkte: ['U', 'V', 'W', 'X'], flaeche: true }],
      linien: [{ von: 'G', bis: 'H', art: 'strecke', name: 'g', stil: 'markiert' }],
    });
  }
  const ecken = [punkt('U', -7, -4, false), punkt('V', 0, -4, false), punkt('W', 0, 4, false), punkt('X', -7, 4, false)];
  return skizze({
    punkte: [...ecken, punkt('A', art === 'halbebene' ? -a : a, 0), punkt('B', art === 'halbebene' ? a : -a, 0), punkt('Y', 7, 0, false)],
    polygone: [{ punkte: ['U', 'V', 'W', 'X'], flaeche: true }],
    linien: [
      { von: 'V', bis: 'W', art: 'strecke', name: 'm', stil: 'markiert' },
      { von: 'A', bis: 'B', art: 'strecke', name: null, stil: 'hilfslinie' },
    ],
  });
}

function graph(teil: Pick<ZuordnungsGraph, 'verbindung' | 'achsenabschnitt' | 'punkte'>, max: number): ZuordnungsgraphFigure {
  const achse = (bezeichnung: string) => ({ bezeichnung, einheit: null, max, teilung: max });
  return { kind: 'zuordnungsgraph', xAchse: achse('x'), yAchse: achse('y'), graphen: [{ kennung: null, ...teil }], gitter: true };
}
const stelle = (x: number, y: number) => ({ x, y, kennzeichen: null, gesucht: false });

export const m07erg01 = familie('M07-ERG-01', 'RS-M7-LB3', 7, [
  {
    'ortsbereich-zum-bild': (r) => {
      const [art, a] = [r.pick(['kreis', 'streifen', 'halbebene', 'halbebeneB'] as const), r.int(2, 4)];
      const texte = {
        kreis: 'Alle Punkte, die weniger weit von M entfernt sind als die Punkte der Kreislinie',
        streifen: 'Alle Punkte, die von der Geraden g höchstens einen bestimmten Abstand haben',
        halbebene: 'Alle Punkte, die näher am Punkt A liegen als am Punkt B',
        halbebeneB: 'Alle Punkte, die näher am Punkt B liegen als am Punkt A',
      };
      const zusatz = { kreis: 'Alle Punkte, die weiter von M entfernt sind als die Punkte der Kreislinie', streifen: 'Alle Punkte, die von der Geraden g genau einen bestimmten Abstand haben', halbebene: 'Alle Punkte, die von A und B gleich weit entfernt sind', halbebeneB: 'Alle Punkte, die von A und B gleich weit entfernt sind' };
      const andere = (art === 'halbebene' ? (['halbebeneB', 'kreis'] as const) : art === 'halbebeneB' ? (['halbebene', 'streifen'] as const) : art === 'kreis' ? (['streifen', 'halbebene'] as const) : (['kreis', 'halbebene'] as const)).map((x) => texte[x]);
      const name = { kreis: 'das Kreisinnere', streifen: 'ein Streifen zwischen zwei Parallelen zu g', halbebene: 'die Halbebene mit dem Punkt A', halbebeneB: 'die Halbebene mit dem Punkt B' }[art];
      return {
        params: { art, a },
        text: 'Welche Beschreibung passt zum gefärbten Bereich?',
        figur: bereichBild(art, a),
        antwort: waehleText(texte[art], [zusatz[art], ...andere]),
        tipps: ['Prüfe zuerst: Wird der Abstand zu einem Punkt, zu zwei Punkten oder zu einer Geraden gemessen?', 'Ein Bereich ist eine Fläche. „Genau“ und „gleich weit“ beschreiben dagegen Linien.'],
        loesung: [`Der gefärbte Bereich ist ${name}.`, `Er enthält: ${texte[art]}.`],
      };
    },
    'hyperbelast-erkennen': (r) => {
      const [p, x] = r.pick([[12, 2], [12, 3], [12, 4], [12, 6], [10, 2], [10, 5], [9, 3], [8, 2], [8, 4], [6, 2], [6, 3]] as const);
      return {
        params: { p, x },
        text: 'Welcher Graph gehört zu einer indirekten Proportionalität?',
        antwort: waehleBild(graph({ verbindung: 'hyperbelast', achsenabschnitt: 0, punkte: [stelle(x, p / x)] }, p), [
          graph({ verbindung: 'ursprungshalbgerade', achsenabschnitt: 0, punkte: [stelle(p / 2, p / 2)] }, p),
          graph({ verbindung: 'gerade', achsenabschnitt: p, punkte: [stelle(0, p), stelle(p, p / 2)] }, p),
        ]),
        tipps: ['Verdoppelt sich x, halbiert sich y.', 'Der Graph fällt, ist aber keine Gerade, und berührt keine der beiden Achsen.'],
        loesung: ['Bei einer indirekten Proportionalität gehört zum doppelten x-Wert der halbe y-Wert.', 'Der Graph ist ein Hyperbelast.'],
      };
    },
  },
  {
    // Umkreis: gleiche Entfernung zu allen Ecken; Inkreis: gleicher Abstand zu allen Seiten. Die genannte Ecke bzw. Seite ist
    // nie die, die man zum Rechnen braucht (AT-E2). c < 2d, damit es das Dreieck gibt.
    'umkreis-inkreis-abstand': (r) => {
      const um = r.bool();
      const [p, q, s] = r.pick([['A', 'B', 'C'], ['D', 'E', 'F'], ['P', 'Q', 'R']] as const);
      const [d, c] = um ? ziehe(r, (t) => [t.int(5, 13), t.int(6, 24)] as const, ([x, y]) => y < 2 * x) : ziehe(r, (t) => [t.int(2, 6), t.int(6, 20)] as const, ([x, y]) => y > 2 * x + 1 && (x * y) % 2 === 0);
      const wert = um ? 2 * d + c : (c * d) / 2;
      return {
        params: { um, d, c, p, einheit: um ? 'cm' : 'cm²' },
        text: um
          ? `M ist der Umkreismittelpunkt des Dreiecks ${p}${q}${s}. M ist ${d} cm von ${s} entfernt. Die Seite [${p}${q}] ist ${c} cm lang. Berechne den Umfang des Dreiecks ${p}${q}M in cm.`
          : `M ist der Inkreismittelpunkt des Dreiecks ${p}${q}${s}. M hat von der Seite [${q}${s}] den Abstand ${d} cm. Die Seite [${p}${q}] ist ${c} cm lang. Berechne den Flächeninhalt des Dreiecks ${p}${q}M in cm².`,
        antwort: zahl(wert),
        tipps: um
          ? ['Der Umkreis geht durch alle drei Eckpunkte. Wie weit ist M von den anderen Ecken entfernt?', `Die Strecken [${p}M] und [${q}M] sind Radien des Umkreises, also je ${d} cm lang.`]
          : ['Der Inkreis berührt alle drei Seiten. Welchen Abstand hat M von den anderen Seiten?', `Der Abstand von M zur Seite [${p}${q}] ist die Höhe des Dreiecks ${p}${q}M.`],
        loesung: um
          ? [`M ist von allen drei Ecken gleich weit entfernt: [${p}M] und [${q}M] sind je ${d} cm lang.`, ['Umfang:', `u = ${c}\\ \\text{cm} + 2 \\cdot ${d}\\ \\text{cm} = ${wert}\\ \\text{cm}`]]
          : [`M hat von allen drei Seiten den gleichen Abstand, also ist die Höhe zur Seite [${p}${q}] ebenfalls ${d} cm lang.`, ['Flächeninhalt:', `A = \\tfrac{1}{2} \\cdot ${c}\\ \\text{cm} \\cdot ${d}\\ \\text{cm} = ${wert}\\ \\text{cm}^{2}`]],
      };
    },
  },
  {
    'punkt-im-ortsbereich': (r) => {
      const streifen = r.bool();
      const [mx, my, d] = [r.int(-2, 2), r.int(-2, 2), r.int(2, 4)];
      const quer = r.pick([-1, 1]);
      // Alle Punkte liegen waagrecht oder senkrecht neben M: Die Entfernung ist ohne Pythagoras ablesbar.
      const richtig: [number, number] = streifen ? [mx + 7 * quer, my + (d - 1)] : [mx, my + quer * (d - 1)];
      const falsch: [number, number][] = streifen
        ? [[mx, my + d + 1], [mx + quer, my - d - 2], [mx - quer, my + d]]
        : [[mx + quer * d, my], [mx, my - quer * (d + 1)], [mx - quer * (d + 2), my]];
      const p = ([x, y]: readonly [number, number]): string => PKT('P', x, y);
      return {
        params: { streifen, mx, my, d, quer },
        text: streifen
          ? `Die Gerade g verläuft parallel zur x-Achse durch den Punkt M(${z(mx)} | ${z(my)}). Welcher Punkt hat von g weniger als ${d} cm Abstand (Einheit 1 cm)?`
          : `Welcher Punkt ist vom Punkt M(${z(mx)} | ${z(my)}) weniger als ${d} cm entfernt (Einheit 1 cm)?`,
        antwort: waehleFormel(p(richtig), falsch.map(p)),
        tipps: [streifen ? 'Für den Abstand von g zählt nur die y-Koordinate.' : 'Alle Punkte liegen waagrecht oder senkrecht neben M. Zähle die Einheiten.', '„Weniger als“ bedeutet: Punkte auf dem Rand gehören nicht dazu.'],
        loesung: [`Der Punkt P(${z(richtig[0])} | ${z(richtig[1])}) hat ${streifen ? 'von g den Abstand' : 'von M die Entfernung'} ${d - 1} cm.`, `Das ist weniger als ${d} cm. Alle anderen Punkte sind ${d} cm oder weiter entfernt.`],
      };
    },
  },
]);

/** Parabel y = (x − m)² + c als Streckenzug (nur Abbildung; quadratische Funktionen sind kein Aufgabengegenstand). */
function parabel(c: number, weite: number, hoehe: number, m = 0): GeoSkizzeFigure {
  const grenze = Math.sqrt(hoehe - c);
  const n = 24;
  const punkte = Array.from({ length: n + 1 }, (_, i) => {
    const x = -grenze + (2 * grenze * i) / n;
    return punkt(`K${i}`, m + x, x * x + c, false);
  });
  return skizze({
    punkte,
    linien: punkte.slice(1).map((p, i) => ({ von: `K${i}`, bis: p.name, art: 'strecke', name: null, stil: 'normal' })),
    koordinaten: { xMin: -weite, xMax: weite, yMin: c - 1, yMax: hoehe },
  });
}

const VORSCHRIFTEN = [
  ['das', 'fache von x, vermehrt um'],
  ['das', 'fache von x, vermindert um'],
] as const;
const FACH = ['', '', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs'] as const;
const inWorten = (m: number, t: number): string => `Jeder Zahl x wird ${VORSCHRIFTEN[0][0]} ${FACH[m]}${VORSCHRIFTEN[t > 0 ? 0 : 1][1]} ${Math.abs(t)}, zugeordnet.`;

const BAEUME = [
  { gruppe: 'Kinder', stufen: ['Weg', 'Helm'], a: ['Rad', 'zu Fuß'], b: ['mit Helm', 'ohne Helm'] },
  { gruppe: 'Gäste', stufen: ['Essen', 'Getränk'], a: ['Pizza', 'Nudeln'], b: ['Wasser', 'Saft'] },
  { gruppe: 'Lose', stufen: ['Farbe', 'Los'], a: ['rot', 'blau'], b: ['Gewinn', 'Niete'] },
] as const;

/** Baumdiagramm mit relativen Häufigkeiten in der Beschriftung der Äste. */
function haeufigkeitsbaum(s: (typeof BAEUME)[number], p: readonly [number, number], q: readonly [number, number], luecke: boolean): BaumdiagrammFigure {
  const anteil = (n: number, d: number): string => `${n}/${d}`;
  return {
    kind: 'baumdiagramm',
    stufen: [...s.stufen],
    aeste: [
      { text: `${s.a[0]}: ${anteil(...p)}`, kinder: [{ text: `${s.b[0]}: ${anteil(...q)}`, kinder: [] }, { text: `${s.b[1]}: ${luecke ? '?' : anteil(q[1] - q[0], q[1])}`, kinder: [] }] },
      { text: `${s.a[1]}: ${anteil(p[1] - p[0], p[1])}`, kinder: [{ text: s.b[0], kinder: [] }, { text: s.b[1], kinder: [] }] },
    ],
  };
}
const ANTEILE = [[1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [1, 5]] as const;

export const m08erg01 = familie('M08-ERG-01', 'RS-M8-LB5', 8, [
  {
    'nullstellen-am-graphen': (r) => {
      const n = r.int(1, 2);
      const hoehe = r.int(2, 4);
      const m = r.int(-3, 3);
      const [x1, x2] = [m - n, m + n];
      return {
        params: { n, m, hoehe },
        text: 'Lies die beiden Nullstellen der Funktion am Graphen ab. Beginne mit der kleineren.',
        figur: parabel(-n * n, 6, hoehe, m),
        antwort: felder(['x_1 =', x1], ['x_2 =', x2]),
        tipps: ['An einer Nullstelle schneidet der Graph die x-Achse.', 'Dort ist der y-Wert 0. Lies die x-Koordinaten der beiden Schnittpunkte ab.'],
        loesung: [['Der Graph schneidet die x-Achse zweimal:', `x_1 = ${x1} \\quad \\text{und} \\quad x_2 = ${x2}`]],
      };
    },
    'gleichung-zur-beschreibung': (r) => {
      const [m, t] = ziehe(r, (q) => [q.int(2, 6), ungleichNull(q, 9)] as const, ([u, v]) => u !== Math.abs(v));
      const y = (k: number, s: number): string => `y = ${summe([k, 'x'], [s, ''])}`;
      return {
        params: { m, t },
        text: `${inWorten(m, t)} Welche Gleichung passt zu dieser Beschreibung?`,
        antwort: waehleFormel(y(m, t), [y(m, -t), y(t, m), `y = ${m}(x ${t < 0 ? '-' : '+'} ${Math.abs(t)})`]),
        tipps: [`„Das ${FACH[m]}fache von x“ ist ein Produkt.`, '„Vermehrt um“ bedeutet addieren, „vermindert um“ subtrahieren.'],
        loesung: [[`Das ${FACH[m]}fache von x:`, `${m}x`], ['Gleichung:', y(m, t)]],
      };
    },
  },
  {
    'fehlender-anteil-am-baum': (r) => {
      const [s, p, q] = [r.pick(BAEUME), r.pick(ANTEILE), r.pick(ANTEILE)];
      return {
        params: { p, q, gruppe: s.gruppe },
        text: `Das Baumdiagramm zeigt relative Häufigkeiten. Bestimme die relative Häufigkeit am Ast mit dem Fragezeichen.`,
        figur: haeufigkeitsbaum(s, p, q, true),
        antwort: bruchwert(q[1] - q[0], q[1]),
        tipps: ['Betrachte nur die beiden Äste, die von demselben Punkt ausgehen.', 'Ihre relativen Häufigkeiten ergeben zusammen 1.'],
        loesung: [['Beide Äste ergeben zusammen 1:', `1 - ${bruchTex(q[0], q[1])} = ${bruchTex(q[1] - q[0], q[1])}`]],
      };
    },
    'beschreibung-zur-tabelle': (r) => {
      const [m, t] = ziehe(r, (q) => [q.int(2, 6), ungleichNull(q, 6)] as const, ([u, v]) => u !== Math.abs(v));
      const xs = [0, 1, 2, 5];
      const andere = m === 6 ? m - 1 : m + 1;
      const figur: TabelleFigure = { kind: 'tabelle', spalten: ['x', ...xs.map(z)], zeilen: [['y', ...xs.map((x) => z(m * x + t))]] };
      return {
        params: { m, t },
        text: 'Welche Beschreibung passt zur Wertetabelle?',
        figur,
        antwort: waehleText(inWorten(m, t), [inWorten(m, -t), inWorten(andere, t), inWorten(andere, -t)]),
        tipps: ['Der y-Wert zu x = 0 zeigt, was addiert oder subtrahiert wird.', 'Vergleiche die y-Werte zu x = 0 und x = 1.'],
        loesung: [['Zu x = 0 gehört:', `y = ${t}`], ['Von x = 0 bis x = 1 ändert sich y um:', `${m + t} - ${kl(t)} = ${m}`], ['Gleichung:', `y = ${summe([m, 'x'], [t, ''])}`], inWorten(m, t)],
      };
    },
  },
  {
    'anzahl-am-baum': (r) => {
      const [s, p, q, k] = [r.pick(BAEUME), r.pick(ANTEILE), r.pick(ANTEILE), r.int(2, 6)];
      const n = p[1] * q[1] * k;
      const erst = (n / p[1]) * p[0];
      const wert = (erst / q[1]) * q[0];
      return {
        params: { p, q, k, gruppe: s.gruppe },
        text: `Es wurden ${n} ${s.gruppe} erfasst. Das Baumdiagramm zeigt die relativen Häufigkeiten. Wie viele ${s.gruppe} gehören zum Pfad „${s.a[0]}, ${s.b[0]}“?`,
        figur: haeufigkeitsbaum(s, p, q, false),
        antwort: zahl(wert),
        tipps: [`Berechne zuerst, wie viele ${s.gruppe} zum Ast „${s.a[0]}“ gehören.`, `Berechne davon den Anteil am Ast „${s.b[0]}“.`],
        loesung: [[`${s.a[0]}:`, `${bruchTex(p[0], p[1])} \\cdot ${n} = ${erst}`], [`${s.b[0]}:`, `${bruchTex(q[0], q[1])} \\cdot ${erst} = ${wert}`]],
      };
    },
    'nullstellen-pruefen': (r) => {
      const paar = (a: number, c: number): string => `x_1 = ${a}, \\quad x_2 = ${c}`;
      if (r.bool()) {
        // y = x² − kx: Eine Nullstelle ist 0.
        const k = ungleichNull(r, 9);
        const kk = Math.abs(k) === 1 ? 4 * k : k;
        return {
          params: { k: kk },
          text: 'Für welche beiden Zahlen hat die Funktion den Wert 0? Prüfe durch Einsetzen.',
          formel: `y = ${summe([1, 'x^2'], [-kk, 'x'])}`,
          antwort: waehleFormel(paar(0, kk), [paar(0, -kk), paar(-kk, kk), paar(1, kk)]),
          tipps: ['Setze die Zahlen nacheinander für x ein.', 'Beachte: Das Quadrat einer negativen Zahl ist positiv.'],
          loesung: [['Erste Zahl einsetzen:', `0^2 ${kk > 0 ? '-' : '+'} ${Math.abs(kk)} \\cdot 0 = 0`], ['Zweite Zahl einsetzen:', `${kl(kk)}^2 ${kk > 0 ? '-' : '+'} ${Math.abs(kk)} \\cdot ${kl(kk)} = 0`]],
        };
      }
      const n = r.int(2, 12);
      return {
        params: { n },
        text: 'Für welche beiden Zahlen hat die Funktion den Wert 0? Prüfe durch Einsetzen.',
        formel: `y = x^2 - ${n * n}`,
        antwort: waehleFormel(paar(-n, n), [paar(0, n), paar(0, n * n), paar(-n * n, n * n)]),
        tipps: ['Setze die Zahlen nacheinander für x ein.', 'Beachte: Das Quadrat einer negativen Zahl ist positiv.'],
        loesung: [['Erste Zahl einsetzen:', `(-${n})^2 - ${n * n} = 0`], ['Zweite Zahl einsetzen:', `${n}^2 - ${n * n} = 0`]],
      };
    },
  },
]);

const menge = (xs: readonly number[]): string => `\\{${xs.join(';\\ ')}\\}`;

export const m09erg01 = familie('M09-ERG-01', 'RS-M9-LB1', 9, [
  {
    'wurzel-aus-quadrat': (r) => {
      const a = r.int(2, 20);
      return {
        params: { a },
        text: 'Berechne den Wert.',
        formel: `\\sqrt{(-${a})^2}`,
        antwort: zahl(a),
        tipps: ['Rechne zuerst unter der Wurzel.', 'Eine Quadratwurzel ist nie negativ.'],
        loesung: [['Quadrieren:', `(-${a})^2 = ${a * a}`], ['Wurzel ziehen:', `\\sqrt{${a * a}} = ${a} = \\lvert -${a} \\rvert`]],
      };
    },
    'gegenereignis-als-menge': (r) => {
      const n = r.pick([6, 8, 10]);
      const omega = Array.from({ length: n }, (_, i) => i + 1);
      const [name, test] = r.pick([
        ['Die Zahl ist gerade', (x: number) => x % 2 === 0],
        ['Die Zahl ist größer als 4', (x: number) => x > 4],
        ['Die Zahl ist durch 3 teilbar', (x: number) => x % 3 === 0],
        ['Die Zahl ist kleiner als 3', (x: number) => x < 3],
        ['Die Zahl ist eine Primzahl', (x: number) => [2, 3, 5, 7].includes(x)],
      ] as const);
      const e = omega.filter(test);
      const g = omega.filter((x) => !test(x));
      return {
        params: { n, name },
        text: `Ein Glücksrad hat ${n} gleich große Felder mit den Zahlen von 1 bis ${n}. E: „${name}.“ Welche Menge ist das Gegenereignis von E?`,
        antwort: waehleFormel(menge(g), [menge(e), menge(omega), menge(g.slice(0, -1))]),
        tipps: ['Schreibe zuerst alle Ergebnisse auf, die zu E gehören.', 'Zum Gegenereignis gehören alle übrigen Ergebnisse aus Ω.'],
        loesung: [['Ergebnisraum:', `\\Omega = ${menge(omega)}`], ['Ereignis:', `E = ${menge(e)}`], ['Gegenereignis:', `\\overline{E} = ${menge(g)}`]],
      };
    },
  },
  {
    'potenz-einer-wurzel': (r) => {
      const [a, n] = r.pick([[2, 4], [2, 6], [3, 4], [5, 4], [6, 4], [7, 4], [10, 4], [2, 8], [3, 6], [10, 6], [5, 2], [11, 2], [13, 2], [17, 2]] as const);
      const wert = a ** (n / 2);
      return {
        params: { a, n },
        text: 'Berechne den Wert.',
        formel: `(\\sqrt{${a}})^{${n}}`,
        antwort: zahl(wert),
        tipps: [['Es gilt:', '(\\sqrt{a})^2 = a'], n === 2 ? 'Quadrieren hebt das Wurzelziehen auf.' : 'Fasse je zwei gleiche Faktoren zusammen.'],
        loesung: n === 2 ? [['Quadrieren hebt das Wurzelziehen auf:', `(\\sqrt{${a}})^2 = ${a}`]] : [['Je zwei Faktoren zusammenfassen:', `(\\sqrt{${a}})^{${n}} = ${a}^{${n / 2}} = ${wert}`]],
      };
    },
    'fixgerade': (r) => {
      const [k, frage] = [r.pick(['2', '3', '4', '0{,}5', '0{,}25', '1{,}5', '2{,}5', '-2', '-3', '-0{,}5']), r.pick(['gerade', 'punkt'] as const)];
      return {
        params: { k, frage },
        text: `Eine zentrische Streckung hat das Zentrum Z. ${frage === 'gerade' ? 'Eine Gerade g verläuft durch Z. Was gilt für ihre Bildgerade?' : 'Eine Gerade g verläuft nicht durch Z. Was gilt für ihre Bildgerade?'}`,
        formel: `k = ${k}`,
        antwort:
          frage === 'gerade'
            ? waehleText('Sie ist dieselbe Gerade wie g.', ['Sie ist zu g parallel, aber nicht dieselbe Gerade.', 'Sie steht senkrecht auf g.', 'Sie verläuft nicht durch Z.'])
            : waehleText('Sie ist zu g parallel, aber nicht dieselbe Gerade.', ['Sie ist dieselbe Gerade wie g.', 'Sie steht senkrecht auf g.', 'Sie verläuft durch Z.']),
        tipps: ['Jeder Bildpunkt liegt auf der Geraden durch Z und den Urpunkt.', 'Überlege, wo das Bild eines Punkts von g liegt.'],
        loesung: frage === 'gerade' ? ['Jeder Punkt von g wird wieder auf einen Punkt von g abgebildet.', 'g ist eine Fixgerade: Sie ist ihre eigene Bildgerade.'] : ['Eine zentrische Streckung bildet jede Gerade auf eine parallele Gerade ab.', 'g verläuft nicht durch Z und wird deshalb auf eine andere, parallele Gerade abgebildet.'],
      };
    },
  },
  {
    'gleichungssystem-am-graphen': (r) => {
      const steigungen = [[1, 1], [-1, 1], [2, 1], [-2, 1], [1, 2], [-1, 2]] as const;
      const [x, y, g, h] = ziehe(r, (q) => [q.int(-3, 3), q.int(-3, 3), q.pick(steigungen), q.pick(steigungen)] as const, ([u, v, [a, c], [d, e]]) => a * e !== d * c && u !== 0 && Number.isInteger((a * u) / c) && Number.isInteger((d * u) / e) && u !== v);
      const t = ([a, c]: readonly [number, number]): number => y - (a * x) / c;
      const gl = (s: readonly [number, number]): string => {
        const m = bruchTex(...s);
        const [vor, ab] = [m === '1' ? '' : m === '-1' ? '-' : m, t(s)];
        return `y = ${vor}x${ab === 0 ? '' : ab < 0 ? ` - ${-ab}` : ` + ${ab}`}`;
      };
      const weiter = (s: readonly [number, number], n: string) => punkt(n, x + s[1], y + s[0], false);
      return {
        params: { x, y, g: gl(g), h: gl(h) },
        text: 'Bestimme die Lösung des Gleichungssystems mit dem Graphen.',
        formel: `\\text{I:}\\ ${gl(g)} \\qquad \\text{II:}\\ ${gl(h)}`,
        figur: skizze({
          punkte: [punkt('S', x, y, false), weiter(g, 'G'), weiter(h, 'H')],
          linien: [{ von: 'S', bis: 'G', art: 'gerade', name: null, stil: 'normal' }, { von: 'S', bis: 'H', art: 'gerade', name: null, stil: 'normal' }],
          koordinaten: { xMin: -5, xMax: 5, yMin: -4, yMax: 4 },
        }),
        antwort: { art: 'paar', paar: { form: 'punkt', name: 'S', x: bruch(x, 1), y: bruch(y, 1) } },
        tipps: ['Jede Gleichung gehört zu einer Geraden.', 'Der gemeinsame Punkt beider Geraden erfüllt beide Gleichungen. Lies seine Koordinaten ab.'],
        loesung: [['Schnittpunkt ablesen:', PKT('S', x, y)], ['Lösungsmenge:', `L = \\{(${x} \\mid ${y})\\}`]],
      };
    },
    'faktor-am-kreis': (r) => {
      const [k, flaeche] = [r.int(2, 9), r.bool()];
      return {
        params: { k, flaeche },
        text: flaeche
          ? `Der Radius eines Kreises wird ${k}-mal so groß. Mit welchem Faktor wird sein Flächeninhalt multipliziert?`
          : `Der Flächeninhalt eines Kreises wird ${k * k}-mal so groß. Mit welchem Faktor wurde sein Radius multipliziert?`,
        antwort: zahl(flaeche ? k * k : k),
        tipps: [['Für den Flächeninhalt gilt:', 'A = r^2 \\cdot \\pi'], flaeche ? 'Setze das neue Vielfache des Radius in die Formel ein.' : 'Suche die Zahl, deren Quadrat dieser Faktor ist.'],
        loesung: [['Neuer Flächeninhalt:', `A' = (${k}r)^2 \\cdot \\pi = ${k * k}r^2 \\cdot \\pi = ${k * k} \\cdot A`], flaeche ? `Der Flächeninhalt wird ${k * k}-mal so groß.` : `Der Radius wird ${k}-mal so groß.`],
      };
    },
  },
]);

export const ergaenzungsGeneratoren: readonly GeneratorDefinition[] = [m07erg01, m08erg01, m09erg01];
