// Jahrgangsstufe 8, Dreiecke, Vierecke und Schrägbilder (GW8-01 bis GW8-07; docs/mathe/CURRICULUM_ACHSENBURG.md).
import type { RandomSource } from '../../random';
import { ziehe } from '../grundwissen/bau';
import type { ZwAntwort } from '../zwHelpers';
import { bruchTex, gekuerzt, cm, familie, klartext, waehleText, zahl } from './bau';

const SAETZE = ['SSS', 'SWS', 'WSW', 'SsW'] as const;
type Satz = (typeof SAETZE)[number];
const satzWahl = (s: Satz) => waehleText(s, SAETZE.filter((x) => x !== s));
type Seite = 'a' | 'b' | 'c';
const SEITEN: readonly Seite[] = ['a', 'b', 'c'];
/** Winkel gegenüber der Seite: Zeichen und KaTeX. */
const GEGENWINKEL = { a: ['α', '\\alpha'], b: ['β', '\\beta'], c: ['γ', '\\gamma'] } as const;
interface Stuecke {
  /** Gegebene Größen ohne Maße, zum Beispiel „a, b, \gamma“. */
  readonly namen: string;
  readonly formel: string;
}
function stuecke(seiten: readonly (readonly [Seite, number])[], winkel: readonly (readonly [Seite, number])[]): Stuecke {
  const nach = (x: readonly [Seite, number], y: readonly [Seite, number]): number => x[0].localeCompare(y[0]);
  const [s, w] = [[...seiten].sort(nach), [...winkel].sort(nach)];
  return {
    namen: [...s.map(([n]) => n), ...w.map(([n]) => GEGENWINKEL[n][1])].join(', '),
    formel: [...s.map(([n, l]) => `${n} = ${cm(l)}`), ...w.map(([n, g]) => `${GEGENWINKEL[n][1]} = ${g}^\\circ`)].join(', \\quad '),
  };
}
/** Auswahl aus Maßangaben; im Klartext steht das Gradzeichen statt des LaTeX-Befehls. */
const angaben = (richtig: string, falsch: readonly string[]): ZwAntwort =>
  ({ art: 'auswahl', optionen: [richtig, ...falsch].map((formula, i) => ({ text: klartext(formula).replace(/\s*\^\\circ/g, '°'), formula, correct: i === 0 })) });
/** Bestimmungsstücke mit Maßen, die genau ein Dreieck festlegen und zu genau einem Kongruenzsatz passen. */
function eindeutig(r: RandomSource, satz: Satz): Stuecke {
  const dritte = r.pick(SEITEN);
  const [u, v] = SEITEN.filter((x) => x !== dritte) as [Seite, Seite];
  if (satz === 'SSS') {
    const [a, b, c] = ziehe(r, (q) => [q.int(4, 9), q.int(4, 9), q.int(4, 9)] as const, ([x, y, z]) => x + y > z && x + z > y && y + z > x);
    return stuecke([['a', a], ['b', b], ['c', c]], []);
  }
  if (satz === 'SWS') return stuecke([[u, r.int(3, 9)], [v, r.int(3, 9)]], [[dritte, 5 * r.int(6, 24)]]);
  if (satz === 'WSW') return stuecke([[dritte, r.int(4, 9)]], [[u, 5 * r.int(6, 16)], [v, 5 * r.int(6, 16)]]);
  const [lang, kurz] = r.bool() ? [u, v] : [v, u];
  const l = r.int(5, 10);
  return stuecke([[lang, l], [kurz, r.int(3, l - 1)]], [[lang, 5 * r.int(6, 24)]]);
}
const WARUM: Readonly<Record<Satz, string>> = {
  SSS: 'Alle drei Seitenlängen sind bekannt.',
  SWS: 'Zwei Seiten und der von ihnen eingeschlossene Winkel sind bekannt.',
  WSW: 'Eine Seite und die beiden anliegenden Winkel sind bekannt.',
  SsW: 'Zwei Seiten und der Gegenwinkel der längeren Seite sind bekannt.',
};

export const m08dre01 = familie('M08-DRE-01', 'RS-M8-LB1', 8, [
  {
    existenz: (r) => {
      const [a, b] = [r.int(3, 9), r.int(3, 9)];
      const art = r.pick(['ja', 'kuerzer', 'gleich'] as const);
      const c = art === 'gleich' ? a + b : art === 'kuerzer' ? a + b + r.int(1, 4) : r.int(Math.max(a, b), a + b - 1);
      const T = { ja: 'Ja, ein solches Dreieck gibt es.', kuerzer: 'Nein, denn a und b sind zusammen kürzer als c.', gleich: 'Nein, denn a und b sind zusammen genauso lang wie c.' };
      return {
        params: { a, b, c },
        text: 'Prüfe mit der Dreiecksungleichung: Gibt es ein Dreieck mit diesen Seitenlängen?',
        formel: `a = ${cm(a)}, \\quad b = ${cm(b)}, \\quad c = ${cm(c)}`,
        antwort: waehleText(T[art], Object.values(T).filter((t) => t !== T[art])),
        tipps: ['In jedem Dreieck sind zwei Seiten zusammen länger als die dritte Seite.', 'Es genügt, die beiden kürzeren Seiten zu addieren und mit der längsten Seite zu vergleichen.'],
        loesung: [['Die Summe der beiden kürzeren Seiten mit der längsten vergleichen:', `${a} + ${b} = ${a + b}${art === 'gleich' ? '' : ` ${art === 'ja' ? '>' : '<'} ${c}`}`], T[art]],
      };
    },
    'groesster-winkel': (r) => {
      const klein = r.int(5, 9);
      // Die Längen verteilen sich zufällig auf die Seiten.
      const [p0, p1, p2] = r.pick([[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] as const);
      const laengen = r.bool() ? [klein, klein + 1, klein + 3] : [klein, klein + 1, klein + 2];
      const [a, b, c] = [laengen[p0]!, laengen[p1]!, laengen[p2]!];
      const s = { a, b, c };
      const gross = r.bool();
      const sort = (['a', 'b', 'c'] as const).slice().sort((p, q) => s[p] - s[q]);
      const seite = gross ? sort[2]! : sort[0]!;
      const W = { a: 'α', b: 'β', c: 'γ' } as const;
      return {
        params: { a, b, c, gross },
        text: `In einem Dreieck ABC sind alle Seitenlängen bekannt. Welcher Innenwinkel ist der ${gross ? 'größte' : 'kleinste'}?`,
        formel: `a = ${cm(a)}, \\quad b = ${cm(b)}, \\quad c = ${cm(c)}`,
        antwort: waehleText(W[seite], Object.values(W).filter((w) => w !== W[seite])),
        tipps: ['Der längeren Seite liegt der größere Winkel gegenüber.', 'Der Winkel α liegt der Seite a gegenüber, β der Seite b und γ der Seite c.'],
        loesung: [`Die Seite ${seite} ist die ${gross ? 'längste' : 'kürzeste'} Seite.`, `Ihr liegt der Winkel ${W[seite]} gegenüber. Er ist der ${gross ? 'größte' : 'kleinste'} Innenwinkel.`],
      };
    },
  },
  {
    'grenze-dritte-seite': (r) => {
      const a = r.int(4, 12);
      const b = a + r.int(1, 6);
      const gross = r.bool();
      const c = gross ? a + b - 1 : b - a + 1;
      return {
        params: { a, b, gross },
        text: `Von einem Dreieck sind zwei Seiten bekannt. Die Länge der dritten Seite c (in cm) ist eine natürliche Zahl. Bestimme die ${gross ? 'größte' : 'kleinste'} mögliche Länge von c in Zentimetern.`,
        formel: `a = ${cm(a)}, \\quad b = ${cm(b)}`,
        antwort: zahl(c),
        tipps: ['Zwei Seiten sind zusammen immer länger als die dritte Seite.', gross ? 'Die Seite c muss kürzer sein als a und b zusammen.' : 'Die Seiten a und c müssen zusammen länger sein als b.'],
        loesung: [gross ? ['Dreiecksungleichung:', `c < ${a} + ${b} = ${a + b}`] : ['Dreiecksungleichung:', `${a} + c > ${b} \\;\\Rightarrow\\; c > ${b - a}`], `Die ${gross ? 'größte' : 'kleinste'} mögliche Länge ist ${c} cm.`],
      };
    },
    kongruenzsatz: (r) => {
      const s = r.pick(SAETZE);
      const st = eindeutig(r, s);
      return {
        params: { satz: s, stuecke: st.namen },
        text: 'Zwei Dreiecke stimmen in den angegebenen Stücken überein. Nach welchem Kongruenzsatz sind sie kongruent?',
        formel: st.formel,
        antwort: satzWahl(s),
        tipps: ['S steht für Seite, W für Winkel. Achte darauf, wie die Stücke im Dreieck zueinander liegen.', 'Fertige eine Skizze an und markiere die gegebenen Stücke. Der Winkel α liegt der Seite a gegenüber, β der Seite b, γ der Seite c.'],
        loesung: [WARUM[s], `Die Dreiecke sind kongruent nach ${s}.`],
      };
    },
  },
  {
    'kongruenz-pruefen': (r) => {
      const [p, q, w] = [r.int(4, 6), r.int(7, 9), 5 * r.int(8, 14)];
      const f = r.pick(['winkel', 'sws', 'kurz'] as const);
      const v = 5 * r.int(7, 10);
      const formel = f === 'winkel' ? `\\alpha = ${w}^\\circ, \\quad \\beta = ${v}^\\circ, \\quad \\gamma = ${180 - w - v}^\\circ` : f === 'sws' ? `a = ${cm(q)}, \\quad b = ${cm(p)}, \\quad \\gamma = ${w}^\\circ` : `a = ${cm(q)}, \\quad b = ${cm(p)}, \\quad \\beta = 30^\\circ`;
      const T = { sws: 'Ja, nach dem Kongruenzsatz SWS.', winkel: 'Nein, denn gleiche Winkel legen die Größe nicht fest.', kurz: 'Nein, denn der Winkel liegt der kürzeren Seite gegenüber.' };
      return {
        params: { fall: f, p, q, w, v },
        text: 'Zwei Dreiecke stimmen in diesen Angaben überein. Sind sie dann sicher kongruent?',
        formel,
        antwort: waehleText(T[f], Object.values(T).filter((t) => t !== T[f])),
        tipps: ['Prüfe, ob einer der Kongruenzsätze SSS, SWS, WSW oder SsW passt.', 'Bei SsW muss der Winkel der längeren der beiden Seiten gegenüberliegen. Einen Satz „WWW“ gibt es nicht.'],
        loesung: [f === 'winkel' ? 'Bekannt sind nur die drei Winkel. Ein vergrößertes Dreieck hat dieselben Winkel.' : f === 'sws' ? 'Der Winkel γ wird von den Seiten a und b eingeschlossen.' : `Der Winkel β liegt der Seite b gegenüber. Mit ${p} cm ist sie kürzer als a mit ${q} cm.`, T[f]],
      };
    },
    'laengste-seite-aus-winkeln': (r) => {
      const [al, be] = ziehe(r, (q) => [5 * q.int(5, 22), 5 * q.int(5, 22)] as const, ([p, q]) => p + q <= 155 && new Set([p, q, 180 - p - q]).size === 3);
      const ga = 180 - al - be;
      const m = Math.max(al, be, ga);
      const s = m === al ? 'a' : m === be ? 'b' : 'c';
      return {
        params: { al, be },
        text: 'Von einem Dreieck ABC sind zwei Innenwinkel bekannt. Welche Seite ist die längste?',
        formel: `\\alpha = ${al}^\\circ, \\quad \\beta = ${be}^\\circ`,
        antwort: waehleText(`Seite ${s}`, ['a', 'b', 'c'].filter((x) => x !== s).map((x) => `Seite ${x}`)),
        tipps: ['Berechne zuerst den dritten Winkel mit der Innenwinkelsumme 180°.', 'Dem größten Winkel liegt die längste Seite gegenüber.'],
        loesung: [['Dritter Winkel:', `\\gamma = 180^\\circ - ${al}^\\circ - ${be}^\\circ = ${ga}^\\circ`], `Der größte Winkel ist ${m}°. Ihm liegt die Seite ${s} gegenüber.`],
      };
    },
  },
]);

const SCHRITTE = {
  SSS: ['Zeichne die Strecke AB mit der Länge c.', 'Zeichne den Kreis um A mit dem Radius b.', 'Zeichne den Kreis um B mit dem Radius a.', 'Ein Schnittpunkt der Kreise ist C. Verbinde C mit A und B.'],
  SWS: ['Zeichne die Strecke AB mit der Länge c.', 'Trage in A den Winkel α an AB an.', 'Zeichne den Kreis um A mit dem Radius b.', 'Der Schnittpunkt von Kreis und Schenkel ist C. Verbinde C mit B.'],
  WSW: ['Zeichne die Strecke AB mit der Länge c.', 'Trage in A den Winkel α an AB an.', 'Trage in B den Winkel β an AB an.', 'Der Schnittpunkt der freien Schenkel ist C.'],
} as const;
const GEGEBEN = { SSS: 'a, b, c', SWS: 'b, c, \\alpha', WSW: 'c, \\alpha, \\beta' } as const;

export const m08dre02 = familie('M08-DRE-02', 'RS-M8-LB1', 8, [
  {
    'satz-zur-konstruktion': (r) => {
      const s = r.pick(SAETZE);
      const st = eindeutig(r, s);
      return {
        params: { satz: s, stuecke: st.namen },
        text: 'Ein Dreieck soll aus diesen Stücken konstruiert werden. Welcher Satz sichert, dass die Konstruktion eindeutig ist?',
        formel: st.formel,
        antwort: satzWahl(s),
        tipps: ['Zeichne eine Planfigur und markiere die gegebenen Stücke farbig.', 'Lies die markierten Stücke der Reihe nach entlang des Dreiecks ab: S für Seite, W für Winkel.'],
        loesung: [WARUM[s], `Das Dreieck ist nach ${s} eindeutig konstruierbar.`],
      };
    },
    'stueck-fuer-sws': (r) => {
      const dritte = r.pick(SEITEN);
      const [s1, s2] = SEITEN.filter((x) => x !== dritte) as [Seite, Seite];
      const w = GEGENWINKEL[dritte][0];
      const [l1, l2, g] = [r.int(3, 9), r.int(3, 9), 5 * r.int(6, 24)];
      if (r.bool()) {
        return {
          params: { s1, s2, gesucht: 'winkel' },
          text: `Von einem Dreieck sind die Seiten ${s1} und ${s2} bekannt. Welcher Winkel muss noch gegeben sein, damit du nach SWS konstruieren kannst?`,
          formel: stuecke([[s1, l1], [s2, l2]], []).formel,
          antwort: waehleText(w, ['α', 'β', 'γ'].filter((x) => x !== w)),
          tipps: ['Bei SWS liegt der Winkel zwischen den beiden Seiten.', `Suche die Ecke, in der ${s1} und ${s2} zusammentreffen.`],
          loesung: [`Die Seiten ${s1} und ${s2} schließen den Winkel ${w} ein.`, `Es muss also ${w} gegeben sein.`],
        };
      }
      const [da, fehlt] = r.bool() ? [s1, s2] : [s2, s1];
      return {
        params: { s1: da, s2: fehlt, gesucht: 'seite' },
        text: `Von einem Dreieck sind die Seite ${da} und der Winkel ${w} bekannt. Welches Stück muss noch gegeben sein, damit du nach SWS konstruieren kannst?`,
        formel: stuecke([[da, l1]], [[dritte, g]]).formel,
        antwort: waehleText(`die Seite ${fehlt}`, [`die Seite ${dritte}`, `der Winkel ${GEGENWINKEL[da][0]}`, `der Winkel ${GEGENWINKEL[fehlt][0]}`]),
        tipps: ['Bei SWS liegt der Winkel zwischen den beiden Seiten.', `Welche beiden Seiten schließen den Winkel ${w} ein?`],
        loesung: [`Der Winkel ${w} wird von den Seiten ${s1} und ${s2} eingeschlossen.`, `Bekannt ist schon ${da}. Es fehlt also die Seite ${fehlt}.`],
      };
    },
  },
  {
    'naechster-schritt': (r) => {
      const s = r.pick(['SSS', 'SWS', 'WSW'] as const);
      const S = SCHRITTE[s];
      const alle = [...new Set(Object.values(SCHRITTE).flat())];
      const n = r.int(1, 2);
      // Schritt 2 und 3 sind vertauschbar: Als falsche Antwort erscheint der andere nicht.
      const falsch = alle.filter((t) => !(S as readonly string[]).includes(t) || t === S[3]);
      return {
        params: { satz: s, n, i: r.int(0, 2) },
        text: `Ein Dreieck wird aus den angegebenen Stücken konstruiert. Bisher erledigt: ${S.slice(0, n).join(' ')} Welcher Schritt passt als Nächstes?`,
        formel: GEGEBEN[s],
        antwort: waehleText(S[n]!, [falsch[r.int(0, falsch.length - 1)]!, ...falsch]),
        tipps: ['Verwende nur Stücke, die gegeben sind.', 'Die Ecke C findest du erst, wenn zwei Linien für C gezeichnet sind.'],
        loesung: [`Nach ${s} folgt: ${S[n]}`],
      };
    },
    'nicht-eindeutig': (r) => {
      const gut = (['SWS', 'WSW', 'SSS'] as const).map((s) => eindeutig(r, s).formel);
      const nurWinkel = r.bool();
      const [al, be] = [5 * r.int(6, 14), 5 * r.int(6, 14)];
      // Winkel 30° gegenüber der kürzeren Seite a: Für b/2 < a < b gibt es zwei verschiedene Dreiecke.
      const [a, b] = r.pick([[4, 5], [4, 6], [4, 7], [5, 6], [5, 7], [5, 8], [5, 9], [6, 7], [6, 8], [6, 9], [7, 9]] as const);
      const richtig = nurWinkel ? `\\alpha = ${al}^\\circ, \\quad \\beta = ${be}^\\circ, \\quad \\gamma = ${180 - al - be}^\\circ` : stuecke([['a', a], ['b', b]], [['a', 30]]).formel;
      return {
        params: { nurWinkel, ...(nurWinkel ? { al, be } : { a, b }) },
        text: 'Aus welchen Angaben lässt sich ein Dreieck nicht eindeutig konstruieren?',
        antwort: angaben(richtig, gut),
        tipps: ['Prüfe jede Angabe mit den Sätzen SSS, SWS, WSW und SsW.', 'Achte darauf, ob eine Seite gegeben ist und wo der Winkel liegt. Bei SsW liegt er der längeren Seite gegenüber.'],
        loesung: nurWinkel
          ? ['Aus drei Winkeln entstehen beliebig viele verschieden große Dreiecke derselben Form.', 'Nur mit den drei Winkeln ist das Dreieck nicht eindeutig konstruierbar.']
          : [`Der Winkel α liegt der Seite a gegenüber. Mit ${a} cm ist sie kürzer als b mit ${b} cm.`, 'Der Satz SsW passt deshalb nicht. Es entstehen zwei verschiedene Dreiecke.'],
      };
    },
  },
  {
    reihenfolge: (r) => {
      const s = r.pick(['SWS', 'WSW', 'SSS'] as const);
      const S = SCHRITTE[s];
      const p = r.pick([[2, 0, 3, 1], [3, 1, 0, 2], [1, 3, 2, 0], [3, 2, 1, 0], [2, 3, 0, 1], [1, 0, 3, 2]] as const);
      const N = ['(1)', '(2)', '(3)', '(4)'];
      const folge = (o: readonly number[]): string => o.map((i) => N[p.indexOf(i as 0 | 1 | 2 | 3)]).join(' – ');
      return {
        params: { satz: s, p },
        text: `Bringe die Konstruktionsschritte in eine richtige Reihenfolge. ${p.map((i, k) => `${N[k]} ${S[i]}`).join(' ')}`,
        formel: GEGEBEN[s],
        antwort: waehleText(folge([0, 1, 2, 3]), [folge(s === 'SSS' ? [0, 3, 2, 1] : [1, 0, 2, 3]), folge([0, 3, 1, 2]), folge([3, 0, 1, 2])]),
        tipps: ['Beginne mit einer Seite, deren Länge du kennst.', 'Die Ecke C entsteht im letzten Schritt als Schnittpunkt.'],
        loesung: S.map((t, i) => `${i + 1}. ${t}`),
      };
    },
    'dritter-winkel-zuerst': (r) => {
      const [al, be] = [5 * r.int(6, 14), 5 * r.int(6, 14)];
      const a = r.int(4, 9);
      return {
        params: { al, be, a },
        text: 'Ein Dreieck soll nach WSW konstruiert werden. Gezeichnet wird zuerst die Seite a. Berechne das Maß des Winkels, der außer β noch an a angetragen werden muss, in Grad.',
        formel: `a = ${cm(a)}, \\quad \\alpha = ${al}^\\circ, \\quad \\beta = ${be}^\\circ`,
        antwort: zahl(180 - al - be),
        tipps: ['Zeichne eine Planfigur: Welche beiden Winkel liegen an der Seite a an?', 'Der fehlende Winkel ergibt sich aus der Innenwinkelsumme im Dreieck.'],
        loesung: ['An der Seite a liegen die Winkel β und γ an.', ['Innenwinkelsumme:', `\\gamma = 180^\\circ - ${al}^\\circ - ${be}^\\circ = ${180 - al - be}^\\circ`], 'Mit a, β und γ ist die Konstruktion nach WSW möglich.'],
      };
    },
  },
]);

const VIERECKE = [
  { n: 'Quadrat', t: 'Alle vier Seiten sind gleich lang und alle Winkel sind rechte Winkel.' },
  { n: 'Raute', t: 'Alle vier Seiten sind gleich lang, aber kein Winkel ist ein rechter Winkel.' },
  { n: 'Rechteck', t: 'Alle Winkel sind rechte Winkel, aber benachbarte Seiten sind verschieden lang.' },
  { n: 'Parallelogramm', t: 'Gegenüberliegende Seiten sind parallel. Benachbarte Seiten sind verschieden lang und kein Winkel ist ein rechter Winkel.' },
  { n: 'gleichschenkliges Trapez', t: 'Genau ein Paar Seiten ist parallel und die beiden anderen Seiten sind gleich lang.' },
  { n: 'Drachenviereck', t: 'Genau eine Diagonale liegt auf einer Symmetrieachse. Die Figur hat keine parallelen Seiten.' },
] as const;

export const m08vie01 = familie('M08-VIE-01', 'RS-M8-LB1', 8, [
  {
    'viereck-erkennen': (r) => {
      const i = r.int(0, VIERECKE.length - 1);
      const andere = VIERECKE.filter((_v, k) => k !== i).map((v) => v.n);
      const s = r.int(0, 4);
      return {
        params: { i, s },
        text: `${VIERECKE[i]!.t} Welcher Name beschreibt das Viereck am genauesten?`,
        antwort: waehleText(VIERECKE[i]!.n, [...andere.slice(s), ...andere.slice(0, s)]),
        tipps: ['Achte auf Seitenlängen, Winkel und parallele Seiten.', 'Skizziere ein Viereck mit diesen Eigenschaften.'],
        loesung: [`Der genaueste Name ist: ${VIERECKE[i]!.n}.`],
      };
    },
    'winkel-parallelogramm': (r) => {
      const al = r.int(8, 28) * 5;
      const w = al === 90 ? 75 : al;
      const nach = r.pick(['β', 'γ', 'δ'] as const);
      const e = nach === 'γ' ? w : 180 - w;
      return {
        params: { w, gesucht: nach },
        text: `In einem Parallelogramm ABCD ist der Winkel α = ${w}° bekannt. Bestimme den Winkel ${nach} in Grad.`,
        antwort: zahl(e),
        tipps: ['Im Parallelogramm sind gegenüberliegende Winkel gleich groß.', 'Benachbarte Winkel ergeben im Parallelogramm zusammen 180°.'],
        loesung: nach === 'γ' ? ['Der Winkel γ liegt α gegenüber.', `Also ist γ = ${w}°.`] : [`Der Winkel ${nach} ist zu α benachbart.`, ['Benachbarte Winkel ergänzen sich zu 180°:', `180^\\circ - ${w}^\\circ = ${e}^\\circ`]],
      };
    },
  },
  {
    'winkel-trapez': (r) => {
      const [k, g, kn, s] = r.pick([['α', 'δ', '\\alpha', 'AD'], ['β', 'γ', '\\beta', 'BC']] as const);
      const mal = r.bool();
      const f = r.int(2, 5);
      const d = 10 * r.int(2, 11);
      const e = mal ? 180 / (f + 1) : (180 - d) / 2;
      return {
        params: { k, mal, f: mal ? f : d },
        text: `In einem Trapez ABCD sind die Seiten AB und CD parallel. Der Winkel ${g} ist ${mal ? `${f}-mal so groß wie` : `um ${d}° größer als`} der Winkel ${k}. Berechne ${k} in Grad.`,
        antwort: zahl(e),
        tipps: [`Die Winkel ${k} und ${g} liegen am selben Schenkel ${s}. Sie ergeben zusammen 180°.`, `Drücke ${g} durch ${k} aus und stelle eine Gleichung auf.`],
        loesung: [['Winkel am selben Schenkel:', mal ? `${kn} + ${f} \\cdot ${kn} = 180^\\circ` : `${kn} + ${kn} + ${d}^\\circ = 180^\\circ`], ['Zusammenfassen:', mal ? `${f + 1} \\cdot ${kn} = 180^\\circ` : `2 \\cdot ${kn} = ${180 - d}^\\circ`], ['Ergebnis:', `${kn} = ${e}^\\circ`]],
      };
    },
    'winkel-drachen': (r) => {
      const be = 5 * r.int(18, 25);
      const al = 10 * r.int(4, 8);
      const ga = 360 - 2 * be - al;
      return {
        params: { be, al },
        text: 'Im Drachenviereck ABCD liegt die Diagonale AC auf der Symmetrieachse. Berechne den Winkel γ in Grad.',
        formel: `\\alpha = ${al}^\\circ, \\quad \\beta = ${be}^\\circ`,
        antwort: zahl(ga),
        tipps: ['Wegen der Symmetrie sind β und δ gleich groß.', 'Die Innenwinkel eines Vierecks ergeben zusammen 360°.'],
        loesung: [['Wegen der Symmetrie:', `\\delta = \\beta = ${be}^\\circ`], ['Innenwinkelsumme:', `\\gamma = 360^\\circ - ${al}^\\circ - 2 \\cdot ${be}^\\circ = ${ga}^\\circ`]],
      };
    },
    teildreiecke: (r) => {
      if (r.int(0, 2) === 0) {
        // Zwei Seiten und die Diagonale legen ein Teildreieck nach SSS fest; die beiden Winkel führen dann zum zweiten.
        const [p, q, diagonale, dreieck, rest, w1, w2, gegen] = r.pick([
          ['a', 'b', 'AC', 'ABC', 'ACD', 'α', 'γ', 'ABD'],
          ['c', 'd', 'AC', 'ACD', 'ABC', 'α', 'γ', 'BCD'],
          ['a', 'd', 'BD', 'ABD', 'BCD', 'β', 'δ', 'ABC'],
          ['b', 'c', 'BD', 'BCD', 'ABD', 'β', 'δ', 'ACD'],
        ] as const);
        return {
          params: { dreieck, diagonale },
          text: `Von einem Viereck ABCD sind die Seiten ${p} und ${q}, die Diagonale ${diagonale} und die Winkel ${w1} und ${w2} bekannt (a = AB, b = BC, c = CD, d = DA). Welches Teildreieck kannst du zuerst konstruieren und nach welchem Satz?`,
          antwort: waehleText(`Dreieck ${dreieck} nach SSS`, [`Dreieck ${rest} nach SSS`, `Dreieck ${dreieck} nach SWS`, `Dreieck ${gegen} nach SSS`]),
          tipps: ['Zeichne eine Planfigur und markiere die bekannten Stücke.', 'Die Diagonale gehört zu beiden Teildreiecken. In welchem sind auch die anderen beiden Seiten bekannt?'],
          loesung: [`Die Seiten ${p} und ${q} und die Diagonale ${diagonale} sind die drei Seiten des Dreiecks ${dreieck}.`, `Zuerst entsteht das Dreieck ${dreieck} nach SSS.`, 'Mit den beiden Winkeln findest du danach den vierten Eckpunkt.'],
        };
      }
      // Zwei Seiten mit eingeschlossenem Winkel legen genau ein Teildreieck fest; die übrigen Stücke gehören zum zweiten.
      const [s1, s2, w, dreieck, rest, n1, n2, gegen] = r.pick([
        ['a', 'd', 'α', 'ABD', 'BCD', 'β', 'δ', 'ABC'],
        ['a', 'b', 'β', 'ABC', 'ACD', 'α', 'γ', 'ABD'],
        ['b', 'c', 'γ', 'BCD', 'ABD', 'β', 'δ', 'ABC'],
        ['c', 'd', 'δ', 'ACD', 'ABC', 'α', 'γ', 'BCD'],
      ] as const);
      const seiten = r.bool();
      const stuecke = seiten ? `alle vier Seiten und der Winkel ${w}` : `die Seiten ${s1} und ${s2} und die Winkel ${[w, n1, n2].sort().join(', ')}`;
      return {
        params: { dreieck, seiten },
        text: `Von einem Viereck ABCD sind ${stuecke} bekannt (a = AB, b = BC, c = CD, d = DA). Welches Teildreieck kannst du zuerst konstruieren und nach welchem Satz?`,
        antwort: waehleText(`Dreieck ${dreieck} nach SWS`, [`Dreieck ${rest} nach SSS`, `Dreieck ${gegen} nach SWS`, `Dreieck ${dreieck} nach WSW`]),
        tipps: ['Zeichne eine Planfigur und markiere die bekannten Stücke.', 'Für das erste Teildreieck brauchst du drei Stücke, die alle zu ihm gehören. Die Diagonale ist noch nicht bekannt.'],
        loesung: [`Die Seiten ${s1} und ${s2} schließen den Winkel ${w} ein.`, `Zuerst entsteht das Dreieck ${dreieck} nach SWS.`, 'Danach ergänzt du mit den übrigen Stücken den vierten Eckpunkt.'],
      };
    },
  },
  {
    'seite-aus-umfang': (r) => {
      const art = r.pick(['Drachenviereck', 'Parallelogramm', 'gleichschenkliges Trapez'] as const);
      const trapez = art === 'gleichschenkliges Trapez';
      // Ein Trapez gibt es nur, wenn die parallelen Seiten sich um weniger als beide Schenkel zusammen unterscheiden.
      const [x, b, mal, f, d] = ziehe(r, (q) => [q.int(3, 12), q.int(3, 11), q.bool(), q.int(2, 4), q.int(2, 9)] as const, ([k, s, m, g, e]) => !trapez || (m ? (g - 1) * k : e) < 2 * s);
      const lang = mal ? f * x : x + d;
      const u = trapez ? x + lang + 2 * b : 2 * (x + lang);
      const vergleich = mal ? `${f}-mal so lang wie` : `${d} cm länger als`;
      const zwei = mal ? `${f + 1}x` : `2x + ${d}`;
      return {
        params: { art, x, mal, f: mal ? f : d, b: trapez ? b : null },
        text: trapez
          ? `Ein gleichschenkliges Trapez hat den Umfang ${u} cm. Jeder Schenkel ist ${b} cm lang. Die längere der beiden parallelen Seiten ist ${vergleich} die kürzere. Berechne die Länge der kürzeren parallelen Seite in Zentimetern.`
          : `Ein ${art} hat den Umfang ${u} cm. Die längere Seite ist ${vergleich} die kürzere. Berechne die Länge der kürzeren Seite in Zentimetern.`,
        antwort: zahl(x),
        tipps: ['Überlege, welche Seiten gleich lang sind. Nenne die Maßzahl der gesuchten Länge x.', trapez ? 'Ziehe zuerst beide Schenkel vom Umfang ab und stelle dann eine Gleichung auf.' : 'Jede der beiden Seitenlängen kommt zweimal vor. Stelle eine Gleichung für den halben Umfang auf.'],
        loesung: [
          trapez ? ['Beide parallelen Seiten zusammen:', `${u} - 2 \\cdot ${b} = ${x + lang}`] : ['Halber Umfang:', `${u} : 2 = ${x + lang}`],
          ['Gleichung:', `${zwei} = ${x + lang}`],
          ['Lösung:', `x = ${x}`],
          `Die kürzere Seite ist ${x} cm lang.`,
        ],
      };
    },
    'wahre-aussage': (r) => {
      const wahr = ['Jedes Quadrat ist auch eine Raute.', 'Jedes Rechteck ist auch ein Parallelogramm.', 'In jeder Raute stehen die Diagonalen senkrecht aufeinander.', 'In jedem Parallelogramm halbieren sich die Diagonalen.', 'In jedem Rechteck sind die Diagonalen gleich lang.'];
      const falsch = ['Jede Raute ist auch ein Quadrat.', 'Jedes Trapez hat zwei Paare paralleler Seiten.', 'In jedem Parallelogramm sind die Diagonalen gleich lang.', 'Jedes Drachenviereck hat vier gleich lange Seiten.', 'Jedes Parallelogramm ist achsensymmetrisch.', 'In jedem Rechteck stehen die Diagonalen senkrecht aufeinander.'];
      const [i, k] = [r.int(0, 4), r.int(0, 5)];
      const w = r.int(1, 2);
      return {
        params: { i, k, w },
        text: 'Welche Aussage über Vierecke ist wahr?',
        antwort: waehleText(wahr[i]!, [0, 1, 2].map((n) => falsch[(k + n * w) % 6]!)),
        tipps: ['Suche zu jeder Aussage ein Gegenbeispiel.', 'Eine Aussage mit „jedes“ ist schon falsch, wenn ein einziges Viereck nicht passt.'],
        loesung: [`Wahr ist: ${wahr[i]}`, 'Zu jeder anderen Aussage gibt es ein Gegenbeispiel.'],
      };
    },
  },
]);

const Q = [[1, 2], [1, 3], [2, 3]] as const;
export const m08rau01 = familie('M08-RAU-01', 'RS-M8-LB2', 8, [
  {
    'verzerrte-laenge': (r) => {
      const [n, d] = r.pick(Q);
      const l = d * r.int(2, 6);
      const k = r.pick(['eines Quaders', 'eines Prismas', 'einer Pyramide'] as const);
      return {
        params: { n, d, l, k },
        text: `Im Schrägbild ${k} verläuft eine ${l} cm lange Kante senkrecht zur Schrägbildachse nach hinten. Berechne ihre Länge im Schrägbild in Zentimetern.`,
        formel: `q = ${bruchTex(n, d)}, \\quad \\omega = 45^\\circ`,
        antwort: zahl((l * n) / d),
        tipps: ['Kanten, die senkrecht nach hinten verlaufen, werden mit dem Verzerrungsmaßstab q verkürzt.', 'Multipliziere die wahre Länge mit q. Der Verzerrungswinkel ω ändert die Länge nicht.'],
        loesung: [['Verzerrte Länge:', `${bruchTex(n, d)} \\cdot ${cm(l)} = ${cm((l * n) / d)}`]],
      };
    },
    'wahre-groesse': (r) => {
      if (r.int(0, 3) > 0) {
        const [wahr, verzerrt] = [['AB', 'CD', 'EF', 'GH', 'AE', 'BF', 'CG', 'DH'], ['BC', 'AD', 'FG', 'EH']] as const;
        const kurz = r.bool();
        const [ziel, andere] = kurz ? [verzerrt, wahr] : [wahr, verzerrt];
        const [n, d] = r.pick(Q);
        const kante = r.pick(ziel);
        const s = r.int(0, andere.length - 1);
        return {
          params: { kante, kurz },
          text: `Im Schrägbild des Quaders ABCDEFGH liegt die Kante AB auf der Schrägbildachse. ABCD ist die Grundfläche. Die Ecken E, F, G und H liegen über A, B, C und D. Welche Kante wird ${kurz ? 'verkürzt' : 'in wahrer Länge'} gezeichnet?`,
          formel: `q = ${bruchTex(n, d)}, \\quad \\omega = 45^\\circ`,
          antwort: waehleText(`Kante ${kante}`, [0, 1, 2].map((i) => `Kante ${andere[(s + i) % andere.length]}`)),
          tipps: ['Welche Kanten verlaufen parallel zur Schrägbildachse, welche nach oben und welche nach hinten?', 'Verkürzt werden nur die Kanten, die in die Tiefe verlaufen.'],
          loesung: ['Nach hinten verlaufen die Kanten BC, AD, FG und EH. Nur sie werden verkürzt.', `Richtig ist die Kante ${kante}.`],
        };
      }
      const k = r.pick(['Prismas', 'Quaders', 'Würfels'] as const);
      return {
        params: { k },
        text: `Welche Kanten eines ${k} erscheinen im Schrägbild in ihrer wahren Länge?`,
        antwort: waehleText('Kanten parallel zur Schrägbildachse und Kanten senkrecht nach oben', ['nur die Kanten, die nach hinten verlaufen', 'alle Kanten', 'keine Kante']),
        tipps: ['Die Vorderseite wird unverändert gezeichnet.', 'Verkürzt werden nur die Kanten, die in die Tiefe verlaufen.'],
        loesung: ['Verzerrt gezeichnet werden nur die Kanten, die nach hinten verlaufen.', 'Kanten parallel zur Schrägbildachse und senkrecht nach oben behalten ihre wahre Länge.'],
      };
    },
  },
  {
    'wahre-laenge': (r) => {
      const [n, d] = r.pick(Q);
      const b = n * r.int(2, 6);
      return {
        params: { n, d, b },
        text: `Im Schrägbild eines Prismas ist eine nach hinten verlaufende Kante ${b} cm lang gezeichnet. Berechne ihre wahre Länge in Zentimetern.`,
        formel: `q = ${bruchTex(n, d)}`,
        antwort: zahl((b * d) / n),
        tipps: ['Im Schrägbild gilt: gezeichnete Länge = q · wahre Länge.', 'Kehre die Rechnung um: Teile die gezeichnete Länge durch q.'],
        loesung: [['Wahre Länge:', `${cm(b)} : ${bruchTex(n, d)} = ${b} \\cdot ${bruchTex(d, n)}\\ \\text{cm} = ${cm((b * d) / n)}`]],
      };
    },
    'pyramide-hoehe': (r) => {
      const [n, d] = r.pick(Q);
      const [a, b, h] = [d * r.int(2, 4), d * r.int(2, 4), d * r.int(2, 5)];
      const kurz = (l: number): number => (l * n) / d;
      const T = (x: number, y: number, w: number): string => `Seite AB: ${x} cm, Seite BC: ${y} cm, Höhe: ${w} cm`;
      return {
        params: { n, d, a, b, h },
        text: `Die Grundfläche einer Pyramide ist das Rechteck ABCD. Die Seite AB ist ${a} cm lang, die Seite BC ${b} cm. Die Pyramide ist ${h} cm hoch. Im Schrägbild liegt AB auf der Schrägbildachse. Welche Längen zeichnest du?`,
        formel: `q = ${bruchTex(n, d)}, \\quad \\omega = 45^\\circ`,
        antwort: waehleText(T(a, kurz(b), h), [T(a, kurz(b), kurz(h)), T(kurz(a), b, h), T(kurz(a), kurz(b), kurz(h))]),
        tipps: ['Welche der drei Strecken verläuft senkrecht zur Schrägbildachse nach hinten?', 'Die Höhe steht senkrecht auf der Grundfläche. Strecken nach oben werden nicht verkürzt.'],
        loesung: ['Die Seite AB liegt auf der Schrägbildachse und behält ihre Länge.', ['Nur BC verläuft nach hinten:', `${bruchTex(n, d)} \\cdot ${cm(b)} = ${cm(kurz(b))}`], `Die Höhe wird in wahrer Länge gezeichnet: ${h} cm.`],
      };
    },
  },
  {
    verzerrungsmassstab: (r) => {
      const [n, d] = r.pick([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5]] as const);
      const k = r.int(2, 5);
      const l = r.pick([2, 3, 4, 5, 6].filter((m) => m !== k));
      return {
        params: { n, d, k, l },
        text: `Eine ${d * k} cm lange Kante eines Prismas verläuft nach hinten. Im Schrägbild ist sie ${n * k} cm lang. Eine andere Kante nach hinten ist im selben Schrägbild ${n * l} cm lang. Berechne ihre wahre Länge in Zentimetern.`,
        antwort: zahl(d * l),
        tipps: ['Bestimme zuerst den Verzerrungsmaßstab q aus der ersten Kante: gezeichnete Länge durch wahre Länge.', 'Teile dann die gezeichnete Länge der zweiten Kante durch q.'],
        loesung: [['Verzerrungsmaßstab:', `q = ${gekuerzt(n * k, d * k)}`], ['Wahre Länge:', `${cm(n * l)} : ${bruchTex(n, d)} = ${cm(d * l)}`]],
      };
    },
    'kanten-im-bild': (r) => {
      const [a, b, c] = [r.int(3, 8), 2 * r.int(1, 4), r.int(3, 8)];
      return {
        params: { a, b, c },
        text: `Ein Quader ist ${a} cm breit, ${b} cm tief und ${c} cm hoch. Im Schrägbild mit q = 0,5 werden alle zwölf Kanten gezeichnet. Berechne die Gesamtlänge aller gezeichneten Kanten in Zentimetern.`,
        antwort: zahl(4 * a + 2 * b + 4 * c),
        tipps: ['Jede der drei Kantenlängen kommt viermal vor.', 'Nur die vier Kanten in die Tiefe werden mit q = 0,5 verkürzt.'],
        loesung: [['Kante in die Tiefe im Bild:', `0{,}5 \\cdot ${cm(b)} = ${cm(b / 2)}`], ['Alle Kanten:', `4 \\cdot ${a} + 4 \\cdot ${b / 2} + 4 \\cdot ${c} = ${4 * a + 2 * b + 4 * c}`], `Zusammen sind es ${4 * a + 2 * b + 4 * c} cm.`],
      };
    },
  },
]);
