// Figurenbau der Geometrie-Generatoren (P2.2.3): Polygone, Maßangaben, Netze, Schrägbilder.
// Die Koordinaten werden aus denselben exakten Größen berechnet wie Aufgabentext und
// Erwartungswert; hier liegt keine zusätzliche Zufallsquelle.

import type { EbeneFigur, GeoMass, SchraegbildFigur } from '../types';
import { makeRational } from '../rational';
import type { Vec } from '../geometry';
import { FigurBuilder, r6 } from '../geometry';
import type { Ang } from './geoHelpers';
import { coord } from './geoHelpers';

/** Eckpunktnamen (ohne O und M: O ist hier kein Eckpunkt, M bleibt dem Diagonalenschnittpunkt vorbehalten). */
export const ECKEN = 'ABCDEFGHIJKLNPQRSTUVWXYZ'.split('');

/** Beginnt eine Figur mit einem äußeren Polygon (Ecken gegen den Uhrzeigersinn, Namen A, B, C …). */
export function startPolygon(einheit: string, ecken: readonly Vec[], namen: readonly string[] = ECKEN): FigurBuilder {
  const b = new FigurBuilder(einheit);
  ecken.forEach((p, i) => b.punkt(namen[i] as string, p[0], p[1]));
  b.flaeche(ecken.map((_, i) => namen[i] as string), 'figur');
  return b;
}

/** Maßangabe an einer Strecke: Wert (Größenangabe), nur Bezeichner (`null`) oder gesucht. */
export function kante(
  b: FigurBuilder,
  von: string,
  bis: string,
  bezeichner: string,
  wert: Ang | null,
  optionen: { gesucht?: boolean; platz?: GeoMass['platz'] } = {},
): void {
  b.mass(von, bis, bezeichner, wert === null ? null : wert.v, wert === null ? 'cm' : wert.u, optionen);
}

/** Dreht Koordinaten um Vielfache von 90° gegen den Uhrzeigersinn (Orientierung bleibt erhalten). */
export function drehe(punkte: readonly Vec[], viertel: number): Vec[] {
  const n = ((viertel % 4) + 4) % 4;
  return punkte.map(([x, y]) => {
    switch (n) {
      case 1:
        return [-y, x] as Vec;
      case 2:
        return [-x, -y] as Vec;
      case 3:
        return [y, -x] as Vec;
      default:
        return [x, y] as Vec;
    }
  });
}

/** Rechteck bzw. Quadrat (h = null): Eckpunkte A bis D, Maße a unten und b rechts. */
export function rechteckFigur(w: Ang, h: Ang | null, optionen: { wGesucht?: boolean; hGesucht?: boolean; hBezeichner?: string; wBezeichner?: string; rechterWinkel?: boolean } = {}) {
  const u0 = w.u;
  const W = coord(w, u0);
  const H = h === null ? W : coord(h, u0);
  const b = startPolygon(u0, [[0, 0], [W, 0], [W, H], [0, H]]);
  kante(b, 'A', 'B', optionen.wBezeichner ?? 'a', w, { gesucht: optionen.wGesucht });
  if (h !== null || optionen.hGesucht) {
    kante(b, 'B', 'C', optionen.hBezeichner ?? 'b', h, { gesucht: optionen.hGesucht });
  }
  if (optionen.rechterWinkel) {
    b.rechterWinkel('A', 'B', 'D');
  }
  return b.build();
}

// ---------------------------------------------------------------------------
// Netze
// ---------------------------------------------------------------------------

export interface NetzParameter {
  readonly koerper: 'wuerfel' | 'quader';
  /** Beginnt der Gürtel mit einer Fläche der Breite a (sonst b)? Beim Würfel ohne Bedeutung. */
  readonly gurtelBeginntMitA: boolean;
  /** Position (0–3) der Deckfläche über dem Gürtel und der Bodenfläche darunter. */
  readonly oben: number;
  readonly unten: number;
  /** Netz an der Diagonalen gespiegelt (Gürtel senkrecht). */
  readonly quer: boolean;
}

/** Kennung der Netztopologie (Familie „Gürtel-4“: vier Seitenflächen in einer Reihe, Deckel und Boden daran). */
export function netzKennung(p: NetzParameter): string {
  return `guertel-${p.gurtelBeginntMitA ? 'a' : 'b'}-o${p.oben}-u${p.unten}${p.quer ? '-quer' : ''}`;
}

/**
 * Netz in der Familie „Gürtel-4“ (1-4-1-Netze): vier Rechtecke in einer Reihe (Seitenflächen,
 * Breiten a, b, a, b bzw. b, a, b, a; Höhe c), darüber die Deckfläche an der Gürtelfläche
 * `oben`, darunter die Bodenfläche an der Gürtelfläche `unten`. Deckel und Boden haben die
 * Breite der Gürtelfläche, an der sie hängen, und als Höhe die jeweils andere Grundkante.
 * Alle 4 · 4 · 2 · 2 Varianten sind faltbar (Prüfung in pruefeNetz); die Zuordnung der
 * sechs Flächen zu ab/ac/bc steht in `netz.zuordnung` (Reihenfolge: Gürtel 0–3, Deckel, Boden).
 * Die Kantenlängen a, b, c erscheinen je einmal an einer äußeren Kante.
 */
export function netzFigur(u0: string, a: Ang, b: Ang, c: Ang, p: NetzParameter): EbeneFigur {
  const wuerfel = p.koerper === 'wuerfel';
  const A = coord(a, u0);
  const B = wuerfel ? A : coord(b, u0);
  const C = wuerfel ? A : coord(c, u0);
  const breiten: number[] = p.gurtelBeginntMitA ? [A, B, A, B] : [B, A, B, A];
  const istA = (i: number): boolean => (p.gurtelBeginntMitA ? i % 2 === 0 : i % 2 === 1);
  const rechtecke: { x0: number; y0: number; x1: number; y1: number; zuordnung: 'ab' | 'ac' | 'bc' }[] = [];
  let x = 0;
  const starts: number[] = [];
  for (let i = 0; i < 4; i++) {
    starts.push(x);
    rechtecke.push({ x0: x, y0: 0, x1: x + (breiten[i] as number), y1: C, zuordnung: wuerfel ? 'ab' : istA(i) ? 'ac' : 'bc' });
    x += breiten[i] as number;
  }
  const andere = (i: number): number => (istA(i) ? B : A);
  rechtecke.push({
    x0: starts[p.oben] as number,
    y0: C,
    x1: (starts[p.oben] as number) + (breiten[p.oben] as number),
    y1: C + andere(p.oben),
    zuordnung: 'ab',
  });
  rechtecke.push({
    x0: starts[p.unten] as number,
    y0: -andere(p.unten),
    x1: (starts[p.unten] as number) + (breiten[p.unten] as number),
    y1: 0,
    zuordnung: 'ab',
  });
  const fig = new FigurBuilder(u0);
  const namen: string[][] = [];
  rechtecke.forEach((r, i) => {
    // Ecken gegen den Uhrzeigersinn; bei Spiegelung (quer) x und y tauschen und die Reihenfolge umkehren.
    let ecken: Vec[] = [[r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1]];
    if (p.quer) {
      ecken = ecken.map(([ex, ey]) => [ey, ex] as Vec).reverse();
    }
    const n = ecken.map((_, k) => `N${i}${k}`);
    ecken.forEach((e, k) => fig.punkt(n[k] as string, r6(e[0]), r6(e[1]), false));
    fig.flaeche(n, 'teil', null);
    namen.push(n);
  });
  // Punktnamen einer Kante finden: Ecken eines Rechtecks in der Reihenfolge des Umlaufs.
  const kantenPunkte = (index: number, seite: 'unten' | 'oben' | 'links' | 'rechts'): [string, string] => {
    // Unverspiegelt: Ecken 0 (x0,y0), 1 (x1,y0), 2 (x1,y1), 3 (x0,y1).
    const unverspiegelt: Record<typeof seite, [number, number]> = {
      unten: [0, 1], rechts: [1, 2], oben: [2, 3], links: [3, 0],
    };
    // Gespiegelt: Reihenfolge umgekehrt; Ecke k steht dort an Position 3 − k.
    const [s, t] = unverspiegelt[seite];
    const nm = namen[index] as string[];
    return p.quer ? [nm[3 - s] as string, nm[3 - t] as string] : [nm[s] as string, nm[t] as string];
  };
  // Beschriftung: c links am ersten Gürtelrechteck, a bzw. b unten an einem freien Gürtelrechteck.
  // Beim Würfel steht nur die Kantenlänge a am Netz.
  const freiUnten = (kandidat: (i: number) => boolean): number =>
    [0, 1, 2, 3].find((i) => kandidat(i) && i !== p.unten) as number;
  if (!wuerfel) {
    const [pc1, pc2] = kantenPunkte(0, 'links');
    fig.mass(pc1, pc2, 'c', c.v, c.u, { platz: 'aussen' });
    const [pb1, pb2] = kantenPunkte(freiUnten((i) => !istA(i)), 'unten');
    fig.mass(pb1, pb2, 'b', b.v, b.u, { platz: 'aussen' });
  }
  const [pa1, pa2] = kantenPunkte(freiUnten((i) => istA(i) || wuerfel), 'unten');
  fig.mass(pa1, pa2, 'a', a.v, a.u, { platz: 'aussen' });
  return fig
    .netz({ koerper: p.koerper, topologie: netzKennung(p), zuordnung: rechtecke.map((r) => r.zuordnung) })
    .build();
}

// ---------------------------------------------------------------------------
// Schrägbild
// ---------------------------------------------------------------------------

/** Schulübliches Schrägbild: Tiefenkanten unter 45° mit dem Verkürzungsfaktor 1/2. */
export function schraegbildFigur(a: Ang, b: Ang | null, c: Ang | null): SchraegbildFigur {
  const wuerfel = b === null || c === null;
  return {
    kind: 'schraegbild',
    koerper: wuerfel ? 'wuerfel' : 'quader',
    kanten: wuerfel
      ? [{ bezeichner: 'a', wert: a.v, einheit: a.u }]
      : [
          { bezeichner: 'a', wert: a.v, einheit: a.u },
          { bezeichner: 'b', wert: b.v, einheit: b.u },
          { bezeichner: 'c', wert: c.v, einheit: c.u },
        ],
    winkelGrad: 45,
    verkuerzung: makeRational(1, 2),
  };
}

// ---------------------------------------------------------------------------
// Dreieck mit Höhe (M06-GEO-01)
// ---------------------------------------------------------------------------

export type SeitenName = 'a' | 'b' | 'c';

const NAECHSTE: Readonly<Record<SeitenName, SeitenName>> = { a: 'b', b: 'c', c: 'a' };

export function naechsteSeite(s: SeitenName): SeitenName {
  return NAECHSTE[s];
}

export interface DreieckSpec {
  /** Grundseite (a, b oder c); die Eckpunkte A, B, C werden entsprechend benannt. */
  readonly basis: SeitenName;
  /** Länge der Grundseite, Fußpunktlage p (0 = rechter Winkel am Anfang der Grundseite, <0 oder >g = außen) und Höhe. */
  readonly g: number;
  readonly p: number;
  readonly h: number;
  readonly einheit: string;
  readonly grund: Ang | 'gesucht';
  readonly hoehe: Ang | 'gesucht';
  /** Längen der beiden anderen Seiten (Reihenfolge: Seite Q–R, Seite R–P) oder null. */
  readonly seiten: readonly [Ang, Ang] | null;
  readonly dreh: number;
  /** Höhe als Strecke zeichnen und beschriften (sonst nur die Grundseite). */
  readonly mitHoehe: boolean;
}

/** Dreieck mit Grundseite P–Q (waagerecht), Spitze R = (p, h) und eingezeichneter Höhe auf die Grundseite. */
export function dreieckFigur(spec: DreieckSpec): EbeneFigur {
  const { basis, g, p, h } = spec;
  const roh: Vec[] = [[0, 0], [g, 0], [p, h]];
  const ecken = drehe(roh, spec.dreh);
  // Eckpunkte A, B, C so benennen, dass die Seite gegenüber A die Seite a ist usw.
  const reihenfolge: Record<SeitenName, [number, number, number]> = {
    c: [0, 1, 2], // A = P, B = Q, C = R
    a: [2, 0, 1], // A = R, B = P, C = Q
    b: [1, 2, 0], // A = Q, B = R, C = P
  };
  const ord = reihenfolge[basis];
  const namen = ['A', 'B', 'C'] as const;
  const nameVon: string[] = ['', '', ''];
  ord.forEach((idx, i) => {
    nameVon[idx] = namen[i] as string;
  });
  const [P, Q, R] = nameVon as [string, string, string];
  const b = new FigurBuilder(spec.einheit);
  // Punkte in der Reihenfolge A, B, C (gegen den Uhrzeigersinn).
  namen.forEach((n) => {
    const idx = nameVon.indexOf(n);
    const e = ecken[idx] as Vec;
    b.punkt(n, e[0], e[1]);
  });
  b.flaeche(['A', 'B', 'C'], 'figur');
  const bezGrund = basis;
  kante(b, P, Q, bezGrund, spec.grund === 'gesucht' ? null : spec.grund, { gesucht: spec.grund === 'gesucht' });
  if (spec.seiten !== null) {
    kante(b, Q, R, naechsteSeite(basis), spec.seiten[0]);
    kante(b, R, P, naechsteSeite(naechsteSeite(basis)), spec.seiten[1]);
  }
  if (spec.mitHoehe) {
    const fuss = b.hoehe(P, Q, R, 'H');
    const links = p > g ? true : p < 0 ? false : p < g / 2;
    kante(b, R, fuss, `h_${basis}`, spec.hoehe === 'gesucht' ? null : spec.hoehe, {
      gesucht: spec.hoehe === 'gesucht',
      platz: p === 0 || p === g ? 'aussen' : links ? 'links' : 'rechts',
    });
  }
  return b.build();
}
