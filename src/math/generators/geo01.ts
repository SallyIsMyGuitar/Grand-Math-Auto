// M05-GEO-01: Umfang (Jahrgangsstufe 5).
// LehrplanPLUS Realschule 5, Lernbereich 5 „Umfang und Flächeninhalt ebener Figuren“.
//
// Stufe 1: Umfang von Rechteck und Quadrat (u = 2 · (a + b), u = 4 · a).
// Stufe 2: fehlende Seite aus dem Umfang (halber Umfang), Umfang von Dreieck, Parallelogramm
//          und gleichschenkligem Trapez mit gegebenen Seitenlängen.
// Stufe 3: Umfang rechtwinkliger zusammengesetzter Figuren (nur der äußere Rand zählt;
//          fehlende Teilstrecken aus den Maßen bestimmen) und Umzäunung mit Einheiten.
//
// Alle Seitenlängen sind gegeben oder durch Addition bzw. Subtraktion eindeutig bestimmbar;
// die schrägen Seiten der Vielecke sind angegeben (kein Satz des Pythagoras).

import type { GeneratorDefinition, GeneratorRequest, MathTask } from '../types';
import type { RandomSource } from '../random';
import { createRandom } from '../random';
import { levelOrThrow } from './helpers';
import type { GeoDraft } from './geoHelpers';
import { D, R, TOPIC_M5_GEO, ang, baueGeoAufgabe, einheitText, gesamtSatz, qk, qt, umrechnungsSchritt, zt } from './geoHelpers';
import { drehe, kante, rechteckFigur, startPolygon } from './geoFiguren';
import { PYTHAGORAS_TRIPEL } from './geoTripel';

const GENERATOR_ID = 'M05-GEO-01';

/** Ganze oder halbe Zahl (Anteil `halbe` Wahrscheinlichkeit 1/3 für .5). */
function laenge(rand: RandomSource, min: number, max: number, halbe: boolean): number {
  const v = rand.int(min, max);
  return halbe && rand.int(0, 2) === 0 ? v + 0.5 : v;
}

function level1(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  if (rand.bool()) {
    const a = rand.int(2, 20);
    let b = rand.int(2, 20);
    if (b === a) {
      b = a === 20 ? 19 : a + 1;
    }
    const A = ang(a, 'cm');
    const B = ang(b, 'cm');
    const u = a + b;
    return {
      variant: 'rechteck-umfang',
      params: { aufgabe: 'rechteck-umfang', a, b, einheit: 'cm', ziel: 'cm' },
      prompt: `Ein Rechteck hat die Seitenlängen a = ${qt(A)} und b = ${qt(B)}. Berechne den Umfang des Rechtecks. Gib das Ergebnis in ${einheitText('cm')} an.`,
      promptFormula: null,
      figure: rechteckFigur(A, B),
      ergebnis: R(2 * u),
      hint1: {
        text: 'Der Umfang ist die Länge des gesamten Randes. Beim Rechteck sind gegenüberliegende Seiten gleich lang: Addiere die beiden verschiedenen Seitenlängen und verdopple die Summe.',
        formula: 'u = 2 \\cdot (a + b)',
      },
      hint2: { text: `Addiere zuerst die Seitenlängen ${qt(A)} und ${qt(B)}. Verdopple danach die Summe.`, formula: null },
      solution: [
        {
          text: 'Der Umfang ist die Summe aller vier Seitenlängen; gegenüberliegende Seiten sind gleich lang:',
          formula: `u = 2 \\cdot (${qk(A)} + ${qk(B)}) = 2 \\cdot ${qk(ang(u, 'cm'))} = ${qk(ang(2 * u, 'cm'))}`,
        },
        gesamtSatz(`Der Umfang des Rechtecks beträgt ${2 * u} cm.`),
      ],
    };
  }
  const a = rand.int(2, 20);
  const A = ang(a, 'cm');
  return {
    variant: 'quadrat-umfang',
    params: { aufgabe: 'quadrat-umfang', a, einheit: 'cm', ziel: 'cm' },
    prompt: `Ein Quadrat hat die Seitenlänge a = ${qt(A)}. Berechne den Umfang des Quadrats. Gib das Ergebnis in ${einheitText('cm')} an.`,
    promptFormula: null,
    figure: rechteckFigur(A, null),
    ergebnis: R(4 * a),
    hint1: {
      text: 'Ein Quadrat hat vier gleich lange Seiten. Der Umfang ist das Vierfache der Seitenlänge.',
      formula: 'u = 4 \\cdot a',
    },
    hint2: { text: `Multipliziere die Seitenlänge ${qt(A)} mit 4.`, formula: null },
    solution: [
      {
        text: 'Alle vier Seiten des Quadrats sind gleich lang:',
        formula: `u = 4 \\cdot ${qk(A)} = ${qk(ang(4 * a, 'cm'))}`,
      },
      gesamtSatz(`Der Umfang des Quadrats beträgt ${4 * a} cm.`),
    ],
  };
}

function seiteGesucht(rand: RandomSource): GeoDraft {
  const a = laenge(rand, 2, 14, true);
  const b = laenge(rand, 2, 14, true);
  if (rand.bool()) {
    const u = 2 * (a + b);
    const A = ang(a, 'cm');
    const halberU = a + b;
    const U = ang(u, 'cm');
    return {
      variant: 'rechteck-seite-gesucht',
      params: { aufgabe: 'rechteck-seite-gesucht', a: D(a), umfang: R(u), einheit: 'cm', ziel: 'cm' },
      prompt: `Ein Rechteck hat den Umfang u = ${qt(U)}. Die Seite a ist ${qt(A)} lang. Bestimme die Länge der Seite b. Gib das Ergebnis in ${einheitText('cm')} an.`,
      promptFormula: null,
      figure: rechteckFigur(A, ang(b, 'cm'), { hGesucht: true }),
      ergebnis: D(b),
      hint1: {
        text: 'Der Umfang besteht aus je zwei Seiten a und b. Der halbe Umfang ist deshalb die Summe der beiden verschiedenen Seitenlängen a und b.',
        formula: null,
      },
      hint2: {
        text: `Halbiere den Umfang ${qt(U)}: Der halbe Umfang beträgt ${zt(D(halberU))} cm. Ziehe davon die bekannte Seite a ab.`,
        formula: null,
      },
      solution: [
        {
          text: 'Der halbe Umfang ist die Summe der Seiten a und b:',
          formula: `${qk(U)} : 2 = ${qk(ang(halberU, 'cm'))}`,
        },
        { text: 'Davon die bekannte Seite a abziehen:', formula: `b = ${qk(ang(halberU, 'cm'))} - ${qk(A)} = ${qk(ang(b, 'cm'))}` },
        gesamtSatz(`Die Seite b ist ${zt(D(b))} cm lang.`),
      ],
    };
  }
  const u = 4 * a;
  const A = ang(a, 'cm');
  const U = ang(u, 'cm');
  return {
    variant: 'quadrat-seite-gesucht',
    params: { aufgabe: 'quadrat-seite-gesucht', umfang: R(u), einheit: 'cm', ziel: 'cm' },
    prompt: `Ein Quadrat hat den Umfang u = ${qt(U)}. Bestimme die Länge der Seite a. Gib das Ergebnis in ${einheitText('cm')} an.`,
    promptFormula: null,
    figure: rechteckFigur(A, null, { wGesucht: true }),
    ergebnis: D(a),
    hint1: { text: 'Ein Quadrat hat vier gleich lange Seiten. Der Umfang ist das Vierfache der Seitenlänge.', formula: 'u = 4 \\cdot a' },
    hint2: { text: `Teile den Umfang ${qt(U)} durch die Anzahl der Seiten.`, formula: null },
    solution: [
      { text: 'Alle vier Seiten sind gleich lang; der Umfang wird durch 4 geteilt:', formula: `a = ${qk(U)} : 4 = ${qk(A)}` },
      gesamtSatz(`Die Seite a ist ${zt(D(a))} cm lang.`),
    ],
  };
}

function vieleck(rand: RandomSource): GeoDraft {
  const form = rand.pick(['dreieck', 'parallelogramm', 'trapez'] as const);
  const tripel = rand.pick(PYTHAGORAS_TRIPEL);
  const [x, y, z] = tripel;
  if (form === 'dreieck') {
    // Rechtwinkliges Dreieck mit den Katheten x und y (rechter Winkel bei A), Hypotenuse z.
    const b = startPolygon('cm', [[0, 0], [x, 0], [0, y]]);
    kante(b, 'A', 'B', 'c', ang(x, 'cm'));
    kante(b, 'B', 'C', 'a', ang(z, 'cm'));
    kante(b, 'C', 'A', 'b', ang(y, 'cm'));
    b.rechterWinkel('A', 'B', 'C');
    const summe = x + y + z;
    return {
      variant: 'vieleck-umfang',
      params: { aufgabe: 'vieleck-umfang', form, seiten: [x, z, y], einheit: 'cm', ziel: 'cm' },
      prompt: `Ein Dreieck hat die Seitenlängen a = ${z} cm, b = ${y} cm und c = ${x} cm. Berechne den Umfang des Dreiecks. Gib das Ergebnis in ${einheitText('cm')} an.`,
      promptFormula: null,
      figure: b.build(),
      ergebnis: R(summe),
      hint1: { text: 'Der Umfang eines Vielecks ist die Summe der Längen aller seiner Seiten.', formula: null },
      hint2: { text: 'Das Dreieck hat drei Seiten. Alle drei Seitenlängen sind gegeben; addiere sie.', formula: null },
      solution: [
        {
          text: 'Die Seitenlängen aller drei Seiten addieren:',
          formula: `u = ${qk(ang(z, 'cm'))} + ${qk(ang(y, 'cm'))} + ${qk(ang(x, 'cm'))} = ${qk(ang(summe, 'cm'))}`,
        },
        gesamtSatz(`Der Umfang des Dreiecks beträgt ${summe} cm.`),
      ],
    };
  }
  if (form === 'parallelogramm') {
    const s = x;
    const h = y;
    const schraeg = z;
    const a = rand.int(4, 14);
    const b = startPolygon('cm', [[0, 0], [a, 0], [a + s, h], [s, h]]);
    kante(b, 'A', 'B', 'a', ang(a, 'cm'));
    kante(b, 'B', 'C', 'b', ang(schraeg, 'cm'));
    const halber = a + schraeg;
    return {
      variant: 'vieleck-umfang',
      params: { aufgabe: 'vieleck-umfang', form, seiten: [a, schraeg], einheit: 'cm', ziel: 'cm' },
      prompt: `Ein Parallelogramm hat die Seitenlängen a = ${a} cm und b = ${schraeg} cm. Berechne den Umfang des Parallelogramms. Gib das Ergebnis in ${einheitText('cm')} an.`,
      promptFormula: null,
      figure: b.build(),
      ergebnis: R(2 * halber),
      hint1: {
        text: 'Im Parallelogramm sind gegenüberliegende Seiten gleich lang. Der Umfang ist die Summe aller vier Seitenlängen.',
        formula: 'u = 2 \\cdot (a + b)',
      },
      hint2: { text: `Addiere die Seitenlängen ${a} cm und ${schraeg} cm und verdopple die Summe.`, formula: null },
      solution: [
        {
          text: 'Gegenüberliegende Seiten sind gleich lang; der Umfang ist die Summe aller vier Seitenlängen:',
          formula: `u = 2 \\cdot (${qk(ang(a, 'cm'))} + ${qk(ang(schraeg, 'cm'))}) = 2 \\cdot ${qk(ang(halber, 'cm'))} = ${qk(ang(2 * halber, 'cm'))}`,
        },
        gesamtSatz(`Der Umfang des Parallelogramms beträgt ${2 * halber} cm.`),
      ],
    };
  }
  // Gleichschenkliges Trapez: Schenkel z, waagerechter Versatz x, Höhe y; untere Seite a, obere Seite c = a − 2x.
  const s = x;
  const h = y;
  const c = rand.int(2, 8);
  const a = c + 2 * s;
  const b = startPolygon('cm', [[0, 0], [a, 0], [a - s, h], [s, h]]);
  kante(b, 'A', 'B', 'a', ang(a, 'cm'));
  kante(b, 'B', 'C', 'b', ang(z, 'cm'));
  kante(b, 'C', 'D', 'c', ang(c, 'cm'));
  const summe = a + c + 2 * z;
  return {
    variant: 'vieleck-umfang',
    params: { aufgabe: 'vieleck-umfang', form, seiten: [a, z, c, z], einheit: 'cm', ziel: 'cm' },
    prompt: `Ein gleichschenkliges Trapez hat die parallelen Seiten a = ${a} cm und c = ${c} cm. Die beiden gleich langen Schenkel sind jeweils ${z} cm lang. Berechne den Umfang des Trapezes. Gib das Ergebnis in ${einheitText('cm')} an.`,
    promptFormula: null,
    figure: b.build(),
    ergebnis: R(summe),
    hint1: { text: 'Der Umfang eines Vielecks ist die Summe der Längen aller seiner Seiten. Ein gleichschenkliges Trapez hat zwei gleich lange Schenkel.', formula: null },
    hint2: { text: `Das Trapez hat vier Seiten: ${a} cm, ${c} cm und zweimal ${z} cm. Addiere alle vier Längen.`, formula: null },
    solution: [
      {
        text: 'Die beiden parallelen Seiten und die zwei gleich langen Schenkel addieren:',
        formula: `u = ${qk(ang(a, 'cm'))} + ${qk(ang(c, 'cm'))} + 2 \\cdot ${qk(ang(z, 'cm'))} = ${qk(ang(a + c, 'cm'))} + ${qk(ang(2 * z, 'cm'))} = ${qk(ang(summe, 'cm'))}`,
      },
      gesamtSatz(`Der Umfang des Trapezes beträgt ${summe} cm.`),
    ],
  };
}

function level2(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  return rand.int(0, 2) === 0 ? vieleck(rand) : seiteGesucht(rand);
}

/** L-förmige Figur: äußeres Rechteck W × H ohne Ecke w × h oben rechts. */
function lForm(rand: RandomSource, mitHilfslinie: boolean): GeoDraft {
  const W = rand.int(7, 16);
  const H = rand.int(6, 12);
  const w = rand.int(2, W - 3);
  const h = rand.int(2, H - 3);
  const dreh = rand.int(0, 3);
  const roh = [[0, 0], [W, 0], [W, H - h], [W - w, H - h], [W - w, H], [0, H]] as const;
  const punkte = drehe(roh.map(([x, y]) => [x, y] as const), dreh);
  const b = startPolygon('cm', punkte);
  kante(b, 'A', 'B', '', ang(W, 'cm'));
  kante(b, 'C', 'D', '', ang(w, 'cm'));
  kante(b, 'D', 'E', '', ang(h, 'cm'));
  kante(b, 'F', 'A', '', ang(H, 'cm'));
  if (mitHilfslinie) {
    const g = drehe([[0, H - h]], dreh)[0] as readonly [number, number];
    b.punkt('G', g[0], g[1], false);
    b.strecke('D', 'G', 'hilfslinie');
  }
  const bc = H - h;
  const ef = W - w;
  const summe = W + bc + w + h + ef + H;
  const kurz = (v: number): string => qk(ang(v, 'cm'));
  return {
    variant: mitHilfslinie ? 'l-form-zerlegt' : 'l-form-umfang',
    params: { aufgabe: mitHilfslinie ? 'l-form-zerlegt' : 'l-form-umfang', breite: W, hoehe: H, ausschnittBreite: w, ausschnittHoehe: h, drehung: dreh, einheit: 'cm', ziel: 'cm' },
    prompt: mitHilfslinie
      ? 'Die abgebildete Figur ist aus zwei Rechtecken zusammengesetzt. Die gestrichelte Linie ist nur eine Hilfslinie. Berechne den Umfang der Figur. Gib das Ergebnis in Zentimetern (cm) an.'
      : 'Alle benachbarten Seiten der abgebildeten Figur stehen senkrecht aufeinander. Berechne den Umfang der Figur. Gib das Ergebnis in Zentimetern (cm) an.',
    promptFormula: null,
    figure: b.build(),
    ergebnis: R(summe),
    hint1: {
      text: `Der Umfang ist die Länge des gesamten äußeren Randes${mitHilfslinie ? '; die gestrichelte Hilfslinie liegt im Inneren und zählt nicht dazu' : ''}. Bestimme zuerst die beiden Randstrecken, deren Länge nicht angegeben ist.`,
      formula: null,
    },
    hint2: {
      text: `Die Strecke BC ist um ${h} cm kürzer als die Seite AF (${H} cm), die Strecke EF um ${w} cm kürzer als die Seite AB (${W} cm). Addiere danach die Längen aller sechs Randstrecken.`,
      formula: null,
    },
    solution: [
      { text: 'Fehlende Randstrecke BC: Sie ist so lang wie die Seite AF ohne die Strecke DE.', formula: `|\\overline{BC}| = ${kurz(H)} - ${kurz(h)} = ${kurz(bc)}` },
      { text: 'Fehlende Randstrecke EF: Sie ist so lang wie die Seite AB ohne die Strecke CD.', formula: `|\\overline{EF}| = ${kurz(W)} - ${kurz(w)} = ${kurz(ef)}` },
      {
        text: 'Alle sechs Randstrecken der Reihe nach addieren:',
        formula: `u = ${kurz(W)} + ${kurz(bc)} + ${kurz(w)} + ${kurz(h)} + ${kurz(ef)} + ${kurz(H)} = ${kurz(summe)}`,
      },
      gesamtSatz(`Der Umfang der Figur beträgt ${summe} cm.`),
    ],
  };
}

const ZAUN_KONTEXTE = [
  { ort: 'Der rechteckige Garten', verb: 'Er wird vollständig eingezäunt.', aMin: 10, aMax: 30, bCm: [450, 500, 550, 600, 650, 700, 750, 800] },
  { ort: 'Der rechteckige Spielplatz', verb: 'Er wird vollständig eingezäunt.', aMin: 15, aMax: 35, bCm: [800, 900, 1000, 1100, 1200, 1250] },
  { ort: 'Die rechteckige Pferdekoppel', verb: 'Sie wird vollständig eingezäunt.', aMin: 30, aMax: 60, bCm: [2000, 2500, 3000, 3500, 4000] },
] as const;

function zaun(rand: RandomSource): GeoDraft {
  const k = rand.pick(ZAUN_KONTEXTE);
  const a = rand.int(k.aMin, k.aMax);
  const bCm = rand.pick(k.bCm);
  const A = ang(a, 'm');
  const BCm = ang(bCm, 'cm');
  const bM = ang(D(bCm / 100), 'm');
  const halber = D(a + bCm / 100);
  const u = D(2 * (a + bCm / 100));
  const b = startPolygon('m', [[0, 0], [a, 0], [a, bCm / 100], [0, bCm / 100]]);
  kante(b, 'A', 'B', 'a', A);
  kante(b, 'B', 'C', 'b', BCm);
  return {
    variant: 'zaun-einheiten',
    params: { aufgabe: 'zaun-einheiten', a, bCm, einheit: 'm', ziel: 'm' },
    prompt: `${k.ort} ist ${a} m lang und ${bCm} cm breit. ${k.verb} Berechne die Länge des Zauns in Metern (m).`,
    promptFormula: null,
    figure: b.build(),
    ergebnis: u,
    hint1: {
      text: 'Der Zaun verläuft entlang des gesamten Randes; gesucht ist also der Umfang. Rechne zuerst beide Seitenlängen in dieselbe Einheit um.',
      formula: null,
    },
    hint2: { text: `Rechne die Breite ${bCm} cm in Meter um. Addiere dann beide Seitenlängen und verdopple die Summe.`, formula: null },
    solution: [
      umrechnungsSchritt(R(bCm), 'cm', 'm', 'Die Breite in Meter umrechnen:'),
      {
        text: 'Der Umfang ist die Summe aller vier Seitenlängen:',
        formula: `u = 2 \\cdot (${qk(A)} + ${qk(bM)}) = 2 \\cdot ${qk(ang(halber, 'm'))} = ${qk(ang(u, 'm'))}`,
      },
      gesamtSatz(`Es werden ${zt(u)} m Zaun benötigt.`),
    ],
  };
}

function level3(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const art = rand.pick(['l-form-umfang', 'l-form-zerlegt', 'zaun-einheiten'] as const);
  return art === 'zaun-einheiten' ? zaun(rand) : lForm(rand, art === 'l-form-zerlegt');
}

function generate(request: GeneratorRequest): MathTask {
  const level = levelOrThrow(request.level);
  const draft = level === 1 ? level1(request) : level === 2 ? level2(request) : level3(request);
  return baueGeoAufgabe(GENERATOR_ID, TOPIC_M5_GEO, 5, request, draft);
}

export const geo01: GeneratorDefinition = { generatorId: GENERATOR_ID, topicId: TOPIC_M5_GEO, grade: 5, generate };
