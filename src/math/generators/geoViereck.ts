// Figurenbau für Parallelogramm, Trapez, Drachenviereck und Raute (M06-GEO-02 bis -04).
// Alle Maße stammen aus denselben exakten Größen wie Aufgabentext und Erwartungswert.

import type { EbeneFigur } from '../types';
import type { Vec } from '../geometry';
import { FigurBuilder } from '../geometry';
import type { Ang } from './geoHelpers';
import { drehe, kante } from './geoFiguren';

export interface ParallelogrammSpec {
  /** Grundseite: a (Seite AB) oder b (Seite BC). */
  readonly basis: 'a' | 'b';
  readonly g: number;
  /** Waagerechter Versatz der oberen Seite (Höhenfußpunkt bei x = s). */
  readonly s: number;
  readonly h: number;
  readonly einheit: string;
  readonly grund: Ang | 'gesucht';
  readonly hoehe: Ang | 'gesucht';
  /** Länge der anderen Seite (Seite Q–R) oder null (nicht angegeben, aber ggf. benannt). */
  readonly andere: Ang | null | 'nur-name';
  /** Zweite Höhe (von D auf Seite BC, nur bei Basis a): Wert oder gesucht. */
  readonly zweiteHoehe: Ang | 'gesucht' | null;
  readonly dreh: number;
}

/** Parallelogramm ABCD; die Höhe auf die Grundseite wird eingezeichnet und beschriftet. */
export function parallelogrammFigur(spec: ParallelogrammSpec): EbeneFigur {
  const { basis, g, s, h } = spec;
  const roh: Vec[] = drehe([[0, 0], [g, 0], [g + s, h], [s, h]], spec.dreh);
  // Basis a: (A, B, C, D) = (P, Q, R, S); Basis b: (A, B, C, D) = (S, P, Q, R).
  const namen = basis === 'a' ? ['A', 'B', 'C', 'D'] : ['B', 'C', 'D', 'A'];
  const [P, Q, R, S] = namen as [string, string, string, string];
  const b = new FigurBuilder(spec.einheit);
  ['A', 'B', 'C', 'D'].forEach((n) => {
    const e = roh[namen.indexOf(n)] as Vec;
    b.punkt(n, e[0], e[1]);
  });
  b.flaeche(['A', 'B', 'C', 'D'], 'figur');
  kante(b, P, Q, basis, spec.grund === 'gesucht' ? null : spec.grund, { gesucht: spec.grund === 'gesucht' });
  if (spec.andere !== null) {
    kante(b, Q, R, basis === 'a' ? 'b' : 'a', spec.andere === 'nur-name' ? null : spec.andere);
  }
  const fuss = b.hoehe(P, Q, S, 'H');
  const platz = s <= 0 || s >= g ? 'aussen' : s < g / 2 ? 'links' : 'rechts';
  kante(b, S, fuss, `h_${basis}`, spec.hoehe === 'gesucht' ? null : spec.hoehe, { gesucht: spec.hoehe === 'gesucht', platz });
  if (spec.zweiteHoehe !== null && basis === 'a') {
    const fuss2 = b.hoehe(Q, R, S, 'G');
    kante(b, S, fuss2, 'h_b', spec.zweiteHoehe === 'gesucht' ? null : spec.zweiteHoehe, {
      gesucht: spec.zweiteHoehe === 'gesucht',
      platz: 'rechts',
    });
  }
  return b.build();
}

export interface TrapezSpec {
  /** Länge der Grundseite AB, Versatz p der oberen Seite, Länge der oberen Seite c, Höhe h. */
  readonly a: number;
  readonly p: number;
  readonly c: number;
  readonly h: number;
  readonly einheit: string;
  readonly aMass: Ang | 'gesucht';
  readonly cMass: Ang | 'gesucht';
  readonly hMass: Ang | 'gesucht';
  /** Längen der Schenkel (B–C und D–A) oder null; `nur-name`: Bezeichner b und d ohne Wert. */
  readonly schenkel: readonly [Ang, Ang] | 'nur-name' | null;
  readonly dreh: number;
}

/** Trapez ABCD mit AB ∥ DC: A(0,0), B(a,0), C(p+c,h), D(p,h); Höhe von D auf AB. */
export function trapezFigur(spec: TrapezSpec): EbeneFigur {
  const { a, p, c, h } = spec;
  const roh: Vec[] = drehe([[0, 0], [a, 0], [p + c, h], [p, h]], spec.dreh);
  const b = new FigurBuilder(spec.einheit);
  ['A', 'B', 'C', 'D'].forEach((n, i) => b.punkt(n, (roh[i] as Vec)[0], (roh[i] as Vec)[1]));
  b.flaeche(['A', 'B', 'C', 'D'], 'figur');
  kante(b, 'A', 'B', 'a', spec.aMass === 'gesucht' ? null : spec.aMass, { gesucht: spec.aMass === 'gesucht' });
  kante(b, 'C', 'D', 'c', spec.cMass === 'gesucht' ? null : spec.cMass, { gesucht: spec.cMass === 'gesucht' });
  if (spec.schenkel !== null) {
    kante(b, 'B', 'C', 'b', spec.schenkel === 'nur-name' ? null : spec.schenkel[0]);
    kante(b, 'D', 'A', 'd', spec.schenkel === 'nur-name' ? null : spec.schenkel[1]);
  }
  const fuss = b.hoehe('A', 'B', 'D', 'H');
  kante(b, 'D', fuss, 'h', spec.hMass === 'gesucht' ? null : spec.hMass, {
    gesucht: spec.hMass === 'gesucht',
    platz: p <= 0 ? 'aussen' : 'rechts',
  });
  if (p === 0) {
    // Rechtwinkliges Trapez: der Höhenfuß ist A; zusätzlich steht der Schenkel senkrecht auf DC.
    b.rechterWinkel('D', 'C', 'A');
  }
  return b.build();
}

export interface DrachenSpec {
  readonly art: 'drachen' | 'raute';
  /** Diagonalen e = AC und f = BD; beim Drachen liegt M im Abstand m von A auf e (m ≠ e/2). */
  readonly e: number;
  readonly f: number;
  readonly m: number;
  readonly einheit: string;
  readonly eMass: Ang | 'gesucht' | null;
  readonly fMass: Ang | 'gesucht' | null;
  /** Teilstrecken statt ganzer Diagonalen: Längen AM, MC, BM, MD (Wert oder null). */
  readonly teile: { readonly am: Ang | null; readonly mc: Ang | null; readonly bm: Ang | null; readonly md: Ang | null } | null;
  /** Seitenlänge als (nicht benötigte) Zusatzangabe an AB, null = keine. */
  readonly seite: Ang | null;
  readonly dreh: number;
}

/** Drachenviereck bzw. Raute ABCD mit Diagonalen AC und BD, Schnittpunkt M, rechter Winkel bei M. */
export function drachenFigur(spec: DrachenSpec): EbeneFigur {
  const { e, f } = spec;
  const mx = spec.art === 'raute' ? e / 2 : spec.m;
  // Die Beschriftung der Diagonale f steht auf der Seite mit mehr Platz (B → D zeigt nach oben: links = Richtung A).
  const fSeite = mx >= e / 2 ? 'links' : 'rechts';
  const roh: Vec[] = drehe([[0, 0], [mx, -f / 2], [e, 0], [mx, f / 2], [mx, 0]], spec.dreh);
  const b = new FigurBuilder(spec.einheit);
  ['A', 'B', 'C', 'D', 'M'].forEach((n, i) => b.punkt(n, (roh[i] as Vec)[0], (roh[i] as Vec)[1]));
  b.flaeche(['A', 'B', 'C', 'D'], 'figur');
  b.strecke('A', 'C', 'diagonale');
  b.strecke('B', 'D', 'diagonale');
  if (spec.teile !== null) {
    // Nur die Längen stehen im Bild (die Streckennamen nennt der Aufgabentext).
    kante(b, 'A', 'M', '', spec.teile.am, { platz: 'links' });
    kante(b, 'M', 'C', '', spec.teile.mc, { platz: 'links' });
    kante(b, 'B', 'M', '', spec.teile.bm, { platz: fSeite });
    kante(b, 'M', 'D', '', spec.teile.md, { platz: fSeite });
  } else {
    if (spec.eMass !== null) {
      kante(b, 'A', 'C', 'e', spec.eMass === 'gesucht' ? null : spec.eMass, { gesucht: spec.eMass === 'gesucht', platz: 'links' });
    }
    if (spec.fMass !== null) {
      kante(b, 'B', 'D', 'f', spec.fMass === 'gesucht' ? null : spec.fMass, { gesucht: spec.fMass === 'gesucht', platz: fSeite });
    }
  }
  if (spec.seite !== null) {
    kante(b, 'A', 'B', 's', spec.seite);
  }
  b.rechterWinkel('M', 'C', 'D');
  return b.build();
}
