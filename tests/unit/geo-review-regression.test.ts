// Regressionstests P2.2.3.1 (Korrekturen K01–K06 nach unabhängigem Review, PR #7).
// Jeder Test enthält eine Gegenprobe, die den im Review beschriebenen Fehler gezielt wieder einbaut.

import { describe, expect, it } from 'vitest';
import type { EbeneFigur, MathTask } from '../../src/math/types';
import { generateTask } from '../../src/math/registry';
import { FigurBuilder, isSimplePolygon, pruefeEbeneFigur, pruefeNetz, signedArea } from '../../src/math/geometry';
import { makeRational } from '../../src/math/rational';
import { netzFigur, type NetzParameter } from '../../src/math/generators/geoFiguren';
import { renderFigure } from '../../src/geometry/svgRenderer';
import { pruefeSvg } from './geoChecks';

const GEO_IDS = ['M05-GEO-01', 'M05-GEO-02', 'M05-GEO-03', 'M06-GEO-01', 'M06-GEO-02', 'M06-GEO-03', 'M06-GEO-04', 'M06-GEO-05', 'M06-GEO-06'] as const;
const fig = (t: MathTask): EbeneFigur => t.figure as EbeneFigur;
const alleTexte = (t: MathTask): string[] => [t.prompt, t.hint1.text, t.hint2.text, ...t.solution.map((s) => s.text)];

// ---------------------------------------------------------------------------
// K01 – L-Figuren: keine falsche Winkelaussage
// ---------------------------------------------------------------------------
describe('K01 L-Figuren', () => {
  const FALSCH = /Alle Winkel/;

  it('Review-Seeds: korrekte Formulierung, Rechenwerte unverändert', () => {
    const a = generateTask('M05-GEO-01', 3, 'review-0');
    expect(a.variant).toBe('l-form-umfang');
    expect(a.prompt).toContain('Alle benachbarten Seiten der abgebildeten Figur stehen senkrecht aufeinander.');
    expect(a.expected).toEqual(makeRational(38, 1));
    const b = generateTask('M05-GEO-03', 2, 'review-3');
    expect(b.variant).toBe('l-form');
    expect(b.prompt).toContain('Alle benachbarten Seiten stehen senkrecht aufeinander.');
    expect(b.expected).toEqual(makeRational(66, 1));
  });

  it('keine Aufgabe sagt „Alle Winkel“ und keine L-Figur markiert den 270°-Winkel als rechten Winkel', () => {
    for (const [id, level] of [['M05-GEO-01', 3], ['M05-GEO-03', 2], ['M05-GEO-03', 3]] as const) {
      for (let i = 0; i < 300; i++) {
        const t = generateTask(id, level, `k01-${i}`);
        expect(alleTexte(t).filter((x) => FALSCH.test(x))).toEqual([]);
        if (t.variant === 'l-form' || t.variant === 'l-form-umfang' || t.variant === 'l-form-zerlegt' || t.variant === 'ergaenzung') {
          const f = fig(t);
          expect(f.rechteWinkel).toEqual([]);
          // genau eine einspringende Ecke (Innenwinkel 270°)
          const pts = f.flaechen.find((x) => x.rolle === 'figur')!.punkte.map((n) => f.punkte.find((p) => p.name === n)!);
          const einspringend = pts.filter((p, k) => {
            const a = pts[(k + pts.length - 1) % pts.length]!;
            const c = pts[(k + 1) % pts.length]!;
            return (p.x - a.x) * (c.y - p.y) - (p.y - a.y) * (c.x - p.x) < 0;
          });
          expect(einspringend).toHaveLength(1);
        }
      }
    }
  });

  it('Gegenprobe: der alte Wortlaut wird von der Regel erkannt', () => {
    expect(FALSCH.test('Alle Winkel der abgebildeten Figur sind rechte Winkel.')).toBe(true);
    expect(FALSCH.test('Alle Winkel sind rechte Winkel.')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// K02 – Einheitsraster sichtbar (Zeichenreihenfolge)
// ---------------------------------------------------------------------------
/** Position des ersten Elements mit data-art im SVG-Text. */
const pos = (svg: string, art: string): number => svg.indexOf(`data-art="${art}"`);
/** Das Raster liegt hinter keiner deckenden Füllung und vor der äußeren Begrenzung (Linie ohne Füllung). */
function rasterSichtbar(svg: string): string[] {
  const fehler: string[] = [];
  const raster = pos(svg, 'raster');
  if (raster < 0) return ['kein Raster'];
  for (const m of svg.matchAll(/<path [^>]*fill="(?!none)[^"]+"[^>]*data-art="(begrenzung|teilflaeche)"/g)) {
    if ((m.index as number) > raster) fehler.push(`Füllung (${m[1]}) liegt über dem Raster`);
  }
  const randOben = [...svg.matchAll(/<path [^>]*fill="none"[^>]*data-art="begrenzung"/g)].map((m) => m.index as number);
  if (randOben.length === 0 || randOben.some((p) => p < raster)) fehler.push('äußere Begrenzung liegt nicht über dem Raster');
  return fehler;
}

describe('K02 Raster', () => {
  it('Review-Seed M05-GEO-03 Stufe 1 review-0: Raster nach der Füllung und vor der Begrenzung, vollständig zählbar', () => {
    const t = generateTask('M05-GEO-03', 1, 'review-0');
    expect(t.variant).toBe('quadrate-zaehlen');
    const r = renderFigure(t.figure!, { id: 'k02' })!;
    expect(rasterSichtbar(r.svg)).toEqual([]);
    const f = fig(t);
    // Rasterpfad: eine senkrechte und eine waagerechte Linie je Gitterlinie (Spalten + 1, Zeilen + 1)
    const d = /<path d="([^"]+)"[^>]*data-art="raster"/.exec(r.svg)![1]!;
    const spalten = t.params['spalten'] as number[];
    const linien = d.split('M').filter(Boolean);
    expect(linien).toHaveLength(spalten.length + 1 + Math.max(...spalten) + 1);
    // Rasterweite = Kantenlänge eines Kästchens (2 bis 5 cm)
    expect(f.raster).toBe(t.params['kaestchen']);
    // Raster ist auf die Figur zugeschnitten
    expect(r.svg).toMatch(/<clipPath id="k02-raster">/);
    expect(r.svg).toMatch(/clip-path="url\(#k02-raster\)"/);
  });

  it('alle Rasterfiguren (Stufe 1 und 2, je 200 Seeds): Reihenfolge stimmt', () => {
    let n = 0;
    for (const level of [1, 2, 3] as const) {
      for (let i = 0; i < 200; i++) {
        const t = generateTask('M05-GEO-03', level, `k02-${i}`);
        if (t.figure === null || (t.figure as EbeneFigur).raster === null) continue;
        n++;
        expect(rasterSichtbar(renderFigure(t.figure, { id: 'k02b' })!.svg)).toEqual([]);
      }
    }
    expect(n).toBeGreaterThan(50);
  });

  it('Gegenprobe: Raster unter der Füllung (alte Reihenfolge) wird erkannt', () => {
    const t = generateTask('M05-GEO-03', 1, 'review-0');
    const svg = renderFigure(t.figure!, { id: 'k02' })!.svg;
    const raster = /<path d="[^"]+"[^>]*data-art="raster"\/>/.exec(svg)![0];
    const alt = svg.replace(raster, '').replace(/(<path [^>]*fill="#[^"]+"[^>]*data-art="begrenzung"\/>)/, `${raster}$1`);
    expect(alt).not.toBe(svg);
    expect(rasterSichtbar(alt).length).toBeGreaterThan(0);
  });

  it('Aussparung wird nicht vom Raster überdeckt (even-odd-Zuschnitt)', () => {
    const f = new FigurBuilder('cm')
      .punkt('A', 0, 0).punkt('B', 4, 0).punkt('C', 4, 4).punkt('D', 0, 4)
      .punkt('E', 1, 1, false).punkt('F', 3, 1, false).punkt('G', 3, 3, false).punkt('H', 1, 3, false)
      .flaeche(['A', 'B', 'C', 'D'], 'figur').flaeche(['E', 'F', 'G', 'H'], 'aussparung').raster(1).build();
    const svg = renderFigure(f, { id: 'k02c' })!.svg;
    expect(svg).toMatch(/<clipPath id="k02c-raster"><path d="[^"]+" clip-rule="evenodd"\/>/);
    expect(pos(svg, 'raster')).toBeLessThan(pos(svg, 'aussparung'));
  });
});

// ---------------------------------------------------------------------------
// K03 – Netzflächenzuordnung
// ---------------------------------------------------------------------------
type Z = 'ab' | 'ac' | 'bc';
/**
 * Unabhängige Referenz (ohne pruefeNetz): Ausgehend von der dokumentierten Gürtel-Topologie
 * (Flächen 0–3 Gürtel, 4 Deckel, 5 Boden) müssen gegenüberliegende Flächen (0/2, 1/3, 4/5) gleich
 * zugeordnet sein, Deckel/Boden = ab, Gürtel abwechselnd ac/bc, und jede Fläche muss die Seitenmaße
 * des zugeordneten Kantenpaares aus den Maßangaben a, b, c haben (Orientierung beliebig).
 */
function referenzZuordnung(f: EbeneFigur): string[] {
  const fehler: string[] = [];
  const z = f.netz!.zuordnung as readonly Z[];
  const flaechen = f.flaechen.filter((x) => x.rolle === 'teil');
  const dims = flaechen.map((fl) => {
    const p = fl.punkte.map((n) => f.punkte.find((q) => q.name === n)!);
    const xs = p.map((q) => q.x);
    const ys = p.map((q) => q.y);
    return [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)].sort((u, v) => u - v);
  });
  const mass = (b: string): number | null => {
    const m = f.masse.find((x) => x.bezeichner === b);
    return m && m.wert ? (m.wert.n / m.wert.d) : null;
  };
  const a = mass('a')!;
  const b = f.netz!.koerper === 'wuerfel' ? a : mass('b')!;
  const c = f.netz!.koerper === 'wuerfel' ? a : mass('c')!;
  const erwartet = (l: Z): number[] => ({ ab: [a, b], ac: [a, c], bc: [b, c] })[l].slice().sort((u, v) => u - v);
  for (const [i, j] of [[0, 2], [1, 3], [4, 5]] as const) {
    if (z[i] !== z[j]) fehler.push(`gegenüberliegende Flächen ${i}/${j} verschieden zugeordnet`);
  }
  if (f.netz!.koerper === 'quader') {
    if (z[4] !== 'ab' || z[5] !== 'ab' || new Set([z[0], z[1], 'ab']).size !== 3 || z[0] === 'ab' || z[1] === 'ab') fehler.push('Zuordnung Deckel/Boden/Gürtel unzulässig');
  }
  z.forEach((l, i) => {
    const d = dims[i]!;
    const e = erwartet(l);
    if (Math.abs(d[0]! - e[0]!) > 1e-6 || Math.abs(d[1]! - e[1]!) > 1e-6) fehler.push(`Fläche ${i} (${d.join('×')}) ist falsch als ${l} (${e.join('×')}) gekennzeichnet`);
  });
  return fehler;
}
const mitZuordnung = (f: EbeneFigur, z: readonly Z[]): EbeneFigur => ({ ...f, netz: { ...f.netz!, zuordnung: z } });
const tausche = (z: readonly Z[], i: number, j: number): Z[] => {
  const k = [...z];
  [k[i], k[j]] = [k[j]!, k[i]!];
  return k;
};

describe('K03 Netzzuordnung', () => {
  const t = generateTask('M06-GEO-06', 2, 'review-2');
  const f = fig(t);

  it('Review-Seed: gültige Zuordnung wird von Produktion und Referenz akzeptiert', () => {
    expect(t.variant).toBe('netz-quader');
    expect(f.netz!.zuordnung.slice(0, 2)).toEqual(['bc', 'ac']);
    expect(pruefeNetz(f)).toEqual([]);
    expect(referenzZuordnung(f)).toEqual([]);
  });

  it('Gegenprobe (Review-Mutation): Tausch von bc und ac der ersten beiden Flächen wird erkannt', () => {
    const kaputt = mitZuordnung(f, tausche(f.netz!.zuordnung as Z[], 0, 1));
    expect(kaputt.netz!.zuordnung.slice(0, 2)).toEqual(['ac', 'bc']);
    expect(pruefeNetz(kaputt).length).toBeGreaterThan(0);
    expect(pruefeEbeneFigur(kaputt).length).toBeGreaterThan(0);
    expect(referenzZuordnung(kaputt).length).toBeGreaterThan(0);
  });

  it('Gegenprobe: alle vier Gürtelflächen vertauscht (konsistent, aber falsche Maße) und falsche Anzahl', () => {
    const z = f.netz!.zuordnung as Z[];
    const alle = z.map((x, i) => (i < 4 ? (x === 'ac' ? 'bc' : 'ac') : x)) as Z[];
    expect(pruefeNetz(mitZuordnung(f, alle)).length).toBeGreaterThan(0);
    expect(referenzZuordnung(mitZuordnung(f, alle)).length).toBeGreaterThan(0);
    const dreimal = ['ab', 'ab', 'ab', 'ab', 'ab', 'ab'] as Z[];
    expect(pruefeNetz(mitZuordnung(f, dreimal)).length).toBeGreaterThan(0);
    expect(referenzZuordnung(mitZuordnung(f, dreimal)).length).toBeGreaterThan(0);
  });

  it('alle 2 · 64 Gürtel-Netze: gültige Zuordnung ok, jede Einzelvertauschung zweier Flächen erkannt', () => {
    for (const koerper of ['quader', 'wuerfel'] as const) {
      for (const beginnt of [true, false]) for (let oben = 0; oben < 4; oben++) for (let unten = 0; unten < 4; unten++) for (const quer of [false, true]) {
        const p: NetzParameter = { koerper, gurtelBeginntMitA: beginnt, oben, unten, quer };
        const n = netzFigur('cm', { v: makeRational(2, 1), u: 'cm' }, { v: makeRational(3, 1), u: 'cm' }, { v: makeRational(5, 1), u: 'cm' }, p);
        expect(pruefeNetz(n)).toEqual([]);
        expect(referenzZuordnung(n)).toEqual([]);
        if (koerper === 'quader') {
          const z = n.netz!.zuordnung as Z[];
          for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) {
            if (z[i] === z[j]) continue;
            const kaputt = mitZuordnung(n, tausche(z, i, j));
            expect(pruefeNetz(kaputt).length, `${i}/${j}`).toBeGreaterThan(0);
            expect(referenzZuordnung(kaputt).length, `${i}/${j}`).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it('gültige Sonderfälle: Quader mit zwei gleichen Kanten (auch mit geometrisch gleichwertiger Zuordnung) und Würfel', () => {
    const P: NetzParameter = { koerper: 'quader', gurtelBeginntMitA: true, oben: 1, unten: 2, quer: false };
    const q = netzFigur('cm', { v: makeRational(3, 1), u: 'cm' }, { v: makeRational(3, 1), u: 'cm' }, { v: makeRational(5, 1), u: 'cm' }, P);
    expect(pruefeNetz(q)).toEqual([]);
    expect(referenzZuordnung(q)).toEqual([]);
    // a = b: Vertauschung von ac und bc ist geometrisch gleichwertig und darf nicht abgelehnt werden
    const gleichwertig = mitZuordnung(q, (q.netz!.zuordnung as Z[]).map((x) => (x === 'ac' ? 'bc' : x === 'bc' ? 'ac' : x)));
    expect(pruefeNetz(gleichwertig)).toEqual([]);
    expect(referenzZuordnung(gleichwertig)).toEqual([]);
    // b = c
    const q2 = netzFigur('cm', { v: makeRational(2, 1), u: 'cm' }, { v: makeRational(4, 1), u: 'cm' }, { v: makeRational(4, 1), u: 'cm' }, P);
    expect(pruefeNetz(q2)).toEqual([]);
    const w = netzFigur('cm', { v: makeRational(4, 1), u: 'cm' }, { v: makeRational(4, 1), u: 'cm' }, { v: makeRational(4, 1), u: 'cm' }, { ...P, koerper: 'wuerfel' });
    expect(pruefeNetz(w)).toEqual([]);
    expect(referenzZuordnung(w)).toEqual([]);
    // Würfel mit einer Fläche „ac“ ist ungültig
    expect(pruefeNetz(mitZuordnung(w, ['ac', 'ab', 'ab', 'ab', 'ab', 'ab'])).length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// K04 – orientierungsunabhängige Texte
// ---------------------------------------------------------------------------
describe('K04 Richtungsangaben', () => {
  const RICHTUNG = /waagerecht|lotrecht|horizontal|vertikal|\b(obere|untere|linke|rechte)[nrms]? (Dreieck|Rechteck|Seite|Trapez|Parallelogramm|Grundseite)|\b(oben|unten)\b|\b(linken|rechten) (Rand|Seite)/i;

  it('Review-Seed M06-GEO-05 Stufe 3 review-3: Bezeichnungen statt links/rechts/waagerecht', () => {
    const t = generateTask('M06-GEO-05', 3, 'review-3');
    expect(t.variant).toBe('drei-teilfiguren');
    expect(t.params['drehung']).toBe(3);
    expect(alleTexte(t).filter((x) => RICHTUNG.test(x))).toEqual([]);
    expect(t.hint2.text).toContain('AE und FB');
    expect(t.solution[0]!.text).toContain('A₁');
    expect(t.solution[2]!.text).toContain('A₃');
    expect(t.expected).toEqual(makeRational(108, 1));
  });

  it('alle Geometrieaufgaben: keine Richtungsangaben; genannte Strecken und A₁/A₂/A₃ existieren in der Abbildung', () => {
    const drehungen = new Set<unknown>();
    for (const id of GEO_IDS) {
      for (const level of [1, 2, 3] as const) {
        for (let i = 0; i < 150; i++) {
          const t = generateTask(id, level, `k04-${i}`);
          const texte = alleTexte(t);
          // Rasterfiguren zählen „von links nach rechts“ in Leserichtung (nicht an die Figur gebunden)
          expect(texte.filter((x) => RICHTUNG.test(x) && !/von links nach rechts/.test(x)), `${id} ${t.variant}`).toEqual([]);
          if (id === 'M06-GEO-05' || id === 'M05-GEO-03') drehungen.add(t.params['drehung']);
          if (t.figure === null || t.figure.kind !== 'ebene-figur') continue;
          const figur = t.figure as EbeneFigur;
          const namen = new Set(figur.punkte.filter((p) => p.beschriftet).map((p) => p.name));
          const kennz = new Set(figur.flaechen.map((x) => x.kennzeichnung));
          for (const tx of [t.hint1.text, t.hint2.text, ...t.solution.map((s) => s.text)]) {
            for (const m of tx.matchAll(/\b(?:Strecke|Seite|Strecken) ([A-Z]{2})\b/g)) {
              const [u, v] = [m[1]![0]!, m[1]![1]!];
              if (id.startsWith('M06-GEO-05') || id === 'M05-GEO-03') {
                expect(namen.has(u) && namen.has(v), `${id} ${t.variant}: ${m[0]}`).toBe(true);
              }
            }
          }
          for (const m of [...t.hint1.text.matchAll(/A([₁₂₃])/g), ...t.hint2.text.matchAll(/A([₁₂₃])/g), ...t.solution.flatMap((s) => [...s.text.matchAll(/A([₁₂₃])/g)])]) {
            const nr = '₁₂₃'.indexOf(m[1]!) + 1;
            expect(kennz.has(`A_${nr}`), `${id} ${t.variant}: A${m[1]}`).toBe(true);
          }
        }
      }
    }
    expect([...drehungen].filter((d) => d !== undefined).sort()).toEqual([0, 1, 2, 3]);
  });

  it('Gegenprobe: alte Formulierungen werden erkannt', () => {
    for (const alt of [
      'Bei den beiden Dreiecken ist jeweils die waagerechte Seite die Grundseite.',
      'Flächeninhalt des linken Dreiecks:',
      'Fehlende Höhe des unteren Rechtecks:',
      'Die obere Seite des Parallelogramms ist genauso lang wie die Grundseite.',
    ]) expect(RICHTUNG.test(alt), alt).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// K05 – Winkelbogenrichtung
// ---------------------------------------------------------------------------
describe('K05 rechte Winkel (SVG)', () => {
  const kandidaten: [string, 1 | 2 | 3][] = [['M06-GEO-01', 1], ['M06-GEO-01', 3], ['M06-GEO-04', 1], ['M05-GEO-01', 1], ['M06-GEO-05', 3], ['M06-GEO-05', 2]];

  it('tatsächlich erzeugte Markierungen sind korrekt; umgekehrte Bogenrichtung wird erkannt', () => {
    let geprueft = 0;
    for (const [id, level] of kandidaten) {
      for (let i = 0; i < 60; i++) {
        const t = generateTask(id, level, `k05-${i}`);
        if (t.figure === null || t.figure.kind !== 'ebene-figur' || (t.figure as EbeneFigur).rechteWinkel.length === 0) continue;
        const f = t.figure as EbeneFigur;
        const r = renderFigure(f, { id: 'k05' })!;
        expect(pruefeSvg(r, f), `${id} ${t.variant}`).toEqual([]);
        // Bogenrichtung einer erzeugten Markierung umkehren (sweep-flag 0 <-> 1)
        const umgekehrt = r.svg.replace(/( A[-\d.]+ [-\d.]+ 0 0 )([01])( [-\d.]+ [-\d.]+"[^>]*data-art="rechter-winkel")/, (_m, a, s, b) => `${a}${s === '1' ? '0' : '1'}${b}`);
        expect(umgekehrt).not.toBe(r.svg);
        expect(pruefeSvg({ ...r, svg: umgekehrt }, f).length, `${id} ${t.variant} Bogenrichtung`).toBeGreaterThan(0);
        geprueft++;
      }
    }
    expect(geprueft).toBeGreaterThan(30);
  });
});

// ---------------------------------------------------------------------------
// K06 – Grenzen der Polygonprüfung
// ---------------------------------------------------------------------------
describe('K06 Polygonprüfung', () => {
  const L: [number, number][] = [[0, 0], [6, 0], [6, 2], [2, 2], [2, 6], [0, 6]];
  const bauen = (loch: [number, number][] | null, aussen: [number, number][] = L): EbeneFigur => {
    const b = new FigurBuilder('cm');
    aussen.forEach((p, i) => b.punkt(`P${i}`, p[0], p[1], false));
    b.flaeche(aussen.map((_, i) => `P${i}`), 'figur');
    if (loch) {
      loch.forEach((p, i) => b.punkt(`H${i}`, p[0], p[1], false));
      b.flaeche(loch.map((_, i) => `H${i}`), 'aussparung');
    }
    return b.build(); // wirft bei ungültiger Figur
  };

  it('nicht benachbarte Berührung des Polygonrandes wird abgelehnt (vorher akzeptiert)', () => {
    const beruehrt: [number, number][] = [[0, 0], [4, 0], [4, 4], [2, 0], [0, 4]]; // Ecke (2,0) liegt auf Kante (0,0)–(4,0)
    expect(isSimplePolygon(beruehrt)).toBe(false);
    const gueltig: [number, number][] = [[0, 0], [4, 0], [4, 4], [2, 1], [0, 4]];
    expect(isSimplePolygon(gueltig)).toBe(true);
    expect(isSimplePolygon(L)).toBe(true);
  });

  it('Aussparung: Ecken innen, aber Kante außerhalb der konkaven Figur wird abgelehnt', () => {
    const loch: [number, number][] = [[1, 5], [1, 1], [5, 1]]; // Kante (1,5)–(5,1) verläuft durch (3,3), außerhalb der L-Figur
    expect(() => bauen(loch)).toThrow();
    // alle Ecken liegen im Inneren der L-Figur (die alte Prüfung hätte dies akzeptiert)
    const inneres = (x: number, y: number): boolean => (x > 0 && x < 6 && y > 0 && y < 2) || (x > 0 && x < 2 && y > 0 && y < 6);
    expect(loch.every(([x, y]) => inneres(x, y))).toBe(true);
  });

  it('Aussparung, die die einspringende Ecke umschließt, den Rand berührt oder aus dem Winkelbereich ragt, wird abgelehnt', () => {
    expect(() => bauen([[1, 1], [3, 1.9], [1.9, 3]])).toThrow(); // umschließt die einspringende Ecke (2,2)
    expect(() => bauen([[0, 1], [1, 1], [1, 3]])).toThrow(); // Ecke auf dem Rand: kein geschlossener Ausschnitt
    expect(() => bauen([[1, 1], [3, 1], [3, 3]])).toThrow();
  });

  it('gültige Referenzfiguren bleiben gültig (konkav mit innen liegender Aussparung, Rechteck mit Aussparung)', () => {
    expect(pruefeEbeneFigur(bauen([[0.5, 0.5], [1.5, 0.5], [1.5, 1.5]]))).toEqual([]);
    expect(pruefeEbeneFigur(bauen([[1, 1], [3, 1], [3, 1.5], [1, 1.5]]))).toEqual([]);
    expect(pruefeEbeneFigur(bauen([[1, 1], [3, 1], [3, 3], [1, 3]], [[0, 0], [4, 0], [4, 4], [0, 4]]))).toEqual([]);
    expect(signedArea(L)).toBeGreaterThan(0);
  });
});
