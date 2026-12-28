// GK-6 Herr Winkel und Frau Zufall (Jgst. 5 und 6): Punkte eintragen, Lagebeziehungen, Diagramme zuordnen und ergänzen,
// Achsenspiegelung, Grundkonstruktionen. Fachlich abgenommen (GK-F1).
import type { RandomSource } from '../../random';
import type { DiagrammFigure, GeoSkizzeFigure, SkizzenLinie } from '../../types';
import { konstruktion, type Art } from '../kon01';
import { familie, felder, gitter, punkt, reihenfolge, skizze, waehle, waehleBild, waehleFormel, waehleText, z, zahl, ziehe } from './bau';

const K5 = { xMin: -5, xMax: 5, yMin: -5, yMax: 5 };
type P = readonly [x: number, y: number];
const pt = (n: string, [x, y]: P): string => `${n}(${z(x)} | ${z(y)})`;
const ptx = (n: string, [x, y]: P): string => `${n}(${x} \\mid ${y})`;
const gleich = (a: P, b: P): boolean => a[0] === b[0] && a[1] === b[1];
const zufallspunkt = (r: RandomSource, m = 5): P => [r.int(-m, m), r.int(-m, m)];
const schritte = (n: number, plus: string, minus: string): string => (n === 0 ? '' : `${Math.abs(n)} ${Math.abs(n) === 1 ? 'Einheit' : 'Einheiten'} nach ${n > 0 ? plus : minus}`);
const weg = ([x, y]: P): string => [schritte(x, 'rechts', 'links'), schritte(y, 'oben', 'unten')].filter((s) => s !== '').join(' und ');

// ---------------------------------------------------------------------------
// M05-GW-11 Punkte eintragen, Lagebeziehungen notieren (GW5-34, GW5-25)
// ---------------------------------------------------------------------------

const gerade = (name: string): SkizzenLinie => ({ von: `${name}1`, bis: `${name}2`, art: 'gerade', name, stil: 'normal' });
/** Zwei Geraden g und h auf dem Karogitter: Aufpunkt und ganzzahlige Richtung. */
function zweiGeraden(pg: P, rg: P, ph: P, rh: P, mit: readonly { n: string; p: P }[] = [], koordinaten = false): GeoSkizzeFigure {
  const q = (n: string, p: P, d: P) => [punkt(`${n}1`, p[0], p[1], false), punkt(`${n}2`, p[0] + d[0], p[1] + d[1], false)];
  return skizze({
    ...(koordinaten ? { koordinaten: K5 } : { raster: true }),
    punkte: [...q('g', pg, rg), ...q('h', ph, rh), ...mit.map((m) => punkt(m.n, m.p[0], m.p[1])), ...(koordinaten ? [] : [punkt('e1', -4, -3, false), punkt('e2', 4, 3, false)])],
    linien: [gerade('g'), gerade('h')],
  });
}
const RICHTUNGEN: readonly P[] = [[1, 0], [0, 1], [1, 1], [1, -1], [2, 1], [1, 2], [2, -1], [-1, 2]];

export const M05_GW_11 = familie('M05-GW-11', 'RS-M5-LB3', 5, [
  {
    'punkt-eintragen': (r) => {
      const p = ziehe(r, (q) => zufallspunkt(q), ([x, y]) => Math.abs(x) !== Math.abs(y));
      return {
        params: { x: p[0], y: p[1] },
        text: 'Trage den Punkt in das Koordinatensystem ein. Tippe dazu die richtige Stelle an.',
        formel: ptx('P', p),
        figur: skizze({ koordinaten: K5 }),
        antwort: gitter(p),
        tipps: ['Beginne im Ursprung O. Die erste Koordinate gehört zur x-Achse, die zweite zur y-Achse.', 'Positive Zahlen bedeuten nach rechts oder nach oben, negative Zahlen nach links oder nach unten.'],
        loesung: [`Gehe vom Ursprung O aus ${weg(p)}.`, ['Dort liegt der Punkt:', ptx('P', p)]],
      };
    },
    'lage-erkennen': (r) => {
      const art = r.pick(['parallel', 'senkrecht', 'schneidend'] as const);
      const d = r.pick(RICHTUNGEN);
      const n: P = [-d[1], d[0]];
      const e = art === 'parallel' ? d : art === 'senkrecht' ? n : ziehe(r, (q) => q.pick(RICHTUNGEN), (x) => x[0] * d[1] - x[1] * d[0] !== 0 && x[0] * d[0] + x[1] * d[1] !== 0);
      const v: P = art === 'parallel' ? (Math.abs(d[0]) + Math.abs(d[1]) === 1 ? [n[0] * 2, n[1] * 2] : [n[0], n[1]]) : [0, 0];
      const richtig = art === 'parallel' ? 'g \\parallel h' : art === 'senkrecht' ? 'g \\perp h' : r.pick(['g \\nparallel h', 'g \\not\\perp h']);
      const falsch = art === 'parallel' ? ['g \\nparallel h', 'g \\perp h'] : art === 'senkrecht' ? ['g \\parallel h', 'g \\not\\perp h'] : ['g \\parallel h', 'g \\perp h'];
      return {
        params: { art, d: d.join(','), e: e.join(','), richtig },
        text: 'Untersuche die Lage der Geraden g und h. Welche Aussage ist wahr? Wähle aus.',
        figur: zweiGeraden([0, 0], d, v, e),
        antwort: waehleFormel(richtig, falsch),
        tipps: ['Das Zeichen ∥ bedeutet „ist parallel zu“, das Zeichen ⊥ bedeutet „ist senkrecht zu“. Ein durchgestrichenes Zeichen verneint die Aussage.', 'Nutze die Kästchen: Haben die Geraden überall den gleichen Abstand? Bilden sie einen rechten Winkel?'],
        loesung: [
          art === 'parallel' ? 'Die Geraden haben überall den gleichen Abstand. Sie sind parallel.' : art === 'senkrecht' ? 'Die Geraden schneiden sich und bilden einen rechten Winkel. Sie sind senkrecht zueinander.' : 'Die Geraden schneiden sich, aber sie bilden keinen rechten Winkel. Sie sind weder parallel noch senkrecht zueinander.',
          ['Wahr ist also:', richtig],
        ],
      };
    },
  },
  {
    'strecke-eintragen': (r) => {
      const [a, b] = ziehe(r, (q) => [zufallspunkt(q), zufallspunkt(q)] as const, ([p, q]) => !gleich(p, q) && Math.abs(p[0]) !== Math.abs(p[1]) && Math.abs(q[0]) !== Math.abs(q[1]) && !gleich(p, [q[1], q[0]]) && (p[0] < 0 || p[1] < 0 || q[0] < 0 || q[1] < 0));
      return {
        params: { a: a.join('|'), b: b.join('|') },
        text: 'Trage die Endpunkte der Strecke in das Koordinatensystem ein. Tippe dazu die beiden richtigen Stellen an.',
        formel: `${ptx('A', a)}, \\quad ${ptx('B', b)}`,
        figur: skizze({ koordinaten: K5 }),
        antwort: gitter(a, b),
        tipps: ['Bearbeite die Punkte nacheinander. Beginne jedes Mal im Ursprung O.', 'Zuerst nach rechts oder links (x-Koordinate), dann nach oben oder unten (y-Koordinate).'],
        loesung: [`Zu A gehst du vom Ursprung O aus ${weg(a)}.`, `Zu B gehst du vom Ursprung O aus ${weg(b)}.`],
      };
    },
    'schnittpunkt-notieren': (r) => {
      const s = ziehe(r, (q) => zufallspunkt(q, 3), ([x, y]) => x !== y && x !== 0 && y !== 0 && x !== -y);
      const [d, e] = ziehe(r, (q) => [q.pick(RICHTUNGEN), q.pick(RICHTUNGEN)] as const, ([p, q]) => p[0] * q[1] - p[1] * q[0] !== 0);
      const f = (p: P): string => `g \\cap h = \\{${ptx('S', p)}\\}`;
      return {
        params: { x: s[0], y: s[1], d: d.join(','), e: e.join(',') },
        text: 'Lies den Schnittpunkt S der Geraden g und h ab. Welche Schreibweise ist richtig? Wähle aus.',
        figur: zweiGeraden(s, d, s, e, [{ n: 'S', p: s }], true),
        antwort: waehleFormel(f(s), [f([s[1], s[0]]), f([-s[0], s[1]]), f([s[0], -s[1]])]),
        tipps: ['Das Zeichen ∩ bedeutet „geschnitten mit“. Die Schnittmenge enthält hier genau einen Punkt.', 'Lies zuerst die x-Koordinate und dann die y-Koordinate ab. Achte auf die Vorzeichen.'],
        loesung: [`Vom Ursprung O aus kommst du ${weg(s)} zu S.`, ['Also gilt:', f(s)]],
      };
    },
  },
  {
    'rechteck-ergaenzen': (r) => {
      const [a, b] = ziehe(r, (q) => [zufallspunkt(q), zufallspunkt(q)] as const, ([p, q]) => Math.abs(p[0] - q[0]) >= 2 && Math.abs(p[1] - q[1]) >= 2 && Math.abs(p[0] - q[0]) !== Math.abs(p[1] - q[1]));
      const [A, B, C, D]: [P, P, P, P] = [[Math.min(a[0], b[0]), Math.min(a[1], b[1])], [Math.max(a[0], b[0]), Math.min(a[1], b[1])], [Math.max(a[0], b[0]), Math.max(a[1], b[1])], [Math.min(a[0], b[0]), Math.max(a[1], b[1])]];
      const ecken = [['A', A], ['B', B], ['C', C], ['D', D]] as const;
      const i = r.int(0, 3);
      const fehlt = ecken[i]!;
      return {
        params: { ecken: ecken.map(([n, p]) => pt(n, p)), fehlt: fehlt[0] },
        text: `Das Viereck ABCD soll ein Rechteck sein. Trage den fehlenden Eckpunkt ${fehlt[0]} ein. Tippe dazu die richtige Stelle an.`,
        figur: skizze({ koordinaten: K5, punkte: ecken.filter((_, j) => j !== i).map(([n, p]) => punkt(n, p[0], p[1])) }),
        antwort: gitter(fehlt[1]),
        tipps: ['In einem Rechteck sind gegenüberliegende Seiten parallel und gleich lang.', `Mit welchem Punkt hat ${fehlt[0]} die x-Koordinate gemeinsam, mit welchem die y-Koordinate?`],
        loesung: ['Der fehlende Punkt hat mit einem Nachbarpunkt die x-Koordinate und mit dem anderen die y-Koordinate gemeinsam.', ['Also:', ptx(fehlt[0], fehlt[1])]],
      };
    },
    'parallelogramm-ergaenzen': (r) => {
      const { A, B, C, D } = ziehe(
        r,
        (q) => {
          const p = zufallspunkt(q);
          const [u, v] = [[q.int(2, 6), q.int(-2, 2)], [q.int(-3, 3), q.int(2, 6)]] as const;
          return { A: p, B: [p[0] + u[0], p[1] + u[1]] as P, C: [p[0] + u[0] + v[0], p[1] + u[1] + v[1]] as P, D: [p[0] + v[0], p[1] + v[1]] as P };
        },
        (x) => [x.A, x.B, x.C, x.D].every((p) => Math.abs(p[0]) <= 5 && Math.abs(p[1]) <= 5) && (x.B[0] - x.A[0]) * (x.D[0] - x.A[0]) + (x.B[1] - x.A[1]) * (x.D[1] - x.A[1]) !== 0 && x.D[0] !== x.A[0],
      );
      const [dx, dy] = [C[0] - B[0], C[1] - B[1]];
      return {
        params: { a: A.join('|'), b: B.join('|'), c: C.join('|') },
        text: 'Das Viereck ABCD soll ein Parallelogramm sein. Trage den fehlenden Eckpunkt D ein. Tippe dazu die richtige Stelle an.',
        figur: skizze({ koordinaten: K5, punkte: [punkt('A', ...A), punkt('B', ...B), punkt('C', ...C)] }),
        antwort: gitter(D),
        tipps: ['Die Seiten [AD] und [BC] sind parallel und gleich lang.', 'Wie kommst du auf dem Gitter von B nach C? Gehe denselben Weg von A aus.'],
        loesung: [`Von B nach C gehst du ${weg([dx, dy])}.`, ['Derselbe Weg führt von A nach D:', ptx('D', D)]],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M05-GW-12 Diagramme zuordnen und ergänzen (GW5-47, Frau Zufall)
// ---------------------------------------------------------------------------

/** `s`: sinnvolle Schritte der Achse. Die Titel passen zu den Gesamtzahlen (bis 34 Schritte): eine Jahrgangsstufe, keine Klasse. */
const THEMEN = [
  { titel: 'Verkaufte Getränke', bez: 'Getränk', kat: ['Wasser', 'Saft', 'Tee', 'Kakao'], achse: 'Anzahl', ding: 'Getränke', verb: 'verkauft', s: [1, 2, 5] },
  { titel: 'Haustiere der Jahrgangsstufe 5', bez: 'Tier', kat: ['Hund', 'Katze', 'Hase', 'Vogel'], achse: 'Anzahl', ding: 'Tiere', verb: 'gezählt', s: [1, 2, 5] },
  { titel: 'Verkehrsmittel zur Schule', bez: 'Verkehrsmittel', kat: ['Bus', 'Rad', 'Zug', 'zu Fuß'], achse: 'Anzahl', ding: 'Kinder', verb: 'befragt', s: [1, 2, 5] },
  { titel: 'Tore im Turnier', bez: 'Mannschaft', kat: ['Rot', 'Blau', 'Grün', 'Gelb'], achse: 'Tore', ding: 'Tore', verb: 'erzielt', s: [1, 2] },
] as const;
type Thema = (typeof THEMEN)[number];
const diagramm = (t: Thema, art: 'saeulen' | 'balken', werte: readonly number[], schritt: number): DiagrammFigure => ({ kind: 'diagramm', art, titel: t.titel, kategorienBezeichnung: t.bez, kategorien: t.kat, werte, achse: { bezeichnung: t.achse, max: 10 * schritt, teilung: 10, beschriftungAlle: 1 } });
const datensatz = (r: RandomSource) => {
  const t = r.pick(THEMEN);
  return { t, art: r.bool() ? ('saeulen' as const) : ('balken' as const), s: r.pick<number>(t.s), v: waehle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 4) };
};

export const M05_GW_12 = familie('M05-GW-12', 'RS-M5-LB6', 5, [
  {
    'diagramm-zur-tabelle': (r) => {
      const { t, art, s, v } = datensatz(r);
      const [a, b, c, d] = v as [number, number, number, number];
      const bild = (l: readonly number[]) => diagramm(t, art, l.map((x) => x * s), s);
      return {
        params: { titel: t.titel, art, werte: v.map((x) => x * s) },
        text: 'Welches Diagramm gehört zu den Daten in der Tabelle? Wähle aus.',
        figur: { kind: 'tabelle', spalten: [t.bez, t.achse], zeilen: t.kat.map((k, i) => [k, String(v[i]! * s)]) },
        antwort: waehleBild(bild(v), [bild([b, a, c, d]), bild([a, b, d, c]), bild([a, b, c === 10 ? 9 : c + 1, d])]),
        tipps: [`Suche in der Tabelle den größten und den kleinsten Wert. Welche Diagramme passen dazu?`, `Vergleiche dann ${art === 'saeulen' ? 'jede Säule' : 'jeden Balken'} mit der Tabelle.`],
        loesung: [`Im richtigen Diagramm stimmen alle vier Werte mit der Tabelle überein: ${t.kat.map((k, i) => `${k} ${v[i]! * s}`).join(', ')}.`],
      };
    },
    'werte-in-tabelle': (r) => {
      const { t, art, s, v } = datensatz(r);
      return {
        params: { titel: t.titel, art, werte: v.map((x) => x * s) },
        text: 'Lies alle Werte aus dem Diagramm ab und ergänze sie.',
        figur: diagramm(t, art, v.map((x) => x * s), s),
        antwort: felder(...t.kat.map((k, i) => [[`${k}:`] as const, v[i]! * s])),
        tipps: ['Wie groß ist der Abstand zwischen zwei Gitterlinien?', art === 'saeulen' ? 'Gehe vom oberen Ende der Säule waagrecht zur Achse.' : 'Gehe vom rechten Ende des Balkens senkrecht zur Achse.'],
        loesung: [`Der Abstand zwischen zwei Gitterlinien entspricht ${s}.`, `Die Werte sind: ${t.kat.map((k, i) => `${k} ${v[i]! * s}`).join(', ')}.`],
      };
    },
  },
  {
    'fehlenden-wert-ergaenzen': (r) => {
      const { t, art, s, v } = datensatz(r);
      const i = r.int(0, 3);
      const w = v.map((x) => x * s);
      const summe = w.reduce((x, y) => x + y, 0);
      const rest = w.filter((_, j) => j !== i);
      return {
        params: { titel: t.titel, werte: w, fehlt: t.kat[i] },
        text: `Insgesamt wurden ${summe} ${t.ding} ${t.verb}. Im Diagramm fehlt ${art === 'saeulen' ? 'die Säule' : 'der Balken'} für „${t.kat[i]}“. Bis zu welchem Wert muss ${art === 'saeulen' ? 'sie' : 'er'} reichen?`,
        figur: diagramm(t, art, w.map((x, j) => (j === i ? 0 : x)), s),
        antwort: zahl(w[i]!),
        tipps: ['Lies zuerst die drei vorhandenen Werte ab.', 'Vergleiche die Summe dieser Werte mit der Gesamtzahl.'],
        loesung: [['Vorhandene Werte addieren:', `${rest.join(' + ')} = ${summe - w[i]!}`], ['Von der Gesamtzahl subtrahieren:', `${summe} - ${summe - w[i]!} = ${w[i]!}`]],
      };
    },
    'diagramm-zum-text': (r) => {
      const { t, art, s } = datensatz(r);
      const m = r.int(2, 4);
      const [a, b] = [2 * m, m];
      const c = ziehe(r, (q) => q.int(1, 9), (x) => x !== a && x !== b && x + 1 <= 10 && x + 1 !== b);
      const w = [a, b, c, c + 1];
      const bild = (l: readonly number[]) => diagramm(t, art, l.map((x) => x * s), s);
      return {
        params: { titel: t.titel, art, werte: w.map((x) => x * s) },
        text: `Der Wert für „${t.kat[0]}“ ist doppelt so groß wie der Wert für „${t.kat[1]}“. Der Wert für „${t.kat[3]}“ ist um ${s} größer als der Wert für „${t.kat[2]}“. Welches Diagramm passt zu dieser Beschreibung? Wähle aus.`,
        antwort: waehleBild(bild(w), [bild([b, a, c, c + 1]), bild([a, b, c + 1, c]), bild([a, b === 1 ? 2 : b - 1, c, c + 1])]),
        tipps: ['Prüfe zuerst die erste Aussage bei jedem Diagramm. Welche Diagramme scheiden aus?', 'Prüfe bei den übrigen Diagrammen die zweite Aussage.'],
        loesung: [['Erste Aussage:', `2 \\cdot ${b * s} = ${a * s}`], ['Zweite Aussage:', `${c * s} + ${s} = ${(c + 1) * s}`], 'Nur ein Diagramm erfüllt beide Aussagen.'],
      };
    },
  },
  {
    'fehler-im-diagramm': (r) => {
      const { t, art, s, v } = datensatz(r);
      const i = r.int(0, 3);
      const falsch = v[i]! >= 6 ? v[i]! - r.int(1, 2) : v[i]! + r.int(1, 2);
      return {
        params: { titel: t.titel, werte: v.map((x) => x * s), fehler: t.kat[i], falsch: falsch * s },
        text: `Beim Zeichnen ist ein Fehler passiert. Die richtigen Werte sind: ${t.kat.map((k, j) => `${k} ${v[j]! * s}`).join(', ')}. ${art === 'saeulen' ? 'Welche Säule ist falsch gezeichnet?' : 'Welcher Balken ist falsch gezeichnet?'} Wähle aus.`,
        figur: diagramm(t, art, v.map((x, j) => (j === i ? falsch : x) * s), s),
        antwort: waehleText(t.kat[i]!, t.kat.filter((_, j) => j !== i)),
        tipps: ['Bestimme zuerst, wie groß der Abstand zwischen zwei Gitterlinien ist.', 'Vergleiche der Reihe nach jeden gezeichneten Wert mit der Angabe.'],
        loesung: [`Bei „${t.kat[i]}“ zeigt das Diagramm den Wert ${falsch * s}. Richtig wäre ${v[i]! * s}.`],
      };
    },
    'fehlenden-wert-aus-vergleich': (r) => {
      const { t, art, s } = datensatz(r);
      const [a, b, c] = ziehe(r, (q) => [q.int(1, 5), q.int(1, 5), q.int(1, 9)] as const, ([x, y, w]) => x + y <= 10 && x !== y && w !== x + y);
      const d = a + b;
      return {
        params: { titel: t.titel, a: a * s, b: b * s, c: c * s },
        text: `Der Wert für „${t.kat[3]}“ ist so groß wie die Werte für „${t.kat[0]}“ und „${t.kat[1]}“ zusammen. Bis zu welchem Wert muss ${art === 'saeulen' ? 'die fehlende Säule' : 'der fehlende Balken'} reichen?`,
        figur: diagramm(t, art, [a * s, b * s, c * s, 0], s),
        antwort: zahl(d * s),
        tipps: ['Welche beiden Werte brauchst du? Einer der Werte im Diagramm ist überflüssig.', 'Lies die beiden Werte ab und achte auf den Abstand der Gitterlinien.'],
        loesung: [['Abgelesene Werte addieren:', `${a * s} + ${b * s} = ${d * s}`]],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M06-GW-15 Achsenspiegelung im Gitter (GW6-20)
// ---------------------------------------------------------------------------

type Achse = { readonly art: 'x' | 'y' | 'd'; readonly c: number };
/** Spiegelung an x = c, y = c oder an der Winkelhalbierenden y = x. */
const spiegle = (a: Achse, [x, y]: P): P => (a.art === 'x' ? [2 * a.c - x + 0, y] : a.art === 'y' ? [x, 2 * a.c - y + 0] : [y, x]);
const achsenPunkte = (a: Achse) => (a.art === 'x' ? [punkt('a1', a.c, -5, false), punkt('a2', a.c, 5, false)] : a.art === 'y' ? [punkt('a1', -5, a.c, false), punkt('a2', 5, a.c, false)] : [punkt('a1', -5, -5, false), punkt('a2', 5, 5, false)]);
const ACHSE: SkizzenLinie = { von: 'a1', bis: 'a2', art: 'gerade', name: 'a', stil: 'achse' };
const abstand = (a: Achse, p: P): number => (a.art === 'x' ? Math.abs(p[0] - a.c) : a.art === 'y' ? Math.abs(p[1] - a.c) : Math.abs(p[0] - p[1]));
const imFeld = (p: P): boolean => Math.abs(p[0]) <= 5 && Math.abs(p[1]) <= 5;
const TIPP_SYM = 'Punkt und Bildpunkt haben von der Achse den gleichen Abstand. Ihre Verbindungsstrecke steht senkrecht auf der Achse.';
const dreieck = (a: Achse, r: RandomSource): [P, P, P] =>
  ziehe(
    r,
    (q) => [zufallspunkt(q), zufallspunkt(q), zufallspunkt(q)] as [P, P, P],
    (l) => l.every((p) => imFeld(spiegle(a, p)) && abstand(a, p) > 0) && Math.abs((l[1][0] - l[0][0]) * (l[2][1] - l[0][1]) - (l[1][1] - l[0][1]) * (l[2][0] - l[0][0])) >= 6 && new Set(l.map((p) => Math.sign(a.art === 'x' ? p[0] - a.c : a.art === 'y' ? p[1] - a.c : p[0] - p[1]))).size === 1,
  );
const gegenUhr = (l: readonly { n: string; p: P }[]) => ((l[1]!.p[0] - l[0]!.p[0]) * (l[2]!.p[1] - l[0]!.p[1]) - (l[1]!.p[1] - l[0]!.p[1]) * (l[2]!.p[0] - l[0]!.p[0]) > 0 ? l : [l[0]!, l[2]!, l[1]!]);
const figurMitBild = (a: Achse, l: readonly P[], bild: readonly P[] | null, koordinaten = false): GeoSkizzeFigure => {
  const f = [l, ...(bild ? [bild] : [])].map((ps, k) => gegenUhr(ps.map((p, i) => ({ n: `${'ABC'[i]!}${k === 1 ? '′' : ''}`, p }))));
  return skizze({
    ...(koordinaten ? { koordinaten: K5 } : { raster: true }),
    punkte: [...f.flat().map((q) => punkt(q.n, q.p[0], q.p[1])), ...achsenPunkte(a)],
    polygone: f.map((q) => ({ punkte: q.map((x) => x.n), flaeche: true })),
    linien: [ACHSE],
  });
};

export const M06_GW_15 = familie('M06-GW-15', 'RS-M6-LB2', 6, [
  {
    'bildpunkt-antippen': (r) => {
      const a: Achse = { art: r.pick(['x', 'y'] as const), c: r.int(-2, 2) };
      const p = ziehe(r, (q) => zufallspunkt(q), (x) => imFeld(spiegle(a, x)) && abstand(a, x) >= 1);
      const b = spiegle(a, p);
      return {
        params: { achse: a.art, c: a.c, x: p[0], y: p[1] },
        text: 'Spiegle den Punkt P an der Achse a. Tippe die Stelle an, an der der Bildpunkt P′ liegt.',
        figur: skizze({ koordinaten: K5, punkte: [punkt('P', ...p), ...achsenPunkte(a)], linien: [ACHSE] }),
        antwort: gitter(b),
        tipps: [TIPP_SYM, 'Zähle die Kästchen von P senkrecht bis zur Achse. Gehe auf der anderen Seite ebenso weit.'],
        loesung: [`P ist ${abstand(a, p)} ${abstand(a, p) === 1 ? 'Einheit' : 'Einheiten'} von der Achse entfernt. Auf der anderen Seite liegt P′ ebenso weit entfernt.`, ['Bildpunkt:', ptx("P'", b)]],
      };
    },
  },
  {
    'bildfigur-waehlen': (r) => {
      const a: Achse = { art: r.pick(['x', 'y'] as const), c: 0 };
      const l = dreieck(a, r);
      const b = l.map((p) => spiegle(a, p));
      const s = r.pick([-1, 1]);
      const schieb = (ps: readonly P[], u: number, v: number): P[] => ps.map(([x, y]) => [x + u, y + v]);
      const laengs = a.art === 'x' ? schieb(b, 0, s) : schieb(b, s, 0);
      const quer = a.art === 'x' ? schieb(b, Math.sign(b[0]![0]), 0) : schieb(b, 0, Math.sign(b[0]![1]));
      // verschoben statt gespiegelt: gleicher Umlaufsinn wie das Original
      const xs = l.map((p) => (a.art === 'x' ? p[0] : p[1]));
      const t = -(Math.min(...xs) + Math.max(...xs));
      const verschoben = a.art === 'x' ? schieb(l, t, 0) : schieb(l, 0, t);
      return {
        params: { achse: a.art, a: l[0].join('|'), b: l[1].join('|'), c: l[2].join('|') },
        text: 'In welcher Abbildung ist das Dreieck ABC richtig an der Achse a gespiegelt? Wähle aus.',
        antwort: waehleBild(figurMitBild(a, l, b), [figurMitBild(a, l, laengs), figurMitBild(a, l, quer), figurMitBild(a, l, verschoben)]),
        tipps: ['Prüfe jeden Eckpunkt einzeln.', TIPP_SYM],
        loesung: ['In der richtigen Abbildung liegen A und A′, B und B′ sowie C und C′ jeweils gleich weit von der Achse entfernt. Jede Verbindungsstrecke steht senkrecht auf der Achse.', 'Der Umlaufsinn der Bildfigur ist entgegengesetzt.'],
      };
    },
    'strecke-spiegeln': (r) => {
      const a: Achse = { art: r.pick(['x', 'y'] as const), c: r.int(-1, 1) };
      const [p, q] = ziehe(r, (w) => [zufallspunkt(w), zufallspunkt(w)] as const, ([u, v]) => !gleich(u, v) && [u, v].every((x) => imFeld(spiegle(a, x)) && abstand(a, x) >= 1) && !gleich(spiegle(a, u), v));
      return {
        params: { achse: a.art, c: a.c, p: p.join('|'), q: q.join('|') },
        text: 'Spiegle die Strecke [PQ] an der Achse a. Tippe die Stellen an, an denen die Bildpunkte P′ und Q′ liegen.',
        figur: skizze({ koordinaten: K5, punkte: [punkt('P', ...p), punkt('Q', ...q), ...achsenPunkte(a)], linien: [{ von: 'P', bis: 'Q', art: 'strecke', name: null, stil: 'normal' }, ACHSE] }),
        antwort: gitter(spiegle(a, p), spiegle(a, q)),
        tipps: ['Es genügt, die beiden Endpunkte zu spiegeln.', TIPP_SYM],
        loesung: [['Bildpunkte:', `${ptx("P'", spiegle(a, p))}, \\quad ${ptx("Q'", spiegle(a, q))}`]],
      };
    },
  },
  {
    'dreieck-spiegeln': (r) => {
      const a: Achse = { art: r.pick(['x', 'y'] as const), c: r.int(-1, 1) };
      const l = dreieck(a, r);
      const b = l.map((p) => spiegle(a, p));
      return {
        params: { achse: a.art, c: a.c, a: l[0].join('|'), b: l[1].join('|'), cc: l[2].join('|') },
        text: 'Spiegle das Dreieck ABC an der Achse a. Tippe die Stellen an, an denen die Bildpunkte A′, B′ und C′ liegen.',
        figur: figurMitBild(a, l, null, true),
        antwort: gitter(...b),
        tipps: ['Spiegle die Eckpunkte nacheinander.', TIPP_SYM],
        loesung: [['Bildpunkte:', b.map((p, i) => ptx(`${'ABC'[i]!}'`, p)).join(', \\quad ')]],
      };
    },
    'schraege-achse': (r) => {
      const a: Achse = { art: 'd', c: 0 };
      const p = ziehe(r, (q) => zufallspunkt(q), (x) => abstand(a, x) >= 2);
      return {
        params: { x: p[0], y: p[1] },
        text: 'Die Achse a verläuft auf Kästchendiagonalen. Spiegle den Punkt P an a. Tippe die Stelle an, an der der Bildpunkt P′ liegt.',
        figur: skizze({ koordinaten: K5, punkte: [punkt('P', ...p), ...achsenPunkte(a)], linien: [ACHSE] }),
        antwort: gitter(spiegle(a, p)),
        tipps: [TIPP_SYM, 'Senkrecht zur Achse verlaufen hier die anderen Kästchendiagonalen. Zähle halbe und ganze Kästchendiagonalen.'],
        loesung: ['Gehe von P aus auf einer Kästchendiagonalen senkrecht zur Achse und auf der anderen Seite gleich weit.', ['Bildpunkt:', ptx("P'", spiegle(a, p))]],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M06-GW-16 Grundkonstruktionen: Schritte ordnen, Konstruktion wählen (GW6-22, 23, 24)
// ---------------------------------------------------------------------------

const KON: Record<Art, { was: string; bild: string; schritte: (n: readonly string[]) => readonly string[]; namen: readonly (readonly string[])[] }> = {
  mittelsenkrechte: {
    was: 'die Mittelsenkrechte zur Strecke',
    bild: 'die Mittelsenkrechte einer Strecke',
    namen: [['A', 'B', 'P', 'Q'], ['C', 'D', 'S', 'T'], ['E', 'F', 'X', 'Y'], ['P', 'Q', 'S', 'T'], ['K', 'L', 'M', 'N'], ['R', 'S', 'C', 'D']],
    schritte: ([a, b, p, q]) => [
      `Zeichne um ${a} einen Kreisbogen, dessen Radius größer als die halbe Streckenlänge ist.`,
      `Zeichne mit demselben Radius um ${b} einen Kreisbogen, der den ersten Kreisbogen zweimal schneidet.`,
      `Bezeichne die Schnittpunkte der beiden Kreisbögen mit ${p} und ${q}.`,
      `Zeichne die Gerade durch ${p} und ${q}.`,
    ],
  },
  winkelhalbierende: {
    was: 'die Winkelhalbierende eines Winkels',
    bild: 'die Winkelhalbierende eines Winkels',
    namen: [['S', 'X', 'Y', 'T'], ['A', 'P', 'Q', 'R'], ['B', 'C', 'D', 'E'], ['S', 'A', 'B', 'C'], ['P', 'A', 'B', 'T'], ['T', 'K', 'L', 'M']],
    schritte: ([s, x, y, t]) => [
      `Zeichne um den Scheitel ${s} einen Kreisbogen, der beide Schenkel in ${x} und ${y} schneidet.`,
      `Zeichne um ${x} und um ${y} Kreisbögen mit gleichem Radius, die sich im Inneren des Winkels schneiden.`,
      `Bezeichne den Schnittpunkt dieser beiden Kreisbögen mit ${t}.`,
      `Zeichne die Halbgerade mit dem Anfangspunkt ${s} durch ${t}.`,
    ],
  },
  lot: {
    was: 'das Lot von einem Punkt außerhalb der Geraden g auf g',
    bild: 'das Lot von einem Punkt P auf eine Gerade g',
    namen: [['P', 'A', 'B', 'Q'], ['R', 'X', 'Y', 'S'], ['A', 'C', 'D', 'E'], ['P', 'C', 'D', 'T'], ['T', 'K', 'L', 'M'], ['B', 'R', 'S', 'C']],
    schritte: ([p, a, b, q]) => [
      `Zeichne um ${p} einen Kreisbogen, der die Gerade g in zwei Punkten ${a} und ${b} schneidet.`,
      `Zeichne um ${a} und um ${b} Kreisbögen mit gleichem Radius, die sich auf der anderen Seite von g schneiden.`,
      `Bezeichne den Schnittpunkt dieser beiden Kreisbögen mit ${q}.`,
      `Zeichne die Gerade durch ${p} und ${q}.`,
    ],
  },
  senkrechte: {
    was: 'in einem Punkt der Geraden g die Senkrechte zu g',
    bild: 'die Senkrechte zu einer Geraden g in einem Punkt P auf g',
    namen: [['P', 'A', 'B', 'Q'], ['R', 'X', 'Y', 'S'], ['A', 'C', 'D', 'E'], ['P', 'C', 'D', 'T'], ['T', 'K', 'L', 'M'], ['B', 'R', 'S', 'C']],
    schritte: ([p, a, b, q]) => [
      `Zeichne um ${p} einen Kreisbogen, der die Gerade g auf beiden Seiten von ${p} in ${a} und ${b} schneidet.`,
      `Zeichne um ${a} und um ${b} Kreisbögen mit gleichem, größerem Radius, die sich schneiden.`,
      `Bezeichne einen Schnittpunkt dieser beiden Kreisbögen mit ${q}.`,
      `Zeichne die Gerade durch ${p} und ${q}.`,
    ],
  },
};
const KON_ARTEN = Object.keys(KON) as Art[];
const ordne = (r: RandomSource, arten: readonly Art[]) => {
  const art = r.pick(arten);
  const n = r.pick(KON[art].namen);
  const punktText = art === 'mittelsenkrechte' ? ` [${n[0]}${n[1]}]` : '';
  return {
    params: { art, namen: n },
    text: `Mit Zirkel und Lineal wird ${KON[art].was}${punktText} konstruiert. Bringe die Schritte in die richtige Reihenfolge.`,
    antwort: reihenfolge(KON[art].schritte(n)),
    tipps: ['Welcher Schritt braucht noch keine Punkte, die erst konstruiert werden müssen? Er steht am Anfang.', 'Die gesuchte Linie kann erst gezeichnet werden, wenn alle nötigen Schnittpunkte bekannt sind.'],
    loesung: KON[art].schritte(n).map((s, i) => `${i + 1}. Schritt: ${s}`),
  } as const;
};
const ANWENDUNG = [
  ['Ein Brunnen soll von zwei Häusern A und B gleich weit entfernt sein. Auf welcher Linie muss er liegen?', 'auf der Mittelsenkrechten zur Strecke [AB]', 'Alle Punkte, die von A und B gleich weit entfernt sind, liegen auf der Mittelsenkrechten zur Strecke [AB].', ['auf einem Kreis um A', 'auf der Geraden AB', 'auf einer Parallelen zur Strecke [AB]']],
  ['Eine Lampe soll von zwei Wänden, die in einer Ecke zusammentreffen, gleich weit entfernt sein. Auf welcher Linie muss sie liegen?', 'auf der Winkelhalbierenden des Winkels zwischen den Wänden', 'Alle Punkte im Inneren des Winkels, die von beiden Schenkeln gleich weit entfernt sind, liegen auf der Winkelhalbierenden.', ['auf einem Kreis um die Ecke', 'auf einer Parallelen zu einer der Wände', 'auf der Mittelsenkrechten zu einer der Wände']],
  ['Von einem Haus P soll der kürzeste Weg zu einer geraden Straße g gebaut werden. Auf welcher Linie verläuft er?', 'auf dem Lot von P auf g', 'Die kürzeste Verbindung von einem Punkt zu einer Geraden steht senkrecht auf der Geraden.', ['auf einer Parallelen zu g durch P', 'auf einem Kreis um P', 'auf einer Geraden durch P, die g im Winkel von 45° schneidet']],
  ['An einem Punkt P eines geraden Zauns g soll ein zweiter Zaun im rechten Winkel beginnen. Auf welcher Linie verläuft er?', 'auf der Senkrechten zu g im Punkt P', 'P liegt auf g. Man errichtet in P die Senkrechte zu g.', ['auf einer Parallelen zu g', 'auf einem Kreis um P', 'auf der Winkelhalbierenden eines rechten Winkels mit dem Scheitel P']],
  ['Zwei Dörfer A und B planen eine gemeinsame Bushaltestelle. Sie soll von beiden Dörfern gleich weit entfernt sein (Luftlinie). Auf welcher Linie muss sie liegen?', 'auf der Mittelsenkrechten zur Strecke [AB]', 'Alle Punkte, die von A und B gleich weit entfernt sind, liegen auf der Mittelsenkrechten zur Strecke [AB].', ['auf dem Lot von A auf die Gerade AB', 'auf einem Kreis um B', 'auf der Strecke [AB]']],
  ['Beim Spiel stehen zwei Fahnen in den Punkten A und B. Der Startpunkt soll zu beiden Fahnen gleich weit entfernt sein. Auf welcher Linie muss er liegen?', 'auf der Mittelsenkrechten zur Strecke [AB]', 'Alle Punkte, die von A und B gleich weit entfernt sind, liegen auf der Mittelsenkrechten zur Strecke [AB].', ['auf der Geraden AB', 'auf der Senkrechten zur Strecke [AB] im Punkt B', 'auf einem Kreis um A']],
  ['Zwei gerade Wege bilden in einem Park einen spitzen Winkel. Zwischen den Wegen wird ein Baum gepflanzt, der von beiden Wegen gleich weit entfernt ist. Auf welcher Linie steht er?', 'auf der Winkelhalbierenden des Winkels zwischen den Wegen', 'Alle Punkte im Inneren des Winkels, die von beiden Schenkeln gleich weit entfernt sind, liegen auf der Winkelhalbierenden.', ['auf einem Kreis um den Scheitel des Winkels', 'auf dem Lot vom Scheitel auf einen der Wege', 'auf einer Parallelen zu einem der Wege']],
  ['Ein Stück Papier hat eine spitze Ecke. Es wird so gefaltet, dass die beiden Kanten an dieser Ecke genau aufeinanderliegen. Auf welcher Linie liegt der Falz?', 'auf der Winkelhalbierenden des Winkels zwischen den Kanten', 'Beim Falten entstehen zwei gleich große Winkel. Der Falz liegt auf der Winkelhalbierenden.', ['auf der Mittelsenkrechten zu einer der Kanten', 'auf dem Lot von der Ecke auf eine der Kanten', 'auf einer Parallelen zu einer der Kanten']],
  ['Eine Schwimmerin ist im Punkt P eines Sees. Sie will auf dem kürzesten Weg zum geraden Ufer g. Auf welcher Linie schwimmt sie?', 'auf dem Lot von P auf g', 'Die kürzeste Verbindung von einem Punkt zu einer Geraden steht senkrecht auf der Geraden.', ['auf einer Parallelen zu g durch P', 'auf einer Geraden durch P, die g im Winkel von 60° schneidet', 'auf einem Kreis um P']],
  ['Ein Stab soll im Punkt P einer geraden Leiste g so befestigt werden, dass er mit der Leiste rechte Winkel bildet. Auf welcher Linie liegt er?', 'auf der Senkrechten zu g im Punkt P', 'P liegt auf g. Man errichtet in P die Senkrechte zu g.', ['auf der Geraden g', 'auf einer Parallelen zu g', 'auf einem Kreis um P']],
] as const;

export const M06_GW_16 = familie('M06-GW-16', 'RS-M6-LB2', 6, [
  {
    'konstruktion-waehlen': (r) => {
      const art = r.pick(KON_ARTEN);
      const dreh = r.int(0, 5) * 30;
      const w = r.int(10, 22) * 5;
      return {
        params: { art, dreh, w },
        text: `Welche Abbildung zeigt die Konstruktion: ${KON[art].bild}? Die konstruierte Linie ist hervorgehoben. Wähle aus.`,
        antwort: waehleBild(konstruktion(art, dreh, w), KON_ARTEN.filter((x) => x !== art).map((x) => konstruktion(x, dreh, w))),
        tipps: ['Achte darauf, welche Punkte gegeben sind: zwei Endpunkte, ein Scheitel oder ein Punkt und eine Gerade.', 'Liegt der gegebene Punkt auf der Geraden oder daneben?'],
        loesung: [`Die Schritte sind: ${KON[art].schritte(KON[art].namen[0]!).join(' ')}`],
      };
    },
  },
  {
    'schritte-ordnen': (r) => ordne(r, ['mittelsenkrechte', 'winkelhalbierende']),
  },
  {
    'schritte-ordnen-lot': (r) => ordne(r, ['lot', 'senkrechte']),
    'konstruktion-anwenden': (r) => {
      const i = r.int(0, ANWENDUNG.length - 1);
      const [frage, richtig, grund, falsch] = ANWENDUNG[i]!;
      return {
        params: { fall: i },
        text: `${frage} Wähle aus.`,
        antwort: waehleText(richtig, falsch),
        tipps: ['Welche Bedingung muss der gesuchte Ort erfüllen: gleicher Abstand zu zwei Punkten, gleicher Abstand zu zwei Schenkeln oder ein rechter Winkel?', 'Zeichne eine Skizze und probiere einige Punkte aus.'],
        loesung: [grund],
      };
    },
  },
]);

export const winkelGeneratoren = [M05_GW_11, M06_GW_15, M06_GW_16];
export const datenGeneratoren = [M05_GW_12];
