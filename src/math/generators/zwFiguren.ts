// Gemeinsame Figuren für Herrn Winkel (ZW-2, ZW-3): besondere Vierecke auf Gitterpunkten und Dreiecke aus Winkeln
// oder Seitenlängen. Nur Darstellung; alle Aufgabenwerte stammen aus den Parametern.

import type { GeoPunkt, SkizzenWinkel } from '../types';
import type { RandomSource } from '../random';
import { punkt } from './zwHelpers';

export type ViereckArt = 'quadrat' | 'rechteck' | 'raute' | 'parallelogramm' | 'drachenviereck' | 'trapez';

export const VIERECK_NAME: Record<ViereckArt, string> = {
  quadrat: 'Quadrat',
  rechteck: 'Rechteck',
  raute: 'Raute',
  parallelogramm: 'Parallelogramm',
  drachenviereck: 'Drachenviereck',
  trapez: 'gleichschenkliges Trapez',
};

/** Ist jedes Viereck der Art `a` auch eines der Art `b`? (Haus der Vierecke, gleichschenkliges Trapez einschließlich Rechteck) */
export function istAuch(a: ViereckArt, b: ViereckArt): boolean {
  if (a === b) return true;
  const ober: Record<ViereckArt, ViereckArt[]> = {
    quadrat: ['rechteck', 'raute', 'parallelogramm', 'drachenviereck', 'trapez'],
    rechteck: ['parallelogramm', 'trapez'],
    raute: ['parallelogramm', 'drachenviereck'],
    parallelogramm: [],
    drachenviereck: [],
    trapez: [],
  };
  return ober[a].includes(b);
}

/** Anzahl der Symmetrieachsen der allgemeinen Form jeder Art. */
export const SYMMETRIEACHSEN: Record<ViereckArt, number> = { quadrat: 4, rechteck: 2, raute: 2, parallelogramm: 0, drachenviereck: 1, trapez: 1 };

const BASIS: readonly (readonly [number, number])[] = [[1, 0], [0, 1], [1, 1], [1, -1], [2, 1], [1, 2]];

/** Viereck ABCD (gegen den Uhrzeigersinn) auf Gitterpunkten in der allgemeinen Form seiner Art. */
export function viereck(rand: RandomSource, art: ViereckArt): GeoPunkt[] {
  const e = rand.pick(BASIS.filter((b) => (art === 'quadrat' || art === 'rechteck' ? true : Math.abs(b[0]) + Math.abs(b[1]) <= 2)));
  const f: [number, number] = [-e[1], e[0]];
  const gross = Math.abs(e[0]) + Math.abs(e[1]) > 1;
  const lim = gross ? 2 : 4;
  const mul = (v: readonly [number, number], k: number): [number, number] => [v[0] * k, v[1] * k];
  const plus = (...vs: [number, number][]): [number, number] => vs.reduce((s, v) => [s[0] + v[0], s[1] + v[1]], [0, 0] as [number, number]);
  let p: [number, number][];
  if (art === 'quadrat') {
    const a = rand.int(2, lim + 1);
    p = [[0, 0], mul(e, a), plus(mul(e, a), mul(f, a)), mul(f, a)];
  } else if (art === 'rechteck') {
    const a = rand.int(3, lim + 2);
    let b = rand.int(2, lim);
    if (b === a) b -= 1;
    p = [[0, 0], mul(e, a), plus(mul(e, a), mul(f, b)), mul(f, b)];
  } else if (art === 'raute') {
    const a = rand.int(2, lim);
    let b = rand.int(1, lim);
    if (b === a) b = a === 1 ? 2 : a - 1;
    p = [mul(e, -a), mul(f, -b), mul(e, a), mul(f, b)];
  } else if (art === 'drachenviereck') {
    const a = rand.int(1, Math.max(2, lim - 1));
    const b1 = rand.int(1, 2);
    const b2 = rand.int(b1 + 2, b1 + 4);
    p = [mul(e, -a), mul(f, -b1), mul(e, a), mul(f, b2)];
  } else if (art === 'parallelogramm') {
    const a = rand.int(3, 5);
    const h = rand.int(2, 3);
    const s = rand.pick([1, 2, -1]);
    // nie Raute: |v|² = h² + s² ≠ a² (für a ≥ 3, h ≤ 3, |s| ≤ 2 nur bei a = h = 3, s = 0 möglich, s ≠ 0)
    p = [[0, 0], mul(e, a), plus(mul(e, a + s), mul(f, h)), plus(mul(e, s), mul(f, h))];
  } else {
    const a = rand.int(4, 6);
    const s = rand.int(1, Math.floor((a - 1) / 2));
    const h = rand.int(2, 3);
    p = [[0, 0], mul(e, a), plus(mul(e, a - s), mul(f, h)), plus(mul(e, s), mul(f, h))];
  }
  return p.map((q, i) => punkt('ABCD'[i]!, q[0], q[1]));
}

/** Dreieck ABC aus α, β (Grad) und c; gegen den Uhrzeigersinn, optional gedreht. */
export function dreieckAusWinkeln(alpha: number, beta: number, c: number, drehGrad: number): GeoPunkt[] {
  const gamma = 180 - alpha - beta;
  const rad = (g: number): number => (g * Math.PI) / 180;
  const b = (c * Math.sin(rad(beta))) / Math.sin(rad(gamma));
  return drehe([[0, 0], [c, 0], [b * Math.cos(rad(alpha)), b * Math.sin(rad(alpha))]], drehGrad);
}

/** Dreieck ABC aus den Seiten a = |BC|, b = |CA|, c = |AB|. */
export function dreieckAusSeiten(a: number, b: number, c: number, drehGrad: number): GeoPunkt[] {
  const x = (b * b + c * c - a * a) / (2 * c);
  const y = Math.sqrt(Math.max(0, b * b - x * x));
  return drehe([[0, 0], [c, 0], [x, y]], drehGrad);
}

function drehe(p: [number, number][], grad: number): GeoPunkt[] {
  const w = (grad * Math.PI) / 180;
  return p.map((q, i) => punkt('ABC'[i]!, q[0] * Math.cos(w) - q[1] * Math.sin(w), q[0] * Math.sin(w) + q[1] * Math.cos(w)));
}

/** Innenwinkel α, β, γ eines Dreiecks ABC (gegen den Uhrzeigersinn) mit Beschriftungen. */
export function dreiecksWinkel(texte: readonly [string | null, string | null, string | null], recht: readonly [boolean, boolean, boolean] = [false, false, false]): SkizzenWinkel[] {
  return [
    { scheitel: 'A', schenkel1: 'B', schenkel2: 'C', beschriftung: texte[0], recht: recht[0] },
    { scheitel: 'B', schenkel1: 'C', schenkel2: 'A', beschriftung: texte[1], recht: recht[1] },
    { scheitel: 'C', schenkel1: 'A', schenkel2: 'B', beschriftung: texte[2], recht: recht[2] },
  ];
}
