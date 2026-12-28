// Begründungen strukturiert vervollständigen (AF19c), Jgst. 6 bis 9. Fachlich abgenommen (LA-F1).
// Änderungen und Ergänzungen der Qualitätsdurchsicht M07 bis M09 sind noch nicht fachlich freigegeben.
import type { GeneratorDefinition, TabelleFigure } from '../../types';
import { bruchTex, familie, gr, summe, waehle, z, ziehe } from '../grundwissen/bau';
import { TRIPEL, ungleichNull } from '../welten34/bau';
import { b, begruendung, bf, f, type Luecke } from './bau';

const TIPP_LESEN = 'Lies die Begründung Satz für Satz. Jeder Satz muss aus dem vorigen folgen.';
const tabelle = (kopf: string, xs: readonly number[], zeile: string, ys: readonly number[]): TabelleFigure => ({ kind: 'tabelle', spalten: [kopf, ...xs.map(z)], zeilen: [[zeile, ...ys.map(z)]] });
const verschieden = (...n: readonly number[]): boolean => new Set(n).size === n.length;

// ---------------------------------------------------------------------------------------------------------------------
// Jahrgangsstufe 6: Äquivalenz (GW6-41) und direkte Proportionalität (GW6-46)
// ---------------------------------------------------------------------------------------------------------------------

export const m06beg01 = familie('M06-BEG-01', 'RS-M6-LB5', 6, [
  {
    'aequivalenz-widerlegen': (r) => {
      const [a, c, x] = ziehe(r, (q) => [q.int(2, 6), q.int(2, 7), q.int(2, 5)] as const, ([p, q, k]) => verschieden(p * k + q, (p + q) * k, p + q + k));
      const [t1, t2] = [summe([a, 'x'], [c, '']), summe([a + c, 'x'])];
      const g = begruendung(
        [
          ['Ich setze', f(`x = ${x}`), 'in beide Terme ein.'],
          ['Der erste Term hat dann den Wert', bf(a * x + c), ', der zweite Term den Wert', bf((a + c) * x), '.'],
          ['Für diese Zahl sind die beiden Werte', b('verschieden'), '. Die Behauptung ist damit', b('widerlegt'), '.'],
        ],
        [bf(a + c + x), b('gleich'), b('bestätigt')],
      );
      return {
        params: { a, c, x },
        text: 'Jemand behauptet, diese beiden Terme seien äquivalent (G = ℕ). Vervollständige die Begründung.',
        formel: `${t1} \\quad \\text{und} \\quad ${t2}`,
        antwort: g.antwort,
        tipps: ['Berechne zuerst die beiden Termwerte.', 'Äquivalente Terme haben für jede Zahl der Grundmenge denselben Wert. Ein einziges Gegenbeispiel genügt.'],
        loesung: g.loesung,
      };
    },
  },
  {
    'aequivalenz-umformen': (r) => {
      const [a, c, d] = ziehe(r, (q) => [q.int(2, 6), q.int(2, 8), q.int(2, 7)] as const, ([p, q]) => p !== q || p !== 2);
      const g = begruendung(
        [
          ['Nach dem', b('Distributivgesetz'), 'gilt', f(`${a}(x + ${c}) =`), bf(summe([a, 'x'], [a * c, ''])), '.'],
          ['Fasse ich', f(`${a}x`), 'und', f(`${d}x`), 'zusammen, erhalte ich insgesamt', bf(summe([a + d, 'x'], [a * c, ''])), '.'],
          ['Diese Umformung gilt für', b('jede Zahl'), 'der Grundmenge. Die Terme sind also äquivalent.'],
        ],
        [b('Kommutativgesetz'), bf(summe([a, 'x'], [c, ''])), bf(summe([a + d, 'x'], [c, ''])), b('genau eine Zahl')],
      );
      return {
        params: { a, c, d },
        text: 'Begründe, dass die beiden Terme äquivalent sind (G = ℚ). Vervollständige die Begründung.',
        formel: `${a}(x + ${c}) + ${d}x \\quad \\text{und} \\quad ${summe([a + d, 'x'], [a * c, ''])}`,
        antwort: g.antwort,
        tipps: ['Löse zuerst die Klammer auf. Der Faktor vor der Klammer wird mit jedem Summanden multipliziert.', 'Fasse danach die Vielfachen von x zusammen.'],
        loesung: g.loesung,
      };
    },
    'ein-wert-genuegt-nicht': (r) => {
      const [a, x0, x1] = ziehe(r, (q) => [q.int(2, 6), q.int(2, 5), q.int(1, 7)] as const, ([p, k, m]) => m !== k && verschieden(p * k, p * m, m + (p - 1) * k, p + m));
      const c = (a - 1) * x0;
      const g = begruendung(
        [
          ['Für', f(`x = ${x0}`), 'haben beide Terme den Wert', bf(a * x0), '.'],
          ['Für', f(`x = ${x1}`), 'hat der erste Term den Wert', bf(a * x1), ', der zweite Term den Wert', bf(x1 + c), '.'],
          ['Bei äquivalenten Termen müssen die Werte aber für', b('jede Zahl'), 'der Grundmenge gleich sein. Die Terme sind also', b('nicht äquivalent'), '.'],
        ],
        [bf(a + x1), b('mindestens eine Zahl'), b('äquivalent')],
      );
      return {
        params: { a, x0, x1 },
        text: `Jemand hat nur x = ${x0} eingesetzt und behauptet nun, die Terme seien äquivalent (G = ℕ). Vervollständige die Begründung.`,
        formel: `${summe([a, 'x'])} \\quad \\text{und} \\quad ${summe([1, 'x'], [c, ''])}`,
        antwort: g.antwort,
        tipps: ['Berechne die Termwerte für beide Zahlen.', 'Überlege, für wie viele Zahlen äquivalente Terme denselben Wert haben müssen.'],
        loesung: g.loesung,
      };
    },
  },
  {
    'gegenbeispiel-und-werte': (r) => {
      // Zwei der drei Zahlen sind Gegenbeispiele (x = 1 nicht): Beide vollständigen Belegungen zählen.
      type Zug = { a: number; c: number; k: number; m: number };
      const t1 = (q: Zug, x: number): number => q.a * x + q.c;
      const t2 = (q: Zug, x: number): number => (q.a + q.c) * x;
      const karten = (q: Zug): number[] => [q.k, t1(q, q.k), t2(q, q.k), 1, q.m, t1(q, q.m), t2(q, q.m)];
      const q = ziehe(r, (s): Zug => ({ a: s.int(2, 6), c: s.int(2, 7), k: s.int(2, 4), m: s.int(5, 7) }), (w) => {
        const alle = karten(w);
        // Nur die beiden vorgesehenen Belegungen sind schlüssig.
        const treffer = alle.filter((x) => t1(w, x) !== t2(w, x) && alle.includes(t1(w, x)) && alle.includes(t2(w, x)));
        return verschieden(...alle) && treffer.length === 2;
      });
      const g = begruendung(
        [
          ['Ich setze für x die Zahl', bf(q.k), 'ein.'],
          ['Der erste Term hat dann den Wert', bf(t1(q, q.k)), ', der zweite Term den Wert', bf(t2(q, q.k)), '.'],
          ['Die beiden Werte sind verschieden. Die Terme sind also nicht äquivalent.'],
        ],
        [bf(1), bf(q.m), bf(t1(q, q.m)), bf(t2(q, q.m))],
        [[bf(q.m), bf(t1(q, q.m)), bf(t2(q, q.m))]],
      );
      return {
        params: { ...q },
        text: 'Widerlege mit einem Gegenbeispiel, dass die beiden Terme äquivalent sind (G = ℕ). Vervollständige die Begründung. Es gibt mehrere Möglichkeiten.',
        formel: `${summe([q.a, 'x'], [q.c, ''])} \\quad \\text{und} \\quad ${summe([q.a + q.c, 'x'])}`,
        antwort: g.antwort,
        tipps: ['Prüfe zuerst, für welche Zahl beide Terme denselben Wert haben. Diese Zahl eignet sich nicht.', 'Berechne für eine andere Zahl beide Termwerte und suche die passenden Bausteine.'],
        loesung: [...g.loesung, `Ebenso möglich: die Zahl ${q.m} mit den Werten ${t1(q, q.m)} und ${t2(q, q.m)}.`],
      };
    },
    'faktor-ausklammern': (r) => {
      const [a, c] = ziehe(r, (q) => [q.int(2, 9), q.int(2, 9)] as const, ([p, q]) => p !== q);
      const g = begruendung(
        [
          ['Der Summand', f(String(a * c)), 'lässt sich als Produkt', bf(`${a} \\cdot ${c}`), 'schreiben.'],
          ['Beide Summanden enthalten also den gemeinsamen Faktor', bf(a), '.'],
          ['Nach dem', b('Distributivgesetz'), 'darf ich ihn ausklammern und erhalte', bf(`${a}(x + ${c})`), '.'],
        ],
        [bf(`${a} + ${c}`), bf('x'), b('Assoziativgesetz'), bf(`${a}(x + ${a * c})`)],
      );
      return {
        params: { a, c },
        text: 'Begründe, dass die beiden Terme äquivalent sind (G = ℚ). Vervollständige die Begründung.',
        formel: `${summe([a, 'x'], [a * c, ''])} \\quad \\text{und} \\quad ${a}(x + ${c})`,
        antwort: g.antwort,
        tipps: ['Suche einen Faktor, der in beiden Summanden steckt.', TIPP_LESEN],
        loesung: g.loesung,
      };
    },
  },
]);

const WAREN = [['Äpfel', 'kg'], ['Kirschen', 'kg'], ['Stoff', 'm'], ['Kabel', 'm'], ['Nüsse', 'kg']] as const;

export const m06beg02 = familie('M06-BEG-02', 'RS-M6-LB6', 6, [
  {
    'quotientengleich': (r) => {
      const [ware, einheit] = r.pick(WAREN);
      const q = r.int(2, 9);
      const xs = r.pick([[2, 3, 5], [2, 4, 7], [3, 5, 8], [2, 5, 6]]);
      const g = begruendung(
        [
          ['Ich dividiere jeden Preis durch die zugehörige Menge und erhalte immer', bf(q), '.'],
          ['Alle Wertepaare haben also', b('denselben Quotienten'), '.'],
          ['Deshalb ist die Zuordnung', b('direkt proportional'), '.'],
        ],
        [bf(q * xs[0]! + xs[0]!), b('verschiedene Quotienten'), b('nicht direkt proportional')],
      );
      return {
        params: { ware, q, xs },
        text: `Die Tabelle zeigt Preise für ${ware}. Begründe, ob die Zuordnung Menge → Preis direkt proportional ist. Vervollständige die Begründung.`,
        figur: tabelle(`Menge in ${einheit}`, xs, 'Preis in €', xs.map((x) => q * x)),
        antwort: g.antwort,
        tipps: ['Dividiere in jeder Spalte den Preis durch die Menge.', 'Bei einer direkten Proportionalität sind alle Quotienten gleich.'],
        loesung: g.loesung,
      };
    },
    'nicht-quotientengleich': (r) => {
      const [ware, einheit] = r.pick(WAREN);
      const [q, x1, x2] = ziehe(r, (s) => [s.int(3, 9), s.int(2, 4), s.int(5, 8)] as const, ([p, u, v]) => verschieden(p, p - 1, v - u, p + u));
      const g = begruendung(
        [
          [`Bei ${x1} ${einheit} ist der Quotient aus Preis und Menge`, bf(q), `, bei ${x2} ${einheit} ist er`, bf(q - 1), '.'],
          ['Die Wertepaare haben also', b('verschiedene Quotienten'), '.'],
          ['Deshalb ist die Zuordnung', b('nicht direkt proportional'), '.'],
        ],
        [bf(x2 - x1), b('denselben Quotienten'), b('direkt proportional')],
      );
      return {
        params: { ware, q, x1, x2 },
        text: `Die Tabelle zeigt Preise für ${ware}. Begründe, ob die Zuordnung Menge → Preis direkt proportional ist. Vervollständige die Begründung.`,
        figur: tabelle(`Menge in ${einheit}`, [x1, x2], 'Preis in €', [q * x1, (q - 1) * x2]),
        antwort: g.antwort,
        tipps: ['Dividiere in jeder Spalte den Preis durch die Menge.', 'Vergleiche die Quotienten.'],
        loesung: g.loesung,
      };
    },
  },
  {
    'grundgebuehr': (r) => {
      const [g0, p, x] = ziehe(r, (s) => [s.int(2, 6), s.int(2, 4), s.int(2, 5)] as const, ([u, v, k]) => verschieden(u + v * k, u + 2 * v * k, 2 * (u + v * k), 2 * v * k));
      const g = begruendung(
        [
          ['Bei einer direkten Proportionalität gehört zur doppelten Strecke', b('der doppelte Preis'), '.'],
          [`Für ${x} km bezahlt man`, bf(gr(g0 + p * x, '€')), `. Für ${2 * x} km müsste man also`, bf(gr(2 * (g0 + p * x), '€')), 'bezahlen.'],
          ['Tatsächlich sind es aber nur', bf(gr(g0 + 2 * p * x, '€')), '. Die Zuordnung ist nicht direkt proportional.'],
        ],
        [b('derselbe Preis'), bf(gr(2 * p * x, '€'))],
      );
      return {
        params: { g0, p, x },
        text: `Eine Fahrt kostet ${g0} € Grundgebühr und zusätzlich ${p} € je Kilometer. Begründe, dass die Zuordnung Strecke → Preis nicht direkt proportional ist. Vervollständige die Begründung.`,
        antwort: g.antwort,
        tipps: [`Berechne den Preis für ${x} km und für ${2 * x} km. Vergiss die Grundgebühr nicht.`, 'Vergleiche den tatsächlichen Preis mit dem Doppelten des ersten Preises.'],
        loesung: g.loesung,
      };
    },
    'gegenbeispiel-angeben': (r) => {
      const [ware, einheit] = r.pick(WAREN);
      const [q, x, k] = [r.int(2, 6), r.int(2, 5), r.int(2, 4)];
      const [y, voll] = [q * x, q * x * k];
      return {
        params: { ware, q, x, k },
        text: `Behauptung: „Wenn zu einer größeren Menge immer ein höherer Preis gehört, ist die Zuordnung Menge → Preis direkt proportional.“ ${x} ${einheit} ${ware} kosten ${y} €. Gib einen höheren Preis (ganze Zahl in €) für ${k * x} ${einheit} an, der die Behauptung widerlegt.`,
        antwort: { art: 'gegenbeispiel', beispiel: voll - 1, term1: [voll], term2: [0, 1], grundmenge: 'N', mehrAls: y },
        tipps: [`Berechne zuerst, was ${k * x} ${einheit} bei direkter Proportionalität kosten würden.`, 'Dieser Preis ist kein Gegenbeispiel. Jeder andere Preis über dem ersten Preis widerlegt die Behauptung.'],
        loesung: [
          [`Preis für ${k * x} ${einheit} bei direkter Proportionalität:`, `${k} \\cdot ${gr(y, '€')} = ${gr(voll, '€')}`],
          `Jeder Preis über ${y} € außer ${voll} € ist ein Gegenbeispiel, zum Beispiel ${voll - 1} €: Der Preis steigt, aber die Quotienten sind verschieden.`,
        ],
      };
    },
  },
  {
    'fehler-in-der-tabelle': (r) => {
      const [q, d, xs, i] = ziehe(
        r,
        (s) => [s.int(3, 9), s.pick([-1, 1]), s.pick([[2, 4, 5, 10], [2, 3, 6, 12], [4, 5, 8, 11]] as const), s.int(0, 3)] as const,
        ([k, u, v, n]) => k + 2 * u > 0 && verschieden(k, k + u, k + 2 * u) && verschieden(k * v[n]!, k * v[n]! + k, (k + 2 * u) * v[n]!),
      );
      const x = xs[i]!;
      const g = begruendung(
        [
          [`Bei der Menge ${x} kg ist der Quotient aus Preis und Menge`, bf(q + d), '.'],
          ['Bei allen anderen Wertepaaren beträgt der Quotient', bf(q), '.'],
          ['Bei einer direkten Proportionalität müsste der Preis zu dieser Menge', bf(gr(q * x, '€')), 'betragen.'],
        ],
        [bf(q + 2 * d), bf(gr(q * x + q, '€')), bf(gr((q + 2 * d) * x, '€'))],
      );
      return {
        params: { xs, q, i, d },
        text: `Die Zuordnung Menge → Preis soll direkt proportional sein. Begründe, warum der Preis zu ${x} kg nicht passt. Vervollständige die Begründung.`,
        figur: tabelle('kg', xs, '€', xs.map((v, k) => (k === i ? (q + d) * v : q * v))),
        antwort: g.antwort,
        tipps: ['Dividiere in jeder Spalte den Preis durch die Menge.', 'Multipliziere die Menge mit dem Quotienten, der bei den anderen Wertepaaren vorkommt.'],
        loesung: g.loesung,
      };
    },
  },
]);

// ---------------------------------------------------------------------------------------------------------------------
// Jahrgangsstufe 7: Potenzen, Winkel, Ortslinien, Ungleichungen, indirekte Proportionalität
// ---------------------------------------------------------------------------------------------------------------------

const laenge = (s: string): string => `\\lvert\\overline{${s}}\\rvert`;
const DREIECKE = [['A', 'B', 'C'], ['D', 'E', 'F'], ['P', 'Q', 'R'], ['R', 'S', 'T'], ['K', 'L', 'N']] as const;

export const m07beg01 = familie('M07-BEG-01', 'RS-M7-LB3', 7, [
  {
    'stufen-und-nebenwinkel': (r) => {
      const al = ziehe(r, (q) => q.int(35, 145), (w) => w !== 90);
      const g = begruendung(
        [
          ['Die Geraden g und h sind parallel. Deshalb sind die Stufenwinkel α und β', b('gleich groß'), '.'],
          ['β und γ sind Nebenwinkel. Zusammen ergeben sie', b('180°'), '.'],
          ['Also hat γ das Maß', b(`${180 - al}°`), '.'],
        ],
        [b('verschieden groß'), b('360°'), b(`${al}°`)],
      );
      return {
        params: { al },
        text: `Die Geraden g und h sind parallel. α und β sind Stufenwinkel an g und h, γ ist ein Nebenwinkel von β. Es gilt α = ${al}°. Vervollständige die Begründung für das Maß von γ.`,
        antwort: g.antwort,
        tipps: ['Stufenwinkel an parallelen Geraden haben eine besondere Eigenschaft.', 'Nebenwinkel bilden zusammen einen gestreckten Winkel.'],
        loesung: g.loesung,
      };
    },
    'vorzeichen-einer-potenz': (r) => {
      const [a, n] = [r.int(2, 9), r.int(3, 12)];
      const gerade = n % 2 === 0;
      const g = begruendung(
        [
          ['Die Potenz ist ein Produkt aus', b(`${n} negativen Faktoren`), '.'],
          ['Die Anzahl der negativen Faktoren ist', b(gerade ? 'gerade' : 'ungerade'), '.'],
          ['Deshalb ist der Potenzwert', b(gerade ? 'positiv' : 'negativ'), '.'],
        ],
        [b(gerade ? 'ungerade' : 'gerade'), b(gerade ? 'negativ' : 'positiv'), b(`${n - 1} negativen Faktoren`)],
      );
      return {
        params: { a, n },
        text: 'Begründe ohne Ausrechnen, welches Vorzeichen der Potenzwert hat. Vervollständige die Begründung.',
        formel: `(-${a})^{${n}}`,
        antwort: g.antwort,
        tipps: ['Die Hochzahl gibt an, wie oft die Grundzahl als Faktor vorkommt.', 'Je zwei negative Faktoren ergeben ein positives Produkt.'],
        loesung: g.loesung,
      };
    },
  },
  {
    'produktgleich': (r) => {
      const p = r.pick([24, 30, 36, 40, 42, 48, 54, 60, 72, 80, 84, 90, 96, 100, 120]);
      const teiler = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12].filter((t) => p % t === 0);
      const xs = ziehe(r, (q) => waehle(q, teiler, 4).sort((u, v) => u - v), ([x0]) => p / x0! + x0! !== p);
      const g = begruendung(
        [
          ['Ich multipliziere bei jedem Wertepaar x und y und erhalte immer', bf(p), '.'],
          ['Alle Wertepaare haben also', b('dasselbe Produkt'), '.'],
          ['Deshalb ist die Zuordnung', b('indirekt proportional'), '.'],
        ],
        [bf(p / xs[0]! + xs[0]!), b('denselben Quotienten'), b('direkt proportional')],
      );
      return {
        params: { p, xs },
        text: 'Begründe, welche Art von Zuordnung vorliegt. Vervollständige die Begründung.',
        figur: tabelle('x', xs, 'y', xs.map((x) => p / x)),
        antwort: g.antwort,
        tipps: ['Prüfe, ob die Quotienten oder die Produkte zusammengehöriger Werte gleich sind.', 'Bei einer indirekten Proportionalität sind die Wertepaare produktgleich.'],
        loesung: g.loesung,
      };
    },
    'ungleichung-umkehren': (r) => {
      const [a, c, kleiner] = [r.int(2, 9), ungleichNull(r, 9), r.bool()];
      const zeichen = kleiner ? '<' : '>';
      const um = kleiner ? '>' : '<';
      const g = begruendung(
        [
          ['Ich dividiere beide Seiten durch', bf(-a), '. Diese Zahl ist negativ.'],
          ['Deshalb', b('kehrt sich das Ungleichheitszeichen um'), '.'],
          ['Ich erhalte', bf(`x ${um} ${c}`), '.'],
        ],
        [bf(a), b('bleibt das Ungleichheitszeichen gleich'), bf(`x ${zeichen} ${c}`)],
      );
      return {
        params: { a, c, kleiner },
        text: 'Begründe die Umformung der Ungleichung. Vervollständige die Begründung.',
        formel: `-${a}x ${zeichen} ${-a * c}`,
        antwort: g.antwort,
        tipps: ['Bestimme zuerst die Zahl, durch die du dividieren musst, damit x allein steht.', 'Überlege, was bei der Division durch eine negative Zahl mit dem Ungleichheitszeichen geschieht.'],
        loesung: g.loesung,
      };
    },
  },
  {
    'umkreismittelpunkt': (r) => {
      const [p, q, s] = waehle(r, r.pick(DREIECKE), 3) as [string, string, string];
      const strecke = (u: string, v: string): string => (u < v ? `[${u}${v}]` : `[${v}${u}]`);
      const gleich = (u: string, v: string): string => `${laenge('M' + u)} = ${laenge('M' + v)}`;
      const g = begruendung(
        [
          ['M liegt auf der Mittelsenkrechten von', `${strecke(p, q)}.`, 'Deshalb gilt', bf(gleich(p, q)), '.'],
          ['M liegt auch auf der Mittelsenkrechten von', `${strecke(q, s)}.`, 'Deshalb gilt', bf(gleich(q, s)), '.'],
          ['Beide Gleichungen zusammen ergeben', bf(gleich(p, s)), '.'],
          ['M liegt also auch auf der', b('Mittelsenkrechten'), 'von', `${strecke(p, s)}.`],
        ],
        [b('Winkelhalbierenden'), bf(`${laenge(p + q)} = ${laenge(q + s)}`)],
      );
      return {
        params: { p, q, s },
        text: `Im Dreieck ${[p, q, s].sort().join('')} schneiden sich die Mittelsenkrechten von ${strecke(p, q)} und ${strecke(q, s)} im Punkt M. Begründe, dass auch die dritte Mittelsenkrechte durch M verläuft.`,
        antwort: g.antwort,
        tipps: ['Jeder Punkt der Mittelsenkrechten ist von den beiden Endpunkten der Strecke gleich weit entfernt.', 'Sind zwei Längen gleich einer dritten, sind sie auch untereinander gleich.'],
        loesung: [
          [`M liegt auf der Mittelsenkrechten von ${strecke(p, q)}. Deshalb gilt:`, gleich(p, q)],
          [`M liegt auch auf der Mittelsenkrechten von ${strecke(q, s)}. Deshalb gilt:`, gleich(q, s)],
          ['Beide Gleichungen zusammen ergeben:', gleich(p, s)],
          `M liegt also auch auf der Mittelsenkrechten von ${strecke(p, s)}.`,
        ],
      };
    },
    'aussenwinkel': (r) => {
      const [al, be] = ziehe(r, (q) => [q.int(25, 80), q.int(25, 80)] as const, ([u, v]) => u !== v && ![u, v, 180 - u - v].includes(90) && u + v !== 180 - u - v);
      const ga = 180 - al - be;
      const g = begruendung(
        [
          ['Die Innenwinkel eines Dreiecks ergeben zusammen', b('180°'), '. Deshalb gilt', f('\\gamma ='), b(`${ga}°`), '.'],
          ['γ und der Außenwinkel γ′ sind', b('Nebenwinkel'), `. Deshalb gilt γ′ = 180° − ${ga}°.`],
          ['Das ist genauso viel wie', bf('\\alpha + \\beta'), '.'],
        ],
        [b('360°'), b('Scheitelwinkel'), bf('\\alpha + \\gamma')],
      );
      return {
        params: { al, be },
        text: `Im Dreieck ABC gilt α = ${al}° und β = ${be}°. γ′ ist der Außenwinkel an der Ecke C. Begründe, wie γ′ mit α und β zusammenhängt. Vervollständige die Begründung.`,
        antwort: g.antwort,
        tipps: ['Berechne zuerst γ mit der Innenwinkelsumme.', 'Innenwinkel und Außenwinkel an derselben Ecke bilden zusammen einen gestreckten Winkel.'],
        loesung: g.loesung,
      };
    },
  },
]);

// ---------------------------------------------------------------------------------------------------------------------
// Jahrgangsstufe 8: Dreiecke, Funktionen, Gleichungen, Extremwerte
// ---------------------------------------------------------------------------------------------------------------------

export const m08beg01 = familie('M08-BEG-01', 'RS-M8-LB1', 8, [
  {
    'dreieck-existenz': (r) => {
      const [u, v, w] = ziehe(r, (q) => [q.int(3, 9), q.int(3, 9), q.int(8, 16)] as const, ([x, y, l]) => l > Math.max(x, y) && x + y !== l);
      const gibt = u + v > w;
      const g = begruendung(
        [
          ['Die beiden kürzeren Seiten sind zusammen', b(`${u + v} cm`), 'lang.'],
          ['Das ist', b(gibt ? 'mehr' : 'weniger'), `als die Länge der längsten Seite mit ${w} cm.`],
          ['Nach der', b('Dreiecksungleichung'), 'gibt es also', b(gibt ? 'ein Dreieck' : 'kein Dreieck'), 'mit diesen Seitenlängen.'],
        ],
        [b(`${w + Math.min(u, v)} cm`), b(gibt ? 'weniger' : 'mehr'), b('Innenwinkelsumme'), b(gibt ? 'kein Dreieck' : 'ein Dreieck')],
      );
      return {
        params: { u, v, w },
        text: `Begründe, ob es ein Dreieck mit den Seitenlängen ${u} cm, ${v} cm und ${w} cm gibt. Vervollständige die Begründung.`,
        antwort: g.antwort,
        tipps: ['Addiere die Längen der beiden kürzeren Seiten.', 'Zwei Seiten müssen zusammen länger sein als die dritte Seite.'],
        loesung: g.loesung,
      };
    },
    'funktion-oder-nicht': (r) => {
      const eindeutig = r.bool();
      const [x0, y1, y2] = ziehe(r, (q) => [q.int(1, 5), q.int(-6, 6), q.int(-6, 6)] as const, ([, u, v]) => u !== v);
      const xs = eindeutig ? [x0, x0 + 1, x0 + 2, x0 + 3] : [x0, x0, x0 + 1, x0 + 2];
      const ys = eindeutig ? [y1, y2, y1, y2] : [y1, y2, y1, y2];
      const g = begruendung(
        eindeutig
          ? [
              ['Bei einer Funktion gehört zu jedem x-Wert', b('genau ein y-Wert'), '.'],
              ['In der Tabelle kommt jeder x-Wert', b('nur einmal'), 'vor. Dass sich y-Werte wiederholen, ist', b('erlaubt'), '.'],
              ['Die Zuordnung ist also', b('eine Funktion'), '.'],
            ]
          : [
              ['Bei einer Funktion gehört zu jedem x-Wert', b('genau ein y-Wert'), '.'],
              [`Zu x = ${x0} gehören in der Tabelle aber`, b('zwei verschiedene y-Werte'), '.'],
              ['Die Zuordnung ist also', b('keine Funktion'), '.'],
            ],
        eindeutig ? [b('mehrfach'), b('nicht erlaubt'), b('keine Funktion')] : [b('zwei gleiche y-Werte'), b('kein y-Wert'), b('eine Funktion')],
      );
      return {
        params: { eindeutig, x0, y1, y2 },
        text: 'Begründe, ob die Zuordnung x → y eine Funktion ist. Vervollständige die Begründung.',
        figur: tabelle('x', xs, 'y', ys),
        antwort: g.antwort,
        tipps: ['Achte darauf, ob ein x-Wert mehrmals vorkommt.', 'Verschiedene x-Werte dürfen denselben y-Wert haben.'],
        loesung: g.loesung,
      };
    },
  },
  {
    'kongruenz-begruenden': (r) => {
      const sws = r.bool();
      const [p, q, w1, w2] = [r.int(3, 9), r.int(3, 9), 5 * r.int(6, 16), 5 * r.int(6, 16)];
      const [s1, s2, name]: [Luecke, Luecke, string] = sws
        ? [b('zwei Seiten'), b('dem eingeschlossenen Winkel'), 'SWS']
        : [b('einer Seite'), b('den beiden anliegenden Winkeln'), 'WSW'];
      const rest = sws ? ['einer Seite', 'WSW', 'SSS'] : ['zwei Seiten', 'SWS', 'SSS'];
      const g = begruendung(
        [
          ['Die beiden Dreiecke stimmen überein in', s1, 'und in', s2, '.'],
          ['Das sind die Voraussetzungen des Kongruenzsatzes', b(name), '. Die Dreiecke sind also kongruent.'],
        ],
        rest.map((t) => b(t)),
        // Die Reihenfolge der beiden Angaben ist gleichgültig.
        [[s2, s1, b(name)]],
      );
      return {
        params: { sws, p, q, w1, w2 },
        text: sws
          ? `Von zwei Dreiecken ist bekannt: b = ${p} cm, c = ${q} cm und α = ${w1}°. Begründe, dass sie kongruent sind. Vervollständige die Begründung.`
          : `Von zwei Dreiecken ist bekannt: c = ${p} cm, α = ${w1}° und β = ${w2}°. Begründe, dass sie kongruent sind. Vervollständige die Begründung.`,
        antwort: g.antwort,
        tipps: ['Zähle, wie viele Seiten und wie viele Winkel gegeben sind.', 'Achte auf die Lage: Liegt der Winkel zwischen den Seiten? Liegen die Winkel an der Seite an?'],
        loesung: g.loesung,
      };
    },
    'besondere-loesungsmenge': (r) => {
      const [a, c, d] = ziehe(r, (q) => [q.int(2, 9), q.int(1, 9), q.int(1, 9)] as const, ([p, u, v]) => u !== v && ![u, v].includes(p));
      const alle = r.bool();
      const rechts = alle ? c : d;
      const g = begruendung(
        [
          ['Subtrahiere ich auf beiden Seiten', bf(`${a}x`), ', erhalte ich', bf(`${c} = ${rechts}`), '.'],
          ['Das ist', b(alle ? 'eine wahre Aussage' : 'eine falsche Aussage'), ', unabhängig davon, welche Zahl für x eingesetzt wird.'],
          ['Die Lösungsmenge ist also', bf(alle ? 'L = \\mathbb{Q}' : 'L = \\emptyset'), '.'],
        ],
        [bf(`${a}`), b(alle ? 'eine falsche Aussage' : 'eine wahre Aussage'), bf(alle ? 'L = \\emptyset' : 'L = \\mathbb{Q}')],
      );
      return {
        params: { a, c, d, alle },
        text: 'Begründe, welche Lösungsmenge die Gleichung hat (G = ℚ). Vervollständige die Begründung.',
        formel: `${a}x + ${c} = ${rechts} + ${a}x`,
        antwort: g.antwort,
        tipps: ['Auf beiden Seiten kommt derselbe Term mit x vor.', 'Prüfe, ob die Aussage ohne x stimmt.'],
        loesung: g.loesung,
      };
    },
  },
  {
    'kleinster-wert': (r) => {
      const [a, c] = ziehe(r, (q) => [ungleichNull(q, 7), ungleichNull(q, 9)] as const, ([u, v]) => verschieden(u, -u, v));
      const klammer = a > 0 ? `(x - ${a})^2` : `(x + ${-a})^2`;
      const g = begruendung(
        [
          ['Das Quadrat', f(klammer), 'ist für keine Zahl', b('negativ'), '.'],
          ['Sein kleinster Wert ist', bf(0), '. Er wird für', bf(`x = ${a}`), 'angenommen.'],
          ['Der kleinste Wert des ganzen Terms ist also', bf(c), '.'],
        ],
        [b('positiv'), bf(`x = ${-a}`), bf(-c)],
      );
      return {
        params: { a, c },
        text: 'Begründe, welchen kleinsten Wert der Term hat. Vervollständige die Begründung.',
        formel: `T(x) = ${klammer} ${c < 0 ? '-' : '+'} ${Math.abs(c)}`,
        antwort: g.antwort,
        tipps: ['Überlege, welche Werte ein Quadrat annehmen kann.', 'Suche die Zahl, für die der Term in der Klammer 0 wird.'],
        loesung: g.loesung,
      };
    },
    'geraden-senkrecht': (r) => {
      const [n, d] = r.pick([[2, 3], [3, 2], [1, 2], [3, 4], [4, 3], [2, 5], [5, 2], [1, 3], [3, 5]] as const);
      const senkrecht = r.bool();
      const m1 = bruchTex(n, d);
      const m2 = senkrecht ? bruchTex(-d, n) : bruchTex(d, n);
      const g = begruendung(
        [
          ['Das Produkt der Steigungen ist', f(`${m1} \\cdot ${m2.startsWith('-') ? `(${m2})` : m2} =`), bf(senkrecht ? -1 : 1), '.'],
          ['Die Bedingung', f('m_1 \\cdot m_2 = -1'), 'ist also', b(senkrecht ? 'erfüllt' : 'nicht erfüllt'), '.'],
          ['g und h stehen', b(senkrecht ? 'aufeinander senkrecht' : 'nicht aufeinander senkrecht'), '.'],
        ],
        [bf(senkrecht ? 1 : -1), b(senkrecht ? 'nicht erfüllt' : 'erfüllt'), b(senkrecht ? 'nicht aufeinander senkrecht' : 'aufeinander senkrecht')],
      );
      return {
        params: { n, d, senkrecht },
        text: 'Begründe, ob die beiden Ursprungsgeraden aufeinander senkrecht stehen. Vervollständige die Begründung.',
        formel: `g{:}\\ y = ${m1}x \\qquad h{:}\\ y = ${m2}x`,
        antwort: g.antwort,
        tipps: ['Multipliziere die beiden Steigungen und achte auf das Vorzeichen.', ['Für senkrechte Geraden gilt:', 'm_1 \\cdot m_2 = -1']],
        loesung: g.loesung,
      };
    },
  },
]);

// ---------------------------------------------------------------------------------------------------------------------
// Jahrgangsstufe 9: Pythagoras, Wurzeln, Gleichungssysteme, Kreis, Laplace
// ---------------------------------------------------------------------------------------------------------------------

export const m09beg01 = familie('M09-BEG-01', 'RS-M9-LB3', 9, [
  {
    'rechtwinklig-pruefen': (r) => {
      const [k1, k2, hyp] = r.pick(TRIPEL.filter(([, , c]) => c <= 25));
      const recht = r.bool();
      const lang = recht ? hyp : hyp + 1;
      const g = begruendung(
        [
          [`Das Quadrat der längsten Seite ist`, f(`${lang}^2 =`), bf(lang * lang), '.'],
          ['Die Summe der Quadrate der beiden anderen Seiten ist', f(`${k1}^2 + ${k2}^2 = ${hyp * hyp}.`)],
          ['Beide Werte sind', b(recht ? 'gleich' : 'verschieden'), '. Das Dreieck ist also', b(recht ? 'rechtwinklig' : 'nicht rechtwinklig'), '.'],
        ],
        [bf(2 * lang), b(recht ? 'verschieden' : 'gleich'), b(recht ? 'nicht rechtwinklig' : 'rechtwinklig')],
      );
      return {
        params: { k1, k2, lang },
        text: `Ein Dreieck hat die Seitenlängen ${k1} cm, ${k2} cm und ${lang} cm. Begründe, ob es rechtwinklig ist. Vervollständige die Begründung.`,
        antwort: g.antwort,
        tipps: ['Nur gegenüber der längsten Seite kann ein rechter Winkel liegen.', 'Vergleiche das Quadrat der längsten Seite mit der Summe der beiden anderen Quadrate.'],
        loesung: g.loesung,
      };
    },
    'parallele-geraden': (r) => {
      const [m, t1, t2] = ziehe(r, (q) => [ungleichNull(q, 5), ungleichNull(q, 7), ungleichNull(q, 7)] as const, ([, u, v]) => u !== v);
      const g = begruendung(
        [
          ['Beide Geraden haben dieselbe', b('Steigung'), ', aber verschiedene', b('y-Achsenabschnitte'), '.'],
          ['Sie verlaufen also', b('parallel'), 'und haben keinen gemeinsamen Punkt.'],
          ['Das Gleichungssystem hat deshalb', b('keine Lösung'), '.'],
        ],
        [b('senkrecht zueinander'), b('genau eine Lösung')],
      );
      return {
        params: { m, t1, t2 },
        text: 'Begründe, wie viele Lösungen das Gleichungssystem hat. Vervollständige die Begründung.',
        formel: `\\begin{aligned} \\text{I}{:}&\\ y = ${summe([m, 'x'], [t1, ''])} \\\\ \\text{II}{:}&\\ y = ${summe([m, 'x'], [t2, ''])} \\end{aligned}`,
        antwort: g.antwort,
        tipps: ['Vergleiche die Zahlen vor x und die Zahlen ohne x.', 'Jede Lösung entspricht einem gemeinsamen Punkt der beiden Geraden.'],
        loesung: g.loesung,
      };
    },
  },
  {
    'wurzel-aus-quadrat': (r) => {
      const a = r.int(2, 15);
      const g = begruendung(
        [
          ['Zuerst berechne ich das Quadrat:', f(`(-${a})^2 =`), bf(a * a), '.'],
          ['Die Quadratwurzel ist die', b('nicht negative'), 'Zahl, deren Quadrat diesen Wert hat.'],
          ['Also gilt', f(`\\sqrt{(-${a})^2} =`), bf(a), '.'],
        ],
        [bf(-a * a), b('negative'), bf(-a)],
      );
      return {
        params: { a },
        text: 'Begründe, welchen Wert der Term hat. Vervollständige die Begründung.',
        formel: `\\sqrt{(-${a})^2}`,
        antwort: g.antwort,
        tipps: ['Rechne zuerst unter der Wurzel.', ['Allgemein gilt:', '\\sqrt{a^2} = \\lvert a \\rvert']],
        loesung: g.loesung,
      };
    },
    'nicht-fifty-fifty': (r) => {
      const [rot, blau] = ziehe(r, (q) => [q.int(1, 9), q.int(2, 11)] as const, ([u, v]) => u !== v && u + v >= 5 && u !== 1);
      const n = rot + blau;
      const g = begruendung(
        [
          ['Beim Ziehen hat jede einzelne', b('Kugel'), 'dieselbe Wahrscheinlichkeit.'],
          ['Es gibt', bf(n), 'mögliche Ergebnisse. Davon sind', bf(rot), 'günstig.'],
          ['Die Wahrscheinlichkeit für Rot ist also', bf(`\\tfrac{${rot}}{${n}}`), 'und nicht', f('\\tfrac{1}{2}.')],
        ],
        [b('Farbe'), bf(blau), bf(`\\tfrac{${rot}}{${blau}}`)],
      );
      return {
        params: { rot, blau },
        text: `In einer Urne liegen ${rot} rote und ${blau} blaue Kugeln. Jemand sagt: „Rot oder Blau, das steht fifty-fifty.“ Widerlege die Aussage. Vervollständige die Begründung.`,
        antwort: g.antwort,
        tipps: ['Überlege, was beim Ziehen gleich wahrscheinlich ist: die Farben oder die Kugeln.', 'Teile die Anzahl der günstigen Ergebnisse durch die Anzahl aller Ergebnisse.'],
        loesung: g.loesung,
      };
    },
  },
  {
    'kreis-vergroessern': (r) => {
      const k = r.pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 20]);
      const g = begruendung(
        [
          ['Für den neuen Kreis gilt', f(`A' = (${k}r)^2 \\cdot \\pi =`), bf(`${k * k}r^2 \\cdot \\pi`), '.'],
          ['Der Flächeninhalt ist also', bf(k * k), '-mal so groß.'],
          ['Für den Umfang gilt', f(`u' = 2 \\cdot ${k}r \\cdot \\pi.`), 'Er ist also', bf(k), '-mal so groß.'],
        ],
        [bf(`${k}r^2 \\cdot \\pi`), bf(2 * k)],
      );
      return {
        params: { k },
        text: `Der Radius eines Kreises wird ${k}-mal so groß. Begründe, wie sich Flächeninhalt und Umfang ändern. Vervollständige die Begründung.`,
        antwort: g.antwort,
        tipps: ['Setze den neuen Radius in die Formeln für Flächeninhalt und Umfang ein.', 'Beim Quadrieren wird auch der Faktor vor r quadriert.'],
        loesung: g.loesung,
      };
    },
    'punkt-auf-gerade': (r) => {
      const [x, y, m, t, auf] = ziehe(r, (q) => [q.int(1, 4), q.int(1, 6), ungleichNull(q, 3), q.int(-9, 9), q.bool()] as const, ([u, v, p, s, a]) => s !== 0 && a === (p * u + s === v) && u !== v && p * u + s > -9);
      const wert = m * x + t;
      const [gleich, ungleich] = ['die y-Koordinate von S', 'nicht die y-Koordinate von S'];
      const [liegt, daneben] = ['auf der Geraden g', 'nicht auf der Geraden g'];
      const g = begruendung(
        [
          ['Ich setze', f(`x = ${x}`), 'in die Gleichung von g ein und erhalte', bf(`y = ${wert}`), '.'],
          ['Das ist', b(auf ? gleich : ungleich), '.'],
          ['Der Punkt S liegt also', b(auf ? liegt : daneben), '.'],
        ],
        [bf(`y = ${m * x - t}`), b(auf ? ungleich : gleich), b(auf ? daneben : liegt)],
      );
      return {
        params: { x, y, m, t, auf },
        text: `Begründe, ob der Punkt S(${x} | ${y}) auf der Geraden g liegt. Vervollständige die Begründung.`,
        formel: `g{:}\\ y = ${summe([m, 'x'], [t, ''])}`,
        antwort: g.antwort,
        tipps: ['Setze die x-Koordinate des Punkts in die Gleichung ein.', 'Vergleiche den berechneten y-Wert mit der y-Koordinate des Punkts.'],
        loesung: g.loesung,
      };
    },
  },
]);

export const begruendungsGeneratoren: readonly GeneratorDefinition[] = [m06beg01, m06beg02, m07beg01, m08beg01, m09beg01];
