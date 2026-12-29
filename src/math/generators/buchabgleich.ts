// Aufgabentypen aus dem Abgleich mit den Schulbüchern 5 bis 10 (BU-1): Gleichungen aus Texten für Achsenburg.
// Verglichen wurden nur Aufgabentyp und Niveau; Texte, Zahlen und Sachzusammenhänge sind neu. Alle Aufgaben sind ohne
// Taschenrechner lösbar. Fachliche Abnahme durch den Game Director offen.
import type { GeneratorDefinition } from '../types';
import type { RandomSource } from '../random';
import { m09anw01 } from './buchabgleich/anwendungen';
import { m06feh01, m06feh02, m07feh01, m08feh01, m09feh01 } from './buchabgleich/fehler';
import { m06mus01, m07mus01 } from './buchabgleich/muster';
import { m05alt01, m05rue01, m06alt01, m07rue01 } from './buchabgleich/rueckwaerts';
import { bruchTex, ggt, summe, waehleFormel, z, zahl, ziehe, familie } from './grundwissen/bau';

/** Bruch ungekürzt als KaTeX. */
const br = (n: number | string, d: number | string): string => `\\frac{${n}}{${d}}`;
const lin = (a: number, b: number): string => summe([a, 'x'], [b, '']);
/** „um 3 vergrößert“ bzw. „um 3 verkleinert“ für eine Zahl ungleich 0. */
const umVeraendert = (d: number): string => `um ${Math.abs(d)} ${d > 0 ? 'vergrößert' : 'verkleinert'}`;

/** Teilerfremdes Verhältnis p : q mit p < q. */
const verhaeltnis = (r: RandomSource): readonly [number, number] => ziehe(r, (t) => [t.int(1, 4), t.int(2, 7)] as const, ([p, q]) => p < q && ggt(p, q) === 1);

export const m08sac01 = familie('M08-SAC-01', 'RS-M8-LB3', 8, [
  {
    'gleichung-zum-zahlenraetsel': (r) => {
      const [d, b, c] = [r.int(2, 5), r.int(2, 12), r.int(2, 12)];
      const a = d + r.int(2, 4);
      const richtig = `${lin(a, -b)} = ${lin(d, c)}`;
      return {
        params: { a, b, c, d },
        text: `Vermindert man das ${a}-Fache einer Zahl um ${b}, so ist das Ergebnis um ${c} größer als das ${d}-Fache der Zahl. Welche Gleichung passt?`,
        antwort: waehleFormel(richtig, [`${lin(a, -b)} + ${c} = ${lin(d, 0)}`, `${a}(${lin(1, -b)}) = ${lin(d, c)}`, `${lin(a, -b)} = ${d}(${lin(1, c)})`]),
        tipps: ['Übersetze den Text Stück für Stück: Was steht für das Ergebnis der ersten Rechnung?', `Das Ergebnis ist größer als das ${d}-Fache. Damit beide Seiten gleich sind, musst du ${c} zum kleineren Term addieren.`],
        loesung: [['Das verminderte Vielfache:', lin(a, -b)], [`Um ${c} mehr als das ${d}-Fache:`, lin(d, c)], ['Beide Terme sind gleich:', richtig]],
      };
    },
    'zahlenraetsel-loesen': (r) => {
      const [a, b, c, x] = ziehe(r, (t) => {
        const [k, l, w] = [t.int(3, 7), t.int(2, 15), t.int(-9, 12)] as const;
        return [k, l, (k - 1) * w - l, w] as const;
      }, ([, , s, w]) => Math.abs(w) >= 2 && Math.abs(s) >= 2 && Math.abs(s) <= 40);
      return {
        params: { a, b, c, x },
        text: `Subtrahiert man vom ${a}-Fachen einer Zahl ${b}, so erhält man dasselbe, wie wenn man die Zahl ${umVeraendert(c)}. Wie heißt die Zahl?`,
        antwort: zahl(x),
        tipps: ['Bezeichne die gesuchte Zahl mit x und stelle für jede Rechnung einen Term auf.', ['Beide Terme sind gleich:', `${lin(a, -b)} = ${lin(1, c)}`]],
        loesung: [['Gleichung:', `${lin(a, -b)} = ${lin(1, c)}`], ['Terme mit x auf eine Seite, Zahlen auf die andere:', `${lin(a - 1, 0)} = ${b + c}`], ['Lösung:', `x = ${x}`], `Die Zahl heißt ${z(x)}.`],
      };
    },
  },
  {
    // (x + a)(x − b) = x² + d mit a > b: Die Quadrate fallen weg, es bleibt eine lineare Gleichung.
    'quadrat-veraendert': (r) => {
      const [a, b, x, d] = ziehe(r, (t) => {
        const [p, q, w] = [t.int(3, 8), t.int(1, 6), t.int(4, 15)] as const;
        return [p, q, w, (p - q) * w - p * q] as const;
      }, ([p, q, w, e]) => p > q && w > q + 1 && e !== 0 && Math.abs(e) <= 40);
      const gleichung = `(x + ${a})(x - ${b}) = x^{2} ${d < 0 ? '-' : '+'} ${Math.abs(d)}`;
      return {
        params: { a, b, d, x, einheit: 'm' },
        text: `Ein quadratisches Beet wird umgebaut: Eine Seite wird um ${a} m länger, die andere um ${b} m kürzer. Das neue rechteckige Beet ist um ${Math.abs(d)} m² ${d > 0 ? 'größer' : 'kleiner'} als das alte. Berechne die Seitenlänge des alten Beets in m.`,
        antwort: zahl(x),
        tipps: ['Bezeichne die alte Seitenlänge mit x. Gib die beiden neuen Seitenlängen und beide Flächeninhalte als Terme an.', ['Vergleiche die Flächeninhalte:', gleichung]],
        loesung: [
          ['Gleichung (x in m):', gleichung],
          ['Ausmultiplizieren:', `${summe([1, 'x^{2}'], [a - b, 'x'], [-a * b, ''])} = ${summe([1, 'x^{2}'], [d, ''])}`],
          ['x² fällt auf beiden Seiten weg:', `${lin(a - b, -a * b)} = ${d}`],
          ['Lösung:', `x = ${x}`],
          `Das alte Beet war ${x} m lang und ${x} m breit.`,
        ],
      };
    },
    // Es fehlt immer die erste Größe: (s + x) : w = p : q.
    'mischung-auffuellen': (r) => {
      const [p, q] = verhaeltnis(r);
      const [k, x] = ziehe(r, (t) => [t.int(2, 6), t.int(1, 9)] as const, ([f, w]) => p * f - w >= 1 && (f !== w || p > 2));
      const [w, s] = [q * k, p * k - x];
      const [was, dazu] = r.pick([['Apfelsaft', 'Mineralwasser'], ['Kirschsaft', 'Traubensaft'], ['Orangensaft', 'Tee']] as const);
      return {
        params: { p, q, w, s, x, einheit: 'ℓ' },
        text: `Für ein Schulfest sollen ${was} und ${dazu} im Verhältnis ${p} : ${q} gemischt werden. Im Behälter sind schon ${s} ℓ ${was} und ${w} ℓ ${dazu}. Wie viel Liter ${was} fehlen noch?`,
        antwort: zahl(x),
        tipps: [`Es kommen x Liter ${was} dazu. Gib die neue Menge als Term an.`, ['Stelle eine Verhältnisgleichung auf:', `${br(`${s} + x`, w)} = ${br(p, q)}`]],
        loesung: [
          ['Verhältnisgleichung (x in Liter):', `${br(`${s} + x`, w)} = ${br(p, q)}`],
          [`Mit ${w} multiplizieren:`, `${s} + x = ${p * k}`],
          ['Lösung:', `x = ${x}`],
          `Es ${x === 1 ? 'fehlt' : 'fehlen'} noch ${x} ℓ ${was}.`,
        ],
      };
    },
    'laenge-im-plan': (r) => {
      // Eine Strecke von n·m Metern ist im Plan k·m Zentimeter lang; gesucht ist die Länge einer zweiten Strecke im Plan.
      const [k, n] = ziehe(r, (t) => [t.int(2, 5), t.int(3, 9)] as const, ([a, b]) => a < b && ggt(a, b) === 1);
      const [f, g] = ziehe(r, (t) => [t.int(2, 6), t.int(2, 9)] as const, ([a, b]) => a !== b);
      const [ding, anderes] = r.pick([['Eine Mauer', 'Zaun'], ['Eine Halle', 'Parkplatz'], ['Ein Steg', 'Weg']] as const);
      const x = k * g;
      return {
        params: { k, n, f, g, x, ding, einheit: 'cm' },
        text: `${ding} ist in Wirklichkeit ${n * f} m lang und im Bauplan ${k * f} cm. Ein ${anderes} ist in Wirklichkeit ${n * g} m lang. Wie viel Zentimeter lang ist der ${anderes} im selben Plan?`,
        antwort: zahl(x),
        tipps: ['Im selben Plan ist das Verhältnis aus Planlänge und wirklicher Länge immer gleich.', ['Verhältnisgleichung (Planlänge in cm, wirkliche Länge in m):', `${br('x', n * g)} = ${br(k * f, n * f)}`]],
        loesung: [
          ['Verhältnisgleichung (x in cm):', `${br('x', n * g)} = ${br(k * f, n * f)}`],
          ['Rechten Bruch kürzen:', `${br('x', n * g)} = ${bruchTex(k, n)}`],
          [`Mit ${n * g} multiplizieren:`, `x = ${x}`],
          `Der ${anderes} ist im Plan ${x} cm lang.`,
        ],
      };
    },
  },
  {
    'einholen': (r) => {
      const [v, w, d, t] = ziehe(r, (q) => {
        const [zuFuss, rad, vorsprung] = [10 * q.int(6, 10), 10 * q.int(18, 30), q.int(4, 18)] as const;
        return [zuFuss, rad, vorsprung, (zuFuss * vorsprung) / (rad - zuFuss)] as const;
      }, ([, rad, vor, zeit]) => Number.isInteger(zeit) && zeit >= 2 && zeit !== vor && rad * zeit <= 4000);
      const [a, b] = r.pick([['Mia', 'Jonas'], ['Emir', 'Lena'], ['Clara', 'Ben']] as const);
      return {
        params: { v, w, d, t, einheit: 'min' },
        text: `${a} geht zu Fuß zur Schule und legt in jeder Minute ${v} m zurück. ${d} Minuten später fährt ${b} mit dem Rad auf demselben Weg los und schafft ${w} m in jeder Minute. Der Schulweg ist so lang, dass ${b} ${a} unterwegs einholt. Nach wie vielen Minuten Fahrt holt ${b} ${a} ein?`,
        antwort: zahl(t),
        tipps: [`Bezeichne die Fahrzeit von ${b} in Minuten mit x. Wie lange ist ${a} dann schon unterwegs?`, ['Beim Einholen haben beide denselben Weg zurückgelegt:', `${w}x = ${v}(x + ${d})`]],
        loesung: [
          ['Gleiche Wege (x in Minuten):', `${w}x = ${v}(x + ${d})`],
          ['Ausmultiplizieren:', `${w}x = ${v}x + ${v * d}`],
          ['Zusammenfassen:', `${w - v}x = ${v * d}`],
          ['Lösung:', `x = ${t}`],
          `${b} holt ${a} nach ${t} Minuten Fahrt ein.`,
        ],
      };
    },
    'begegnen': (r) => {
      const [v, w, d, t] = ziehe(r, (q) => [10 * q.int(5, 9), 10 * q.int(16, 30), q.int(3, 12), q.int(5, 15)] as const, ([p, q, vor, zeit]) => vor !== zeit && p * vor + (p + q) * zeit <= 6000 && (p + q) % 50 === 0);
      const s = v * (t + d) + w * t;
      const [a, b] = r.pick([['Nora', 'Paul'], ['Yusuf', 'Anna'], ['Lea', 'Tim']] as const);
      return {
        params: { v, w, d, t, s, einheit: 'min' },
        text: `Zwischen zwei Dörfern liegt ein ${s} m langer Weg. ${a} geht im ersten Dorf los und schafft ${v} m in jeder Minute. ${d} Minuten später fährt ${b} im zweiten Dorf mit dem Rad los und kommt mit ${w} m in jeder Minute entgegen. Nach wie vielen Minuten Fahrt treffen sich die beiden?`,
        antwort: zahl(t),
        tipps: [`Bezeichne die Fahrzeit von ${b} in Minuten mit x. ${a} ist dann schon (x + ${d}) Minuten unterwegs.`, ['Zusammen haben beide den ganzen Weg zurückgelegt:', `${v}(x + ${d}) + ${w}x = ${s}`]],
        loesung: [
          ['Beide Wege zusammen (x in Minuten):', `${v}(x + ${d}) + ${w}x = ${s}`],
          ['Ausmultiplizieren und zusammenfassen:', `${v + w}x + ${v * d} = ${s}`],
          [`${v * d} subtrahieren:`, `${v + w}x = ${s - v * d}`],
          ['Lösung:', `x = ${t}`],
          `Die beiden treffen sich nach ${t} Minuten Fahrt.`,
        ],
      };
    },
    'raetsel-mit-quadraten': (r) => {
      const [a, x] = ziehe(r, (t) => [t.int(2, 6), t.int(-6, 9)] as const, ([p, w]) => w !== 0 && w !== p && 2 * p * w + p * p > 0);
      const d = 2 * a * x + a * a;
      return {
        params: { a, d, x },
        text: `Vergrößert man eine Zahl um ${a} und quadriert das Ergebnis, so erhält man ${d} mehr als das Quadrat der Zahl. Wie heißt die Zahl?`,
        antwort: zahl(x),
        tipps: ['Erst vergrößern, dann quadrieren: Setze eine Klammer und wende eine binomische Formel an.', ['Gleichung:', `(x + ${a})^{2} = x^{2} + ${d}`]],
        loesung: [
          ['Gleichung:', `(x + ${a})^{2} = x^{2} + ${d}`],
          ['Binomische Formel:', `x^{2} + ${2 * a}x + ${a * a} = x^{2} + ${d}`],
          ['x² fällt auf beiden Seiten weg:', `${2 * a}x = ${d - a * a}`],
          ['Lösung:', `x = ${x}`],
          `Die Zahl heißt ${z(x)}.`,
        ],
      };
    },
  },
]);

export const buchabgleichGeneratoren: readonly GeneratorDefinition[] = [m08sac01, m06mus01, m07mus01, m06feh01, m06feh02, m07feh01, m08feh01, m09feh01, m09anw01, m05rue01, m05alt01, m06alt01, m07rue01];
