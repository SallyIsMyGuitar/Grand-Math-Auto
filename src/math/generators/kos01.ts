// M05-KOS-01: Punkte in allen vier Quadranten ablesen und eintragen; Ursprung (GW5-34, Herr Winkel).
// LehrplanPLUS Realschule 5, Lernbereich 3. Nach Entscheidung Z-E1 ohne Koordinatenpaar-Eingabe und ohne Antippen im
// Gitter: Koordinaten werden einzeln als Zahl eingegeben oder ausgewählt. Schreibweise P(x | y) (Zeichenkatalog).
//
// Niveau 1: x- oder y-Koordinate eines Punktes ablesen; Punkt zu gegebenen Koordinaten wählen.
// Niveau 2: Quadrant eines Punktes bestimmen; Koordinaten eines Punktes wählen.
// Niveau 3: Punkt verschieben; vierten Eckpunkt eines Rechtecks bestimmen.

import type { RandomSource } from '../random';
import type { ZwDraft } from './zwHelpers';
import { optionen, punkt, satz, skizze, waehle, z, zk, zwGenerator } from './zwHelpers';

const GENERATOR_ID = 'M05-KOS-01';

/** „1 Einheit“, „3 Einheiten“ (Betrag). */
const einheiten = (n: number): string => `${Math.abs(n)} ${Math.abs(n) === 1 ? 'Einheit' : 'Einheiten'}`;
const BEREICH = { xMin: -5, xMax: 5, yMin: -5, yMax: 5 };

const koordTex = (n: string, x: number, y: number): string => `${n}(${zk(x)} \\mid ${zk(y)})`;
const koordText = (n: string, x: number, y: number): string => `${n}(${z(x)} | ${z(y)})`;

function wert(rand: RandomSource, ohneNull = true): number {
  const v = rand.int(-5, 5);
  return ohneNull && v === 0 ? rand.pick([-3, 2, 4]) : v;
}

const QUADRANT = (x: number, y: number): number => (x > 0 ? (y > 0 ? 1 : 4) : y > 0 ? 2 : 3);
const ROEMISCH = ['', 'I', 'II', 'III', 'IV'];

function ablesen(rand: RandomSource): ZwDraft {
  const x = wert(rand);
  const y = wert(rand);
  const fragX = rand.bool();
  return {
    variant: 'koordinate-ablesen',
    params: { x, y, fragX },
    prompt: `Lies im Koordinatensystem die ${fragX ? 'x-Koordinate' : 'y-Koordinate'} des Punktes P ab.`,
    figure: skizze({ koordinaten: BEREICH, punkte: [punkt('P', x, y)] }),
    antwort: { art: 'zahl', wert: fragX ? x : y },
    hint1: { text: fragX ? 'Die x-Koordinate gibt an, wie weit der Punkt vom Ursprung O nach rechts (positiv) oder links (negativ) liegt.' : 'Die y-Koordinate gibt an, wie weit der Punkt vom Ursprung O nach oben (positiv) oder unten (negativ) liegt.', formula: null },
    hint2: { text: fragX ? 'Gehe von P senkrecht zur x-Achse und lies dort ab.' : 'Gehe von P waagrecht zur y-Achse und lies dort ab.', formula: null },
    solution: [{ text: 'Der Punkt hat die Koordinaten', formula: koordTex('P', x, y) }, satz(`Die ${fragX ? 'x' : 'y'}-Koordinate ist ${z(fragX ? x : y)}.`)],
  };
}

/** Punkte A–D: richtiger Punkt und typische Fehler (vertauscht, Vorzeichen). */
function kandidaten(rand: RandomSource): { x: number; y: number; pts: { x: number; y: number }[] } {
  for (;;) {
    const x = wert(rand);
    const y = wert(rand);
    if (Math.abs(x) === Math.abs(y)) continue;
    const pts = [{ x, y }, { x: y, y: x }, { x: -x, y }, { x, y: -y }];
    return { x, y, pts };
  }
}

function punktWaehlen(rand: RandomSource): ZwDraft {
  const { x, y, pts } = kandidaten(rand);
  const reihenfolge = waehle(rand, [0, 1, 2, 3], 4);
  const namen = ['A', 'B', 'C', 'D'];
  const richtig = namen[reihenfolge.indexOf(0)]!;
  return {
    variant: 'punkt-waehlen',
    params: { x, y, reihenfolge },
    prompt: `Wähle aus: Welcher Punkt hat die Koordinaten (${z(x)} | ${z(y)})?`,
    figure: skizze({ koordinaten: BEREICH, punkte: reihenfolge.map((k, i) => punkt(namen[i]!, pts[k]!.x, pts[k]!.y)) }),
    antwort: { art: 'auswahl', optionen: optionen(richtig, namen.filter((n) => n !== richtig)) },
    hint1: { text: 'Die erste Zahl ist die x-Koordinate (nach rechts bzw. links), die zweite die y-Koordinate (nach oben bzw. unten).', formula: null },
    hint2: { text: `Gehe vom Ursprung O aus ${einheiten(x)} nach ${x > 0 ? 'rechts' : 'links'} und dann ${einheiten(y)} nach ${y > 0 ? 'oben' : 'unten'}.`, formula: null },
    solution: [satz(`Vom Ursprung ${Math.abs(x)} nach ${x > 0 ? 'rechts' : 'links'} und ${Math.abs(y)} nach ${y > 0 ? 'oben' : 'unten'}: Dort liegt ${richtig}.`), { text: 'Also:', formula: koordTex(richtig, x, y) }],
  };
}

function quadrant(rand: RandomSource): ZwDraft {
  const x = rand.pick([-1, 1]) * rand.int(1, 9);
  const y = rand.pick([-1, 1]) * rand.int(1, 9);
  const q = QUADRANT(x, y);
  return {
    variant: 'quadrant',
    params: { x, y },
    prompt: 'Wähle aus: In welchem Quadranten liegt der Punkt P?',
    promptFormula: koordTex('P', x, y),
    antwort: { art: 'auswahl', optionen: optionen(`im ${ROEMISCH[q]}. Quadranten`, [1, 2, 3, 4].filter((k) => k !== q).map((k) => `im ${ROEMISCH[k]}. Quadranten`)) },
    hint1: { text: 'Die Quadranten werden gegen den Uhrzeigersinn nummeriert; der I. Quadrant liegt rechts oben.', formula: null },
    hint2: { text: 'I: x > 0, y > 0; II: x < 0, y > 0; III: x < 0, y < 0; IV: x > 0, y < 0.', formula: null },
    solution: [satz(`x = ${z(x)} ist ${x > 0 ? 'positiv' : 'negativ'}, y = ${z(y)} ist ${y > 0 ? 'positiv' : 'negativ'}.`), satz(`P liegt im ${ROEMISCH[q]}. Quadranten.`)],
  };
}

function koordinatenWaehlen(rand: RandomSource): ZwDraft {
  const { x, y, pts } = kandidaten(rand);
  return {
    variant: 'koordinaten-waehlen',
    params: { x, y },
    prompt: 'Wähle die Koordinaten des Punktes Q aus.',
    figure: skizze({ koordinaten: BEREICH, punkte: [punkt('Q', x, y)] }),
    antwort: {
      art: 'auswahl',
      optionen: optionen(koordText('Q', x, y), pts.slice(1).map((p) => koordText('Q', p.x, p.y)), { richtig: koordTex('Q', x, y), falsch: pts.slice(1).map((p) => koordTex('Q', p.x, p.y)) }),
    },
    hint1: { text: 'Zuerst kommt die x-Koordinate, dann die y-Koordinate.', formula: null },
    hint2: { text: 'Achte auf die Vorzeichen: links vom Ursprung und unterhalb des Ursprungs sind die Koordinaten negativ.', formula: null },
    solution: [satz(`Q liegt ${einheiten(x)} ${x > 0 ? 'rechts' : 'links'} und ${einheiten(y)} ${y > 0 ? 'oberhalb' : 'unterhalb'} des Ursprungs.`), { text: 'Also:', formula: koordTex('Q', x, y) }],
  };
}

function verschieben(rand: RandomSource): ZwDraft {
  const x = wert(rand);
  const y = wert(rand);
  const richtung = rand.pick(['rechts', 'links', 'oben', 'unten'] as const);
  const n = rand.int(2, 6);
  const dx = richtung === 'rechts' ? n : richtung === 'links' ? -n : 0;
  const dy = richtung === 'oben' ? n : richtung === 'unten' ? -n : 0;
  const fragX = dx !== 0;
  const ergebnis = fragX ? x + dx : y + dy;
  return {
    variant: 'verschieben',
    params: { x, y, richtung, n },
    prompt: `Der Punkt P wird um ${einheiten(n)} nach ${richtung} verschoben. Gib die ${fragX ? 'x' : 'y'}-Koordinate des neuen Punktes P′ an.`,
    promptFormula: koordTex('P', x, y),
    antwort: { art: 'zahl', wert: ergebnis },
    hint1: { text: `Eine Verschiebung nach ${richtung} ändert nur die ${fragX ? 'x' : 'y'}-Koordinate.`, formula: null },
    hint2: { text: `Nach ${richtung === 'rechts' || richtung === 'oben' ? 'rechts bzw. oben wird addiert' : 'links bzw. unten wird subtrahiert'}.`, formula: null },
    solution: [{ text: `${fragX ? 'x' : 'y'}-Koordinate von P′:`, formula: `${zk(fragX ? x : y)} ${richtung === 'rechts' || richtung === 'oben' ? '+' : '-'} ${n} = ${zk(ergebnis)}` }, satz(`Die ${fragX ? 'x' : 'y'}-Koordinate von P′ ist ${z(ergebnis)}.`)],
  };
}

function rechteck(rand: RandomSource): ZwDraft {
  const x1 = rand.int(-5, 0);
  const x2 = rand.int(x1 + 2, 5);
  const y1 = rand.int(-5, 0);
  const y2 = rand.int(y1 + 2, 5);
  const fragX = rand.bool();
  return {
    variant: 'rechteck-ergaenzen',
    params: { x1, x2, y1, y2, fragX },
    prompt: `Die Punkte A, B und C sind Eckpunkte des Rechtecks ABCD (Seiten parallel zu den Achsen). Gib die ${fragX ? 'x' : 'y'}-Koordinate des fehlenden Eckpunktes D an.`,
    figure: skizze({ koordinaten: BEREICH, punkte: [punkt('A', x1, y1), punkt('B', x2, y1), punkt('C', x2, y2)], linien: [{ von: 'A', bis: 'B', art: 'strecke', name: null, stil: 'normal' }, { von: 'B', bis: 'C', art: 'strecke', name: null, stil: 'normal' }] }),
    antwort: { art: 'zahl', wert: fragX ? x1 : y2 },
    hint1: { text: 'D liegt senkrecht über bzw. unter A und waagrecht neben C.', formula: null },
    hint2: { text: 'D hat dieselbe x-Koordinate wie A und dieselbe y-Koordinate wie C.', formula: null },
    solution: [{ text: 'Eckpunkte:', formula: `${koordTex('A', x1, y1)},\\; ${koordTex('C', x2, y2)} \\;\\Rightarrow\\; ${koordTex('D', x1, y2)}` }, satz(`Die ${fragX ? 'x' : 'y'}-Koordinate von D ist ${z(fragX ? x1 : y2)}.`)],
  };
}

export const kos01 = zwGenerator(GENERATOR_ID, 'RS-M5-LB3', 5, [
  (r) => (r.bool() ? ablesen(r) : punktWaehlen(r)),
  (r) => (r.bool() ? quadrant(r) : koordinatenWaehlen(r)),
  (r) => (r.bool() ? verschieben(r) : rechteck(r)),
]);
