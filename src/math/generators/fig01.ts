// M05-FIG-01: Punkt, Strecke, Halbgerade und Gerade unterscheiden; Zugehörigkeit mit ∈ und ∉ (GW5-24, Herr Winkel).
// LehrplanPLUS Realschule 5, Lernbereich 3. Notation: Strecke mit Überstrich (E-03b); für die Halbgerade wird keine
// Kurzschreibweise abgefragt (nur der Begriff), weil die Schreibweise im Projekt nicht festgelegt ist.
//
// Niveau 1: Art der Linie erkennen; richtige Aussage mit ∈/∉ zu einer Geraden wählen.
// Niveau 2: richtige Aussage zu Gerade g und Strecke AB wählen (Punkte zwischen und außerhalb von A und B).
// Niveau 3: Anzahl der wahren Aussagen bestimmen.

import type { RandomSource } from '../random';
import type { ZwDraft } from './zwHelpers';
import { optionen, punkt, satz, skizze, waehle, zwGenerator } from './zwHelpers';

const GENERATOR_ID = 'M05-FIG-01';

const RICHTUNGEN: readonly [number, number][] = [[1, 0], [0, 1], [1, 1], [1, -1], [2, 1], [1, 2], [2, -1]];

const ART = {
  strecke: { name: 'Strecke', erkl: 'Eine Strecke hat zwei Endpunkte.' },
  halbgerade: { name: 'Halbgerade', erkl: 'Eine Halbgerade hat einen Anfangspunkt und ist in eine Richtung unbegrenzt.' },
  gerade: { name: 'Gerade', erkl: 'Eine Gerade hat keinen Anfangs- und keinen Endpunkt; sie ist in beide Richtungen unbegrenzt.' },
} as const;

function artErkennen(rand: RandomSource): ZwDraft {
  const art = rand.pick(['strecke', 'halbgerade', 'gerade'] as const);
  const d = rand.pick(RICHTUNGEN);
  const k = rand.int(2, 3);
  const A = punkt('A', 0, 0);
  const B = punkt('B', d[0] * k, d[1] * k);
  const [von, bis] = art === 'halbgerade' && rand.bool() ? ['B', 'A'] : ['A', 'B'];
  return {
    variant: 'art-erkennen',
    params: { art, d: [...d], k, von },
    prompt: 'Wähle aus: Wie heißt die abgebildete Linie durch die Punkte A und B?',
    figure: skizze({ punkte: [A, B], linien: [{ von, bis, art, name: null, stil: 'normal' }] }),
    antwort: { art: 'auswahl', optionen: optionen(ART[art].name, Object.values(ART).filter((x) => x.name !== ART[art].name).map((x) => x.name)) },
    hint1: { text: 'Achte darauf, ob die Linie an A bzw. an B endet oder darüber hinausgeht.', formula: null },
    hint2: { text: `${ART.strecke.erkl} ${ART.halbgerade.erkl} ${ART.gerade.erkl}`, formula: null },
    solution: [satz(art === 'strecke' ? 'Die Linie endet an A und an B.' : art === 'gerade' ? 'Die Linie geht über A und über B hinaus.' : `Die Linie beginnt in ${von} und geht über ${bis} hinaus.`), satz(`Es ist eine ${ART[art].name}.`)],
  };
}

interface Lage {
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly aufG: boolean;
  readonly aufAB: boolean;
}

/** Gerade g durch A und B (Gitterpunkte) und weitere Punkte auf und neben g. */
function lagen(rand: RandomSource, namen: readonly string[]): { d: [number, number]; A: Lage; B: Lage; weitere: Lage[] } {
  const d = rand.pick(RICHTUNGEN);
  const k = 3;
  const A: Lage = { name: 'A', x: 0, y: 0, aufG: true, aufAB: true };
  const B: Lage = { name: 'B', x: d[0] * k, y: d[1] * k, aufG: true, aufAB: true };
  const kandidaten: Omit<Lage, 'name'>[] = [];
  for (let t = -2; t <= 5; t++) {
    if (t === 0 || t === k) continue;
    kandidaten.push({ x: d[0] * t, y: d[1] * t, aufG: true, aufAB: t > 0 && t < k });
  }
  const versatz: [number, number][] = [[0, 1], [0, -1], [1, 0], [-1, 0], [0, 2], [2, 0], [-2, 0], [0, -2]];
  for (let t = -1; t <= 4; t++) {
    for (const v of versatz) {
      if (v[0] * d[1] - v[1] * d[0] === 0) continue;
      kandidaten.push({ x: d[0] * t + v[0], y: d[1] * t + v[1], aufG: false, aufAB: false });
    }
  }
  // Mindestens ein Punkt auf g und einer daneben, Punkte nicht zu nah beieinander.
  for (let v = 0; v < 50; v++) {
    const wahl = waehle(rand, kandidaten, namen.length);
    const ok = wahl.some((p) => p.aufG) && wahl.some((p) => !p.aufG) && wahl.every((p, i) => wahl.every((q, j) => i === j || Math.hypot(p.x - q.x, p.y - q.y) >= 1.4) && Math.hypot(p.x - A.x, p.y - A.y) >= 1 && Math.hypot(p.x - B.x, p.y - B.y) >= 1);
    if (ok) return { d, A, B, weitere: wahl.map((p, i) => ({ ...p, name: namen[i]! })) };
  }
  return { d, A, B, weitere: [{ name: namen[0]!, x: d[0] * 5, y: d[1] * 5, aufG: true, aufAB: false }, { name: namen[1]!, x: d[0] * 1 - d[1], y: d[1] * 1 + d[0], aufG: false, aufAB: false }] };
}

interface Aussage {
  readonly text: string;
  readonly formel: string;
  readonly wahr: boolean;
}

function aussagen(ps: readonly Lage[], mitStrecke: boolean): Aussage[] {
  const out: Aussage[] = [];
  for (const p of ps) {
    out.push({ text: `${p.name} ∈ g`, formel: `${p.name} \\in g`, wahr: p.aufG });
    out.push({ text: `${p.name} ∉ g`, formel: `${p.name} \\notin g`, wahr: !p.aufG });
    if (mitStrecke) {
      out.push({ text: `${p.name} ∈ AB (Strecke)`, formel: `${p.name} \\in \\overline{AB}`, wahr: p.aufAB });
      out.push({ text: `${p.name} ∉ AB (Strecke)`, formel: `${p.name} \\notin \\overline{AB}`, wahr: !p.aufAB });
    }
  }
  return out;
}

function figurLagen(l: ReturnType<typeof lagen>, alsGerade: boolean, zeigeAB: boolean) {
  const ps = [...(zeigeAB ? [l.A, l.B] : [l.A, l.B]), ...l.weitere];
  return skizze({
    raster: true,
    punkte: ps.map((p) => punkt(p.name, p.x, p.y, zeigeAB || (p.name !== 'A' && p.name !== 'B'))),
    linien: [{ von: 'A', bis: 'B', art: alsGerade ? 'gerade' : 'gerade', name: 'g', stil: 'normal' }],
  });
}

function zugehoerigkeit(rand: RandomSource, mitStrecke: boolean): ZwDraft {
  const l = lagen(rand, mitStrecke ? ['C', 'D', 'E'] : ['P', 'Q', 'R']);
  const alle = aussagen(l.weitere, mitStrecke);
  const wahr = alle.filter((a) => a.wahr);
  const falsch = alle.filter((a) => !a.wahr);
  const richtig = rand.pick(mitStrecke ? (wahr.filter((a) => a.formel.includes('overline')).length ? wahr.filter((a) => a.formel.includes('overline')) : wahr) : wahr);
  const f = waehle(rand, falsch, 3);
  return {
    variant: mitStrecke ? 'gerade-und-strecke' : 'zugehoerigkeit',
    params: { d: [...l.d], punkte: l.weitere.map((p) => [p.x, p.y]), mitStrecke },
    prompt: mitStrecke
      ? 'Die Gerade g verläuft durch die Punkte A und B. Wähle die richtige Aussage aus.'
      : 'Wähle die richtige Aussage über die Lage der Punkte zur Geraden g aus.',
    figure: figurLagen(l, true, mitStrecke),
    antwort: { art: 'auswahl', optionen: optionen(richtig.text, f.map((a) => a.text), { richtig: richtig.formel, falsch: f.map((a) => a.formel) }) },
    hint1: { text: '„∈“ bedeutet „liegt auf“, „∉“ bedeutet „liegt nicht auf“.', formula: 'P \\in g, \\quad Q \\notin g' },
    hint2: {
      text: mitStrecke ? 'Ein Punkt liegt auf der Strecke AB nur, wenn er auf g zwischen A und B liegt (oder A bzw. B ist).' : 'Prüfe für jeden Punkt im Gitter, ob die Gerade genau durch ihn hindurchgeht.',
      formula: null,
    },
    solution: [
      ...l.weitere.map((p) => satz(`${p.name} liegt ${p.aufG ? (mitStrecke ? (p.aufAB ? 'auf g zwischen A und B' : 'auf g, aber nicht zwischen A und B') : 'auf g') : 'nicht auf g'}.`)),
      { text: 'Richtig ist also:', formula: richtig.formel },
    ],
  };
}

function anzahlWahr(rand: RandomSource): ZwDraft {
  const l = lagen(rand, ['C', 'D', 'E']);
  const alle = aussagen(l.weitere, true);
  const liste = waehle(rand, alle, 4);
  const n = liste.filter((a) => a.wahr).length;
  return {
    variant: 'anzahl-wahr',
    params: { d: [...l.d], punkte: l.weitere.map((p) => [p.x, p.y]), aussagen: liste.map((a) => a.formel) },
    prompt: 'Die Gerade g verläuft durch die Punkte A und B. Wie viele der vier Aussagen sind wahr?',
    promptFormula: liste.map((a) => a.formel).join(' \\qquad '),
    figure: figurLagen(l, true, true),
    antwort: { art: 'zahl', wert: n },
    hint1: { text: '„∈“ bedeutet „liegt auf“, „∉“ bedeutet „liegt nicht auf“. Die Strecke AB reicht nur von A bis B.', formula: null },
    hint2: { text: 'Prüfe jede Aussage einzeln und zähle die wahren.', formula: null },
    solution: [...liste.map((a) => ({ text: a.wahr ? 'wahr:' : 'falsch:', formula: a.formel })), satz(`${n} der vier Aussagen ${n === 1 ? 'ist' : 'sind'} wahr.`)],
  };
}

export const fig01 = zwGenerator(GENERATOR_ID, 'RS-M5-LB3', 5, [
  (r) => (r.bool() ? artErkennen(r) : zugehoerigkeit(r, false)),
  (r) => zugehoerigkeit(r, true),
  (r) => anzahlWahr(r),
]);
