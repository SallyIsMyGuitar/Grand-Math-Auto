// BU: Aufgabentypen aus dem Abgleich mit den Schulbüchern. Die Lösungen werden aus den Parametern unabhängig nachgerechnet;
// die Schreibweisen prüft schreibweisen.test.ts für jede registrierte Familie.
import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { generateTask } from '../../src/math/registry';
import type { MathTask } from '../../src/math/types';
import { validateTaskAnswer } from '../../src/math/validation';
import { missionRecipes } from '../../src/missions';
import { typedRaw } from './overlayTyping';
import { texWert } from './texWert';

const FAMILIEN: Record<string, readonly [string[], string[], string[]]> = {
  'M08-SAC-01': [
    ['gleichung-zum-zahlenraetsel', 'zahlenraetsel-loesen'],
    ['laenge-im-plan', 'mischung-auffuellen', 'quadrat-veraendert'],
    ['begegnen', 'einholen', 'raetsel-mit-quadraten'],
  ],
  'M06-MUS-01': [
    ['figur-fortsetzen', 'term-zum-tarif'],
    ['nummer-der-figur', 'term-zur-figurenfolge'],
    ['platten-mit-rand', 'tarif-ab-wann'],
  ],
  'M07-MUS-01': [
    ['umfangsterm', 'ungleichung-zum-text'],
    ['term-zum-plattenmuster', 'zahlentrick'],
    ['groesste-figur', 'zahlentrick-umkehren'],
  ],
  'M06-FEH-01': [
    ['bruch-mal-zahl', 'gleicher-nenner'],
    ['bruch-durch-bruch', 'verschiedene-nenner'],
    ['klammer-nach-minus', 'punkt-vor-strich'],
  ],
  'M06-FEH-02': [
    ['dreiecksflaeche', 'umfang-des-rechtecks'],
    ['falsche-umrechnung', 'parallelogramm'],
    ['quaderoberflaeche', 'trapezflaeche'],
  ],
  'M07-FEH-01': [['falsche-potenzregel', 'falsche-termumformung'], ['gleichung-mit-minusklammer'], ['ungleichung-umformen']],
  'M08-FEH-01': [['minusklammer', 'summe-mal-summe'], ['binomische-formel'], ['bruchgleichung', 'gleichung-mit-quadrat']],
  'M05-RUE-01': [
    ['aenderung-gesucht', 'ausgangszahl'],
    ['ausgangszustand', 'faktor-oder-dividend'],
    ['kontostand-am-anfang', 'rueckwaertskette'],
  ],
  'M05-ALT-01': [['dauer-am-fahrplan'], ['ankunft-nach-mitternacht'], ['spaetestens-losgehen']],
  'M06-ALT-01': [['guenstigere-packung'], ['ersparnis-in-prozent'], ['rabatt-auf-rabatt']],
  'M07-RUE-01': [['exponent-gesucht'], ['exponent-im-potenzgesetz', 'verwischte-zahl'], ['erst-rauf-dann-runter']],
  'M09-ANW-01': [
    ['diagonal-durch-die-oeffnung', 'gegenereignis-zum-text', 'steigung-in-prozent'],
    ['chance-und-wahrscheinlichkeit', 'gleichungssystem-zum-text', 'radumdrehungen', 'umweg-in-prozent'],
    ['gewinn-ab-wann', 'mindestens-einmal'],
  ],
  'M09-FEH-01': [['kathete-berechnen'], ['einsetzen-in-gleichung', 'falsche-wurzelumformung'], ['kreisflaeche', 'strahlensatz']],
};
const N = 300;
const staebchen = (p: Record<string, unknown>, n: number): number => ({ quadrate: 3 * n + 1, dreiecke: 2 * n + 1, haeuser: 5 * n + 1, sechsecke: 5 * n + 1, 'zwei-reihen': 5 * n + 2, 'drei-reihen': 7 * n + 3, 'l-form': 2 * n + 1, 't-form': 3 * n + 1, kreuz: 4 * n + 1, 'u-form': 2 * n + 3 })[p['was'] as string]!;

type P = Record<string, number>;
/** Probe am Text: Der erwartete Wert x erfüllt die beschriebene Situation. */
const PROBE: Record<string, (p: P, x: number, zweiter?: number) => boolean> = {
  'zahlenraetsel-loesen': (p, x) => p['a']! * x - p['b']! === x + p['c']!,
  'quadrat-veraendert': (p, x) => (x + p['a']!) * (x - p['b']!) - x * x === p['d']! && x > p['b']!,
  'mischung-auffuellen': (p, x) => (p['s']! + x) * p['q']! === p['p']! * p['w']! && p['s']! > 0 && x > 0,
  'laenge-im-plan': (p, x) => x * p['n']! * p['f']! === p['k']! * p['f']! * p['n']! * p['g']!,
  einholen: (p, x) => p['w']! * x === p['v']! * (x + p['d']!) && x > 0,
  begegnen: (p, x) => p['v']! * (x + p['d']!) + p['w']! * x === p['s']! && x > 0,
  'figur-fortsetzen': (p, x) => x === staebchen(p, p['n']!),
  'nummer-der-figur': (p, x) => x === p['n'],
  'platten-mit-rand': (p, x) => (p['umkehr'] ? x === p['n'] : x === (p['n']! + 2) * 3 - p['n']!),
  'tarif-ab-wann': (p, x) => p['g']! + p['b']! * x < p['a']! * x && p['g']! + p['b']! * (x - 1) >= p['a']! * (x - 1),
  zahlentrick: (p, x) => [0, 1, 17].every((n) => (n + p['a']!) * p['k']! - p['k']! * n - p['c']! === x),
  'groesste-figur': (p, x) => p['je']! * x + p['fest']! <= p['s']! && p['je']! * (x + 1) + p['fest']! > p['s']!,
  'zahlentrick-umkehren': (p, x) => (x + p['a']!) * p['k']! - x === p['e'],
  'diagonal-durch-die-oeffnung': (p, x) => p['a']! ** 2 + p['b']! ** 2 === x * x,
  'steigung-in-prozent': (p, x) => x * p['d']! === 100 * p['h']!,
  radumdrehungen: (p, x) => x * 22 * p['d']! === 7 * 100 * p['s']!,
  'umweg-in-prozent': (p, mehr, prozent = NaN) => (p['a']! + p['b']! - mehr) ** 2 === p['a']! ** 2 + p['b']! ** 2 && mehr * 100 === prozent * (p['a']! + p['b']! - mehr),
  'chance-und-wahrscheinlichkeit': (p, x) => Math.abs(x / (1 - x) - p['a']! / p['b']!) < 1e-9,
  'gewinn-ab-wann': (p, x) => p['p']! * x > p['v']! * x + p['f']! && p['p']! * (x - 1) <= p['v']! * (x - 1) + p['f']!,
  // Alle gleich wahrscheinlichen Drehfolgen auszählen; die Felder 0 bis k − 1 gewinnen.
  'mindestens-einmal': (p, x) => {
    const alle = Array.from({ length: p['d']! ** p['n']! }, (_, i) => Array.from({ length: p['n']! }, (_x, j) => Math.floor(i / p['d']! ** j) % p['d']!));
    return Math.abs(alle.filter((f) => f.some((feld) => feld < p['k']!)).length / alle.length - x) < 1e-9;
  },
  // Vorwärts gerechnet muss das beschriebene Ergebnis herauskommen.
  ausgangszahl: (p, x) => x + p['a']! === p['e'],
  'aenderung-gesucht': (p, x) => x > 0 && (p['von']! + x === p['bis'] || p['von']! - x === p['bis']),
  ausgangszustand: (p, x) => x + (p['hoch'] ? p['d']! : -p['d']!) === p['e'],
  'faktor-oder-dividend': (p, x) => (p['mal'] ? x * p['a']! === p['a']! * p['b']! : x / p['a']! === p['b']),
  rueckwaertskette: (p, x) => (x * p['m']! + p['s']!) / p['t']! === p['e'],
  'kontostand-am-anfang': (p, x) => x + p['b']! - p['n']! * p['a']! === p['e'],
  'dauer-am-fahrplan': (p, x) => p['ab']! + x === p['an'],
  'ankunft-nach-mitternacht': (p, h, m = NaN) => h < 24 && m >= 10 && m < 60 && 24 * 60 + h * 60 + m === p['ab']! + p['dauer']!,
  'spaetestens-losgehen': (p, h, m = NaN) => h < 24 && m >= 10 && m < 60 && h * 60 + m + p['weg']! + p['bus']! + p['puffer']! === p['beginn'],
  'ersparnis-in-prozent': (p, x) => p['n']! * p['e']! * (100 - x) === 100 * p['preis']!,
  'rabatt-auf-rabatt': (p, x) => Math.abs((1 - p['p']! / 100) * (1 - p['q']! / 100) - (1 - x / 100)) < 1e-9,
  'exponent-gesucht': (p, x) => p['b']! ** x === p['b']! ** p['n']! && x > 0,
  'exponent-im-potenzgesetz': (p, x) => (p['mal'] ? p['m']! + x : p['m']! - x) === p['e'],
  'verwischte-zahl': (p, b) => p['a']! * p['x']! + b === p['c']! * p['x']! + p['d']!,
  'erst-rauf-dann-runter': (p, x) => Math.abs((1 + p['p']! / 100) * (1 - p['q']! / 100) - x / 100) < 1e-9,
  'raetsel-mit-quadraten': (p, x) => (x + p['a']!) ** 2 === x * x + p['d']!,
};

const zweitesFeld = (t: MathTask): number | undefined => {
  const w = t.eingabe?.art === 'felder' ? t.eingabe.werte[1] : undefined;
  return w && w.n / w.d;
};

const formeln = (t: MathTask): string[] =>
  [t.promptFormula, t.hint1.formula, t.hint2.formula, ...t.solution.map((s) => s.formula), ...(t.choices ?? []).map((c) => c.formula)].filter((f): f is string => typeof f === 'string');

const seite = (tex: string, x: number): number => texWert(tex, { x });

describe.each(Object.entries(FAMILIEN))('%s', (id, stufen) => {
  it.each([1, 2, 3] as const)('Niveau %i: Vertrag, Antwort, Darstellung, Varianten', { timeout: 30_000 }, (level) => {
    const varianten = new Set<string>();
    for (let s = 0; s < N; s++) {
      const t = generateTask(id, level, `bu-${s}`);
      varianten.add(t.variant);
      expect(generateTask(id, level, `bu-${s}`)).toEqual(t);
      for (const f of formeln(t)) katex.renderToString(f, { throwOnError: true, strict: 'ignore' });
      expect(validateTaskAnswer(typedRaw(t), t).state, `${t.variant} ${t.seed}`).toBe('correct');
      if (t.choices) expect(new Set(t.choices.map((c) => c.formula ?? c.text)).size).toBeGreaterThanOrEqual(3);
      else expect(PROBE[t.variant]!(t.params as P, t.expected.n / t.expected.d, zweitesFeld(t)), `${t.variant} ${t.seed}`).toBe(true);
    }
    expect([...varianten].sort()).toEqual(stufen[level - 1]);
  });

  it('jede Variante gehört auf ihrem Niveau zu einem Lehrkraft-Auftrag derselben Stufe', () => {
    stufen.forEach((varianten, i) => {
      const eintraege = missionRecipes.filter((r) => r.stage === i + 1).flatMap((r) => r.pool).filter((e) => e.generatorId === id);
      expect(eintraege.every((e) => e.generatorLevel === i + 1)).toBe(true);
      if (/^M0[56]/.test(id)) expect(eintraege.length).toBeGreaterThan(0); // Zahlenheim: ganze Familien
      else expect(eintraege.flatMap((e) => e.variants ?? []).sort()).toEqual(varianten);
    });
  });
});

describe('Gleichung zum Text', () => {
  it('nur die richtige Option hat die Lösung des Zahlenrätsels', () => {
    for (let s = 0; s < N; s++) {
      const t = generateTask('M08-SAC-01', 1, `g-${s}`);
      if (t.variant !== 'gleichung-zum-zahlenraetsel') continue;
      const { a, b, c, d } = t.params as { a: number; b: number; c: number; d: number };
      const x = (b + c) / (a - d);
      for (const o of t.choices!) {
        const [links, rechts] = o.formula!.split(' = ') as [string, string];
        expect(Math.abs(seite(links, x) - seite(rechts, x)) < 1e-9, `${t.seed} ${o.formula}`).toBe(o.id === t.expectedChoiceId);
      }
    }
  });
});

describe('Korrektur M08-BRG-01 (BU-E2)', () => {
  it('loesung-ausgeschlossen: rechts steht nie ein Bruch mit dem Zähler 0', () => {
    for (let s = 0; s < 600; s++) {
      const t = generateTask('M08-BRG-01', 3, `n-${s}`);
      if (t.variant === 'loesung-ausgeschlossen') expect(t.params['x'], t.seed).not.toBe(0);
    }
  });
});

describe('Muster (BU-2)', () => {
  /** Verschiedene Strecken je Figur; Figuren sind durch Lücken getrennt. */
  const teile = (t: MathTask): { polygone: number; strecken: number }[] => {
    const f = t.figure;
    if (f?.kind !== 'geo-skizze') throw new Error('Skizze erwartet');
    const ort = new Map(f.punkte.map((p) => [p.name, p]));
    const formen = f.polygone.map((p) => p.punkte.map((n) => ort.get(n)!)).sort((a, b) => Math.min(...a.map((p) => p.x)) - Math.min(...b.map((p) => p.x)));
    const gruppen: (typeof formen)[] = [];
    let rechts = -1;
    for (const form of formen) {
      const xs = form.map((p) => p.x);
      if (Math.min(...xs) > rechts + 0.1) gruppen.push([]);
      gruppen.at(-1)!.push(form);
      rechts = Math.max(rechts, ...xs);
    }
    return gruppen.map((g) => ({
      polygone: g.length,
      strecken: new Set(g.flatMap((form) => form.map((p, i) => { const q = form[(i + 1) % form.length]!; return [`${p.x.toFixed(3)},${p.y.toFixed(3)}`, `${q.x.toFixed(3)},${q.y.toFixed(3)}`].sort().join('|'); }))).size,
    }));
  };
  const wert = seite;

  it('Die gezeichneten Figuren 1 bis 3 passen zum richtigen Term, kein falscher Term passt zu allen drei', () => {
    let gesehen = 0;
    for (const [id, level] of [['M06-MUS-01', 2], ['M07-MUS-01', 2]] as const) {
      for (let s = 0; s < N; s++) {
        const t = generateTask(id, level, `m-${s}`);
        if (!/^term-zu/.test(t.variant)) continue;
        gesehen++;
        const anzahl = teile(t).map((g) => (t.prompt.includes('Stäbchen') ? g.strecken : g.polygone));
        for (const o of t.choices!) expect([1, 2, 3].every((x) => wert(o.formula!, x) === anzahl[x - 1]), `${t.seed} ${o.formula} ${anzahl}`).toBe(o.id === t.expectedChoiceId);
      }
    }
    expect(gesehen).toBeGreaterThan(100);
  });

  it('Tarif und Umfang: nur der richtige Term liefert den nachgerechneten Wert', () => {
    for (let s = 0; s < N; s++) {
      for (const t of [generateTask('M06-MUS-01', 1, `t-${s}`), generateTask('M07-MUS-01', 1, `t-${s}`)]) {
        const p = t.params as P;
        const soll = t.variant === 'term-zum-tarif' ? (x: number) => p['g']! + x * p['k']! : t.variant === 'umfangsterm' ? (x: number) => 2 * x + 2 * (p['k']! * x + p['a']!) : null;
        if (soll) for (const o of t.choices!) expect([1, 2, 5].every((x) => wert(o.formula!, x) === soll(x)), `${t.seed} ${o.formula}`).toBe(o.id === t.expectedChoiceId);
      }
    }
  });
});

describe('Fehler finden (BU-3): jede Zeile unabhängig nachgerechnet', () => {
  const EINHEIT: Record<string, number> = { mm: 0.1, cm: 1, dm: 10, m: 100 };
  const term = (tex: string, werte: Record<string, number>): number => texWert(tex, werte, EINHEIT);
  const gleich = (a: number, b: number): boolean => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a));
  const REL = /\s*(\\leq|\\geq|=|<|>)\s*/;
  /** Wahrheitswert einer Gleichung oder Ungleichung. */
  const wahr = (zeile: string, werte: Record<string, number>): boolean => {
    const [l, rel, re] = zeile.split(REL) as [string, string, string];
    const [a, b] = [term(l, werte), term(re, werte)];
    if (rel === '=') return gleich(a, b);
    if (gleich(a, b)) return rel === '\\leq' || rel === '\\geq';
    return rel === '<' || rel === '\\leq' ? a < b : a > b;
  };
  const X = [-13.5, -7, -2.25, -1.5, 0.4, 1.7, 3, 6.1, 14.2];

  it.each(['M06-FEH-01', 'M07-FEH-01', 'M08-FEH-01', 'M09-FEH-01', 'M06-FEH-02'])('%s: genau die genannte Zeile bricht die Rechnung', (id) => {
    let gesehen = 0;
    let ohneFehler = 0;
    for (const level of [1, 2, 3] as const) {
      for (let s = 0; s < N; s++) {
        const t = generateTask(id, level, `f-${s}`);
        const zeilen = typeof t.params['zeilen'] === 'string' ? t.params['zeilen'].split(' ; ') : null;
        if (!zeilen) continue;
        gesehen++;
        const k = t.params['fehlerzeile'] as number;
        if (k === 0) ohneFehler++;
        const start = t.params['start'] as string;
        expect(t.choices!.find((c) => c.id === t.expectedChoiceId)!.text).toBe(k === 0 ? 'Alle Zeilen sind richtig.' : `Zeile ${k}`);
        expect(t.choices!.map((c) => c.text)).toEqual([...zeilen.map((_, i) => `Zeile ${i + 1}`), 'Alle Zeilen sind richtig.']);
        const kette = start !== '' && !REL.test(start);
        const alle = start === '' ? zeilen : [start, ...zeilen];
        // Erste Zeile ohne Vorgänger: am unabhängig bestimmten Sollwert prüfen (cm = 1,7, damit falsche Einheiten auffallen).
        for (let i = 0; i < alle.length; i++) {
          const nr = start === '' ? i + 1 : i;
          if (nr === 0) continue;
          const ort = `${t.variant} ${t.seed} Zeile ${nr}: ${alle[i - 1] ?? ''} → ${alle[i]!}`;
          let ok: boolean;
          if (kette) ok = X.every((x) => gleich(term(alle[i - 1]!.replace(/^=/, ''), { x }), term(alle[i]!.replace(/^=/, ''), { x })));
          else if (i === 0 && t.params['groesse'] === undefined) ok = wahr(alle[0]!, { x: t.params['x'] as number });
          else if (t.params['groesse'] === undefined) {
            const x0 = t.params['x'] as number;
            // Gleiche Lösung wie die Vorzeile: Lösung der letzten Zeile bzw. des Ausgangs einsetzen.
            const proben = [x0, x0 - 0.5, x0 + 0.5, ...X, ...alle.filter((z) => /^x /.test(z)).map((z) => term(z.split(REL)[2]!, {}))];
            ok = proben.every((x) => wahr(alle[i - 1]!, { x }) === wahr(alle[i]!, { x }));
          } else {
            const e = EINHEIT['cm']!;
            EINHEIT['cm'] = 1.7;
            const wert = (z: string): number => { const [l, , re] = z.split(REL) as [string, string, string]; const w = term(re.replace(/=.*/, ''), {}); return /\^\{2\}/.test(l) ? Math.sqrt(w) : /frac/.test(l) ? w * (t.params['ab'] as number) : w; };
            const roh = t.params['wert'];
            const soll = (typeof roh === 'number' ? roh : Number(String(roh).replace('pi', '')) * Math.PI) * 1.7 ** (t.params['dim'] as number);
            ok = gleich(i === 0 ? soll : wert(alle[i - 1]!), wert(alle[i]!));
            EINHEIT['cm'] = e;
          }
          expect(ok, ort).toBe(nr !== k);
        }
      }
    }
    expect(gesehen).toBeGreaterThan(200);
    expect(ohneFehler / gesehen).toBeGreaterThan(0.1);
  });

  it('Auswahl „Welche ist falsch?“: genau eine Umformung stimmt nicht', () => {
    let gesehen = 0;
    for (const [id, level] of [['M06-FEH-02', 2], ['M07-FEH-01', 1], ['M09-FEH-01', 2]] as const) {
      for (let s = 0; s < N; s++) {
        const t = generateTask(id, level, `u-${s}`);
        if (!t.variant.startsWith('falsche-')) continue;
        gesehen++;
        for (const o of t.choices!) expect([0.7, 1.9, 3.2].every((x) => wahr(o.formula!, { x })), `${t.seed} ${o.formula}`).toBe(o.id !== t.expectedChoiceId);
      }
    }
    expect(gesehen).toBeGreaterThan(400);
  });
});

describe('Anwendungen (BU-4)', () => {
  it('Gegenereignis: nur die richtige Option ergänzt E zu allen Anzahlen', () => {
    const menge = (text: string, n: number): string => {
      const [, wort, zahl] = /(mindestens|höchstens|genau|mehr als|weniger als) (\d+)/.exec(text)!;
      const k = Number(zahl);
      const passt = { mindestens: (i: number) => i >= k, höchstens: (i: number) => i <= k, genau: (i: number) => i === k, 'mehr als': (i: number) => i > k, 'weniger als': (i: number) => i < k }[wort!]!;
      return Array.from({ length: n + 1 }, (_, i) => (passt(i) ? '1' : '0')).join('');
    };
    for (let s = 0; s < N; s++) {
      const t = generateTask('M09-ANW-01', 1, `e-${s}`);
      if (t.variant !== 'gegenereignis-zum-text') continue;
      const n = t.params['n'] as number;
      const gegen = menge(/E: „(.*?)“/.exec(t.prompt)![1]!, n).replace(/./g, (c) => (c === '1' ? '0' : '1'));
      for (const o of t.choices!) expect(menge(o.text, n) === gegen, `${t.seed} ${o.text}`).toBe(o.id === t.expectedChoiceId);
    }
  });

  it('Gleichungssystem: nur das richtige System hat die Anzahlen als Lösung', () => {
    for (let s = 0; s < N; s++) {
      const t = generateTask('M09-ANW-01', 2, `l-${s}`);
      if (t.variant !== 'gleichungssystem-zum-text') continue;
      const { x, y } = t.params as { x: number; y: number };
      for (const o of t.choices!) {
        const zeilen = o.formula!.replace(/\\(begin|end)\{aligned\}/g, '').split('\\\\');
        const loest = zeilen.every((zeile) => { const [l, re] = zeile.split('&=') as [string, string]; return Math.abs(texWert(l, { x, y }) - texWert(re, { x, y })) < 1e-9; });
        expect(zeilen).toHaveLength(2);
        expect(loest, `${t.seed} ${o.formula}`).toBe(o.id === t.expectedChoiceId);
      }
    }
  });
});

describe('Alltag (BU-5)', () => {
  it('Packungsvergleich: Grundpreis aus dem Aufgabentext, alle drei Antworten kommen vor', () => {
    const gesehen = new Set<string>();
    for (let s = 0; s < 1000; s++) {
      const t = generateTask('M06-ALT-01', 1, `p-${s}`);
      const [a, b] = [...t.prompt.matchAll(/(\d+) g für (\d+(?:,\d\d)?) €/g)].map((m) => Math.round(Number(m[2]!.replace(',', '.')) * 100) / Number(m[1])) as [number, number];
      const soll = Math.abs(a - b) < 1e-9 ? 'Beide sind gleich günstig.' : a < b ? 'Packung A' : 'Packung B';
      gesehen.add(soll);
      expect(t.choices!.find((c) => c.id === t.expectedChoiceId)!.text, t.seed).toBe(soll);
      expect(t.choices!.map((c) => c.text)).toEqual(['Packung A', 'Packung B', 'Beide sind gleich günstig.']);
    }
    expect(gesehen.size).toBe(3);
  });
});
