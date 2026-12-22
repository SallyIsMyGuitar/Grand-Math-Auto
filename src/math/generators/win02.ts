// M05-WIN-02: Scheitelwinkel sind gleich groß, Nebenwinkel ergänzen sich zu 180° (GW5-33, Herr Winkel).
// LehrplanPLUS Realschule 5, Lernbereich 3.
//
// Zwei Geraden g und h schneiden sich in S. Die vier Winkel heißen gegen den Uhrzeigersinn α, β, γ, δ;
// α und γ sowie β und δ sind Scheitelwinkel, benachbarte Winkel sind Nebenwinkel.
// Niveau 1: Nebenwinkel oder Scheitelwinkel eines gegebenen Winkels berechnen.
// Niveau 2: drei Geraden durch S: dritter Winkel eines gestreckten Winkels bzw. dessen Scheitelwinkel.
// Niveau 3: Bedingung im Text (Vielfaches, Unterschied, Summe zweier Scheitelwinkel), dann gesuchten Winkel berechnen.

import type { RandomSource } from '../random';
import type { ZwDraft } from './zwHelpers';
import { punkt, satz, skizze, zwGenerator } from './zwHelpers';

const GENERATOR_ID = 'M05-WIN-02';
const GR = ['α', 'β', 'γ', 'δ'] as const;
const GR_TEX = ['\\alpha', '\\beta', '\\gamma', '\\delta'] as const;

/** Winkel der vier Felder bei Schnittwinkel a (α = γ = a, β = δ = 180 − a). */
const werte = (a: number): number[] => [a, 180 - a, a, 180 - a];

/** Geradenkreuz; Winkel mit „=“ in der Beschriftung (gegeben oder gesucht) erhalten einen Bogen, die übrigen nur ihren Namen. */
function kreuzFigur(a: number, dreh: number, texte: readonly (string | null)[]) {
  const rad = (g: number): number => (g * Math.PI) / 180;
  const p = (n: string, w: number) => punkt(n, 4 * Math.cos(rad(w)), 4 * Math.sin(rad(w)), false);
  return skizze({
    punkte: [punkt('S', 0, 0), p('G1', dreh), p('H1', dreh + a), p('G2', dreh + 180), p('H2', dreh + a + 180)],
    linien: [
      { von: 'G2', bis: 'G1', art: 'gerade', name: 'g', stil: 'normal' },
      { von: 'H2', bis: 'H1', art: 'gerade', name: 'h', stil: 'normal' },
    ],
    winkel: [
      { scheitel: 'S', schenkel1: 'G1', schenkel2: 'H1', beschriftung: texte[0] ?? null, recht: false },
      { scheitel: 'S', schenkel1: 'H1', schenkel2: 'G2', beschriftung: texte[1] ?? null, recht: false },
      { scheitel: 'S', schenkel1: 'G2', schenkel2: 'H2', beschriftung: texte[2] ?? null, recht: false },
      { scheitel: 'S', schenkel1: 'H2', schenkel2: 'G1', beschriftung: texte[3] ?? null, recht: false },
    ]
      .filter((w) => w.beschriftung !== null)
      .map((w) => ({ ...w, bogen: w.beschriftung!.includes('=') })),
  });
}

function schnittwinkel(rand: RandomSource): number {
  let a = rand.int(6, 30) * 5;
  if (a === 90) a = 85;
  return a;
}

function einfach(rand: RandomSource): ZwDraft {
  const a = schnittwinkel(rand);
  const w = werte(a);
  const gegeben = rand.int(0, 3);
  const neben = rand.bool();
  const gesucht = neben ? (gegeben + (rand.bool() ? 1 : 3)) % 4 : (gegeben + 2) % 4;
  const texte = GR.map((g, i) => (i === gegeben ? `${g} = ${w[i]}°` : i === gesucht ? `${g} = ?` : g));
  const ergebnis = w[gesucht]!;
  return {
    variant: neben ? 'nebenwinkel' : 'scheitelwinkel',
    params: { a, gegeben, gesucht },
    prompt: `Die Geraden g und h schneiden sich im Punkt S. Berechne den Winkel ${GR[gesucht]}. Gib das Ergebnis in Grad an.`,
    figure: kreuzFigur(a, rand.int(0, 11) * 15, texte),
    antwort: { art: 'zahl', wert: ergebnis },
    hint1: { text: neben ? `${GR[gegeben]} und ${GR[gesucht]} liegen nebeneinander und bilden zusammen einen gestreckten Winkel.` : `${GR[gegeben]} und ${GR[gesucht]} liegen sich am Scheitel S gegenüber.`, formula: null },
    hint2: { text: neben ? 'Nebenwinkel ergänzen sich zu 180°.' : 'Scheitelwinkel sind gleich groß.', formula: null },
    solution: neben
      ? [{ text: `${GR[gesucht]} ist Nebenwinkel von ${GR[gegeben]}:`, formula: `${GR_TEX[gesucht]} = 180^\\circ - ${w[gegeben]}^\\circ = ${ergebnis}^\\circ` }, satz(`${GR[gesucht]} = ${ergebnis}°`)]
      : [{ text: `${GR[gesucht]} ist Scheitelwinkel von ${GR[gegeben]}:`, formula: `${GR_TEX[gesucht]} = ${GR_TEX[gegeben]} = ${ergebnis}^\\circ` }, satz(`${GR[gesucht]} = ${ergebnis}°`)],
  };
}

function dreiGeraden(rand: RandomSource): ZwDraft {
  // Drei Geraden durch S; drei benachbarte Winkel ε1, ε2, ε3 über g bilden einen gestreckten Winkel.
  const e1 = rand.int(5, 14) * 5;
  const e2 = rand.int(5, 14) * 5;
  const e3 = 180 - e1 - e2;
  const scheitel = rand.bool();
  const dreh = rand.int(0, 11) * 15;
  const rad = (g: number): number => (g * Math.PI) / 180;
  const p = (n: string, w: number) => punkt(n, 4 * Math.cos(rad(w)), 4 * Math.sin(rad(w)), false);
  const figure = skizze({
    punkte: [punkt('S', 0, 0), p('G1', dreh), p('G2', dreh + 180), p('H1', dreh + e1), p('H2', dreh + e1 + 180), p('K1', dreh + e1 + e2), p('K2', dreh + e1 + e2 + 180)],
    linien: [
      { von: 'G2', bis: 'G1', art: 'gerade', name: 'g', stil: 'normal' },
      { von: 'H2', bis: 'H1', art: 'gerade', name: 'h', stil: 'normal' },
      { von: 'K2', bis: 'K1', art: 'gerade', name: 'k', stil: 'normal' },
    ],
    winkel: [
      { scheitel: 'S', schenkel1: 'G1', schenkel2: 'H1', beschriftung: `${e1}°`, recht: false },
      { scheitel: 'S', schenkel1: 'H1', schenkel2: 'K1', beschriftung: `${e2}°`, recht: false },
      scheitel
        ? { scheitel: 'S', schenkel1: 'K2', schenkel2: 'G1', beschriftung: 'φ', recht: false }
        : { scheitel: 'S', schenkel1: 'K1', schenkel2: 'G2', beschriftung: 'φ', recht: false },
    ],
  });
  return {
    variant: scheitel ? 'drei-geraden-scheitel' : 'drei-geraden',
    params: { e1, e2, scheitel, dreh },
    prompt: 'Die Geraden g, h und k schneiden sich im Punkt S. Berechne den Winkel φ. Gib das Ergebnis in Grad an.',
    figure,
    antwort: { art: 'zahl', wert: e3 },
    hint1: { text: scheitel ? 'Suche den Scheitelwinkel von φ. Er liegt φ am Punkt S gegenüber und ist gleich groß.' : 'Die drei Winkel auf einer Seite der Geraden g bilden zusammen einen gestreckten Winkel.', formula: null },
    hint2: { text: 'Ein gestreckter Winkel ist 180° groß.', formula: null },
    solution: [
      ...(scheitel ? [satz('Der Scheitelwinkel von φ liegt neben den Winkeln mit ' + `${e1}° und ${e2}° auf derselben Seite von g; er ist so groß wie φ.`)] : []),
      { text: 'Gestreckter Winkel:', formula: `\\varphi = 180^\\circ - ${e1}^\\circ - ${e2}^\\circ = ${e3}^\\circ` },
      satz(`φ = ${e3}°`),
    ],
  };
}

function bedingung(rand: RandomSource): ZwDraft {
  const art = rand.pick(['vielfaches', 'unterschied', 'summe'] as const);
  let a: number;
  let text: string;
  let schritte: { text: string; formula: string | null }[];
  if (art === 'vielfaches') {
    const k = rand.pick([2, 3, 4, 5]);
    a = 180 / (k + 1);
    text = `Der Winkel β ist ${k === 2 ? 'doppelt' : k === 3 ? 'dreimal' : k === 4 ? 'viermal' : 'fünfmal'} so groß wie der Winkel α.`;
    schritte = [
      { text: 'α und β sind Nebenwinkel, also ergeben sie zusammen 180°. β ist ' + `${k}-mal so groß wie α:`, formula: `\\alpha + ${k} \\cdot \\alpha = 180^\\circ \\;\\Rightarrow\\; ${k + 1} \\cdot \\alpha = 180^\\circ \\;\\Rightarrow\\; \\alpha = ${a}^\\circ` },
    ];
  } else if (art === 'unterschied') {
    const d = rand.int(2, 10) * 10;
    a = (180 - d) / 2;
    text = `Der Winkel β ist um ${d}° größer als der Winkel α.`;
    schritte = [{ text: 'α und β ergeben zusammen 180°, β ist um ' + `${d}° größer:`, formula: `\\alpha + \\alpha + ${d}^\\circ = 180^\\circ \\;\\Rightarrow\\; 2 \\cdot \\alpha = ${180 - d}^\\circ \\;\\Rightarrow\\; \\alpha = ${a}^\\circ` }];
  } else {
    a = rand.int(5, 17) * 5;
    text = `Die Winkel α und γ sind zusammen ${2 * a}° groß.`;
    schritte = [{ text: 'α und γ sind Scheitelwinkel, also gleich groß:', formula: `\\alpha = ${2 * a}^\\circ : 2 = ${a}^\\circ` }];
  }
  const w = werte(a);
  const gesucht = rand.int(0, 3);
  const texte = GR.map((g, i) => (i === gesucht ? `${g} = ?` : g));
  const ergebnis = w[gesucht]!;
  const weiter =
    gesucht === 0
      ? []
      : gesucht === 2
        ? [{ text: 'γ ist Scheitelwinkel von α:', formula: `\\gamma = \\alpha = ${ergebnis}^\\circ` }]
        : [{ text: `${GR[gesucht]} ist Nebenwinkel von α:`, formula: `${GR_TEX[gesucht]} = 180^\\circ - ${a}^\\circ = ${ergebnis}^\\circ` }];
  return {
    variant: `bedingung-${art}`,
    params: { a, art, gesucht },
    prompt: `Die Geraden g und h schneiden sich im Punkt S. ${text} Berechne ${GR[gesucht]}. Gib das Ergebnis in Grad an.`,
    figure: kreuzFigur(a, rand.int(0, 11) * 15, texte),
    antwort: { art: 'zahl', wert: ergebnis },
    hint1: { text: 'Nebenwinkel ergänzen sich zu 180°, Scheitelwinkel sind gleich groß.', formula: null },
    hint2: { text: gesucht === 0 ? 'Ersetze in der Bedingung den zweiten Winkel mithilfe von α. So bleibt nur noch α als Unbekannte.' : `Berechne zuerst α und daraus ${GR[gesucht]}.`, formula: null },
    solution: [...schritte, ...weiter, satz(`${GR[gesucht]} = ${ergebnis}°`)],
  };
}

export const win02 = zwGenerator(GENERATOR_ID, 'RS-M5-LB3', 5, [(r) => einfach(r), (r) => dreiGeraden(r), (r) => bedingung(r)]);
