// Jahrgangsstufe 8, Dreiecke, Vierecke und Schrägbilder (GW8-01 bis GW8-07; CURRICULUM_ACHSENBURG.md).
import { bruchTex, bruchwert, cm, familie, waehleFormel, waehleText, zahl } from './bau';

const SAETZE = ['SSS', 'SWS', 'WSW', 'SsW'] as const;
type Satz = (typeof SAETZE)[number];
const satzWahl = (s: Satz) => waehleText(s, SAETZE.filter((x) => x !== s));
/** Bestimmungsstücke eines Dreiecks mit a > b, passend zum Satz. */
const STUECKE: Readonly<Record<Satz, readonly string[]>> = {
  SSS: ['a, b, c'],
  SWS: ['a, b, \\gamma', 'b, c, \\alpha', 'a, c, \\beta'],
  WSW: ['c, \\alpha, \\beta', 'a, \\beta, \\gamma', 'b, \\alpha, \\gamma'],
  SsW: ['a, b, \\alpha'],
};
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
        loesung: [['Die Summe der beiden kürzeren Seiten mit der längsten vergleichen:', `${a} + ${b} = ${a + b} ${art === 'ja' ? '>' : art === 'gleich' ? '=' : '<'} ${c}`], T[art]],
      };
    },
    'groesster-winkel': (r) => {
      const a = r.int(5, 9);
      const [b, c] = r.bool() ? [a + 1, a + 3] : [a + 2, a + 1];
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
      const st = r.pick(STUECKE[s]);
      return {
        params: { satz: s, stuecke: st },
        text: `Zwei Dreiecke stimmen in den angegebenen Stücken überein.${s === 'SsW' ? ' Dabei ist a länger als b.' : ''} Nach welchem Kongruenzsatz sind sie kongruent?`,
        formel: st,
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
      const [al, be] = r.pick([[40, 60], [50, 60], [70, 65], [35, 80], [45, 50], [80, 60], [30, 55], [75, 45]] as const);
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
      const st = r.pick(STUECKE[s]);
      return {
        params: { satz: s, stuecke: st },
        text: `Ein Dreieck soll aus diesen Stücken konstruiert werden.${s === 'SsW' ? ' Dabei ist a länger als b.' : ''} Welcher Satz sichert, dass die Konstruktion eindeutig ist?`,
        formel: st,
        antwort: satzWahl(s),
        tipps: ['Zeichne eine Planfigur und markiere die gegebenen Stücke farbig.', 'Lies die markierten Stücke der Reihe nach entlang des Dreiecks ab: S für Seite, W für Winkel.'],
        loesung: [WARUM[s], `Das Dreieck ist nach ${s} eindeutig konstruierbar.`],
      };
    },
    'stueck-fuer-sws': (r) => {
      const [s1, s2, w] = r.pick([['a', 'b', 'γ'], ['b', 'c', 'α'], ['a', 'c', 'β']] as const);
      return {
        params: { s1, s2 },
        text: `Von einem Dreieck sind die Seiten ${s1} und ${s2} bekannt. Welcher Winkel muss noch gegeben sein, damit du nach SWS konstruieren kannst?`,
        antwort: waehleText(w, ['α', 'β', 'γ'].filter((x) => x !== w)),
        tipps: ['Bei SWS liegt der Winkel zwischen den beiden Seiten.', `Suche die Ecke, in der ${s1} und ${s2} zusammentreffen.`],
        loesung: [`Die Seiten ${s1} und ${s2} schließen den Winkel ${w} ein.`, `Es muss also ${w} gegeben sein.`],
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
      const gut = [r.pick(STUECKE.SWS), r.pick(STUECKE.WSW), 'a, b, c'];
      return {
        params: { gut },
        text: 'Aus welchen Angaben lässt sich ein Dreieck nicht eindeutig konstruieren?',
        antwort: waehleFormel('\\alpha, \\beta, \\gamma', gut),
        tipps: ['Prüfe jede Angabe mit den Sätzen SSS, SWS und WSW.', 'Mindestens eine Seite muss bekannt sein, sonst steht die Größe des Dreiecks nicht fest.'],
        loesung: ['Aus drei Winkeln entstehen beliebig viele verschieden große Dreiecke derselben Form.', 'Nur mit den drei Winkeln ist das Dreieck nicht eindeutig konstruierbar.'],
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
        text: 'Ein Dreieck soll nach WSW konstruiert werden. Gegeben sind die Seite a und die Winkel α und β. An der Seite a liegen aber β und γ an. Berechne γ in Grad.',
        formel: `a = ${cm(a)}, \\quad \\alpha = ${al}^\\circ, \\quad \\beta = ${be}^\\circ`,
        antwort: zahl(180 - al - be),
        tipps: ['Die Innenwinkel eines Dreiecks ergeben zusammen 180°.', 'Subtrahiere α und β von 180°.'],
        loesung: [['Innenwinkelsumme:', `\\gamma = 180^\\circ - ${al}^\\circ - ${be}^\\circ = ${180 - al - be}^\\circ`], 'Mit a, β und γ ist die Konstruktion nach WSW möglich.'],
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
        text: `${VIERECKE[i]!.t} Welches Viereck ist es?`,
        antwort: waehleText(VIERECKE[i]!.n, [...andere.slice(s), ...andere.slice(0, s)]),
        tipps: ['Achte auf Seitenlängen, Winkel und parallele Seiten.', 'Skizziere ein Viereck mit diesen Eigenschaften.'],
        loesung: [`Diese Eigenschaften beschreiben: ${VIERECKE[i]!.n}.`],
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
      const [al, be] = [5 * r.int(9, 17), 5 * r.int(9, 17)];
      const d = r.bool();
      const w = d ? al : be;
      return {
        params: { al, be, d },
        text: `In einem Trapez ABCD sind die Seiten AB und CD parallel. Bestimme den Winkel ${d ? 'δ' : 'γ'} in Grad.`,
        formel: `\\alpha = ${al}^\\circ, \\quad \\beta = ${be}^\\circ`,
        antwort: zahl(180 - w),
        tipps: ['Zwei Winkel, die an demselben Schenkel des Trapezes liegen, ergeben zusammen 180°.', d ? 'Am Schenkel AD liegen die Winkel α und δ.' : 'Am Schenkel BC liegen die Winkel β und γ.'],
        loesung: [['Winkel am selben Schenkel:', d ? `\\delta = 180^\\circ - ${al}^\\circ = ${180 - al}^\\circ` : `\\gamma = 180^\\circ - ${be}^\\circ = ${180 - be}^\\circ`]],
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
      const d = r.bool();
      const [diag, eins, zwei] = d ? ['AC', 'ABC', 'ACD'] : ['BD', 'ABD', 'BCD'];
      return {
        params: { d },
        text: `Von einem Viereck ABCD sind alle vier Seiten und die Diagonale ${diag} bekannt. In welche beiden Teildreiecke zerlegst du es für die Konstruktion?`,
        antwort: waehleText(`Dreiecke ${eins} und ${zwei}`, d ? ['Dreiecke ABD und BCD', 'Dreiecke ABC und ABD', 'Dreiecke ABC und BCD'] : ['Dreiecke ABC und ACD', 'Dreiecke ABC und ABD', 'Dreiecke ACD und BCD']),
        tipps: ['Die bekannte Diagonale teilt das Viereck in zwei Dreiecke.', `Beide Teildreiecke haben die Seite ${diag} gemeinsam.`],
        loesung: [`Die Diagonale ${diag} gehört zu beiden Teildreiecken: ${eins} und ${zwei}.`, 'Beide sind nach SSS eindeutig konstruierbar.'],
      };
    },
  },
  {
    'seite-aus-umfang': (r) => {
      const art = r.pick(['Drachenviereck', 'Parallelogramm', 'gleichschenkligen Trapez'] as const);
      const [a, b] = [r.int(4, 12), r.int(3, 11)];
      const c = r.int(2, a - 1);
      const trapez = art === 'gleichschenkligen Trapez';
      const u = trapez ? a + c + 2 * b : 2 * (a + b);
      return {
        params: { art, a, b, c: trapez ? c : null },
        text: trapez
          ? `Ein gleichschenkliges Trapez hat den Umfang ${u} cm. Die parallelen Seiten sind ${a} cm und ${c} cm lang. Berechne die Länge eines Schenkels in Zentimetern.`
          : `Ein ${art} hat den Umfang ${u} cm. Es hat zwei Paare gleich langer Seiten. Die Seiten des einen Paars sind je ${a} cm lang. Wie lang ist eine Seite des anderen Paars? Gib die Länge in Zentimetern an.`,
        antwort: zahl(b),
        tipps: ['Überlege, welche Seiten gleich lang sind.', trapez ? 'Die beiden Schenkel sind gleich lang. Ziehe die parallelen Seiten vom Umfang ab.' : 'Jede der beiden Seitenlängen kommt zweimal vor. Halbiere zuerst den Umfang.'],
        loesung: trapez ? [['Beide Schenkel zusammen:', `${u} - ${a} - ${c} = ${2 * b}`], ['Ein Schenkel:', `${2 * b} : 2 = ${b}`], `Ein Schenkel ist ${b} cm lang.`] : [['Halber Umfang:', `${u} : 2 = ${a + b}`], ['Andere Seite:', `${a + b} - ${a} = ${b}`], `Die andere Seite ist ${b} cm lang.`],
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
      const [a, h] = [2 * r.int(2, 5), r.int(5, 12)];
      return {
        params: { a, h },
        text: `Eine Pyramide mit quadratischer Grundfläche (Seitenlänge ${a} cm) ist ${h} cm hoch. Sie wird im Schrägbild mit q = 0,5 und ω = 45° gezeichnet. Wie lang wird die Höhe gezeichnet? Gib die Länge in Zentimetern an.`,
        antwort: zahl(h),
        tipps: ['Die Höhe steht senkrecht auf der Grundfläche.', 'Strecken, die senkrecht nach oben verlaufen, werden nicht verkürzt.'],
        loesung: ['Die Höhe verläuft senkrecht nach oben und wird in wahrer Länge gezeichnet.', `Sie ist im Schrägbild ${h} cm lang.`],
      };
    },
  },
  {
    verzerrungsmassstab: (r) => {
      const [n, d] = r.pick([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5]] as const);
      const k = r.int(2, 5);
      return {
        params: { n, d, k },
        text: `Eine ${d * k} cm lange Kante verläuft nach hinten. Im Schrägbild ist sie ${n * k} cm lang. Bestimme den Verzerrungsmaßstab q als Bruch.`,
        antwort: bruchwert(n, d),
        tipps: ['Der Verzerrungsmaßstab vergleicht die gezeichnete Länge mit der wahren Länge.', 'Teile die gezeichnete Länge durch die wahre Länge und kürze.'],
        loesung: [['Verzerrungsmaßstab:', `q = \\tfrac{${n * k}}{${d * k}} = ${bruchTex(n, d)}`]],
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
