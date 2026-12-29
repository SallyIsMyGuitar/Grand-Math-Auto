// GK-6 Herr Unbekannt (Jgst. 6, LB 5): Grundmenge, Wertetabelle und Wertepaare, Terme aufstellen, Äquivalenz von Termen und
// Gleichungen, Probe, leere Lösungsmenge. Fachlich abgenommen (GK-F1, CR-F1).
import type { RandomSource } from '../../random';
import { bruch, dr, dx, familie, felder, ggt, gitter, kl, menge, punkt, skizze, summe, waehle, waehleFormel, waehleText, z, ziehe } from './bau';

const LB5 = 'RS-M6-LB5';
/** Linearer Term ax + b. */
const lin = (a: number, b: number): string => summe([a, 'x'], [b, '']);
/** Einsetzen von x in ax + b, ausgeschrieben: 3 · (−2) + 5. */
const eingesetzt = (a: number, b: number, x: number): string => `${a === 1 || (a === -1 && x === 0) ? '' : a === -1 ? '-' : `${a} \\cdot `}${a === 1 ? x : kl(x)}${b === 0 ? '' : ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}`}`;
const G = { N: '\\mathbb{N}', Z: '\\mathbb{Z}', Q: '\\mathbb{Q}' } as const;
const GTEXT = { N: 'ℕ', Z: 'ℤ', Q: 'ℚ' } as const;
const mengeTex = (l: readonly number[]): string => `\\{${l.join(';\\ ')}\\}`;

// ---------------------------------------------------------------------------
// M06-GW-17 Grundmenge, Wertetabelle, Wertepaare (GW6-36, 38, 39)
// ---------------------------------------------------------------------------

const wertetabelle = (a: number, b: number, xs: readonly number[]) => ({
  params: { a, b, xs },
  text: 'Lege eine Wertetabelle an: Berechne zu jeder Zahl der Grundmenge G den Termwert.',
  formel: `T(x) = ${lin(a, b)}, \\quad G = ${mengeTex(xs)}`,
  antwort: felder(...xs.map((x) => [`T(${x}) =`, a * x + b])),
  tipps: ['Setze die Zahlen der Grundmenge nacheinander für x ein.', 'Rechne Punkt vor Strich. Setze negative Zahlen beim Einsetzen in Klammern.'],
  loesung: xs.map((x) => ['Einsetzen:', `T(${x}) = ${eingesetzt(a, b, x)} = ${a * x + b}`] as const),
}) as const;

const KG = { xMin: -1, xMax: 6, yMin: -1, yMax: 8 };
const punkte = (a: number, b: number, xs: readonly number[]) => xs.map((x) => [x, a * x + b] as const);
/** Terme, deren Werte für x = 0 … 4 im Gitter liegen. */
const gitterterm = (r: RandomSource) => ziehe(r, (q) => [q.pick([-2, -1, 1, 2]), q.int(0, 8)] as const, ([a, b]) => [0, 1, 2, 3, 4].filter((x) => a * x + b >= 0 && a * x + b <= 8).length >= 4);
const xImGitter = (a: number, b: number): number[] => [0, 1, 2, 3, 4, 5].filter((x) => a * x + b >= 0 && a * x + b <= 8);

const SACH = [
  ['x ist die Anzahl der Kinder in einer Gruppe. In der Gruppe ist mindestens ein Kind.', 'N', 'Anzahlen von Personen sind ganzzahlig. Weil mindestens ein Kind dabei ist, kommt die Null nicht vor.'],
  ['x ist die Anzahl der verkauften Eintrittskarten an einem Tag, an dem mindestens eine Karte verkauft wurde.', 'N', 'Karten werden nur ganz verkauft. Es kommen also nur natürliche Zahlen vor.'],
  ['x ist die Nummer des Stockwerks in einem Haus. Das Erdgeschoss hat die Nummer 0, Kellergeschosse haben negative Nummern.', 'Z', 'Es kommen auch die Null und negative ganze Zahlen vor, aber keine Brüche.'],
  ['x ist eine Temperatur in °C, die auf Zehntel genau gemessen wird.', 'Q', 'Es kommen auch negative Zahlen und Dezimalzahlen vor.'],
  ['x ist die Anzahl der Bücher in einem Paket. Im Paket ist mindestens ein Buch.', 'N', 'Anzahlen von Büchern sind ganzzahlig. Weil mindestens ein Buch dabei ist, kommt die Null nicht vor.'],
  ['x ist die Anzahl der Tore einer Mannschaft in einem Spiel, in dem sie mindestens ein Tor geschossen hat.', 'N', 'Tore werden ganz gezählt. Weil mindestens ein Tor gefallen ist, kommt die Null nicht vor.'],
  ['x ist der Punktestand bei einem Quiz. Es gibt nur ganze Punkte. Der Spielstand beginnt bei 0 und kann auch negativ werden.', 'Z', 'Es kommen auch die Null und negative ganze Zahlen vor, aber keine Brüche.'],
  ['x ist die Tordifferenz einer Mannschaft: geschossene Tore minus Gegentore.', 'Z', 'Die Differenz kann positiv, null oder negativ sein. Brüche kommen nicht vor.'],
  ['x gibt an, um wie viele Felder eine Spielfigur vorrückt. Muss sie zurück, ist x negativ. Bleibt sie stehen, ist x = 0.', 'Z', 'Es kommen auch die Null und negative ganze Zahlen vor, aber keine Brüche.'],
  ['x ist die Höhe eines Ortes in Metern über dem Meeresspiegel. Sie wird auf Zehntelmeter genau angegeben und ist unter dem Meeresspiegel negativ.', 'Q', 'Es kommen auch negative Zahlen und Dezimalzahlen vor.'],
  ['x ist die Änderung eines Wasserstands in Metern, auf Hundertstel genau gemessen. Sinkt das Wasser, ist x negativ.', 'Q', 'Es kommen auch negative Zahlen und Dezimalzahlen vor.'],
  ['x ist der Kontostand in Euro. Er kann auch negativ sein und Centbeträge enthalten.', 'Q', 'Es kommen auch negative Zahlen und Dezimalzahlen vor.'],
] as const;

export const M06_GW_17 = familie('M06-GW-17', LB5, 6, [
  {
    'wertetabelle-natuerlich': (r) => {
      const [a, b] = [r.int(2, 9), r.int(1, 12)];
      return wertetabelle(a, b, waehle(r, [1, 2, 3, 4, 5, 6], 3).sort((p, q) => p - q));
    },
    'zahl-aus-der-grundmenge': (r) => {
      const g = r.pick(['N', 'Z'] as const);
      const n = r.int(2, 9);
      const m = r.int(1, 9);
      const richtig = g === 'N' ? String(n) : String(-n);
      const falsch = g === 'N' ? [String(-m), '0', `${m}{,}5`] : [`-${m}{,}5`, `${m}{,}25`, `\\tfrac{1}{${n}}`];
      return {
        params: { g, n, m },
        text: `Für die Variable x ist die Grundmenge G\u00a0=\u00a0${GTEXT[g]} angegeben. Welche Zahl darf man für x einsetzen? Wähle aus.`,
        formel: `T(x) = ${lin(r.int(2, 6), r.int(1, 9))}, \\quad G = ${G[g]}`,
        antwort: waehleFormel(richtig, falsch),
        tipps: ['Für die Variable darf man nur Zahlen einsetzen, die zur Grundmenge gehören.', g === 'N' ? ['Die Grundmenge enthält diese Zahlen:', '\\mathbb{N} = \\{1;\\ 2;\\ 3;\\ \\ldots\\}'] : ['Die Grundmenge enthält diese Zahlen:', '\\mathbb{Z} = \\{\\ldots;\\ -2;\\ -1;\\ 0;\\ 1;\\ 2;\\ \\ldots\\}']],
        loesung: [['Zur Grundmenge gehört nur:', `${richtig} \\in ${G[g]}`]],
      };
    },
  },
  {
    'wertetabelle-ganze-zahlen': (r) => {
      const [a, b] = [r.pick([-1, 1]) * r.int(2, 6), r.pick([-1, 1]) * r.int(1, 9)];
      return wertetabelle(a, b, waehle(r, [-4, -3, -2, -1, 0, 1, 2, 3], 4).sort((p, q) => p - q));
    },
    'wertepaare-eintragen': (r) => {
      const [a, b] = gitterterm(r);
      const xs = waehle(r, xImGitter(a, b), 3).sort((p, q) => p - q);
      return {
        params: { a, b, xs },
        text: 'Berechne zu jeder Zahl der Grundmenge G den Termwert. Trage die drei Wertepaare als Punkte ein. Tippe dazu die richtigen Stellen an.',
        formel: `T(x) = ${lin(a, b)}, \\quad G = ${mengeTex(xs)}`,
        figur: skizze({ koordinaten: KG }),
        antwort: gitter(...punkte(a, b, xs)),
        tipps: ['Lege zuerst eine Wertetabelle an.', 'Zum Punkt gehört nach rechts die eingesetzte Zahl x und nach oben der Termwert T(x).'],
        loesung: [...xs.map((x) => ['Termwert berechnen:', `T(${x}) = ${eingesetzt(a, b, x)} = ${a * x + b}`] as const), ['Punkte:', punkte(a, b, xs).map(([x, y]) => `(${x} \\mid ${y})`).join(', \\quad ')]],
      };
    },
    'grundmenge-waehlen': (r) => {
      const i = r.int(0, SACH.length - 1);
      const [text, g, grund] = SACH[i]!;
      return {
        params: { fall: i },
        text: `${text} Welche Grundmenge passt am besten? Wähle die Menge aus, die alle möglichen Werte enthält und möglichst wenige andere Zahlen.`,
        antwort: waehleFormel(`G = ${G[g]}`, (['N', 'Z', 'Q'] as const).filter((x) => x !== g).map((x) => `G = ${G[x]}`)),
        tipps: ['Überlege: Kommen auch die Null und negative Zahlen vor?', 'Überlege dann: Kommen auch Dezimalzahlen oder Brüche vor?'],
        loesung: [grund, ['Also:', `G = ${G[g]}`]],
      };
    },
  },
  {
    'wertetabelle-rational': (r) => {
      const [m, b] = [r.pick([-1, 1]) * r.pick([5, 15, 25, 35]), r.int(-6, 6)];
      const xs = waehle(r, [-3, -2, -1, 0, 1, 2, 3, 4], 3).sort((p, q) => p - q);
      const t = `${dx(m, 1)}x${b === 0 ? '' : ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}`}`;
      return {
        params: { m, b, xs },
        text: 'Lege eine Wertetabelle an: Berechne zu jeder Zahl der Grundmenge G den Termwert.',
        formel: `T(x) = ${t}, \\quad G = ${mengeTex(xs)}`,
        antwort: felder(...xs.map((x) => [`T(${x}) =`, dr(m * x + b * 10, 1)])),
        tipps: ['Setze die Zahlen der Grundmenge nacheinander für x ein.', 'Berechne zuerst das Produkt. Achte beim Multiplizieren auf das Vorzeichen.'],
        loesung: xs.map((x) => ['Einsetzen:', `T(${x}) = ${dx(m, 1)} \\cdot ${kl(x)}${b === 0 ? '' : ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}`} = ${dx(m * x + b * 10, 1)}`] as const),
      };
    },
    'term-zur-grafik': (r) => {
      const [a, b] = ziehe(r, gitterterm, ([p, q]) => q !== 0 && p !== q);
      const xs = xImGitter(a, b).slice(0, 5);
      const namen = ['P', 'Q', 'R', 'S', 'T'];
      return {
        params: { a, b },
        text: 'Die Punkte stellen Wertepaare eines Terms dar: nach rechts die eingesetzte Zahl x, nach oben der Termwert. Zu welchem Term gehören sie? Wähle aus.',
        figur: skizze({ koordinaten: KG, punkte: punkte(a, b, xs).map(([x, y], i) => punkt(namen[i]!, x, y)) }),
        antwort: waehleFormel(`T(x) = ${lin(a, b)}`, [`T(x) = ${lin(-a, b)}`, `T(x) = ${lin(a, b + 1)}`, `T(x) = ${lin(a > 0 ? a + 1 : a - 1, b)}`]),
        tipps: ['Lies zwei Wertepaare ab, zum Beispiel für x = 0 und x = 1.', 'Setze die x-Werte in die Terme ein und vergleiche.'],
        loesung: [['Abgelesene Wertepaare:', punkte(a, b, xs).slice(0, 3).map(([x, y]) => `(${x} \\mid ${y})`).join(', \\quad ')], ['Einsetzen bestätigt den Term:', punkte(a, b, xs).slice(0, 2).map(([x, y]) => `${eingesetzt(a, b, x)} = ${y}`).join(', \\quad ')], ['Also:', `T(x) = ${lin(a, b)}`]],
      };
    },
    'wertepaare-ablesen': (r) => {
      const ys = ziehe(r, (q) => [0, 1, 2, 3, 4].map(() => q.int(0, 8)), (l) => new Set(l).size === 5);
      const xs = waehle(r, [0, 1, 2, 3, 4], 3).sort((p, q) => p - q);
      const namen = ['P', 'Q', 'R', 'S', 'U'];
      return {
        params: { ys, xs },
        text: 'Die Punkte sind die grafische Wertetabelle eines Terms T(x). Lies die gesuchten Termwerte ab.',
        figur: skizze({ koordinaten: KG, punkte: ys.map((y, x) => punkt(namen[x]!, x, y)) }),
        antwort: felder(xs.flatMap((x, i) => [`${i === 0 ? '' : '\\quad '}T(${x}) =`, ys[x]!])),
        tipps: ['Nach rechts ist die eingesetzte Zahl x aufgetragen, nach oben der Termwert.', 'Gehe auf der x-Achse zur eingesetzten Zahl, dann senkrecht zum Punkt und waagrecht zur y-Achse.'],
        loesung: xs.map((x) => [`Punkt ${namen[x]!}:`, `(${x} \\mid ${ys[x]!}), \\quad \\text{also } T(${x}) = ${ys[x]!}`] as const),
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M06-GW-18 Terme aufstellen, umformen und vergleichen (GW6-40, 41, 42)
// ---------------------------------------------------------------------------

const VIELFACHES = ['', '', 'Doppelte', 'Dreifache', 'Vierfache', 'Fünffache', 'Sechsfache', 'Siebenfache', 'Achtfache', 'Neunfache'];

export const M06_GW_18 = familie('M06-GW-18', LB5, 6, [
  {
    'term-aus-text': (r) => {
      const [a, b] = [r.int(2, 9), r.int(2, 20)];
      const minus = r.bool();
      const art = r.int(0, 2);
      const text = [
        `Addiere zum ${VIELFACHES[a]}n einer Zahl x die Zahl ${b}.`,
        `Subtrahiere vom ${VIELFACHES[a]}n einer Zahl x die Zahl ${b}.`,
        `Ein Heft kostet x Euro. Jemand kauft ${a} Hefte und einen Block für ${b} Euro. Der Term gibt den Gesamtpreis in Euro an.`,
        `Ein Heft kostet x Euro. Jemand kauft ${a} Hefte und bekommt ${b} Euro Rabatt. Der Term gibt den Preis in Euro an.`,
      ][(art === 2 ? 2 : 0) + (minus ? 1 : 0)]!;
      return {
        params: { a, b, minus, art },
        text: `Stelle den Term auf und ergänze die Zahlen. ${text}`,
        antwort: felder(['T(x) =', a, `\\cdot x ${minus ? '-' : '+'}`, b]),
        tipps: ['Welche Zahl gehört zur Variablen x, welche kommt nur einmal dazu oder weg?', 'Das Vielfache einer Zahl ist ein Produkt.'],
        loesung: [['Term:', `T(x) = ${lin(a, minus ? -b : b)}`]],
      };
    },
    'gleichartige-zusammenfassen': (r) => {
      const [a, b] = [r.int(2, 12), r.int(2, 12)];
      const minus = r.bool() && a - b >= 2;
      return {
        params: { a, b, minus },
        text: 'Fasse zusammen. Ergänze den Koeffizienten.',
        formel: lin(a, 0) + ` ${minus ? '-' : '+'} ${b}x`,
        antwort: felder([`${a}x ${minus ? '-' : '+'} ${b}x =`, minus ? a - b : a + b, '\\cdot x']),
        tipps: ['Wie oft steht x insgesamt da?', 'Nur die Koeffizienten werden verrechnet. Die Variable bleibt gleich.'],
        loesung: [['Koeffizienten verrechnen:', `${a}x ${minus ? '-' : '+'} ${b}x = (${a} ${minus ? '-' : '+'} ${b}) \\cdot x = ${minus ? a - b : a + b}x`]],
      };
    },
  },
  {
    'term-zur-skizze': (r) => {
      const [k, b] = [r.int(2, 6), r.int(2, 9)];
      // Rechteck: Länge kx, Breite b → Umfang 2kx + 2b
      const s = 1.1;
      return {
        params: { k, b },
        text: 'Alle Längen sind in Zentimetern angegeben. Stelle einen Term für den Umfang des Rechtecks auf und ergänze die Zahlen.',
        figur: skizze({
          punkte: [punkt('A', 0, 0), punkt('B', 6 * s, 0), punkt('C', 6 * s, 3), punkt('D', 0, 3)],
          polygone: [{ punkte: ['A', 'B', 'C', 'D'], flaeche: true }],
          streckenText: [{ von: 'A', bis: 'B', text: `${k}x` }, { von: 'B', bis: 'C', text: String(b) }],
        }),
        antwort: felder(['u(x) =', 2 * k, '\\cdot x +', 2 * b]),
        tipps: ['Der Umfang ist die Summe aller vier Seitenlängen.', 'Gegenüberliegende Seiten sind gleich lang. Fasse die Glieder mit x und die Zahlen getrennt zusammen.'],
        loesung: [['Alle Seiten addieren:', `u(x) = ${k}x + ${b} + ${k}x + ${b}`], ['Zusammenfassen:', `u(x) = ${2 * k}x + ${2 * b}`]],
      };
    },
    'mit-zahlen-zusammenfassen': (r) => {
      const [a, b, c, d] = ziehe(r, (q) => [q.int(2, 9), q.int(1, 12), q.pick([-1, 1]) * q.int(2, 8), q.pick([-1, 1]) * q.int(1, 12)] as const, ([p, , s]) => p + s >= 2);
      const t = summe([a, 'x'], [b, ''], [c, 'x'], [d, '']);
      return {
        params: { a, b, c, d },
        text: 'Fasse so weit wie möglich zusammen. Ergänze die Zahlen. Achte auf das Vorzeichen im zweiten Feld.',
        formel: t,
        antwort: felder(['T(x) =', a + c, '\\cdot x + (', b + d, ')']),
        tipps: ['Ordne zuerst: Glieder mit x und Zahlen ohne Variable.', 'Das Rechenzeichen vor einem Glied gehört beim Umordnen dazu.'],
        loesung: [['Ordnen:', summe([a, 'x'], [c, 'x'], [b, ''], [d, ''])], ['Zusammenfassen:', b + d === 0 ? `${a + c}x + 0` : lin(a + c, b + d)]],
      };
    },
    'wertevergleich': (r) => {
      const aeq = r.bool();
      const [k, b] = [r.int(2, 5), r.int(1, 6)];
      const c = aeq ? k * b : k * b + r.pick([-1, 1]) * r.int(1, 3);
      const xs = [1, 2];
      return {
        params: { k, b, c },
        text: 'Vergleiche die Werte der beiden Terme für x = 1 und x = 2. Ergänze die Termwerte.',
        formel: `T_1(x) = ${k} \\cdot (x + ${b}), \\quad T_2(x) = ${lin(k, c)}`,
        antwort: felder(...xs.map((x) => [`T_1(${x}) =`, k * (x + b), `\\quad T_2(${x}) =`, k * x + c])),
        tipps: ['Setze in beide Terme dieselbe Zahl ein.', 'Berechne beim ersten Term zuerst den Wert in der Klammer.'],
        loesung: [...xs.map((x) => [`Für x = ${x}:`, `T_1(${x}) = ${k} \\cdot (${x} + ${b}) = ${k * (x + b)}, \\quad T_2(${x}) = ${k} \\cdot ${x} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${k * x + c}`] as const), aeq ? 'Die Termwerte stimmen überein. Bezüglich G = {1; 2} sind die Terme äquivalent.' : 'Die Termwerte stimmen nicht überein. Die Terme sind nicht äquivalent.'],
      };
    },
  },
  {
    'gegenbeispiel-angeben': (r) => {
      // Terme stimmen für x = s überein, sonst nicht
      const [a, c] = ziehe(r, (q) => [q.int(2, 6), q.int(2, 6)] as const, ([p, q]) => p !== q);
      const s = r.int(1, 4);
      const b = r.int(1, 9);
      const d = (a - c) * s + b;
      const bsp = s + 1;
      return {
        params: { a, b, c, d, grundmenge: 'N' },
        text: 'Die beiden Terme sind bezüglich der Grundmenge G nicht äquivalent. Gib eine Zahl aus G an, für die sie verschiedene Werte haben.',
        formel: `T_1(x) = ${lin(a, b)}, \\quad T_2(x) = ${lin(c, d)}, \\quad G = \\mathbb{N}`,
        antwort: { art: 'gegenbeispiel', beispiel: bsp, term1: [b, a], term2: [d, c], grundmenge: 'N' },
        tipps: ['Setze eine Zahl aus der Grundmenge in beide Terme ein und vergleiche die Werte.', 'Sind die Werte gleich, probiere eine andere Zahl aus. Ein einziges Gegenbeispiel genügt.'],
        loesung: [[`Zum Beispiel für x = ${bsp}:`, `T_1(${bsp}) = ${a * bsp + b}, \\quad T_2(${bsp}) = ${c * bsp + d}`], `Nur für x = ${s} haben beide Terme denselben Wert. Jede andere natürliche Zahl ist ein Gegenbeispiel.`],
      };
    },
    'klammer-ausmultiplizieren': (r) => {
      const [k, a, b] = [r.int(2, 9), r.int(2, 9), r.int(1, 9)];
      const minus = r.bool();
      const quad = r.bool();
      const v = quad ? 'x^{2}' : 'x';
      const o = minus ? '-' : '+';
      return {
        params: { k, a, b, minus, quad },
        text: 'Multipliziere aus und ergänze die Zahlen.',
        formel: `${k} \\cdot (${a}${v} ${o} ${b})`,
        antwort: felder(['=', k * a, `\\cdot ${v} ${o}`, k * b]),
        tipps: ['Der Faktor vor der Klammer wird mit jedem Glied in der Klammer multipliziert.', 'Hier hilft das Distributivgesetz. Das Rechenzeichen in der Klammer bleibt erhalten.'],
        loesung: [['Jedes Glied multiplizieren:', `${k} \\cdot ${a}${v} ${o} ${k} \\cdot ${b} = ${k * a}${v} ${o} ${k * b}`]],
      };
    },
    'faktor-ausklammern': (r) => {
      const [k, a, b] = ziehe(r, (q) => [q.int(2, 9), q.int(2, 7), q.int(2, 9)] as const, ([, p, q]) => ggt(p, q) === 1);
      const o = r.bool() ? '-' : '+';
      return {
        params: { k, a, b, o },
        text: `Klammere den Faktor ${k} aus und ergänze die Zahlen in der Klammer.`,
        formel: `${k * a}x ${o} ${k * b}`,
        antwort: felder([`= ${k} \\cdot (`, a, `\\cdot x ${o}`, b, ')']),
        tipps: [`Schreibe beide Glieder als Produkt mit dem Faktor ${k}.`, `Dividiere jedes Glied durch ${k}.`],
        loesung: [['Als Produkte schreiben:', `${k * a}x ${o} ${k * b} = ${k} \\cdot ${a}x ${o} ${k} \\cdot ${b}`], ['Ausklammern:', `${k} \\cdot (${a}x ${o} ${b})`]],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M06-GW-19 Äquivalenz von Gleichungen, Probe, leere Lösungsmenge (GW6-43, 44)
// ---------------------------------------------------------------------------

/** Einfache Gleichung mit der Lösung s: x + b = c, x − b = c oder a · x = c. */
const gleichung = (r: RandomSource, s: number): string => {
  if (r.bool()) {
    const a = r.int(2, 9);
    return `${a}x = ${a * s}`;
  }
  const b = r.pick([-1, 1]) * r.int(1, 12);
  return `x ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${s + b}`;
};
const L = (s: number | null): string => (s === null ? 'L = \\{\\;\\}' : `L = \\{${s}\\}`);

export const M06_GW_19 = familie('M06-GW-19', LB5, 6, [
  {
    'aequivalente-gleichung': (r) => {
      const s = r.int(2, 9);
      const [g, ...rest] = ziehe(r, (q) => [gleichung(q, s), gleichung(q, s), gleichung(q, s + 1), gleichung(q, s - 1), gleichung(q, 2 * s)], (l) => new Set(l).size === 5) as [string, string, string, string, string];
      return {
        params: { s, g, richtig: rest[0]! },
        text: 'Welche Gleichung ist zu der angegebenen Gleichung äquivalent (G = ℤ)? Wähle aus.',
        formel: g,
        antwort: waehleFormel(rest[0]!, rest.slice(1)),
        tipps: ['Äquivalente Gleichungen haben bei gleicher Grundmenge dieselbe Lösungsmenge.', 'Bestimme zuerst die Lösung der angegebenen Gleichung und setze sie in die anderen Gleichungen ein.'],
        loesung: [['Lösungsmenge der angegebenen Gleichung:', L(s)], ['Dieselbe Lösungsmenge hat nur:', rest[0]!]],
      };
    },
    'probe-durchfuehren': (r) => {
      const [a, x, b] = [r.int(2, 9), r.int(2, 9), r.int(1, 15)];
      const plus = r.bool();
      const wert = plus ? a * x + b : a * x - b;
      return {
        params: { a, x, b, plus },
        text: `Mache die Probe für x = ${x}: Setze ein und berechne den Wert der linken Seite.`,
        formel: `${lin(a, plus ? b : -b)} = ${wert}`,
        antwort: felder([`${a} \\cdot`, x, plus ? '+' : '-', b, '=', wert]),
        tipps: ['Bei der Probe setzt man die Lösung für die Variable ein.', 'Rechne Punkt vor Strich. Vergleiche dann mit der rechten Seite.'],
        loesung: [['Einsetzen:', `${a} \\cdot ${x} ${plus ? '+' : '-'} ${b} = ${wert}`], [`Es entsteht eine wahre Aussage. ${x} ist also eine Lösung:`, `${wert} = ${wert}`]],
      };
    },
  },
  {
    'loesungsmenge-addition': (r) => {
      const g = r.pick(['N', 'Z'] as const);
      const b = r.pick([-1, 1]) * r.int(2, 20);
      const s = r.pick([-1, 1]) * r.int(1, 20);
      const c = s + b;
      const leer = g === 'N' && s < 1;
      return {
        params: { b, c, grundmenge: g },
        text: `Bestimme die Lösungsmenge der Gleichung für die Grundmenge G\u00a0=\u00a0${GTEXT[g]}. Die Lösungsmenge kann auch leer sein.`,
        formel: `x ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${c}`,
        antwort: menge(leer ? null : bruch(s, 1)),
        tipps: [b > 0 ? 'Subtrahiere auf beiden Seiten dieselbe Zahl, bis x allein steht.' : 'Addiere auf beiden Seiten dieselbe Zahl, bis x allein steht.', 'Prüfe zum Schluss, ob die Zahl zur Grundmenge gehört.'],
        loesung: [[`Auf beiden Seiten ${Math.abs(b)} ${b > 0 ? 'subtrahieren' : 'addieren'}:`, `x = ${c} ${b > 0 ? '-' : '+'} ${Math.abs(b)} = ${s}`], [leer ? `Die Zahl ${z(s)} gehört nicht zur Grundmenge. Die Lösungsmenge ist leer:` : `Die Zahl ${z(s)} gehört zur Grundmenge:`, L(leer ? null : s)]],
      };
    },
    'probe-beurteilen': (r) => {
      const [a, x, b] = [r.int(2, 9), r.pick([-1, 1]) * r.int(1, 8), r.pick([-1, 1]) * r.int(1, 12)];
      const wahr = r.bool();
      const links = a * x + b;
      const c = wahr ? links : links + r.pick([-2, -1, 1, 2]) * (r.bool() ? 1 : a);
      return {
        params: { a, x, b, c },
        text: `Prüfe mit einer Probe, ob ${z(x)} eine Lösung der Gleichung ist (G = ℤ). Welche Aussage stimmt? Wähle aus.`,
        formel: `${lin(a, b)} = ${c}`,
        antwort: waehleText(
          wahr ? `Ja, denn die linke Seite hat den Wert ${z(links)}.` : `Nein, denn die linke Seite hat den Wert ${z(links)}.`,
          [wahr ? `Nein, denn die linke Seite hat den Wert ${z(-a * x + b)}.` : `Ja, denn die linke Seite hat den Wert ${z(c)}.`, `Nein, denn die linke Seite hat den Wert ${z(a * x - b)}.`, 'Nein, denn negative Zahlen gehören nicht zur Grundmenge.'],
        ),
        tipps: ['Setze die Zahl für x ein und berechne den Wert der linken Seite.', 'Steht auf beiden Seiten derselbe Wert, ist die Zahl eine Lösung.'],
        loesung: [['Einsetzen:', `${eingesetzt(a, b, x)} = ${links}`], [wahr ? 'Die Aussage ist wahr. Die Zahl ist eine Lösung:' : 'Die Aussage ist falsch. Die Zahl ist keine Lösung:', `${links} ${wahr ? '=' : '\\neq'} ${c}`]],
      };
    },
  },
  {
    'loesungsmenge-multiplikation': (r) => {
      const g = r.pick(['N', 'Z'] as const);
      const a = r.pick([-1, 1]) * r.int(2, 12);
      const c = ziehe(r, (q) => q.pick([-1, 1]) * q.int(2, 90), (x) => Math.abs(x) !== Math.abs(a));
      const ganz = c % a === 0;
      const s = c / a;
      const leer = !ganz || (g === 'N' && s < 1);
      const bruchTexte = `\\tfrac{${Math.abs(c) / ggt(c, a)}}{${Math.abs(a) / ggt(c, a)}}`;
      const wert = ganz ? String(s) : `${c * a < 0 ? '-' : ''}${bruchTexte}`;
      return {
        params: { a, c, grundmenge: g },
        text: `Bestimme die Lösungsmenge der Gleichung für die Grundmenge G\u00a0=\u00a0${GTEXT[g]}. Die Lösungsmenge kann auch leer sein.`,
        formel: `${a}x = ${c}`,
        antwort: menge(leer ? null : bruch(s, 1)),
        tipps: ['Dividiere beide Seiten durch den Faktor vor x. Achte auf das Vorzeichen.', 'Prüfe zum Schluss, ob die Zahl zur Grundmenge gehört.'],
        loesung: [[`Beide Seiten durch ${z(a)} dividieren:`, `x = ${c} : ${kl(a)} = ${wert}`], [leer ? 'Diese Zahl gehört nicht zur Grundmenge. Die Lösungsmenge ist leer:' : 'Diese Zahl gehört zur Grundmenge:', L(leer ? null : s)]],
      };
    },
    'aequivalenzumformung': (r) => {
      const s = r.int(2, 9);
      const b = r.int(2, 12);
      const a = r.int(2, 6);
      const mal = r.bool();
      const von = mal ? `${a}x = ${a * s}` : `x + ${b} = ${s + b}`;
      const richtig = mal ? `Dividiere beide Seiten durch ${a}.` : `Subtrahiere auf beiden Seiten ${b}.`;
      const falsch = mal ? [`Subtrahiere auf beiden Seiten ${a}.`, `Multipliziere beide Seiten mit ${a}.`, `Dividiere nur die linke Seite durch ${a}.`] : [`Addiere auf beiden Seiten ${b}.`, `Subtrahiere nur auf der linken Seite ${b}.`, `Dividiere beide Seiten durch ${b}.`];
      return {
        params: { s, b, a, mal },
        text: 'Mit welcher Äquivalenzumformung wird aus der ersten Gleichung die zweite? Wähle aus.',
        formel: `${von} \\quad\\longrightarrow\\quad x = ${s}`,
        antwort: waehleText(richtig, falsch),
        tipps: ['Eine Äquivalenzumformung verändert beide Seiten auf die gleiche Weise.', mal ? 'Mit welcher Rechenart macht man eine Multiplikation rückgängig?' : 'Mit welcher Rechenart macht man eine Addition rückgängig?'],
        loesung: [richtig, ['Beide Gleichungen haben dieselbe Lösungsmenge:', L(s)]],
      };
    },
    'gleichung-ergaenzen': (r) => {
      const s = r.pick([-1, 1]) * r.int(2, 9);
      const [a, b] = [r.int(2, 9), r.int(1, 12)];
      return {
        params: { s, a, b },
        text: 'Beide Gleichungen sollen zur Gleichung oben äquivalent sein. Ergänze die Zahlen auf den rechten Seiten (G = ℤ).',
        formel: `x = ${s}`,
        antwort: felder([`${a}x =`, a * s], [`x + ${b} =`, s + b]),
        tipps: ['Beide Seiten der Gleichung müssen auf die gleiche Weise verändert werden.', 'Womit wurde die linke Seite multipliziert? Was wurde auf der linken Seite addiert?'],
        loesung: [[`Beide Seiten mit ${a} multiplizieren:`, `${a}x = ${a} \\cdot ${kl(s)} = ${a * s}`], [`Auf beiden Seiten ${b} addieren:`, `x + ${b} = ${s} + ${b} = ${s + b}`]],
      };
    },
  },
]);

export const termGeneratoren = [M06_GW_17, M06_GW_18, M06_GW_19];
