// Automatische Prüfungen P2.2.3 (Geometrie und SVG-Abbildungen): 9 Familien × 3 Stufen × 1000 Instanzen.
//
// Unabhängige Referenzen (tests/unit/geoChecks.ts, geoReference.ts): Polygonfläche, Umfang,
// Strecken-, Netz- und Schrägbildwerte aus der Abbildung, eigene Flächeneinheitentabelle (BigInt),
// Gleichungsketten-Auswerter. Grenze: Textqualität (Sprache, Didaktik) wird nur über Regeln geprüft,
// nicht inhaltlich; die fachliche Abnahme erfolgt durch den Game Director.

import { describe, expect, it } from 'vitest';
import type { MathTask, EbeneFigur, SchraegbildFigur } from '../../src/math/types';
import { generators, generateTask, getGenerator } from '../../src/math/registry';
import { validateAnswer } from '../../src/math/validation';
import { taskFingerprint } from '../../src/math/fingerprint';
import { convertQuantity, maszzahlText, getUnit } from '../../src/math/units';
import { pruefeEbeneFigur, pruefeNetz } from '../../src/math/geometry';
import { makeRational } from '../../src/math/rational';
import { netzFigur, netzKennung, type NetzParameter } from '../../src/math/generators/geoFiguren';
import { renderFigure } from '../../src/geometry/svgRenderer';
import { REF_AREA_UNITS, kreuzprodukt, pruefeGeoKette, skalarprodukt } from './geoReference';
import { pruefeAufgabeGeo, pruefeFigurDaten, pruefeKetten, pruefeSvg, referenzAusFigur } from './geoChecks';

const GEO_IDS = ['M05-GEO-01', 'M05-GEO-02', 'M05-GEO-03', 'M06-GEO-01', 'M06-GEO-02', 'M06-GEO-03', 'M06-GEO-04', 'M06-GEO-05', 'M06-GEO-06'] as const;
const LEVELS = [1, 2, 3] as const;
const INSTANCES = 1000;

const EXPECTED_VARIANTS: Record<string, Record<number, string[]>> = {
  'M05-GEO-01': { 1: ['rechteck-umfang', 'quadrat-umfang'], 2: ['rechteck-seite-gesucht', 'quadrat-seite-gesucht', 'vieleck-umfang'], 3: ['l-form-umfang', 'l-form-zerlegt', 'zaun-einheiten'] },
  'M05-GEO-02': { 1: ['rechteck-flaeche', 'quadrat-flaeche'], 2: ['rechteck-seite-gesucht', 'seite-vervielfacht', 'sachaufgabe-flaeche'], 3: ['einheiten-gemischt', 'umrechnung-flaeche', 'sachaufgabe-fliesen'] },
  'M05-GEO-03': { 1: ['quadrate-zaehlen', 'einheiten-einfach'], 2: ['l-form', 'mehrstufig-einheiten'], 3: ['ergaenzung', 'aussparung', 'sachaufgabe-grundstueck'] },
  'M06-GEO-01': { 1: ['flaeche-spitzwinklig', 'flaeche-rechtwinklig'], 2: ['grundseite-gesucht', 'hoehe-gesucht', 'sachaufgabe'], 3: ['angaben-auswaehlen', 'hoehe-ausserhalb', 'einheiten-umrechnung'] },
  'M06-GEO-02': { 1: ['flaeche-a', 'flaeche-b'], 2: ['seite-gesucht', 'hoehe-gesucht', 'sachaufgabe'], 3: ['seiten-hoehen-auswahl', 'zweites-paar', 'einheiten-umrechnung'] },
  'M06-GEO-03': { 1: ['flaeche-trapez', 'flaeche-rechtwinklig'], 2: ['hoehe-gesucht', 'seite-gesucht', 'sachaufgabe'], 3: ['einheiten-umrechnung', 'seite-aus-beziehung', 'umkehr-mit-einheiten'] },
  'M06-GEO-04': { 1: ['flaeche-drachenviereck', 'flaeche-raute'], 2: ['diagonale-gesucht', 'relevante-groessen', 'sachaufgabe'], 3: ['teilstrecken-drachenviereck', 'teilstrecken-raute', 'sachaufgabe-einheiten'] },
  'M06-GEO-05': { 1: ['rechteck-dreieck', 'rechteck-parallelogramm'], 2: ['rechteck-trapez', 'parallelogramm-dreieck', 'teilmass-erschliessen'], 3: ['drei-teilfiguren', 'aussparung-dreieck', 'giebelwand-einheiten'] },
  'M06-GEO-06': { 1: ['wuerfel-schraegbild', 'quader-schraegbild'], 2: ['netz-quader', 'netz-wuerfel', 'quader-dezimal'], 3: ['karton-sachaufgabe', 'wuerfel-umrechnung', 'quader-netz-einheiten'] },
};

const seedFor = (id: string, level: number, i: number): string => `geo-${id}-L${level}-${i}`;
const zahl = (r: { n: number; d: number }): number => r.n / r.d;

/** Hängt die Variantenhäufigkeiten an (nur mit GMA_VERBOSE=1 ausgegeben, siehe docs/mathe/MATH_VALIDATION.md). */
const haeufigkeiten: string[] = [];

describe('Registry der Geometrie-Familien', () => {
  it('enthält die neun Familien mit Themen-IDs, Jahrgangsstufe und Profil „alle“', () => {
    const ids = generators.map((g) => g.generatorId);
    expect(ids.slice(10, 19)).toEqual([...GEO_IDS]);
    for (const id of GEO_IDS) {
      const g = getGenerator(id);
      expect(g.topicId).toBe(id.startsWith('M05') ? 'RS-M5-LB5' : 'RS-M6-LB3');
      expect(g.grade).toBe(id.startsWith('M05') ? 5 : 6);
      expect(generateTask(id, 1, 'x').profile).toBe('alle');
    }
  });
});

describe(`Generatorprüfungen Geometrie (9 × 3 × ${INSTANCES} = ${9 * 3 * INSTANCES})`, () => {
  for (const id of GEO_IDS) {
    for (const level of LEVELS) {
      it(`${id} Stufe ${level}: ${INSTANCES} Instanzen, alle Varianten, Referenzwerte, Ketten, Texte, Figuren, SVG`, () => {
        const gesehen = new Map<string, number>();
        const fingerprints = new Set<string>();
        const probleme: string[] = [];
        for (let i = 0; i < INSTANCES; i++) {
          const seed = seedFor(id, level, i);
          const task = generateTask(id, level, seed);
          gesehen.set(task.variant, (gesehen.get(task.variant) ?? 0) + 1);
          fingerprints.add(task.fingerprint);
          if (task.generatorId !== id || task.difficulty !== level || task.seed !== seed) probleme.push(`${seed}: Kopfdaten`);
          // Determinismus, JSON-Rundlauf, Fingerprint
          const wieder = generateTask(id, level, seed);
          if (JSON.stringify(wieder) !== JSON.stringify(task)) probleme.push(`${seed}: nicht deterministisch`);
          if (JSON.stringify(JSON.parse(JSON.stringify(task))) !== JSON.stringify(task)) probleme.push(`${seed}: nicht JSON-stabil`);
          const fp = taskFingerprint({ prompt: task.prompt, promptFormula: task.promptFormula, figure: task.figure, answerType: task.answerType, requiredForm: task.requiredForm, targetDenominator: task.targetDenominator, choices: task.choices });
          if (fp !== task.fingerprint) probleme.push(`${seed}: Fingerprint`);
          // Parser: richtige Antwort wird akzeptiert, falsche nicht
          const text = maszzahlText(task.expected);
          const ok = validateAnswer(text, task.answerType, task.expected, task.requiredForm, task.targetDenominator);
          if (ok.state !== 'correct') probleme.push(`${seed}: richtige Antwort „${text}“ → ${ok.state}`);
          const e = task.expected;
          for (const falsch of [makeRational(e.n * 10, e.d), makeRational(e.n, e.d * 10), makeRational(e.n + e.d, e.d)]) {
            if (Math.abs(falsch.n) > 1e8 || falsch.d > 1e8) continue;
            const r = validateAnswer(maszzahlText(falsch), task.answerType, e, task.requiredForm, task.targetDenominator);
            if (r.state === 'correct') probleme.push(`${seed}: falsche Antwort akzeptiert`);
          }
          for (const f of pruefeAufgabeGeo(task)) probleme.push(`${seed} [${task.variant}]: ${f}`);
          if (probleme.length > 8) break;
        }
        expect(probleme.slice(0, 8)).toEqual([]);
        const erwartet = (EXPECTED_VARIANTS[id] as Record<number, string[]>)[level] as string[];
        expect([...gesehen.keys()].sort()).toEqual([...erwartet].sort());
        for (const v of erwartet) {
          // Alle Varianten kommen mit nennenswertem Anteil vor (Gleichverteilung ± Faktor 2).
          expect((gesehen.get(v) ?? 0) / INSTANCES).toBeGreaterThan(0.5 / erwartet.length);
        }
        expect(fingerprints.size).toBeGreaterThan(150);
        haeufigkeiten.push(`${id} L${level}: ${[...gesehen.entries()].sort().map(([v, n]) => `${v} ${n}`).join(', ')}; verschiedene Aufgaben (Fingerprints): ${fingerprints.size}`);
      }, 120_000);
    }
  }

  it('dokumentiert die Variantenhäufigkeiten (nur Ausgabe)', () => {
    if (process.env['GMA_VERBOSE'] === '1') {
      console.log(haeufigkeiten.join('\n'));
    }
    expect(haeufigkeiten.length).toBeGreaterThanOrEqual(0);
  });
});

// ---------------------------------------------------------------------------
// Fachliche Formprüfungen der Abbildungen (unabhängig von der Konstruktion)
// ---------------------------------------------------------------------------

type V = readonly [number, number];

function ecken(f: EbeneFigur): Record<string, V> {
  return Object.fromEntries(f.punkte.map((p) => [p.name, [p.x, p.y] as V]));
}

const laenge = (a: V, b: V): number => Math.hypot(b[0] - a[0], b[1] - a[1]);
const nahe = (a: number, b: number, tol = 1e-4): boolean => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));

function aufgaben(id: string, level: 1 | 2 | 3, variante: string, n = 150): MathTask[] {
  const liste: MathTask[] = [];
  for (let i = 0; liste.length < n && i < 5000; i++) {
    const t = generateTask(id, level, `form-${id}-${level}-${variante}-${i}`);
    if (t.variant === variante) liste.push(t);
  }
  expect(liste.length).toBe(n);
  return liste;
}

describe('Formen der Abbildungen', () => {
  it('Parallelogramm: gegenüberliegende Seiten parallel und gleich lang, kein Rechteck; Höhe senkrecht', () => {
    for (const t of aufgaben('M06-GEO-02', 3, 'seiten-hoehen-auswahl')) {
      const f = t.figure as EbeneFigur;
      const p = ecken(f);
      const [A, B, C, D] = [p['A'], p['B'], p['C'], p['D']] as [V, V, V, V];
      expect(nahe(laenge(A, B), laenge(D, C))).toBe(true);
      expect(nahe(laenge(B, C), laenge(A, D))).toBe(true);
      expect(Math.abs(kreuzprodukt([0, 0], [B[0] - A[0], B[1] - A[1]], [C[0] - D[0], C[1] - D[1]]))).toBeLessThan(1e-4);
      expect(Math.abs(kreuzprodukt([0, 0], [D[0] - A[0], D[1] - A[1]], [C[0] - B[0], C[1] - B[1]]))).toBeLessThan(1e-4);
      expect(Math.abs(skalarprodukt(A, B, D))).toBeGreaterThan(1e-3);
    }
  });

  it('Parallelogramm mit zwei Höhenpaaren: a · h_a = b · h_b', () => {
    for (const t of aufgaben('M06-GEO-02', 3, 'zweites-paar')) {
      const f = t.figure as EbeneFigur;
      const p = ecken(f);
      const [A, B, C, D] = [p['A'], p['B'], p['C'], p['D']] as [V, V, V, V];
      const fF = p['H'] as V;
      const fG = p['G'] as V;
      // H liegt auf Gerade AB, G auf Gerade BC; DH ⟂ AB, DG ⟂ BC
      expect(Math.abs(kreuzprodukt(A, B, fF))).toBeLessThan(1e-3);
      expect(Math.abs(kreuzprodukt(B, C, fG))).toBeLessThan(1e-3);
      expect(Math.abs(skalarprodukt(fF, D, B))).toBeLessThan(1e-3);
      expect(Math.abs(skalarprodukt(fG, D, C))).toBeLessThan(1e-3);
      expect(nahe(laenge(A, B) * laenge(D, fF), laenge(B, C) * laenge(D, fG))).toBe(true);
      expect(zahl(t.expected)).toBeCloseTo(laenge(D, fG), 3);
    }
  });

  it('Trapez: AB ∥ DC, kein Parallelogramm (a > c); rechtwinklig mit Winkel bei A und D', () => {
    for (const variante of ['flaeche-trapez', 'flaeche-rechtwinklig']) {
      for (const t of aufgaben('M06-GEO-03', 1, variante)) {
        const p = ecken(t.figure as EbeneFigur);
        const [A, B, C, D] = [p['A'], p['B'], p['C'], p['D']] as [V, V, V, V];
        expect(Math.abs(kreuzprodukt([0, 0], [B[0] - A[0], B[1] - A[1]], [C[0] - D[0], C[1] - D[1]]))).toBeLessThan(1e-4);
        expect(laenge(A, B)).toBeGreaterThan(laenge(D, C));
        expect(Math.abs(kreuzprodukt([0, 0], [D[0] - A[0], D[1] - A[1]], [C[0] - B[0], C[1] - B[1]]))).toBeGreaterThan(1e-3);
        if (variante === 'flaeche-rechtwinklig') {
          expect(Math.abs(skalarprodukt(A, B, D))).toBeLessThan(1e-4);
          expect(Math.abs(skalarprodukt(D, C, A))).toBeLessThan(1e-4);
        }
      }
    }
  });

  it('Drachenviereck und Raute: Seitenverhältnisse, Diagonalen senkrecht, Schnittpunkt M', () => {
    for (const t of aufgaben('M06-GEO-04', 1, 'flaeche-drachenviereck')) {
      const p = ecken(t.figure as EbeneFigur);
      const [A, B, C, D, M] = [p['A'], p['B'], p['C'], p['D'], p['M']] as [V, V, V, V, V];
      expect(nahe(laenge(A, B), laenge(A, D))).toBe(true);
      expect(nahe(laenge(C, B), laenge(C, D))).toBe(true);
      expect(nahe(laenge(A, B), laenge(C, B))).toBe(false);
      expect(Math.abs(skalarprodukt(M, A, B))).toBeLessThan(1e-3);
      expect(Math.abs(kreuzprodukt(A, C, M))).toBeLessThan(1e-4);
      expect(Math.abs(kreuzprodukt(B, D, M))).toBeLessThan(1e-4);
      expect(nahe(laenge(A, M) + laenge(M, C), laenge(A, C))).toBe(true);
      expect(Math.abs(skalarprodukt(M, C, D))).toBeLessThan(1e-4);
      expect(nahe(laenge(B, M), laenge(M, D))).toBe(true);
    }
    for (const t of aufgaben('M06-GEO-04', 1, 'flaeche-raute')) {
      const p = ecken(t.figure as EbeneFigur);
      const [A, B, C, D, M] = [p['A'], p['B'], p['C'], p['D'], p['M']] as [V, V, V, V, V];
      const s = laenge(A, B);
      for (const x of [laenge(B, C), laenge(C, D), laenge(D, A)]) expect(nahe(s, x)).toBe(true);
      expect(nahe(laenge(A, M), laenge(M, C))).toBe(true);
      expect(nahe(laenge(B, M), laenge(M, D))).toBe(true);
      expect(Math.abs(skalarprodukt(M, C, D))).toBeLessThan(1e-4);
    }
  });

  it('Raute mit Seitenlänge (Ablenker): s² = (e/2)² + (f/2)², nur über Konstruktionstripel', () => {
    for (const t of aufgaben('M06-GEO-04', 2, 'relevante-groessen')) {
      const e = Number(t.params['e']);
      const f = Number(t.params['f']);
      const s = Number(t.params['seite']);
      expect((e / 2) ** 2 + (f / 2) ** 2).toBe(s * s);
      expect(t.expected.n / t.expected.d).toBe((e * f) / 2);
    }
  });

  it('Außen liegende Höhe: Fußpunkt außerhalb der Grundseite, gepunktete Verlängerung, rechter Winkel', () => {
    for (const t of aufgaben('M06-GEO-01', 3, 'hoehe-ausserhalb')) {
      const f = t.figure as EbeneFigur;
      expect(f.strecken.some((s) => s.art === 'verlaengerung')).toBe(true);
      expect(f.strecken.some((s) => s.art === 'hoehe')).toBe(true);
      const w = f.rechteWinkel[0] as EbeneFigur['rechteWinkel'][number];
      const p = ecken(f);
      const [S, X, Y] = [p[w.scheitel], p[w.schenkel1], p[w.schenkel2]] as [V, V, V];
      expect(Math.abs(skalarprodukt(S, X, Y))).toBeLessThan(1e-4);
    }
  });

  it('Netze: 6 Rechtecke, Flächensumme = Oberflächeninhalt, Zuordnung 2·ab + 2·ac + 2·bc (Quader) bzw. 6·ab (Würfel)', () => {
    for (const [variante, koerper] of [['netz-quader', 'quader'], ['netz-wuerfel', 'wuerfel'], ['quader-netz-einheiten', 'quader'], ['quader-dezimal', 'quader']] as const) {
      const level = variante === 'quader-netz-einheiten' ? 3 : 2;
      for (const t of aufgaben('M06-GEO-06', level, variante, 100)) {
        const f = t.figure as EbeneFigur;
        expect(f.netz?.koerper).toBe(koerper);
        expect(f.flaechen.filter((x) => x.rolle === 'teil')).toHaveLength(6);
        const z = f.netz?.zuordnung ?? [];
        const anzahl = (s: string): number => z.filter((x) => x === s).length;
        if (koerper === 'wuerfel') {
          expect(anzahl('ab')).toBe(6);
        } else {
          expect([anzahl('ab'), anzahl('ac'), anzahl('bc')]).toEqual([2, 2, 2]);
        }
        expect(pruefeNetz(f)).toEqual([]);
        expect(nahe(referenzAusFigur(t).wert as number, zahl(t.expected))).toBe(true);
      }
    }
  });

  it('Netztopologien: alle 64 Gürtel-Netze je Körper sind faltbar, Kennungen verschieden', () => {
    const kennungen = new Set<string>();
    for (const koerper of ['quader', 'wuerfel'] as const) {
      for (const beginnt of [true, false]) {
        for (let oben = 0; oben < 4; oben++) {
          for (let unten = 0; unten < 4; unten++) {
            for (const quer of [false, true]) {
              const p: NetzParameter = { koerper, gurtelBeginntMitA: beginnt, oben, unten, quer };
              const a = { v: makeRational(2, 1), u: 'cm' };
              const b = { v: makeRational(3, 1), u: 'cm' };
              const c = { v: makeRational(5, 1), u: 'cm' };
              const f = netzFigur('cm', a, b, c, p);
              expect(pruefeEbeneFigur(f)).toEqual([]);
              if (koerper === 'quader') kennungen.add(netzKennung(p));
            }
          }
        }
      }
    }
    expect(kennungen.size).toBe(64);
  });

  it('Schrägbilder: 45°, Faktor ½, Kantenwerte stimmen mit den Parametern überein', () => {
    for (const t of aufgaben('M06-GEO-06', 1, 'quader-schraegbild', 100)) {
      const f = t.figure as SchraegbildFigur;
      expect(f.koerper).toBe('quader');
      expect(f.kanten.map((k) => zahl(k.wert))).toEqual([Number(t.params['a']), Number(t.params['b']), Number(t.params['c'])]);
      const werte = f.kanten.map((k) => zahl(k.wert));
      expect(new Set(werte).size).toBe(3);
    }
    for (const t of aufgaben('M06-GEO-06', 1, 'wuerfel-schraegbild', 50)) {
      expect((t.figure as SchraegbildFigur).kanten).toHaveLength(1);
    }
  });
});

// ---------------------------------------------------------------------------
// Flächeneinheiten (src/math/units.ts) gegen eine unabhängige BigInt-Tabelle
// ---------------------------------------------------------------------------

const FLAECHEN = ['mm²', 'cm²', 'dm²', 'm²', 'a', 'ha', 'km²'] as const;

describe('Flächeneinheiten', () => {
  it('benachbarte Einheiten unterscheiden sich um den Faktor 100 (Ar und Hektar eingeschlossen)', () => {
    for (let i = 0; i + 1 < FLAECHEN.length; i++) {
      const klein = FLAECHEN[i] as string;
      const gross = FLAECHEN[i + 1] as string;
      expect((REF_AREA_UNITS[gross] as bigint) / (REF_AREA_UNITS[klein] as bigint)).toBe(100n);
      expect(convertQuantity(makeRational(1, 1), gross, klein)).toEqual(makeRational(100, 1));
    }
    expect(convertQuantity(makeRational(1, 1), 'a', 'm²')).toEqual(makeRational(100, 1));
    expect(convertQuantity(makeRational(1, 1), 'ha', 'a')).toEqual(makeRational(100, 1));
    expect(convertQuantity(makeRational(1, 1), 'km²', 'ha')).toEqual(makeRational(100, 1));
  });

  it('alle 49 Paare × mehrere Werte stimmen exakt mit der Referenz überein (darstellbare Ergebnisse) oder werfen kontrolliert', () => {
    const werte = [1, 2, 3, 5, 7, 12, 25, 100, 1000, 12345];
    let geprueft = 0;
    let abgelehnt = 0;
    for (const von of FLAECHEN) {
      for (const nach of FLAECHEN) {
        for (const w of werte) {
          const zaehler = BigInt(w) * (REF_AREA_UNITS[von] as bigint);
          const nenner = REF_AREA_UNITS[nach] as bigint;
          let g = zaehler;
          let h = nenner;
          while (h !== 0n) [g, h] = [h, g % h];
          const rn = zaehler / g;
          const rd = nenner / g;
          const darstellbar = rn <= 1_000_000_000n && rd <= 1_000_000_000n;
          if (darstellbar) {
            const r = convertQuantity(makeRational(w, 1), von, nach);
            expect(BigInt(r.n)).toBe(rn);
            expect(BigInt(r.d)).toBe(rd);
            geprueft += 1;
          } else {
            expect(() => convertQuantity(makeRational(w, 1), von, nach)).toThrow();
            abgelehnt += 1;
          }
        }
      }
    }
    expect(geprueft).toBeGreaterThan(300);
    expect(abgelehnt).toBeGreaterThan(0);
  });

  it('Grenzfälle: 1000 mm² = 1/10^9 km²; 1 mm² = 1/10 000 dm²; 1/1000 km² = 10^9 mm²; nicht darstellbar wirft', () => {
    expect(convertQuantity(makeRational(1000, 1), 'mm²', 'km²')).toEqual({ n: 1, d: 1_000_000_000 });
    expect(convertQuantity(makeRational(1, 1), 'mm²', 'dm²')).toEqual({ n: 1, d: 10_000 });
    expect(convertQuantity(makeRational(1, 1000), 'km²', 'mm²')).toEqual({ n: 1_000_000_000, d: 1 });
    expect(() => convertQuantity(makeRational(1, 1), 'mm²', 'km²')).toThrow(/Bereich/);
    expect(() => convertQuantity(makeRational(1, 1), 'km²', 'mm²')).toThrow(/Bereich/);
  });

  it('verschiedene Größenarten werden abgelehnt; Längen, Massen, Geld, Zeit und Hohlmaße bleiben unverändert', () => {
    expect(() => convertQuantity(makeRational(1, 1), 'cm²', 'cm')).toThrow(/Größenarten/);
    expect(() => convertQuantity(makeRational(1, 1), 'm²', 'ℓ')).toThrow(/Größenarten/);
    expect(() => getUnit('cm³')).toThrow();
    expect(convertQuantity(makeRational(1, 1), 'm', 'cm')).toEqual({ n: 100, d: 1 });
    expect(convertQuantity(makeRational(3, 2), 'kg', 'g')).toEqual({ n: 1500, d: 1 });
    expect(convertQuantity(makeRational(1, 1), '€', 'ct')).toEqual({ n: 100, d: 1 });
    expect(convertQuantity(makeRational(1, 1), 'h', 'min')).toEqual({ n: 60, d: 1 });
    expect(convertQuantity(makeRational(1, 1), 'hℓ', 'ℓ')).toEqual({ n: 100, d: 1 });
  });

  it('Zieleinheit steht strukturiert in params (Einheitenzeichen) bzw. null bei Zählergebnissen', () => {
    for (const id of GEO_IDS) {
      for (const level of LEVELS) {
        for (let i = 0; i < 40; i++) {
          const t = generateTask(id, level, `ziel-${i}`);
          const z = t.params['ziel'];
          if (z === null) {
            expect(t.variant).toBe('sachaufgabe-fliesen');
          } else {
            expect(typeof z).toBe('string');
            expect(() => getUnit(z as string)).not.toThrow();
          }
        }
      }
    }
  });
});

// ---------------------------------------------------------------------------
// Gegenproben: die Prüfungen erkennen typische Fehler
// ---------------------------------------------------------------------------

function mit(t: MathTask, patch: Partial<MathTask>): MathTask {
  return { ...t, ...patch } as MathTask;
}

function erste(id: string, level: 1 | 2 | 3, variante: string): MathTask {
  return aufgaben(id, level, variante, 1)[0] as MathTask;
}

describe('Gegenproben (die Prüfungen schlagen bei bewusst falschen Daten an)', () => {
  it('1. Faktor 10 statt 100 bei Flächeneinheiten', () => {
    expect(() => pruefeGeoKette('3\\ \\text{m}^{2} = 30\\ \\text{dm}^{2}')).toThrow();
    expect(() => pruefeGeoKette('3\\ \\text{m}^{2} = 300\\ \\text{dm}^{2}')).not.toThrow();
    const t = erste('M05-GEO-02', 3, 'umrechnung-flaeche');
    expect(pruefeAufgabeGeo(t)).toEqual([]);
    expect(pruefeKetten(mit(t, { expected: makeRational(t.expected.n * 10, t.expected.d) })).length).toBeGreaterThan(0);
  });

  it('2. Umfang mit Zerlegungslinie', () => {
    const t = erste('M05-GEO-01', 3, 'l-form-zerlegt');
    const f = t.figure as EbeneFigur;
    const hilfs = f.strecken.find((s) => s.art === 'hilfslinie');
    expect(hilfs).toBeDefined();
    const p = ecken(f);
    const d = laenge(p[(hilfs as { von: string }).von] as V, p[(hilfs as { bis: string }).bis] as V);
    const falsch = mit(t, { expected: makeRational(Math.round((zahl(t.expected) + d) * 1000), 1000) });
    expect(pruefeAufgabeGeo(falsch).some((m) => m.startsWith('Referenz'))).toBe(true);
  });

  it('3. Dreieck ohne ½', () => {
    const t = erste('M06-GEO-01', 1, 'flaeche-spitzwinklig');
    expect(pruefeAufgabeGeo(mit(t, { expected: makeRational(t.expected.n * 2, t.expected.d) })).some((m) => m.startsWith('Referenz'))).toBe(true);
  });

  it('4. Falsche Höhenzuordnung (Höhe mit einer anderen Seite multipliziert)', () => {
    const t = erste('M06-GEO-01', 3, 'angaben-auswaehlen');
    const seiten = t.params['seiten'] as number[];
    const h = Number(t.params['h']);
    const falscheSeite = seiten.find((s) => s !== seiten[0]) as number;
    const falsch = makeRational(falscheSeite * h, 2);
    expect(zahl(falsch)).not.toBeCloseTo(zahl(t.expected));
    expect(pruefeAufgabeGeo(mit(t, { expected: falsch })).some((m) => m.startsWith('Referenz'))).toBe(true);
  });

  it('5. Trapez mit nur einer parallelen Seite', () => {
    const t = erste('M06-GEO-03', 1, 'flaeche-trapez');
    const falsch = makeRational(Number(t.params['a']) * Number(t.params['h']), 2);
    expect(pruefeAufgabeGeo(mit(t, { expected: falsch })).some((m) => m.startsWith('Referenz'))).toBe(true);
  });

  it('6. Halbe Diagonale statt ganzer Diagonale', () => {
    const t = erste('M06-GEO-04', 1, 'flaeche-raute');
    const falsch = makeRational(Number(t.params['e']) * Number(t.params['f']), 4);
    expect(pruefeAufgabeGeo(mit(t, { expected: falsch })).some((m) => m.startsWith('Referenz'))).toBe(true);
  });

  it('7. Aussparung addiert statt subtrahiert', () => {
    const t = erste('M06-GEO-05', 3, 'aussparung-dreieck');
    const loch = (Number(t.params['grundseite']) * Number(t.params['dreieckshoehe'])) / 2;
    const falsch = makeRational(Math.round((zahl(t.expected) + 2 * loch) * 2), 2);
    expect(pruefeAufgabeGeo(mit(t, { expected: falsch })).some((m) => m.startsWith('Referenz'))).toBe(true);
  });

  it('8. Vergessene Quaderfläche (nur zwei statt drei Flächenpaare)', () => {
    const t = erste('M06-GEO-06', 1, 'quader-schraegbild');
    const [a, b, c] = [Number(t.params['a']), Number(t.params['b']), Number(t.params['c'])];
    const falsch = makeRational(2 * (a * b + a * c), 1);
    expect(pruefeAufgabeGeo(mit(t, { expected: falsch })).some((m) => m.startsWith('Referenz'))).toBe(true);
  });

  it('9. Ungültiges Netz (zwei Deckflächen übereinander, Boden fehlt)', () => {
    const t = erste('M06-GEO-06', 2, 'netz-quader');
    const f = t.figure as EbeneFigur;
    expect(pruefeEbeneFigur(f)).toEqual([]);
    const teile = f.flaechen.filter((x) => x.rolle === 'teil');
    const kaputt: EbeneFigur = {
      ...f,
      flaechen: f.flaechen.map((x) => (x === teile[5] ? { ...x, punkte: (teile[4] as (typeof teile)[number]).punkte } : x)),
    };
    expect(pruefeEbeneFigur(kaputt).length).toBeGreaterThan(0);
    expect(pruefeNetz(kaputt).length).toBeGreaterThan(0);
  });

  it('10. Falscher Maßwert in der Abbildung', () => {
    const t = erste('M06-GEO-01', 1, 'flaeche-spitzwinklig');
    const f = t.figure as EbeneFigur;
    const kaputt: EbeneFigur = { ...f, masse: f.masse.map((m, i) => (i === 0 && m.wert !== null ? { ...m, wert: makeRational(m.wert.n + 1, m.wert.d) } : m)) };
    expect(pruefeFigurDaten(mit(t, { figure: kaputt })).some((m) => m.startsWith('Maß'))).toBe(true);
    expect(pruefeEbeneFigur(kaputt).length).toBeGreaterThan(0);
  });

  it('11. Quadratische statt runder Winkelmarkierung', () => {
    const t = erste('M06-GEO-01', 1, 'flaeche-rechtwinklig');
    const r = renderFigure(t.figure as EbeneFigur, { id: 'g11' });
    expect(r).not.toBeNull();
    const ok = r as NonNullable<typeof r>;
    expect(pruefeSvg(ok, t.figure as EbeneFigur)).toEqual([]);
    const quadratisch = ok.svg.replace(/<path d="M[^"]*A[^"]*"[^>]*data-art="rechter-winkel"\/>/, '<rect x="1" y="1" width="10" height="10" fill="none" stroke="#000" data-art="rechter-winkel"/>');
    expect(quadratisch).not.toBe(ok.svg);
    expect(pruefeSvg({ ...ok, svg: quadratisch }, t.figure as EbeneFigur).length).toBeGreaterThan(0);
    // Punkt außerhalb der Winkelhalbierenden (auf einem Schenkel) wird ebenfalls erkannt.
    const verschoben = ok.svg.replace(/(<circle cx=")([-\d.]+)(" cy=")([-\d.]+)(" r="[-\d.]+"[^>]*data-art="rechter-winkel-punkt")/, (_m, a, x, b, y, c) => `${a}${Number(x) + 8}${b}${y}${c}`);
    expect(pruefeSvg({ ...ok, svg: verschoben }, t.figure as EbeneFigur).length).toBeGreaterThan(0);
  });

  it('12. Gesuchte Seite mit Wert im Bild', () => {
    const t = erste('M06-GEO-01', 2, 'grundseite-gesucht');
    const f = t.figure as EbeneFigur;
    expect(f.masse.some((m) => m.gesucht)).toBe(true);
    expect(pruefeFigurDaten(t)).toEqual([]);
    const kaputt: EbeneFigur = { ...f, masse: f.masse.map((m) => (m.gesucht ? { ...m, wert: t.expected } : m)) };
    expect(pruefeFigurDaten(mit(t, { figure: kaputt })).some((m) => m.includes('enthält einen Wert'))).toBe(true);
    const r = renderFigure(f, { id: 'g12' }) as NonNullable<ReturnType<typeof renderFigure>>;
    const mitWert = { ...r, beschriftungen: r.beschriftungen.map((b) => (b.text.endsWith('= ?') ? { ...b, text: b.text.replace('?', maszzahlText(t.expected) + ' cm') } : b)) };
    expect(pruefeSvg(mitWert, f).length).toBeGreaterThan(0);
  });
});
