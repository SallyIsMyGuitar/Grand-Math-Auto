// BU-3: Fehler finden (Jgst. 6 bis 9). Eine Rechnung steht Zeile für Zeile da; gesucht ist die Zeile mit dem Fehler.
// Nach einem Fehler wird mit dem falschen Zwischenergebnis richtig weitergerechnet. Fachlich abgenommen (BU-F1).
import type { RandomSource } from '../../random';
import type { TaskFigure } from '../../types';
import { bruchTex, familie, ggt, summe, waehleFormel, ziehe } from '../grundwissen/bau';
import type { Entwurf, Zeile } from '../welten34/bau';
import { strahlenfigur } from '../welten34/m09Geometrie';

interface Fehlweg {
  /** Nummer der fehlerhaften Zeile (ab 1). */
  readonly zeile: number;
  readonly zeilen: readonly string[];
  readonly warum: string;
}
interface Rechnung {
  readonly params: Record<string, unknown>;
  readonly text: string;
  /** Aufgabe oberhalb von Zeile 1; fehlt bei Rechnungen, die mit dem Ansatz beginnen. */
  readonly start?: string;
  readonly figur?: TaskFigure;
  readonly richtig: readonly string[];
  readonly fehlwege: readonly Fehlweg[];
  readonly tipps: readonly [Zeile, Zeile];
}

/** Offene Frage: Weil auch „Alle Zeilen sind richtig.“ stimmen kann, darf der Text keinen Fehler voraussetzen. */
const PRUEFFRAGE = 'Prüfe die Rechnung. Sind alle Zeilen richtig? Falls nicht, wähle die erste fehlerhafte Zeile aus.';

/** Etwa jede fünfte Rechnung ist richtig: Auch „kein Fehler“ muss eine ernsthafte Möglichkeit sein. */
function rechnungPruefen(r: RandomSource, a: Rechnung): Entwurf {
  const fehlweg = r.int(1, 5) === 1 ? null : r.pick(a.fehlwege);
  const zeilen = fehlweg?.zeilen ?? a.richtig;
  /** Führendes Minus als Vorzeichen: Ohne Gruppe setzt KaTeX den Abstand eines Rechenzeichens. */
  const satz = (f: string): string => (f.startsWith('-') ? `{${f}}` : f);
  const reihe = [...(a.start === undefined ? [] : [`&\\ ${satz(a.start)}`]), ...zeilen.map((f, i) => `\\text{Zeile ${i + 1}:}\\quad &\\ ${satz(f)}`)];
  const optionen = [...zeilen.map((_, i) => ({ text: `Zeile ${i + 1}`, correct: fehlweg?.zeile === i + 1 })), { text: 'Alle Zeilen sind richtig.', correct: fehlweg === null }];
  return {
    params: { ...a.params, fehlerzeile: fehlweg?.zeile ?? 0, zeilen: zeilen.join(' ; '), start: a.start ?? '' },
    text: `${a.text} ${PRUEFFRAGE}`,
    formel: `\\begin{aligned} ${reihe.join(' \\\\ ')} \\end{aligned}`,
    ...(a.figur ? { figur: a.figur } : {}),
    antwort: { art: 'auswahl', optionen, geordnet: true },
    tipps: a.tipps,
    loesung: [
      fehlweg ? `Zeile ${fehlweg.zeile} ist falsch. ${fehlweg.warum}` : 'Alle Zeilen sind richtig.',
      ...a.richtig.map((f, i): Zeile => [fehlweg ? `Zeile ${i + 1} richtig:` : `Zeile ${i + 1}:`, f]),
    ],
  };
}

const b = (n: number | string, d: number | string): string => `\\tfrac{${n}}{${d}}`;
const lin = (a: number, c: number): string => summe([a, 'x'], [c, '']);
const qu = (a: number, c: number, e: number): string => summe([a, 'x^{2}'], [c, 'x'], [e, '']);
const cm = (n: number | string, hoch?: 2 | 3): string => `${n}\\ \\text{cm}${hoch ? `^{${hoch}}` : ''}`;
const TIPP_ZEILEN = 'Vergleiche jede Zeile mit der Zeile davor: Ist der Schritt erlaubt?';

export const m06feh01 = familie('M06-FEH-01', 'RS-M6-LB1', 6, [
  {
    'gleicher-nenner': (r) => {
      const [p, q, n] = ziehe(r, (t) => [t.int(1, 9), t.int(1, 9), t.int(3, 12)] as const, ([x, y, m]) => x !== y && ggt(x, m) === 1 && ggt(y, m) === 1 && x + y < 2 * m && x + y !== m && ggt(x + y, m) > 1);
      const s = p + q;
      return rechnungPruefen(r, {
        params: { p, q, n },
        text: 'Jonas addiert zwei Brüche und kürzt das Ergebnis.',
        start: `${b(p, n)} + ${b(q, n)}`,
        richtig: [`= ${b(`${p} + ${q}`, n)}`, `= ${b(s, n)}`, `= ${bruchTex(s, n)}`],
        fehlwege: [
          { zeile: 1, zeilen: [`= ${b(`${p} + ${q}`, `${n} + ${n}`)}`, `= ${b(s, 2 * n)}`, `= ${bruchTex(s, 2 * n)}`], warum: 'Bei gleichen Nennern werden nur die Zähler addiert, der Nenner bleibt.' },
          ...(n % 2 === 0 && s !== n / ggt(s, n) ? [{ zeile: 3, zeilen: [`= ${b(`${p} + ${q}`, n)}`, `= ${b(s, n)}`, `= ${b(s, n / ggt(s, n))}`], warum: 'Beim Kürzen werden Zähler und Nenner durch dieselbe Zahl dividiert.' }] : []),
        ],
        tipps: [TIPP_ZEILEN, 'Was passiert beim Addieren gleichnamiger Brüche mit dem Nenner? Was gehört zum Kürzen?'],
      });
    },
    'bruch-mal-zahl': (r) => {
      const [p, n, c] = ziehe(r, (t) => [t.int(2, 7), t.int(4, 12), t.int(2, 9)] as const, ([x, m, k]) => ggt(x, m) === 1 && ggt(k, m) > 1 && k % m !== 0 && m !== k);
      const g = ggt(c, n);
      return rechnungPruefen(r, {
        params: { p, n, c },
        text: 'Emma multipliziert einen Bruch mit einer natürlichen Zahl und kürzt das Ergebnis.',
        start: `${b(p, n)} \\cdot ${c}`,
        richtig: [`= ${b(`${p} \\cdot ${c}`, n)}`, `= ${b(p * c, n)}`, `= ${bruchTex(p * c, n)}`],
        fehlwege: [
          { zeile: 1, zeilen: [`= ${b(`${p} \\cdot ${c}`, `${n} \\cdot ${c}`)}`, `= ${b(p * c, n * c)}`, `= ${bruchTex(p, n)}`], warum: 'Nur der Zähler wird mit der Zahl multipliziert. Zähler und Nenner zu multiplizieren ist Erweitern.' },
          { zeile: 3, zeilen: [`= ${b(`${p} \\cdot ${c}`, n)}`, `= ${b(p * c, n)}`, `= ${b((p * c) / g, n)}`], warum: 'Beim Kürzen werden Zähler und Nenner durch dieselbe Zahl dividiert.' },
        ],
        tipps: [TIPP_ZEILEN, 'Unterscheide Multiplizieren und Erweitern. Prüfe auch, ob richtig gekürzt wurde.'],
      });
    },
  },
  {
    'verschiedene-nenner': (r) => {
      const [p, m, q, n] = ziehe(r, (t) => [t.int(1, 6), t.int(2, 7), t.int(1, 6), t.int(2, 7)] as const, ([x, u, y, v]) => u !== v && ggt(u, v) === 1 && x < u && y < v && ggt(x, u) === 1 && ggt(y, v) === 1);
      const [e, f, h] = [p * n, q * m, m * n];
      return rechnungPruefen(r, {
        params: { p, m, q, n },
        text: 'Lina addiert zwei Brüche mit verschiedenen Nennern.',
        start: `${b(p, m)} + ${b(q, n)}`,
        richtig: [`= ${b(e, h)} + ${b(f, h)}`, `= ${b(e + f, h)}`],
        fehlwege: [
          { zeile: 1, zeilen: [`= ${b(p, h)} + ${b(q, h)}`, `= ${b(p + q, h)}`], warum: 'Beim Erweitern werden Zähler und Nenner mit derselben Zahl multipliziert.' },
          { zeile: 2, zeilen: [`= ${b(e, h)} + ${b(f, h)}`, `= ${b(e + f, 2 * h)}`], warum: 'Bei gleichen Nennern werden nur die Zähler addiert, der Nenner bleibt.' },
        ],
        tipps: [TIPP_ZEILEN, `Der Hauptnenner ist ${h}. Prüfe, ob beide Brüche richtig erweitert sind.`],
      });
    },
    'bruch-durch-bruch': (r) => {
      const [p, m, q, n] = ziehe(r, (t) => [t.int(1, 7), t.int(2, 9), t.int(2, 7), t.int(2, 9)] as const, ([x, u, y, v]) => ggt(x, u) === 1 && ggt(y, v) === 1 && y !== v && u !== v && x * v !== u * y && x * y !== u * v && x !== u);
      return rechnungPruefen(r, {
        params: { p, m, q, n },
        text: 'Malik dividiert einen Bruch durch einen Bruch.',
        start: `${b(p, m)} : ${b(q, n)}`,
        richtig: [`= ${b(p, m)} \\cdot ${b(n, q)}`, `= ${b(`${p} \\cdot ${n}`, `${m} \\cdot ${q}`)}`, `= ${bruchTex(p * n, m * q)}`],
        fehlwege: [
          { zeile: 1, zeilen: [`= ${b(m, p)} \\cdot ${b(q, n)}`, `= ${b(`${m} \\cdot ${q}`, `${p} \\cdot ${n}`)}`, `= ${bruchTex(m * q, p * n)}`], warum: 'Multipliziert wird mit dem Kehrwert des Divisors, also des zweiten Bruchs.' },
          { zeile: 1, zeilen: [`= ${b(p, m)} \\cdot ${b(q, n)}`, `= ${b(`${p} \\cdot ${q}`, `${m} \\cdot ${n}`)}`, `= ${bruchTex(p * q, m * n)}`], warum: 'Beim Wechsel von „geteilt“ zu „mal“ fehlt der Kehrwert des zweiten Bruchs.' },
          { zeile: 2, zeilen: [`= ${b(p, m)} \\cdot ${b(n, q)}`, `= ${b(`${p} \\cdot ${q}`, `${m} \\cdot ${n}`)}`, `= ${bruchTex(p * q, m * n)}`], warum: 'Beim Multiplizieren gilt: Zähler mal Zähler, Nenner mal Nenner.' },
        ],
        tipps: [TIPP_ZEILEN, 'Welcher der beiden Brüche wird beim Dividieren umgedreht?'],
      });
    },
  },
  {
    'punkt-vor-strich': (r) => {
      const [p, q, n, c] = ziehe(r, (t) => [t.int(1, 7), t.int(1, 7), t.int(3, 11), t.int(2, 6)] as const, ([x, y, m, k]) => x < m && y < m && ggt(x, m) === 1 && ggt(y, m) === 1 && ggt(x + k * y, m) === 1);
      const s = p + c * q;
      return rechnungPruefen(r, {
        params: { p, q, n, c },
        text: 'Nele berechnet den Wert eines Terms.',
        start: `${b(p, n)} + ${b(q, n)} \\cdot ${c}`,
        richtig: [`= ${b(p, n)} + ${b(c * q, n)}`, `= ${b(s, n)}`],
        fehlwege: [
          { zeile: 1, zeilen: [`= ${b(p + q, n)} \\cdot ${c}`, `= ${b((p + q) * c, n)}`], warum: 'Punktrechnung geht vor Strichrechnung: Zuerst wird multipliziert.' },
          { zeile: 1, zeilen: [`= ${b(p, n)} + ${b(c * q, c * n)}`, `= ${b(c * p + c * q, c * n)}`], warum: 'Beim Multiplizieren mit einer natürlichen Zahl ändert sich nur der Zähler.' },
          { zeile: 2, zeilen: [`= ${b(p, n)} + ${b(c * q, n)}`, `= ${b(s, 2 * n)}`], warum: 'Bei gleichen Nennern werden nur die Zähler addiert, der Nenner bleibt.' },
        ],
        tipps: ['Welche Rechenart kommt zuerst?', TIPP_ZEILEN],
      });
    },
    'klammer-nach-minus': (r) => {
      const [n, p, q, s] = ziehe(r, (t) => [t.pick([7, 11, 13]), t.int(5, 12), t.int(3, 8), t.int(1, 6)] as const, ([m, x, y, w]) => y > w && x > y + w && x % m !== 0 && (x - y + w) % m !== 0 && (x - y - w) % m !== 0);
      return rechnungPruefen(r, {
        params: { n, p, q, s },
        text: 'Ole löst zuerst die Klammer auf.',
        start: `${b(p, n)} - (${b(q, n)} - ${b(s, n)})`,
        richtig: [`= ${b(p, n)} - ${b(q, n)} + ${b(s, n)}`, `= ${b(p - q + s, n)}`],
        fehlwege: [
          { zeile: 1, zeilen: [`= ${b(p, n)} - ${b(q, n)} - ${b(s, n)}`, `= ${b(p - q - s, n)}`], warum: 'Steht ein Minus vor der Klammer, ändern sich beim Auflösen alle Vorzeichen in der Klammer.' },
          { zeile: 2, zeilen: [`= ${b(p, n)} - ${b(q, n)} + ${b(s, n)}`, `= ${b(p - q - s, n)}`], warum: `Der letzte Bruch wird addiert, nicht subtrahiert.` },
        ],
        tipps: ['Was bewirkt das Minus vor der Klammer?', 'Rechne zur Kontrolle zuerst den Wert in der Klammer aus.'],
      });
    },
  },
]);

export const m06feh02 = familie('M06-FEH-02', 'RS-M6-LB3', 6, [
  {
    dreiecksflaeche: (r) => {
      const [g, h] = ziehe(r, (t) => [t.int(4, 16), t.int(3, 12)] as const, ([x, y]) => (x * y) % 2 === 0 && x !== y);
      const A = (g * h) / 2;
      return rechnungPruefen(r, {
        params: { g, h, groesse: 'A', wert: A, dim: 2 },
        text: `Ein Dreieck hat die Grundlinie ${g} cm und die zugehörige Höhe ${h} cm. Tara berechnet den Flächeninhalt.`,
        richtig: [`A = ${b(1, 2)} \\cdot ${cm(g)} \\cdot ${cm(h)}`, `A = ${cm(A, 2)}`],
        fehlwege: [
          { zeile: 1, zeilen: [`A = ${cm(g)} \\cdot ${cm(h)}`, `A = ${cm(g * h, 2)}`], warum: 'Grundlinie mal Höhe ergibt ein Parallelogramm. Das Dreieck ist nur halb so groß.' },
          { zeile: 2, zeilen: [`A = ${b(1, 2)} \\cdot ${cm(g)} \\cdot ${cm(h)}`, `A = ${cm(A)}`], warum: 'Ein Flächeninhalt wird in cm² angegeben, nicht in cm.' },
          { zeile: 2, zeilen: [`A = ${b(1, 2)} \\cdot ${cm(g)} \\cdot ${cm(h)}`, `A = ${cm(g * h, 2)}`], warum: 'Das Produkt muss noch halbiert werden.' },
        ],
        tipps: ['Wie heißt die Formel für den Flächeninhalt eines Dreiecks?', 'Prüfe Ansatz, Rechnung und Einheit nacheinander.'],
      });
    },
    'umfang-des-rechtecks': (r) => {
      const [p, q] = ziehe(r, (t) => [t.int(3, 15), t.int(3, 15)] as const, ([x, y]) => x !== y && x * y !== 2 * (x + y));
      const u = 2 * (p + q);
      return rechnungPruefen(r, {
        params: { p, q, groesse: 'u', wert: u, dim: 1 },
        text: `Ein Rechteck ist ${p} cm lang und ${q} cm breit. Samir berechnet den Umfang.`,
        richtig: [`u = 2 \\cdot ${cm(p)} + 2 \\cdot ${cm(q)}`, `u = ${cm(2 * p)} + ${cm(2 * q)}`, `u = ${cm(u)}`],
        fehlwege: [
          { zeile: 1, zeilen: [`u = 2 \\cdot ${cm(p)} + ${cm(q)}`, `u = ${cm(2 * p)} + ${cm(q)}`, `u = ${cm(2 * p + q)}`], warum: 'Beide Seiten kommen im Rechteck zweimal vor.' },
          { zeile: 3, zeilen: [`u = 2 \\cdot ${cm(p)} + 2 \\cdot ${cm(q)}`, `u = ${cm(2 * p)} + ${cm(2 * q)}`, `u = ${cm(u, 2)}`], warum: 'Der Umfang ist eine Länge und wird in cm angegeben, nicht in cm².' },
        ],
        tipps: ['Der Umfang ist die Summe aller vier Seitenlängen.', 'Prüfe Ansatz, Rechnung und Einheit nacheinander.'],
      });
    },
  },
  {
    'falsche-umrechnung': (r) => {
      const [k, l, m, n] = [r.int(2, 9), r.int(2, 9), r.int(2, 9), r.int(2, 9)];
      const e = (w: number | string, u: string, h: number): string => `${w}\\ \\text{${u}}^{${h}}`;
      const paare = [
        { richtig: `${e(k, 'm', 2)} = ${e(100 * k, 'dm', 2)}`, falsch: `${e(k, 'm', 2)} = ${e(10 * k, 'dm', 2)}`, regel: 'Bei Flächeneinheiten ist die Umrechnungszahl 100.' },
        { richtig: `${e(l, 'cm', 2)} = ${e(100 * l, 'mm', 2)}`, falsch: `${e(l, 'cm', 2)} = ${e(10 * l, 'mm', 2)}`, regel: 'Bei Flächeneinheiten ist die Umrechnungszahl 100.' },
        { richtig: `${e(m, 'dm', 3)} = ${e(1000 * m, 'cm', 3)}`, falsch: `${e(m, 'dm', 3)} = ${e(100 * m, 'cm', 3)}`, regel: 'Bei Raumeinheiten ist die Umrechnungszahl 1000.' },
        { richtig: `${e(n, 'm', 3)} = ${e(1000 * n, 'dm', 3)}`, falsch: `${e(n, 'm', 3)} = ${e(10 * n, 'dm', 3)}`, regel: 'Bei Raumeinheiten ist die Umrechnungszahl 1000.' },
      ];
      const i = r.int(0, 3);
      const f = paare[i]!;
      return {
        params: { k, l, m, n, i },
        text: 'Drei Umrechnungen sind richtig, eine ist falsch. Welche ist falsch?',
        antwort: waehleFormel(f.falsch, paare.filter((p) => p !== f).map((p) => p.richtig)),
        tipps: ['Achte auf die Hochzahl der Einheit: Geht es um eine Fläche oder um einen Raum?', 'Von Einheit zu Einheit ist die Umrechnungszahl bei Flächen 100 und bei Räumen 1000.'],
        loesung: [f.regel, ['Richtig ist:', f.richtig]],
      };
    },
    parallelogramm: (r) => {
      const [a, h] = ziehe(r, (t) => [t.int(5, 14), t.int(3, 9)] as const, ([x, y]) => x !== y);
      const c = h + r.int(1, 3);
      return rechnungPruefen(r, {
        params: { a, h, c, groesse: 'A', wert: a * h, dim: 2 },
        text: `Ein Parallelogramm hat die Seiten a = ${a} cm und b = ${c} cm. Die Höhe zur Seite a ist ${h} cm lang. Ida berechnet den Flächeninhalt.`,
        richtig: [`A = ${cm(a)} \\cdot ${cm(h)}`, `A = ${cm(a * h, 2)}`],
        fehlwege: [
          { zeile: 1, zeilen: [`A = ${cm(a)} \\cdot ${cm(c)}`, `A = ${cm(a * c, 2)}`], warum: 'Multipliziert wird die Seite mit der zugehörigen Höhe, nicht mit der anderen Seite.' },
          { zeile: 1, zeilen: [`A = ${b(1, 2)} \\cdot ${cm(a)} \\cdot ${cm(h)}`, `A = ${cm(`${b(1, 2)} \\cdot ${a * h}`, 2)}`], warum: 'Der Faktor ½ gehört zur Formel für das Dreieck.' },
          { zeile: 2, zeilen: [`A = ${cm(a)} \\cdot ${cm(h)}`, `A = ${cm(a * h)}`], warum: 'Ein Flächeninhalt wird in cm² angegeben, nicht in cm.' },
        ],
        tipps: ['Welche der drei Längen brauchst du für den Flächeninhalt gar nicht?', 'Prüfe Ansatz, Rechnung und Einheit nacheinander.'],
      });
    },
  },
  {
    trapezflaeche: (r) => {
      const [a, c, h] = ziehe(r, (t) => [t.int(6, 16), t.int(3, 12), t.int(3, 10)] as const, ([x, y, w]) => x > y && (x + y) % 2 === 0 && x % 2 === 0 && w % 2 === 0);
      const A = ((a + c) / 2) * h;
      return rechnungPruefen(r, {
        params: { a, c, h, groesse: 'A', wert: A, dim: 2 },
        text: `Ein Trapez hat die parallelen Seiten a = ${a} cm und c = ${c} cm. Die Höhe ist ${h} cm lang. Finn berechnet den Flächeninhalt.`,
        richtig: [`A = ${b(1, 2)} \\cdot ${cm(`(${a} + ${c})`)} \\cdot ${cm(h)}`, `A = ${b(1, 2)} \\cdot ${cm(a + c)} \\cdot ${cm(h)}`, `A = ${cm(A, 2)}`],
        fehlwege: [
          { zeile: 1, zeilen: [`A = ${cm(`(${a} + ${c})`)} \\cdot ${cm(h)}`, `A = ${cm(a + c)} \\cdot ${cm(h)}`, `A = ${cm(2 * A, 2)}`], warum: 'In der Formel für das Trapez fehlt der Faktor ½.' },
          { zeile: 2, zeilen: [`A = ${b(1, 2)} \\cdot ${cm(`(${a} + ${c})`)} \\cdot ${cm(h)}`, `A = ${cm(a / 2 + c)} \\cdot ${cm(h)}`, `A = ${cm((a / 2 + c) * h, 2)}`], warum: 'Zuerst wird die Klammer berechnet. Der Faktor ½ gilt für die ganze Summe.' },
          { zeile: 3, zeilen: [`A = ${b(1, 2)} \\cdot ${cm(`(${a} + ${c})`)} \\cdot ${cm(h)}`, `A = ${b(1, 2)} \\cdot ${cm(a + c)} \\cdot ${cm(h)}`, `A = ${cm(2 * A, 2)}`], warum: 'Das Produkt muss noch halbiert werden.' },
        ],
        tipps: ['Wie heißt die Formel für den Flächeninhalt eines Trapezes?', 'Prüfe Ansatz, Klammer und Ergebnis nacheinander.'],
      });
    },
    quaderoberflaeche: (r) => {
      const [x, y, w] = ziehe(r, (t) => [t.int(2, 9), t.int(2, 9), t.int(2, 9)] as const, ([p, q, s]) => new Set([p, q, s]).size === 3);
      const S = x * y + x * w + y * w;
      const fl = (n: number | string): string => cm(n, 2);
      // Einheit hinter der Klammer: Mit cm² an jedem Summanden wird die Zeile breiter als das Aufgabenfeld am iPad.
      const klammer = fl(`(${x * y} + ${x * w} + ${y * w})`);
      return rechnungPruefen(r, {
        params: { x, y, w, groesse: 'O', wert: 2 * S, dim: 2 },
        text: `Ein Quader ist ${x} cm lang, ${y} cm breit und ${w} cm hoch. Zoe berechnet den Oberflächeninhalt.`,
        richtig: [`O = 2 \\cdot ${klammer}`, `O = 2 \\cdot ${fl(S)}`, `O = ${fl(2 * S)}`],
        fehlwege: [
          { zeile: 1, zeilen: [`O = ${klammer}`, `O = ${fl(`(${x * y + x * w} + ${y * w})`)}`, `O = ${fl(S)}`], warum: 'Jede Fläche kommt am Quader zweimal vor.' },
          { zeile: 2, zeilen: [`O = 2 \\cdot ${klammer}`, `O = ${fl(2 * x * y)} + ${fl(x * w + y * w)}`, `O = ${fl(2 * x * y + x * w + y * w)}`], warum: 'Der Faktor 2 gilt für die ganze Klammer, nicht nur für die erste Fläche.' },
          { zeile: 3, zeilen: [`O = 2 \\cdot ${klammer}`, `O = 2 \\cdot ${fl(S)}`, `O = ${cm(2 * S, 3)}`], warum: 'Ein Oberflächeninhalt wird in cm² angegeben. Die Einheit cm³ gehört zum Volumen.' },
        ],
        tipps: ['Wie viele Flächen hat ein Quader, und welche sind gleich groß?', 'Prüfe Ansatz, Klammer und Einheit nacheinander.'],
      });
    },
  },
]);

/** Vier Umformungen, eine davon falsch. */
interface Umformung { readonly richtig: string; readonly falsch: string; readonly regel: string }
function falscheUmformung(r: RandomSource, liste: readonly Umformung[], params: Record<string, unknown>, tipps: readonly [Zeile, Zeile]): Entwurf {
  const i = r.int(0, liste.length - 1);
  const f = liste[i]!;
  return {
    params: { ...params, i },
    text: 'Drei Umformungen sind richtig, eine ist falsch. Welche ist falsch?',
    antwort: waehleFormel(f.falsch, liste.filter((u) => u !== f).map((u) => u.richtig)),
    tipps,
    loesung: [f.regel, ['Richtig ist:', f.richtig]],
  };
}

export const m07feh01 = familie('M07-FEH-01', 'RS-M7-LB4', 7, [
  {
    'falsche-potenzregel': (r) => {
      const [k, l, m, n, p, q, s, t, u] = [r.int(3, 6), r.int(2, 5), r.int(6, 9), r.int(2, 4), r.int(3, 5), r.int(3, 4), r.int(2, 5), r.int(2, 5), r.int(3, 6)];
      const v = u === l ? u + 1 : u;
      return falscheUmformung(r, [
        { richtig: `x^{${k}} \\cdot x^{${v}} = x^{${k + v}}`, falsch: `x^{${k}} \\cdot x^{${v}} = x^{${k * v}}`, regel: 'Beim Multiplizieren von Potenzen mit gleicher Basis werden die Hochzahlen addiert.' },
        { richtig: `x^{${m}} : x^{${n}} = x^{${m - n}}`, falsch: `x^{${m}} : x^{${n}} = x^{${m + n}}`, regel: 'Beim Dividieren von Potenzen mit gleicher Basis werden die Hochzahlen subtrahiert.' },
        { richtig: `(x^{${p}})^{${q}} = x^{${p * q}}`, falsch: `(x^{${p}})^{${q}} = x^{${p + q}}`, regel: 'Beim Potenzieren einer Potenz werden die Hochzahlen multipliziert.' },
        { richtig: `(${s}x)^{2} = ${s * s}x^{2}`, falsch: `(${s}x)^{2} = ${s}x^{2}`, regel: 'Die Hochzahl gilt für jeden Faktor in der Klammer.' },
      ], { k, v, m, n, p, q, s, t }, ['Prüfe jede Umformung einzeln: Welches Potenzgesetz gehört dazu?', 'Schreibe die Potenzen als Produkt aus und zähle die Faktoren.']);
    },
    'falsche-termumformung': (r) => {
      const [a, c, d, e, f, g, h] = ziehe(r, (t) => [t.int(2, 9), t.int(2, 9), t.int(5, 9), t.int(2, 4), t.int(2, 6), t.int(2, 9), t.int(3, 6)] as const, ([x, y, u, v]) => x !== y && u - v >= 2);
      return falscheUmformung(r, [
        { richtig: `${a}x + ${c} + x = ${a + 1}x + ${c}`, falsch: `${a}x + ${c} = ${a + c}x`, regel: `${a}x und ${c} sind nicht gleichartig. Der Term lässt sich nicht weiter zusammenfassen.` },
        { richtig: `${d}x - ${e}x = ${d - e}x`, falsch: `${d}x - ${e}x = ${d - e}`, regel: 'Nur die Koeffizienten werden verrechnet, die Variable bleibt.' },
        { richtig: `${f}(x + ${g}) = ${f}x + ${f * g}`, falsch: `${f}(x + ${g}) = ${f}x + ${g}`, regel: 'Der Faktor vor der Klammer wird mit jedem Summanden multipliziert.' },
        { richtig: `${h} \\cdot ${e}x = ${h * e}x`, falsch: `${h} \\cdot ${e}x = ${h + e}x`, regel: 'Die beiden Zahlen werden multipliziert, nicht addiert.' },
      ], { a, c, d, e, f, g, h }, ['Setze eine Zahl für x ein, zum Beispiel x = 2, und vergleiche beide Seiten.', 'Achte darauf, welche Glieder gleichartig sind.']);
    },
  },
  {
    'gleichung-mit-minusklammer': (r) => {
      // p − q(x − s) = c
      const [p, q, s, x] = ziehe(r, (t) => [t.int(5, 20), t.int(2, 6), t.int(2, 8), t.int(-6, 9)] as const, ([, , y, w]) => w !== 0 && w !== y);
      const c = p - q * (x - s);
      const k = p + q * s;
      const falsch2 = c - k + 2 * q * s; // p − qx − qs = c
      return rechnungPruefen(r, {
        params: { p, q, s, c, x },
        text: 'Paula löst eine Gleichung.',
        start: `${p} - ${q}(x - ${s}) = ${c}`,
        richtig: [`${p} - ${q}x + ${q * s} = ${c}`, `-${q}x = ${c - k}`, `x = ${x}`],
        fehlwege: [
          { zeile: 1, zeilen: [`${p} - ${q}x - ${q * s} = ${c}`, `-${q}x = ${falsch2}`, `x = ${bruchTex(-falsch2, q)}`], warum: 'Minus mal Minus ergibt Plus: Das Vorzeichen des zweiten Glieds in der Klammer ändert sich.' },
          { zeile: 3, zeilen: [`${p} - ${q}x + ${q * s} = ${c}`, `-${q}x = ${c - k}`, `x = ${-x}`], warum: `Beide Seiten werden durch −${q} dividiert. Dabei ändert sich das Vorzeichen.` },
        ],
        tipps: [TIPP_ZEILEN, 'Achte auf das Minus vor der Klammer und beim letzten Schritt.'],
      });
    },
  },
  {
    'ungleichung-umformen': (r) => {
      const [a, c, x] = ziehe(r, (t) => [t.int(2, 6), t.int(2, 15), t.int(-7, 9)] as const, ([, , w]) => w !== 0);
      const [rel, um] = r.pick([['<', '>'], ['>', '<'], ['\\leq', '\\geq'], ['\\geq', '\\leq']] as const);
      const d = c - a * x;
      return rechnungPruefen(r, {
        params: { a, c, d, x, rel },
        text: 'Leon löst eine Ungleichung.',
        start: `${c} - ${a}x ${rel} ${d}`,
        richtig: [`-${a}x ${rel} ${d - c}`, `x ${um} ${x}`],
        fehlwege: [
          { zeile: 2, zeilen: [`-${a}x ${rel} ${d - c}`, `x ${rel} ${x}`], warum: 'Beim Dividieren durch eine negative Zahl dreht sich das Ungleichheitszeichen um.' },
          { zeile: 1, zeilen: [`-${a}x ${rel} ${d + c}`, `x ${um} ${bruchTex(-d - c, a)}`], warum: `${c} wird auf beiden Seiten subtrahiert, nicht addiert.` },
        ],
        tipps: [TIPP_ZEILEN, 'Was passiert mit dem Ungleichheitszeichen, wenn du durch eine negative Zahl dividierst?'],
      });
    },
  },
]);

export const m08feh01 = familie('M08-FEH-01', 'RS-M8-LB3', 8, [
  {
    minusklammer: (r) => {
      const [a, c, d] = ziehe(r, (t) => [t.int(4, 12), t.int(2, 9), t.int(2, 12)] as const, ([x, y]) => x - y >= 2);
      return rechnungPruefen(r, {
        params: { a, c, d },
        text: 'Hannah vereinfacht einen Term.',
        start: `${a}x - (${c}x - ${d})`,
        richtig: [`= ${a}x - ${c}x + ${d}`, `= ${lin(a - c, d)}`],
        fehlwege: [
          { zeile: 1, zeilen: [`= ${a}x - ${c}x - ${d}`, `= ${lin(a - c, -d)}`], warum: 'Steht ein Minus vor der Klammer, ändern sich beim Auflösen alle Vorzeichen in der Klammer.' },
          { zeile: 2, zeilen: [`= ${a}x - ${c}x + ${d}`, `= ${lin(a - c + d, 0)}`], warum: 'Glieder mit x und Zahlen ohne x sind nicht gleichartig.' },
        ],
        tipps: ['Was bewirkt das Minus vor der Klammer?', TIPP_ZEILEN],
      });
    },
    'summe-mal-summe': (r) => {
      const [a, c] = ziehe(r, (t) => [t.int(2, 9), t.int(2, 9)] as const, ([x, y]) => x !== y);
      return rechnungPruefen(r, {
        params: { a, c },
        text: 'Noah multipliziert zwei Klammern aus.',
        start: `(x + ${a})(x - ${c})`,
        richtig: [`= x^{2} - ${c}x + ${a}x - ${a * c}`, `= ${qu(1, a - c, -a * c)}`],
        fehlwege: [
          { zeile: 1, zeilen: [`= x \\cdot x - ${a} \\cdot ${c}`, `= ${qu(1, 0, -a * c)}`], warum: 'Jedes Glied der ersten Klammer wird mit jedem Glied der zweiten Klammer multipliziert. Zwei Produkte fehlen.' },
          { zeile: 1, zeilen: [`= x^{2} - ${c}x + ${a}x + ${a * c}`, `= ${qu(1, a - c, a * c)}`], warum: 'Plus mal Minus ergibt Minus.' },
          { zeile: 2, zeilen: [`= x^{2} - ${c}x + ${a}x - ${a * c}`, `= ${qu(1, a + c, -a * c)}`], warum: `Aus −${c}x und +${a}x wird ${lin(a - c, 0).replace('-', '−')}.` },
        ],
        tipps: ['Wie viele Produkte entstehen, wenn du zwei Klammern mit je zwei Gliedern multiplizierst?', TIPP_ZEILEN],
      });
    },
  },
  {
    'binomische-formel': (r) => {
      const [a, c] = ziehe(r, (t) => [t.int(2, 6), t.int(2, 9)] as const, ([x, y]) => ggt(x, y) === 1);
      const minus = r.bool();
      const v = minus ? '-' : '+';
      const w = minus ? -1 : 1;
      return rechnungPruefen(r, {
        params: { a, c, minus },
        text: 'Amira wendet eine binomische Formel an.',
        start: `(${a}x ${v} ${c})^{2}`,
        richtig: [`= (${a}x)^{2} ${v} 2 \\cdot ${a}x \\cdot ${c} + ${c}^{2}`, `= ${qu(a * a, w * 2 * a * c, c * c)}`],
        fehlwege: [
          { zeile: 1, zeilen: [`= (${a}x)^{2} ${v} ${c}^{2}`, `= ${qu(a * a, 0, w * c * c)}`], warum: 'Das doppelte Produkt aus beiden Gliedern fehlt.' },
          { zeile: 1, zeilen: [`= (${a}x)^{2} ${v} ${a}x \\cdot ${c} + ${c}^{2}`, `= ${qu(a * a, w * a * c, c * c)}`], warum: 'Das Produkt aus beiden Gliedern kommt zweimal vor.' },
          { zeile: 2, zeilen: [`= (${a}x)^{2} ${v} 2 \\cdot ${a}x \\cdot ${c} + ${c}^{2}`, `= ${qu(a, w * 2 * a * c, c * c)}`], warum: `Auch die Zahl ${a} wird quadriert.` },
        ],
        tipps: ['Wie viele Glieder hat das Ergebnis der ersten und der zweiten binomischen Formel?', TIPP_ZEILEN],
      });
    },
  },
  {
    bruchgleichung: (r) => {
      // a/(x + b) = c/x mit x = bc/(a − c)
      const [a, c, d, x] = ziehe(r, (t) => {
        const [p, q, s] = [t.int(3, 12), t.int(2, 9), t.int(1, 9)] as const;
        return [p, q, s, (s * q) / (p - q)] as const;
      }, ([p, q, s, w]) => p > q && Number.isInteger(w) && w > 0 && w <= 20 && s > 1);
      return rechnungPruefen(r, {
        params: { a, c, d, x },
        text: 'Felix löst eine Bruchgleichung.',
        start: `\\frac{${a}}{x + ${d}} = \\frac{${c}}{x}`,
        richtig: [`${a}x = ${c}(x + ${d})`, `${a}x = ${c}x + ${c * d}`, `x = ${x}`],
        fehlwege: [
          { zeile: 1, zeilen: [`${a}(x + ${d}) = ${c}x`, `${a}x + ${a * d} = ${c}x`, `x = ${bruchTex(-a * d, a - c)}`], warum: 'Über Kreuz wird jeder Zähler mit dem Nenner der anderen Seite multipliziert.' },
          { zeile: 2, zeilen: [`${a}x = ${c}(x + ${d})`, `${a}x = ${c}x + ${d}`, `x = ${bruchTex(d, a - c)}`], warum: 'Der Faktor vor der Klammer wird mit jedem Summanden multipliziert.' },
        ],
        tipps: ['Multipliziere selbst über Kreuz und vergleiche mit Zeile 1.', TIPP_ZEILEN],
      });
    },
    'gleichung-mit-quadrat': (r) => {
      const [a, x] = ziehe(r, (t) => [t.int(2, 7), t.int(-6, 9)] as const, ([p, w]) => w !== 0 && w !== -p && 2 * w + p !== 0);
      const d = 2 * a * x + a * a;
      return rechnungPruefen(r, {
        params: { a, d, x },
        text: 'Romy löst eine Gleichung.',
        start: `(x + ${a})^{2} = ${qu(1, 0, d)}`,
        richtig: [`x^{2} + ${2 * a}x + ${a * a} = ${qu(1, 0, d)}`, `${2 * a}x = ${d - a * a}`, `x = ${x}`],
        fehlwege: [
          { zeile: 1, zeilen: [`x^{2} + ${a}x + ${a * a} = ${qu(1, 0, d)}`, `${a}x = ${d - a * a}`, `x = ${2 * x}`], warum: 'In der binomischen Formel kommt das Produkt aus beiden Gliedern zweimal vor.' },
          { zeile: 2, zeilen: [`x^{2} + ${2 * a}x + ${a * a} = ${qu(1, 0, d)}`, `${2 * a}x = ${d + a * a}`, `x = ${bruchTex(d + a * a, 2 * a)}`], warum: `${a * a} wird auf beiden Seiten subtrahiert, nicht addiert.` },
        ],
        tipps: ['Wende selbst die binomische Formel an und vergleiche mit Zeile 1.', TIPP_ZEILEN],
      });
    },
  },
]);

const TRI = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]] as const;
const ue = (s: string): string => `\\lvert\\overline{${s}}\\rvert`;

export const m09feh01 = familie('M09-FEH-01', 'RS-M9-LB3', 9, [
  {
    'kathete-berechnen': (r) => {
      const [p, q, c] = r.pick(TRI);
      const [k, a] = r.bool() ? [p, q] : [q, p];
      return rechnungPruefen(r, {
        params: { c, k, groesse: 'a', wert: a, dim: 0 },
        text: `In einem rechtwinkligen Dreieck ist die Hypotenuse ${c} cm lang, eine Kathete ${k} cm. Jule berechnet die Länge a der anderen Kathete in cm.`,
        richtig: [`a^{2} = ${c}^{2} - ${k}^{2}`, `a^{2} = ${a * a}`, `a = ${a}`],
        fehlwege: [
          { zeile: 1, zeilen: [`a^{2} = ${c}^{2} + ${k}^{2}`, `a^{2} = ${c * c + k * k}`, `a = \\sqrt{${c * c + k * k}}`], warum: 'Das Quadrat der Hypotenuse ist die Summe der Kathetenquadrate. Für eine Kathete wird subtrahiert.' },
          { zeile: 2, zeilen: [`a^{2} = ${c}^{2} - ${k}^{2}`, `a^{2} = ${(c - k) * (c - k)}`, `a = ${c - k}`], warum: 'Zuerst wird quadriert, dann subtrahiert.' },
          { zeile: 3, zeilen: [`a^{2} = ${c}^{2} - ${k}^{2}`, `a^{2} = ${a * a}`, `a = ${bruchTex(a * a, 2)}`], warum: 'Gesucht ist die Wurzel, nicht die Hälfte.' },
        ],
        tipps: ['Welche Seite ist die Hypotenuse, und wie lautet der Satz des Pythagoras?', 'Eine Kathete ist immer kürzer als die Hypotenuse.'],
      });
    },
  },
  {
    'falsche-wurzelumformung': (r) => {
      const [[p, q, s], a, c, d, e, f] = [r.pick(TRI.slice(0, 4)), r.int(2, 9), r.pick([2, 3, 5, 6, 7]), r.int(2, 6), r.int(2, 6), r.int(2, 9)] as const;
      return falscheUmformung(r, [
        { richtig: `\\sqrt{${p * p} + ${q * q}} = ${s}`, falsch: `\\sqrt{${p * p} + ${q * q}} = ${p + q}`, regel: 'Aus einer Summe darf nicht gliedweise die Wurzel gezogen werden.' },
        { richtig: `\\sqrt{${a * a} \\cdot ${c}} = ${a}\\sqrt{${c}}`, falsch: `\\sqrt{${a * a} \\cdot ${c}} = ${a * a}\\sqrt{${c}}`, regel: `Beim teilweisen Radizieren kommt die Wurzel aus ${a * a} vor das Wurzelzeichen.` },
        { richtig: `${d}\\sqrt{${c}} + ${e}\\sqrt{${c}} = ${d + e}\\sqrt{${c}}`, falsch: `${d}\\sqrt{${c}} + ${e}\\sqrt{${c}} = ${d + e}\\sqrt{${2 * c}}`, regel: 'Bei gleichen Wurzeln werden nur die Faktoren addiert, der Radikand bleibt.' },
        { richtig: `(${f}\\sqrt{${c}})^{2} = ${f * f * c}`, falsch: `(${f}\\sqrt{${c}})^{2} = ${f * c}`, regel: `Auch der Faktor ${f} wird quadriert.` },
      ], { p, q, a, c, d, e, f }, ['Prüfe jede Umformung einzeln: Welche Regel für Wurzeln gehört dazu?', 'Quadriere zur Kontrolle beide Seiten oder rechne mit einem Näherungswert.']);
    },
    'einsetzen-in-gleichung': (r) => {
      // I: y = mx + t, II: px − y = c
      const [m, t, p, x] = ziehe(r, (u) => [u.int(2, 5), u.int(1, 9), u.int(3, 9), u.int(-5, 8)] as const, ([k, , n, w]) => n - k >= 2 && w !== 0);
      const c = p * x - m * x - t;
      return rechnungPruefen(r, {
        params: { m, t, p, c, x },
        text: `Kian löst ein Gleichungssystem. Er setzt y = ${m}x + ${t} in die Gleichung ${p}x − y = ${c < 0 ? `−${-c}` : c} ein und berechnet x.`,
        richtig: [`${p}x - (${m}x + ${t}) = ${c}`, `${p}x - ${m}x - ${t} = ${c}`, `x = ${x}`],
        fehlwege: [
          { zeile: 2, zeilen: [`${p}x - (${m}x + ${t}) = ${c}`, `${p}x - ${m}x + ${t} = ${c}`, `x = ${bruchTex(c - t, p - m)}`], warum: 'Das Minus vor der Klammer gilt für beide Glieder in der Klammer.' },
          { zeile: 3, zeilen: [`${p}x - (${m}x + ${t}) = ${c}`, `${p}x - ${m}x - ${t} = ${c}`, `x = ${bruchTex(c - t, p - m)}`], warum: `Auf beiden Seiten muss ${t} addiert werden.` },
        ],
        tipps: ['Warum steht in Zeile 1 eine Klammer?', TIPP_ZEILEN],
      });
    },
  },
  {
    strahlensatz: (r) => {
      const [n, d] = r.pick([[3, 2], [5, 2], [4, 3], [5, 3], [3, 1]] as const);
      const [f, g] = [r.int(1, 4), r.int(1, 4)];
      const [za, zc, ab, cd] = [d * f, n * f, d * g, n * g];
      const ac = zc - za;
      return rechnungPruefen(r, {
        params: { za, ac, ab, groesse: 'y', wert: cd, dim: 0 },
        text: `AB ist parallel zu CD. Die Strecke ZA ist ${za} cm lang, AC ist ${ac} cm und AB ist ${ab} cm lang. Mara berechnet die Länge y der Strecke CD in cm.`,
        figur: strahlenfigur(n / d, za, { ab }),
        richtig: [`\\frac{y}{${ab}} = \\frac{${zc}}{${za}}`, `y = \\frac{${zc} \\cdot ${ab}}{${za}}`, `y = ${cd}`],
        fehlwege: [
          { zeile: 1, zeilen: [`\\frac{y}{${ab}} = \\frac{${ac}}{${za}}`, `y = \\frac{${ac} \\cdot ${ab}}{${za}}`, `y = ${bruchTex(ac * ab, za)}`], warum: `Beim zweiten Strahlensatz wird von Z aus gemessen. Gebraucht wird die ganze Strecke ZC mit ${zc} cm.` },
          { zeile: 2, zeilen: [`\\frac{y}{${ab}} = \\frac{${zc}}{${za}}`, `y = \\frac{${za} \\cdot ${ab}}{${zc}}`, `y = ${bruchTex(za * ab, zc)}`], warum: `Beide Seiten werden mit ${ab} multipliziert, der Bruch rechts bleibt erhalten.` },
        ],
        tipps: ['Welche Strecken gehören beim zweiten Strahlensatz zusammen?', ['Der zweite Strahlensatz lautet hier:', `\\frac{${ue('CD')}}{${ue('AB')}} = \\frac{${ue('ZC')}}{${ue('ZA')}}`]],
      });
    },
    kreisflaeche: (r) => {
      const k = ziehe(r, (t) => t.int(3, 12), (w) => w !== 2);
      return rechnungPruefen(r, {
        params: { k, groesse: 'A', wert: `${k * k}pi`, dim: 2 },
        text: `Ein Kreis hat den Durchmesser ${2 * k} cm. Tim berechnet den Flächeninhalt.`,
        richtig: [`A = (${cm(k)})^{2} \\cdot \\pi`, `A = ${k * k}\\pi\\ \\text{cm}^{2}`],
        fehlwege: [
          { zeile: 1, zeilen: [`A = (${cm(2 * k)})^{2} \\cdot \\pi`, `A = ${4 * k * k}\\pi\\ \\text{cm}^{2}`], warum: `In die Formel gehört der Radius, also ${k} cm.` },
          { zeile: 2, zeilen: [`A = (${cm(k)})^{2} \\cdot \\pi`, `A = ${2 * k}\\pi\\ \\text{cm}^{2}`], warum: 'Der Radius wird quadriert, nicht verdoppelt.' },
          { zeile: 1, zeilen: [`A = 2 \\cdot ${cm(k)} \\cdot \\pi`, `A = ${2 * k}\\pi\\ \\text{cm}`], warum: 'Das ist die Formel für den Umfang, nicht für den Flächeninhalt.' },
        ],
        tipps: ['Ist der Radius oder der Durchmesser gegeben?', 'Unterscheide die Formeln für Umfang und Flächeninhalt.'],
      });
    },
  },
]);
