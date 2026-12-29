// M06-SYM-02: Achsensymmetrische Figuren, Anzahl der Symmetrieachsen, Folgerungen aus der Symmetrie
// (GW6-25, GW6-26, Herr Winkel). LehrplanPLUS Realschule 6, Lernbereich 2. Keine Winkelsumme im Dreieck (erst Jgst. 7).
//
// Niveau 1: Anzahl der Symmetrieachsen eines gezeichneten Vierecks bzw. Dreiecks.
// Niveau 2: Basiswinkel (auch 45° im gleichschenklig-rechtwinkligen Dreieck) und halbierte Größen im gleichschenkligen Dreieck; Figur mit genau k Achsen wählen.
// Niveau 3: Viereck aus der Lage seiner Symmetrieachsen bestimmen; Figur ohne Symmetrieachse wählen.

import type { RandomSource } from '../random';
import type { ZwDraft } from './zwHelpers';
import { optionen, satz, skizze, waehle, zwGenerator } from './zwHelpers';
import type { ViereckArt } from './zwFiguren';
import { SYMMETRIEACHSEN, VIERECK_NAME, dreieckAusSeiten, viereck } from './zwFiguren';

const GENERATOR_ID = 'M06-SYM-02';
const ARTEN: readonly ViereckArt[] = ['quadrat', 'rechteck', 'raute', 'parallelogramm', 'drachenviereck', 'trapez'];
const MIT_ARTIKEL: Record<ViereckArt, string> = {
  quadrat: 'Das Quadrat',
  rechteck: 'Das Rechteck',
  raute: 'Die Raute',
  parallelogramm: 'Das Parallelogramm',
  drachenviereck: 'Das Drachenviereck',
  trapez: 'Das gleichschenklige Trapez',
};
const UNBESTIMMT: Record<ViereckArt, string> = {
  quadrat: 'ein Quadrat',
  rechteck: 'ein Rechteck',
  raute: 'eine Raute',
  parallelogramm: 'ein Parallelogramm',
  drachenviereck: 'ein Drachenviereck',
  trapez: 'ein gleichschenkliges Trapez',
};
const ACHSEN_TEXT = (n: number): string => (n === 1 ? 'eine Symmetrieachse' : n === 0 ? 'keine Symmetrieachse' : `${n} Symmetrieachsen`);

function anzahlViereck(rand: RandomSource): ZwDraft {
  const art = rand.pick(ARTEN);
  const n = SYMMETRIEACHSEN[art];
  const lage: Record<ViereckArt, string> = {
    quadrat: 'Beim Quadrat sind beide Diagonalen und beide Verbindungsstrecken der Mittelpunkte gegenüberliegender Seiten Symmetrieachsen.',
    rechteck: 'Beim Rechteck sind die beiden Geraden durch die Mittelpunkte gegenüberliegender Seiten Symmetrieachsen, die Diagonalen nicht.',
    raute: 'Bei der Raute sind die beiden Diagonalen Symmetrieachsen.',
    parallelogramm: 'Ein Parallelogramm, das weder Rechteck noch Raute ist, hat keine Symmetrieachse. Es ist aber punktsymmetrisch.',
    drachenviereck: 'Beim Drachenviereck ist genau eine Diagonale Symmetrieachse.',
    trapez: 'Beim gleichschenkligen Trapez ist die Gerade durch die Mittelpunkte der beiden parallelen Seiten Symmetrieachse.',
  };
  return {
    variant: 'anzahl-viereck',
    params: { art },
    prompt: `Das Viereck ABCD ist ${UNBESTIMMT[art]}. Gib an, wie viele Symmetrieachsen es hat.`,
    figure: skizze({ raster: true, punkte: viereck(rand, art), polygone: [{ punkte: ['A', 'B', 'C', 'D'], flaeche: true }] }),
    antwort: { art: 'zahl', wert: n },
    hint1: { text: 'Eine Symmetrieachse teilt die Figur so, dass beim Falten beide Hälften genau aufeinanderliegen.', formula: null },
    hint2: { text: 'Prüfe die beiden Diagonalen und die Geraden durch die Mittelpunkte gegenüberliegender Seiten.', formula: null },
    solution: [satz(lage[art]), satz(`${MIT_ARTIKEL[art]} hat ${ACHSEN_TEXT(n)}.`)],
  };
}

function anzahlDreieck(rand: RandomSource): ZwDraft {
  const art = rand.pick(['gleichseitig', 'gleichschenklig', 'allgemein'] as const);
  let a: number, b: number, c: number;
  if (art === 'gleichseitig') a = b = c = rand.int(4, 7);
  else if (art === 'gleichschenklig') {
    c = rand.int(3, 8);
    a = b = rand.int(Math.max(3, Math.ceil(c / 2) + 1), 8);
    if (a === c) c = c > 3 ? c - 1 : c + 2;
  } else {
    const t = waehle(rand, [3, 4, 5, 6, 7, 8], 3).sort((x, y) => x - y);
    [a, b, c] = t[0]! + t[1]! > t[2]! ? [t[0]!, t[1]!, t[2]!] : [5, 6, 7];
  }
  const n = art === 'gleichseitig' ? 3 : art === 'gleichschenklig' ? 1 : 0;
  const name = art === 'gleichseitig' ? 'gleichseitiges Dreieck' : art === 'gleichschenklig' ? 'gleichschenkliges Dreieck, das nicht gleichseitig ist' : 'Dreieck mit drei verschieden langen Seiten';
  return {
    variant: 'anzahl-dreieck',
    params: { art, a, b, c },
    prompt: 'Die Seitenlängen des Dreiecks ABC sind angegeben. Gib an, wie viele Symmetrieachsen das Dreieck hat.',
    figure: skizze({
      punkte: dreieckAusSeiten(a, b, c, rand.int(0, 5) * 15),
      polygone: [{ punkte: ['A', 'B', 'C'], flaeche: true }],
      streckenText: [
        { von: 'B', bis: 'C', text: `${a} cm` },
        { von: 'C', bis: 'A', text: `${b} cm` },
        { von: 'A', bis: 'B', text: `${c} cm` },
      ],
    }),
    antwort: { art: 'zahl', wert: n },
    hint1: { text: 'Eine Symmetrieachse eines Dreiecks geht durch eine Ecke und den Mittelpunkt der gegenüberliegenden Seite.', formula: null },
    hint2: { text: 'Das klappt nur, wenn die beiden Seiten an dieser Ecke gleich lang sind.', formula: null },
    solution: [satz(`Das ist ein ${name}.`), satz(`Es hat ${ACHSEN_TEXT(n)}.`)],
  };
}

function achseHalbiert(rand: RandomSource): ZwDraft {
  const fall = rand.pick(['basiswinkel', 'basiswinkel', 'spitze', 'basis', 'rechtwinklig'] as const);
  if (fall === 'rechtwinklig') {
    const a = rand.int(3, 18);
    return {
      variant: 'basiswinkel-45',
      params: { a },
      prompt: `Ein Quadrat mit der Seitenlänge ${a} cm wird entlang einer Diagonale in zwei Dreiecke zerschnitten. Jedes Dreieck ist gleichschenklig-rechtwinklig. Die Diagonale ist eine Symmetrieachse des Quadrats. Wie groß ist jeder Basiswinkel eines solchen Dreiecks? Gib das Ergebnis in Grad an.`,
      antwort: { art: 'zahl', wert: 45 },
      hint1: { text: 'Die Basiswinkel liegen an den Enden der Diagonale, also in Ecken des Quadrats.', formula: null },
      hint2: { text: 'Die Diagonale ist Symmetrieachse und halbiert deshalb die rechten Winkel des Quadrats.', formula: null },
      solution: [satz('Jeder Basiswinkel ist die Hälfte eines rechten Winkels des Quadrats.'), { text: 'Basiswinkel:', formula: '90^\\circ : 2 = 45^\\circ' }, satz('In jedem gleichschenklig-rechtwinkligen Dreieck sind die Basiswinkel 45° groß.')],
    };
  }
  if (fall === 'basiswinkel') {
    const w = rand.int(8, 17) * 5 + rand.pick([0, 0, 2, 3]);
    return {
      variant: 'basiswinkel',
      params: { w },
      prompt: `Das Dreieck ABC ist gleichschenklig mit der Basis AB. Der Winkel α bei A ist ${w}° groß. Wie groß ist der Winkel β bei B? Gib das Ergebnis in Grad an.`,
      antwort: { art: 'zahl', wert: w },
      hint1: { text: 'Das gleichschenklige Dreieck ist achsensymmetrisch. Die Symmetrieachse geht durch C und den Mittelpunkt der Basis.', formula: null },
      hint2: { text: 'Bei der Spiegelung an dieser Achse wird A auf B abgebildet, also auch α auf β.', formula: null },
      solution: [satz('Die Spiegelung an der Symmetrieachse bildet α auf β ab und ist winkeltreu.'), { text: 'Also gilt:', formula: `\\beta = \\alpha = ${w}^\\circ` }],
    };
  }
  if (fall === 'spitze') {
    const g = rand.int(5, 30) * 4;
    return {
      variant: 'spitze-halbiert',
      params: { g },
      prompt: `Das Dreieck ABC ist gleichschenklig mit der Basis AB. Der Winkel γ an der Spitze C ist ${g}° groß. Die Symmetrieachse zerlegt γ in zwei Teilwinkel. Wie groß ist jeder dieser Teilwinkel? Gib das Ergebnis in Grad an.`,
      antwort: { art: 'zahl', wert: g / 2 },
      hint1: { text: 'Die beiden Teilwinkel werden durch die Spiegelung aufeinander abgebildet.', formula: null },
      hint2: { text: 'Die Symmetrieachse ist also die Winkelhalbierende von γ.', formula: null },
      solution: [satz('Die Symmetrieachse halbiert den Winkel an der Spitze.'), { text: 'Teilwinkel:', formula: `${g}^\\circ : 2 = ${g / 2}^\\circ` }],
    };
  }
  const c = rand.int(2, 30) * 2;
  return {
    variant: 'basis-halbiert',
    params: { c },
    prompt: `Das Dreieck ABC ist gleichschenklig mit der Basis AB. Die Basis ist ${c} cm lang. Die Symmetrieachse schneidet die Basis im Punkt M. Wie weit ist M von A entfernt? Gib das Ergebnis in cm an.`,
    antwort: { art: 'zahl', wert: c / 2 },
    hint1: { text: 'Die Spiegelung an der Symmetrieachse bildet A auf B ab und lässt M fest.', formula: null },
    hint2: { text: 'M ist also gleich weit von A und von B entfernt.', formula: null },
    solution: [satz('Die Symmetrieachse ist die Mittelsenkrechte der Basis; M ist der Mittelpunkt von AB.'), { text: 'Abstand:', formula: `${c}\\,\\text{cm} : 2 = ${c / 2}\\,\\text{cm}` }],
  };
}

const FIGUREN: readonly { text: string; n: number }[] = [
  { text: 'Quadrat', n: 4 },
  { text: 'Rechteck, das kein Quadrat ist', n: 2 },
  { text: 'Raute, die kein Quadrat ist', n: 2 },
  { text: 'Parallelogramm, das weder Rechteck noch Raute ist', n: 0 },
  { text: 'Drachenviereck, das keine Raute ist', n: 1 },
  { text: 'gleichschenkliges Trapez, das kein Rechteck ist', n: 1 },
  { text: 'gleichseitiges Dreieck', n: 3 },
  { text: 'gleichschenkliges Dreieck, das nicht gleichseitig ist', n: 1 },
  { text: 'Dreieck mit drei verschieden langen Seiten', n: 0 },
];

function genauK(rand: RandomSource): ZwDraft {
  const k = rand.pick([1, 2, 3, 4]);
  const richtig = rand.pick(FIGUREN.filter((f) => f.n === k));
  const falsch = waehle(rand, FIGUREN.filter((f) => f.n !== k), 3);
  return {
    variant: 'genau-k-achsen',
    params: { k, r: richtig.text, f: falsch.map((f) => f.text) },
    prompt: `Wähle die Figur aus, die genau ${k === 1 ? 'eine Symmetrieachse' : `${k} Symmetrieachsen`} hat.`,
    antwort: { art: 'auswahl', optionen: optionen(richtig.text, falsch.map((f) => f.text)) },
    hint1: { text: 'Skizziere jede Figur und falte sie in Gedanken entlang möglicher Achsen.', formula: null },
    hint2: { text: 'Quadrat 4, Rechteck und Raute je 2, Drachenviereck und gleichschenkliges Trapez je 1; gleichseitiges Dreieck 3, gleichschenkliges Dreieck 1.', formula: null },
    solution: [satz(`Richtig: ${richtig.text}.`), ...falsch.map((f) => satz(`${f.text}: ${ACHSEN_TEXT(f.n)}.`))],
  };
}

const LAGE: readonly { text: string; art: ViereckArt }[] = [
  { text: 'Beide Diagonalen sind Symmetrieachsen, die Geraden durch die Mittelpunkte gegenüberliegender Seiten aber nicht.', art: 'raute' },
  { text: 'Die beiden Geraden durch die Mittelpunkte gegenüberliegender Seiten sind Symmetrieachsen, die Diagonalen aber nicht.', art: 'rechteck' },
  { text: 'Genau eine Diagonale ist Symmetrieachse, sonst gibt es keine.', art: 'drachenviereck' },
  { text: 'Die einzige Symmetrieachse geht durch die Mittelpunkte zweier zueinander paralleler Seiten.', art: 'trapez' },
  { text: 'Beide Diagonalen und beide Geraden durch die Mittelpunkte gegenüberliegender Seiten sind Symmetrieachsen.', art: 'quadrat' },
];

function diagonalenAchsen(rand: RandomSource): ZwDraft {
  const l = rand.pick(LAGE);
  const name = (a: ViereckArt): string => VIERECK_NAME[a].charAt(0).toUpperCase() + VIERECK_NAME[a].slice(1);
  const falsch = waehle(rand, ARTEN.filter((a) => a !== l.art), 3).map(name);
  return {
    variant: 'achsen-lage',
    params: { art: l.art, f: falsch },
    prompt: `Von einem Viereck ist bekannt: ${l.text} Um welches Viereck handelt es sich?`,
    antwort: { art: 'auswahl', optionen: optionen(name(l.art), falsch) },
    hint1: { text: 'Zeichne die Vierecke und trage die Diagonalen und die Verbindungen gegenüberliegender Seitenmitten ein.', formula: null },
    hint2: { text: 'Prüfe für jede dieser Linien, ob beim Falten die Hälften aufeinanderliegen.', formula: null },
    solution: [satz(`Die Beschreibung trifft nur auf ${UNBESTIMMT[l.art]} zu.`), satz(`Es ist ${UNBESTIMMT[l.art]}.`)],
  };
}

function keineAchse(rand: RandomSource): ZwDraft {
  const ohne = FIGUREN.filter((f) => f.n === 0);
  const richtig = rand.pick(ohne);
  const falsch = waehle(rand, FIGUREN.filter((f) => f.n > 0), 3);
  return {
    variant: 'keine-achse',
    params: { r: richtig.text, f: falsch.map((f) => f.text) },
    prompt: 'Wähle die Figur aus, die keine Symmetrieachse hat.',
    antwort: { art: 'auswahl', optionen: optionen(richtig.text, falsch.map((f) => f.text)) },
    hint1: { text: 'Eine Figur mit zwei gleich langen Nachbarseiten oder einem rechten Winkel an der richtigen Stelle hat oft eine Achse.', formula: null },
    hint2: { text: 'Gesucht ist eine Figur, bei der keine Faltlinie die beiden Hälften zur Deckung bringt.', formula: null },
    solution: [satz(`Richtig: ${richtig.text}.`), ...falsch.map((f) => satz(`${f.text}: ${ACHSEN_TEXT(f.n)}.`))],
  };
}

export const sym02 = zwGenerator(GENERATOR_ID, 'RS-M6-LB2', 6, [
  (r) => (r.int(0, 2) > 0 ? anzahlViereck(r) : anzahlDreieck(r)),
  (r) => (r.bool() ? achseHalbiert(r) : genauK(r)),
  (r) => (r.bool() ? diagonalenAchsen(r) : keineAchse(r)),
]);
