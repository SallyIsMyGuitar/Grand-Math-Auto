// Qualitätsdurchsicht der Familien M07 bis M09: Regressionstests zu den dabei gefundenen Fehlern, dazu Vielfalt und Größenordnungen.
import { describe, expect, it } from 'vitest';
import { generateTask } from '../../src/math/registry';
import { rechenkern } from '../../src/math/rechenkern';
import type { MathTask } from '../../src/math/types';

type Niveau = 1 | 2 | 3;
/** Aufgaben einer Variante aus vielen Startwerten. */
function aufgaben(id: string, niveau: Niveau, variante: string, seeds = 500): MathTask[] {
  const liste = Array.from({ length: seeds }, (_, i) => generateTask(id, niveau, `q79-${i}`, niveau)).filter((t) => t.variant === variante);
  expect(liste.length, `${id} ${variante}`).toBeGreaterThan(20);
  return liste;
}
const zahlP = (t: MathTask, name: string): number => Number(t.params[name]);
const zahlen = (s: string): number[] => [...s.matchAll(/\d+/g)].map((m) => Number(m[0]));
const richtig = (t: MathTask): string => {
  const c = t.choices!.find((x) => x.id === t.expectedChoiceId)!;
  return c.formula ?? c.text;
};
const alleOptionen = (t: MathTask): string[] => t.choices!.map((c) => c.formula ?? c.text);

describe('Eindeutigkeit', () => {
  it('Viereck erkennen fragt nach dem genauesten Namen, weil ein Quadrat auch Raute und Rechteck ist', () => {
    for (const t of aufgaben('M08-VIE-01', 1, 'viereck-erkennen')) expect(t.prompt).toContain('am genauesten');
  });

  it('das Trapez aus dem Umfang ist konstruierbar', () => {
    let trapeze = 0;
    for (const t of aufgaben('M08-VIE-01', 3, 'seite-aus-umfang')) {
      if (!t.prompt.includes('Trapez')) continue;
      trapeze++;
      const [umfang, schenkel] = zahlen(t.prompt) as [number, number];
      const kurz = t.expected!.n;
      const lang = umfang - 2 * schenkel - kurz;
      expect(lang - kurz, t.prompt).toBeGreaterThan(0);
      expect(lang - kurz, t.prompt).toBeLessThan(2 * schenkel);
    }
    expect(trapeze).toBeGreaterThan(20);
  });

  it('rechtwinklig prüfen: Die dritte Länge ist eindeutig die längste Seite und das Dreieck existiert', () => {
    for (const t of aufgaben('M09-PYT-01', 2, 'rechtwinklig-pruefen')) {
      const [a, b, c] = zahlen(t.promptFormula!) as [number, number, number];
      expect(c).toBeGreaterThan(Math.max(a, b));
      expect(a + b).toBeGreaterThan(c);
      const antwort = a * a + b * b === c * c ? 'Ja' : a * a + b * b > c * c ? 'zusammen größer' : 'zusammen kleiner';
      expect(richtig(t)).toContain(antwort);
    }
  });

  it('Ungleichung zum Text: „≤“ und „<“ haben für ganze x verschiedene Lösungen', () => {
    for (const t of aufgaben('M07-MUS-01', 1, 'ungleichung-zum-text')) {
      const [je, fest, grenze] = zahlen(richtig(t)) as [number, number, number];
      expect((grenze - fest) % je, richtig(t)).toBe(0);
      expect(grenze).toBeGreaterThan(fest);
    }
  });

  it('Bester Schätzwert: drei verschiedene Prozentwerte, die lange Serie nie genau 50 %', () => {
    for (const t of aufgaben('M09-WKT-01', 3, 'bester-schaetzwert')) {
      const p = [...t.prompt.matchAll(/(\d+) %/g)].map((m) => Number(m[1]));
      expect(new Set(p).size, t.prompt).toBe(3);
      expect(p[2]).not.toBe(50);
      expect(new Set(alleOptionen(t)).size).toBe(4);
    }
  });

  it('Nicht eindeutig konstruierbar ist genau eine Angabe', () => {
    for (const t of aufgaben('M08-DRE-02', 2, 'nicht-eindeutig')) {
      for (const o of alleOptionen(t)) {
        const seiten = Object.fromEntries([...o.matchAll(/\b([abc]) = (\d+)/g)].map((m) => [m[1]!, Number(m[2])]));
        const winkel = Object.fromEntries([...o.matchAll(/\\(alpha|beta|gamma) = (\d+)/g)].map((m) => [{ alpha: 'a', beta: 'b', gamma: 'c' }[m[1]!]!, Number(m[2])]));
        const [s, w] = [Object.keys(seiten), Object.keys(winkel)];
        let eindeutig = s.length === 1 && w.length === 2 && Object.values(winkel).reduce((x, y) => x + y, 0) < 180;
        if (s.length === 3) eindeutig = 2 * Math.max(...Object.values(seiten)) < Object.values(seiten).reduce((x, y) => x + y, 0);
        if (s.length === 2) {
          const g = w[0]!;
          eindeutig = !s.includes(g) || seiten[g]! > seiten[s.find((x) => x !== g)!]!;
          // Im Gegenbeispiel gibt es wirklich zwei Dreiecke, nicht keines: b · sin 30° < a < b.
          if (!eindeutig) expect(2 * seiten[g]!).toBeGreaterThan(seiten[s.find((x) => x !== g)!]!);
        }
        expect(eindeutig, o).toBe(o !== richtig(t));
      }
    }
  });

  it('Kongruenzsätze: Die Maße passen genau zum genannten Satz', () => {
    for (const [niveau, id, variante] of [[2, 'M08-DRE-01', 'kongruenzsatz'], [1, 'M08-DRE-02', 'satz-zur-konstruktion']] as const) {
      for (const t of aufgaben(id, niveau, variante)) {
        const seiten = Object.fromEntries([...t.promptFormula!.matchAll(/\b([abc]) = (\d+)/g)].map((m) => [m[1]!, Number(m[2])]));
        const gegen = [...t.promptFormula!.matchAll(/\\(alpha|beta|gamma)/g)].map((m) => ({ alpha: 'a', beta: 'b', gamma: 'c' })[m[1]!]!);
        const namen = Object.keys(seiten);
        const g = gegen[0]!;
        const satz = namen.length === 3 ? 'SSS' : namen.length === 1 ? 'WSW' : namen.includes(g) ? 'SsW' : 'SWS';
        expect(richtig(t), t.promptFormula!).toBe(satz);
        if (satz === 'SSS') expect(2 * Math.max(...Object.values(seiten))).toBeLessThan(Object.values(seiten).reduce((x, y) => x + y, 0));
        if (satz === 'WSW') expect(gegen).not.toContain(namen[0]);
        if (satz === 'SsW') expect(seiten[g]).toBe(Math.max(...Object.values(seiten)));
      }
    }
  });

  it('Plattenmuster: Bild und Term stimmen in den Figuren 1, 2 und 3 überein, kein falscher Term passt', () => {
    for (const t of aufgaben('M07-MUS-01', 2, 'term-zum-plattenmuster')) {
      const f = t.figure as unknown as { punkte: { name: string; x: number; y: number }[]; polygone: { punkte: string[] }[] };
      const x = new Map(f.punkte.map((p) => [p.name, p]));
      const links = f.polygone.map((p) => Math.min(...p.punkte.map((n) => x.get(n)!.x))).sort((a, b) => a - b);
      const orte = new Set(f.polygone.map((p) => p.punkte.map((n) => `${x.get(n)!.x.toFixed(3)}/${x.get(n)!.y.toFixed(3)}`).sort().join()));
      expect(orte.size, 'keine Platte doppelt').toBe(f.polygone.length);
      const [je, fest] = [zahlP(t, 'je'), zahlP(t, 'fest')];
      expect(links.length).toBe(6 * je + 3 * fest);
      const wert = (term: string, n: number): number => {
        const js = term.replace(/\\cdot/g, '*').replace(/−/g, '-').replace(/(\d)\s*(?=[x(])/g, '$1*').replace(/x/g, String(n));
        return Number(new Function(`return ${js}`)());
      };
      const folge = (term: string): string => [1, 2, 3].map((n) => wert(term, n)).join();
      const soll = [1, 2, 3].map((n) => je * n + fest).join();
      for (const o of alleOptionen(t)) expect(folge(o) === soll, `${String(t.params['muster'])}: ${o}`).toBe(o === richtig(t));
    }
  });
});

describe('Grundmenge und Voraussetzungen', () => {
  it('Potenzen und indirekte Zuordnung schließen x = 0 aus', () => {
    for (const v of ['exponent-gesucht', 'negativer-exponent']) for (const t of aufgaben('M08-POT-01', 3, v)) expect(t.prompt).toContain('x ≠ 0');
  });
  it('Fläche als Term: Die verkürzte Seite bleibt positiv', () => {
    for (const t of aufgaben('M08-BIN-01', 3, 'flaeche-als-term')) expect(t.prompt).toMatch(/Dabei ist x größer als \d+\./);
  });
  it('Pythagoras mit Termen: Die Seitenlängen sind positiv und kürzer als die Hypotenuse', () => {
    for (const t of aufgaben('M09-PYT-02', 1, 'ansatz')) expect(t.prompt).toMatch(/\(x > 0\)|\(0 < .*x < \d+\)/);
  });
  it('Gleichungen in Termstadt nennen ihre Grundmenge', () => {
    const texte = [1, 2, 3].flatMap((n) => Array.from({ length: 200 }, (_, i) => generateTask('M07-ALG-02', n as Niveau, `g-${i}`, n as Niveau)));
    for (const t of texte) if (/^Löse die Gleichung/.test(t.prompt)) expect(t.prompt).toContain('Grundmenge');
  });
  it('indirekte Zuordnungen nennen die Modellannahme', () => {
    let tiere = 0;
    for (const n of [1, 2, 3] as const) {
      for (let i = 0; i < 300; i++) {
        const { prompt } = generateTask('M07-IND-02', n, `m-${i}`, n);
        if (/Pferd|Ziege/.test(prompt)) {
          tiere++;
          expect(prompt).toMatch(/täglich gleich viel/);
        }
        if (/arbeiten/.test(prompt)) expect(prompt).toMatch(/gleich schnell/);
      }
    }
    expect(tiere).toBeGreaterThan(10);
  });
});

describe('Größenordnungen', () => {
  it('Eine Leiter steht steil, ein Turm ist höher als ein Baum am Weg', () => {
    for (const t of aufgaben('M09-PYT-01', 3, 'leiter')) if (t.prompt.includes('Leiter')) expect(zahlP(t, 'h') / zahlP(t, 'k')).toBeGreaterThan(2.3);
    for (const t of aufgaben('M09-STR-02', 3, 'schattenlaenge')) if (/Turm|Kran/.test(t.prompt)) expect(t.expected!.n).toBeGreaterThanOrEqual(16);
  });
  it('Fluss 10 m bis 40 m breit, Grundstück 300 m² bis 1500 m²', () => {
    for (const t of aufgaben('M09-STR-02', 3, 'flussbreite')) {
      expect(t.expected!.n).toBeGreaterThanOrEqual(10);
      expect(t.expected!.n).toBeLessThanOrEqual(40);
    }
    for (const t of aufgaben('M09-FLA-01', 3, 'plan-und-wirklichkeit')) {
      expect(t.expected!.n).toBeGreaterThanOrEqual(300);
      expect(t.expected!.n).toBeLessThanOrEqual(1500);
    }
  });
  it('Das Parkplatzbeispiel 56 m × 192 m bleibt erreichbar', () => {
    const t = aufgaben('M09-ANW-01', 2, 'umweg-in-prozent', 3000).find((x) => x.params['a'] === 56 && x.prompt.startsWith('Ein Parkplatz'));
    expect(t?.prompt).toContain('56 m und 192 m');
    expect(t!.eingabe).toMatchObject({ werte: [{ n: 48, d: 1 }, { n: 24, d: 1 }] });
  });
});

describe('Vielfalt', () => {
  it.each([
    ['M07-IND-01', 1], ['M07-DAT-02', 1], ['M07-ZEH-02', 1], ['M07-PAR-01', 1], ['M07-PRO-01', 1], ['M07-ORT-02', 1],
    ['M08-DRE-01', 1], ['M08-DRE-01', 2], ['M08-DRE-02', 1], ['M08-DRE-02', 2], ['M08-RAU-01', 1], ['M08-VIE-01', 2],
    ['M09-PYT-01', 1], ['M09-TRI-01', 1], ['M09-KRE-01', 1], ['M09-KRE-02', 1], ['M09-KRE-02', 3],
  ] as const)('%s Niveau %i: jede Variante hat mindestens 10 verschiedene Rechnungen', (id, niveau) => {
    const kerne = new Map<string, Set<string>>();
    for (let i = 0; i < 600; i++) {
      const t = generateTask(id, niveau, `v-${i}`, niveau);
      const satz = kerne.get(t.variant) ?? new Set<string>();
      satz.add(rechenkern(t));
      kerne.set(t.variant, satz);
    }
    for (const [variante, satz] of kerne) expect(satz.size, variante).toBeGreaterThanOrEqual(10);
  });
});
