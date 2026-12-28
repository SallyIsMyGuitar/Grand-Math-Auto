// M05-GEO-02: Flächeninhalt von Rechteck und Quadrat (Jahrgangsstufe 5).
// LehrplanPLUS Realschule 5, Lernbereich 5 „Umfang und Flächeninhalt ebener Figuren“.
//
// Stufe 1: A = a · b und A = a · a mit Seitenlängen in cm.
// Stufe 2: fehlende Seite aus Flächeninhalt und anderer Seite (Umkehraufgabe), Zusammenhang
//          zwischen Seitenlängen und Flächeninhalt (eine Seite vervielfachen), Sachaufgaben.
// Stufe 3: Seitenlängen in verschiedenen Einheiten, Umrechnung des Flächeninhalts in eine
//          vorgegebene Einheit, Fliesen im Zimmer (Flächeninhalt durch Flächeninhalt).
//
// Keine Quadratwurzel: eine Quadratseite wird nie aus dem Flächeninhalt bestimmt.

import type { GeneratorDefinition, GeneratorRequest, MathTask } from '../types';
import type { RandomSource } from '../random';
import { createRandom } from '../random';
import { convertQuantity, unitIntoText } from '../units';
import { mul } from '../rational';
import { levelOrThrow } from './helpers';
import type { Ang, GeoDraft } from './geoHelpers';
import { D, R, TOPIC_M5_GEO, ang, baueGeoAufgabe, einheitText, flaecheVon, gesamtSatz, qk, qt, umrechnungsSchritt, zt } from './geoHelpers';
import { rechteckFigur } from './geoFiguren';

const GENERATOR_ID = 'M05-GEO-02';

const HINT_PRODUKT =
  'Der Flächeninhalt eines Rechtecks ist das Produkt seiner beiden Seitenlängen. Beim Multiplizieren der Maßeinheiten entsteht eine Flächeneinheit, zum Beispiel cm · cm = cm².';

function flaeche(a: Ang, b: Ang, u: string): { A: Ang; kette: string } {
  const wert = mul(a.v, b.v);
  const A = ang(wert, flaecheVon(u));
  return { A, kette: `${qk(a)} \\cdot ${qk(b)} = ${qk(A)}` };
}

function level1(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  if (rand.bool()) {
    const a = rand.int(2, 15);
    let b = rand.int(2, 15);
    if (b === a) {
      b = a === 15 ? 14 : a + 1;
    }
    const [A, B] = [ang(a, 'cm'), ang(b, 'cm')];
    const f = flaeche(A, B, 'cm');
    return {
      variant: 'rechteck-flaeche',
      params: { aufgabe: 'rechteck-flaeche', a, b, einheit: 'cm', ziel: 'cm²' },
      prompt: `Ein Rechteck hat die Seitenlängen a = ${qt(A)} und b = ${qt(B)}. Berechne den Flächeninhalt des Rechtecks. Gib das Ergebnis in ${einheitText('cm²')} an.`,
      promptFormula: null,
      figure: rechteckFigur(A, B),
      ergebnis: f.A.v,
      hint1: { text: HINT_PRODUKT, formula: 'A = a \\cdot b' },
      hint2: { text: `Multipliziere die Seitenlängen ${qt(A)} und ${qt(B)} miteinander, auch die Maßeinheiten.`, formula: null },
      solution: [
        { text: 'Der Flächeninhalt ist das Produkt der beiden Seitenlängen:', formula: `A = ${f.kette}` },
        gesamtSatz(`Der Flächeninhalt des Rechtecks beträgt ${a * b} cm².`),
      ],
    };
  }
  const a = rand.int(2, 15);
  const A = ang(a, 'cm');
  const f = flaeche(A, A, 'cm');
  return {
    variant: 'quadrat-flaeche',
    params: { aufgabe: 'quadrat-flaeche', a, einheit: 'cm', ziel: 'cm²' },
    prompt: `Ein Quadrat hat die Seitenlänge a = ${qt(A)}. Berechne den Flächeninhalt des Quadrats. Gib das Ergebnis in ${einheitText('cm²')} an.`,
    promptFormula: null,
    figure: rechteckFigur(A, null),
    ergebnis: f.A.v,
    hint1: {
      text: 'Ein Quadrat ist ein Rechteck mit vier gleich langen Seiten. Der Flächeninhalt ist das Produkt aus der Seitenlänge mit sich selbst.',
      formula: 'A = a \\cdot a',
    },
    hint2: { text: `Multipliziere die Seitenlänge ${qt(A)} mit sich selbst.`, formula: null },
    solution: [
      { text: 'Beide Seitenlängen des Quadrats sind gleich:', formula: `A = ${f.kette}` },
      gesamtSatz(`Der Flächeninhalt des Quadrats beträgt ${a * a} cm².`),
    ],
  };
}

const SACH_KONTEXTE = [
  { satz: (a: string, b: string) => `Das rechteckige Wohnzimmer ist ${a} lang und ${b} breit. Berechne den Flächeninhalt des Fußbodens.`, u: 'm', aMin: 3, aMax: 8, bMin: 3, bMax: 6 },
  { satz: (a: string, b: string) => `Das rechteckige Gemüsebeet ist ${a} lang und ${b} breit. Berechne den Flächeninhalt des Beets.`, u: 'm', aMin: 2, aMax: 8, bMin: 1, bMax: 4 },
  { satz: (a: string, b: string) => `Der rechteckige Schulhof ist ${a} lang und ${b} breit. Berechne den Flächeninhalt des Schulhofs.`, u: 'm', aMin: 30, aMax: 60, bMin: 20, bMax: 40 },
  { satz: (a: string, b: string) => `Die rechteckige Pinnwand ist ${a} breit und ${b} hoch. Berechne den Flächeninhalt der Pinnwand.`, u: 'cm', aMin: 60, aMax: 120, bMin: 40, bMax: 90 },
] as const;

function level2(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  const art = rand.pick(['rechteck-seite-gesucht', 'seite-vervielfacht', 'sachaufgabe-flaeche'] as const);
  if (art === 'rechteck-seite-gesucht') {
    const a = rand.int(2, 15);
    const b = rand.int(2, 15) + (rand.int(0, 2) === 0 && a % 2 === 0 ? 0.5 : 0);
    const [A, B] = [ang(a, 'cm'), ang(b, 'cm')];
    const f = flaeche(A, B, 'cm');
    return {
      variant: art,
      params: { aufgabe: art, a, flaeche: f.A.v, einheit: 'cm', ziel: 'cm' },
      prompt: `Ein Rechteck hat den Flächeninhalt A = ${qt(f.A)}. Die Seite a ist ${qt(A)} lang. Bestimme die Länge der Seite b. Gib das Ergebnis in ${einheitText('cm')} an.`,
      promptFormula: null,
      figure: rechteckFigur(A, B, { hGesucht: true }),
      ergebnis: D(b),
      hint1: { text: 'Der Flächeninhalt eines Rechtecks ist das Produkt seiner Seitenlängen. Eine fehlende Seite findest du, indem du die Multiplikation umkehrst.', formula: 'A = a \\cdot b' },
      hint2: { text: `Mit welcher Zahl musst du ${zt(A.v)} multiplizieren, um ${zt(f.A.v)} zu erhalten? Die gesuchte Länge hat die Maßeinheit cm.`, formula: null },
      solution: [
        { text: 'Die Multiplikation wird umgekehrt: Der Flächeninhalt wird durch die bekannte Seite geteilt.', formula: `b = ${qk(f.A)} : ${qk(A)} = ${qk(ang(b, 'cm'))}` },
        gesamtSatz(`Die Seite b ist ${zt(D(b))} cm lang.`),
      ],
    };
  }
  if (art === 'seite-vervielfacht') {
    const a = rand.int(2, 9);
    const b = rand.int(2, 9);
    const k = rand.pick([2, 3, 4] as const);
    const alleSeite = rand.bool();
    const [A, B] = [ang(a, 'cm'), ang(b, 'cm')];
    const neu = ang(k * (alleSeite ? a : b), 'cm');
    const f = alleSeite ? flaeche(neu, B, 'cm') : flaeche(A, neu, 'cm');
    const seite = alleSeite ? 'a' : 'b';
    const wort = k === 2 ? 'verdoppelt' : k === 3 ? 'verdreifacht' : 'vervierfacht';
    return {
      variant: art,
      params: { aufgabe: art, a, b, faktor: k, seite, einheit: 'cm', ziel: 'cm²' },
      prompt: `Ein Rechteck hat die Seitenlängen a = ${qt(A)} und b = ${qt(B)}. Die Seite ${seite} wird ${wort}, die andere Seite bleibt unverändert. Berechne den Flächeninhalt des neuen Rechtecks. Gib das Ergebnis in ${einheitText('cm²')} an.`,
      promptFormula: null,
      figure: rechteckFigur(A, B),
      ergebnis: f.A.v,
      hint1: { text: 'Bestimme zuerst die neue Seitenlänge. Berechne dann den Flächeninhalt des neuen Rechtecks aus seinen beiden Seitenlängen.', formula: 'A = a \\cdot b' },
      hint2: { text: `Die neue Seite ${seite} ist ${k}-mal so lang wie die ursprüngliche Seite ${seite}.`, formula: null },
      solution: [
        { text: `Neue Seitenlänge ${seite}:`, formula: `${seite} = ${k} \\cdot ${qk(alleSeite ? A : B)} = ${qk(neu)}` },
        { text: 'Flächeninhalt des neuen Rechtecks:', formula: `A = ${f.kette}` },
        gesamtSatz(`Das neue Rechteck hat einen Flächeninhalt von ${zt(f.A.v)} cm².`),
      ],
    };
  }
  const k = rand.pick(SACH_KONTEXTE);
  const a = rand.int(k.aMin, k.aMax);
  let b = rand.int(k.bMin, k.bMax);
  if (b === a) {
    b = b === k.bMax ? b - 1 : b + 1;
  }
  const [A, B] = [ang(a, k.u), ang(b, k.u)];
  const f = flaeche(A, B, k.u);
  return {
    variant: art,
    params: { aufgabe: art, a, b, einheit: k.u, ziel: flaecheVon(k.u) },
    prompt: `${k.satz(qt(A), qt(B))} Gib das Ergebnis in ${einheitText(flaecheVon(k.u))} an.`,
    promptFormula: null,
    figure: rechteckFigur(A, B),
    ergebnis: f.A.v,
    hint1: { text: HINT_PRODUKT, formula: 'A = a \\cdot b' },
    hint2: { text: `Gesucht ist der Flächeninhalt, nicht der Umfang. Multipliziere die beiden Längen ${qt(A)} und ${qt(B)}.`, formula: null },
    solution: [
      { text: 'Der Flächeninhalt ist das Produkt der beiden Seitenlängen:', formula: `A = ${f.kette}` },
      gesamtSatz(`Der Flächeninhalt beträgt ${zt(f.A.v)} ${flaecheVon(k.u)}.`),
    ],
  };
}

function level3(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const art = rand.pick(['einheiten-gemischt', 'umrechnung-flaeche', 'sachaufgabe-fliesen'] as const);
  if (art === 'einheiten-gemischt') return gemischt(rand);
  if (art === 'umrechnung-flaeche') return umrechnung(rand);
  return fliesen(rand);
}

const GEMISCHT = [
  { satz: (a: string, b: string) => `Ein rechteckiger Teppich ist ${a} lang und ${b} breit.`, nomen: 'Teppichs', aM: [2, 3, 4], bCm: [120, 150, 160, 180, 200] },
  { satz: (a: string, b: string) => `Eine rechteckige Terrasse ist ${a} lang und ${b} breit.`, nomen: 'Terrasse', aM: [5, 6, 7, 8], bCm: [250, 300, 350, 400] },
  { satz: (a: string, b: string) => `Eine rechteckige Tischplatte ist ${a} lang und ${b} breit.`, nomen: 'Tischplatte', aM: [1, 2], bCm: [60, 80, 90, 75] },
] as const;

function gemischt(rand: RandomSource): GeoDraft {
  const k = rand.pick(GEMISCHT);
  const a = rand.pick(k.aM);
  const bCm = rand.pick(k.bCm);
  const [A, BCm] = [ang(a, 'm'), ang(bCm, 'cm')];
  const bM = ang(D(bCm / 100), 'm');
  const f = flaeche(A, bM, 'm');
  return {
    variant: 'einheiten-gemischt',
    params: { aufgabe: 'einheiten-gemischt', a, bCm, einheit: 'm', ziel: 'm²' },
    prompt: `${k.satz(qt(A), qt(BCm))} Berechne den Flächeninhalt. Gib das Ergebnis in ${einheitText('m²')} an.`,
    promptFormula: null,
    figure: rechteckFigur(A, BCm, { hBezeichner: 'b' }),
    ergebnis: f.A.v,
    hint1: { text: 'Beide Seitenlängen müssen in derselben Einheit stehen, bevor du multiplizierst. Wähle dazu die Einheit, in der das Ergebnis verlangt ist.', formula: null },
    hint2: { text: `Rechne ${qt(BCm)} in Meter um. Multipliziere dann die beiden Längen.`, formula: null },
    solution: [
      umrechnungsSchritt(R(bCm), 'cm', 'm', 'Die Breite in Meter umrechnen:'),
      { text: 'Der Flächeninhalt ist das Produkt der beiden Seitenlängen:', formula: `A = ${f.kette}` },
      gesamtSatz(`Der Flächeninhalt beträgt ${zt(f.A.v)} m².`),
    ],
  };
}

function umrechnung(rand: RandomSource): GeoDraft {
  const wahl = rand.pick([
    { u: 'cm', ziel: 'dm²', a: [20, 30, 40, 50, 60, 80], b: [10, 15, 20, 25, 30, 35, 50] },
    { u: 'm', ziel: 'dm²', a: [2, 3, 4, 5, 6], b: [2, 3, 4, 5] },
    { u: 'm', ziel: 'cm²', a: [2, 3, 4], b: [1, 2, 3] },
    { u: 'dm', ziel: 'cm²', a: [3, 4, 5, 6, 8, 12], b: [2, 3, 5, 6, 10] },
    { u: 'dm', ziel: 'm²', a: [20, 30, 40, 50, 60], b: [10, 20, 25, 40, 50] },
  ] as const);
  const a = rand.pick(wahl.a);
  let b: number = rand.pick(wahl.b);
  if (a === b) {
    b = wahl.b.find((x) => x !== a) as number;
  }
  const [A, B] = [ang(a, wahl.u), ang(b, wahl.u)];
  const f = flaeche(A, B, wahl.u);
  const ziel = convertQuantity(f.A.v, f.A.u, wahl.ziel);
  return {
    variant: 'umrechnung-flaeche',
    params: { aufgabe: 'umrechnung-flaeche', a, b, einheit: wahl.u, ziel: wahl.ziel },
    prompt: `Ein Rechteck ist ${qt(A)} lang und ${qt(B)} breit. Berechne den Flächeninhalt des Rechtecks. Gib das Ergebnis in ${einheitText(wahl.ziel)} an.`,
    promptFormula: null,
    figure: rechteckFigur(A, B),
    ergebnis: ziel,
    hint1: { text: 'Berechne den Flächeninhalt zunächst in der Einheit der gegebenen Seitenlängen. Rechne das Ergebnis danach in die verlangte Flächeneinheit um. Benachbarte Flächeneinheiten unterscheiden sich um den Faktor 100.', formula: null },
    hint2: { text: `Der Flächeninhalt ist zuerst in ${flaecheVon(wahl.u)} zu bestimmen. Wie viele Stufen liegen zwischen ${flaecheVon(wahl.u)} und ${wahl.ziel}?`, formula: null },
    solution: [
      { text: `Flächeninhalt in ${flaecheVon(wahl.u)} berechnen:`, formula: `A = ${f.kette}` },
      umrechnungsSchritt(f.A.v, f.A.u, wahl.ziel, `In ${unitIntoText(wahl.ziel)} umrechnen:`),
      gesamtSatz(`Der Flächeninhalt beträgt ${zt(ziel)} ${wahl.ziel}.`),
    ],
  };
}

function fliesen(rand: RandomSource): GeoDraft {
  const s = rand.pick([20, 25, 50] as const);
  const a = rand.int(2, 5);
  const b = rand.int(2, 3);
  const [A, B] = [ang(a, 'm'), ang(b, 'm')];
  const fl = flaeche(A, B, 'm');
  const seite = ang(s, 'cm');
  const flF = flaeche(seite, seite, 'cm');
  const anzahl = R((a * 100 / s) * (b * 100 / s));
  const raum = ang(fl.A.v, 'm²');
  const raumCm = convertQuantity(raum.v, 'm²', 'cm²');
  return {
    variant: 'sachaufgabe-fliesen',
    params: { aufgabe: 'sachaufgabe-fliesen', a, b, fliese: s, einheit: 'm', ziel: null },
    prompt: `Der rechteckige Boden eines Badezimmers ist ${qt(A)} lang und ${qt(B)} breit. Er wird mit quadratischen Fliesen der Kantenlänge ${s} cm belegt. Die Fugen werden nicht berücksichtigt. Wie viele Fliesen werden benötigt?`,
    promptFormula: null,
    figure: rechteckFigur(A, B),
    ergebnis: anzahl,
    hint1: { text: 'Die Anzahl der Fliesen erhältst du, wenn du fragst, wie oft der Flächeninhalt einer Fliese in den Flächeninhalt des Bodens passt. Beide Flächeninhalte müssen dazu in derselben Einheit stehen.', formula: null },
    hint2: { text: `Berechne den Flächeninhalt des Bodens und den Flächeninhalt einer Fliese, jeweils in cm². Rechne den Boden von m² in cm² um.`, formula: null },
    solution: [
      { text: 'Flächeninhalt des Bodens:', formula: `A = ${fl.kette}` },
      umrechnungsSchritt(raum.v, 'm²', 'cm²', 'Den Flächeninhalt des Bodens in Quadratzentimeter umrechnen:'),
      { text: 'Flächeninhalt einer Fliese:', formula: `A = ${flF.kette}` },
      {
        text: 'Anzahl der Fliesen: Flächeninhalt des Bodens durch Flächeninhalt einer Fliese teilen.',
        formula: `${qk(ang(raumCm, 'cm²'))} : ${qk(flF.A)} = ${anzahl.n}`,
      },
      gesamtSatz(`Es werden ${anzahl.n} Fliesen benötigt.`),
    ],
  };
}

function generate(request: GeneratorRequest): MathTask {
  const level = levelOrThrow(request.level);
  const draft = level === 1 ? level1(request) : level === 2 ? level2(request) : level3(request);
  return baueGeoAufgabe(GENERATOR_ID, TOPIC_M5_GEO, 5, request, draft);
}

export const geo02: GeneratorDefinition = { generatorId: GENERATOR_ID, topicId: TOPIC_M5_GEO, grade: 5, generate };
