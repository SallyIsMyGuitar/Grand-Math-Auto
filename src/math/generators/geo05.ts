// M06-GEO-02: Flächeninhalt eines Parallelogramms (Jahrgangsstufe 6).
// LehrplanPLUS Realschule 6, Lernbereich 3 „Flächeninhalt ebener Figuren“.
//
// Stufe 1: A = a · h_a bzw. A = b · h_b mit eingezeichneter Höhe (Grundseite a oder b).
// Stufe 2: fehlende Grundseite oder Höhe (Umkehraufgabe über Division), Sachaufgaben.
// Stufe 3: Zuordnung Seite – Höhe bei mehreren Angaben, zweites Seiten-Höhen-Paar,
//          Einheitenumrechnung.
//
// Schräge Seiten erhalten über Pythagoreische Tripel ganzzahlige Längen (nur Konstruktion);
// sie werden nie berechnet. Das Produkt Grundseite · Höhe ist ein ganzzahliger bzw. endlicher
// Dezimalwert.

import type { GeneratorDefinition, GeneratorRequest, MathTask } from '../types';
import type { RandomSource } from '../random';
import { createRandom } from '../random';
import { makeRational, mul } from '../rational';
import { levelOrThrow } from './helpers';
import type { Ang, GeoDraft } from './geoHelpers';
import { TOPIC_M6_GEO, ang, angleiche, baueGeoAufgabe, einheitText, flaecheVon, gesamtSatz, laengeVon, qk, qt, zt } from './geoHelpers';
import { parallelogrammFigur } from './geoViereck';
import { PYTHAGORAS_TRIPEL } from './geoTripel';

const GENERATOR_ID = 'M06-GEO-02';

type Basis = 'a' | 'b';

const andere = (basis: Basis): Basis => (basis === 'a' ? 'b' : 'a');

/** Flächeninhalt-Schritt: A = g · h = … */
function produkt(g: Ang, h: Ang, text: string): { A: Ang; step: { text: string; formula: string } } {
  const A = ang(mul(g.v, h.v), flaecheVon(g.u));
  return { A, step: { text, formula: `A = ${qk(g)} \\cdot ${qk(h)} = ${qk(A)}` } };
}

const FORMEL_TEXT = 'Der Flächeninhalt eines Parallelogramms ist das Produkt aus einer Seite und der zugehörigen Höhe. Die Höhe steht senkrecht auf der Grundseite (rechter Winkel).';

function formel(basis: Basis): string {
  return `A = ${basis} \\cdot h_{${basis}}`;
}

/** Versatz s so, dass die Parallelogrammform erkennbar bleibt. */
function versatz(rand: RandomSource, g: number): number {
  return rand.int(1, Math.max(1, Math.min(g - 1, 5)));
}

function level1(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  const basis = rand.pick(['a', 'b'] as const);
  const g = rand.int(4, 14);
  const h = rand.int(3, 10);
  const [G, H] = [ang(g, 'cm'), ang(h, 'cm')];
  const p = produkt(G, H, 'Der Flächeninhalt ist das Produkt aus Grundseite und zugehöriger Höhe:');
  const o = andere(basis);
  return {
    variant: basis === 'a' ? 'flaeche-a' : 'flaeche-b',
    params: { aufgabe: 'flaeche-parallelogramm', basis, g, h, einheit: 'cm', ziel: 'cm²' },
    prompt: `Von einem Parallelogramm sind die Seite ${basis} und die zugehörige Höhe angegeben. Berechne den Flächeninhalt des Parallelogramms. Gib das Ergebnis in ${einheitText('cm²')} an.`,
    promptFormula: `${basis} = ${qk(G)}, \\quad h_{${basis}} = ${qk(H)}`,
    figure: parallelogrammFigur({ basis, g, s: versatz(rand, g), h, einheit: 'cm', grund: G, hoehe: H, andere: 'nur-name', zweiteHoehe: null, dreh: 0 }),
    ergebnis: p.A.v,
    hint1: { text: FORMEL_TEXT, formula: formel(basis) },
    hint2: { text: `Multipliziere die Seite ${basis} (${qt(G)}) mit der zugehörigen Höhe (${qt(H)}). Die Seite ${o} wird nicht gebraucht.`, formula: null },
    solution: [p.step, gesamtSatz(`Der Flächeninhalt des Parallelogramms beträgt ${zt(p.A.v)} cm².`)],
  };
}

const SACH = [
  { was: 'Eine Glasscheibe hat die Form eines Parallelogramms', wen: 'der Scheibe', u: 'cm', g: [20, 60], h: [10, 40] },
  { was: 'Ein Blumenbeet hat die Form eines Parallelogramms', wen: 'des Beets', u: 'm', g: [4, 12], h: [2, 6] },
  { was: 'Ein Parkplatz hat die Form eines Parallelogramms', wen: 'des Parkplatzes', u: 'm', g: [8, 20], h: [4, 10] },
  { was: 'Ein Stoffstück hat die Form eines Parallelogramms', wen: 'des Stoffstücks', u: 'dm', g: [5, 12], h: [3, 8] },
] as const;

function level2(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  const art = rand.pick(['seite-gesucht', 'hoehe-gesucht', 'sachaufgabe'] as const);
  const basis = rand.pick(['a', 'b'] as const);
  if (art === 'sachaufgabe') {
    const k = rand.pick(SACH);
    const g = rand.int(k.g[0], k.g[1]);
    const h = rand.int(k.h[0], k.h[1]);
    const [G, H] = [ang(g, k.u), ang(h, k.u)];
    const p = produkt(G, H, 'Der Flächeninhalt ist das Produkt aus Grundseite und zugehöriger Höhe:');
    return {
      variant: art,
      params: { aufgabe: 'sachaufgabe-parallelogramm', basis, g, h, einheit: k.u, ziel: flaecheVon(k.u) },
      prompt: `${k.was}. Eine Seite ist ${qt(G)} lang, die zugehörige Höhe beträgt ${qt(H)}. Berechne den Flächeninhalt ${k.wen}. Gib das Ergebnis in ${einheitText(flaecheVon(k.u))} an.`,
      promptFormula: null,
      figure: parallelogrammFigur({ basis, g, s: versatz(rand, g), h, einheit: k.u, grund: G, hoehe: H, andere: 'nur-name', zweiteHoehe: null, dreh: 0 }),
      ergebnis: p.A.v,
      hint1: { text: FORMEL_TEXT, formula: formel(basis) },
      hint2: { text: `Gesucht ist der Flächeninhalt, nicht der Umfang. Die angegebene Seite ${qt(G)} und die Höhe ${qt(H)} gehören zusammen.`, formula: null },
      solution: [p.step, gesamtSatz(`Der Flächeninhalt beträgt ${zt(p.A.v)} ${flaecheVon(k.u)}.`)],
    };
  }
  const g = rand.int(3, 14);
  const h = rand.int(3, 10);
  const [G, H] = [ang(g, 'cm'), ang(h, 'cm')];
  const A = ang(mul(G.v, H.v), 'cm²');
  const sucheSeite = art === 'seite-gesucht';
  const bekannt = sucheSeite ? H : G;
  const gesucht = sucheSeite ? G : H;
  return {
    variant: art,
    params: { aufgabe: art, basis, flaeche: A.v, bekannt: sucheSeite ? h : g, einheit: 'cm', ziel: 'cm' },
    prompt: sucheSeite
      ? `Ein Parallelogramm hat den Flächeninhalt A = ${qt(A)}. Die zur Seite ${basis} gehörende Höhe ist ${qt(H)} lang. Bestimme die Länge der Seite ${basis}. Gib das Ergebnis in ${einheitText('cm')} an.`
      : `Ein Parallelogramm hat den Flächeninhalt A = ${qt(A)}. Die Seite ${basis} ist ${qt(G)} lang. Bestimme die Länge der zu ${basis} gehörenden Höhe. Gib das Ergebnis in ${einheitText('cm')} an.`,
    promptFormula: null,
    figure: parallelogrammFigur({
      basis, g, s: versatz(rand, g), h, einheit: 'cm',
      grund: sucheSeite ? 'gesucht' : G, hoehe: sucheSeite ? H : 'gesucht', andere: 'nur-name', zweiteHoehe: null, dreh: 0,
    }),
    ergebnis: gesucht.v,
    hint1: {
      text: 'Der Flächeninhalt ist das Produkt aus Seite und zugehöriger Höhe. Eine fehlende Größe findest du, indem du die Multiplikation umkehrst.',
      formula: formel(basis),
    },
    hint2: { text: `Mit welcher Zahl musst du ${zt(bekannt.v)} multiplizieren, um ${zt(A.v)} zu erhalten? Die gesuchte Länge hat die Maßeinheit cm.`, formula: null },
    solution: [
      {
        text: 'Die Multiplikation wird umgekehrt: Der Flächeninhalt wird durch die bekannte Größe geteilt.',
        formula: `${sucheSeite ? basis : `h_{${basis}}`} = ${qk(A)} : ${qk(bekannt)} = ${qk(gesucht)}`,
      },
      gesamtSatz(`${sucheSeite ? `Die Seite ${basis}` : 'Die Höhe'} ist ${zt(gesucht.v)} cm lang.`),
    ],
  };
}

function auswahl(rand: RandomSource): GeoDraft {
  const [x, h, sl] = rand.pick(PYTHAGORAS_TRIPEL);
  const basis = rand.pick(['a', 'b'] as const);
  const o = andere(basis);
  const g = rand.int(Math.max(4, x - 1), 14);
  const [G, H, S] = [ang(g, 'cm'), ang(h, 'cm'), ang(sl, 'cm')];
  const p = produkt(G, H, `Die Höhe steht senkrecht auf der Seite ${basis}; nur diese beiden Größen gehören zusammen. Die Seite ${o} wird nicht gebraucht:`);
  return {
    variant: 'seiten-hoehen-auswahl',
    params: { aufgabe: 'seiten-hoehen-auswahl', basis, g, s: x, h, schraeg: sl, einheit: 'cm', ziel: 'cm²' },
    prompt: 'Von einem Parallelogramm sind beide Seitenlängen und eine Höhe angegeben. Berechne den Flächeninhalt des Parallelogramms. Gib das Ergebnis in Quadratzentimetern (cm²) an.',
    promptFormula: `${basis} = ${qk(G)}, \\quad ${o} = ${qk(S)}, \\quad h_{${basis}} = ${qk(H)}`,
    figure: parallelogrammFigur({ basis, g, s: x, h, einheit: 'cm', grund: G, hoehe: H, andere: S, zweiteHoehe: null, dreh: 0 }),
    ergebnis: p.A.v,
    hint1: {
      text: 'Eine Höhe gehört immer zu genau einer Seite: Sie steht senkrecht auf ihr (rechter Winkel). Nur diese Seite darf mit der Höhe multipliziert werden.',
      formula: null,
    },
    hint2: { text: `Die eingezeichnete Höhe steht senkrecht auf der Seite ${basis}. Rechne mit dieser Seite und der Höhe.`, formula: null },
    solution: [p.step, gesamtSatz(`Der Flächeninhalt des Parallelogramms beträgt ${zt(p.A.v)} cm².`)],
  };
}

function zweitesPaar(rand: RandomSource): GeoDraft {
  const [x, h, sl] = rand.pick(PYTHAGORAS_TRIPEL.filter((t) => t[2] === 5 || t[2] === 10));
  const g = rand.pick([5, 10, 15] as const);
  const [G, H, S] = [ang(g, 'cm'), ang(h, 'cm'), ang(sl, 'cm')];
  const p = produkt(G, H, 'Zuerst den Flächeninhalt mit der Seite a und der zugehörigen Höhe berechnen:');
  const hb = ang(mul(p.A.v, makeRational(1, sl)), 'cm');
  return {
    variant: 'zweites-paar',
    params: { aufgabe: 'zweites-paar', g, s: x, h, schraeg: sl, einheit: 'cm', ziel: 'cm' },
    prompt: 'Bei einem Parallelogramm sind die Seiten a und b sowie die Höhe auf die Seite a angegeben. Bestimme die Länge der Höhe auf die Seite b. Gib das Ergebnis in Zentimetern (cm) an.',
    promptFormula: `a = ${qk(G)}, \\quad b = ${qk(S)}, \\quad h_{a} = ${qk(H)}`,
    figure: parallelogrammFigur({ basis: 'a', g, s: x, h, einheit: 'cm', grund: G, hoehe: H, andere: S, zweiteHoehe: 'gesucht', dreh: 0 }),
    ergebnis: hb.v,
    hint1: {
      text: 'Der Flächeninhalt ist für beide Seiten-Höhen-Paare gleich groß. Berechne ihn zuerst mit dem Paar, das du vollständig kennst, und kehre dann die Rechnung für das andere Paar um.',
      formula: 'A = a \\cdot h_{a} = b \\cdot h_{b}',
    },
    hint2: { text: `Berechne zuerst den Flächeninhalt aus der Seite a und der zugehörigen Höhe. Teile ihn dann durch die Seite b (${qt(S)}).`, formula: null },
    solution: [
      p.step,
      { text: 'Die Multiplikation wird umgekehrt: Der Flächeninhalt wird durch die Seite b geteilt.', formula: `h_{b} = ${qk(p.A)} : ${qk(S)} = ${qk(hb)}` },
      gesamtSatz(`Die Höhe auf die Seite b ist ${zt(hb.v)} cm lang.`),
    ],
  };
}

function einheiten(rand: RandomSource): GeoDraft {
  const wahl = rand.pick([
    { gu: 'm', hu: 'cm', ziel: 'm²', g: [4, 5, 6, 8, 10, 12], h: [100, 150, 200, 250, 300] },
    { gu: 'dm', hu: 'cm', ziel: 'dm²', g: [4, 6, 8, 10, 12], h: [10, 20, 25, 30, 40] },
    { gu: 'cm', hu: 'dm', ziel: 'dm²', g: [20, 30, 40, 50, 60], h: [3, 4, 5, 6, 8] },
  ] as const);
  const basis = rand.pick(['a', 'b'] as const);
  const g = rand.pick(wahl.g);
  const h = rand.pick(wahl.h);
  const [G, H] = [ang(g, wahl.gu), ang(h, wahl.hu)];
  const zielL = laengeVon(wahl.ziel);
  const gl = angleiche(G, zielL, 'Die Seite in die Einheit des Ergebnisses umrechnen:');
  const hl = angleiche(H, zielL, 'Die Höhe in die Einheit des Ergebnisses umrechnen:');
  const p = produkt(gl.wert, hl.wert, 'Der Flächeninhalt ist das Produkt aus Grundseite und zugehöriger Höhe:');
  const gn = Number(gl.wert.v.n) / gl.wert.v.d;
  const hn = Number(hl.wert.v.n) / hl.wert.v.d;
  return {
    variant: 'einheiten-umrechnung',
    params: { aufgabe: 'einheiten-umrechnung', basis, g, h, grundEinheit: wahl.gu, hoeheEinheit: wahl.hu, einheit: zielL, ziel: wahl.ziel },
    prompt: `Von einem Parallelogramm sind die Seite ${basis} und die zugehörige Höhe angegeben. Berechne den Flächeninhalt des Parallelogramms. Gib das Ergebnis in ${einheitText(wahl.ziel)} an.`,
    promptFormula: `${basis} = ${qk(G)}, \\quad h_{${basis}} = ${qk(H)}`,
    figure: parallelogrammFigur({
      basis, g: gn, s: Math.round((gn / 4) * 1e6) / 1e6, h: hn, einheit: zielL, grund: G, hoehe: H, andere: 'nur-name', zweiteHoehe: null, dreh: 0,
    }),
    ergebnis: p.A.v,
    hint1: {
      text: 'Seite und Höhe müssen in derselben Einheit stehen, bevor du multiplizierst. Wähle dazu die Einheit, aus der die verlangte Flächeneinheit entsteht.',
      formula: null,
    },
    hint2: { text: `Rechne zuerst alle Längen in ${zielL} um. Berechne dann den Flächeninhalt als Produkt.`, formula: null },
    solution: [...gl.schritte, ...hl.schritte, p.step, gesamtSatz(`Der Flächeninhalt des Parallelogramms beträgt ${zt(p.A.v)} ${wahl.ziel}.`)],
  };
}

function level3(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const art = rand.pick(['seiten-hoehen-auswahl', 'zweites-paar', 'einheiten-umrechnung'] as const);
  if (art === 'seiten-hoehen-auswahl') return auswahl(rand);
  if (art === 'zweites-paar') return zweitesPaar(rand);
  return einheiten(rand);
}

function generate(request: GeneratorRequest): MathTask {
  const level = levelOrThrow(request.level);
  const draft = level === 1 ? level1(request) : level === 2 ? level2(request) : level3(request);
  return baueGeoAufgabe(GENERATOR_ID, TOPIC_M6_GEO, 6, request, draft);
}

export const geo05: GeneratorDefinition = { generatorId: GENERATOR_ID, topicId: TOPIC_M6_GEO, grade: 6, generate };
