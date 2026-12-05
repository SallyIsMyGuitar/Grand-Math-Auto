// M06-GEO-01: Flächeninhalt eines Dreiecks (Jahrgangsstufe 6).
// LehrplanPLUS Realschule 6, Lernbereich 3 „Flächeninhalt ebener Figuren“.
//
// Stufe 1: A = ½ · c · h_c bei spitz- und rechtwinkligen Dreiecken (Grundseite a, b oder c).
// Stufe 2: fehlende Grundseite oder Höhe (über den doppelten Flächeninhalt), Sachaufgaben.
// Stufe 3: Auswahl der zur Höhe gehörenden Seite bei drei gegebenen Seiten, außen liegende
//          Höhe (stumpfwinkliges Dreieck), Einheitenumrechnung.
//
// Das Produkt Grundseite · Höhe ist stets gerade, der Flächeninhalt also eine ganze Zahl bzw.
// ein endlicher Dezimalbruch. Die schrägen Seiten werden nur angegeben (Stufe 3), nie berechnet.

import type { GeneratorDefinition, GeneratorRequest, MathTask } from '../types';
import type { RandomSource } from '../random';
import { createRandom } from '../random';
import { mul } from '../rational';
import { levelOrThrow } from './helpers';
import type { Ang, GeoDraft } from './geoHelpers';
import { HALB_KATEX, R, TOPIC_M6_GEO, ang, angleiche, baueGeoAufgabe, einheitText, flaecheVon, gesamtSatz, halb, laengeVon, qk, qt, zt } from './geoHelpers';
import type { SeitenName } from './geoFiguren';
import { dreieckFigur, naechsteSeite } from './geoFiguren';
import { hoehenMitVersaetzen } from './geoTripel';

const GENERATOR_ID = 'M06-GEO-01';

type Form = 'spitz' | 'recht' | 'stumpf';

interface Lage {
  readonly g: number;
  readonly p: number;
  readonly h: number;
}

/** Grundseite g, Fußpunktlage p und Höhe h so, dass die Form stimmt und g · h gerade ist. */
function lage(rand: RandomSource, form: Form, gMin: number, gMax: number, hMin: number, hMax: number): Lage {
  const g = rand.int(gMin, gMax);
  let p: number;
  if (form === 'spitz') {
    p = rand.int(1, g - 1);
  } else if (form === 'recht') {
    p = rand.bool() ? 0 : g;
  } else {
    const k = rand.int(1, 3);
    p = rand.bool() ? -k : g + k;
  }
  // Spitzwinklig im engeren Sinn: der Winkel an der Spitze ist spitz, wenn p · (g − p) < h².
  const kandidaten: number[] = [];
  for (let h = hMin; h <= hMax; h++) {
    if ((g * h) % 2 === 0 && (form !== 'spitz' || p * (g - p) < h * h)) {
      kandidaten.push(h);
    }
  }
  const h = kandidaten.length > 0 ? rand.pick(kandidaten) : g % 2 === 0 ? hMax : hMax % 2 === 0 ? hMax : hMax + 1;
  return { g, p, h };
}

function formelHinweis(basis: SeitenName): string {
  return `A = \\tfrac{1}{2} \\cdot ${basis} \\cdot h_{${basis}}`;
}

/** Hinweis 1 der Dreiecksformel (Strategie). */
function strategie(basis: SeitenName): { text: string; formula: string } {
  return {
    text: `Der Flächeninhalt eines Dreiecks ist halb so groß wie das Produkt aus einer Seite und der zugehörigen Höhe. Die Höhe steht senkrecht auf der Grundseite ${basis} (rechter Winkel).`,
    formula: formelHinweis(basis),
  };
}

function vorwaerts(g: Ang, h: Ang, text: string): { A: Ang; step: { text: string; formula: string } } {
  const produkt = mul(g.v, h.v);
  const A = ang(halb(produkt), flaecheVon(g.u));
  const P = ang(produkt, flaecheVon(g.u));
  return {
    A,
    step: {
      text,
      formula: `A = ${HALB_KATEX} \\cdot ${qk(g)} \\cdot ${qk(h)} = ${HALB_KATEX} \\cdot ${qk(P)} = ${qk(A)}`,
    },
  };
}

function level1(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L1|${request.seed}`);
  const form: Form = rand.bool() ? 'spitz' : 'recht';
  const basis = rand.pick(['a', 'b', 'c'] as const);
  const l = lage(rand, form, form === 'spitz' ? 4 : 3, 14, form === 'spitz' ? 3 : 3, 12);
  const [G, H] = [ang(l.g, 'cm'), ang(l.h, 'cm')];
  const v = vorwaerts(G, H, 'Der Flächeninhalt ist die Hälfte des Produkts aus Grundseite und zugehöriger Höhe:');
  return {
    variant: form === 'spitz' ? 'flaeche-spitzwinklig' : 'flaeche-rechtwinklig',
    params: { aufgabe: 'flaeche-dreieck', form, basis, g: l.g, h: l.h, einheit: 'cm', ziel: 'cm²' },
    prompt: `Von einem Dreieck sind die Grundseite ${basis} und die zugehörige Höhe angegeben. Berechne den Flächeninhalt des Dreiecks. Gib das Ergebnis in ${einheitText('cm²')} an.`,
    promptFormula: `${basis} = ${qk(G)}, \\quad h_{${basis}} = ${qk(H)}`,
    figure: dreieckFigur({ basis, g: l.g, p: l.p, h: l.h, einheit: 'cm', grund: G, hoehe: H, seiten: null, dreh: 0, mitHoehe: true }),
    ergebnis: v.A.v,
    hint1: strategie(basis),
    hint2: { text: `Multipliziere die Grundseite ${qt(G)} mit der zugehörigen Höhe ${qt(H)} und halbiere das Produkt.`, formula: null },
    solution: [v.step, gesamtSatz(`Der Flächeninhalt des Dreiecks beträgt ${zt(v.A.v)} cm².`)],
  };
}

const SACH = [
  { was: 'Das dreieckige Segel', wen: 'des Segels', u: 'm', g: [2, 5], h: [3, 8] },
  { was: 'Das dreieckige Beet', wen: 'des Beets', u: 'm', g: [4, 10], h: [2, 6] },
  { was: 'Der dreieckige Wimpel', wen: 'des Wimpels', u: 'cm', g: [20, 60], h: [10, 40] },
  { was: 'Die dreieckige Giebelwand', wen: 'der Giebelwand', u: 'm', g: [6, 10], h: [2, 4] },
] as const;

function level2(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L2|${request.seed}`);
  const art = rand.pick(['grundseite-gesucht', 'hoehe-gesucht', 'sachaufgabe'] as const);
  const basis = rand.pick(['a', 'b', 'c'] as const);
  if (art === 'sachaufgabe') {
    const k = rand.pick(SACH);
    const g = rand.int(k.g[0], k.g[1]);
    const h = rand.int(k.h[0], k.h[1]);
    const gg = g % 2 === 0 || h % 2 === 0 ? h : h + 1;
    const [G, H] = [ang(g, k.u), ang(gg, k.u)];
    const form = rand.pick(['spitz', 'recht', 'stumpf'] as const);
    const p = form === 'spitz' ? Math.max(1, Math.round(g / 3)) : form === 'recht' ? 0 : -Math.max(1, Math.round(g / 4));
    const v = vorwaerts(G, H, 'Der Flächeninhalt ist die Hälfte des Produkts aus Grundseite und zugehöriger Höhe:');
    return {
      variant: art,
      params: { aufgabe: 'sachaufgabe-dreieck', form, basis, g, h: gg, einheit: k.u, ziel: flaecheVon(k.u) },
      prompt: `${k.was} hat eine Grundseite von ${qt(G)}. Die zugehörige Höhe beträgt ${qt(H)}. Berechne den Flächeninhalt ${k.wen}. Gib das Ergebnis in ${einheitText(flaecheVon(k.u))} an.`,
      promptFormula: null,
      figure: dreieckFigur({ basis, g, p, h: gg, einheit: k.u, grund: G, hoehe: H, seiten: null, dreh: 0, mitHoehe: true }),
      ergebnis: v.A.v,
      hint1: strategie(basis),
      hint2: { text: `Gesucht ist der Flächeninhalt, nicht der Umfang. Grundseite ${qt(G)} und Höhe ${qt(H)} gehören zusammen.`, formula: null },
      solution: [v.step, gesamtSatz(`Der Flächeninhalt beträgt ${zt(v.A.v)} ${flaecheVon(k.u)}.`)],
    };
  }
  const form = rand.pick(['spitz', 'recht', 'stumpf'] as const);
  const l = lage(rand, form, 4, 14, 3, 12);
  const [G, H] = [ang(l.g, 'cm'), ang(l.h, 'cm')];
  const A = ang(halb(mul(G.v, H.v)), 'cm²');
  const doppelt = ang(mul(A.v, R(2)), 'cm²');
  const gesuchtGrund = art === 'grundseite-gesucht';
  const bekannt = gesuchtGrund ? H : G;
  const ergebnis = gesuchtGrund ? G : H;
  const gesucht = gesuchtGrund ? basis : `h_{${basis}}`;
  return {
    variant: art,
    params: { aufgabe: art, form, basis, flaeche: A.v, bekannt: gesuchtGrund ? l.h : l.g, einheit: 'cm', ziel: 'cm' },
    prompt: gesuchtGrund
      ? `Ein Dreieck hat den Flächeninhalt A = ${qt(A)}. Die zur Grundseite ${basis} gehörende Höhe ist ${qt(H)} lang. Bestimme die Länge der Grundseite ${basis}. Gib das Ergebnis in ${einheitText('cm')} an.`
      : `Ein Dreieck hat den Flächeninhalt A = ${qt(A)}. Die Grundseite ${basis} ist ${qt(G)} lang. Bestimme die Länge der zu ${basis} gehörenden Höhe. Gib das Ergebnis in ${einheitText('cm')} an.`,
    promptFormula: null,
    figure: dreieckFigur({
      basis, g: l.g, p: l.p, h: l.h, einheit: 'cm',
      grund: gesuchtGrund ? 'gesucht' : G, hoehe: gesuchtGrund ? H : 'gesucht', seiten: null, dreh: 0, mitHoehe: true,
    }),
    ergebnis: ergebnis.v,
    hint1: {
      text: 'Der Flächeninhalt ist halb so groß wie das Produkt aus Grundseite und zugehöriger Höhe. Der doppelte Flächeninhalt ist deshalb gleich Grundseite mal Höhe.',
      formula: formelHinweis(basis),
    },
    hint2: {
      text: `Verdopple den Flächeninhalt ${qt(A)}. Mit welcher Zahl musst du ${zt(bekannt.v)} multiplizieren, um das Ergebnis zu erhalten?`,
      formula: null,
    },
    solution: [
      { text: 'Der doppelte Flächeninhalt ist das Produkt aus Grundseite und Höhe:', formula: `2 \\cdot ${qk(A)} = ${qk(doppelt)}` },
      {
        text: gesuchtGrund ? `Den doppelten Flächeninhalt durch die Höhe teilen:` : `Den doppelten Flächeninhalt durch die Grundseite teilen:`,
        formula: `${gesucht} = ${qk(doppelt)} : ${qk(bekannt)} = ${qk(ergebnis)}`,
      },
      gesamtSatz(`${gesuchtGrund ? `Die Grundseite ${basis}` : 'Die Höhe'} ist ${zt(ergebnis.v)} cm lang.`),
    ],
  };
}

/** Höhen mit mindestens zwei ganzzahligen schrägen Seiten, vorab aufbereitet (Konstruktionshilfe). */
const HOEHEN = hoehenMitVersaetzen();

function angabenAuswaehlen(rand: RandomSource): GeoDraft {
  const eintrag = rand.pick(HOEHEN);
  const stumpf = rand.bool();
  const paare: { x1: number; s1: number; x2: number; s2: number }[] = [];
  for (const a of eintrag.versaetze) {
    for (const b of eintrag.versaetze) {
      if (a.x < b.x) {
        const g = stumpf ? b.x - a.x : a.x + b.x;
        if ((g * eintrag.h) % 2 === 0) {
          paare.push({ x1: a.x, s1: a.s, x2: b.x, s2: b.s });
        }
      }
    }
  }
  const wahl = paare.length > 0 ? rand.pick(paare) : null;
  if (wahl === null) {
    // Kein Paar mit geradem Produkt: Fallback auf das bekannte Dreieck 13–14–15 (Höhe 12 auf der Seite 14).
    return fallback1415(rand);
  }
  const h = eintrag.h;
  const p = stumpf ? -wahl.x1 : wahl.x1;
  const g = stumpf ? wahl.x2 - wahl.x1 : wahl.x1 + wahl.x2;
  return angabenDraft(rand, stumpf ? 'stumpf' : 'spitz', g, p, h, wahl.s2, wahl.s1);
}

/** Dreieck mit den Seiten 13, 14, 15 und der Höhe 12 auf die Seite 14. */
function fallback1415(rand: RandomSource): GeoDraft {
  return angabenDraft(rand, 'spitz', 14, 5, 12, 15, 13);
}

function angabenDraft(rand: RandomSource, form: Form, g: number, p: number, h: number, qr: number, rp: number): GeoDraft {
  const basis = rand.pick(['a', 'b', 'c'] as const);
  const [G, H] = [ang(g, 'cm'), ang(h, 'cm')];
  const [S1, S2] = [ang(qr, 'cm'), ang(rp, 'cm')];
  const andere1 = naechsteSeite(basis);
  const andere2 = naechsteSeite(andere1);
  const v = vorwaerts(G, H, `Die Höhe steht senkrecht auf der Seite ${basis}; nur diese beiden Größen gehören zusammen. Die Seiten ${andere1} und ${andere2} werden nicht gebraucht:`);
  return {
    variant: 'angaben-auswaehlen',
    params: { aufgabe: 'angaben-auswaehlen', form, basis, seiten: [g, qr, rp], h, einheit: 'cm', ziel: 'cm²' },
    prompt: `Von einem Dreieck sind alle drei Seitenlängen und eine Höhe angegeben. Berechne den Flächeninhalt des Dreiecks. Gib das Ergebnis in ${einheitText('cm²')} an.`,
    promptFormula: `${basis} = ${qk(G)}, \\quad ${andere1} = ${qk(S1)}, \\quad ${andere2} = ${qk(S2)}, \\quad h_{${basis}} = ${qk(H)}`,
    figure: dreieckFigur({ basis, g, p, h, einheit: 'cm', grund: G, hoehe: H, seiten: [S1, S2], dreh: 0, mitHoehe: true }),
    ergebnis: v.A.v,
    hint1: {
      text: 'Eine Höhe gehört immer zu genau einer Seite: Sie steht senkrecht auf ihr (rechter Winkel). Nur diese Seite darf mit der Höhe multipliziert werden; die anderen Seitenlängen brauchst du nicht.',
      formula: null,
    },
    hint2: { text: `Die eingezeichnete Höhe steht senkrecht auf der Seite ${basis}. Rechne mit dieser Seite und der Höhe.`, formula: null },
    solution: [v.step, gesamtSatz(`Der Flächeninhalt des Dreiecks beträgt ${zt(v.A.v)} cm².`)],
  };
}

function hoeheAusserhalb(rand: RandomSource): GeoDraft {
  const basis = rand.pick(['a', 'b', 'c'] as const);
  const l = lage(rand, 'stumpf', 4, 12, 3, 9);
  const dreh = rand.int(0, 3);
  const [G, H] = [ang(l.g, 'cm'), ang(l.h, 'cm')];
  const v = vorwaerts(G, H, 'Auch eine außerhalb liegende Höhe steht senkrecht auf der Geraden durch die Grundseite; die Formel bleibt gleich:');
  return {
    variant: 'hoehe-ausserhalb',
    params: { aufgabe: 'hoehe-ausserhalb', form: 'stumpf', basis, g: l.g, p: l.p, h: l.h, drehung: dreh, einheit: 'cm', ziel: 'cm²' },
    prompt: `Bei diesem Dreieck liegt die zur Grundseite ${basis} gehörende Höhe außerhalb des Dreiecks. Berechne den Flächeninhalt des Dreiecks. Gib das Ergebnis in ${einheitText('cm²')} an.`,
    promptFormula: `${basis} = ${qk(G)}, \\quad h_{${basis}} = ${qk(H)}`,
    figure: dreieckFigur({ basis, g: l.g, p: l.p, h: l.h, einheit: 'cm', grund: G, hoehe: H, seiten: null, dreh, mitHoehe: true }),
    ergebnis: v.A.v,
    hint1: {
      text: 'Die Höhe darf auch außerhalb des Dreiecks liegen. Dann wird die Grundseite bis zum Fußpunkt der Höhe verlängert (gepunktet). Die Höhe steht senkrecht auf dieser Geraden.',
      formula: formelHinweis(basis),
    },
    hint2: { text: `Rechne mit der Grundseite ${qt(G)} selbst, nicht mit der gepunkteten Verlängerung, und mit der Höhe ${qt(H)}.`, formula: null },
    solution: [v.step, gesamtSatz(`Der Flächeninhalt des Dreiecks beträgt ${zt(v.A.v)} cm².`)],
  };
}

function einheiten(rand: RandomSource): GeoDraft {
  const wahl = rand.pick([
    { gu: 'm', hu: 'cm', ziel: 'm²', g: [4, 6, 8, 10, 12], h: [150, 200, 250, 300, 350, 400] },
    { gu: 'dm', hu: 'cm', ziel: 'dm²', g: [4, 6, 8, 10, 12], h: [10, 20, 25, 30, 35, 40] },
    { gu: 'cm', hu: 'dm', ziel: 'dm²', g: [20, 30, 40, 50, 60], h: [3, 4, 5, 6, 8] },
  ] as const);
  const basis = rand.pick(['a', 'b', 'c'] as const);
  const g = rand.pick(wahl.g);
  const h = rand.pick(wahl.h);
  const form = rand.pick(['spitz', 'stumpf', 'recht'] as const);
  const G = ang(g, wahl.gu);
  const H = ang(h, wahl.hu);
  const zielL = laengeVon(wahl.ziel);
  const gl = angleiche(G, zielL, 'Die Grundseite in die Einheit des Ergebnisses umrechnen:');
  const hl = angleiche(H, zielL, 'Die Höhe in die Einheit des Ergebnisses umrechnen:');
  const v = vorwaerts(gl.wert, hl.wert, 'Der Flächeninhalt ist die Hälfte des Produkts aus Grundseite und zugehöriger Höhe:');
  const gn = Number(gl.wert.v.n) / gl.wert.v.d;
  const hn = Number(hl.wert.v.n) / hl.wert.v.d;
  const p = form === 'spitz' ? gn / 3 : form === 'recht' ? 0 : -gn / 4;
  return {
    variant: 'einheiten-umrechnung',
    params: { aufgabe: 'einheiten-umrechnung', form, basis, g, h, grundEinheit: wahl.gu, hoeheEinheit: wahl.hu, einheit: zielL, ziel: wahl.ziel },
    prompt: `Von einem Dreieck sind die Grundseite ${basis} und die zugehörige Höhe angegeben. Berechne den Flächeninhalt des Dreiecks. Gib das Ergebnis in ${einheitText(wahl.ziel)} an.`,
    promptFormula: `${basis} = ${qk(G)}, \\quad h_{${basis}} = ${qk(H)}`,
    figure: dreieckFigur({ basis, g: gn, p: Math.round(p * 1e6) / 1e6, h: hn, einheit: zielL, grund: G, hoehe: H, seiten: null, dreh: 0, mitHoehe: true }),
    ergebnis: v.A.v,
    hint1: {
      text: 'Grundseite und Höhe müssen in derselben Einheit stehen, bevor du multiplizierst. Wähle dazu die Einheit, aus der die verlangte Flächeneinheit entsteht.',
      formula: null,
    },
    hint2: { text: `Rechne zuerst alle Längen in ${zielL} um. Berechne dann den Flächeninhalt mit der Dreiecksformel.`, formula: null },
    solution: [...gl.schritte, ...hl.schritte, v.step, gesamtSatz(`Der Flächeninhalt des Dreiecks beträgt ${zt(v.A.v)} ${wahl.ziel}.`)],
  };
}

function level3(request: GeneratorRequest): GeoDraft {
  const rand = createRandom(`${GENERATOR_ID}|L3|${request.seed}`);
  const art = rand.pick(['angaben-auswaehlen', 'hoehe-ausserhalb', 'einheiten-umrechnung'] as const);
  if (art === 'angaben-auswaehlen') return angabenAuswaehlen(rand);
  if (art === 'hoehe-ausserhalb') return hoeheAusserhalb(rand);
  return einheiten(rand);
}

function generate(request: GeneratorRequest): MathTask {
  const level = levelOrThrow(request.level);
  const draft = level === 1 ? level1(request) : level === 2 ? level2(request) : level3(request);
  return baueGeoAufgabe(GENERATOR_ID, TOPIC_M6_GEO, 6, request, draft);
}

export const geo04: GeneratorDefinition = { generatorId: GENERATOR_ID, topicId: TOPIC_M6_GEO, grade: 6, generate };
