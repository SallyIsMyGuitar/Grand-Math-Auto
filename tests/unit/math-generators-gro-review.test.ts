// Gezielte Regressionstests zu Review 6197312672 (P2.2.2.1, 0.5.1-prototype) und
// Review 6197936882 (P2.2.2.2, 0.5.2-prototype).
// Ergänzt math-generators-gro.test.ts ausschließlich dort, wo das Review konkrete
// Lücken gezeigt hat: fachliche Größenvorstellungen, Zeitfaktoren, Schwierigkeitsstufen,
// Dreisatz-Tabellen, Plausibilitätsaussagen, Maßstabsrichtungen, Sachtext/Parameter-Abgleich,
// Einheitennamen im Dativ, die exakte Einheitenumrechnung, verräterische Optionslisten in
// Hinweisen (R01), mathematisch korrekte Einheitenrechnung (R02) und die Geldvalidierung
// über den öffentlichen Validator (R09).

import { describe, expect, it } from 'vitest';
import type { MathTask } from '../../src/math/types';
import { generateTask } from '../../src/math/registry';
import { canonicalSeed } from '../../src/math/random';
import { fromInteger, makeRational } from '../../src/math/rational';
import { canonicalContentJson } from '../../src/math/fingerprint';
import { convertQuantity } from '../../src/math/units';
import { validateAnswer } from '../../src/math/validation';
import { bmake, formatRatGerman, refAngabeText, refRational } from './mathReference';

const FAMILIES = ['M05-GRO-01', 'M05-GRO-02', 'M05-GRO-03', 'M05-GRO-04', 'M05-GRO-05'] as const;
const N = 600;

function scan(generatorId: string, level: 1 | 2 | 3, count = N): MathTask[] {
  return Array.from({ length: count }, (_, i) => generateTask(generatorId, level, canonicalSeed(generatorId, level, i)));
}

function fromSeed(seed: string): MathTask {
  const [id, level] = seed.split('#') as [string, string, string];
  return generateTask(id, Number(level) as 1 | 2 | 3, seed);
}

function p(task: MathTask): Record<string, unknown> {
  return task.params as Record<string, unknown>;
}

function texte(task: MathTask): string[] {
  return [
    task.prompt,
    task.hint1.text,
    task.hint2.text,
    ...task.solution.map((step) => step.text),
    ...(task.choices ?? []).map((choice) => choice.text),
  ];
}

/** Seeds, die im Review beanstandet wurden (die Varianten haben sich durch die Korrekturen geändert). */
const REVIEW_SEEDS = [
  'M05-GRO-01#2#12',
  'M05-GRO-01#2#0',
  'M05-GRO-01#3#2',
  'M05-GRO-02#3#0',
  'M05-GRO-02#3#1',
  'M05-GRO-02#3#33',
  'M05-GRO-03#2#38',
  'M05-GRO-03#3#11',
  'M05-GRO-05#2#0',
  'M05-GRO-05#3#15',
  'M05-GRO-05#3#16',
] as const;

describe('R06: exakte Einheitenumrechnung ohne vermeidbare Zwischenwerte', () => {
  const q = (n: number, d = 1) => makeRational(n, d);

  it('Tonne ↔ Kilogramm in beide Richtungen, auch das amtliche Beispiel', () => {
    expect(convertQuantity(q(1), 't', 'kg')).toEqual({ n: 1000, d: 1 });
    expect(convertQuantity(q(2), 't', 'kg')).toEqual({ n: 2000, d: 1 });
    expect(convertQuantity(q(5000), 'kg', 't')).toEqual({ n: 5, d: 1 });
    expect(convertQuantity(q(6000), 'kg', 't')).toEqual({ n: 6, d: 1 });
    expect(convertQuantity(q(6000000), 'g', 't')).toEqual({ n: 6, d: 1 });
    expect(convertQuantity(q(3), 't', 'g')).toEqual({ n: 3_000_000, d: 1 });
  });

  it('rationale Ausgangswerte und Rückumrechnung', () => {
    expect(convertQuantity(q(3, 4), 't', 'kg')).toEqual({ n: 750, d: 1 });
    expect(convertQuantity(q(750), 'kg', 't')).toEqual({ n: 3, d: 4 });
    expect(convertQuantity(q(1, 8), 'km', 'm')).toEqual({ n: 125, d: 1 });
    expect(convertQuantity(q(5, 3), 'h', 'min')).toEqual({ n: 100, d: 1 });
    expect(convertQuantity(q(100), 'min', 'h')).toEqual({ n: 5, d: 3 });
    expect(convertQuantity(q(36), 'h', 'd')).toEqual({ n: 3, d: 2 });
  });

  it('gleiche Einheit bleibt unverändert, größenartfremde Umrechnung wird abgelehnt', () => {
    expect(convertQuantity(q(7, 3), 'kg', 'kg')).toEqual({ n: 7, d: 3 });
    expect(() => convertQuantity(q(1), 'kg', 'm')).toThrow();
    expect(() => convertQuantity(q(1), 'min', 'ℓ')).toThrow();
  });

  it('nicht darstellbare Endergebnisse werden kontrolliert abgelehnt, darstellbare nicht', () => {
    // 1 mg = 1/10^9 t: gerade noch darstellbar.
    expect(convertQuantity(q(1), 'mg', 't')).toEqual({ n: 1, d: 1_000_000_000 });
    // 1/3 mg = 1/(3·10^9) t: Nenner außerhalb des Bereichs.
    expect(() => convertQuantity(q(1, 3), 'mg', 't')).toThrow();
    // 10^9 t = 10^12 kg: Zähler außerhalb des Bereichs.
    expect(() => convertQuantity(q(1_000_000_000), 't', 'kg')).toThrow();
    // 10^6 t = 10^9 kg: noch im Bereich.
    expect(convertQuantity(q(1_000_000), 't', 'kg')).toEqual({ n: 1_000_000_000, d: 1 });
  });
});

describe('R01: GRO-01 Größenvorstellungen sind fachlich eindeutig', () => {
  const REFERENZ: Record<string, string> = {
    'Wie viel kostet ein Schulheft ungefähr?': '2 €',
    'Wie viel kostet ein einfaches neues Kinderfahrrad ungefähr?': '200 €',
    'Wie schwer ist ein gewöhnliches Fahrrad für Erwachsene ungefähr?': '15 kg',
    'Wie schwer ist ein Hühnerei ungefähr?': '60 g',
    'Wie lang ist ein Linienbus ungefähr?': '12 m',
    'Wie lang ist ein neuer Bleistift ungefähr?': '18 cm',
    'Wie lange dauert eine Schulstunde ungefähr?': '45 min',
    'Wie lange dauert die reguläre Spielzeit eines Fußballspiels der Erwachsenen (ohne Halbzeitpause und Nachspielzeit) ungefähr?':
      '90 min',
    'Wie viel fasst eine Badewanne ungefähr?': '150 ℓ',
    'Wie viel fasst ein gewöhnliches Trinkglas ungefähr?': '250 mℓ',
    // Erweiterter Vorrat: je Größenart neun statt zwei Vorlagen.
    'Wie schwer ist ein gepackter Schulrucksack ungefähr?': '5 kg',
    'Wie viel fasst ein großer Kochtopf für Nudeln ungefähr?': '5 ℓ',
    'Wie viel kostet eine Kugel Eis in der Eisdiele ungefähr?': '2 €',
    'Wie viel kostet ein neuer Bleistift ungefähr?': '1 €',
    'Wie lang ist ein Auto ungefähr?': '4 m',
    'Wie viel kostet ein gebundenes Jugendbuch ungefähr?': '15 €',
    'Wie viel fasst der Tank eines Autos mit Benzinmotor ungefähr?': '50 ℓ',
    'Wie lange dauern die Sommerferien in Bayern ungefähr?': '44 d',
    'Wie weit ist es mit dem Auto von München nach Nürnberg ungefähr?': '170 km',
    'Wie schwer ist ein Brief mit zwei Blättern Papier ungefähr?': '15 g',
    'Wie schwer ist ein ausgewachsener Elefant ungefähr?': '5 t',
    'Wie dick ist eine 2-Euro-Münze ungefähr?': '2 mm',
    'Wie schwer ist eine Katze ungefähr?': '4 kg',
    'Wie lang ist eine Ameise ungefähr?': '6 mm',
    'Wie lange dauert das Zähneputzen ungefähr?': '3 min',
    'Wie viel kostet eine Pizza in einem Restaurant ungefähr?': '12 €',
    'Wie schwer ist ein Fußball ungefähr?': '430 g',
    'Wie viel fasst eine Kaffeetasse ungefähr?': '150 mℓ',
    'Wie lange brauchst du ungefähr für einen Fußweg von 1 km?': '15 min',
    'Wie viel kostet ein neuer Kleinwagen ungefähr?': '20000 €',
    'Wie viel fasst eine Gießkanne für den Garten ungefähr?': '10 ℓ',
    'Wie lange brauchen schnelle Schülerinnen und Schüler für einen 50-m-Lauf ungefähr?': '8 s',
    'Wie hoch ist eine Zimmertür ungefähr?': '2 m',
    'Wie schwer ist ein Auto ungefähr?': '1500 kg',
    'Wie viel fasst eine Trinkflasche für die Schule ungefähr?': '500 mℓ',
    'Wie viel kostet ein einfacher Schulrucksack ungefähr?': '50 €',
    'Wie lange schläft ein Kind in deinem Alter in einer Nacht ungefähr?': '9 h',
    'Wie schwer ist ein Apfel ungefähr?': '150 g',
    'Wie viel kostet ein Liter Milch im Supermarkt ungefähr?': '1 €',
    'Wie lange dauert ein Flug von München nach Berlin ungefähr?': '65 min',
    'Wie lange braucht ein hart gekochtes Ei in kochendem Wasser ungefähr?': '10 min',
    'Wie lang ist ein Klassenzimmer ungefähr?': '9 m',
    'Wie hoch ist ein Schultisch ungefähr?': '75 cm',
    'Wie viel fasst ein Esslöffel ungefähr?': '15 mℓ',
    'Wie viel fasst eine Regentonne im Garten ungefähr?': '200 ℓ',
  };
  const zahl = (text: string): number => Number(text.split(' ')[0]?.replace(',', '.'));

  it('jede Sachvorlage hat genau die fachlich geprüfte richtige Antwort', () => {
    const gesehen = new Set<string>();
    for (const task of scan('M05-GRO-01', 2)) {
      const erwartet = REFERENZ[task.prompt];
      expect(erwartet, `Unbekannte Vorlage: ${task.prompt}`).toBeDefined();
      gesehen.add(task.prompt);
      const choices = task.choices as NonNullable<MathTask['choices']>;
      const richtig = choices.find((choice) => choice.id === task.expectedChoiceId);
      expect(richtig?.text).toBe(erwartet);
    }
    expect([...gesehen].sort()).toEqual(Object.keys(REFERENZ).sort());
  });

  it('die Antwortoptionen unterscheiden sich um mindestens eine Größenordnung', () => {
    for (const task of scan('M05-GRO-01', 2)) {
      const werte = (task.choices ?? []).map((choice) => zahl(choice.text)).sort((a, b) => a - b);
      expect(werte).toHaveLength(4);
      for (let i = 1; i < werte.length; i++) {
        expect((werte[i] as number) / (werte[i - 1] as number)).toBeGreaterThanOrEqual(9.99);
      }
    }
  });

  it('keine bekannten falschen Alltagsreferenzen in Aufgabe, Hinweisen und Lösung', () => {
    const verboten = ['Briefmarke', 'Schulhaus', 'großer Eimer', 'mit Pause', '4000 €', 'Teelöffel (2,5', 'Auto und 0,4'];
    for (const level of [1, 2, 3] as const) {
      for (const task of scan('M05-GRO-01', level, 200)) {
        for (const text of texte(task)) {
          for (const v of verboten) {
            expect(text).not.toContain(v);
          }
        }
      }
    }
  });

  it('Hinweis 1 nennt Anker passend zur Größenart, Hinweis 2 den konkreten Gegenstand', () => {
    const anker: Record<string, string> = { geld: 'Brötchen', masse: 'Schokolade', laenge: 'Schritt', zeit: 'Lied', hohlmass: 'Teelöffel' };
    for (const task of scan('M05-GRO-01', 2)) {
      expect(task.hint1.text).toContain(anker[String(p(task)['groesse'])] as string);
      // Hinweis 2 nennt keine Optionsliste (Review 6197936882 R01).
      expect(task.hint2.text).not.toContain('Zur Auswahl stehen');
      if (task.prompt.includes('Trinkglas')) {
        expect(task.hint2.text).toContain('Teelöffel');
        expect(task.hint2.text).toContain('Milchpackung');
      }
    }
  });

  it('Zeitvergleich nennt die tatsächlichen Zeitfaktoren und keine pauschalen Zehnerfaktoren', () => {
    const zeit = scan('M05-GRO-01', 3).filter((task) => p(task)['groesse'] === 'zeit');
    expect(zeit.length).toBeGreaterThan(50);
    for (const task of zeit) {
      expect(task.hint2.text).not.toContain('10, 100 oder 1000');
      const einheiten = new Set(p(task)['einheiten'] as string[]);
      if (einheiten.has('min')) expect(task.hint2.text).toContain('1 min = 60 s');
      if (einheiten.has('h')) expect(task.hint2.text).toContain('1 h = 3600 s');
      if (einheiten.has('d')) expect(task.hint2.text).toContain('1 d = 86400 s');
      if (einheiten.size > 1) expect(task.hint2.text).toContain('1 h = 60 min und 1 d = 24 h');
    }
  });
});

describe('R02: GRO-02 Stufe 3 verlangt mehr als eine einfache Kommaumrechnung', () => {
  it('Sachkontext führt gemischte Einheiten in eine Kommazahl der größeren Einheit zusammen', () => {
    const sach = scan('M05-GRO-02', 3).filter((task) => task.variant === 'sachkontext');
    expect(sach.length).toBeGreaterThan(200);
    for (const task of sach) {
      const params = p(task);
      const faktor = BigInt(Number(params['ganz'])) * 0n + BigInt(refFactor(String(params['gross']), String(params['klein'])));
      const rest = BigInt(Number(params['rest']));
      expect(rest > 0n && rest < faktor).toBe(true);
      expect(task.prompt).toContain(`${String(params['ganz'])} ${String(params['gross'])}`);
      expect(task.prompt).toContain(`${String(params['rest'])} ${String(params['klein'])}`);
      expect(params['nach']).toBe(params['gross']);
      // Ergebnis ist nie ganzzahlig und steht in der größeren Einheit (ganz + rest/faktor).
      expect(task.expected.d).toBeGreaterThan(1);
      expect(task.hint2.text).toContain(`${String(params['rest'])} ${String(params['klein'])} = (`);
    }
  });

  it('Beispiel 2 km 350 m = 2,35 km', () => {
    const task = scan('M05-GRO-02', 3).find(
      (t) => t.variant === 'sachkontext' && p(t)['gross'] === 'km' && p(t)['ganz'] === 2 && p(t)['rest'] === 350,
    ) as MathTask;
    expect(task).toBeDefined();
    expect(task.expected).toEqual({ n: 47, d: 20 });
    expect(task.solution[task.solution.length - 1]?.text).toContain('2,35 km');
  });

  it('keine trivialen Operationen „durch 1“ und kein unrealistischer Zeitkontext', () => {
    for (const level of [1, 2, 3] as const) {
      for (const task of scan('M05-GRO-02', level, 300)) {
        for (const text of texte(task)) {
          expect(text).not.toMatch(/durch 1([^\d,]|$)/);
          expect(text).not.toContain('Unterrichtsstunde');
        }
      }
    }
  });

  it('Stufe 3 enthält in beiden Zweigen mehrere Rechenschritte', () => {
    for (const task of scan('M05-GRO-02', 3, 200)) {
      expect(task.solution.filter((step) => step.formula !== null).length).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('R03: GRO-03 eindeutige und plausible Sachaufgaben', () => {
  it('Filmaufgabe nennt die gesuchte Größe und die Gesamtdauer „ohne Pause“', () => {
    const film = scan('M05-GRO-03', 2).filter((task) => task.prompt.startsWith('Ein Film'));
    expect(film.length).toBeGreaterThan(10);
    for (const task of film) {
      expect(task.prompt).toContain('ohne Pause insgesamt');
      expect(task.prompt).toContain('Wie lang ist der Teil des Films, der danach noch zu sehen ist?');
      expect(Number(p(task)['a'])).toBeLessThanOrEqual(4);
    }
  });

  it('jede Sachaufgabe nennt die Parameter im Text und stellt eine eindeutige Frage', () => {
    for (const task of scan('M05-GRO-03', 2).filter((t) => t.variant === 'sachaufgabe')) {
      const params = p(task);
      expect(task.prompt).toContain(`${String(params['a'])} ${String(params['gross'])}`);
      expect(task.prompt).toContain(`${String(params['b'])} ${String(params['klein'])}`);
      expect(task.prompt).toMatch(/\? Gib das Ergebnis in .+ an\.$/);
      expect(task.prompt).not.toMatch(/(Tonne|Hektoliter|km|dieselbe)/);
    }
  });

  it('mehrschrittige Aufgabe: Text, Parameter und Größenart passen zusammen (Kabel ist eine Länge)', () => {
    const tasks = scan('M05-GRO-03', 3).filter((t) => t.variant === 'mehrschrittig');
    const arten = new Set<string>();
    for (const task of tasks) {
      const params = p(task);
      arten.add(String(params['groesse']));
      const jeStueck = formatRatGerman(refRational(params['jeStueck']));
      expect(task.prompt).toContain(`${String(params['anzahl'])} `);
      expect(task.prompt).toContain(`${jeStueck} ${String(params['gross'])}`);
      expect(task.prompt).toContain(`${String(params['zusatz'])} ${String(params['klein'])}`);
      expect(params['ziel']).toBe(params['gross']);
      const lösung = task.solution.map((s) => s.text).join(' ');
      if (params['groesse'] === 'laenge') {
        expect(task.prompt).toContain('Kabelstück');
        expect(lösung).toContain('Länge');
        expect(lösung).not.toContain('Masse');
      }
      if (params['groesse'] === 'hohlmass') {
        expect(lösung).toContain('Flüssigkeitsmenge');
        expect(lösung).not.toContain('Masse');
      }
      if (params['groesse'] === 'masse') {
        expect(lösung).toContain('Masse');
      }
    }
    expect([...arten].sort()).toEqual(['hohlmass', 'laenge', 'masse']);
  });

  it('Tabellenzellen stimmen mit den mathematischen Parametern überein', () => {
    const tabellen = scan('M05-GRO-03', 3).filter((t) => t.variant === 'tabelle');
    expect(tabellen.length).toBeGreaterThan(100);
    for (const task of tabellen) {
      const params = p(task);
      const figure = task.figure;
      expect(figure?.kind).toBe('tabelle');
      if (figure === null || figure.kind !== 'tabelle') continue;
      const anzahlen = params['anzahlen'] as number[];
      const werte = params['werte'] as { n: number; d: number }[];
      const einheiten = params['einheiten'] as string[];
      figure.zeilen.forEach((zeile, i) => {
        expect(zeile[1]).toBe(String(anzahlen[i]));
        expect(zeile[2]).toBe(refAngabeText(refRational(werte[i]), String(einheiten[i])));
      });
    }
  });
});

describe('R04: GRO-05 Dreisatz mit eindeutiger direkter Proportionalität', () => {
  it('Stufe 1 und 2 nennen die Proportionalität im Text', () => {
    for (const level of [1, 2] as const) {
      for (const task of scan('M05-GRO-05', level, 300)) {
        expect(task.prompt).toMatch(/gleich/);
      }
    }
  });

  it('Stufe 3 Kabel: gleiche Masse je Meter wird vorausgesetzt', () => {
    const kabel = scan('M05-GRO-05', 3).filter((t) => t.variant === 'dreisatz-einheiten');
    expect(kabel.length).toBeGreaterThan(100);
    for (const task of kabel) {
      expect(task.prompt).toContain('gleiche Masse je Meter');
      expect(p(task)['menge1']).not.toBe(p(task)['menge2']);
    }
  });

  it('Tabelle: Zeilen verschieden, gleicher Wert je Schraube, Zellen passen zu den Parametern', () => {
    const tabellen = scan('M05-GRO-05', 3).filter((t) => t.variant === 'dreisatz-tabelle');
    expect(tabellen.length).toBeGreaterThan(100);
    for (const task of tabellen) {
      const params = p(task);
      const { menge1, menge2, menge3, wert1, wert2 } = params as Record<string, number>;
      expect(menge1).not.toBe(menge2);
      expect(menge3).not.toBe(menge1);
      expect(menge3).not.toBe(menge2);
      expect((wert1 as number) * (menge2 as number)).toBe((wert2 as number) * (menge1 as number));
      expect((wert1 as number) % (menge1 as number)).toBe(0);
      const figure = task.figure;
      if (figure === null || figure.kind !== 'tabelle') throw new Error('Tabelle erwartet');
      expect(figure.zeilen).toEqual([
        [String(menge1), `${wert1} g`],
        [String(menge2), `${wert2} g`],
      ]);
      expect(figure.zeilen[0]).not.toEqual(figure.zeilen[1]);
      expect(task.prompt).toContain('Industrieschrauben');
      expect(task.prompt).toContain('alle gleich schwer');
    }
  });

  it('Plausibilitätskontrolle nennt die richtige Richtung (mehr bzw. weniger Schrauben)', () => {
    let kleiner = 0;
    let groesser = 0;
    for (const task of scan('M05-GRO-05', 3).filter((t) => t.variant === 'dreisatz-tabelle')) {
      const { menge2, menge3 } = p(task) as Record<string, number>;
      const kontrolle = task.solution.find((s) => s.text.startsWith('Plausibilitätskontrolle'))?.text as string;
      if ((menge3 as number) > (menge2 as number)) {
        groesser++;
        expect(kontrolle).toContain(`${menge3} Schrauben sind mehr als ${menge2} Schrauben`);
        expect(kontrolle).toContain('Masse größer');
      } else {
        kleiner++;
        expect(kontrolle).toContain(`${menge3} Schrauben sind weniger als ${menge2} Schrauben`);
        expect(kontrolle).toContain('Masse kleiner');
        expect(kontrolle).not.toContain('mehr als');
      }
    }
    // Beide Fälle (gesuchte Anzahl kleiner bzw. größer als die zweite Zeile) treten auf.
    expect(kleiner).toBeGreaterThan(10);
    expect(groesser).toBeGreaterThan(10);
  });

  it('Hinweis 2 der Stufe 2 nennt „kleiner“, wenn die gesuchte Anzahl kleiner ist', () => {
    for (const task of scan('M05-GRO-05', 2, 300)) {
      const { menge1, menge2 } = p(task) as Record<string, number>;
      expect(task.hint2.text).toContain(`es muss ${(menge2 as number) > (menge1 as number) ? 'größer' : 'kleiner'} als`);
    }
  });
});

describe('R08: Maßstabsbestimmung in beiden Richtungen', () => {
  it('1 : ? (Verkleinerung) und ? : 1 (Vergrößerung) werden strukturiert bereitgestellt', () => {
    const verkleinerung = scan('M05-GRO-04', 2).filter((t) => t.variant === 'massstab-bestimmen');
    const vergroesserung = scan('M05-GRO-04', 3).filter((t) => t.variant === 'massstab-vergroesserung');
    expect(verkleinerung.length).toBeGreaterThan(100);
    expect(vergroesserung.length).toBeGreaterThan(100);
    for (const task of verkleinerung) {
      expect(p(task)['antwortform']).toBe('1:?');
      expect(task.prompt).toContain('1 : ?');
    }
    for (const task of vergroesserung) {
      expect(p(task)['antwortform']).toBe('?:1');
      expect(task.prompt).toContain('? : 1');
      expect(task.promptFormula).toContain('? : 1');
      expect(task.answerType).toBe('number');
      expect(task.expected.d).toBe(1);
      expect(Number(p(task)['zeichnung'])).toBe(Number(p(task)['wirklich']) * task.expected.n);
    }
  });

  it('Beispiel: 3 cm in Wirklichkeit, 12 cm auf der Zeichnung ergibt 4 : 1', () => {
    const task = scan('M05-GRO-04', 3, 2000).find(
      (t) => t.variant === 'massstab-vergroesserung' && p(t)['wirklich'] === 3 && p(t)['zeichnung'] === 12,
    ) as MathTask;
    expect(task).toBeDefined();
    expect(task.expected).toEqual(fromInteger(4));
    expect(task.solution[task.solution.length - 1]?.text).toBe('Der Maßstab lautet 4 : 1.');
  });

  it('Zieleinheit ist aus params ableitbar: ziel, sonst nach, sonst einheit', () => {
    const zieleinheit = (params: Record<string, unknown>): string | null => {
      for (const key of ['ziel', 'nach', 'einheit']) {
        if (typeof params[key] === 'string') return params[key];
      }
      return null;
    };
    for (const id of FAMILIES.slice(1)) {
      for (const level of [1, 2, 3] as const) {
        for (const task of scan(id, level, 150)) {
          const einheit = zieleinheit(p(task));
          if (task.variant.startsWith('massstab-')) {
            expect(einheit).toBeNull();
            continue;
          }
          expect(einheit, `${task.generatorId} ${task.variant}`).not.toBeNull();
          expect(task.prompt).toContain(`${einheit as string}`);
        }
      }
    }
  });
});

describe('R05: deutsche Einheitennamen passen grammatisch', () => {
  it('keine Singularformen nach „in“ im Dativ (Angabe, Ergebnis, Berechnung)', () => {
    const falsch = /\bin (Sekunde|Minute|Stunde|Tag|Tonne|Millimeter|Zentimeter|Dezimeter|Meter|Kilometer|Milliliter|Liter|Hektoliter)(?=[.,:;?)]| angegeben| berechnen| an\b| und soll| steht)/;
    for (const id of FAMILIES) {
      for (const level of [1, 2, 3] as const) {
        for (const task of scan(id, level, 300)) {
          for (const text of texte(task)) {
            expect(text).not.toMatch(falsch);
          }
        }
      }
    }
  });

  it('Geldbeträge in Sachtexten dürfen zwei Nachkommastellen haben; wertgleiche Eingaben bleiben richtig', () => {
    const geld = scan('M05-GRO-05', 2).filter((t) => t.variant === 'dreisatz-geld');
    expect(geld.some((t) => /\d,\d\d €/.test(t.prompt))).toBe(true);
    const task = geld[0] as MathTask;
    const wert = bmake(BigInt(task.expected.n), BigInt(task.expected.d));
    expect(formatRatGerman(wert)).toMatch(/^\d+(,\d+)?$/);
  });
});

describe('R07: Fingerprint-Schlüssel choices', () => {
  it('numerische Aufgaben tragen `choices: null` im Fingerprint-Inhalt (einmaliger, dokumentierter Wechsel)', () => {
    for (const task of [generateTask('M05-GRO-02', 1, 'fp/1'), generateTask('M05-GRO-04', 2, 'fp/2')]) {
      const json = canonicalContentJson({
        prompt: task.prompt,
        promptFormula: task.promptFormula,
        figure: task.figure,
        answerType: task.answerType,
        requiredForm: task.requiredForm,
        targetDenominator: task.targetDenominator,
        choices: task.choices,
      });
      expect(json).toContain('"choices":null');
    }
  });
});

describe('R09: Review-Seeds erfüllen die korrigierten Qualitätskriterien', () => {
  it('alle beanstandeten Seeds liefern Aufgaben ohne die gerügten Fehler', () => {
    for (const seed of REVIEW_SEEDS) {
      const task = fromSeed(seed);
      expect(task.seed).toBe(seed);
      for (const text of texte(task)) {
        expect(text).not.toMatch(/durch 1([^\d,]|$)/);
        expect(text).not.toContain('Briefmarke');
        expect(text).not.toContain('großer Eimer');
        expect(text).not.toContain('Unterrichtsstunde');
        expect(text).not.toContain('Verpackungslänge');
      }
      expect(task.hint1.text).not.toBe(task.hint2.text);
    }
  });
});

describe('R01 (Review 6197936882): GRO-01-Hinweise ohne verräterische Optionsliste', () => {
  /** Erkennt eine Optionsliste im Hinweis, deren erster Eintrag die richtige Antwort ist. */
  function optionslisteMitRichtigerAntwortErst(hintText: string, richtigeAntwort: string): boolean {
    const match = hintText.match(/Zur Auswahl stehen: (.+)\.$/);
    if (match === null) {
      return false;
    }
    return (match[1] as string).split(', ')[0] === richtigeAntwort;
  }

  it('keine GRO-01-Vorlage listet die Optionen im Hinweis auf', () => {
    for (const level of [1, 2, 3] as const) {
      for (const task of scan('M05-GRO-01', level, 300)) {
        expect(task.hint1.text).not.toContain('Zur Auswahl stehen');
        expect(task.hint2.text).not.toContain('Zur Auswahl stehen');
        const richtig = (task.choices ?? []).find((choice) => choice.id === task.expectedChoiceId)?.text ?? '';
        expect(optionslisteMitRichtigerAntwortErst(task.hint1.text, richtig)).toBe(false);
        expect(optionslisteMitRichtigerAntwortErst(task.hint2.text, richtig)).toBe(false);
      }
    }
  });

  it('Gegenprobe: die Optionsliste des Vorgängers (Trinkglas, M05-GRO-01#2#1) wird erkannt', () => {
    const task = fromSeed('M05-GRO-01#2#1');
    const richtig = (task.choices ?? []).find((choice) => choice.id === task.expectedChoiceId)?.text as string;
    expect(richtig).toBe('250 mℓ');
    const alterHinweis =
      'Ein Glas fasst viel mehr als ein Teelöffel (etwa 5 mℓ), aber deutlich weniger als eine Milchpackung (1 ℓ). Zur Auswahl stehen: 250 mℓ, 2,5 mℓ, 25 mℓ, 2500 mℓ.';
    expect(optionslisteMitRichtigerAntwortErst(alterHinweis, richtig)).toBe(true);
    expect(optionslisteMitRichtigerAntwortErst(task.hint2.text, richtig)).toBe(false);
  });
});

describe('R02 (Review 6197936882): mathematisch korrekte Einheitenrechnung in GRO-02', () => {
  /** Maßzahlrechnung darf nicht einer Größe gleichgesetzt werden: „350 m sind 350 : 1000 = 0,35 km“. */
  const unzulaessigeGleichsetzung = /\d+(?:,\d+)? [A-Za-z€]+ sind \d+ : \d+ = /;

  it('keine Vorlage setzt eine Maßzahlrechnung einer Größe gleich; die Einheit wird mitgeführt', () => {
    for (const level of [1, 2, 3] as const) {
      for (const task of scan('M05-GRO-02', level, 300)) {
        for (const text of texte(task)) {
          expect(text).not.toMatch(unzulaessigeGleichsetzung);
        }
      }
    }
    for (const task of scan('M05-GRO-02', 3).filter((t) => t.variant === 'sachkontext')) {
      const params = p(task);
      const rest = String(params['rest']);
      const klein = String(params['klein']);
      const gross = String(params['gross']);
      expect(task.hint2.text).toContain(`${rest} ${klein} = (${rest} : ${refFactor(gross, klein)}) ${gross} =`);
    }
  });

  it('Gegenprobe: der beanstandete Hinweis von M05-GRO-02#3#15 wird erkannt', () => {
    const task = fromSeed('M05-GRO-02#3#15');
    expect(task.hint2.text).toContain('350 m = (350 : 1000) km = 0,35 km');
    expect(task.hint2.text).not.toMatch(unzulaessigeGleichsetzung);
    const alterHinweis = '350 m sind 350 : 1000 = 0,35 km. Addiere dazu 2 km.';
    expect(alterHinweis).toMatch(unzulaessigeGleichsetzung);
  });
});

describe('R09 (Review 6197936882): Geldvalidierung über den öffentlichen Antwortvalidator', () => {
  const erwartet = makeRational(45, 2); // 22,50 €

  it('bei erwartet 22,50 sind „22,5“ und „22,50“ correct, ein falscher Geldbetrag incorrect', () => {
    expect(validateAnswer('22,5', 'number', erwartet, 'any', null).state).toBe('correct');
    expect(validateAnswer('22,50', 'number', erwartet, 'any', null).state).toBe('correct');
    expect(validateAnswer('22.5', 'number', erwartet, 'any', null).state).toBe('correct');
    expect(validateAnswer('22,51', 'number', erwartet, 'any', null).state).toBe('incorrect');
    expect(validateAnswer('22,49', 'number', erwartet, 'any', null).state).toBe('incorrect');
  });
});

function refFactor(gross: string, klein: string): number {
  const r = convertQuantity(fromInteger(1), gross, klein);
  return r.n / r.d;
}
