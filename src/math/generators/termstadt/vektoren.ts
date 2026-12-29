// Herr Pfeil in Termstadt: Eigenschaften der Parallelverschiebung (M07-PAR-01, GW7-09), Koordinaten eines Vektors
// (M07-VEK-01, GW7-10, 11), Bildpunkte und Mittelpunkte (M07-VEK-02, GW7-12, 13).
// Keine Vektoraddition und kein Ortspfeil (nur Wahlpflichtfächergruppe I).

import type { GeoSkizzeFigure } from '../../types';
import type { RandomSource } from '../../random';
import { LB7, aussagen, dezK, eine, kl, m07, punkt, punktK, punktT, r, satz, schritt, skizze, tip, vektorK } from './helpers';
import type { Aussage, ZwDraft } from './helpers';

const PFEILE_WAHR: readonly Aussage[] = [
  ['Alle Verschiebungspfeile sind gleich lang.', 'Jeder Punkt wird um dieselbe Strecke verschoben.'],
  ['Alle Verschiebungspfeile sind parallel zueinander.', 'Jeder Punkt wird in dieselbe Richtung verschoben.'],
  ['Alle Verschiebungspfeile sind gleich orientiert.', 'Alle Pfeile zeigen in dieselbe Richtung, keiner entgegengesetzt.'],
  ['Ein einziger Verschiebungspfeil legt die Parallelverschiebung fest.', 'Aus einem Pfeil sind Länge, Richtung und Orientierung aller Pfeile bekannt.'],
  ['Jeder Pfeil zeigt vom Urpunkt zum Bildpunkt.', 'Der Fuß liegt im Urpunkt, die Spitze im Bildpunkt.'],
  ['Die Menge aller zugehörigen Pfeile heißt Vektor.', 'Ein Vektor umfasst alle Pfeile gleicher Länge, Richtung und Orientierung.'],
  ['Der Verschiebungspfeil eines Punktes hängt nicht von der Lage des Punktes ab.', 'Alle Punkte werden gleich weit in dieselbe Richtung verschoben.'],
  ['Zum Umkehren der Verschiebung braucht man gleich lange, entgegengesetzt orientierte Pfeile.', 'Das sind die Pfeile des Gegenvektors.'],
  ['Zu einem Vektor gehören unendlich viele Pfeile.', 'Jeder Punkt der Ebene hat einen eigenen Pfeil.'],
  ['Aus einem Punkt und seinem Bildpunkt erhält man den Verschiebungspfeil.', 'Er beginnt im Urpunkt und endet im Bildpunkt.'],
  ['Zwei verschieden lange Pfeile gehören nie zur selben Parallelverschiebung.', 'Alle Pfeile einer Parallelverschiebung sind gleich lang.'],
];
const PFEILE_FALSCH: readonly Aussage[] = [
  ['Punkte, die weiter weg liegen, haben längere Verschiebungspfeile.', 'Alle Pfeile sind gleich lang.'],
  ['Die Verschiebungspfeile schneiden sich in einem Punkt.', 'Die Pfeile sind parallel.'],
  ['Zwei Verschiebungspfeile können entgegengesetzt orientiert sein.', 'Alle Pfeile sind gleich orientiert.'],
  ['Jeder Pfeil zeigt vom Bildpunkt zum Urpunkt.', 'Der Pfeil beginnt im Urpunkt.'],
  ['Man braucht drei Pfeile, um eine Parallelverschiebung festzulegen.', 'Ein Pfeil genügt.'],
  ['Die Verschiebungspfeile stehen immer senkrecht auf der Figur.', 'Die Richtung der Pfeile hängt nicht von der Figur ab.'],
  ['Ein Vektor besteht aus genau einem Pfeil.', 'Ein Vektor ist eine Menge unendlich vieler Pfeile.'],
];
const ABB_WAHR: readonly Aussage[] = [
  ['Eine Strecke und ihre Bildstrecke sind gleich lang.', 'Die Parallelverschiebung ist längentreu.'],
  ['Ein Winkel und sein Bildwinkel haben das gleiche Maß.', 'Die Parallelverschiebung ist winkeltreu.'],
  ['Eine Gerade und ihre Bildgerade sind parallel.', 'Alle Punkte der Geraden werden gleich verschoben.'],
  ['Das Bild eines Kreises ist ein Kreis mit gleichem Radius.', 'Die Parallelverschiebung ist kreistreu und längentreu.'],
  ['Urfigur und Bildfigur sind kongruent.', 'Die Parallelverschiebung ist eine Kongruenzabbildung.'],
  ['Es gibt keinen Fixpunkt.', 'Jeder Punkt ändert seine Lage.'],
  ['Geraden, die parallel zu den Verschiebungspfeilen sind, sind Fixgeraden.', 'Ihre Punkte werden entlang der Geraden verschoben.'],
  ['Die Parallelverschiebung lässt sich mit einer zweiten Parallelverschiebung umkehren.', 'Dazu verschiebt man mit dem Gegenvektor.'],
  ['Urfigur und Bildfigur haben den gleichen Flächeninhalt.', 'Die beiden Figuren sind kongruent.'],
  ['Der Umlaufsinn eines Dreiecks bleibt erhalten.', 'Die Figur wird nicht umgeklappt.'],
  ['Zueinander senkrechte Geraden sind auch nach der Verschiebung zueinander senkrecht.', 'Die Parallelverschiebung ist winkeltreu.'],
];
const ABB_FALSCH: readonly Aussage[] = [
  ['Die Bildfigur ist größer als die Urfigur.', 'Die Parallelverschiebung ist längentreu.'],
  ['Es gibt genau einen Fixpunkt.', 'Bei einer Parallelverschiebung gibt es keinen Fixpunkt.'],
  ['Alle Geraden sind Fixgeraden.', 'Nur Geraden, die parallel zu den Pfeilen sind, sind Fixgeraden.'],
  ['Der Umlaufsinn eines Dreiecks ändert sich.', 'Der Umlaufsinn bleibt erhalten.'],
  ['Die Bildgerade steht senkrecht auf der Geraden.', 'Gerade und Bildgerade sind parallel.'],
  ['Parallele Geraden schneiden sich nach der Verschiebung.', 'Die Parallelverschiebung ist parallelentreu.'],
  ['Bildwinkel sind doppelt so groß wie die ursprünglichen Winkel.', 'Die Parallelverschiebung ist winkeltreu.'],
  ['Der Umfang der Bildfigur ist kleiner als der Umfang der Urfigur.', 'Alle Strecken bleiben gleich lang.'],
  ['Aus einem Rechteck kann ein Parallelogramm ohne rechte Winkel werden.', 'Rechte Winkel bleiben rechte Winkel.'],
  ['Verschiedene Punkte können denselben Bildpunkt haben.', 'Alle Punkte werden gleich verschoben, verschiedene Punkte bleiben also verschieden.'],
  ['Eine Strecke steht nach der Verschiebung immer senkrecht zu ihren Pfeilen.', 'Der Winkel zwischen Strecke und Pfeilen kann beliebig sein.'],
];

const pfeilAussage = (rand: RandomSource): ZwDraft =>
  aussagen(rand, {
    variant: 'aussage-pfeile',
    thema: 'Es geht um die Pfeile einer Parallelverschiebung. Sie sind länger als 0 cm.',
    wahr: PFEILE_WAHR,
    falsch: PFEILE_FALSCH,
    gesucht: 'wahr',
    hint1: 'Stelle dir vor, eine Figur wird ohne Drehen über das Papier geschoben.',
    hint2: 'Alle Punkte legen dabei denselben Weg zurück.',
  });

const abbildungsAussage = (gesucht: 'wahr' | 'falsch') => (rand: RandomSource): ZwDraft =>
  aussagen(rand, {
    variant: gesucht === 'wahr' ? 'aussage-abbildung' : 'aussage-falsch',
    thema: 'Eine Figur wird durch eine Parallelverschiebung abgebildet. Die Verschiebungspfeile sind länger als 0 cm.',
    wahr: ABB_WAHR,
    falsch: ABB_FALSCH,
    gesucht,
    hint1: 'Vergleiche Urfigur und Bildfigur: Was bleibt gleich?',
    hint2: 'Längen, Winkelmaße, Parallelität und Umlaufsinn bleiben erhalten. Nur die Lage ändert sich.',
  });

function schieben(rand: RandomSource): ZwDraft {
  // Mindestens eine Koordinate des Urpunkts ist negativ (AT-E2).
  let [x, y] = [rand.int(-6, 6), rand.int(-6, 6)];
  while (x >= 0 && y >= 0) [x, y] = [rand.int(-6, 6), rand.int(-6, 6)];
  const dx = rand.int(1, 6) * (rand.bool() ? -1 : 1);
  const dy = rand.int(1, 6) * (rand.bool() ? -1 : 1);
  return {
    variant: 'punkt-schieben',
    params: { x, y, dx, dy },
    prompt: `Der Punkt ${punktT('P', x, y)} wird um ${Math.abs(dx)} nach ${dx > 0 ? 'rechts' : 'links'} und um ${Math.abs(dy)} nach ${dy > 0 ? 'oben' : 'unten'} verschoben. Gib die Koordinaten des Bildpunkts P′ an.`,
    antwort: { art: 'paar', paar: { form: 'punkt', name: "P'", x: r(x + dx), y: r(y + dy) } },
    hint1: tip('Rechts und links ändern die x-Koordinate, oben und unten ändern die y-Koordinate.'),
    hint2: tip('Nach rechts und nach oben wird addiert, nach links und nach unten subtrahiert.'),
    solution: [schritt('x-Koordinate:', `${x} ${dx > 0 ? '+' : '-'} ${Math.abs(dx)} = ${x + dx}`), schritt('y-Koordinate:', `${y} ${dy > 0 ? '+' : '-'} ${Math.abs(dy)} = ${y + dy}`), schritt('Bildpunkt:', punktK("P'", x + dx, y + dy))],
  };
}

function bildwinkel(rand: RandomSource): ZwDraft {
  const [al, be] = [rand.int(6, 16) * 5, rand.int(4, 15) * 5];
  const wert = 180 - al - be;
  return {
    variant: 'bildwinkel',
    params: { al, be, einheit: '°' },
    prompt: `Das Dreieck ABC mit α = ${al}° und β = ${be}° wird durch eine Parallelverschiebung auf das Dreieck A′B′C′ abgebildet. Berechne das Maß des Winkels γ′.`,
    antwort: { art: 'zahl', wert },
    hint1: tip('Die Parallelverschiebung ist winkeltreu.'),
    hint2: tip('Berechne γ mit der Winkelsumme im Dreieck.'),
    solution: [schritt('Winkelsumme im Dreieck:', `\\gamma = 180° - ${al}° - ${be}° = ${wert}°`), satz(`Die Parallelverschiebung ist winkeltreu: γ′ = ${wert}°.`)],
  };
}

/** Die Pfeillänge ist eine überflüssige Angabe: Sie verändert die Figur nicht (AT-E2). */
function bildrechteck(rand: RandomSource): ZwDraft {
  const [a, b] = [rand.int(6, 12), rand.int(2, 5)];
  const flaeche = rand.bool();
  const wert = flaeche ? a * b : 2 * (a + b);
  const c = rand.pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].filter((x) => x !== a && x !== b && x !== wert));
  return {
    variant: 'bildrechteck',
    params: { a, b, c, flaeche, einheit: flaeche ? 'cm²' : 'cm' },
    prompt: `Das Rechteck ABCD ist ${a} cm lang und ${b} cm breit. Es wird durch eine Parallelverschiebung mit ${c} cm langen Pfeilen auf das Rechteck A′B′C′D′ abgebildet. Berechne den ${flaeche ? 'Flächeninhalt' : 'Umfang'} des Bildrechtecks in ${flaeche ? 'cm²' : 'cm'}.`,
    antwort: { art: 'zahl', wert },
    hint1: tip('Die Parallelverschiebung ist längentreu. Wie lang und wie breit ist das Bildrechteck?'),
    hint2: tip('Die Pfeillänge verändert die Figur nicht. Du brauchst sie nicht.'),
    solution: [
      satz(`Die Parallelverschiebung ist längentreu. Das Bildrechteck ist ebenfalls ${a} cm lang und ${b} cm breit.`),
      flaeche ? schritt('Flächeninhalt:', `A = ${a}\\text{ cm} \\cdot ${b}\\text{ cm} = ${wert}\\text{ cm}^{2}`) : schritt('Umfang:', `u = 2 \\cdot (${a}\\text{ cm} + ${b}\\text{ cm}) = ${wert}\\text{ cm}`),
    ],
  };
}

function parallelogramm(rand: RandomSource): ZwDraft {
  const a = rand.int(3, 12);
  const b = rand.int(2, 10);
  const u = 2 * (a + b);
  return {
    variant: 'parallelogramm-umfang',
    params: { a, b, einheit: 'cm' },
    prompt: `Die Strecke [AB] ist ${a} cm lang. Sie wird durch eine Parallelverschiebung mit ${b} cm langen Pfeilen auf die Strecke [A′B′] abgebildet; die Pfeile sind nicht parallel zu [AB]. Berechne den Umfang des Vierecks ABB′A′ in cm.`,
    antwort: { art: 'zahl', wert: u },
    hint1: tip('Welche Seiten des Vierecks sind Pfeile? Welche Seite ist die Bildstrecke?'),
    hint2: tip('Das Viereck ABB′A′ ist ein Parallelogramm. Gegenüberliegende Seiten sind gleich lang.'),
    solution: [satz(`[AA′] und [BB′] sind Pfeile, also je ${b} cm lang. [A′B′] ist so lang wie [AB], also ${a} cm.`), schritt('Umfang:', `u = 2 \\cdot (${a}\\text{ cm} + ${b}\\text{ cm}) = ${u}\\text{ cm}`)],
  };
}

// ---------------------------------------------------------------------------------------------------------------------

type P = readonly [number, number];
const v2 = (a: P, b: P): P => [b[0] - a[0], b[1] - a[1]];

/** Zufälliger Punkt; `negativ` erlaubt negative Koordinaten. */
const zp = (rand: RandomSource, negativ: boolean): P => (negativ ? [rand.int(-6, 6), rand.int(-6, 6)] : [rand.int(0, 8), rand.int(0, 8)]);

function zweiPunkte(rand: RandomSource, negativ: boolean): [P, P] {
  for (;;) {
    const a = zp(rand, negativ);
    const b = zp(rand, negativ);
    if (a[0] !== b[0] && a[1] !== b[1] && (!negativ || Math.min(...a, ...b) < 0)) return [a, b];
  }
}

const NAMEN: readonly (readonly [string, string])[] = [['A', 'B'], ['P', 'Q'], ['C', 'D'], ['E', 'F'], ['R', 'S']];
const pfeilK = (a: string, b: string): string => `\\overrightarrow{${a}${b}}`;

function spitzeMinusFuss(rand: RandomSource, negativ: boolean): ZwDraft {
  const [a, b] = zweiPunkte(rand, negativ);
  const [n, m] = rand.pick(NAMEN);
  const v = v2(a, b);
  return {
    variant: negativ ? 'spitze-minus-fuss-negativ' : 'spitze-minus-fuss',
    params: { a: [...a], b: [...b], namen: [n, m] },
    prompt: `Gegeben sind die Punkte ${punktT(n, ...a)} und ${punktT(m, ...b)}. Berechne die Koordinaten des Vektors, der ${n} auf ${m} abbildet.`,
    antwort: { art: 'paar', paar: { form: 'vektor', name: pfeilK(n, m), x: r(v[0]), y: r(v[1]) } },
    hint1: tip('Rechne „Spitze minus Fuß“.'),
    hint2: tip(`Die Spitze ist ${m}, der Fuß ist ${n}:`, `${pfeilK(n, m)} = ${vektorK(`x_${m} - x_${n}`, `y_${m} - y_${n}`)}`),
    solution: [schritt('Einsetzen:', `${pfeilK(n, m)} = ${vektorK(`${b[0]} - ${kl(a[0])}`, `${b[1]} - ${kl(a[1])}`)}`), schritt('Ergebnis:', `${pfeilK(n, m)} = ${vektorK(...v)}`)],
  };
}

function pfeilFigur(a: P, b: P, n: string, m: string): GeoSkizzeFigure {
  return skizze({
    punkte: [punkt(n, ...a), punkt(m, ...b)],
    linien: [{ von: n, bis: m, art: 'strecke', name: null, stil: 'markiert', pfeil: true }],
    koordinaten: { xMin: Math.min(0, a[0], b[0]), xMax: Math.max(4, a[0], b[0]) + 1, yMin: Math.min(0, a[1], b[1]), yMax: Math.max(4, a[1], b[1]) + 1 },
  });
}

function vektorAblesen(rand: RandomSource): ZwDraft {
  let [a, b] = zweiPunkte(rand, false);
  a = [Math.min(a[0], 7), Math.min(a[1], 6)];
  b = [Math.min(b[0], 7), Math.min(b[1], 6)];
  if (a[0] === b[0]) b = [a[0] > 3 ? a[0] - 2 : a[0] + 2, b[1]];
  if (a[1] === b[1]) b = [b[0], a[1] > 3 ? a[1] - 2 : a[1] + 2];
  const [n, m] = rand.pick(NAMEN);
  const v = v2(a, b);
  return {
    variant: 'vektor-ablesen',
    params: { a: [...a], b: [...b], namen: [n, m] },
    prompt: `Gib die Koordinaten des Vektors an, zu dem der Pfeil von ${n} nach ${m} gehört.`,
    figure: pfeilFigur(a, b, n, m),
    antwort: { art: 'paar', paar: { form: 'vektor', name: pfeilK(n, m), x: r(v[0]), y: r(v[1]) } },
    hint1: tip(`Gehe vom Fuß ${n} zur Spitze ${m}: zuerst waagrecht, dann senkrecht.`),
    hint2: tip('Nach rechts und nach oben ist die Koordinate positiv, nach links und nach unten negativ.'),
    solution: [satz(`Von ${n} nach ${m}: ${Math.abs(v[0])} nach ${v[0] > 0 ? 'rechts' : 'links'} und ${Math.abs(v[1])} nach ${v[1] > 0 ? 'oben' : 'unten'}.`), schritt('Vektor:', `${pfeilK(n, m)} = ${vektorK(...v)}`)],
  };
}

function gegenvektor(rand: RandomSource): ZwDraft {
  const v: P = [rand.int(1, 9) * rand.pick([-1, 1]), rand.int(1, 9) * rand.pick([-1, 1])];
  return {
    variant: 'gegenvektor',
    params: { v: [...v] },
    prompt: 'Gib die Koordinaten des Gegenvektors an.',
    promptFormula: `\\vec{v} = ${vektorK(...v)}`,
    antwort: { art: 'paar', paar: { form: 'vektor', name: '\\vec{v}\\,^{*}', x: r(-v[0]), y: r(-v[1]) } },
    hint1: tip('Der Gegenvektor hat gleich lange, parallele Pfeile, die entgegengesetzt orientiert sind.'),
    hint2: tip('Beide Koordinaten ändern ihr Vorzeichen.'),
    solution: [schritt('Vorzeichen beider Koordinaten ändern:', `\\vec{v}\\,^{*} = ${vektorK(-v[0], -v[1])}`)],
  };
}

function umkehren(rand: RandomSource): ZwDraft {
  const [a, b] = zweiPunkte(rand, true);
  const v = v2(b, a);
  return {
    variant: 'verschiebung-umkehren',
    params: { a: [...a], b: [...b] },
    prompt: `Eine Parallelverschiebung bildet ${punktT('A', ...a)} auf ${punktT('A′', ...b)} ab. Mit welchem Vektor wird die Verschiebung wieder umgekehrt?`,
    antwort: { art: 'paar', paar: { form: 'vektor', name: "\\overrightarrow{A'A}", x: r(v[0]), y: r(v[1]) } },
    hint1: tip('Gesucht ist der Gegenvektor. Sein Pfeil zeigt vom Bildpunkt zurück zum Urpunkt.'),
    hint2: tip('Spitze ist jetzt A, Fuß ist A′. Rechne „Spitze minus Fuß“.'),
    solution: [schritt('Einsetzen:', `\\overrightarrow{A'A} = ${vektorK(`${a[0]} - ${kl(b[0])}`, `${a[1]} - ${kl(b[1])}`)} = ${vektorK(...v)}`)],
  };
}

function gleicherVektor(rand: RandomSource): ZwDraft {
  for (;;) {
    const [a, b] = zweiPunkte(rand, false);
    const v = v2(a, b);
    const c = zp(rand, true);
    const d: P = [c[0] + v[0], c[1] + v[1]];
    if (Math.max(...d.map(Math.abs)) > 9 || v[0] * (c[1] - a[1]) === v[1] * (c[0] - a[0])) continue;
    return {
      variant: 'parallelogramm-ergaenzen',
      params: { a: [...a], b: [...b], c: [...c] },
      prompt: `Gegeben sind ${punktT('A', ...a)}, ${punktT('B', ...b)} und ${punktT('D', ...c)}. Bestimme die Koordinaten des Punkts C so, dass das Viereck ABCD ein Parallelogramm ist.`,
      antwort: { art: 'paar', paar: { form: 'punkt', name: 'C', x: r(d[0]), y: r(d[1]) } },
      hint1: tip('Im Parallelogramm ABCD gehören die Pfeile von A nach B und von D nach C zum selben Vektor.'),
      hint2: tip('Berechne zuerst den Vektor:', `\\overrightarrow{AB} = ${vektorK(...v)}`),
      solution: [
        schritt('Vektor von A nach B:', `\\overrightarrow{AB} = ${vektorK(`${b[0]} - ${a[0]}`, `${b[1]} - ${a[1]}`)} = ${vektorK(...v)}`),
        schritt('D mit diesem Vektor verschieben:', `x_C = ${c[0]} + ${kl(v[0])} = ${d[0]},\\quad y_C = ${c[1]} + ${kl(v[1])} = ${d[1]}`),
        schritt('Ergebnis:', punktK('C', ...d)),
      ],
    };
  }
}

// ---------------------------------------------------------------------------------------------------------------------

const zv = (rand: RandomSource): P => [rand.int(1, 6) * rand.pick([-1, 1]), rand.int(1, 6) * rand.pick([-1, 1])];

function bildpunkt(rand: RandomSource): ZwDraft {
  const p = zp(rand, rand.bool());
  const v = zv(rand);
  const q: P = [p[0] + v[0], p[1] + v[1]];
  return {
    variant: 'bildpunkt',
    params: { p: [...p], v: [...v] },
    prompt: `Der Punkt ${punktT('P', ...p)} wird mit dem Vektor v verschoben. Berechne die Koordinaten des Bildpunkts P′.`,
    promptFormula: `\\vec{v} = ${vektorK(...v)}`,
    antwort: { art: 'paar', paar: { form: 'punkt', name: "P'", x: r(q[0]), y: r(q[1]) } },
    hint1: tip('Addiere zu jeder Koordinate von P die passende Koordinate des Vektors.'),
    hint2: tip('Es gilt:', "x' = x + v_x,\\quad y' = y + v_y"),
    solution: [schritt('x-Koordinate:', `x' = ${p[0]} + ${kl(v[0])} = ${q[0]}`), schritt('y-Koordinate:', `y' = ${p[1]} + ${kl(v[1])} = ${q[1]}`), schritt('Bildpunkt:', punktK("P'", ...q))],
  };
}

function mittelpunkt(rand: RandomSource, schwer: boolean): ZwDraft {
  for (;;) {
    const [a, b] = zweiPunkte(rand, schwer);
    const s: P = [a[0] + b[0], a[1] + b[1]];
    const halb = s[0] % 2 !== 0 || s[1] % 2 !== 0;
    if (halb !== schwer) continue;
    const [mx, my] = [r(s[0], 2), r(s[1], 2)];
    return {
      variant: schwer ? 'mittelpunkt-dezimal' : 'mittelpunkt',
      params: { a: [...a], b: [...b] },
      prompt: `Berechne die Koordinaten des Mittelpunkts M der Strecke [AB] mit ${punktT('A', ...a)} und ${punktT('B', ...b)}.`,
      antwort: { art: 'paar', paar: { form: 'punkt', name: 'M', x: mx, y: my } },
      hint1: tip('Der Mittelpunkt liegt in x-Richtung und in y-Richtung genau in der Mitte.'),
      hint2: tip('Addiere die Koordinaten und halbiere die Summe:', 'x_M = \\tfrac{x_A + x_B}{2},\\quad y_M = \\tfrac{y_A + y_B}{2}'),
      solution: [schritt('x-Koordinate:', `x_M = \\tfrac{${a[0]} + ${kl(b[0])}}{2} = ${dezK(mx)}`), schritt('y-Koordinate:', `y_M = \\tfrac{${a[1]} + ${kl(b[1])}}{2} = ${dezK(my)}`), schritt('Mittelpunkt:', punktK('M', dezK(mx), dezK(my)))],
    };
  }
}

function urpunkt(rand: RandomSource): ZwDraft {
  const p = zp(rand, true);
  const v = zv(rand);
  const q: P = [p[0] + v[0], p[1] + v[1]];
  return {
    variant: 'urpunkt',
    params: { q: [...q], v: [...v] },
    prompt: `Ein Punkt P wird mit dem Vektor v auf ${punktT('P′', ...q)} abgebildet. Berechne die Koordinaten des Urpunkts P.`,
    promptFormula: `\\vec{v} = ${vektorK(...v)}`,
    antwort: { art: 'paar', paar: { form: 'punkt', name: 'P', x: r(p[0]), y: r(p[1]) } },
    hint1: tip('Du gehst rückwärts: vom Bildpunkt zum Urpunkt.'),
    hint2: tip('Subtrahiere die Koordinaten des Vektors oder addiere die des Gegenvektors.'),
    solution: [schritt('x-Koordinate:', `x = ${q[0]} - ${kl(v[0])} = ${p[0]}`), schritt('y-Koordinate:', `y = ${q[1]} - ${kl(v[1])} = ${p[1]}`), schritt('Urpunkt:', punktK('P', ...p))],
  };
}

function dreieckBild(rand: RandomSource): ZwDraft {
  for (;;) {
    const [a, b, c] = [zp(rand, true), zp(rand, true), zp(rand, true)];
    if ((b[0] - a[0]) * (c[1] - a[1]) === (b[1] - a[1]) * (c[0] - a[0])) continue;
    const v = zv(rand);
    const s: P = [a[0] + v[0], a[1] + v[1]];
    const ziel = rand.pick(['B', 'C'] as const);
    const u = ziel === 'B' ? b : c;
    const w: P = [u[0] + v[0], u[1] + v[1]];
    return {
      variant: 'dreieck-bild',
      params: { a: [...a], b: [...b], c: [...c], v: [...v], bildVon: ziel },
      prompt: `Das Dreieck ABC mit ${punktT('A', ...a)}, ${punktT('B', ...b)} und ${punktT('C', ...c)} wird durch eine Parallelverschiebung auf das Dreieck A′B′C′ mit ${punktT('A′', ...s)} abgebildet. Berechne die Koordinaten von ${ziel}′.`,
      antwort: { art: 'paar', paar: { form: 'punkt', name: `${ziel}'`, x: r(w[0]), y: r(w[1]) } },
      hint1: tip('Bestimme zuerst den Vektor aus A und A′.'),
      hint2: tip('Der Vektor ist:', `\\overrightarrow{AA'} = ${vektorK(...v)}`),
      solution: [
        schritt('Vektor berechnen (Spitze minus Fuß):', `\\overrightarrow{AA'} = ${vektorK(`${s[0]} - ${kl(a[0])}`, `${s[1]} - ${kl(a[1])}`)} = ${vektorK(...v)}`),
        schritt(`${ziel} verschieben:`, `x' = ${u[0]} + ${kl(v[0])} = ${w[0]},\\quad y' = ${u[1]} + ${kl(v[1])} = ${w[1]}`),
        schritt('Bildpunkt:', punktK(`${ziel}'`, ...w)),
      ],
    };
  }
}

function endpunkt(rand: RandomSource): ZwDraft {
  const [a, m] = zweiPunkte(rand, true);
  const b: P = [2 * m[0] - a[0], 2 * m[1] - a[1]];
  const v = v2(a, m);
  return {
    variant: 'endpunkt-aus-mittelpunkt',
    params: { a: [...a], m: [...m] },
    prompt: `Von der Strecke [AB] sind der Endpunkt ${punktT('A', ...a)} und der Mittelpunkt ${punktT('M', ...m)} bekannt. Berechne die Koordinaten des Endpunkts B.`,
    antwort: { art: 'paar', paar: { form: 'punkt', name: 'B', x: r(b[0]), y: r(b[1]) } },
    hint1: tip('Die Pfeile von A nach M und von M nach B gehören zum selben Vektor.'),
    hint2: tip('Berechne den Vektor und verschiebe damit M:', `\\overrightarrow{AM} = ${vektorK(...v)}`),
    solution: [schritt('Vektor berechnen:', `\\overrightarrow{AM} = ${vektorK(...v)}`), schritt('M verschieben:', `x_B = ${m[0]} + ${kl(v[0])} = ${b[0]},\\quad y_B = ${m[1]} + ${kl(v[1])} = ${b[1]}`), schritt('Endpunkt:', punktK('B', ...b))],
  };
}

export const par01 = m07('M07-PAR-01', LB7.parallelverschiebung, [
  eine(pfeilAussage, schieben),
  eine(abbildungsAussage('wahr'), eine(bildwinkel, bildrechteck)),
  eine(abbildungsAussage('falsch'), parallelogramm),
]);
export const vek01 = m07('M07-VEK-01', LB7.parallelverschiebung, [
  eine((rand) => spitzeMinusFuss(rand, false), vektorAblesen),
  eine((rand) => spitzeMinusFuss(rand, true), gegenvektor),
  eine(umkehren, gleicherVektor),
]);
export const vek02 = m07('M07-VEK-02', LB7.parallelverschiebung, [
  eine(bildpunkt, (rand) => mittelpunkt(rand, false)),
  eine(urpunkt, (rand) => mittelpunkt(rand, true)),
  eine(dreieckBild, endpunkt),
]);
