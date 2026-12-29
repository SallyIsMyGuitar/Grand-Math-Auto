// Frau Kubik (M07-DET-01, GW7-14, 15), Herr Winkel (M07-WIN-01, M07-WIN-02, GW7-16 bis 18) in Termstadt.
//
// DET-01  Determinante als Flächeninhalt von Dreiecken und Vierecken (Zerlegung in zwei Dreiecke). Kein Parallelogramm mit
//         Determinante und keine beliebigen Vielecke (nur Wahlpflichtfächergruppe I).
// WIN-01  Stufen-, Wechsel- und Ergänzungswinkel an parallelen Geraden, auch Umkehrung.
// WIN-02  Winkelsummen im Dreieck und Viereck, Außenwinkel.

import type { GeoSkizzeFigure, SkizzenWinkel } from '../../types';
import type { RandomSource } from '../../random';
import { dreieckAusWinkeln, dreiecksWinkel } from '../zwFiguren';
import { LB7, dez, dezK, eine, kl, m07, optionen, punkt, punktT, r, satz, schritt, skizze, tip, vektorK } from './helpers';
import type { ZwDraft } from './helpers';

type P = readonly [number, number];
const v2 = (a: P, b: P): P => [b[0] - a[0], b[1] - a[1]];
const det = (u: P, v: P): number => u[0] * v[1] - v[0] * u[1];
const detK = (u: P, v: P): string => `\\begin{vmatrix} ${u[0]} & ${v[0]} \\\\ ${u[1]} & ${v[1]} \\end{vmatrix}`;
const detRechnung = (u: P, v: P): string => `${u[0]} \\cdot ${kl(v[1])} - ${kl(v[0])} \\cdot ${kl(u[1])}`;

function determinante(rand: RandomSource): ZwDraft {
  for (;;) {
    const u: P = [rand.int(1, 9), rand.int(-4, 6)];
    const v: P = [rand.int(-5, 6), rand.int(1, 9)];
    const w = det(u, v);
    if (w <= 0 || w > 90) continue;
    return {
      variant: 'determinante',
      params: { u: [...u], v: [...v] },
      prompt: 'Berechne den Wert der Determinante.',
      promptFormula: detK(u, v),
      antwort: { art: 'zahl', wert: w },
      hint1: tip('Multipliziere über Kreuz und subtrahiere:', '\\begin{vmatrix} a & c \\\\ b & d \\end{vmatrix} = a \\cdot d - c \\cdot b'),
      hint2: tip('Beginne links oben mal rechts unten. Achte auf negative Zahlen.'),
      solution: [schritt('Einsetzen:', `${detK(u, v)} = ${detRechnung(u, v)}`), schritt('Berechnen:', `${u[0] * v[1]} - ${kl(v[0] * u[1])} = ${w}`)],
    };
  }
}

function dreieckVektoren(rand: RandomSource): ZwDraft {
  for (;;) {
    const u: P = [rand.int(2, 8), rand.int(0, 4)];
    const v: P = [rand.int(-2, 4), rand.int(2, 8)];
    const w = det(u, v);
    if (w < 4 || w > 60) continue;
    const a = r(w, 2);
    return {
      variant: 'dreieck-vektoren',
      params: { u: [...u], v: [...v], einheit: 'FE' },
      prompt: 'Zwei Pfeile mit gemeinsamem Fußpunkt A legen das Dreieck ABC fest. Berechne seinen Flächeninhalt.',
      promptFormula: `\\overrightarrow{AB} = ${vektorK(...u)},\\quad \\overrightarrow{AC} = ${vektorK(...v)}`,
      antwort: { art: 'dezimal', wert: a },
      hint1: tip('Der Flächeninhalt des Dreiecks ist die Hälfte der Determinante aus beiden Vektoren.'),
      hint2: tip('Ansatz:', `A = \\tfrac{1}{2} \\cdot ${detK(u, v)}\\text{ FE}`),
      solution: [schritt('Determinante berechnen:', `${detK(u, v)} = ${detRechnung(u, v)} = ${w}`), schritt('Halbieren:', `A = \\tfrac{1}{2} \\cdot ${w}\\text{ FE} = ${dezK(a)}\\text{ FE}`), satz(`Das Dreieck hat einen Flächeninhalt von ${dez(a)} FE.`)],
    };
  }
}

/** Dreieck ABC gegen den Uhrzeigersinn mit kleinen Koordinaten. */
function dreieck(rand: RandomSource, negativ: boolean): [P, P, P] {
  for (;;) {
    const lo = negativ ? -4 : 0;
    const a: P = [rand.int(lo, 2), rand.int(lo, 2)];
    const b: P = [rand.int(3, 7), rand.int(lo, 3)];
    const c: P = [rand.int(lo, 6), rand.int(4, 7)];
    const w = det(v2(a, b), v2(a, c));
    if (w >= 8 && w <= 70 && (!negativ || Math.min(...a, ...b, ...c) < 0)) return [a, b, c];
  }
}

function eckFigur(ecken: readonly P[]): GeoSkizzeFigure {
  const namen = 'ABCD';
  const xs = ecken.map((e) => e[0]);
  const ys = ecken.map((e) => e[1]);
  return skizze({
    punkte: ecken.map((e, i) => punkt(namen[i]!, ...e)),
    polygone: [{ punkte: ecken.map((_, i) => namen[i]!), flaeche: true }],
    koordinaten: { xMin: Math.min(0, ...xs), xMax: Math.max(...xs) + 1, yMin: Math.min(0, ...ys), yMax: Math.max(...ys) + 1 },
  });
}

function dreieckPunkte(rand: RandomSource): ZwDraft {
  const [a, b, c] = dreieck(rand, rand.bool());
  const [u, v] = [v2(a, b), v2(a, c)];
  const w = det(u, v);
  const f = r(w, 2);
  return {
    variant: 'dreieck-punkte',
    params: { a: [...a], b: [...b], c: [...c], einheit: 'FE' },
    prompt: `Berechne den Flächeninhalt des Dreiecks ABC mit ${punktT('A', ...a)}, ${punktT('B', ...b)} und ${punktT('C', ...c)} mithilfe einer Determinante.`,
    figure: eckFigur([a, b, c]),
    antwort: { art: 'dezimal', wert: f },
    hint1: tip('Berechne zuerst zwei Vektoren mit gemeinsamem Fußpunkt A: von A nach B und von A nach C.'),
    hint2: tip('Setze die Vektoren gegen den Uhrzeigersinn ein:', `A = \\tfrac{1}{2} \\cdot ${detK(u, v)}\\text{ FE}`),
    solution: [
      schritt('Vektoren:', `\\overrightarrow{AB} = ${vektorK(...u)},\\quad \\overrightarrow{AC} = ${vektorK(...v)}`),
      schritt('Determinante:', `${detK(u, v)} = ${detRechnung(u, v)} = ${w}`),
      schritt('Flächeninhalt:', `A = \\tfrac{1}{2} \\cdot ${w}\\text{ FE} = ${dezK(f)}\\text{ FE}`),
    ],
  };
}

function ansatz(rand: RandomSource): ZwDraft {
  for (;;) {
    const [a, b, c] = dreieck(rand, false);
    const [u, v] = [v2(a, b), v2(a, c)];
    const f = (x: string): string => `A = ${x}\\text{ FE}`;
    const richtig = f(`\\tfrac{1}{2} \\cdot ${detK(u, v)}`);
    const falsch = [f(`\\tfrac{1}{2} \\cdot ${detK(v, u)}`), f(detK(u, v)), f(`\\tfrac{1}{2} \\cdot ${detK(b, c)}`)];
    // Der Ansatz mit den Punktkoordinaten darf nicht zufällig denselben Wert liefern.
    const gleicherWert = b[0]! * c[1]! - c[0]! * b[1]! === u[0]! * v[1]! - v[0]! * u[1]!;
    if (new Set([richtig, ...falsch]).size < 4 || (a[0] === 0 && a[1] === 0) || gleicherWert) continue;
    return {
      variant: 'ansatz-waehlen',
      params: { a: [...a], b: [...b], c: [...c] },
      prompt: `Wähle den richtigen Ansatz für den Flächeninhalt des Dreiecks ABC mit ${punktT('A', ...a)}, ${punktT('B', ...b)} und ${punktT('C', ...c)} aus.`,
      figure: eckFigur([a, b, c]),
      antwort: { art: 'auswahl', optionen: optionen('Ansatz mit den Vektoren AB und AC, halbe Determinante', ['Ansatz mit vertauschten Vektoren', 'Ansatz ohne den Faktor ein Halb', 'Ansatz mit den Punktkoordinaten von B und C'], { richtig, falsch }) },
      hint1: tip('Berechne die Vektoren von A nach B und von A nach C. Ihre Koordinaten stehen in den Spalten.'),
      hint2: tip('Gehe gegen den Uhrzeigersinn: Zuerst kommt der Vektor nach B, dann der nach C.'),
      solution: [
        schritt('Vektoren mit gemeinsamem Fußpunkt A:', `\\overrightarrow{AB} = ${vektorK(...u)},\\quad \\overrightarrow{AC} = ${vektorK(...v)}`),
        schritt('Reihenfolge gegen den Uhrzeigersinn, Faktor ein Halb für das Dreieck:', richtig),
      ],
    };
  }
}

function viereck(rand: RandomSource): ZwDraft {
  for (;;) {
    const a: P = [rand.int(-2, 1), rand.int(-2, 1)];
    const b: P = [rand.int(4, 7), rand.int(-2, 2)];
    const c: P = [rand.int(4, 8), rand.int(4, 7)];
    const d: P = [rand.int(-2, 2), rand.int(3, 6)];
    const [u, v, w] = [v2(a, b), v2(a, c), v2(a, d)];
    const [d1, d2] = [det(u, v), det(v, w)];
    // konvex: auch die Umlaufrichtungen in B und D prüfen
    if (d1 < 6 || d2 < 6 || det(v2(b, c), v2(b, d)) <= 0 || det(v2(c, d), v2(c, a)) <= 0 || d1 + d2 > 110) continue;
    const f = r(d1 + d2, 2);
    return {
      variant: 'viereck-zerlegen',
      params: { a: [...a], b: [...b], c: [...c], d: [...d], einheit: 'FE' },
      prompt: `Berechne den Flächeninhalt des Vierecks ABCD mit ${punktT('A', ...a)}, ${punktT('B', ...b)}, ${punktT('C', ...c)} und ${punktT('D', ...d)}.`,
      figure: eckFigur([a, b, c, d]),
      antwort: { art: 'dezimal', wert: f },
      hint1: tip('Zerlege das Viereck mit der Diagonale [AC] in die Dreiecke ABC und ACD.'),
      hint2: tip('Berechne die Vektoren von A aus:', `\\overrightarrow{AB} = ${vektorK(...u)},\\; \\overrightarrow{AC} = ${vektorK(...v)},\\; \\overrightarrow{AD} = ${vektorK(...w)}`),
      solution: [
        schritt('Vektoren mit Fußpunkt A:', `\\overrightarrow{AB} = ${vektorK(...u)},\\; \\overrightarrow{AC} = ${vektorK(...v)},\\; \\overrightarrow{AD} = ${vektorK(...w)}`),
        schritt('Dreieck ABC:', `A_1 = \\tfrac{1}{2} \\cdot ${detK(u, v)}\\text{ FE} = \\tfrac{1}{2} \\cdot ${d1}\\text{ FE} = ${dezK(r(d1, 2))}\\text{ FE}`),
        schritt('Dreieck ACD:', `A_2 = \\tfrac{1}{2} \\cdot ${detK(v, w)}\\text{ FE} = \\tfrac{1}{2} \\cdot ${d2}\\text{ FE} = ${dezK(r(d2, 2))}\\text{ FE}`),
        schritt('Viereck:', `A = ${dezK(r(d1, 2))}\\text{ FE} + ${dezK(r(d2, 2))}\\text{ FE} = ${dezK(f)}\\text{ FE}`),
      ],
    };
  }
}

function grundstueck(rand: RandomSource): ZwDraft {
  const [a, b, c] = dreieck(rand, false);
  const [u, v] = [v2(a, b), v2(a, c)];
  const w = det(u, v);
  // Glaubhafte Grundstücksgröße: 200 m² bis 3000 m².
  const e = rand.pick([5, 10, 20].filter((k) => w * k * k >= 400 && w * k * k <= 6000));
  const wert = r(w * e * e, 2);
  return {
    variant: 'grundstueck',
    params: { a: [...a], b: [...b], c: [...c], laenge: e, einheit: 'm²' },
    prompt: `Ein dreieckiges Grundstück ist in einem Lageplan durch ${punktT('A', ...a)}, ${punktT('B', ...b)} und ${punktT('C', ...c)} festgelegt. Eine Längeneinheit im Plan entspricht ${e} m in Wirklichkeit. Berechne den Flächeninhalt des Grundstücks in m².`,
    figure: eckFigur([a, b, c]),
    antwort: { art: 'dezimal', wert },
    hint1: tip('Berechne zuerst den Flächeninhalt im Plan in Flächeneinheiten (FE).'),
    hint2: tip('Eine Flächeneinheit ist ein Quadrat:', `1\\text{ FE} = ${e}\\text{ m} \\cdot ${e}\\text{ m} = ${e * e}\\text{ m}^2`),
    solution: [
      schritt('Flächeninhalt im Plan:', `A = \\tfrac{1}{2} \\cdot ${detK(u, v)}\\text{ FE} = \\tfrac{1}{2} \\cdot ${w}\\text{ FE} = ${dezK(r(w, 2))}\\text{ FE}`),
      schritt('Umrechnen:', `${dezK(r(w, 2))} \\cdot ${e * e}\\text{ m}^2 = ${dezK(wert)}\\text{ m}^2`),
      satz(`Das Grundstück ist ${dez(wert)} m² groß.`),
    ],
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// Winkel an parallelen Geraden

type Lage = 'stufe' | 'wechsel' | 'ergaenzung';
const LAGE_NAME: Record<Lage, string> = { stufe: 'Stufenwinkel', wechsel: 'Wechselwinkel', ergaenzung: 'Ergänzungswinkel' };

/**
 * Geraden g (unten) und h (oben), geschnitten von k mit Neigungswinkel `w`. Der Winkel α liegt am unteren Schnittpunkt S
 * rechts oberhalb von g; β liegt je nach Lage am oberen Schnittpunkt T.
 */
function parallelenFigur(w: number, lage: Lage, alphaText: string, betaText: string, spiegeln: boolean): GeoSkizzeFigure {
  const rad = (g: number): number => (g * Math.PI) / 180;
  const h = 3;
  const dx = h / Math.tan(rad(w));
  const m = spiegeln ? -1 : 1;
  const S: P = [-dx / 2, 0];
  const T: P = [dx / 2, h];
  const q = (name: string, x: number, y: number) => punkt(name, m * x, y, false);
  const punkte = [
    q('S', ...S), q('T', ...T),
    q('Gl', -4, 0), q('Gr', 4, 0),
    q('Hl', -4, h), q('Hr', 4, h),
    q('Ku', S[0] - dx * 0.35, -h * 0.35), q('Ko', T[0] + dx * 0.35, h * 1.35),
  ];
  // Schenkel gegen den Uhrzeigersinn; beim Spiegeln kehrt sich der Umlaufsinn um.
  const winkel = (scheitel: string, s1: string, s2: string, text: string): SkizzenWinkel => ({ scheitel, schenkel1: spiegeln ? s2 : s1, schenkel2: spiegeln ? s1 : s2, beschriftung: text, recht: false });
  const beta = lage === 'stufe' ? winkel('T', 'Hr', 'Ko', betaText) : lage === 'wechsel' ? winkel('T', 'Hl', 'S', betaText) : winkel('T', 'S', 'Hr', betaText);
  return skizze({
    punkte,
    linien: [
      { von: 'Gl', bis: 'Gr', art: 'gerade', name: 'g', stil: 'normal' },
      { von: 'Hl', bis: 'Hr', art: 'gerade', name: 'h', stil: 'normal' },
      { von: 'Ku', bis: 'Ko', art: 'gerade', name: 'k', stil: 'normal' },
    ],
    winkel: [winkel('S', 'Gr', 'T', alphaText), beta],
  });
}

const winkelmass = (rand: RandomSource): number => rand.int(41, 78);

function parallelWinkel(rand: RandomSource, lage: Lage): ZwDraft {
  const a = winkelmass(rand);
  const b = lage === 'ergaenzung' ? 180 - a : a;
  const alphaGegeben = rand.bool();
  const spiegeln = rand.bool();
  const [at, bt] = alphaGegeben ? [`${a}°`, 'β'] : ['β', `${b}°`];
  const wert = alphaGegeben ? b : a;
  const geg = alphaGegeben ? a : b;
  return {
    variant: lage === 'stufe' ? 'stufenwinkel' : lage === 'wechsel' ? 'wechselwinkel' : 'ergaenzungswinkel',
    params: { a, alphaGegeben, spiegeln, einheit: '°' },
    prompt: 'Die Geraden g und h sind parallel. Bestimme das Maß des Winkels β.',
    figure: parallelenFigur(a, lage, at, bt, spiegeln),
    antwort: { art: 'zahl', wert },
    hint1: tip(`Die beiden markierten Winkel sind ${LAGE_NAME[lage]}.`),
    hint2: tip(lage === 'ergaenzung' ? 'Ergänzungswinkel an parallelen Geraden ergeben zusammen 180°.' : `${LAGE_NAME[lage]} an parallelen Geraden sind gleich groß.`),
    solution: [satz(`Die Winkel sind ${LAGE_NAME[lage]} an parallelen Geraden.`), schritt(lage === 'ergaenzung' ? 'Zusammen sind es 180°:' : 'Sie sind gleich groß:', lage === 'ergaenzung' ? `\\beta = 180° - ${geg}° = ${wert}°` : `\\beta = ${wert}°`)],
  };
}

function winkelart(rand: RandomSource): ZwDraft {
  const lage = rand.pick(['stufe', 'wechsel', 'ergaenzung'] as const);
  const a = winkelmass(rand);
  const spiegeln = rand.bool();
  const richtig = LAGE_NAME[lage];
  const falsch = [...(['stufe', 'wechsel', 'ergaenzung'] as const).filter((x) => x !== lage).map((x) => LAGE_NAME[x]), 'Scheitelwinkel'];
  const erkl: Record<Lage, string> = {
    stufe: 'Sie liegen auf derselben Seite von k und jeweils auf der gleichen Seite von g und h.',
    wechsel: 'Sie liegen auf verschiedenen Seiten von k und zwischen den Geraden g und h.',
    ergaenzung: 'Sie liegen auf derselben Seite von k und zwischen den Geraden g und h.',
  };
  return {
    variant: 'winkelbeziehung',
    params: { lage, a, spiegeln },
    prompt: 'Die Geraden g und h sind parallel. Wähle aus: Wie heißen die markierten Winkel α und β?',
    figure: parallelenFigur(a, lage, 'α', 'β', spiegeln),
    antwort: { art: 'auswahl', optionen: optionen(richtig, falsch) },
    hint1: tip('Prüfe: Liegen die Winkel auf derselben Seite der Geraden k oder auf verschiedenen Seiten?'),
    hint2: tip('Prüfe dann: Liegen beide Winkel zwischen den Geraden g und h?'),
    solution: [satz(erkl[lage]), satz(`α und β sind ${richtig}.`)],
  };
}

function parallelPruefen(rand: RandomSource): ZwDraft {
  const lage = rand.pick(['stufe', 'wechsel', 'ergaenzung'] as const);
  const a = winkelmass(rand);
  const parallel = rand.bool();
  const ab = parallel ? 0 : rand.pick([-4, -3, -2, 2, 3, 4]);
  const b = (lage === 'ergaenzung' ? 180 - a : a) + ab;
  const ja = 'Ja, denn';
  const nein = 'Nein, denn';
  const grund = lage === 'ergaenzung' ? ['α und β ergeben zusammen 180°.', 'α und β ergeben zusammen nicht 180°.'] : [`die ${LAGE_NAME[lage]} sind gleich groß.`, `die ${LAGE_NAME[lage]} sind nicht gleich groß.`];
  const gegen = lage === 'ergaenzung' ? ['α und β sind nicht gleich groß.', 'α und β sind Wechselwinkel.'] : ['α und β ergeben zusammen nicht 180°.', 'die Zeichnung sieht so aus.'];
  const richtig = parallel ? `${ja} ${grund[0]}` : `${nein} ${grund[1]}`;
  const falsch = parallel ? [`${nein} ${gegen[0]}`, `${ja} ${gegen[1]}`, `${nein} ${grund[1]}`] : [`${ja} ${grund[0]}`, `${ja} ${gegen[1]}`, `${nein} ${gegen[1]}`];
  return {
    variant: 'parallelitaet-pruefen',
    params: { lage, a, b },
    prompt: `Zwei Geraden g und h werden von einer Geraden k geschnitten. Die ${LAGE_NAME[lage]} α und β haben die Maße α = ${a}° und β = ${b}°. Sind g und h parallel? Wähle die richtige Antwort mit Begründung aus.`,
    antwort: { art: 'auswahl', optionen: optionen(richtig, falsch) },
    hint1: tip(lage === 'ergaenzung' ? 'Bei parallelen Geraden ergeben Ergänzungswinkel zusammen 180°. Das gilt auch umgekehrt.' : `Bei parallelen Geraden sind ${LAGE_NAME[lage]} gleich groß. Das gilt auch umgekehrt.`),
    hint2: tip(lage === 'ergaenzung' ? 'Addiere die beiden Winkelmaße.' : 'Vergleiche die beiden Winkelmaße.'),
    solution: [lage === 'ergaenzung' ? schritt('Summe prüfen:', `${a}° + ${b}° = ${a + b}°`) : satz(parallel ? `Beide Winkel messen ${a}°.` : `${a}° und ${b}° sind verschieden.`), satz(`g und h sind ${parallel ? '' : 'nicht '}parallel.`)],
  };
}

function dreieckParallele(rand: RandomSource): ZwDraft {
  const al = rand.int(40, 75);
  const be = rand.int(40, 75);
  const ga = 180 - al - be;
  // Dreieck ABC; Parallele zu AB durch C. Gegeben: Winkel links und rechts an C zwischen Parallele und Seiten.
  const p = dreieckAusWinkeln(al, be, 6, 0);
  const [A, B, C] = p as [(typeof p)[0], (typeof p)[0], (typeof p)[0]];
  const figure = skizze({
    punkte: [A, B, C, punkt('Pl', C.x - 3.5, C.y, false), punkt('Pr', C.x + 3.5, C.y, false), punkt('Gl', A.x - 3, 0, false), punkt('Gr', B.x + 3, 0, false)],
    polygone: [{ punkte: ['A', 'B', 'C'], flaeche: true }],
    linien: [
      { von: 'Gl', bis: 'Gr', art: 'gerade', name: 'g', stil: 'normal' },
      { von: 'Pl', bis: 'Pr', art: 'gerade', name: 'h', stil: 'normal' },
    ],
    winkel: [
      { scheitel: 'C', schenkel1: 'Pl', schenkel2: 'A', beschriftung: `${al}°`, recht: false },
      { scheitel: 'B', schenkel1: 'C', schenkel2: 'A', beschriftung: `${be}°`, recht: false },
      { scheitel: 'C', schenkel1: 'A', schenkel2: 'B', beschriftung: 'γ', recht: false },
    ],
  });
  return {
    variant: 'dreieck-und-parallele',
    params: { al, be, einheit: '°' },
    prompt: 'Die Geraden g und h sind parallel. Berechne das Maß des Winkels γ im Dreieck ABC.',
    figure,
    antwort: { art: 'zahl', wert: ga },
    hint1: tip(`Suche im Dreieck den Wechselwinkel zum Winkel mit ${al}°.`),
    hint2: tip('Nutze dann die Winkelsumme im Dreieck: 180°.'),
    solution: [satz(`Der Innenwinkel bei A ist Wechselwinkel zum Winkel mit ${al}°, also ebenfalls ${al}° groß.`), schritt('Winkelsumme im Dreieck:', `\\gamma = 180° - ${al}° - ${be}° = ${ga}°`)],
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// Winkelsummen

const NAMEN3 = ['α', 'β', 'γ'] as const;
const TEX3 = ['\\alpha', '\\beta', '\\gamma'] as const;

function dreieckWinkel(rand: RandomSource): ZwDraft {
  for (;;) {
    const al = rand.int(28, 100);
    const be = rand.int(28, 100);
    const ga = 180 - al - be;
    if (ga < 28 || ga > 110) continue;
    const w = [al, be, ga] as const;
    const i = rand.int(0, 2);
    const [j, k] = [0, 1, 2].filter((x) => x !== i) as [number, number];
    const texte = w.map((x, q) => (q === i ? NAMEN3[q]! : `${x}°`)) as [string, string, string];
    return {
      variant: 'dreieck-innenwinkel',
      params: { al, be, gesucht: i, einheit: '°' },
      prompt: `Berechne das Maß des Winkels ${NAMEN3[i]} im Dreieck ABC.`,
      figure: skizze({ punkte: dreieckAusWinkeln(al, be, 6, rand.int(0, 3) * 90), polygone: [{ punkte: ['A', 'B', 'C'], flaeche: true }], winkel: dreiecksWinkel(texte, [al === 90, be === 90, ga === 90]) }),
      antwort: { art: 'zahl', wert: w[i]! },
      hint1: tip('Die Maße der Innenwinkel ergeben im Dreieck zusammen 180°.'),
      hint2: tip('Subtrahiere die beiden bekannten Maße von 180°.'),
      solution: [schritt('Winkelsumme nutzen:', `${TEX3[i]} = 180° - ${w[j]}° - ${w[k]}° = ${w[i]}°`)],
    };
  }
}

function viereckWinkel(rand: RandomSource): ZwDraft {
  for (;;) {
    const w = [rand.int(55, 130), rand.int(55, 130), rand.int(55, 130)] as const;
    const d = 360 - w[0] - w[1] - w[2];
    if (d < 45 || d > 150) continue;
    return {
      variant: 'viereck-innenwinkel',
      params: { w: [...w], einheit: '°' },
      prompt: `In einem Viereck ABCD gilt: α = ${w[0]}°, β = ${w[1]}° und γ = ${w[2]}°. Berechne das Maß des Winkels δ.`,
      antwort: { art: 'zahl', wert: d },
      hint1: tip('Die Maße der Innenwinkel ergeben im Viereck zusammen 360°.'),
      hint2: tip('Eine Diagonale zerlegt das Viereck in zwei Dreiecke mit je 180°.'),
      solution: [schritt('Winkelsumme nutzen:', `\\delta = 360° - ${w[0]}° - ${w[1]}° - ${w[2]}° = ${d}°`)],
    };
  }
}

/** Dreieck mit Außenwinkel bei B (Verlängerung von [AB über B hinaus). */
function aussenFigur(al: number, be: number, texte: readonly [string | null, string | null, string | null], aussen: string): GeoSkizzeFigure {
  const p = dreieckAusWinkeln(al, be, 5, 0);
  const [A, B, C] = texte.map((t, i) => ({ t, w: dreiecksWinkel(texte)[i]! }));
  return skizze({
    punkte: [...p, punkt('V', 7.5, 0, false)],
    polygone: [{ punkte: ['A', 'B', 'C'], flaeche: true }],
    linien: [{ von: 'B', bis: 'V', art: 'strecke', name: null, stil: 'normal' }],
    winkel: [...[A!, B!, C!].filter((x) => x.t !== null).map((x) => x.w), { scheitel: 'B', schenkel1: 'V', schenkel2: 'C', beschriftung: aussen, recht: false }],
  });
}

function aussenwinkel(rand: RandomSource): ZwDraft {
  const al = rand.int(35, 80);
  const ga = rand.int(35, 80);
  const be = 180 - al - ga;
  const rueck = rand.bool();
  const aussen = al + ga;
  return {
    variant: rueck ? 'aussenwinkel-umkehr' : 'aussenwinkelsatz',
    params: { al, ga, rueck, einheit: '°' },
    prompt: rueck ? 'Berechne das Maß des Winkels γ. Nutze den Außenwinkel.' : 'Berechne das Maß des Außenwinkels ε.',
    figure: aussenFigur(al, be, [`${al}°`, null, rueck ? 'γ' : `${ga}°`], rueck ? `${aussen}°` : 'ε'),
    antwort: { art: 'zahl', wert: rueck ? ga : aussen },
    hint1: tip('Ein Außenwinkel und der Innenwinkel daneben sind Nebenwinkel.'),
    hint2: tip('Außenwinkelsatz: Der Außenwinkel ist so groß wie die beiden nicht anliegenden Innenwinkel zusammen.'),
    solution: rueck
      ? [schritt('Außenwinkelsatz:', `${aussen}° = ${al}° + \\gamma`), schritt('Also:', `\\gamma = ${aussen}° - ${al}° = ${ga}°`)]
      : [schritt('Außenwinkelsatz:', `\\varepsilon = ${al}° + ${ga}° = ${aussen}°`), schritt('Probe mit dem Innenwinkel β:', `180° - ${al}° - ${ga}° = ${be}°,\\quad 180° - ${be}° = ${aussen}°`)],
  };
}

function aussenNeben(rand: RandomSource): ZwDraft {
  const be = rand.int(35, 80);
  const al = rand.int(35, 80);
  const aussen = 180 - be;
  return {
    variant: 'aussenwinkel-nebenwinkel',
    params: { al, be, einheit: '°' },
    prompt: 'Berechne das Maß des Innenwinkels β.',
    figure: aussenFigur(al, be, [null, 'β', null], `${aussen}°`),
    antwort: { art: 'zahl', wert: be },
    hint1: tip('Der Außenwinkel und β liegen an einer Geraden nebeneinander.'),
    hint2: tip('Nebenwinkel ergeben zusammen 180°.'),
    solution: [schritt('Nebenwinkel:', `\\beta = 180° - ${aussen}° = ${be}°`), satz(`Der Winkel β misst ${be}°.`)],
  };
}

function gleichschenklig(rand: RandomSource): ZwDraft {
  const ba = rand.int(25, 80);
  const sp = 180 - 2 * ba;
  const aussen = rand.bool();
  return {
    variant: 'gleichschenkliges-dreieck',
    params: { ba, aussen, einheit: '°' },
    prompt: aussen
      ? `In einem gleichschenkligen Dreieck misst der Außenwinkel an einer Ecke der Basis ${180 - ba}°. Berechne das Maß des Winkels an der Spitze.`
      : `In einem gleichschenkligen Dreieck misst der Winkel an der Spitze ${sp}°. Berechne das Maß eines Basiswinkels.`,
    antwort: { art: 'zahl', wert: aussen ? sp : ba },
    hint1: tip('Im gleichschenkligen Dreieck sind die beiden Basiswinkel gleich groß.'),
    hint2: tip(aussen ? 'Bestimme zuerst den Basiswinkel als Nebenwinkel des Außenwinkels.' : 'Subtrahiere den Winkel an der Spitze von 180° und halbiere.'),
    solution: aussen
      ? [schritt('Basiswinkel als Nebenwinkel:', `180° - ${180 - ba}° = ${ba}°`), schritt('Winkel an der Spitze:', `180° - 2 \\cdot ${ba}° = ${sp}°`)]
      : [schritt('Beide Basiswinkel zusammen:', `180° - ${sp}° = ${2 * ba}°`), schritt('Halbieren:', `${2 * ba}° : 2 = ${ba}°`)],
  };
}

function bedingung(rand: RandomSource): ZwDraft {
  // α = x, β = k·x, γ gegeben; oder β = α + d.
  if (rand.bool()) {
    const k = rand.pick([2, 3, 4]);
    const x = rand.int(15, Math.floor(130 / (k + 1)));
    const ga = 180 - (k + 1) * x;
    return {
      variant: 'winkel-gleichung',
      params: { k, x, einheit: '°' },
      prompt: `In einem Dreieck ist γ = ${ga}°. Der Winkel β ist ${k === 2 ? 'doppelt' : k === 3 ? 'dreimal' : 'viermal'} so groß wie α. Berechne das Maß des Winkels α.`,
      antwort: { art: 'zahl', wert: x },
      hint1: tip('Setze x für das Maß von α. Drücke β mit x aus und nutze die Winkelsumme 180°.'),
      hint2: tip('Gleichung (Maße in Grad):', `x + ${k}x + ${ga} = 180`),
      solution: [schritt('Gleichung aufstellen:', `x + ${k}x + ${ga} = 180`), schritt('Zusammenfassen und umformen:', `${k + 1}x = ${180 - ga}`), schritt('Lösung:', `x = ${x}`), satz(`α misst ${x}°, β misst ${k * x}°.`)],
    };
  }
  const d = rand.int(2, 8) * 5;
  const x = rand.int(25, 60);
  const ga = 180 - 2 * x - d;
  if (ga < 20) return bedingung(rand);
  return {
    variant: 'winkel-gleichung',
    params: { d, x, einheit: '°' },
    prompt: `In einem Dreieck ist γ = ${ga}°. Der Winkel β ist um ${d}° größer als α. Berechne das Maß des Winkels α.`,
    antwort: { art: 'zahl', wert: x },
    hint1: tip('Setze x für das Maß von α. Drücke β mit x aus und nutze die Winkelsumme 180°.'),
    hint2: tip('Gleichung (Maße in Grad):', `x + (x + ${d}) + ${ga} = 180`),
    solution: [schritt('Gleichung aufstellen und zusammenfassen:', `2x + ${d + ga} = 180`), schritt('Umformen:', `2x = ${2 * x}`), schritt('Lösung:', `x = ${x}`), satz(`α misst ${x}°, β misst ${x + d}°.`)],
  };
}

export const det01 = m07('M07-DET-01', LB7.parallelverschiebung, [
  eine(determinante, dreieckVektoren),
  eine(dreieckPunkte, ansatz),
  eine(viereck, grundstueck),
]);
export const win01s7 = m07('M07-WIN-01', LB7.parallelverschiebung, [
  eine((rand) => parallelWinkel(rand, 'stufe'), (rand) => parallelWinkel(rand, 'wechsel')),
  eine((rand) => parallelWinkel(rand, 'ergaenzung'), winkelart),
  eine(parallelPruefen, dreieckParallele),
]);
export const win02s7 = m07('M07-WIN-02', LB7.parallelverschiebung, [
  eine(dreieckWinkel, viereckWinkel),
  eine(aussenwinkel, aussenNeben),
  eine(gleichschenklig, bedingung),
]);
