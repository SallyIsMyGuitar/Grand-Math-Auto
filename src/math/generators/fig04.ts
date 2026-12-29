// M05-FIG-04: Dreiecksarten und besondere Vierecke mit ihren Eigenschaften (GW5-28, GW5-29, Herr Winkel).
// LehrplanPLUS Realschule 5, Lernbereich 3. Vierecke: Quadrat, Rechteck, Raute, Parallelogramm, Drachenviereck,
// gleichschenkliges Trapez. Die Winkelsumme im Dreieck wird nicht vorausgesetzt (alle Winkel sind angegeben).
//
// Niveau 1: Dreieck nach Winkeln einteilen; abgebildetes Viereck benennen (Antworten ohne Ober-/Unterbegriffe,
//           damit genau eine Bezeichnung zutrifft).
// Niveau 2: Dreieck nach Seiten einteilen; zutreffende Eigenschaft eines Vierecks wählen.
// Niveau 3: Dreieck nach Seiten und Winkeln einteilen.

import type { RandomSource } from '../random';
import type { ZwDraft } from './zwHelpers';
import { optionen, satz, skizze, waehle, zwGenerator } from './zwHelpers';
import type { ViereckArt } from './zwFiguren';
import { VIERECK_NAME, dreieckAusSeiten, dreieckAusWinkeln, dreiecksWinkel, istAuch, viereck } from './zwFiguren';

const GENERATOR_ID = 'M05-FIG-04';

type WArt = 'spitzwinklig' | 'rechtwinklig' | 'stumpfwinklig';

/** Winkel (Vielfache von 5°, jeder mindestens 25°) passend zur Art; der besondere Winkel ist zufällig α, β oder γ. */
function winkelTripel(rand: RandomSource, art: WArt): [number, number, number] {
  for (let v = 0; v < 100; v++) {
    let w: number[];
    if (art === 'rechtwinklig') {
      const a = rand.int(5, 13) * 5;
      w = [90, a, 90 - a];
    } else if (art === 'stumpfwinklig') {
      const g = rand.int(20, 26) * 5;
      const a = rand.int(5, (155 - g) / 5) * 5;
      w = [g, a, 180 - g - a];
    } else {
      const a = rand.int(8, 17) * 5;
      const b = rand.int(Math.max(8, (90 - a) / 5 + 1), 17) * 5;
      w = [a, b, 180 - a - b];
      if (w.some((x) => x >= 90)) continue;
    }
    if (w.some((x) => x < 25)) continue;
    const k = rand.int(0, 2);
    const r = [w[(3 - k) % 3]!, w[(4 - k) % 3]!, w[(5 - k) % 3]!];
    return [r[0]!, r[1]!, r[2]!];
  }
  return art === 'rechtwinklig' ? [90, 50, 40] : art === 'stumpfwinklig' ? [110, 40, 30] : [60, 70, 50];
}

const W_ERKL: Record<WArt, string> = {
  spitzwinklig: 'Alle drei Winkel sind spitze Winkel (kleiner als 90°).',
  rechtwinklig: 'Ein Winkel ist ein rechter Winkel (90°).',
  stumpfwinklig: 'Ein Winkel ist ein stumpfer Winkel (größer als 90°).',
};

function dreieckWinkel(rand: RandomSource): ZwDraft {
  const art = rand.pick(['spitzwinklig', 'rechtwinklig', 'stumpfwinklig'] as const);
  const [a, b, g] = winkelTripel(rand, art);
  const dreh = rand.int(0, 11) * 30;
  const pts = dreieckAusWinkeln(a, b, 6, dreh);
  const figure = skizze({
    punkte: pts,
    polygone: [{ punkte: ['A', 'B', 'C'], flaeche: true }],
    winkel: dreiecksWinkel([`α = ${a}°`, `β = ${b}°`, `γ = ${g}°`], [a === 90, b === 90, g === 90]),
  });
  return {
    variant: 'dreieck-winkel',
    params: { a, b, g, dreh },
    prompt: 'Wähle aus: Wie heißt das Dreieck ABC nach seinen Winkeln?',
    figure,
    antwort: { art: 'auswahl', optionen: optionen(`${art}es Dreieck`, (['spitzwinklig', 'rechtwinklig', 'stumpfwinklig'] as const).filter((x) => x !== art).map((x) => `${x}es Dreieck`)) },
    hint1: { text: 'Ein Dreieck wird nach seinem größten Winkel benannt.', formula: null },
    hint2: { text: 'Spitz: kleiner als 90°; recht: genau 90°; stumpf: größer als 90° und kleiner als 180°.', formula: null },
    solution: [satz(`Die Winkel sind ${a}°, ${b}° und ${g}°. ${W_ERKL[art]}`), satz(`Das Dreieck ist ${art}.`)],
  };
}

const ARTEN: readonly ViereckArt[] = ['rechteck', 'raute', 'parallelogramm', 'drachenviereck', 'trapez'];
const ALLE: readonly ViereckArt[] = ['quadrat', 'rechteck', 'raute', 'parallelogramm', 'drachenviereck', 'trapez'];

const MERKMAL: Record<ViereckArt, string> = {
  quadrat: 'vier gleich lange Seiten und vier rechte Winkel',
  rechteck: 'vier rechte Winkel, aber nicht alle Seiten gleich lang',
  raute: 'vier gleich lange Seiten, aber keine rechten Winkel',
  parallelogramm: 'je zwei gegenüberliegende Seiten parallel, aber weder gleich lange Nachbarseiten noch rechte Winkel',
  drachenviereck: 'zwei Paare gleich langer Nachbarseiten und eine Diagonale als Symmetrieachse, aber nicht vier gleich lange Seiten',
  trapez: 'genau zwei parallele Seiten und zwei gleich lange Schenkel; es ist achsensymmetrisch',
};

function viereckErkennen(rand: RandomSource): ZwDraft {
  const art = rand.pick(ARTEN);
  const pts = viereck(rand, art);
  // Nur Bezeichnungen, die auf das abgebildete Viereck NICHT zutreffen, sind Ablenker.
  const falsch = waehle(rand, ALLE.filter((x) => !istAuch(art, x)), 3);
  return {
    variant: 'viereck-erkennen',
    params: { art, punkte: pts.map((p) => [p.x, p.y]) },
    prompt: 'Wähle aus: Um welches besondere Viereck handelt es sich? Alle Kästchen sind gleich groß.',
    figure: skizze({ raster: true, punkte: pts, polygone: [{ punkte: ['A', 'B', 'C', 'D'], flaeche: true }] }),
    antwort: { art: 'auswahl', optionen: optionen(VIERECK_NAME[art], falsch.map((x) => VIERECK_NAME[x])) },
    hint1: { text: 'Prüfe mit dem Gitter: Welche Seiten sind parallel? Gibt es rechte Winkel? Welche Seiten sind gleich lang?', formula: null },
    hint2: { text: 'Prüfe auch, ob die Figur eine Symmetrieachse hat.', formula: null },
    solution: [satz(`Das Viereck hat ${MERKMAL[art]}.`), satz(`Es ist ${art === 'parallelogramm' || art === 'drachenviereck' || art === 'rechteck' ? 'ein' : art === 'trapez' ? 'ein' : 'eine'} ${VIERECK_NAME[art]}.`)],
  };
}

type SArt = 'gleichseitig' | 'gleichschenklig' | 'unregelmaessig';
const S_TEXT: Record<SArt, string> = {
  gleichseitig: 'Das Dreieck ist gleichseitig.',
  gleichschenklig: 'Das Dreieck ist gleichschenklig, aber nicht gleichseitig.',
  unregelmaessig: 'Das Dreieck hat keine zwei gleich langen Seiten.',
};

function dreieckSeiten(rand: RandomSource): ZwDraft {
  const art = rand.pick(['gleichseitig', 'gleichschenklig', 'unregelmaessig'] as const);
  let s: [number, number, number];
  if (art === 'gleichseitig') {
    const x = rand.int(3, 8);
    s = [x, x, x];
  } else if (art === 'gleichschenklig') {
    const schenkel = rand.int(4, 8);
    let basis = rand.int(3, 2 * schenkel - 2);
    if (basis === schenkel) basis += 1;
    const lage = rand.int(0, 2);
    s = lage === 0 ? [basis, schenkel, schenkel] : lage === 1 ? [schenkel, basis, schenkel] : [schenkel, schenkel, basis];
  } else {
    for (;;) {
      const t = [rand.int(3, 9), rand.int(3, 9), rand.int(3, 9)] as [number, number, number];
      const [p, q, r] = [...t].sort((x, y) => x - y) as [number, number, number];
      if (p !== q && q !== r && p + q > r + 1) {
        s = t;
        break;
      }
    }
  }
  const dreh = rand.int(0, 11) * 30;
  const pts = dreieckAusSeiten(s[0], s[1], s[2], dreh);
  const figure = skizze({
    punkte: pts,
    polygone: [{ punkte: ['A', 'B', 'C'], flaeche: true }],
    streckenText: [
      { von: 'B', bis: 'C', text: `${s[0]} cm` },
      { von: 'C', bis: 'A', text: `${s[1]} cm` },
      { von: 'A', bis: 'B', text: `${s[2]} cm` },
    ],
  });
  return {
    variant: 'dreieck-seiten',
    params: { s: [...s], dreh },
    prompt: 'Wähle aus: Welche Aussage über die Seiten des Dreiecks ABC trifft zu?',
    figure,
    antwort: { art: 'auswahl', optionen: optionen(S_TEXT[art], (Object.keys(S_TEXT) as SArt[]).filter((x) => x !== art).map((x) => S_TEXT[x])) },
    hint1: { text: 'Vergleiche die drei angegebenen Seitenlängen.', formula: null },
    hint2: { text: 'Gleichschenklig: mindestens zwei Seiten gleich lang. Gleichseitig: alle drei Seiten gleich lang.', formula: null },
    solution: [satz(`Die Seiten sind ${s[0]} cm, ${s[1]} cm und ${s[2]} cm lang.`), satz(S_TEXT[art])],
  };
}

const EIGENSCHAFTEN: readonly { readonly satz: string; readonly kurz: string; readonly gilt: readonly ViereckArt[] }[] = [
  { satz: 'sind gegenüberliegende Seiten parallel', kurz: 'gegenüberliegende Seiten parallel', gilt: ['quadrat', 'rechteck', 'raute', 'parallelogramm'] },
  { satz: 'sind alle vier Seiten gleich lang', kurz: 'alle Seiten gleich lang', gilt: ['quadrat', 'raute'] },
  { satz: 'sind alle vier Winkel rechte Winkel', kurz: 'vier rechte Winkel', gilt: ['quadrat', 'rechteck'] },
  { satz: 'sind die beiden Diagonalen gleich lang', kurz: 'Diagonalen gleich lang', gilt: ['quadrat', 'rechteck', 'trapez'] },
  { satz: 'stehen die beiden Diagonalen senkrecht aufeinander', kurz: 'Diagonalen senkrecht zueinander', gilt: ['quadrat', 'raute', 'drachenviereck'] },
  { satz: 'halbieren sich die beiden Diagonalen gegenseitig', kurz: 'Diagonalen halbieren sich gegenseitig', gilt: ['quadrat', 'rechteck', 'raute', 'parallelogramm'] },
];

const JEDEM: Record<ViereckArt, string> = {
  quadrat: 'jedem Quadrat',
  rechteck: 'jedem Rechteck',
  raute: 'jeder Raute',
  parallelogramm: 'jedem Parallelogramm',
  drachenviereck: 'jedem Drachenviereck',
  trapez: 'jedem gleichschenkligen Trapez',
};

const JEDES: Record<ViereckArt, string> = {
  quadrat: 'jedes Quadrat',
  rechteck: 'jedes Rechteck',
  raute: 'jede Raute',
  parallelogramm: 'jedes Parallelogramm',
  drachenviereck: 'jedes Drachenviereck',
  trapez: 'jedes gleichschenklige Trapez',
};

function aussage(art: ViereckArt, satzteil: string): string {
  return `Bei ${JEDEM[art]} ${satzteil}.`;
}

function viereckEigenschaft(rand: RandomSource): ZwDraft {
  // Beim Quadrat gelten alle Eigenschaften der Liste; es eignet sich daher nicht für diese Auswahl.
  const art = rand.pick(ARTEN);
  const wahr = EIGENSCHAFTEN.filter((e) => e.gilt.includes(art));
  const falsch = EIGENSCHAFTEN.filter((e) => !e.gilt.includes(art));
  const r = rand.pick(wahr);
  const f = waehle(rand, falsch, 3);
  const pts = viereck(rand, art);
  return {
    variant: 'viereck-eigenschaft',
    params: { art, eigenschaft: r.kurz },
    prompt: `Wähle die Aussage aus, die für ${JEDES[art]} gilt.`,
    figure: skizze({ raster: true, punkte: pts, polygone: [{ punkte: ['A', 'B', 'C', 'D'], flaeche: true }], linien: [{ von: 'A', bis: 'C', art: 'strecke', name: null, stil: 'hilfslinie' }, { von: 'B', bis: 'D', art: 'strecke', name: null, stil: 'hilfslinie' }] }),
    antwort: { art: 'auswahl', optionen: optionen(aussage(art, r.satz), f.map((e) => aussage(art, e.satz))) },
    hint1: { text: 'Die Abbildung zeigt ein Beispiel mit beiden Diagonalen. Eine Aussage muss aber für jedes Viereck dieser Art gelten.', formula: null },
    hint2: { text: 'Prüfe Seiten, Winkel und Diagonalen nacheinander.', formula: null },
    solution: [
      satz(`Bei ${JEDEM[art]} gilt immer: ${wahr.map((e) => e.kurz).join('; ')}.`),
      satz(`Nicht immer gilt: ${falsch.map((e) => e.kurz).join('; ')}.`),
      satz(`Richtig ist: ${aussage(art, r.satz)}`),
    ],
  };
}

type Kombi = 'gs-recht' | 'gs-spitz' | 'gs-stumpf' | 'recht-ungleich' | 'gleichseitig';
const KOMBI_TEXT: Record<Kombi, string> = {
  'gs-recht': 'gleichschenklig und rechtwinklig',
  'gs-spitz': 'gleichschenklig und spitzwinklig',
  'gs-stumpf': 'gleichschenklig und stumpfwinklig',
  'recht-ungleich': 'rechtwinklig, aber nicht gleichschenklig',
  gleichseitig: 'gleichseitig',
};

function dreieckBeides(rand: RandomSource): ZwDraft {
  const k = rand.pick(Object.keys(KOMBI_TEXT) as Kombi[]);
  const dreh = rand.int(0, 11) * 30;
  let pts;
  let winkelTexte: [string | null, string | null, string | null];
  let recht: [boolean, boolean, boolean] = [false, false, false];
  let seiten: { von: string; bis: string; text: string }[];
  let begruendung: string;
  /** Angegebene Maße; sie gehören zur Aufgabe und unterscheiden sie von anderen Dreiecken derselben Art. */
  let masse: number[];
  if (k === 'recht-ungleich') {
    const [p, q, r] = rand.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]] as const);
    // rechter Winkel bei C: a = |BC| = p, b = |CA| = q, c = |AB| = r
    pts = dreieckAusSeiten(p, q, r, dreh);
    winkelTexte = [null, null, '90°'];
    recht = [false, false, true];
    seiten = [{ von: 'B', bis: 'C', text: `${p} cm` }, { von: 'C', bis: 'A', text: `${q} cm` }, { von: 'A', bis: 'B', text: `${r} cm` }];
    begruendung = `Bei C liegt ein rechter Winkel; die Seiten ${p} cm, ${q} cm und ${r} cm sind verschieden lang.`;
    masse = [p, q, r];
  } else if (k === 'gleichseitig') {
    const x = rand.int(3, 7);
    pts = dreieckAusSeiten(x, x, x, dreh);
    winkelTexte = ['60°', '60°', '60°'];
    seiten = [{ von: 'B', bis: 'C', text: `${x} cm` }, { von: 'C', bis: 'A', text: `${x} cm` }, { von: 'A', bis: 'B', text: `${x} cm` }];
    begruendung = 'Alle drei Seiten sind gleich lang.';
    masse = [x, x, x];
  } else {
    // gleichschenklig mit Spitze C: α = β
    const spitze = k === 'gs-recht' ? 90 : k === 'gs-spitz' ? rand.pick([30, 40, 50, 70, 80]) : rand.pick([100, 110, 120, 130, 140]);
    const basisW = (180 - spitze) / 2;
    const schenkel = rand.int(4, 7);
    masse = [schenkel, schenkel, spitze];
    const c = 2 * schenkel * Math.sin(((spitze / 2) * Math.PI) / 180);
    pts = dreieckAusSeiten(schenkel, schenkel, c, dreh);
    winkelTexte = [`${basisW}°`, `${basisW}°`, k === 'gs-recht' ? null : `${spitze}°`];
    recht = [false, false, k === 'gs-recht'];
    seiten = [{ von: 'B', bis: 'C', text: `${schenkel} cm` }, { von: 'C', bis: 'A', text: `${schenkel} cm` }];
    begruendung = `Zwei Seiten sind ${schenkel} cm lang; der größte Winkel ist ${spitze}° groß${spitze === 90 ? ' (rechter Winkel)' : spitze > 90 ? ' (stumpf)' : ' (alle Winkel spitz)'}.`;
  }
  const falsch = waehle(rand, (Object.keys(KOMBI_TEXT) as Kombi[]).filter((x) => x !== k), 3);
  return {
    variant: 'dreieck-seiten-und-winkel',
    params: { kombi: k, masse, dreh },
    prompt: 'Wähle aus: Welche Bezeichnung passt zum Dreieck ABC? Achte auf die Seiten und auf die Winkel.',
    figure: skizze({ punkte: pts, polygone: [{ punkte: ['A', 'B', 'C'], flaeche: true }], winkel: dreiecksWinkel(winkelTexte, recht).filter((w) => w.beschriftung !== null || w.recht), streckenText: seiten }),
    antwort: { art: 'auswahl', optionen: optionen(`Das Dreieck ist ${KOMBI_TEXT[k]}.`, falsch.map((x) => `Das Dreieck ist ${KOMBI_TEXT[x]}.`)) },
    hint1: { text: 'Prüfe zuerst die Seiten (gleich lange Seiten?), dann den größten Winkel.', formula: null },
    hint2: { text: 'Ein rechter Winkel ist mit einem Punkt im Winkelbogen markiert.', formula: null },
    solution: [satz(begruendung), satz(`Das Dreieck ist ${KOMBI_TEXT[k]}.`)],
  };
}

export const fig04 = zwGenerator(GENERATOR_ID, 'RS-M5-LB3', 5, [
  (r) => (r.bool() ? dreieckWinkel(r) : viereckErkennen(r)),
  (r) => (r.bool() ? dreieckSeiten(r) : viereckEigenschaft(r)),
  (r) => dreieckBeides(r),
]);
