// M05-GEO-03: Zusammengesetzte Figuren und Flächeneinheiten (Jahrgangsstufe 5).
// LehrplanPLUS Realschule 5, Lernbereich 5 „Umfang und Flächeninhalt ebener Figuren“.
//
// Stufe 1: Flächeninhalt aus Kästchen mit gegebener Kantenlänge (2 bis 5 cm), Umrechnung in die benachbarte Flächeneinheit.
// Stufe 2: L-förmige Figuren aus zwei Rechtecken (Zerlegung), Umrechnung über mehrere Stufen.
// Stufe 3: Ergänzung zum Rechteck, rechteckige Aussparung, Grundstück mit Umrechnung in Ar.
//
// Alle Teilflächen sind positiv und überlappungsfrei; Aussparungen liegen vollständig im Inneren.

import type { GeneratorDefinition, GeneratorRequest, MathTask } from '../types';
import type { RandomSource } from '../random';
import { createRandom } from '../random';
import { convertQuantity, unitIntoText } from '../units';
import type { Vec } from '../geometry';
import { levelOrThrow } from './helpers';
import type { GeoDraft } from './geoHelpers';
import { D, R, TOPIC_M5_GEO, ang, baueGeoAufgabe, flaecheVon, gesamtSatz, qk, qt, umrechnungsKette } from './geoHelpers';
import { drehe, kante, startPolygon } from './geoFiguren';

const GENERATOR_ID = 'M05-GEO-03';

/** Entfernt Punkte, die auf der Geraden ihrer Nachbarn liegen (nur für achsenparallele Polygone). */
function ohneKollineare(punkte: readonly Vec[]): Vec[] {
  return punkte.filter((p, i) => {
    const v = punkte[(i + punkte.length - 1) % punkte.length] as Vec;
    const n = punkte[(i + 1) % punkte.length] as Vec;
    return !((v[0] === p[0] && p[0] === n[0]) || (v[1] === p[1] && p[1] === n[1]));
  });
}

function zaehlFigur(rand: RandomSource, kaestchen: number): { figur: ReturnType<ReturnType<typeof startPolygon>['build']>; spalten: number[]; summe: number } {
  const n = rand.int(3, 5);
  const spalten: number[] = [];
  for (let i = 0; i < n; i++) {
    spalten.push(rand.int(1, 4));
  }
  if (spalten.every((h) => h === spalten[0])) {
    spalten[n - 1] = (spalten[0] as number) % 4 + 1;
  }
  const roh: Vec[] = [[0, 0], [n, 0]];
  for (let i = n; i >= 1; i--) {
    roh.push([i, spalten[i - 1] as number], [i - 1, spalten[i - 1] as number]);
  }
  // Der letzte Punkt (0, h1) liegt über dem Startpunkt; Duplikate vermeiden, Kollineare entfernen.
  const eindeutig = roh.filter((p, i) => i === 0 || p[0] !== (roh[i - 1] as Vec)[0] || p[1] !== (roh[i - 1] as Vec)[1]);
  const punkte = ohneKollineare(eindeutig);
  const b = startPolygon('cm', punkte.map(([x, y]): Vec => [x * kaestchen, y * kaestchen]));
  b.raster(kaestchen);
  return { figur: b.build(), spalten, summe: spalten.reduce((x, y) => x + y, 0) };
}

const EINFACH = [
  { von: 'cm²', nach: 'mm²' },
  { von: 'dm²', nach: 'cm²' },
  { von: 'm²', nach: 'dm²' },
  { von: 'mm²', nach: 'cm²' },
  { von: 'cm²', nach: 'dm²' },
  { von: 'dm²', nach: 'm²' },
] as const;

function level1(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  if (rand.bool()) {
    // Kantenlänge ungleich 1 cm: Zählen allein genügt nicht, der Flächeninhalt eines Kästchens wird gebraucht.
    const k = rand.int(2, 5);
    const z = zaehlFigur(rand, k);
    const flaeche = z.summe * k * k;
    return {
      variant: 'quadrate-zaehlen',
      params: { aufgabe: 'quadrate-zaehlen', spalten: z.spalten, kaestchen: k, einheit: 'cm', ziel: 'cm²' },
      prompt: `Jedes Kästchen der abgebildeten Figur hat die Kantenlänge ${k} cm. Bestimme den Flächeninhalt der Figur. Gib das Ergebnis in Quadratzentimetern (cm²) an.`,
      promptFormula: null,
      figure: z.figur,
      ergebnis: R(flaeche),
      hint1: {
        text: `Berechne zuerst den Flächeninhalt eines einzelnen Kästchens. Die Kantenlänge beträgt ${k} cm, der Flächeninhalt also nicht ${k} cm².`,
        formula: null,
      },
      hint2: { text: 'Zähle die Kästchen Spalte für Spalte und addiere die Anzahlen. Multipliziere die Gesamtzahl mit dem Flächeninhalt eines Kästchens.', formula: null },
      solution: [
        { text: 'Flächeninhalt eines Kästchens:', formula: `${qk(ang(k, 'cm'))} \\cdot ${qk(ang(k, 'cm'))} = ${qk(ang(k * k, 'cm²'))}` },
        { text: `Die Spalten enthalten von links nach rechts ${z.spalten.join(', ')} Kästchen, zusammen ${z.summe} Kästchen.`, formula: null },
        { text: 'Flächeninhalt der Figur:', formula: `A = ${z.summe} \\cdot ${qk(ang(k * k, 'cm²'))} = ${qk(ang(flaeche, 'cm²'))}` },
        gesamtSatz(`Der Flächeninhalt der Figur beträgt ${flaeche} cm².`),
      ],
    };
  }
  return einfacheUmrechnung(rand);
}

function einfacheUmrechnung(rand: RandomSource): GeoDraft {
  const paar = rand.pick(EINFACH);
  const nachKleiner = convertQuantity(R(1), paar.von, paar.nach).d === 1;
  const wert = nachKleiner ? R(rand.int(2, 30)) : R(100 * rand.int(2, 30));
  const ziel = convertQuantity(wert, paar.von, paar.nach);
  const [gross, klein] = nachKleiner ? [paar.von, paar.nach] : [paar.nach, paar.von];
  return {
    variant: 'einheiten-einfach',
    params: { aufgabe: 'einheiten-einfach', wert, von: paar.von, nach: paar.nach, ziel: paar.nach },
    prompt: `Rechne ${qt(ang(wert, paar.von))} in ${unitIntoText(paar.nach)} um.`,
    promptFormula: null,
    figure: null,
    ergebnis: ziel,
    hint1: {
      text: `Benachbarte Flächeneinheiten unterscheiden sich um den Faktor 100, nicht um den Faktor 10: Ein Quadrat mit 1 ${gross.replace('²', '')} Kantenlänge besteht aus 10 · 10 = 100 Quadraten mit 1 ${klein.replace('²', '')} Kantenlänge.`,
      formula: `1\\ ${'\\text{' + gross.replace('²', '}^{2}')} = 100\\ ${'\\text{' + klein.replace('²', '}^{2}')}`,
    },
    hint2: {
      text: nachKleiner
        ? `Du rechnest in die kleinere Einheit ${paar.nach} um: Die Maßzahl wird mit 100 multipliziert und damit größer.`
        : `Du rechnest in die größere Einheit ${paar.nach} um: Die Maßzahl wird durch 100 dividiert und damit kleiner.`,
      formula: null,
    },
    solution: [
      { text: `Umrechnen von ${paar.von} in ${paar.nach}:`, formula: umrechnungsKette(wert, paar.von, paar.nach) },
      gesamtSatz(`${qt(ang(wert, paar.von))} sind ${qt(ang(ziel, paar.nach))}.`),
    ],
  };
}

const MEHRSTUFIG = [
  { von: 'm²', nach: 'cm²' },
  { von: 'cm²', nach: 'm²' },
  { von: 'dm²', nach: 'mm²' },
  { von: 'mm²', nach: 'dm²' },
  { von: 'ha', nach: 'm²' },
  { von: 'm²', nach: 'ha' },
  { von: 'km²', nach: 'a' },
  { von: 'a', nach: 'dm²' },
  { von: 'dm²', nach: 'a' },
] as const;

const GROSSE_WERTE = [0.25, 0.5, 0.75, 1.5, 2, 2.5, 3, 4, 5, 7, 12, 25];

function mehrstufig(rand: RandomSource): GeoDraft {
  const paar = rand.pick(MEHRSTUFIG);
  const nachKleiner = convertQuantity(R(1), paar.von, paar.nach).d === 1;
  // In die kleinere Einheit: einfache Werte; in die größere: der Wert wird aus dem einfachen Ergebnis aufgebaut.
  const basis = D(rand.pick(GROSSE_WERTE));
  const wert = nachKleiner ? basis : convertQuantity(basis, paar.nach, paar.von);
  const ziel = convertQuantity(wert, paar.von, paar.nach);
  return {
    variant: 'mehrstufig-einheiten',
    params: { aufgabe: 'mehrstufig-einheiten', wert, von: paar.von, nach: paar.nach, ziel: paar.nach },
    prompt: `Rechne ${qt(ang(wert, paar.von))} in ${unitIntoText(paar.nach)} um.`,
    promptFormula: null,
    figure: null,
    ergebnis: ziel,
    hint1: {
      text: 'Rechne Stufe für Stufe über die dazwischenliegenden Flächeneinheiten. Benachbarte Einheiten der Reihe mm², cm², dm², m², a, ha, km² unterscheiden sich jeweils um den Faktor 100.',
      formula: null,
    },
    hint2: {
      text: nachKleiner
        ? `Du rechnest in kleinere Einheiten um: Auf jeder Stufe wird mit 100 multipliziert. Zähle, wie viele Stufen zwischen ${paar.von} und ${paar.nach} liegen.`
        : `Du rechnest in größere Einheiten um: Auf jeder Stufe wird durch 100 dividiert. Zähle, wie viele Stufen zwischen ${paar.von} und ${paar.nach} liegen.`,
      formula: null,
    },
    solution: [
      { text: `Umrechnen von ${paar.von} in ${paar.nach}, Stufe für Stufe mit dem Faktor 100:`, formula: umrechnungsKette(wert, paar.von, paar.nach) },
      gesamtSatz(`${qt(ang(wert, paar.von))} sind ${qt(ang(ziel, paar.nach))}.`),
    ],
  };
}

/** L-förmiges Sechseck: Rechteck W × H ohne die Ecke w × h oben rechts (gedreht um dreh · 90°). */
function lPunkte(W: number, H: number, w: number, h: number): Vec[] {
  return [[0, 0], [W, 0], [W, H - h], [W - w, H - h], [W - w, H], [0, H]];
}

interface LMasse {
  readonly W: number;
  readonly H: number;
  readonly w: number;
  readonly h: number;
}

function lMasse(rand: RandomSource): LMasse {
  const W = rand.int(7, 14);
  const H = rand.int(6, 11);
  return { W, H, w: rand.int(2, W - 3), h: rand.int(2, H - 3) };
}

function lFigurBauen(m: LMasse, einheit: string, dreh: number, zusatz: (b: ReturnType<typeof startPolygon>, drehen: (p: Vec) => Vec) => void) {
  const drehen = (p: Vec): Vec => drehe([p], dreh)[0] as Vec;
  const b = startPolygon(einheit, drehe(lPunkte(m.W, m.H, m.w, m.h), dreh));
  kante(b, 'A', 'B', '', ang(m.W, einheit));
  kante(b, 'C', 'D', '', ang(m.w, einheit));
  kante(b, 'D', 'E', '', ang(m.h, einheit));
  kante(b, 'F', 'A', '', ang(m.H, einheit));
  zusatz(b, drehen);
  return b.build();
}

function lForm(rand: RandomSource): GeoDraft {
  const m = lMasse(rand);
  const dreh = rand.int(0, 3);
  const senkrecht = rand.bool();
  const fig = lFigurBauen(m, 'cm', dreh, (b, drehen) => {
    if (senkrecht) {
      const g = drehen([m.W - m.w, 0]);
      b.punkt('G', g[0], g[1], false);
      b.strecke('D', 'G', 'hilfslinie');
      b.flaeche(['A', 'G', 'D', 'E', 'F'], 'teil', 'A_1');
      b.flaeche(['G', 'B', 'C', 'D'], 'teil', 'A_2');
    } else {
      const g = drehen([0, m.H - m.h]);
      b.punkt('G', g[0], g[1], false);
      b.strecke('D', 'G', 'hilfslinie');
      b.flaeche(['A', 'B', 'C', 'D', 'G'], 'teil', 'A_1');
      b.flaeche(['G', 'D', 'E', 'F'], 'teil', 'A_2');
    }
  });
  const cm = (v: number) => ang(v, 'cm');
  const fehlt1 = senkrecht ? m.W - m.w : m.H - m.h;
  const fehlt2 = senkrecht ? m.H - m.h : m.W - m.w;
  const [l1, b1] = senkrecht ? [fehlt1, m.H] : [m.W, fehlt1];
  const [l2, b2] = senkrecht ? [m.w, fehlt2] : [fehlt2, m.h];
  const a1 = l1 * b1;
  const a2 = l2 * b2;
  const a = a1 + a2;
  const c = (v: number) => qk(ang(v, 'cm²'));
  const e = (v: number) => qk(cm(v));
  return {
    variant: 'l-form',
    params: { aufgabe: 'l-form', breite: m.W, hoehe: m.H, ausschnittBreite: m.w, ausschnittHoehe: m.h, zerlegung: senkrecht ? 'senkrecht' : 'waagerecht', drehung: dreh, einheit: 'cm', ziel: 'cm²' },
    prompt: 'Die abgebildete Figur ist aus zwei Rechtecken zusammengesetzt. Alle benachbarten Seiten stehen senkrecht aufeinander. Berechne den Flächeninhalt der Figur. Gib das Ergebnis in Quadratzentimetern (cm²) an.',
    promptFormula: null,
    figure: fig,
    ergebnis: R(a),
    hint1: {
      text: 'Berechne die Flächeninhalte der beiden Teilrechtecke, die durch die gestrichelte Hilfslinie entstehen, und addiere sie. Dazu brauchst du die Seitenlängen beider Rechtecke; eine davon ist nicht angegeben.',
      formula: null,
    },
    hint2: {
      text: senkrecht
        ? `Für die erste Teilfläche fehlt die Breite (Seite AB ohne Strecke CD), für die zweite Teilfläche die Höhe (Seite AF ohne Strecke DE).`
        : `Für die erste Teilfläche fehlt die Höhe (Seite AF ohne Strecke DE), für die zweite Teilfläche die Breite (Seite AB ohne Strecke CD).`,
      formula: null,
    },
    solution: [
      {
        text: senkrecht ? 'Fehlende Seitenlänge EF des ersten Teilrechtecks:' : 'Fehlende Seitenlänge BC des ersten Teilrechtecks:',
        formula: senkrecht ? `|\\overline{EF}| = ${e(m.W)} - ${e(m.w)} = ${e(fehlt1)}` : `|\\overline{BC}| = ${e(m.H)} - ${e(m.h)} = ${e(fehlt1)}`,
      },
      {
        text: senkrecht ? 'Fehlende Seitenlänge BC des zweiten Teilrechtecks:' : 'Fehlende Seitenlänge EF des zweiten Teilrechtecks:',
        formula: senkrecht ? `|\\overline{BC}| = ${e(m.H)} - ${e(m.h)} = ${e(fehlt2)}` : `|\\overline{EF}| = ${e(m.W)} - ${e(m.w)} = ${e(fehlt2)}`,
      },
      { text: 'Flächeninhalt des ersten Teilrechtecks:', formula: `A_{1} = ${e(l1)} \\cdot ${e(b1)} = ${c(a1)}` },
      { text: 'Flächeninhalt des zweiten Teilrechtecks:', formula: `A_{2} = ${e(l2)} \\cdot ${e(b2)} = ${c(a2)}` },
      { text: 'Beide Teilflächen addieren:', formula: `A = ${c(a1)} + ${c(a2)} = ${c(a)}` },
      gesamtSatz(`Der Flächeninhalt der Figur beträgt ${a} cm².`),
    ],
  };
}

function level2(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  return rand.bool() ? lForm(rand) : mehrstufig(rand);
}

function ergaenzung(rand: RandomSource): GeoDraft {
  const m = lMasse(rand);
  const dreh = rand.int(0, 3);
  const fig = lFigurBauen(m, 'cm', dreh, (b, drehen) => {
    const t = drehen([m.W, m.H]);
    b.punkt('G', t[0], t[1], false);
    b.strecke('C', 'G', 'hilfslinie');
    b.strecke('G', 'E', 'hilfslinie');
  });
  const e = (v: number) => qk(ang(v, 'cm'));
  const c = (v: number) => qk(ang(v, 'cm²'));
  const gesamt = m.W * m.H;
  const luecke = m.w * m.h;
  const a = gesamt - luecke;
  return {
    variant: 'ergaenzung',
    params: { aufgabe: 'ergaenzung', breite: m.W, hoehe: m.H, ausschnittBreite: m.w, ausschnittHoehe: m.h, drehung: dreh, einheit: 'cm', ziel: 'cm²' },
    prompt: 'Die abgebildete Figur entsteht aus einem Rechteck, dem an einer Ecke ein kleineres Rechteck fehlt. Alle benachbarten Seiten stehen senkrecht aufeinander. Berechne den Flächeninhalt der Figur. Gib das Ergebnis in Quadratzentimetern (cm²) an.',
    promptFormula: null,
    figure: fig,
    ergebnis: R(a),
    hint1: {
      text: 'Ergänze die Figur gedanklich zu einem großen Rechteck (gestrichelt). Der Flächeninhalt der Figur ist der Flächeninhalt des großen Rechtecks ohne den Flächeninhalt der Ergänzung.',
      formula: null,
    },
    hint2: { text: `Das große Rechteck hat die Seitenlängen ${m.W} cm und ${m.H} cm. Die Ergänzung ist ${m.w} cm lang und ${m.h} cm breit.`, formula: null },
    solution: [
      { text: 'Flächeninhalt des ergänzten großen Rechtecks:', formula: `A_{1} = ${e(m.W)} \\cdot ${e(m.H)} = ${c(gesamt)}` },
      { text: 'Flächeninhalt der Ergänzung, die zur Figur nicht gehört:', formula: `A_{2} = ${e(m.w)} \\cdot ${e(m.h)} = ${c(luecke)}` },
      { text: 'Die Ergänzung wird subtrahiert:', formula: `A = ${c(gesamt)} - ${c(luecke)} = ${c(a)}` },
      gesamtSatz(`Der Flächeninhalt der Figur beträgt ${a} cm².`),
    ],
  };
}

function aussparung(rand: RandomSource): GeoDraft {
  const W = rand.int(8, 16);
  const H = rand.int(6, 12);
  const w = rand.int(2, Math.min(8, W - 3));
  const h = rand.int(2, Math.min(6, H - 3));
  const x0 = rand.int(1, W - w - 1);
  const y0 = rand.int(1, H - h - 1);
  const kontext = rand.bool();
  const u = kontext ? 'm' : 'cm';
  const b = startPolygon(u, [[0, 0], [W, 0], [W, H], [0, H]]);
  ['E', 'F', 'G', 'H'].forEach((n, i) => {
    const p = ([[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]] as Vec[])[i] as Vec;
    b.punkt(n, p[0], p[1], false);
  });
  b.flaeche(['E', 'F', 'G', 'H'], 'aussparung');
  kante(b, 'A', 'B', '', ang(W, u));
  kante(b, 'D', 'A', '', ang(H, u));
  kante(b, 'E', 'F', '', ang(w, u), { platz: 'links' });
  kante(b, 'F', 'G', '', ang(h, u), { platz: 'links' });
  const e = (v: number) => qk(ang(v, u));
  const fu = flaecheVon(u);
  const c = (v: number) => qk(ang(v, fu));
  const a = W * H - w * h;
  return {
    variant: 'aussparung',
    params: { aufgabe: 'aussparung', breite: W, hoehe: H, ausschnittBreite: w, ausschnittHoehe: h, einheit: u, ziel: fu },
    prompt: kontext
      ? `Eine rechteckige Wiese ist ${W} m lang und ${H} m breit. In der Wiese liegt ein rechteckiger Teich, der ${w} m lang und ${h} m breit ist. Berechne den Flächeninhalt der Wiese ohne den Teich. Gib das Ergebnis in Quadratmetern (m²) an.`
      : `Die abgebildete Figur ist ein Rechteck mit einer rechteckigen Aussparung. Berechne den Flächeninhalt der Figur (ohne die Aussparung). Gib das Ergebnis in Quadratzentimetern (cm²) an.`,
    promptFormula: null,
    figure: b.build(),
    ergebnis: R(a),
    hint1: {
      text: 'Die Aussparung gehört nicht zur Figur. Berechne den Flächeninhalt des gesamten äußeren Rechtecks und ziehe den Flächeninhalt der Aussparung ab.',
      formula: null,
    },
    hint2: { text: `Das äußere Rechteck hat die Seitenlängen ${W} ${u} und ${H} ${u}, die Aussparung die Seitenlängen ${w} ${u} und ${h} ${u}.`, formula: null },
    solution: [
      { text: 'Flächeninhalt des äußeren Rechtecks:', formula: `A_{1} = ${e(W)} \\cdot ${e(H)} = ${c(W * H)}` },
      { text: 'Flächeninhalt der Aussparung:', formula: `A_{2} = ${e(w)} \\cdot ${e(h)} = ${c(w * h)}` },
      { text: 'Die Aussparung wird subtrahiert:', formula: `A = ${c(W * H)} - ${c(w * h)} = ${c(a)}` },
      gesamtSatz(`Der Flächeninhalt beträgt ${a} ${fu}.`),
    ],
  };
}

function grundstueck(rand: RandomSource): GeoDraft {
  const W = rand.pick([40, 50, 60, 70, 80] as const);
  const H = rand.pick([30, 40, 50, 60] as const);
  const w = rand.pick([10, 20, 30] as const);
  const h = rand.pick([10, 20] as const);
  const dreh = rand.int(0, 3);
  const m: LMasse = { W, H, w: Math.min(w, W - 10), h: Math.min(h, H - 10) };
  const fig = lFigurBauen(m, 'm', dreh, (b, drehen) => {
    const t = drehen([m.W, m.H]);
    b.punkt('G', t[0], t[1], false);
    b.strecke('C', 'G', 'hilfslinie');
    b.strecke('G', 'E', 'hilfslinie');
  });
  const e = (v: number) => qk(ang(v, 'm'));
  const c = (v: number) => qk(ang(v, 'm²'));
  const gesamt = m.W * m.H;
  const luecke = m.w * m.h;
  const qm = gesamt - luecke;
  const ar = qm / 100;
  return {
    variant: 'sachaufgabe-grundstueck',
    params: { aufgabe: 'sachaufgabe-grundstueck', breite: m.W, hoehe: m.H, ausschnittBreite: m.w, ausschnittHoehe: m.h, drehung: dreh, einheit: 'm', ziel: 'a' },
    prompt: 'Das abgebildete Grundstück ist ein Rechteck, dem an einer Ecke ein kleineres Rechteck fehlt. Alle benachbarten Seiten stehen senkrecht aufeinander. Berechne den Flächeninhalt des Grundstücks. Gib das Ergebnis in Ar (a) an.',
    promptFormula: null,
    figure: fig,
    ergebnis: R(ar),
    hint1: {
      text: 'Berechne den Flächeninhalt zuerst in Quadratmetern: großes Rechteck ohne die fehlende Ecke. Rechne ihn danach in Ar um. 1 a ist ein Quadrat mit 10 m Kantenlänge.',
      formula: '1\\ \\text{a} = 100\\ \\text{m}^{2}',
    },
    hint2: { text: `Das ergänzte Rechteck hat die Seitenlängen ${m.W} m und ${m.H} m, die fehlende Ecke die Seitenlängen ${m.w} m und ${m.h} m.`, formula: null },
    solution: [
      { text: 'Flächeninhalt des ergänzten Rechtecks:', formula: `A_{1} = ${e(m.W)} \\cdot ${e(m.H)} = ${c(gesamt)}` },
      { text: 'Flächeninhalt der fehlenden Ecke:', formula: `A_{2} = ${e(m.w)} \\cdot ${e(m.h)} = ${c(luecke)}` },
      { text: 'Die fehlende Ecke wird subtrahiert:', formula: `A = ${c(gesamt)} - ${c(luecke)} = ${c(qm)}` },
      { text: 'In Ar umrechnen:', formula: umrechnungsKette(R(qm), 'm²', 'a') },
      gesamtSatz(`Das Grundstück hat einen Flächeninhalt von ${ar} a.`),
    ],
  };
}

function level3(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const art = rand.pick(['ergaenzung', 'aussparung', 'sachaufgabe-grundstueck'] as const);
  if (art === 'ergaenzung') return ergaenzung(rand);
  if (art === 'aussparung') return aussparung(rand);
  return grundstueck(rand);
}

function generate(request: GeneratorRequest): MathTask {
  const level = levelOrThrow(request.level);
  const draft = level === 1 ? level1(request) : level === 2 ? level2(request) : level3(request);
  return baueGeoAufgabe(GENERATOR_ID, TOPIC_M5_GEO, 5, request, draft);
}

export const geo03: GeneratorDefinition = { generatorId: GENERATOR_ID, topicId: TOPIC_M5_GEO, grade: 5, generate };
