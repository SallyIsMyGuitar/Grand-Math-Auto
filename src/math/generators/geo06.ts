// M06-GEO-03: Flächeninhalt eines Trapezes (Jahrgangsstufe 6).
// LehrplanPLUS Realschule 6, Lernbereich 3 „Flächeninhalt ebener Figuren“.
//
// Bezeichnung: parallele Seiten a (unten) und c (oben), Höhe h; A = ½ · (a + c) · h.
// Stufe 1: A bei angegebenen parallelen Seiten und Höhe, auch rechtwinkliges Trapez.
// Stufe 2: fehlende Höhe oder fehlende parallele Seite (über den doppelten Flächeninhalt), Sachaufgaben.
// Stufe 3: Einheitenumrechnung, Seite aus einer Beziehung (c nur als Bezeichner), Umkehraufgabe mit Einheiten.
//
// Die Summe a + c wird stets zuerst gebildet; (a + c) · h ist gerade.

import type { GeneratorDefinition, GeneratorRequest, MathTask } from '../types';
import type { RandomSource } from '../random';
import { createRandom } from '../random';
import { add, mul } from '../rational';
import { levelOrThrow } from './helpers';
import type { Ang, GeoDraft } from './geoHelpers';
import { HALB_KATEX, R, TOPIC_M6_GEO, ang, angleiche, baueGeoAufgabe, einheitText, flaecheVon, gesamtSatz, halb, laengeVon, qk, qt, zt } from './geoHelpers';
import { trapezFigur } from './geoViereck';

const GENERATOR_ID = 'M06-GEO-03';

const FORMEL = 'A = \\tfrac{1}{2} \\cdot (a + c) \\cdot h';
const STRATEGIE =
  'Der Flächeninhalt eines Trapezes ist halb so groß wie das Produkt aus der Summe der beiden parallelen Seiten und der Höhe. Die Höhe steht senkrecht auf den parallelen Seiten (rechter Winkel).';

interface Maße {
  readonly a: number;
  readonly c: number;
  readonly h: number;
  readonly p: number;
}

/** a > c, (a + c) · h gerade; p: Versatz der oberen Seite (0 = rechtwinkliges Trapez). */
function trapezMasse(rand: RandomSource, art: 'beliebig' | 'recht', hMin = 3, hMax = 9): Maße {
  const c = rand.int(2, 8);
  const a = c + rand.int(2, 7);
  let h = rand.int(hMin, hMax);
  if ((a + c) % 2 === 1 && h % 2 === 1) {
    h += h < hMax ? 1 : -1;
  }
  const p = art === 'recht' ? 0 : rand.int(1, Math.max(1, a - c - 1));
  return { a, c, h, p };
}

function summe(a: Ang, c: Ang): { s: Ang; text: string } {
  const s = ang(add(a.v, c.v), a.u);
  return { s, text: `${qk(a)} + ${qk(c)} = ${qk(s)}` };
}

function vorwaerts(a: Ang, c: Ang, h: Ang): { A: Ang; steps: { text: string; formula: string | null }[] } {
  const s = summe(a, c);
  const produkt = ang(mul(s.s.v, h.v), flaecheVon(a.u));
  const A = ang(halb(produkt.v), flaecheVon(a.u));
  return {
    A,
    steps: [
      { text: 'Zuerst die Summe a + c der parallelen Seiten bilden:', formula: s.text },
      { text: 'Der Flächeninhalt ist die Hälfte des Produkts aus dieser Summe und der Höhe:', formula: `A = ${HALB_KATEX} \\cdot ${qk(s.s)} \\cdot ${qk(h)} = ${HALB_KATEX} \\cdot ${qk(produkt)} = ${qk(A)}` },
    ],
  };
}

function level1(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  const recht = rand.bool();
  const m = trapezMasse(rand, recht ? 'recht' : 'beliebig');
  const [a, c, h] = [ang(m.a, 'cm'), ang(m.c, 'cm'), ang(m.h, 'cm')];
  const v = vorwaerts(a, c, h);
  return {
    variant: recht ? 'flaeche-rechtwinklig' : 'flaeche-trapez',
    params: { aufgabe: 'flaeche-trapez', form: recht ? 'rechtwinklig' : 'allgemein', a: m.a, c: m.c, h: m.h, einheit: 'cm', ziel: 'cm²' },
    prompt: `Von einem Trapez sind die parallelen Seiten und die Höhe angegeben. Berechne den Flächeninhalt des Trapezes. Gib das Ergebnis in ${einheitText('cm²')} an.`,
    promptFormula: `a = ${qk(a)}, \\quad c = ${qk(c)}, \\quad h = ${qk(h)}`,
    figure: trapezFigur({ a: m.a, p: m.p, c: m.c, h: m.h, einheit: 'cm', aMass: a, cMass: c, hMass: h, schenkel: null, dreh: 0 }),
    ergebnis: v.A.v,
    hint1: { text: STRATEGIE, formula: FORMEL },
    hint2: { text: 'Addiere zuerst die beiden parallelen Seiten a und c. Multipliziere die Summe dann mit der Höhe und halbiere das Produkt.', formula: null },
    solution: [...v.steps, gesamtSatz(`Der Flächeninhalt des Trapezes beträgt ${zt(v.A.v)} cm².`)],
  };
}

const SACH = [
  { was: 'Ein Grundstück hat die Form eines Trapezes', wen: 'des Grundstücks', u: 'm', a: [20, 40], c: [10, 18], h: [8, 16] },
  { was: 'Ein Beet hat die Form eines Trapezes', wen: 'des Beets', u: 'm', a: [6, 10], c: [3, 5], h: [2, 6] },
  { was: 'Eine Tischplatte hat die Form eines Trapezes', wen: 'der Tischplatte', u: 'dm', a: [10, 14], c: [6, 8], h: [4, 8] },
  { was: 'Ein Dachfenster hat die Form eines Trapezes', wen: 'des Fensters', u: 'dm', a: [12, 16], c: [6, 10], h: [6, 10] },
] as const;

function level2(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  const art = rand.pick(['hoehe-gesucht', 'seite-gesucht', 'sachaufgabe'] as const);
  if (art === 'sachaufgabe') {
    const k = rand.pick(SACH);
    const a0 = rand.int(k.a[0], k.a[1]);
    const c0 = rand.int(k.c[0], Math.min(k.c[1], a0 - 2));
    let h0 = rand.int(k.h[0], k.h[1]);
    if ((a0 + c0) % 2 === 1 && h0 % 2 === 1) h0 += 1;
    const [a, c, h] = [ang(a0, k.u), ang(c0, k.u), ang(h0, k.u)];
    const v = vorwaerts(a, c, h);
    return {
      variant: art,
      params: { aufgabe: 'sachaufgabe-trapez', a: a0, c: c0, h: h0, einheit: k.u, ziel: flaecheVon(k.u) },
      prompt: `${k.was}. Die parallelen Seiten sind ${qt(a)} und ${qt(c)} lang, ihr Abstand beträgt ${qt(h)}. Berechne den Flächeninhalt ${k.wen}. Gib das Ergebnis in ${einheitText(flaecheVon(k.u))} an.`,
      promptFormula: null,
      figure: trapezFigur({ a: a0, p: Math.max(1, Math.floor((a0 - c0) / 2)), c: c0, h: h0, einheit: k.u, aMass: a, cMass: c, hMass: h, schenkel: null, dreh: 0 }),
      ergebnis: v.A.v,
      hint1: { text: STRATEGIE, formula: FORMEL },
      hint2: { text: 'Die beiden parallelen Seiten werden addiert, bevor mit dem Abstand multipliziert wird. Das Ergebnis halbierst du zuletzt.', formula: null },
      solution: [...v.steps, gesamtSatz(`Der Flächeninhalt beträgt ${zt(v.A.v)} ${flaecheVon(k.u)}.`)],
    };
  }
  const m = trapezMasse(rand, rand.bool() ? 'recht' : 'beliebig');
  const [a, c, h] = [ang(m.a, 'cm'), ang(m.c, 'cm'), ang(m.h, 'cm')];
  const A = ang(halb(mul(add(a.v, c.v), h.v)), 'cm²');
  const doppelt = ang(mul(A.v, R(2)), 'cm²');
  if (art === 'hoehe-gesucht') {
    const s = summe(a, c);
    return {
      variant: art,
      params: { aufgabe: art, a: m.a, c: m.c, flaeche: A.v, einheit: 'cm', ziel: 'cm' },
      prompt: `Ein Trapez hat den Flächeninhalt A = ${qt(A)}. Die parallelen Seiten sind ${qt(a)} und ${qt(c)} lang. Bestimme die Höhe des Trapezes. Gib das Ergebnis in ${einheitText('cm')} an.`,
      promptFormula: null,
      figure: trapezFigur({ a: m.a, p: m.p, c: m.c, h: m.h, einheit: 'cm', aMass: a, cMass: c, hMass: 'gesucht', schenkel: null, dreh: 0 }),
      ergebnis: h.v,
      hint1: { text: 'Der doppelte Flächeninhalt ist gleich der Summe der parallelen Seiten mal der Höhe. Die Höhe findest du, indem du diese Multiplikation umkehrst.', formula: FORMEL },
      hint2: { text: 'Bilde die Summe der beiden parallelen Seiten und verdopple den Flächeninhalt. Teile dann den doppelten Flächeninhalt durch die Summe.', formula: null },
      solution: [
        { text: 'Zuerst die Summe a + c der parallelen Seiten bilden:', formula: s.text },
        { text: 'Der doppelte Flächeninhalt ist das Produkt aus der Summe und der Höhe:', formula: `2 \\cdot ${qk(A)} = ${qk(doppelt)}` },
        { text: 'Den doppelten Flächeninhalt durch die Summe der parallelen Seiten teilen:', formula: `h = ${qk(doppelt)} : ${qk(s.s)} = ${qk(h)}` },
        gesamtSatz(`Die Höhe des Trapezes beträgt ${zt(h.v)} cm.`),
      ],
    };
  }
  // seite-gesucht: a oder c fehlt.
  const sucheA = rand.bool();
  const bekannt = sucheA ? c : a;
  const gesucht = sucheA ? a : c;
  const name = sucheA ? 'a' : 'c';
  const summeWert = ang(add(a.v, c.v), 'cm');
  return {
    variant: art,
    params: { aufgabe: art, gesucht: name, bekannt: sucheA ? m.c : m.a, h: m.h, flaeche: A.v, einheit: 'cm', ziel: 'cm' },
    prompt: `Ein Trapez hat den Flächeninhalt A = ${qt(A)} und die Höhe ${qt(h)}. Die parallele Seite ${sucheA ? 'c' : 'a'} ist ${qt(bekannt)} lang. Bestimme die Länge der parallelen Seite ${name}. Gib das Ergebnis in ${einheitText('cm')} an.`,
    promptFormula: null,
    figure: trapezFigur({
      a: m.a, p: m.p, c: m.c, h: m.h, einheit: 'cm',
      aMass: sucheA ? 'gesucht' : a, cMass: sucheA ? c : 'gesucht', hMass: h, schenkel: null, dreh: 0,
    }),
    ergebnis: gesucht.v,
    hint1: { text: 'Der doppelte Flächeninhalt geteilt durch die Höhe ergibt die Summe der beiden parallelen Seiten. Von dieser Summe ziehst du die bekannte Seite ab.', formula: FORMEL },
    hint2: { text: `Verdopple den Flächeninhalt und teile durch die Höhe ${qt(h)}. Subtrahiere dann die bekannte Seite ${qt(bekannt)}.`, formula: null },
    solution: [
      { text: 'Der doppelte Flächeninhalt ist das Produkt aus der Summe der parallelen Seiten und der Höhe:', formula: `2 \\cdot ${qk(A)} = ${qk(doppelt)}` },
      { text: 'Den doppelten Flächeninhalt durch die Höhe teilen ergibt die Summe a + c der parallelen Seiten:', formula: `${qk(doppelt)} : ${qk(h)} = ${qk(summeWert)}` },
      { text: `Die bekannte Seite abziehen:`, formula: `${name} = ${qk(summeWert)} - ${qk(bekannt)} = ${qk(gesucht)}` },
      gesamtSatz(`Die parallele Seite ${name} ist ${zt(gesucht.v)} cm lang.`),
    ],
  };
}

function einheiten(rand: RandomSource): GeoDraft {
  const wahl = rand.pick([
    { au: 'm', cu: 'm', hu: 'cm', ziel: 'm²', a: [6, 8, 10, 12], c: [2, 4, 5], h: [100, 200, 300, 400] },
    { au: 'dm', cu: 'cm', hu: 'cm', ziel: 'dm²', a: [8, 10, 12], c: [20, 40, 60], h: [20, 40, 60] },
    { au: 'cm', cu: 'cm', hu: 'dm', ziel: 'dm²', a: [30, 40, 50, 60], c: [10, 20, 25], h: [2, 4, 6] },
  ] as const);
  const a0 = rand.pick(wahl.a);
  const c0 = rand.pick(wahl.c);
  const h0 = rand.pick(wahl.h);
  const zielL = laengeVon(wahl.ziel);
  const [a, c, h] = [ang(a0, wahl.au), ang(c0, wahl.cu), ang(h0, wahl.hu)];
  const al = angleiche(a, zielL, 'Die Seite a in die Einheit des Ergebnisses umrechnen:');
  const cl = angleiche(c, zielL, 'Die Seite c in die Einheit des Ergebnisses umrechnen:');
  const hl = angleiche(h, zielL, 'Die Höhe in die Einheit des Ergebnisses umrechnen:');
  const v = vorwaerts(al.wert, cl.wert, hl.wert);
  const num = (x: Ang): number => Number(x.v.n) / x.v.d;
  const [an, cn, hn] = [num(al.wert), num(cl.wert), num(hl.wert)];
  if (cn >= an) {
    throw new Error('Trapez: c muss kleiner als a sein');
  }
  return {
    variant: 'einheiten-umrechnung',
    params: { aufgabe: 'einheiten-umrechnung', a: a0, c: c0, h: h0, aEinheit: wahl.au, cEinheit: wahl.cu, hEinheit: wahl.hu, einheit: zielL, ziel: wahl.ziel },
    prompt: `Von einem Trapez sind die parallelen Seiten und die Höhe angegeben. Berechne den Flächeninhalt des Trapezes. Gib das Ergebnis in ${einheitText(wahl.ziel)} an.`,
    promptFormula: `a = ${qk(a)}, \\quad c = ${qk(c)}, \\quad h = ${qk(h)}`,
    figure: trapezFigur({ a: an, p: Math.round(((an - cn) / 2) * 1e6) / 1e6, c: cn, h: hn, einheit: zielL, aMass: a, cMass: c, hMass: h, schenkel: null, dreh: 0 }),
    ergebnis: v.A.v,
    hint1: { text: 'Alle Längen müssen in derselben Einheit stehen, bevor du rechnest. Wähle dazu die Einheit, aus der die verlangte Flächeneinheit entsteht.', formula: null },
    hint2: { text: `Rechne zuerst alle Längen in ${zielL} um. Addiere dann a und c, multipliziere mit der Höhe und halbiere.`, formula: null },
    solution: [...al.schritte, ...cl.schritte, ...hl.schritte, ...v.steps, gesamtSatz(`Der Flächeninhalt des Trapezes beträgt ${zt(v.A.v)} ${wahl.ziel}.`)],
  };
}

/** c nur als Bezeichner: c ist um d kürzer bzw. halb so lang wie a. */
function beziehung(rand: RandomSource): GeoDraft {
  const halbSo = rand.bool();
  const c0 = rand.int(2, 8);
  const a0 = halbSo ? 2 * c0 : c0 + rand.int(2, 6);
  const diff = a0 - c0;
  let h0 = rand.int(3, 9);
  if ((a0 + c0) % 2 === 1 && h0 % 2 === 1) h0 += 1;
  const [a, c, h] = [ang(a0, 'cm'), ang(c0, 'cm'), ang(h0, 'cm')];
  const v = vorwaerts(a, c, h);
  const bez = halbSo
    ? `Die Seite c ist halb so lang wie die Seite a.`
    : `Die Seite c ist ${diff} cm kürzer als die Seite a.`;
  const schritt = halbSo
    ? { text: 'c ist halb so lang wie a:', formula: `c = ${qk(a)} : 2 = ${qk(c)}` }
    : { text: `c ist ${diff} cm kürzer als a:`, formula: `c = ${qk(a)} - ${qk(ang(diff, 'cm'))} = ${qk(c)}` };
  return {
    variant: 'seite-aus-beziehung',
    params: { aufgabe: 'seite-aus-beziehung', beziehung: halbSo ? 'halb' : 'differenz', a: a0, c: c0, h: h0, einheit: 'cm', ziel: 'cm²' },
    prompt: `Bei einem Trapez ist die parallele Seite a ${qt(a)} lang. ${bez} Die Höhe beträgt ${qt(h)}. Berechne den Flächeninhalt des Trapezes. Gib das Ergebnis in ${einheitText('cm²')} an.`,
    promptFormula: null,
    figure: trapezFigur({ a: a0, p: Math.max(1, Math.floor((a0 - c0) / 2)), c: c0, h: h0, einheit: 'cm', aMass: a, cMass: 'gesucht', hMass: h, schenkel: null, dreh: 0 }),
    ergebnis: v.A.v,
    hint1: { text: 'Bestimme zuerst die fehlende parallele Seite c aus der Beziehung zur Seite a. Erst danach lässt sich die Trapezformel anwenden.', formula: FORMEL },
    hint2: { text: 'Berechne zuerst die Länge von c. Addiere dann a und c, multipliziere mit der Höhe und halbiere das Produkt.', formula: null },
    solution: [schritt, ...v.steps, gesamtSatz(`Der Flächeninhalt des Trapezes beträgt ${zt(v.A.v)} cm².`)],
  };
}

function umkehrMitEinheiten(rand: RandomSource): GeoDraft {
  const c0 = rand.int(2, 6);
  const a0 = c0 + rand.int(2, 6);
  const h0 = rand.int(2, 9);
  if ((a0 + c0) % 2 === 1 && h0 % 2 === 1) {
    return umkehrMitEinheiten(rand);
  }
  const [a, c] = [ang(a0, 'dm'), ang(c0, 'dm')];
  const h = ang(h0, 'dm');
  const A = ang(halb(mul(add(a.v, c.v), h.v)), 'dm²');
  const Acm = ang(mul(A.v, R(100)), 'cm²');
  const doppelt = ang(mul(A.v, R(2)), 'dm²');
  const s = summe(a, c);
  const ergebnisCm = ang(mul(h.v, R(10)), 'cm');
  return {
    variant: 'umkehr-mit-einheiten',
    params: { aufgabe: 'umkehr-mit-einheiten', a: a0, c: c0, flaeche: Acm.v, flaechenEinheit: 'cm²', einheit: 'dm', ziel: 'cm' },
    prompt: `Ein Trapez hat den Flächeninhalt A = ${qt(Acm)}. Die parallelen Seiten sind ${qt(a)} und ${qt(c)} lang. Bestimme die Höhe des Trapezes. Gib das Ergebnis in ${einheitText('cm')} an.`,
    promptFormula: null,
    figure: trapezFigur({ a: a0, p: Math.max(1, Math.floor((a0 - c0) / 2)), c: c0, h: h0, einheit: 'dm', aMass: a, cMass: c, hMass: 'gesucht', schenkel: null, dreh: 0 }),
    ergebnis: ergebnisCm.v,
    hint1: { text: 'Rechne zuerst alles in dieselbe Einheit um, am besten den Flächeninhalt in Quadratdezimeter. Danach kehrst du die Trapezformel um: doppelter Flächeninhalt geteilt durch die Summe der parallelen Seiten.', formula: FORMEL },
    hint2: { text: 'Der Flächeninhalt in cm² wird in dm² umgerechnet (Faktor 100 zwischen benachbarten Flächeneinheiten). Die gesuchte Höhe musst du am Ende in cm angeben.', formula: null },
    solution: [
      { text: 'Den Flächeninhalt in Quadratdezimeter umrechnen:', formula: `${qk(Acm)} = (${zt(Acm.v)} : 100)\\ \\text{dm}^{2} = ${qk(A)}` },
      { text: 'Zuerst die Summe a + c der parallelen Seiten bilden:', formula: s.text },
      { text: 'Der doppelte Flächeninhalt ist das Produkt aus der Summe und der Höhe:', formula: `2 \\cdot ${qk(A)} = ${qk(doppelt)}` },
      { text: 'Den doppelten Flächeninhalt durch die Summe teilen:', formula: `h = ${qk(doppelt)} : ${qk(s.s)} = ${qk(h)}` },
      { text: 'Die Höhe in Zentimeter umrechnen:', formula: `${qk(h)} = ${zt(h.v)} \\cdot 10\\ \\text{cm} = ${qk(ergebnisCm)}` },
      gesamtSatz(`Die Höhe des Trapezes beträgt ${zt(ergebnisCm.v)} cm.`),
    ],
  };
}

function level3(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const art = rand.pick(['einheiten-umrechnung', 'seite-aus-beziehung', 'umkehr-mit-einheiten'] as const);
  if (art === 'einheiten-umrechnung') return einheiten(rand);
  if (art === 'seite-aus-beziehung') return beziehung(rand);
  return umkehrMitEinheiten(rand);
}

function generate(request: GeneratorRequest): MathTask {
  const level = levelOrThrow(request.level);
  const draft = level === 1 ? level1(request) : level === 2 ? level2(request) : level3(request);
  return baueGeoAufgabe(GENERATOR_ID, TOPIC_M6_GEO, 6, request, draft);
}

export const geo06: GeneratorDefinition = { generatorId: GENERATOR_ID, topicId: TOPIC_M6_GEO, grade: 6, generate };
