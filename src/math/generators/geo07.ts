// M06-GEO-04: Flächeninhalt von Drachenviereck und Raute (Jahrgangsstufe 6).
// LehrplanPLUS Realschule 6, Lernbereich 3 „Flächeninhalt ebener Figuren“.
//
// A = ½ · e · f mit den Diagonalen e = AC und f = BD (stehen senkrecht aufeinander).
// Stufe 1: Diagonalen e und f gegeben (Drachenviereck, Raute).
// Stufe 2: fehlende Diagonale (über den doppelten Flächeninhalt), nur relevante Größen
//          (Seitenlänge als Ablenker), Sachaufgaben.
// Stufe 3: Teilstrecken der Diagonalen (Drachenviereck mit AM ≠ MC; Raute mit halben Diagonalen),
//          Sachaufgabe mit Einheiten.
//
// Schräge Seiten (Ablenker) erhalten über Pythagoreische Tripel ganzzahlige Längen; sie werden
// nie berechnet. Das Produkt e · f ist stets gerade.

import type { GeneratorDefinition, GeneratorRequest, MathTask } from '../types';
import type { RandomSource } from '../random';
import { createRandom } from '../random';
import { mul } from '../rational';
import { levelOrThrow } from './helpers';
import type { Ang, GeoDraft } from './geoHelpers';
import { HALB_KATEX, R, TOPIC_M6_GEO, ang, angleiche, baueGeoAufgabe, einheitText, flaecheVon, gesamtSatz, halb, laengeVon, qk, qt, zt } from './geoHelpers';
import { drachenFigur } from './geoViereck';
import { PYTHAGORAS_TRIPEL } from './geoTripel';

const GENERATOR_ID = 'M06-GEO-04';

type Art = 'drachen' | 'raute';

const FORMEL = 'A = \\tfrac{1}{2} \\cdot e \\cdot f';

function strategie(art: Art): string {
  return `Der Flächeninhalt ${art === 'raute' ? 'einer Raute' : 'eines Drachenvierecks'} ist halb so groß wie das Produkt der beiden Diagonalen e und f. Die Diagonalen stehen senkrecht aufeinander (rechter Winkel im Schnittpunkt M).`;
}

/** Diagonalen e, f mit geradem Produkt. */
function diagonalen(rand: RandomSource, eMin = 4, eMax = 14, fMin = 4, fMax = 12): [number, number] {
  const e = rand.int(eMin, eMax);
  let f = rand.int(fMin, fMax);
  if (e % 2 === 1 && f % 2 === 1) f += f < fMax ? 1 : -1;
  return [e, f];
}

/** Lage des Diagonalenschnittpunkts beim Drachenviereck (m ≠ e/2, im Inneren). */
function drachenM(rand: RandomSource, e: number): number {
  const kandidaten: number[] = [];
  for (let m = 2; m <= e - 2; m++) {
    if (2 * m !== e) kandidaten.push(m);
  }
  return kandidaten.length > 0 ? rand.pick(kandidaten) : 1;
}

function vorwaerts(e: Ang, f: Ang): { A: Ang; step: { text: string; formula: string } } {
  const produkt = ang(mul(e.v, f.v), flaecheVon(e.u));
  const A = ang(halb(produkt.v), flaecheVon(e.u));
  return {
    A,
    step: {
      text: 'Der Flächeninhalt ist die Hälfte des Produkts der beiden Diagonalen:',
      formula: `A = ${HALB_KATEX} \\cdot ${qk(e)} \\cdot ${qk(f)} = ${HALB_KATEX} \\cdot ${qk(produkt)} = ${qk(A)}`,
    },
  };
}

function figur(art: Art, rand: RandomSource, e: number, f: number, optionen: Partial<Parameters<typeof drachenFigur>[0]> & { einheit: string }) {
  return drachenFigur({
    art, e, f, m: art === 'drachen' ? drachenM(rand, e) : e / 2, eMass: null, fMass: null, teile: null, seite: null, dreh: 0, ...optionen,
  });
}

function level1(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  const art: Art = rand.bool() ? 'drachen' : 'raute';
  const [e0, f0] = diagonalen(rand);
  const [e, f] = [ang(e0, 'cm'), ang(f0, 'cm')];
  const v = vorwaerts(e, f);
  return {
    variant: art === 'drachen' ? 'flaeche-drachenviereck' : 'flaeche-raute',
    params: { aufgabe: 'flaeche-diagonalen', art, e: e0, f: f0, einheit: 'cm', ziel: 'cm²' },
    prompt: `Von ${art === 'raute' ? 'einer Raute' : 'einem Drachenviereck'} sind die Diagonalen e und f angegeben. Berechne den Flächeninhalt. Gib das Ergebnis in ${einheitText('cm²')} an.`,
    promptFormula: `e = ${qk(e)}, \\quad f = ${qk(f)}`,
    figure: figur(art, rand, e0, f0, { einheit: 'cm', eMass: e, fMass: f }),
    ergebnis: v.A.v,
    hint1: { text: strategie(art), formula: FORMEL },
    hint2: { text: `Multipliziere die beiden Diagonalen ${qt(e)} und ${qt(f)} und halbiere das Produkt.`, formula: null },
    solution: [v.step, gesamtSatz(`Der Flächeninhalt beträgt ${zt(v.A.v)} cm².`)],
  };
}

const SACH = [
  { art: 'drachen', was: 'Ein Papierdrachen hat die Form eines Drachenvierecks', wen: 'des Drachens', u: 'cm', e: [50, 90], f: [40, 70] },
  { art: 'raute', was: 'Eine Fensterscheibe hat die Form einer Raute', wen: 'der Scheibe', u: 'dm', e: [8, 14], f: [6, 10] },
  { art: 'raute', was: 'Ein Pflasterstein hat die Form einer Raute', wen: 'des Pflastersteins', u: 'cm', e: [16, 30], f: [10, 20] },
  { art: 'drachen', was: 'Ein Beet hat die Form eines Drachenvierecks', wen: 'des Beets', u: 'm', e: [6, 12], f: [4, 8] },
] as const;

/** Halbe Diagonalen und Seite der Raute: Konstruktionshilfe mit weiteren ganzzahligen Seitenlängen. */
const RAUTEN: readonly (readonly [number, number, number])[] = [...PYTHAGORAS_TRIPEL, [15, 8, 17], [9, 12, 15], [12, 9, 15], [12, 16, 20], [16, 12, 20]];

function relevant(rand: RandomSource): GeoDraft {
  const [x, y, s] = rand.pick(RAUTEN);
  const [e0, f0] = [2 * x, 2 * y];
  const [e, f, seite] = [ang(e0, 'cm'), ang(f0, 'cm'), ang(s, 'cm')];
  const v = vorwaerts(e, f);
  return {
    variant: 'relevante-groessen',
    params: { aufgabe: 'relevante-groessen', art: 'raute', e: e0, f: f0, seite: s, einheit: 'cm', ziel: 'cm²' },
    prompt: 'Von einer Raute sind die beiden Diagonalen und die Seitenlänge a angegeben. Berechne den Flächeninhalt der Raute. Gib das Ergebnis in Quadratzentimetern (cm²) an.',
    promptFormula: `e = ${qk(e)}, \\quad f = ${qk(f)}, \\quad a = ${qk(seite)}`,
    figure: figur('raute', rand, e0, f0, { einheit: 'cm', eMass: e, fMass: f, seite }),
    ergebnis: v.A.v,
    hint1: { text: 'Für die Flächenformel brauchst du nur die beiden Diagonalen. Nicht jede angegebene Länge wird benötigt.', formula: FORMEL },
    hint2: { text: `Rechne mit den Diagonalen ${qt(e)} und ${qt(f)}. Die Seitenlänge a wird nicht gebraucht.`, formula: null },
    solution: [v.step, gesamtSatz(`Der Flächeninhalt der Raute beträgt ${zt(v.A.v)} cm².`)],
  };
}

function level2(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  const wahl = rand.pick(['diagonale-gesucht', 'relevante-groessen', 'sachaufgabe'] as const);
  if (wahl === 'relevante-groessen') return relevant(rand);
  if (wahl === 'sachaufgabe') {
    const k = rand.pick(SACH);
    const [e0, f0] = diagonalen(rand, k.e[0], k.e[1], k.f[0], k.f[1]);
    const [e, f] = [ang(e0, k.u), ang(f0, k.u)];
    const v = vorwaerts(e, f);
    return {
      variant: wahl,
      params: { aufgabe: 'sachaufgabe-diagonalen', art: k.art, e: e0, f: f0, einheit: k.u, ziel: flaecheVon(k.u) },
      prompt: `${k.was}. Die Diagonalen sind ${qt(e)} und ${qt(f)} lang. Berechne den Flächeninhalt ${k.wen}. Gib das Ergebnis in ${einheitText(flaecheVon(k.u))} an.`,
      promptFormula: null,
      figure: figur(k.art, rand, e0, f0, { einheit: k.u, eMass: e, fMass: f }),
      ergebnis: v.A.v,
      hint1: { text: strategie(k.art), formula: FORMEL },
      hint2: { text: 'Gesucht ist der Flächeninhalt. Du brauchst nur die beiden Diagonalen; beide haben dieselbe Maßeinheit.', formula: null },
      solution: [v.step, gesamtSatz(`Der Flächeninhalt beträgt ${zt(v.A.v)} ${flaecheVon(k.u)}.`)],
    };
  }
  const art: Art = rand.bool() ? 'drachen' : 'raute';
  const [e0, f0] = diagonalen(rand);
  const [e, f] = [ang(e0, 'cm'), ang(f0, 'cm')];
  const A = ang(halb(mul(e.v, f.v)), 'cm²');
  const doppelt = ang(mul(A.v, R(2)), 'cm²');
  const sucheE = rand.bool();
  const bekannt = sucheE ? f : e;
  const gesucht = sucheE ? e : f;
  const name = sucheE ? 'e' : 'f';
  const rest = sucheE ? 'f' : 'e';
  return {
    variant: wahl,
    params: { aufgabe: wahl, art, gesucht: name, bekannt: sucheE ? f0 : e0, flaeche: A.v, einheit: 'cm', ziel: 'cm' },
    prompt: `${art === 'raute' ? 'Eine Raute' : 'Ein Drachenviereck'} hat den Flächeninhalt A = ${qt(A)}. Die Diagonale ${rest} ist ${qt(bekannt)} lang. Bestimme die Länge der Diagonale ${name}. Gib das Ergebnis in ${einheitText('cm')} an.`,
    promptFormula: null,
    figure: figur(art, rand, e0, f0, { einheit: 'cm', eMass: sucheE ? 'gesucht' : e, fMass: sucheE ? f : 'gesucht' }),
    ergebnis: gesucht.v,
    hint1: { text: 'Der doppelte Flächeninhalt ist gleich dem Produkt der beiden Diagonalen. Die fehlende Diagonale findest du, indem du die Multiplikation umkehrst.', formula: FORMEL },
    hint2: { text: `Verdopple den Flächeninhalt ${qt(A)}. Mit welcher Zahl musst du ${zt(bekannt.v)} multiplizieren, um das Ergebnis zu erhalten?`, formula: null },
    solution: [
      { text: 'Der doppelte Flächeninhalt ist das Produkt der beiden Diagonalen:', formula: `2 \\cdot ${qk(A)} = ${qk(doppelt)}` },
      { text: 'Den doppelten Flächeninhalt durch die bekannte Diagonale teilen:', formula: `${name} = ${qk(doppelt)} : ${qk(bekannt)} = ${qk(gesucht)}` },
      gesamtSatz(`Die Diagonale ${name} ist ${zt(gesucht.v)} cm lang.`),
    ],
  };
}

function teilstreckenDrachen(rand: RandomSource): GeoDraft {
  const e0 = rand.int(6, 14);
  const m = drachenM(rand, e0);
  // Teilstrecken von f: BM und MD (gleich lang, da die Symmetrieachse e die Diagonale f halbiert).
  const bm = rand.int(2, 6);
  const [am, mc, bmA, mdA] = [ang(m, 'cm'), ang(e0 - m, 'cm'), ang(bm, 'cm'), ang(bm, 'cm')];
  const e = ang(e0, 'cm');
  const f = ang(2 * bm, 'cm');
  const v = vorwaerts(e, f);
  return {
    variant: 'teilstrecken-drachenviereck',
    params: { aufgabe: 'teilstrecken-drachenviereck', art: 'drachen', am: m, mc: e0 - m, bm, md: bm, einheit: 'cm', ziel: 'cm²' },
    prompt: 'Bei einem Drachenviereck schneiden sich die Diagonalen im Punkt M. Die Teilstrecken der Diagonalen sind angegeben. Berechne den Flächeninhalt des Drachenvierecks. Gib das Ergebnis in Quadratzentimetern (cm²) an.',
    promptFormula: `|\\overline{AM}| = ${qk(am)}, \\quad |\\overline{MC}| = ${qk(mc)}, \\quad |\\overline{BM}| = ${qk(bmA)}, \\quad |\\overline{MD}| = ${qk(mdA)}`,
    figure: drachenFigur({ art: 'drachen', e: e0, f: 2 * bm, m, einheit: 'cm', eMass: null, fMass: null, teile: { am, mc, bm: bmA, md: mdA }, seite: null, dreh: 0 }),
    ergebnis: v.A.v,
    hint1: { text: 'Die Diagonalen e und f bestehen jeweils aus zwei Teilstrecken. Setze die Teilstrecken zu den ganzen Diagonalen zusammen, bevor du die Flächenformel anwendest.', formula: FORMEL },
    hint2: { text: 'Die Länge der Diagonale e ist die Summe der Längen von AM und MC, die Länge der Diagonale f die Summe der Längen von BM und MD.', formula: null },
    solution: [
      { text: 'Die Diagonale e besteht aus den Teilstrecken AM und MC:', formula: `e = ${qk(am)} + ${qk(mc)} = ${qk(e)}` },
      { text: 'Die Diagonale f besteht aus den Teilstrecken BM und MD:', formula: `f = ${qk(bmA)} + ${qk(mdA)} = ${qk(f)}` },
      v.step,
      gesamtSatz(`Der Flächeninhalt des Drachenvierecks beträgt ${zt(v.A.v)} cm².`),
    ],
  };
}

function teilstreckenRaute(rand: RandomSource): GeoDraft {
  const x = rand.int(2, 8);
  const y = rand.int(2, 6);
  const [e0, f0] = [2 * x, 2 * y];
  const [am, bm] = [ang(x, 'cm'), ang(y, 'cm')];
  const [e, f] = [ang(e0, 'cm'), ang(f0, 'cm')];
  const v = vorwaerts(e, f);
  return {
    variant: 'teilstrecken-raute',
    params: { aufgabe: 'teilstrecken-raute', art: 'raute', am: x, bm: y, einheit: 'cm', ziel: 'cm²' },
    prompt: 'Bei einer Raute schneiden sich die Diagonalen im Punkt M. Von zwei Teilstrecken sind die Längen angegeben. Berechne den Flächeninhalt der Raute. Gib das Ergebnis in Quadratzentimetern (cm²) an.',
    promptFormula: `|\\overline{AM}| = ${qk(am)}, \\quad |\\overline{BM}| = ${qk(bm)}`,
    figure: drachenFigur({ art: 'raute', e: e0, f: f0, m: x, einheit: 'cm', eMass: null, fMass: null, teile: { am, mc: null, bm, md: null }, seite: null, dreh: 0 }),
    ergebnis: v.A.v,
    hint1: { text: 'In einer Raute halbieren sich die Diagonalen gegenseitig: Der Punkt M liegt jeweils in der Mitte von AC und von BD.', formula: FORMEL },
    hint2: { text: 'Die ganze Diagonale e ist doppelt so lang wie AM, die Diagonale f doppelt so lang wie BM.', formula: null },
    solution: [
      { text: 'Die Diagonalen einer Raute halbieren sich: e ist doppelt so lang wie AM.', formula: `e = 2 \\cdot ${qk(am)} = ${qk(e)}` },
      { text: 'Ebenso ist f doppelt so lang wie BM:', formula: `f = 2 \\cdot ${qk(bm)} = ${qk(f)}` },
      v.step,
      gesamtSatz(`Der Flächeninhalt der Raute beträgt ${zt(v.A.v)} cm².`),
    ],
  };
}

function sachEinheiten(rand: RandomSource): GeoDraft {
  const art: Art = rand.bool() ? 'drachen' : 'raute';
  const wahl = rand.pick([
    { eu: 'm', fu: 'dm', ziel: 'm²', e: [4, 6, 8], f: [20, 30, 40, 50] },
    { eu: 'dm', fu: 'cm', ziel: 'dm²', e: [6, 8, 10], f: [20, 30, 40, 60] },
    { eu: 'cm', fu: 'mm', ziel: 'cm²', e: [6, 8, 10], f: [20, 40, 60, 80] },
  ] as const);
  const e0 = rand.pick(wahl.e);
  const f0 = rand.pick(wahl.f);
  const [e, f] = [ang(e0, wahl.eu), ang(f0, wahl.fu)];
  const zielL = laengeVon(wahl.ziel);
  const el = angleiche(e, zielL, 'Die Diagonale e in die Einheit des Ergebnisses umrechnen:');
  const fl = angleiche(f, zielL, 'Die Diagonale f in die Einheit des Ergebnisses umrechnen:');
  const v = vorwaerts(el.wert, fl.wert);
  const num = (x: Ang): number => Number(x.v.n) / x.v.d;
  const [en, fn] = [num(el.wert), num(fl.wert)];
  return {
    variant: 'sachaufgabe-einheiten',
    params: { aufgabe: 'sachaufgabe-einheiten', art, e: e0, f: f0, eEinheit: wahl.eu, fEinheit: wahl.fu, einheit: zielL, ziel: wahl.ziel },
    prompt: `${art === 'raute' ? 'Eine Raute' : 'Ein Drachenviereck'} hat die Diagonalen e = ${qt(e)} und f = ${qt(f)}. Berechne den Flächeninhalt. Gib das Ergebnis in ${einheitText(wahl.ziel)} an.`,
    promptFormula: null,
    figure: drachenFigur({
      art, e: en, f: fn, m: art === 'drachen' ? Math.round((en / 3) * 1e6) / 1e6 : en / 2, einheit: zielL, eMass: e, fMass: f, teile: null, seite: null, dreh: 0,
    }),
    ergebnis: v.A.v,
    hint1: { text: 'Beide Diagonalen müssen in derselben Einheit stehen, bevor du multiplizierst. Wähle die Einheit, aus der die verlangte Flächeneinheit entsteht.', formula: FORMEL },
    hint2: { text: `Rechne zuerst beide Diagonalen in ${zielL} um. Berechne dann den Flächeninhalt mit der Formel.`, formula: null },
    solution: [...el.schritte, ...fl.schritte, v.step, gesamtSatz(`Der Flächeninhalt beträgt ${zt(v.A.v)} ${wahl.ziel}.`)],
  };
}

function level3(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const art = rand.pick(['teilstrecken-drachenviereck', 'teilstrecken-raute', 'sachaufgabe-einheiten'] as const);
  if (art === 'teilstrecken-drachenviereck') return teilstreckenDrachen(rand);
  if (art === 'teilstrecken-raute') return teilstreckenRaute(rand);
  return sachEinheiten(rand);
}

function generate(request: GeneratorRequest): MathTask {
  const level = levelOrThrow(request.level);
  const draft = level === 1 ? level1(request) : level === 2 ? level2(request) : level3(request);
  return baueGeoAufgabe(GENERATOR_ID, TOPIC_M6_GEO, 6, request, draft);
}

export const geo07: GeneratorDefinition = { generatorId: GENERATOR_ID, topicId: TOPIC_M6_GEO, grade: 6, generate };
