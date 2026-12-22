// M06-GEO-05: Zusammengesetzte Flächen (Jahrgangsstufe 6).
// LehrplanPLUS Realschule 6, Lernbereich 3 „Flächeninhalt ebener Figuren“.
//
// Zerlegung in Rechteck, Dreieck, Parallelogramm und Trapez; Teilflächen A_1, A_2, (A_3) werden
// berechnet und addiert bzw. (Aussparung) subtrahiert.
// Stufe 1: Rechteck + Dreieck, Rechteck + Parallelogramm (alle Maße angegeben).
// Stufe 2: Rechteck + Trapez, Parallelogramm + Dreieck, fehlendes Teilmaß aus einem Gesamtmaß.
// Stufe 3: drei Teilfiguren, Aussparung (Dreieck), Giebelwand mit Einheiten.
//
// Alle Teilflächen liegen überlappungsfrei im Inneren der Gesamtfigur; Aussparungen vollständig darin.

import type { GeneratorDefinition, GeneratorRequest, MathTask } from '../types';
import type { RandomSource } from '../random';
import { createRandom } from '../random';
import { add, mul, sub } from '../rational';
import type { EbeneFigur } from '../types';
import type { Vec } from '../geometry';
import { FigurBuilder } from '../geometry';
import { levelOrThrow } from './helpers';
import type { Ang, GeoDraft } from './geoHelpers';
import { HALB_KATEX, TOPIC_M6_GEO, ang, angleiche, baueGeoAufgabe, einheitText, flaecheVon, gesamtSatz, halb, qk, zt } from './geoHelpers';
import { drehe, kante, startPolygon } from './geoFiguren';

const GENERATOR_ID = 'M06-GEO-05';

const HINWEIS_ZERLEGEN =
  'Zerlege die Figur in Teilflächen, deren Flächeninhalt du berechnen kannst (Rechteck, Dreieck, Parallelogramm, Trapez). Berechne jede Teilfläche einzeln und addiere die Ergebnisse.';

/** Flächeninhalt-Zeile „A_i = … = …“. */
function teil(i: number, text: string, glieder: string, wert: Ang): { text: string; formula: string } {
  return { text, formula: `A_{${i}} = ${glieder} = ${qk(wert)}` };
}

const flaeche = (x: Ang, y: Ang): Ang => ang(mul(x.v, y.v), flaecheVon(x.u));
const dreieck = (g: Ang, h: Ang): Ang => ang(halb(mul(g.v, h.v)), flaecheVon(g.u));

type Aufsatz = 'dreieck' | 'trapez';

interface HausMasse {
  readonly w: number;
  readonly h1: number;
  readonly h2: number;
  /** Dreieck: Spitze bei x = p; Trapez: obere Seite c mit Randabständen t1 (rechts) und t2 (links). */
  readonly p: number;
  readonly c: number;
}

/**
 * „Haus“: Rechteck A B C D (w × h1) mit Dreieck (E über DC) bzw. Trapez (E, F über DC).
 * Die Figur wird in 90°-Schritten gedreht. Maße: Breite, Wandhöhe, Dachhöhe (und obere Seite beim Trapez).
 */
function hausFigur(art: Aufsatz, m: HausMasse, einheit: string, dreh: number, wert: { w: Ang; h1: Ang; h2: Ang; c?: Ang }): EbeneFigur {
  const rohPunkte: Vec[] =
    art === 'dreieck'
      ? [[0, 0], [m.w, 0], [m.w, m.h1], [m.p, m.h1 + m.h2], [0, m.h1]]
      : [[0, 0], [m.w, 0], [m.w, m.h1], [m.p + m.c, m.h1 + m.h2], [m.p, m.h1 + m.h2], [0, m.h1]];
  const punkte = drehe(rohPunkte, dreh);
  const namen = art === 'dreieck' ? ['A', 'B', 'C', 'E', 'D'] : ['A', 'B', 'C', 'E', 'F', 'D'];
  const b = startPolygon(einheit, punkte, namen);
  b.strecke('D', 'C', 'hilfslinie');
  b.flaeche(['A', 'B', 'C', 'D'], 'teil', 'A_1');
  b.flaeche(art === 'dreieck' ? ['D', 'C', 'E'] : ['D', 'C', 'E', 'F'], 'teil', 'A_2');
  kante(b, 'A', 'B', '', wert.w);
  kante(b, 'B', 'C', '', wert.h1);
  if (art === 'trapez' && wert.c) {
    kante(b, 'F', 'E', '', wert.c);
  }
  const fuss = b.hoehe('D', 'C', art === 'dreieck' ? 'E' : 'F', 'H');
  kante(b, art === 'dreieck' ? 'E' : 'F', fuss, '', wert.h2, { platz: 'links' });
  return b.build();
}

function haus(art: Aufsatz, rand: RandomSource): GeoDraft {
  const w = art === 'dreieck' ? rand.int(4, 12) : rand.int(6, 12);
  const h1 = rand.int(3, 9);
  let h2 = rand.int(2, 7);
  if (art === 'dreieck') {
    if (w % 2 === 1 && h2 % 2 === 1) h2 += 1;
  }
  const t1 = art === 'trapez' ? rand.int(1, 2) : 0;
  const t2 = art === 'trapez' ? rand.int(1, 2) : 0;
  const c = art === 'trapez' ? w - t1 - t2 : 0;
  if (art === 'trapez' && (w + c) % 2 === 1 && h2 % 2 === 1) h2 += 1;
  const p = art === 'dreieck' ? rand.int(1, w - 1) : t2;
  const dreh = rand.int(0, 3);
  const [W, H1, H2] = [ang(w, 'cm'), ang(h1, 'cm'), ang(h2, 'cm')];
  const C = art === 'trapez' ? ang(c, 'cm') : undefined;
  const a1 = flaeche(W, H1);
  const a2 = art === 'dreieck' ? dreieck(W, H2) : ang(halb(mul(add(W.v, (C as Ang).v), H2.v)), 'cm²');
  const gesamt = ang(add(a1.v, a2.v), 'cm²');
  const zweiteZeile =
    art === 'dreieck'
      ? teil(2, 'Flächeninhalt des Dreiecks:', `${HALB_KATEX} \\cdot ${qk(W)} \\cdot ${qk(H2)}`, a2)
      : teil(2, 'Flächeninhalt des Trapezes:', `${HALB_KATEX} \\cdot (${qk(W)} + ${qk(C as Ang)}) \\cdot ${qk(H2)}`, a2);
  return {
    variant: art === 'dreieck' ? 'rechteck-dreieck' : 'rechteck-trapez',
    params: { aufgabe: art === 'dreieck' ? 'rechteck-dreieck' : 'rechteck-trapez', breite: w, wandhoehe: h1, aufsatzhoehe: h2, drehung: dreh, einheit: 'cm', ziel: 'cm²' },
    prompt: `Die Figur besteht aus einem Rechteck und ${art === 'dreieck' ? 'einem Dreieck' : 'einem Trapez'}. Alle Maße sind in Zentimetern angegeben. Berechne den Flächeninhalt der gesamten Figur. Gib das Ergebnis in ${einheitText('cm²')} an.`,
    promptFormula: null,
    figure: hausFigur(art, { w, h1, h2, p, c }, 'cm', dreh, { w: W, h1: H1, h2: H2, c: C }),
    ergebnis: gesamt.v,
    hint1: { text: HINWEIS_ZERLEGEN, formula: null },
    hint2: {
      text: `Die erste Teilfläche ist ein Rechteck. Die zweite Teilfläche ist ${art === 'dreieck' ? 'ein Dreieck: Seine Grundseite ist die Strecke DC, die gemeinsame Seite mit dem Rechteck' : 'ein Trapez: Seine parallelen Seiten sind die Strecke DC (gemeinsame Seite mit dem Rechteck) und die Strecke FE'}.`,
      formula: null,
    },
    solution: [
      teil(1, 'Flächeninhalt des Rechtecks:', `${qk(W)} \\cdot ${qk(H1)}`, a1),
      zweiteZeile,
      { text: 'Teilflächen addieren:', formula: `A = ${qk(a1)} + ${qk(a2)} = ${qk(gesamt)}` },
      gesamtSatz(`Der Flächeninhalt der Figur beträgt ${zt(gesamt.v)} cm².`),
    ],
  };
}

/** Rechteck + Parallelogramm (rechts angesetzt). */
function rechteckParallelogramm(rand: RandomSource): GeoDraft {
  const w = rand.int(4, 10);
  const h1 = rand.int(3, 8);
  const u = rand.int(2, 6);
  const v = rand.int(1, h1 - 1);
  const dreh = rand.int(0, 3);
  const [W, H1, U] = [ang(w, 'cm'), ang(h1, 'cm'), ang(u, 'cm')];
  const roh: Vec[] = [[0, 0], [w, 0], [w + u, v], [w + u, v + h1], [w, h1], [0, h1]];
  const b = startPolygon('cm', drehe(roh, dreh), ['A', 'B', 'E', 'F', 'C', 'D']);
  b.strecke('B', 'C', 'hilfslinie');
  b.flaeche(['A', 'B', 'C', 'D'], 'teil', 'A_1');
  b.flaeche(['B', 'E', 'F', 'C'], 'teil', 'A_2');
  kante(b, 'A', 'B', '', W);
  kante(b, 'A', 'D', '', H1, { platz: 'aussen' });
  const fuss = b.hoehe('B', 'C', 'F', 'H');
  kante(b, 'F', fuss, '', U, { platz: 'aussen' });
  const figur = b.build();
  const a1 = flaeche(W, H1);
  const a2 = flaeche(H1, U);
  const gesamt = ang(add(a1.v, a2.v), 'cm²');
  return {
    variant: 'rechteck-parallelogramm',
    params: { aufgabe: 'rechteck-parallelogramm', breite: w, hoehe: h1, versatz: v, abstand: u, drehung: dreh, einheit: 'cm', ziel: 'cm²' },
    prompt: `Die Figur besteht aus einem Rechteck und einem Parallelogramm. Alle Maße sind in Zentimetern angegeben. Berechne den Flächeninhalt der gesamten Figur. Gib das Ergebnis in ${einheitText('cm²')} an.`,
    promptFormula: null,
    figure: figur,
    ergebnis: gesamt.v,
    hint1: { text: HINWEIS_ZERLEGEN, formula: null },
    hint2: { text: 'Die Teilfläche A₂ ist ein Parallelogramm. Seine Grundseite ist die Strecke BC, die gemeinsame Seite mit dem Rechteck A₁. Die zugehörige Höhe steht senkrecht auf BC und ist angegeben.', formula: null },
    solution: [
      teil(1, 'Flächeninhalt des Rechtecks:', `${qk(W)} \\cdot ${qk(H1)}`, a1),
      teil(2, 'Flächeninhalt des Parallelogramms (Grundseite und zugehörige Höhe):', `${qk(H1)} \\cdot ${qk(U)}`, a2),
      { text: 'Teilflächen addieren:', formula: `A = ${qk(a1)} + ${qk(a2)} = ${qk(gesamt)}` },
      gesamtSatz(`Der Flächeninhalt der Figur beträgt ${zt(gesamt.v)} cm².`),
    ],
  };
}

function level1(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  return rand.bool() ? haus('dreieck', rand) : rechteckParallelogramm(rand);
}

/** Parallelogramm (Grundseite g, Versatz s, Höhe h) mit aufgesetztem Dreieck über der oberen Seite. */
function parallelogrammDreieck(rand: RandomSource): GeoDraft {
  const g = rand.int(4, 10);
  const h = rand.int(3, 7);
  const s = rand.int(1, Math.min(4, g - 1));
  let h2 = rand.int(2, 6);
  if (g % 2 === 1 && h2 % 2 === 1) h2 += 1;
  const x = s + rand.int(1, g - 1);
  const dreh = rand.int(0, 3);
  const [G, H, H2] = [ang(g, 'cm'), ang(h, 'cm'), ang(h2, 'cm')];
  const roh: Vec[] = [[0, 0], [g, 0], [g + s, h], [x, h + h2], [s, h]];
  const b = startPolygon('cm', drehe(roh, dreh), ['A', 'B', 'C', 'E', 'D']);
  b.strecke('D', 'C', 'hilfslinie');
  b.flaeche(['A', 'B', 'C', 'D'], 'teil', 'A_1');
  b.flaeche(['D', 'C', 'E'], 'teil', 'A_2');
  kante(b, 'A', 'B', '', G);
  const f1 = b.hoehe('A', 'B', 'D', 'H');
  kante(b, 'D', f1, '', H, { platz: 'links' });
  const f2 = b.hoehe('D', 'C', 'E', 'K');
  kante(b, 'E', f2, '', H2, { platz: 'rechts' });
  const figur = b.build();
  const a1 = flaeche(G, H);
  const a2 = dreieck(G, H2);
  const gesamt = ang(add(a1.v, a2.v), 'cm²');
  return {
    variant: 'parallelogramm-dreieck',
    params: { aufgabe: 'parallelogramm-dreieck', grundseite: g, hoehe: h, versatz: s, dachhoehe: h2, drehung: dreh, einheit: 'cm', ziel: 'cm²' },
    prompt: `Die Figur besteht aus einem Parallelogramm und einem Dreieck. Alle Maße sind in Zentimetern angegeben. Berechne den Flächeninhalt der gesamten Figur. Gib das Ergebnis in ${einheitText('cm²')} an.`,
    promptFormula: null,
    figure: figur,
    ergebnis: gesamt.v,
    hint1: { text: HINWEIS_ZERLEGEN, formula: null },
    hint2: { text: 'Die Seite DC des Parallelogramms A₁ ist genauso lang wie die Grundseite AB. Sie ist zugleich die Grundseite des Dreiecks A₂.', formula: null },
    solution: [
      teil(1, 'Flächeninhalt des Parallelogramms:', `${qk(G)} \\cdot ${qk(H)}`, a1),
      teil(2, 'Flächeninhalt des Dreiecks (Grundseite gleich lang wie die Grundseite des Parallelogramms):', `${HALB_KATEX} \\cdot ${qk(G)} \\cdot ${qk(H2)}`, a2),
      { text: 'Teilflächen addieren:', formula: `A = ${qk(a1)} + ${qk(a2)} = ${qk(gesamt)}` },
      gesamtSatz(`Der Flächeninhalt der Figur beträgt ${zt(gesamt.v)} cm².`),
    ],
  };
}

/** Haus mit rechtwinkligem Dach: Wandhöhe und Gesamthöhe sind angegeben, die Dachhöhe ist zu bestimmen. */
function teilmass(rand: RandomSource): GeoDraft {
  const w = rand.int(4, 12);
  const h1 = rand.int(3, 8);
  let h2 = rand.int(2, 6);
  if (w % 2 === 1 && h2 % 2 === 1) h2 += 1;
  const gesamtHoehe = h1 + h2;
  const dreh = rand.int(0, 3);
  const [W, H1, HG, H2] = [ang(w, 'cm'), ang(h1, 'cm'), ang(gesamtHoehe, 'cm'), ang(h2, 'cm')];
  const roh: Vec[] = [[0, 0], [w, 0], [w, h1], [0, gesamtHoehe], [0, h1]];
  const b = startPolygon('cm', drehe(roh, dreh), ['A', 'B', 'C', 'E', 'D']);
  b.strecke('D', 'C', 'hilfslinie');
  b.flaeche(['A', 'B', 'C', 'D'], 'teil', 'A_1');
  b.flaeche(['D', 'C', 'E'], 'teil', 'A_2');
  b.rechterWinkel('D', 'C', 'E');
  kante(b, 'A', 'B', '', W);
  kante(b, 'B', 'C', '', H1);
  kante(b, 'A', 'E', '', HG, { platz: 'aussen' });
  const figur = b.build();
  const a1 = flaeche(W, H1);
  const a2 = dreieck(W, H2);
  const gesamt = ang(add(a1.v, a2.v), 'cm²');
  return {
    variant: 'teilmass-erschliessen',
    params: { aufgabe: 'teilmass-erschliessen', breite: w, wandhoehe: h1, gesamthoehe: gesamtHoehe, drehung: dreh, einheit: 'cm', ziel: 'cm²' },
    prompt: `Die Figur besteht aus einem Rechteck und einem rechtwinkligen Dreieck. Vom Rechteck ABCD sind die Seitenlängen angegeben. Die gesamte Strecke von A nach E ist ${zt(HG.v)} cm lang. Berechne den Flächeninhalt der gesamten Figur. Gib das Ergebnis in ${einheitText('cm²')} an.`,
    promptFormula: null,
    figure: figur,
    ergebnis: gesamt.v,
    hint1: { text: 'Die Länge der Dreiecksseite von D nach E ist nicht angegeben. Sie ist der Unterschied zwischen der gesamten Strecke von A nach E und der Rechteckseite von A nach D.', formula: null },
    hint2: { text: 'Bestimme zuerst die Länge der Strecke von D nach E. Sie ist die Höhe des rechtwinkligen Dreiecks. Berechne dann die Flächeninhalte von Rechteck und Dreieck und addiere sie.', formula: null },
    solution: [
      { text: 'Höhe des Dreiecks (Strecke von D nach E) bestimmen:', formula: `h = ${qk(HG)} - ${qk(H1)} = ${qk(H2)}` },
      teil(1, 'Flächeninhalt des Rechtecks:', `${qk(W)} \\cdot ${qk(H1)}`, a1),
      teil(2, 'Flächeninhalt des Dreiecks:', `${HALB_KATEX} \\cdot ${qk(W)} \\cdot ${qk(H2)}`, a2),
      { text: 'Teilflächen addieren:', formula: `A = ${qk(a1)} + ${qk(a2)} = ${qk(gesamt)}` },
      gesamtSatz(`Der Flächeninhalt der Figur beträgt ${zt(gesamt.v)} cm².`),
    ],
  };
}

function level2(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  const art = rand.pick(['rechteck-trapez', 'parallelogramm-dreieck', 'teilmass-erschliessen'] as const);
  if (art === 'rechteck-trapez') return haus('trapez', rand);
  if (art === 'parallelogramm-dreieck') return parallelogrammDreieck(rand);
  return teilmass(rand);
}

/** Trapez aus Rechteck und zwei rechtwinkligen Dreiecken. */
function dreiTeilfiguren(rand: RandomSource): GeoDraft {
  const u1 = rand.int(2, 6);
  const u2 = rand.int(2, 6);
  const w = rand.int(3, 9);
  const h = 2 * rand.int(2, 4);
  const dreh = rand.int(0, 3);
  const [U1, U2, W, H] = [ang(u1, 'cm'), ang(u2, 'cm'), ang(w, 'cm'), ang(h, 'cm')];
  const roh: Vec[] = [[0, 0], [u1, 0], [u1 + w, 0], [u1 + w + u2, 0], [u1 + w, h], [u1, h]];
  const b = startPolygon('cm', drehe(roh, dreh), ['A', 'E', 'F', 'B', 'C', 'D']);
  b.strecke('E', 'D', 'hilfslinie');
  b.strecke('F', 'C', 'hilfslinie');
  b.flaeche(['A', 'E', 'D'], 'teil', 'A_1');
  b.flaeche(['E', 'F', 'C', 'D'], 'teil', 'A_2');
  b.flaeche(['F', 'B', 'C'], 'teil', 'A_3');
  b.rechterWinkel('E', 'F', 'D');
  b.rechterWinkel('F', 'B', 'C');
  kante(b, 'A', 'E', '', U1);
  kante(b, 'E', 'F', '', W);
  kante(b, 'F', 'B', '', U2);
  kante(b, 'E', 'D', '', H, { platz: 'links' });
  const figur = b.build();
  const a1 = dreieck(U1, H);
  const a2 = flaeche(W, H);
  const a3 = dreieck(U2, H);
  const gesamt = ang(add(add(a1.v, a2.v), a3.v), 'cm²');
  return {
    variant: 'drei-teilfiguren',
    params: { aufgabe: 'drei-teilfiguren', links: u1, mitte: w, rechts: u2, hoehe: h, drehung: dreh, einheit: 'cm', ziel: 'cm²' },
    prompt: `Die Figur besteht aus einem Rechteck und zwei rechtwinkligen Dreiecken. Alle Maße sind in Zentimetern angegeben. Berechne den Flächeninhalt der gesamten Figur. Gib das Ergebnis in ${einheitText('cm²')} an.`,
    promptFormula: null,
    figure: figur,
    ergebnis: gesamt.v,
    hint1: { text: HINWEIS_ZERLEGEN, formula: null },
    hint2: { text: 'Alle drei Teilfiguren haben dieselbe Höhe. Bei den beiden Dreiecken A₁ und A₃ liegen die Grundseiten AE und FB auf der Strecke AB; die Höhe steht senkrecht dazu.', formula: null },
    solution: [
      teil(1, 'Flächeninhalt des Dreiecks A₁ (Grundseite AE):', `${HALB_KATEX} \\cdot ${qk(U1)} \\cdot ${qk(H)}`, a1),
      teil(2, 'Flächeninhalt des Rechtecks:', `${qk(W)} \\cdot ${qk(H)}`, a2),
      teil(3, 'Flächeninhalt des Dreiecks A₃ (Grundseite FB):', `${HALB_KATEX} \\cdot ${qk(U2)} \\cdot ${qk(H)}`, a3),
      { text: 'Teilflächen addieren:', formula: `A = ${qk(a1)} + ${qk(a2)} + ${qk(a3)} = ${qk(gesamt)}` },
      gesamtSatz(`Der Flächeninhalt der Figur beträgt ${zt(gesamt.v)} cm².`),
    ],
  };
}

/** Rechteck mit dreieckiger Aussparung im Inneren. */
function aussparung(rand: RandomSource): GeoDraft {
  const W0 = rand.int(8, 14);
  const H0 = rand.int(7, 11);
  const g = rand.int(2, W0 - 4);
  let t = rand.int(2, H0 - 4);
  if (g % 2 === 1 && t % 2 === 1) t += t < H0 - 4 ? 1 : -1;
  const x1 = rand.int(1, W0 - g - 1);
  const y1 = rand.int(1, H0 - t - 1);
  const px = x1 + rand.int(0, g);
  const dreh = rand.int(0, 3);
  const [W, H, G, T] = [ang(W0, 'cm'), ang(H0, 'cm'), ang(g, 'cm'), ang(t, 'cm')];
  const roh: Vec[] = [[0, 0], [W0, 0], [W0, H0], [0, H0], [x1, y1], [x1 + g, y1], [px, y1 + t]];
  const ps = drehe(roh, dreh);
  const b = new FigurBuilder('cm');
  ['A', 'B', 'C', 'D', 'E', 'F', 'G'].forEach((n, i) => b.punkt(n, (ps[i] as Vec)[0], (ps[i] as Vec)[1], n < 'E'));
  b.flaeche(['A', 'B', 'C', 'D'], 'figur');
  b.flaeche(['E', 'F', 'G'], 'aussparung', null);
  kante(b, 'A', 'B', '', W);
  kante(b, 'B', 'C', '', H);
  kante(b, 'E', 'F', '', G, { platz: 'aussen' });
  const fuss = b.hoehe('E', 'F', 'G', 'K');
  kante(b, 'G', fuss, '', T, { platz: 'rechts' });
  const figur = b.build();
  const a1 = flaeche(W, H);
  const a2 = dreieck(G, T);
  const rest = ang(sub(a1.v, a2.v), 'cm²');
  return {
    variant: 'aussparung-dreieck',
    params: { aufgabe: 'aussparung-dreieck', breite: W0, hoehe: H0, grundseite: g, dreieckshoehe: t, drehung: dreh, einheit: 'cm', ziel: 'cm²' },
    prompt: `Aus einer rechteckigen Platte wurde ein dreieckiges Stück herausgeschnitten (schraffiert). Alle Maße sind in Zentimetern angegeben. Berechne den Flächeninhalt der restlichen Platte. Gib das Ergebnis in ${einheitText('cm²')} an.`,
    promptFormula: null,
    figure: figur,
    ergebnis: rest.v,
    hint1: { text: 'Die Fläche der Platte ohne Aussparung ergibt sich, wenn du vom Flächeninhalt des ganzen Rechtecks den Flächeninhalt der Aussparung abziehst.', formula: null },
    hint2: { text: 'Berechne die Flächeninhalte von Rechteck und Dreieck getrennt. Das Dreieck wird abgezogen, nicht addiert.', formula: null },
    solution: [
      teil(1, 'Flächeninhalt des gesamten Rechtecks:', `${qk(W)} \\cdot ${qk(H)}`, a1),
      teil(2, 'Flächeninhalt der dreieckigen Aussparung:', `${HALB_KATEX} \\cdot ${qk(G)} \\cdot ${qk(T)}`, a2),
      { text: 'Den Flächeninhalt der Aussparung abziehen:', formula: `A = ${qk(a1)} - ${qk(a2)} = ${qk(rest)}` },
      gesamtSatz(`Der Flächeninhalt der Platte beträgt ${zt(rest.v)} cm².`),
    ],
  };
}

/** Giebelwand: Rechteck (m) mit dreieckigem Giebel, dessen Höhe in dm angegeben ist; Ergebnis in m². */
function giebelwand(rand: RandomSource): GeoDraft {
  const w0 = 2 * rand.int(3, 6);
  const h1 = rand.int(3, 6);
  const h2dm = rand.pick([20, 25, 30, 35, 40]);
  // Der Giebel zeigt immer nach oben.
  const dreh = 0;
  const [W, H1, H2] = [ang(w0, 'm'), ang(h1, 'm'), ang(h2dm, 'dm')];
  const hl = angleiche(H2, 'm', 'Die Giebelhöhe in Meter umrechnen:');
  const a1 = flaeche(W, H1);
  const a2 = dreieck(W, hl.wert);
  const gesamt = ang(add(a1.v, a2.v), 'm²');
  const hn = Number(hl.wert.v.n) / hl.wert.v.d;
  const p = Math.round(w0 / 2);
  const roh: Vec[] = [[0, 0], [w0, 0], [w0, h1], [p, h1 + hn], [0, h1]];
  const b = startPolygon('m', drehe(roh, dreh), ['A', 'B', 'C', 'E', 'D']);
  b.strecke('D', 'C', 'hilfslinie');
  b.flaeche(['A', 'B', 'C', 'D'], 'teil', 'A_1');
  b.flaeche(['D', 'C', 'E'], 'teil', 'A_2');
  kante(b, 'A', 'B', '', W);
  kante(b, 'B', 'C', '', H1);
  const fuss = b.hoehe('D', 'C', 'E', 'H');
  kante(b, 'E', fuss, '', H2, { platz: 'links' });
  const figur = b.build();
  return {
    variant: 'giebelwand-einheiten',
    params: { aufgabe: 'giebelwand-einheiten', breite: w0, wandhoehe: h1, giebelhoehe: h2dm, drehung: dreh, einheit: 'm', ziel: 'm²' },
    prompt: `Die Giebelwand eines Hauses besteht aus einem Rechteck und einem Dreieck. Breite und Höhe des Rechtecks sind in Metern, die Höhe des Dreiecks ist in Dezimetern angegeben. Berechne den Flächeninhalt der gesamten Wand. Gib das Ergebnis in ${einheitText('m²')} an.`,
    promptFormula: null,
    figure: figur,
    ergebnis: gesamt.v,
    hint1: { text: 'Alle Längen müssen in derselben Einheit stehen. Rechne die Höhe des Dreiecks zuerst in Meter um. Zerlege dann die Wand in Rechteck und Dreieck.', formula: null },
    hint2: { text: 'Rechne die Höhe des Dreiecks in Meter um. Berechne dann die beiden Teilflächen und addiere sie.', formula: null },
    solution: [
      ...hl.schritte,
      teil(1, 'Flächeninhalt des Rechtecks:', `${qk(W)} \\cdot ${qk(H1)}`, a1),
      teil(2, 'Flächeninhalt des Dreiecks:', `${HALB_KATEX} \\cdot ${qk(W)} \\cdot ${qk(hl.wert)}`, a2),
      { text: 'Teilflächen addieren:', formula: `A = ${qk(a1)} + ${qk(a2)} = ${qk(gesamt)}` },
      gesamtSatz(`Der Flächeninhalt der Wand beträgt ${zt(gesamt.v)} m².`),
    ],
  };
}

function level3(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const art = rand.pick(['drei-teilfiguren', 'aussparung-dreieck', 'giebelwand-einheiten'] as const);
  if (art === 'drei-teilfiguren') return dreiTeilfiguren(rand);
  if (art === 'aussparung-dreieck') return aussparung(rand);
  return giebelwand(rand);
}

function generate(request: GeneratorRequest): MathTask {
  const level = levelOrThrow(request.level);
  const draft = level === 1 ? level1(request) : level === 2 ? level2(request) : level3(request);
  return baueGeoAufgabe(GENERATOR_ID, TOPIC_M6_GEO, 6, request, draft);
}

export const geo08: GeneratorDefinition = { generatorId: GENERATOR_ID, topicId: TOPIC_M6_GEO, grade: 6, generate };
