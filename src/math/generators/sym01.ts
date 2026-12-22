// M06-SYM-01: Punkte an einer Achse spiegeln; Eigenschaften der Achsenspiegelung (GW6-20, GW6-21, Herr Winkel).
// LehrplanPLUS Realschule 6, Lernbereich 2. Nach E-05b und Z-E1: Bildpunkt über eine Koordinate oder Auswahl bestimmen,
// Eigenschaften prüfen; kein freies Zeichnen, keine Koordinatenpaar-Eingabe.
//
// Niveau 1: Koordinate des Bildpunkts bei Spiegelung an einer achsenparallelen Achse; richtige Eigenschaft wählen.
// Niveau 2: Bildpunkt im Gitter wählen; Länge der Strecke PP′ aus dem Abstand zur Achse.
// Niveau 3: Spiegelung an der Winkelhalbierenden y = x bzw. y = −x; Längen- und Winkeltreue anwenden.

import type { RandomSource } from '../random';
import type { ZwDraft } from './zwHelpers';
import { optionen, punkt, satz, skizze, waehle, z, zk, zwGenerator } from './zwHelpers';

const GENERATOR_ID = 'M06-SYM-01';
const BEREICH = { xMin: -6, xMax: 6, yMin: -6, yMax: 6 };
const koordTex = (n: string, x: number, y: number): string => `${n}(${zk(x)} \\mid ${zk(y)})`;

function bildpunktKoordinate(rand: RandomSource): ZwDraft {
  const senkrecht = rand.bool(); // Achse senkrecht (x = c) oder waagrecht (y = c)
  const c = rand.pick([0, 0, -2, -1, 1, 2]);
  for (;;) {
    const p = rand.int(-6, 6);
    const q = rand.int(-5, 5);
    const bild = 2 * c - p;
    if (p === c || Math.abs(bild) > 6 || Math.abs(p - c) < 1) continue;
    const [x, y] = senkrecht ? [p, q] : [q, p];
    const [bx, by] = senkrecht ? [bild, q] : [q, bild];
    const einh = (n: number): string => (n === 1 ? '1 Einheit' : `${n} Einheiten`);
    const achsName = c === 0 ? (senkrecht ? 'der y-Achse' : 'der x-Achse') : 'der Achse a';
    const A1 = senkrecht ? punkt('A1', c, -6, false) : punkt('A1', -6, c, false);
    const A2 = senkrecht ? punkt('A2', c, 6, false) : punkt('A2', 6, c, false);
    const k = senkrecht ? 'x' : 'y';
    return {
      variant: 'bildpunkt-koordinate',
      params: { senkrecht, c, x, y },
      prompt: `Der Punkt P wird an ${achsName} gespiegelt. Gib die ${k}-Koordinate des Bildpunkts P′ an.`,
      figure: skizze({ koordinaten: BEREICH, punkte: [punkt('P', x, y), A1, A2], linien: [{ von: 'A1', bis: 'A2', art: 'gerade', name: c === 0 ? null : 'a', stil: 'achse' }] }),
      antwort: { art: 'zahl', wert: senkrecht ? bx : by },
      hint1: { text: 'Bildpunkt und Originalpunkt haben von der Achse den gleichen Abstand und liegen auf verschiedenen Seiten. Ihre Verbindungsstrecke steht senkrecht auf der Achse.', formula: null },
      hint2: { text: `P ist ${einh(Math.abs(p - c))} von der Achse entfernt. Gehe von der Achse aus ${einh(Math.abs(p - c))} auf die andere Seite.`, formula: null },
      solution: [
        satz(`Die Achse ist ${senkrecht ? `die Gerade mit x = ${z(c)}` : `die Gerade mit y = ${z(c)}`}; P liegt ${einh(Math.abs(p - c))} ${senkrecht ? (p > c ? 'rechts' : 'links') : p > c ? 'oberhalb' : 'unterhalb'} davon.`),
        { text: 'Bildpunkt:', formula: `${koordTex('P', x, y)} \\;\\mapsto\\; ${koordTex("P'", bx, by)}` },
        satz(`Die ${k}-Koordinate von P′ ist ${z(senkrecht ? bx : by)}.`),
      ],
    };
  }
}

const WAHR = [
  'Eine Strecke und ihre Bildstrecke sind gleich lang.',
  'Ein Winkel und sein Bildwinkel sind gleich groß.',
  'Das Bild einer Geraden ist wieder eine Gerade.',
  'Das Bild eines Kreises ist ein Kreis mit gleichem Radius.',
  'Zueinander parallele Geraden haben zueinander parallele Bildgeraden.',
  'Originalfigur und Bildfigur sind deckungsgleich (kongruent).',
  'Originalfigur und Bildfigur haben den gleichen Flächeninhalt.',
  'Jeder Punkt der Spiegelachse ist ein Fixpunkt.',
  'Der Umlaufsinn der Bildfigur ist dem der Originalfigur entgegengesetzt.',
  'Die Verbindungsstrecke von Punkt und Bildpunkt steht senkrecht auf der Spiegelachse und wird von ihr halbiert.',
  'Jede Gerade, die senkrecht auf der Spiegelachse steht, wird auf sich selbst abgebildet (Fixgerade).',
  'Spiegelt man die Bildfigur noch einmal an derselben Achse, erhält man wieder die Originalfigur.',
];
const FALSCH = [
  'Eine Strecke und ihre Bildstrecke sind verschieden lang.',
  'Die Bildfigur ist größer als die Originalfigur.',
  'Originalfigur und Bildfigur haben den gleichen Umlaufsinn.',
  'Die Verbindungsstrecke von Punkt und Bildpunkt verläuft parallel zur Spiegelachse.',
  'Ein Punkt auf der Spiegelachse wird auf einen anderen Punkt abgebildet.',
  'Ein Winkel und sein Bildwinkel ergänzen sich immer zu 180°.',
  'Ein Punkt und sein Bildpunkt haben verschiedene Abstände von der Spiegelachse.',
  'Das Bild einer Geraden ist immer parallel zur Spiegelachse.',
];

function eigenschaft(rand: RandomSource): ZwDraft {
  const r = rand.pick(WAHR);
  const f = waehle(rand, FALSCH, 3);
  return {
    variant: 'eigenschaft',
    params: { r: WAHR.indexOf(r), f: f.map((x) => FALSCH.indexOf(x)) },
    prompt: 'Wähle die Aussage über die Achsenspiegelung aus, die immer gilt.',
    antwort: { art: 'auswahl', optionen: optionen(r, f) },
    hint1: { text: 'Stell dir vor, du faltest das Blatt an der Spiegelachse: Original und Bild liegen dann genau aufeinander.', formula: null },
    hint2: { text: 'Beim Falten ändern sich Längen, Winkel und Flächen nicht; nur die Seite (und damit der Umlaufsinn) wechselt.', formula: null },
    solution: [satz(`Richtig ist: ${r}`), satz('Die übrigen Aussagen widersprechen der Längen-, Winkel- oder Flächentreue, der Lage der Verbindungsstrecke oder der Umkehrung des Umlaufsinns.')],
  };
}

function bildpunktWaehlen(rand: RandomSource): ZwDraft {
  const art = rand.pick(['senkrecht', 'waagrecht', 'diagonal'] as const);
  // Achse durch den Ursprung des Gitters; P mit Abstand ≥ 2 Kästchen
  for (;;) {
    const x = rand.int(-4, 4);
    const y = rand.int(-4, 4);
    const bild: [number, number] = art === 'senkrecht' ? [-x, y] : art === 'waagrecht' ? [x, -y] : [y, x];
    if (bild[0] === x && bild[1] === y) continue;
    if (art !== 'diagonal' && Math.abs(art === 'senkrecht' ? x : y) < 2) continue;
    if (art === 'diagonal' && Math.abs(x - y) < 2) continue;
    const richt: [number, number] = art === 'senkrecht' ? [0, 1] : art === 'waagrecht' ? [1, 0] : [1, 1];
    const s = rand.pick([1, -1]);
    const kand: [number, number][] = [
      bild,
      [bild[0] + s * richt[0], bild[1] + s * richt[1]], // längs der Achse verschoben
      art === 'diagonal' ? [bild[0] + (y > x ? 1 : -1), bild[1] - (y > x ? 1 : -1)] : art === 'senkrecht' ? [bild[0] + Math.sign(bild[0]), y] : [x, bild[1] + Math.sign(bild[1])], // falscher Abstand
      art === 'senkrecht' ? [x, -y] : art === 'waagrecht' ? [-x, y] : [-y, -x], // an der falschen Achse gespiegelt
    ];
    const uniq = kand.filter((k, i) => kand.findIndex((m) => m[0] === k[0] && m[1] === k[1]) === i && !(k[0] === x && k[1] === y));
    if (uniq.length < 4 || uniq.some((k) => Math.abs(k[0]) > 6 || Math.abs(k[1]) > 6)) continue;
    const namen = ['A', 'B', 'C', 'D'];
    const ordnung = waehle(rand, [0, 1, 2, 3], 4);
    const richtig = namen[ordnung.indexOf(0)]!;
    const A1 = art === 'senkrecht' ? punkt('A1', 0, -6, false) : art === 'waagrecht' ? punkt('A1', -6, 0, false) : punkt('A1', -6, -6, false);
    const A2 = art === 'senkrecht' ? punkt('A2', 0, 6, false) : art === 'waagrecht' ? punkt('A2', 6, 0, false) : punkt('A2', 6, 6, false);
    return {
      variant: 'bildpunkt-waehlen',
      params: { art, x, y, ordnung },
      prompt: 'Der Punkt P wird an der Achse a gespiegelt. Wähle den Bildpunkt P′ aus.',
      figure: skizze({
        raster: true,
        punkte: [punkt('P', x, y), ...ordnung.map((k, i) => punkt(namen[i]!, uniq[k]![0], uniq[k]![1])), A1, A2],
        linien: [{ von: 'A1', bis: 'A2', art: 'gerade', name: 'a', stil: 'achse' }],
      }),
      antwort: { art: 'auswahl', optionen: optionen(richtig, namen.filter((n) => n !== richtig)) },
      hint1: { text: 'Die Verbindungsstrecke von P und P′ steht senkrecht auf der Achse a.', formula: null },
      hint2: { text: 'P und P′ haben von der Achse den gleichen Abstand. Zähle die Kästchen (bei einer schrägen Achse die Kästchendiagonalen).', formula: null },
      solution: [satz('Vom Punkt P aus senkrecht zur Achse gehen, an der Achse gleich weit weitergehen.'), satz(`Der Bildpunkt ist ${richtig}.`)],
    };
  }
}

function strecke(rand: RandomSource): ZwDraft {
  const k = rand.int(2, 12);
  return {
    variant: 'abstand-bildpunkt',
    params: { k },
    prompt: `Der Punkt P hat von der Spiegelachse a den Abstand ${k} cm. P wird an a gespiegelt. Wie lang ist die Strecke von P zum Bildpunkt P′? Gib das Ergebnis in cm an.`,
    antwort: { art: 'zahl', wert: 2 * k },
    hint1: { text: 'Die Achse halbiert die Verbindungsstrecke von P und P′.', formula: null },
    hint2: { text: `P′ hat von a ebenfalls den Abstand ${k} cm, liegt aber auf der anderen Seite.`, formula: null },
    solution: [{ text: 'Länge der Verbindungsstrecke:', formula: `\\left|\\overline{PP'}\\right| = 2 \\cdot ${k}\\,\\text{cm} = ${2 * k}\\,\\text{cm}` }, satz(`Die Strecke ist ${2 * k} cm lang.`)],
  };
}

function diagonal(rand: RandomSource): ZwDraft {
  const plus = rand.bool(); // y = x oder y = −x
  for (;;) {
    const x = rand.int(-5, 5);
    const y = rand.int(-5, 5);
    const [bx, by] = plus ? [y, x] : [-y, -x];
    if (bx === x && by === y) continue;
    if (x === 0 || y === 0) continue;
    const fragX = rand.bool();
    return {
      variant: 'achse-diagonal',
      params: { plus, x, y, fragX },
      prompt: `Die Achse a ist die Winkelhalbierende ${plus ? 'des I. und III. Quadranten' : 'des II. und IV. Quadranten'}. Der Punkt P wird an a gespiegelt. Gib die ${fragX ? 'x' : 'y'}-Koordinate des Bildpunkts P′ an.`,
      figure: skizze({
        koordinaten: BEREICH,
        punkte: [punkt('P', x, y), punkt('A1', -6, plus ? -6 : 6, false), punkt('A2', 6, plus ? 6 : -6, false)],
        linien: [{ von: 'A1', bis: 'A2', art: 'gerade', name: 'a', stil: 'achse' }],
      }),
      antwort: { art: 'zahl', wert: fragX ? bx : by },
      hint1: { text: 'Gehe von P aus schräg (entlang der Kästchendiagonalen) senkrecht zur Achse und auf der anderen Seite gleich weit weiter.', formula: null },
      hint2: { text: plus ? 'Bei der Spiegelung an dieser Achse tauschen x- und y-Koordinate ihre Plätze.' : 'Bei der Spiegelung an dieser Achse tauschen x- und y-Koordinate ihre Plätze und ändern beide ihr Vorzeichen.', formula: null },
      solution: [{ text: 'Bildpunkt:', formula: `${koordTex('P', x, y)} \\;\\mapsto\\; ${koordTex("P'", bx, by)}` }, satz(`Die ${fragX ? 'x' : 'y'}-Koordinate von P′ ist ${z(fragX ? bx : by)}.`)],
    };
  }
}

function laengentreue(rand: RandomSource): ZwDraft {
  // Fehlende Seite des Bilddreiecks aus dessen Umfang: Längentreue und Umkehrung des Umfangs.
  const ab = rand.int(4, 12);
  const bc = rand.int(4, 12);
  const ca = rand.int(Math.abs(ab - bc) + 1, ab + bc - 1); // Dreiecksungleichung
  const umfang = ab + bc + ca;
  return {
    variant: 'laengentreue',
    params: { ab, bc, umfang },
    prompt: `Das Dreieck ABC wird an der Achse a gespiegelt. Die Seite von A nach B ist ${ab} cm lang, die Seite von B nach C ist ${bc} cm lang. Das Bilddreieck A′B′C′ hat den Umfang ${umfang} cm. Wie lang ist die Seite von C′ nach A′? Gib das Ergebnis in cm an.`,
    antwort: { art: 'zahl', wert: ca },
    hint1: { text: 'Die Achsenspiegelung ist längentreu: Entsprechende Seiten von Original- und Bilddreieck sind gleich lang.', formula: null },
    hint2: { text: 'Übertrage die beiden bekannten Seitenlängen auf das Bilddreieck und ziehe sie vom Umfang ab.', formula: null },
    solution: [
      satz(`Wegen der Längentreue ist die Seite von A′ nach B′ ebenfalls ${ab} cm und die Seite von B′ nach C′ ebenfalls ${bc} cm lang.`),
      { text: 'Fehlende Seite aus dem Umfang:', formula: `${umfang}\\,\\text{cm} - ${ab}\\,\\text{cm} - ${bc}\\,\\text{cm} = ${ca}\\,\\text{cm}` },
      satz(`Die Seite von C′ nach A′ ist ${ca} cm lang.`),
    ],
  };
}

function winkeltreue(rand: RandomSource): ZwDraft {
  // Teilwinkel im Bilddreieck: Winkeltreue und Differenz zweier Winkel.
  const alpha = rand.int(35, 120);
  const teil = rand.int(10, alpha - 10);
  const rest = alpha - teil;
  return {
    variant: 'winkeltreue',
    params: { alpha, teil },
    prompt: `Im Dreieck ABC ist der Winkel bei A ${alpha}° groß. Der Punkt D liegt auf der Seite von B nach C; der Winkel zwischen den Strecken von A nach B und von A nach D ist ${teil}° groß. Die ganze Figur wird an der Achse a gespiegelt. Wie groß ist der Winkel zwischen den Strecken von A′ nach D′ und von A′ nach C′? Gib das Ergebnis in Grad an.`,
    antwort: { art: 'zahl', wert: rest },
    hint1: { text: 'Die Achsenspiegelung ist winkeltreu: Entsprechende Winkel in Original- und Bildfigur sind gleich groß.', formula: null },
    hint2: { text: 'Fertige eine Skizze an. Die Strecke von A nach D zerlegt den Winkel bei A in zwei Teilwinkel.', formula: null },
    solution: [
      { text: 'Zweiter Teilwinkel bei A im Dreieck ABC:', formula: `${alpha}^\\circ - ${teil}^\\circ = ${rest}^\\circ` },
      satz(`Die Achsenspiegelung ist winkeltreu, der entsprechende Winkel in der Bildfigur ist also ebenfalls ${rest}° groß.`),
    ],
  };
}

export const sym01 = zwGenerator(GENERATOR_ID, 'RS-M6-LB2', 6, [
  (r) => (r.int(0, 2) > 0 ? bildpunktKoordinate(r) : eigenschaft(r)),
  (r) => (r.bool() ? bildpunktWaehlen(r) : strecke(r)),
  (r) => (r.bool() ? diagonal(r) : r.bool() ? laengentreue(r) : winkeltreue(r)),
]);
