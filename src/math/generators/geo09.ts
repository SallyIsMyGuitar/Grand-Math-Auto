// M06-GEO-06: Oberflächeninhalt von Würfel und Quader (Jahrgangsstufe 6).
// LehrplanPLUS Realschule 6, Lernbereich 3 (Formelzeichen O ist freigegeben).
//
// O = 6 · a² (Würfel), O = 2 · (a · b + a · c + b · c) (Quader).
// Stufe 1: Würfel- und Quaderschrägbild mit allen Kantenlängen.
// Stufe 2: Körpernetze (alle Netze sind faltbar, Prüfung in geometry.ts), Quader mit Dezimalmaßen.
// Stufe 3: Sachaufgabe (Verpackung), Umrechnung der Flächeneinheit, Netz mit gemischten Einheiten.
//
// Kein Volumen. Die Kantenlängen eines Quaders sind paarweise verschieden.

import type { GeneratorDefinition, GeneratorRequest, MathTask } from '../types';
import type { RandomSource } from '../random';
import { createRandom } from '../random';
import { add, mul } from '../rational';
import { levelOrThrow } from './helpers';
import type { Ang, GeoDraft } from './geoHelpers';
import { R, TOPIC_M6_GEO, ang, angleiche, baueGeoAufgabe, einheitText, flaecheVon, gesamtSatz, laengeVon, qk, qt, zt } from './geoHelpers';
import type { NetzParameter } from './geoFiguren';
import { netzFigur, schraegbildFigur } from './geoFiguren';

const GENERATOR_ID = 'M06-GEO-06';

const HINT_QUADER =
  'Ein Quader wird von sechs Rechtecken begrenzt. Je zwei gegenüberliegende Rechtecke sind gleich groß: zwei mit a · b, zwei mit a · c und zwei mit b · c.';
const FORMEL_WUERFEL = 'O = 6 \\cdot a^{2}';
const FORMEL_QUADER = 'O = 2 \\cdot (a \\cdot b + a \\cdot c + b \\cdot c)';

/** Drei paarweise verschiedene Kantenlängen in zufälliger Reihenfolge. */
function dreiKanten(rand: RandomSource, min: number, max: number, schritt = 1): [number, number, number] {
  const werte: number[] = [];
  for (let v = min; v <= max; v += schritt) werte.push(v);
  const gewaehlt: number[] = [];
  while (gewaehlt.length < 3) {
    const kandidat = rand.pick(werte);
    if (!gewaehlt.includes(kandidat)) gewaehlt.push(kandidat);
  }
  return gewaehlt as [number, number, number];
}

function quadSchritte(a: Ang, b: Ang, c: Ang): { O: Ang; steps: { text: string; formula: string | null }[] } {
  const u = a.u;
  const [fab, fac, fbc] = [mul(a.v, b.v), mul(a.v, c.v), mul(b.v, c.v)];
  const summe = ang(add(add(fab, fac), fbc), flaecheVon(u));
  const O = ang(mul(summe.v, R(2)), flaecheVon(u));
  const [ab, ac, bc] = [ang(fab, flaecheVon(u)), ang(fac, flaecheVon(u)), ang(fbc, flaecheVon(u))];
  return {
    O,
    steps: [
      {
        text: 'Die drei verschiedenen Rechtecke berechnen und addieren, danach verdoppeln (je zwei Rechtecke sind gleich groß):',
        formula: `O = 2 \\cdot (${qk(a)} \\cdot ${qk(b)} + ${qk(a)} \\cdot ${qk(c)} + ${qk(b)} \\cdot ${qk(c)}) = 2 \\cdot (${qk(ab)} + ${qk(ac)} + ${qk(bc)}) = 2 \\cdot ${qk(summe)} = ${qk(O)}`,
      },
    ],
  };
}

function wuerfelSchritte(a: Ang): { O: Ang; steps: { text: string; formula: string | null }[] } {
  const qu = ang(mul(a.v, a.v), flaecheVon(a.u));
  const O = ang(mul(qu.v, R(6)), flaecheVon(a.u));
  return {
    O,
    steps: [
      {
        text: 'Ein Würfel hat sechs gleich große quadratische Flächen:',
        formula: `O = 6 \\cdot ${qk(a)} \\cdot ${qk(a)} = 6 \\cdot ${qk(qu)} = ${qk(O)}`,
      },
    ],
  };
}

function level1(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  if (rand.bool()) {
    const a = ang(rand.int(2, 12), 'cm');
    const v = wuerfelSchritte(a);
    return {
      variant: 'wuerfel-schraegbild',
      params: { aufgabe: 'wuerfel-oberflaeche', kante: Number(a.v.n), einheit: 'cm', ziel: 'cm²' },
      prompt: `Ein Würfel hat die Kantenlänge a = ${qt(a)}. Berechne den Oberflächeninhalt des Würfels. Gib das Ergebnis in ${einheitText('cm²')} an.`,
      promptFormula: null,
      figure: schraegbildFigur(a, null, null),
      ergebnis: v.O.v,
      hint1: { text: 'Die Oberfläche eines Würfels besteht aus sechs gleich großen Quadraten. Berechne zuerst den Flächeninhalt eines Quadrats.', formula: FORMEL_WUERFEL },
      hint2: { text: `Ein Quadrat mit der Seitenlänge ${qt(a)} hat den Flächeninhalt a · a. Multipliziere ihn mit 6.`, formula: null },
      solution: [...v.steps, gesamtSatz(`Der Oberflächeninhalt des Würfels beträgt ${zt(v.O.v)} cm².`)],
    };
  }
  const [a0, b0, c0] = dreiKanten(rand, 2, 9);
  const [a, b, c] = [ang(a0, 'cm'), ang(b0, 'cm'), ang(c0, 'cm')];
  const v = quadSchritte(a, b, c);
  return {
    variant: 'quader-schraegbild',
    params: { aufgabe: 'quader-oberflaeche', a: a0, b: b0, c: c0, einheit: 'cm', ziel: 'cm²' },
    prompt: `Ein Quader hat die Kantenlängen a = ${qt(a)}, b = ${qt(b)} und c = ${qt(c)}. Berechne den Oberflächeninhalt des Quaders. Gib das Ergebnis in ${einheitText('cm²')} an.`,
    promptFormula: null,
    figure: schraegbildFigur(a, b, c),
    ergebnis: v.O.v,
    hint1: { text: HINT_QUADER, formula: FORMEL_QUADER },
    hint2: { text: 'Berechne die Flächeninhalte der drei verschiedenen Rechtecke, addiere sie und verdopple die Summe.', formula: null },
    solution: [...v.steps, gesamtSatz(`Der Oberflächeninhalt des Quaders beträgt ${zt(v.O.v)} cm².`)],
  };
}

function zufallsNetz(rand: RandomSource, koerper: 'wuerfel' | 'quader'): NetzParameter {
  return { koerper, gurtelBeginntMitA: rand.bool(), oben: rand.int(0, 3), unten: rand.int(0, 3), quer: rand.bool() };
}

function netz(rand: RandomSource, koerper: 'wuerfel' | 'quader', dezimal = false): GeoDraft {
  const p = zufallsNetz(rand, koerper);
  if (koerper === 'wuerfel') {
    const a = ang(rand.int(2, 12), 'cm');
    const v = wuerfelSchritte(a);
    return {
      variant: 'netz-wuerfel',
      params: { aufgabe: 'netz-wuerfel', kante: Number(a.v.n), netz: `${p.gurtelBeginntMitA}-${p.oben}-${p.unten}-${p.quer}`, einheit: 'cm', ziel: 'cm²' },
      prompt: `Das Netz zeigt einen Würfel mit der Kantenlänge a. Berechne den Oberflächeninhalt des Würfels. Gib das Ergebnis in ${einheitText('cm²')} an.`,
      promptFormula: `a = ${qk(a)}`,
      figure: netzFigur('cm', a, a, a, p),
      ergebnis: v.O.v,
      hint1: { text: 'Das Netz besteht aus sechs gleich großen Quadraten. Die Oberfläche ist die Summe der Flächeninhalte aller sechs Quadrate.', formula: FORMEL_WUERFEL },
      hint2: { text: `Ein Quadrat hat die Seitenlänge ${qt(a)}. Berechne seinen Flächeninhalt und multipliziere mit 6.`, formula: null },
      solution: [...v.steps, gesamtSatz(`Der Oberflächeninhalt des Würfels beträgt ${zt(v.O.v)} cm².`)],
    };
  }
  let a0: number, b0: number, c0: number;
  if (dezimal) {
    [a0, b0, c0] = dreiKanten(rand, 2, 8);
    a0 += 0.5;
  } else {
    [a0, b0, c0] = dreiKanten(rand, 2, 9);
  }
  const [a, b, c] = [ang(a0, 'cm'), ang(b0, 'cm'), ang(c0, 'cm')];
  const v = quadSchritte(a, b, c);
  return {
    variant: dezimal ? 'quader-dezimal' : 'netz-quader',
    params: { aufgabe: dezimal ? 'quader-dezimal' : 'netz-quader', a: a0, b: b0, c: c0, netz: `${p.gurtelBeginntMitA}-${p.oben}-${p.unten}-${p.quer}`, einheit: 'cm', ziel: 'cm²' },
    prompt: `Das Netz gehört zu einem Quader mit den Kantenlängen a, b und c. Berechne den Oberflächeninhalt des Quaders. Gib das Ergebnis in ${einheitText('cm²')} an.`,
    promptFormula: `a = ${qk(a)}, \\quad b = ${qk(b)}, \\quad c = ${qk(c)}`,
    figure: netzFigur('cm', a, b, c, p),
    ergebnis: v.O.v,
    hint1: { text: `Das Netz besteht aus sechs Rechtecken. ${HINT_QUADER}`, formula: FORMEL_QUADER },
    hint2: { text: 'Berechne die Flächeninhalte der drei verschiedenen Rechtecke, addiere sie und verdopple die Summe.', formula: null },
    solution: [...v.steps, gesamtSatz(`Der Oberflächeninhalt des Quaders beträgt ${zt(v.O.v)} cm².`)],
  };
}

function level2(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  const art = rand.pick(['netz-quader', 'netz-wuerfel', 'quader-dezimal'] as const);
  if (art === 'netz-wuerfel') return netz(rand, 'wuerfel');
  return netz(rand, 'quader', art === 'quader-dezimal');
}

const KARTON = [
  { was: 'Ein Geschenkkarton hat die Form eines Quaders', name: 'Der Geschenkkarton', u: 'cm', k: [10, 40] },
  { was: 'Eine Schachtel hat die Form eines Quaders', name: 'Die Schachtel', u: 'cm', k: [8, 30] },
  { was: 'Eine Kiste hat die Form eines Quaders', name: 'Die Kiste', u: 'dm', k: [3, 12] },
] as const;

function karton(rand: RandomSource): GeoDraft {
  const k = rand.pick(KARTON);
  const [a0, b0, c0] = dreiKanten(rand, k.k[0], k.k[1], 2);
  const [a, b, c] = [ang(a0, k.u), ang(b0, k.u), ang(c0, k.u)];
  const v = quadSchritte(a, b, c);
  return {
    variant: 'karton-sachaufgabe',
    params: { aufgabe: 'karton-sachaufgabe', a: a0, b: b0, c: c0, einheit: k.u, ziel: flaecheVon(k.u) },
    prompt: `${k.was} mit den Kantenlängen ${qt(a)}, ${qt(b)} und ${qt(c)}. ${k.name} wird ohne Überlappung vollständig mit Papier beklebt. Wie groß ist der Flächeninhalt des benötigten Papiers? Gib das Ergebnis in ${einheitText(flaecheVon(k.u))} an.`,
    promptFormula: null,
    figure: schraegbildFigur(a, b, c),
    ergebnis: v.O.v,
    hint1: { text: `Gesucht ist die gesamte Oberfläche des Quaders. ${HINT_QUADER}`, formula: FORMEL_QUADER },
    hint2: { text: 'Berechne die drei verschiedenen Rechtecke, addiere ihre Flächeninhalte und verdopple die Summe. Die Maßeinheit ist eine Flächeneinheit.', formula: null },
    solution: [...v.steps, gesamtSatz(`Es werden ${zt(v.O.v)} ${flaecheVon(k.u)} Papier benötigt.`)],
  };
}

function wuerfelUmrechnung(rand: RandomSource): GeoDraft {
  const wahl = rand.pick([
    { au: 'dm', ziel: 'cm²', k: [2, 3, 4, 5, 6] },
    { au: 'cm', ziel: 'dm²', k: [10, 20, 30, 40, 50] },
    { au: 'm', ziel: 'dm²', k: [2, 3, 4, 5] },
  ] as const);
  const a = ang(rand.pick(wahl.k), wahl.au);
  const zielL = laengeVon(wahl.ziel);
  const al = angleiche(a, zielL, 'Die Kantenlänge in die Einheit des Ergebnisses umrechnen:');
  const v = wuerfelSchritte(al.wert);
  return {
    variant: 'wuerfel-umrechnung',
    params: { aufgabe: 'wuerfel-umrechnung', kante: Number(a.v.n), kantenEinheit: wahl.au, einheit: zielL, ziel: wahl.ziel },
    prompt: `Ein Würfel hat die Kantenlänge a = ${qt(a)}. Berechne den Oberflächeninhalt des Würfels. Gib das Ergebnis in ${einheitText(wahl.ziel)} an.`,
    promptFormula: null,
    figure: schraegbildFigur(a, null, null),
    ergebnis: v.O.v,
    hint1: { text: 'Rechne die Kantenlänge zuerst in die Längeneinheit um, aus der die verlangte Flächeneinheit entsteht. Danach gilt die Formel für den Würfel.', formula: FORMEL_WUERFEL },
    hint2: { text: `Wandle die Kantenlänge in ${zielL} um und berechne damit die Oberfläche. Ein Quadrat mit der Seitenlänge a hat den Flächeninhalt a · a.`, formula: null },
    solution: [...al.schritte, ...v.steps, gesamtSatz(`Der Oberflächeninhalt des Würfels beträgt ${zt(v.O.v)} ${wahl.ziel}.`)],
  };
}

function netzEinheiten(rand: RandomSource): GeoDraft {
  const [a0, c0] = dreiKanten(rand, 2, 6);
  const b1 = rand.pick([10, 15, 25, 35, 45, 55]);
  const [a, b, c] = [ang(a0, 'dm'), ang(b1, 'cm'), ang(c0, 'dm')];
  const zielL = 'cm';
  const al = angleiche(a, zielL, 'Die Kante a in die Einheit des Ergebnisses umrechnen:');
  const bl = angleiche(b, zielL, 'Die Kante b in die Einheit des Ergebnisses umrechnen:');
  const cl = angleiche(c, zielL, 'Die Kante c in die Einheit des Ergebnisses umrechnen:');
  const v = quadSchritte(al.wert, bl.wert, cl.wert);
  const p = zufallsNetz(rand, 'quader');
  return {
    variant: 'quader-netz-einheiten',
    params: { aufgabe: 'quader-netz-einheiten', a: a0, b: b1, c: c0, aEinheit: 'dm', bEinheit: 'cm', cEinheit: 'dm', einheit: zielL, ziel: 'cm²' },
    prompt: `Das Netz gehört zu einem Quader. Die Kantenlängen sind in verschiedenen Einheiten angegeben. Berechne den Oberflächeninhalt des Quaders. Gib das Ergebnis in ${einheitText('cm²')} an.`,
    promptFormula: `a = ${qk(a)}, \\quad b = ${qk(b)}, \\quad c = ${qk(c)}`,
    figure: netzFigur(zielL, a, b, c, p),
    ergebnis: v.O.v,
    hint1: { text: 'Alle Kantenlängen müssen in derselben Einheit stehen, bevor du rechnest. Wähle die Einheit, aus der die verlangte Flächeneinheit entsteht.', formula: FORMEL_QUADER },
    hint2: { text: `Rechne zuerst alle Kantenlängen in ${zielL} um. Berechne dann die drei verschiedenen Rechtecke, addiere sie und verdopple die Summe.`, formula: null },
    solution: [...al.schritte, ...cl.schritte, ...v.steps, gesamtSatz(`Der Oberflächeninhalt des Quaders beträgt ${zt(v.O.v)} cm².`)],
  };
}

function level3(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const art = rand.pick(['karton-sachaufgabe', 'wuerfel-umrechnung', 'quader-netz-einheiten'] as const);
  if (art === 'karton-sachaufgabe') return karton(rand);
  if (art === 'wuerfel-umrechnung') return wuerfelUmrechnung(rand);
  return netzEinheiten(rand);
}

function generate(request: GeneratorRequest): MathTask {
  const level = levelOrThrow(request.level);
  const draft = level === 1 ? level1(request) : level === 2 ? level2(request) : level3(request);
  return baueGeoAufgabe(GENERATOR_ID, TOPIC_M6_GEO, 6, request, draft);
}

export const geo09: GeneratorDefinition = { generatorId: GENERATOR_ID, topicId: TOPIC_M6_GEO, grade: 6, generate };
