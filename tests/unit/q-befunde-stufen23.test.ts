// MS-3: Qualitätsbefunde der Generatorniveaus 2 und 3 (docs/spiel/REQUIREMENTS.md; M-E13). Je Befund die Akzeptanzkriterien,
// beschränkt auf die betroffenen Familien; 300 Seeds je Familie und Niveau.
import { describe, expect, it } from 'vitest';
import { generateTask, generators } from '../../src/math/registry';
import { gliedereKatex, gliedereText, SCHMALES_LEERZEICHEN, tausenderGliederung } from '../../src/math/generators/tausender';
import { renderFigure } from '../../src/geometry/svgRenderer';
import type { GeneratorId, MathTask } from '../../src/math/types';

const SEEDS = 300;
const aufgaben = (id: GeneratorId, level: 1 | 2 | 3, n = SEEDS): MathTask[] => Array.from({ length: n }, (_, i) => generateTask(id, level, `q23/${i}`));
const formeln = (t: MathTask): string[] =>
  [t.promptFormula, t.hint1.formula, t.hint2.formula, ...t.solution.map((s) => s.formula), ...(t.choices ?? []).map((c) => c.formula)].filter(
    (x): x is string => !!x,
  );
const texte = (t: MathTask): string[] => [t.prompt, t.hint1.text, t.hint2.text, ...t.solution.map((s) => s.text), ...(t.choices ?? []).map((c) => c.text)];
const alles = (t: MathTask): string[] => [...texte(t), ...formeln(t)];

describe('Q01: keine redundanten Klammern', () => {
  it('alle Familien und Niveaus: kein „((“ um eine einzelne Zahl, kein T((…))', { timeout: 60_000 }, () => {
    for (const g of generators) {
      for (const level of [1, 2, 3] as const) {
        for (const t of aufgaben(g.generatorId, level, 150)) {
          for (const f of formeln(t)) expect(f, `${g.generatorId} N${level} ${t.seed}`).not.toMatch(/\(\(-?\d+(\{,\}\d+)?\)\)/);
        }
      }
    }
  });
});

describe('Q02: Großschreibung in M05-GRO-03', () => {
  it('Tabellenaufgaben schreiben die Spaltenbezeichnung groß', () => {
    for (const t of aufgaben('M05-GRO-03', 3).filter((x) => x.variant === 'tabelle')) {
      expect(t.prompt).toMatch(/Anzahl und (Masse|Inhalt|Länge|Preis) je (Packung|Flasche|Stück)\./);
    }
  });
});

describe('Q03: Tausendergliederung in der Anzeige (E-03e, K-P)', () => {
  it('Regel', () => {
    expect(gliedereText('Maßstab 1 : 50000')).toBe(`Maßstab 1 : 50${SCHMALES_LEERZEICHEN}000`);
    expect(gliedereText('1000 m und 2500 g')).toBe('1000 m und 2500 g');
    expect(gliedereText('1234567 und 3,14159')).toBe(`1${SCHMALES_LEERZEICHEN}234${SCHMALES_LEERZEICHEN}567 und 3,14159`);
    expect(gliedereText('Seed M06-PROP-02#3#20000')).toBe('Seed M06-PROP-02#3#20\u202f000');
    expect(gliedereKatex('15000 \\text{ mm}^2 = 150 \\text{ cm}^2')).toBe('15\\,000 \\text{ mm}^2 = 150 \\text{ cm}^2');
    expect(gliedereKatex('0{,}12345 + 12345')).toBe('0{,}12345 + 12\\,345');
  });

  it('M05-GRO-04, M05-GEO-02/03: nach der Anzeigeumformung keine ungegliederte Zahl ab fünf Stellen; Werte unverändert', () => {
    for (const [id, level] of [['M05-GRO-04', 2], ['M05-GRO-04', 3], ['M05-GEO-02', 3], ['M05-GEO-03', 2]] as const) {
      let gefunden = 0;
      for (const roh of aufgaben(id, level)) {
        const t = tausenderGliederung(roh);
        expect(t.expected).toEqual(roh.expected);
        for (const s of texte(t)) expect(s).not.toMatch(/(?<![\d,])\d{5,}/);
        for (const f of formeln(t)) expect(f).not.toMatch(/(?<![\d,}])\d{5,}/);
        if (alles(t).some((s) => s.includes(SCHMALES_LEERZEICHEN) || /\d\\,\d{3}/.test(s))) gefunden++;
      }
      expect(gefunden, `${id} N${level}`).toBeGreaterThan(0);
    }
  });
});

describe('Q04: Streckenlänge in Betragsstrichen (E-03b)', () => {
  it('M05-GEO-01, M05-GEO-03, M06-GEO-04: kein Überstrich allein vor einem Gleichheitszeichen; Abbildungen mit |AM|', () => {
    for (const [id, level] of [['M05-GEO-01', 3], ['M05-GEO-03', 2], ['M05-GEO-03', 3], ['M06-GEO-04', 3]] as const) {
      for (const t of aufgaben(id, level)) {
        for (const f of formeln(t)) expect(f, `${id} ${t.seed}`).not.toMatch(/(?<!\|)\\overline\{[A-Z]{2}\}(?!\|)/);
      }
    }
  });
});

describe('Q05: Rautenseite a (E-03c)', () => {
  it('M06-GEO-04 relevante-groessen nennt a, nicht s', () => {
    const liste = aufgaben('M06-GEO-04', 2).filter((x) => x.variant === 'relevante-groessen');
    expect(liste.length).toBeGreaterThan(20);
    for (const t of liste) {
      for (const s of alles(t)) expect(s).not.toMatch(/(?<![A-Za-zäöü])s = |Seitenlänge s\b/);
      expect(renderFigure(t.figure!, { id: 'q05' })!.svg).not.toMatch(/>s</);
    }
  });
});

describe('Q06: eine Bezeichnung je Gegenstand (M06-GEO-06)', () => {
  it('Kiste, Schachtel und Geschenkkarton bleiben innerhalb der Aufgabe gleich benannt', () => {
    for (const t of aufgaben('M06-GEO-06', 3).filter((x) => x.variant === 'karton-sachaufgabe')) {
      const name = /^(?:Ein|Eine) (Geschenkkarton|Schachtel|Kiste) /.exec(t.prompt)?.[1];
      expect(name).toBeDefined();
      for (const anderer of ['Geschenkkarton', 'Schachtel', 'Kiste', 'Karton'].filter((n) => n !== name && !(name === 'Geschenkkarton' && n === 'Karton'))) {
        for (const s of texte(t)) expect(s).not.toContain(anderer);
      }
    }
  });
});

describe('Q07: Grundmenge bei Termwerten (M06-ALG-01, Niveau 2 und 3)', () => {
  it('termwert-klammer, -dezimal, -mehrfach: G = ℤ sichtbar, Einsetzwert in G, Musterlösung nennt G', () => {
    for (const level of [2, 3] as const) {
      for (const t of aufgaben('M06-ALG-01', level).filter((x) => /^termwert-(klammer|dezimal|mehrfach)$/.test(x.variant))) {
        expect(t.prompt).toMatch(/^Die Grundmenge ist G = ℤ \(ganze Zahlen\)\. Setze x = −?\d+ ein/);
        const x = Number(/Setze x = (−?\d+) ein/.exec(t.prompt)![1]!.replace('−', '-'));
        expect(Number.isInteger(x)).toBe(true);
        expect(t.solution[0]?.text).toBe('Der Einsetzwert gehört zur Grundmenge (G = ℤ):');
        expect(t.solution[0]?.formula).toBe(`${x} \\in G`);
      }
    }
  });

  it('wertetabelle: G = ℕ₀; Sachkontexte und Darstellungswechsel nennen die Grundmenge der Anzahl', () => {
    for (const t of aufgaben('M06-ALG-01', 3)) {
      if (t.variant === 'wertetabelle') expect(t.prompt).toContain('G = ℕ₀');
      if (t.variant === 'darstellungswechsel') expect(t.solution[0]?.text).toContain('G = ℕ');
    }
    for (const t of aufgaben('M06-ALG-01', 2).filter((x) => x.variant.startsWith('sachkontext'))) {
      expect(t.solution[0]?.text).toMatch(/n: Anzahl der [A-ZÄÖÜ][a-zäöüß-]+, G = ℕ/);
    }
  });
});

describe('Q09: Zahlvariable ohne Einheit (M06-ALG-01)', () => {
  it('geometrie-zusammenhang: Einsetzung „x = 7“, Bedeutung und Einheit im Text', () => {
    for (const t of aufgaben('M06-ALG-01', 3).filter((x) => x.variant === 'geometrie-zusammenhang')) {
      expect(t.prompt).toMatch(/x steht für eine Maßzahl in Zentimetern \(G = ℕ\)\. Berechne den Umfang für x = \d+\. /);
      for (const s of alles(t)) expect(s).not.toMatch(/x = \d+ ?cm/);
      for (const s of texte(t)) expect(s).not.toContain('Ufang');
    }
  });
});

describe('Q10, Q12, Q18: Formulierungen', () => {
  it('Q10: „Rechne rückwärts …“ als vollständiger Auftrag', () => {
    const r = aufgaben('M06-ALG-03', 3).filter((x) => x.variant === 'zahlraetsel');
    expect(r.length).toBeGreaterThan(50);
    for (const t of r) {
      expect(t.prompt).toMatch(/^Das \d+-fache einer natürlichen Zahl, (vermehrt|vermindert) um \d+, ergibt [−-]?\d+\. Wie heißt die Zahl\? Rechne rückwärts und gib die Zahl an\.$/);
    }
  });

  it('Q12: Numerus bei einem Gewinn, Frage unabhängig von der Lösung; keine „Kaution, die mitgerechnet wird“', () => {
    let einer = 0;
    for (const t of aufgaben('M06-PROP-02', 3, 2000).filter((x) => x.variant === 'verhaeltnisgleichung-sachkontext')) {
      expect(t.prompt).not.toMatch(/waren 1 Gewinn|war \d{2,} Gewinne|Wie viele Gewinn /);
      if (t.prompt.includes('war 1 Gewinn')) einer++;
      expect(t.prompt).toContain('Wie viele Gewinne sind');
    }
    expect(einer).toBeGreaterThan(0);
    for (const t of aufgaben('M06-ALG-01', 2)) for (const s of texte(t)) expect(s).not.toMatch(/Kaution|gibt sie insgesamt an/);
  });

  it('Q18: keine alkoholbezogenen Gefäße (M05-GRO-01, alle Niveaus)', () => {
    for (const level of [1, 2, 3] as const) for (const t of aufgaben('M05-GRO-01', level)) for (const s of texte(t)) expect(s).not.toMatch(/Schnaps|Bier|Wein|Sekt/);
  });
});

describe('Q13, Q14: realistische Personenzahlen und Geldbeträge (M06-PROP-03, Niveau 2 und 3)', () => {
  it('Klasse 20–32 Kinder, Betrieb und Verein 40–400 Personen, Geld auf Niveau 2 von 200 € bis 1200 €, Prozentwert exakt', () => {
    for (const level of [2, 3] as const) {
      for (const t of aufgaben('M06-PROP-03', level, 1000)) {
        const gw = t.params['gw'] as { n: number; d: number } | undefined;
        const einheit = String(t.params['einheit']);
        if (!gw) continue;
        const wert = gw.n / gw.d;
        if (/Klasse/.test(t.prompt) && (einheit === 'Kinder' || /Kinder/.test(t.prompt))) expect(wert, t.prompt).toBeLessThanOrEqual(32);
        if (einheit === 'Personen' || einheit === 'Mitglieder') expect(wert, t.prompt).toBeLessThanOrEqual(400);
        if (level === 2 && /€/.test(t.prompt) && t.variant !== 'prozentstreifen-ablesen') {
          expect(wert, t.prompt).toBeGreaterThanOrEqual(200);
          expect(wert, t.prompt).toBeLessThanOrEqual(1200);
        }
        for (const s of texte(t)) expect(s).not.toMatch(/Gemeinde|Sportplatz|Vereinsbeitrag|auf die Lieferung/);
      }
    }
  });
});

describe('Q17: Hinweise zur Division durch Dezimalzahlen (M06-ALG-03, loesen-dezimal)', () => {
  const liste = aufgaben('M06-ALG-03', 2, 2000).filter((x) => x.variant === 'loesen-dezimal');

  it('Hinweis 1 passt zum Aufgabenzweig; Dezimaldivisor mit Kommaverschiebung, negative Werte mit Vorzeichenregel', () => {
    let dezimal = 0;
    for (const t of liste) {
      const a = t.params['a'] as { n: number; d: number };
      const b = t.params['b'] as { n: number; d: number };
      const c = t.params['c'] as { n: number; d: number };
      if (b.n !== 0) {
        expect(t.hint1.text).toContain('stellengerecht');
        expect(t.hint1.text).not.toMatch(/dividier/i);
      } else if (a.d === 1) {
        expect(t.hint1.text).toContain('Dividiere beide Seiten durch die Zahl vor x.');
        expect(t.hint1.text).not.toContain('Dezimaldivisor');
      } else {
        dezimal++;
        expect(t.hint1.text).toContain('verschiebst du das Komma bei Dividend und Divisor um gleich viele Stellen nach rechts');
        expect(t.hint2.text).toMatch(/^Verschiebe bei Dividend und Divisor das Komma um eine Stelle nach rechts: /);
        expect(t.solution.some((s) => /Komma bei Dividend und Divisor/.test(s.text))).toBe(true);
      }
      if (b.n === 0 && (a.n < 0 || c.n < 0)) expect(t.hint1.text).toContain('Vorzeichenregel');
    }
    expect(dezimal).toBeGreaterThan(50);
  });

  it('Beispiel 1,5 · x = 1,2: 1,2 : 1,5 = 12 : 15 = 0,8', () => {
    const t = liste.find((x) => {
      const a = x.params['a'] as { n: number; d: number };
      const c = x.params['c'] as { n: number; d: number };
      return a.n === 3 && a.d === 2 && c.n === 6 && c.d === 5;
    });
    if (t) {
      expect(t.solution.map((s) => s.formula)).toContain('1{,}2 : 1{,}5 = 12 : 15 = 0{,}8');
      expect(t.hint2.text).toBe('Verschiebe bei Dividend und Divisor das Komma um eine Stelle nach rechts: 1,2 : 1,5 = 12 : 15.');
    }
  });
});
