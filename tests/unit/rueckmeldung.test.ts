// E1: hilfreiche Rückmeldung nach einer falschen Antwort. Geprüft werden Zuordnung, Diagnosen, keine falsche Diagnose,
// keine Preisgabe des Ergebnisses und dass sich nur der Text ändert.
import { describe, expect, it } from 'vitest';
import { generators, generateTask } from '../../src/math/registry';
import { DIAGNOSE, denkanstoss, mitRueckmeldung, rueckmeldung } from '../../src/math/rueckmeldung';
import { DENKANSTOESSE, GESCHICHTE_SICHER, WURZEL_NEGATIV, ZAHLENSTRAHL_0_1 } from '../../src/math/rueckmeldungTexte';
import type { MathTask, Rational } from '../../src/math/types';
import { parseInput, validateTaskAnswer } from '../../src/math/validation';
import { KERNAUFGABEN, kernaufgabe } from '../../src/missions/kernaufgaben';
import { KERN_VARIANTE } from '../../src/missions/pool';
import { submitAnswer } from '../../src/missions/state';
import type { MissionState } from '../../src/missions/types';
import { typedRaw } from './overlayTyping';

/** Die Vertragsprüfungen laufen über alle Familien; unter Last reichen 5 s nicht. */
const LANG = 60_000;
const STUFEN = [1, 2, 3] as const;
/** Alle Aufgaben: 3 Niveaus × 120 Seeds je Familie. */
const AUFGABEN: readonly MathTask[] = generators.flatMap((g) => STUFEN.flatMap((l) => Array.from({ length: 120 }, (_, i) => generateTask(g.generatorId, l, `rm${i}`))));
const DIAGNOSEN: ReadonlySet<string> = new Set([...Object.values(DIAGNOSE), WURZEL_NEGATIV]);

function aufgabe(id: string, variant: string, passt: (t: MathTask) => boolean = () => true): MathTask {
  const t = AUFGABEN.find((a) => a.generatorId === id && a.variant === variant && passt(a));
  if (t === undefined) throw new Error(`${id} ${variant} nicht erzeugt`);
  return t;
}
const meldung = (t: MathTask, raw: string): string => {
  const v = validateTaskAnswer(raw, t);
  expect(v.state, `${t.generatorId} ${t.variant} „${raw}“`).toBe('incorrect');
  return mitRueckmeldung(raw, t, v).message;
};
const zahl = (r: Rational): number => r.n / r.d;
const mit = (id: string, variant: string, params: MathTask['params'], n: number, d = 1): MathTask => ({ ...aufgabe(id, variant), params, expected: { n, d }, requiredForm: 'any' });

/** Falsche Eingaben im Validatorformat: systematische Abwandlungen und zufällig wirkende Werte. */
function falscheEingaben(t: MathTask): string[] {
  const richtig = typedRaw(t);
  let roh: string[];
  switch (t.answerType) {
    case 'number':
    case 'solution_set': {
      const w = richtig === '{}' ? '7' : richtig;
      roh = ['{}', w.startsWith('-') ? w.slice(1) : `-${w}`, `${w}0`, '0', '1', '-1', '17', '3,5', String(Math.round(zahl(t.expected)) + 1), String(Math.round(zahl(t.expected) * 2)), String(Math.round(zahl(t.expected) * 10))];
      break;
    }
    case 'fraction':
      roh = [`-${t.expected.n}/${t.expected.d}`.replace('--', ''), `${t.expected.d}/${Math.abs(t.expected.n) || 1}`, '1/2', '-3/7', '5', '0'];
      break;
    case 'mixed':
      roh = [richtig.startsWith('-') ? richtig.slice(1) : `-${richtig}`, '1|1|2', '7/3', '2|3|5'];
      break;
    case 'pair': {
      const [x, y] = richtig.split('|') as [string, string];
      roh = [`${y}|${x}`, `${x}|99`, `99|${y}`, '98|99', '0|0'];
      break;
    }
    case 'fields': {
      const f = richtig.split(';');
      roh = [[...f].reverse().join(';'), f.map((x, i) => (i === 0 ? '99' : x)).join(';'), f.map(() => '99').join(';')];
      break;
    }
    case 'grid':
      roh = [richtig.split(';').map((p) => p.split('|').reverse().join('|')).join(';'), richtig.split(';').map((_, i) => `${i}|0`).join(';')];
      break;
    case 'interval':
      roh = ['[98;99]', richtig.replace(/[[\]]/g, (k) => (k === '[' ? ']' : '['))];
      break;
    case 'single_choice':
      roh = (t.choices ?? []).map((c) => c.id);
      break;
    default:
      roh = [richtig.split(',').reverse().join(',')];
  }
  return [...new Set(roh)].filter((raw) => validateTaskAnswer(raw, t).state === 'incorrect');
}

describe('Zuordnung der Denkanstöße', () => {
  it('jede Familie und jede Variante ist bewusst zugeordnet; kein Eintrag ohne Variante', () => {
    expect(Object.keys(DENKANSTOESSE).sort()).toEqual(generators.map((g) => g.generatorId).sort());
    const varianten = new Map<string, Set<string>>();
    for (const t of AUFGABEN) varianten.set(t.generatorId, (varianten.get(t.generatorId) ?? new Set()).add(t.variant));
    for (const [id, f] of Object.entries(DENKANSTOESSE)) {
      const erzeugt = varianten.get(id)!;
      for (const v of Object.keys(f.varianten ?? {})) expect(erzeugt.has(v), `${id}: Variante ${v} gibt es nicht`).toBe(true);
      for (const v of erzeugt) expect(f.alle !== null || f.varianten?.[v] !== undefined, `${id} ${v} ohne Zuordnung`).toBe(true);
    }
  });

  it('Texte sind kurz, ohne Fehlerbehauptung und ohne ausgeschlossene Begriffe', () => {
    const texte = [...DIAGNOSEN, ZAHLENSTRAHL_0_1, ...Object.values(DENKANSTOESSE).flatMap((f) => [f.alle, ...Object.values(f.varianten ?? {})])];
    for (const t of texte) {
      if (t === null) continue;
      expect(t.length, t).toBeLessThanOrEqual(100);
      expect(t, t).toMatch(/[.?!…]$/);
      expect(t, t).not.toMatch(/ggT|größter gemeinsamer Teiler|umgekehrt proportional|falsch gerechnet|dein Fehler|leider/i);
    }
    for (const f of Object.values(DENKANSTOESSE)) for (const t of [f.alle, ...Object.values(f.varianten ?? {})]) if (t !== null) expect(t).not.toMatch(/\bdu hast\b|hast du .* vertauscht/i);
  });

  it('vorgegebene Texte stehen bei den richtigen Themen', () => {
    expect(denkanstoss(aufgabe('M06-PROP-03', 'prozentwert-einfach'))).toBe('Überlege, welcher Wert hier 100 % entspricht.');
    expect(denkanstoss(aufgabe('M05-GRO-04', 'karte'))).toBe('Achte darauf, ob du vom Plan zur Wirklichkeit oder von der Wirklichkeit zum Plan rechnest.');
    expect(denkanstoss(aufgabe('M06-FRAC-02', 'ungleichnamig-standard'))).toBe('Prüfe, ob die Brüche bereits denselben Nenner haben.');
    expect(denkanstoss(aufgabe('M06-GW-02', 'verschiedene-nenner'))).toBe('Prüfe, ob die Brüche bereits denselben Nenner haben.');
    expect(denkanstoss(aufgabe('M05-KOS-01', 'koordinate-ablesen'))).toBe('Prüfe zuerst die waagerechte und dann die senkrechte Richtung.');
    // Der Nenner-Hinweis gehört nur zu Addition, Subtraktion und Vergleich.
    for (const v of ['bruch-mal-bruch', 'division-bruch', 'vorkuerzen']) expect(denkanstoss(aufgabe('M06-FRAC-03', v))).not.toMatch(/denselben Nenner/);
  });

  it('„zwischen 0 und 1“ nur, wenn die Zahlengerade 0 und 1 beschriftet', () => {
    let gezeigt = 0;
    for (const t of AUFGABEN) {
      const text = denkanstoss(t);
      if (text !== ZAHLENSTRAHL_0_1) continue;
      gezeigt++;
      const striche = t.figure?.kind === 'zahlengerade' ? t.figure.beschriftungen.map((b) => b.text) : [];
      expect(striche).toEqual(expect.arrayContaining(['0', '1']));
    }
    expect(gezeigt).toBeGreaterThan(0);
    expect(denkanstoss(aufgabe('M05-GW-06', 'punkt-ablesen'))).toBe('Überlege, wie viel ein Abschnitt zwischen zwei Teilstrichen wert ist.');
  });

  it('Kernaufgaben: nur familienweite Texte aus der sicheren Auswahl, sonst die allgemeine Meldung', () => {
    const kern = (id: string): MathTask => ({ ...generateTask(id, 1, 'k'), variant: `${KERN_VARIANTE}probe` });
    for (const g of generators) expect(denkanstoss(kern(g.generatorId)), g.generatorId).toBe(GESCHICHTE_SICHER.has(g.generatorId) ? DENKANSTOESSE[g.generatorId]!.alle : null);
    for (const id of GESCHICHTE_SICHER) expect(DENKANSTOESSE[id]?.alle, id).toBeTypeOf('string');
    for (const id of Object.keys(KERNAUFGABEN)) {
      const t = kernaufgabe(id, 'a');
      for (const raw of falscheEingaben(t)) {
        const v = validateTaskAnswer(raw, t);
        expect(mitRueckmeldung(raw, t, v).state).toBe(v.state);
      }
    }
  });
});

describe('Diagnosen aus der Eingabe', () => {
  it('Vorzeichen, Zähler und Nenner, Quadratwurzel, Betrag', () => {
    expect(meldung(mit('M05-INT-01', 'standard', {}, -9), '9')).toBe(DIAGNOSE.vorzeichen);
    expect(meldung(mit('M06-FRAC-02', 'ungleichnamig-standard', { brueche: [{ n: 1, d: 4 }, { n: 1, d: 2 }], operationen: ['+'] }, 3, 4), '4/3')).toBe(DIAGNOSE.kehrwert);
    expect(meldung(mit('M09-WUR-01', 'wurzel-berechnen', { n: 8 }, 8), '-8')).toBe('Kann der Wert einer Quadratwurzel negativ sein?');
    expect(meldung(mit('M09-WUR-01', 'wurzel-berechnen', { n: 8 }, 8), '-3')).toBe(WURZEL_NEGATIV);
    expect(meldung(mit('M09-WUR-01', 'gleichung-umstellen', {}, 4), '-4')).toBe(DIAGNOSE.positiveLoesung);
    expect(meldung(mit('M05-GW-06', 'betrag', { n: -101 }, 101), '-101')).toBe(DIAGNOSE.betrag);
  });

  it('Zehnerpotenz daneben: Einheiten, Maßstab oder Überschlag, sonst keine Behauptung', () => {
    const t = mit('M05-GRO-02', 'umrechnung-kleinere-einheit', { von: 'm', nach: 'dm', wert: 9 }, 90);
    for (const raw of ['9', '900', '9000', '0,9']) expect(meldung(t, raw), raw).toBe(DIAGNOSE.einheit);
    expect(meldung(t, '91')).not.toBe(DIAGNOSE.einheit);
    expect(meldung(mit('M05-GRO-04', 'karte', {}, 3), '300')).toBe(DIAGNOSE.massstab);
    expect(meldung(mit('M06-GW-09', 'multiplizieren', { a: '0,03', b: '0,15' }, 45, 10000), '0,045')).toBe(DIAGNOSE.groessenordnung);
    expect(DIAGNOSEN.has(meldung(mit('M05-INT-03', 'punkt-vor-strich', {}, 5), '50'))).toBe(false);
  });

  it('Koordinaten: vertauscht, nur eine falsch, beide Vorzeichen', () => {
    const v = { ...aufgabe('M07-VEK-01', 'vektor-ablesen'), expectedPair: { form: 'vektor', name: 'v', x: { n: 4, d: 1 }, y: { n: -5, d: 1 } } } as MathTask;
    expect(meldung(v, '-5|4')).toBe(DIAGNOSE.koordinatenVertauscht);
    expect(meldung(v, '4|5')).toBe(DIAGNOSE.yFalsch);
    expect(meldung(v, '1|-5')).toBe(DIAGNOSE.xFalsch);
    expect(meldung(v, '-4|5')).toBe(DIAGNOSE.vorzeichenBeide);
    expect(meldung(v, '1|1')).toBe(denkanstoss(v));
    // (3|−3) statt (−3|3): vertauscht oder Vorzeichen? Nicht eindeutig, also keine Diagnose.
    const doppelt = { ...v, expectedPair: { ...v.expectedPair!, x: { n: 3, d: 1 }, y: { n: -3, d: 1 } } };
    expect(DIAGNOSEN.has(meldung(doppelt, '-3|3'))).toBe(false);
    const k = mit('M05-KOS-01', 'koordinate-ablesen', { x: 2, y: 3, fragX: false }, 3);
    expect(meldung(k, '2')).toBe(DIAGNOSE.koordinatenVertauscht);
    expect(meldung(k, '-3')).toBe(DIAGNOSE.vorzeichen);
    expect(DIAGNOSEN.has(meldung(mit('M05-KOS-01', 'koordinate-ablesen', { x: 3, y: -3, fragX: false }, -3), '3'))).toBe(false);
    const g = aufgabe('M05-GW-11', 'punkt-eintragen', (a) => a.eingabe?.art === 'gitter' && a.eingabe.punkte[0]!.x !== a.eingabe.punkte[0]!.y);
    expect(meldung(g, typedRaw(g).split('|').reverse().join('|'))).toBe(DIAGNOSE.koordinatenVertauscht);
  });

  it('Prozent: Änderung statt neuem Wert, falscher Grundwert, zweite Änderung', () => {
    const f = { n: 480, d: 1 };
    const pw = { n: 120, d: 1 };
    expect(meldung(mit('M06-PROP-03', 'preissteigerung', { art: 'preissteigerung', modus: 'neuer-preis', p: 25, gw: f, pw }, 600), '120')).toBe(DIAGNOSE.aenderungOderWert);
    expect(meldung(mit('M06-PROP-03', 'rabatt', { art: 'rabatt', modus: 'prozentwert', p: 25, gw: f, pw }, 120), '360')).toBe(DIAGNOSE.aenderungOderWert);
    expect(meldung(mit('M07-PRO-01', 'preiserhoehung', { g: 600, p: 10, mehr: true }, 660), '60')).toBe(DIAGNOSE.aenderungOderWert);
    expect(meldung(mit('M07-PRO-01', 'preiserhoehung', { g: 600, p: 10, mehr: true }, 660), '540')).toBe(DIAGNOSE.richtung);
    expect(meldung(mit('M07-PRO-01', 'verminderter-grundwert', { g: 80, p: 20, mehr: false }, 80), '76,8')).toBe(DIAGNOSE.alterWert);
    expect(meldung(mit('M07-ZIN-01', 'kapital-aus-endbetrag', { k: 2000, p: '4' }, 2000), '1996,8')).toBe(DIAGNOSE.alterWert);
    expect(meldung(mit('M07-PRO-01', 'zwei-aenderungen', { g: 120, p1: 25, p2: 50, erstMehr: true }, 75), '90')).toBe(DIAGNOSE.zweiteAenderung);
    expect(meldung(mit('M06-ALT-01', 'rabatt-auf-rabatt', { p: 30, q: 40 }, 58), '70')).toBe(DIAGNOSE.zweiteAenderung);
    expect(meldung(mit('M07-RUE-01', 'erst-rauf-dann-runter', { p: 20, q: 50 }, 60), '70')).toBe(DIAGNOSE.zweiteAenderung);
  });

  it('Flächen, Umfang, Potenzen, Brüche, Länge oder Quadrat', () => {
    expect(meldung(mit('M05-GEO-01', 'rechteck-umfang', { a: 9, b: 12 }, 42), '108')).toBe(DIAGNOSE.umfang);
    expect(meldung(mit('M05-GEO-01', 'rechteck-umfang', { a: 9, b: 12 }, 42), '21')).toBe(DIAGNOSE.vierSeiten);
    expect(meldung(mit('M05-GEO-02', 'rechteck-flaeche', { a: 10, b: 4 }, 40), '28')).toBe(DIAGNOSE.flaeche);
    expect(meldung(mit('M06-GEO-01', 'flaeche-spitzwinklig', {}, 27), '54')).toBe(DIAGNOSE.halb);
    expect(meldung(mit('M07-DET-01', 'dreieck-vektoren', {}, 20), '-20')).toBe(DIAGNOSE.flaecheNegativ);
    expect(meldung(mit('M07-DET-01', 'determinante', { u: [4, 4], v: [-5, 6] }, 44), '4')).toBe(DIAGNOSE.zweitesProdukt);
    expect(meldung(mit('M05-GW-02', 'potenzwert', { a: 5, n: 3 }, 125), '15')).toBe(DIAGNOSE.potenz);
    expect(meldung(mit('M05-GW-02', 'quadratzahl', { n: 14 }, 196), '28')).toBe(DIAGNOSE.quadrieren);
    expect(meldung(mit('M06-FRAC-02', 'ungleichnamig-standard', { brueche: [{ n: 1, d: 4 }, { n: 1, d: 2 }], operationen: ['+'] }, 3, 4), '2/6')).toBe(DIAGNOSE.brueche);
    expect(meldung(mit('M06-FRAC-03', 'division-bruch', { operanden: [{ n: 7, d: 9 }, { n: 1, d: 6 }] }, 14, 3), '7/54')).toBe(DIAGNOSE.kehrbruch);
    expect(meldung(mit('M09-PYT-01', 'hypotenuse', { a: 8, b: 15, c: 17 }, 17), '289')).toBe(DIAGNOSE.laengeOderQuadrat);
  });

  it('Quadrat und Minus, Potenz einer Potenz, Gäste und Leute im Haus (Spieltest Wurzelburg, P4)', () => {
    const fw = (a: number, t: number, x: number) => mit('M08-FKT-01', 'funktionswert', { a, t, x }, a * x * x + t);
    expect(meldung(fw(-1, -8, 4), '8')).toBe(DIAGNOSE.minusVorQuadrat);
    expect(meldung(fw(2, 5, -3), '-13')).toBe(DIAGNOSE.negativeQuadrieren);
    // −x² mit negativem x: Beide Fehler führen zum selben Wert, also keine Diagnose.
    expect(DIAGNOSEN.has(meldung(fw(-1, -8, -4), '8'))).toBe(false);
    expect(meldung(mit('M07-POT-02', 'potenz-potenzieren', { basis: 2, m: 4, n: 3 }, 12), '7')).toBe(DIAGNOSE.potenzPotenzieren);
    expect(meldung(mit('M08-POT-01', 'exponent-gesucht', { a: 2, m: 4, e: 3, n: 5 }, 7), '2')).toBe(DIAGNOSE.potenzPotenzieren);

    const wahl = (id: string, variant: string, params: MathTask['params'], texte: readonly string[]): MathTask =>
      ({ ...aufgabe(id, variant), params, choices: texte.map((text, i) => ({ id: 'ABCD'[i]!, text })), expectedChoiceId: 'A' });
    const p = wahl('M08-POT-01', 'potenz-einer-klammer', { a: 3, m: 4, e: 3 }, ['27 · x¹²', '27 · x⁷', '9 · x¹²', '27 · x¹⁴']);
    expect(meldung(p, 'B')).toBe(DIAGNOSE.potenzPotenzieren);
    for (const id of ['C', 'D']) expect(meldung(p, id)).toBe(denkanstoss(p));
    const w = wahl('M08-FKT-01', 'wertemenge', { xs: [-2, 0, 2], s: -1, t: -3 }, ['W = {−7; −3}', 'W = {−3; 1}', 'W = {−7; −3; 1}', 'W = {−2; 0; 2}']);
    expect(['B', 'C', 'D'].map((id) => meldung(w, id))).toEqual([DIAGNOSE.minusVorQuadrat, DIAGNOSE.negativeQuadrieren, denkanstoss(w)]);

    const gast = kernaufgabe('wb-bruchmann-gaeste', 'a');
    expect(meldung(gast, '6')).toBe(DIAGNOSE.gaesteOderLeute);
    expect(meldung(gast, '7')).not.toBe(DIAGNOSE.gaesteOderLeute);
  });

  it('Auswahlaufgaben: Diagnosen treffen echte Antwortmöglichkeiten und nie die richtige', () => {
    const getroffen = new Map<string, number>();
    for (const t of AUFGABEN) {
      if (t.answerType !== 'single_choice') continue;
      for (const c of t.choices!) {
        const v = validateTaskAnswer(c.id, t);
        const m = rueckmeldung(c.id, t, v);
        if (c.id === t.expectedChoiceId) expect(m).toBeNull();
        else if (m !== null && DIAGNOSEN.has(m)) getroffen.set(`${t.variant}: ${m}`, (getroffen.get(`${t.variant}: ${m}`) ?? 0) + 1);
      }
    }
    expect([...getroffen.keys()].sort()).toEqual([
      `klammer-mal-potenz: ${DIAGNOSE.potenzPotenzieren}`,
      `potenz-einer-klammer: ${DIAGNOSE.potenzPotenzieren}`,
      `wertemenge: ${DIAGNOSE.negativeQuadrieren}`,
      `wertemenge: ${DIAGNOSE.minusVorQuadrat}`,
    ].sort());
  }, LANG);

  it('Felder und Lösungsmenge', () => {
    const f = aufgabe('M05-GW-12', 'werte-in-tabelle', (t) => typedRaw(t).split(';').length > 2);
    const w = typedRaw(f).split(';');
    expect(meldung(f, [...w.slice(0, -1), '999'].join(';'))).toBe(DIAGNOSE.einFeld);
    expect(meldung(f, w.map(() => '999').join(';'))).toBe(denkanstoss(f));
    const p = aufgabe('M05-GW-02', 'potenz-schreiben', (t) => new Set(typedRaw(t).split(';')).size === 2);
    expect(meldung(p, typedRaw(p).split(';').reverse().join(';'))).toBe(DIAGNOSE.felderVertauscht);
    const leer = aufgabe('M06-GW-19', 'loesungsmenge-addition', (t) => typedRaw(t) === '{}');
    const s = Number(leer.params['c']) - Number(leer.params['b']);
    expect(meldung(leer, String(s))).toBe(DIAGNOSE.grundmenge);
    expect(meldung(leer, String(s + 1))).toBe(denkanstoss(leer));
  });
});

describe('Verträge über viele Aufgaben', () => {
  it('nur der Text ändert sich; richtige, formfalsche und ungültige Eingaben behalten ihre Meldung', () => {
    const fehler: string[] = [];
    for (const t of AUFGABEN) {
      const wo = `${t.generatorId} ${t.variant} ${t.seed}`;
      const richtig = validateTaskAnswer(typedRaw(t), t);
      if (richtig.state !== 'correct' || mitRueckmeldung(typedRaw(t), t, richtig) !== richtig) fehler.push(`${wo}: richtig`);
      const ungueltig = validateTaskAnswer('?', t);
      if (ungueltig.state !== 'invalid_input' || rueckmeldung('?', t, ungueltig) !== null) fehler.push(`${wo}: ungültig`);
      for (const raw of falscheEingaben(t)) {
        const nachher = mitRueckmeldung(raw, t, validateTaskAnswer(raw, t));
        if (nachher.state !== 'incorrect' || nachher.message === '' || Object.keys(nachher).length !== 2) fehler.push(`${wo}: „${raw}“`);
      }
    }
    expect(fehler).toEqual([]);
    const form = { state: 'needs_form', message: 'Richtig gerechnet – kürze vollständig!' } as const;
    expect(mitRueckmeldung('2/4', aufgabe('M06-FRAC-01', 'kuerzen'), form)).toBe(form);
  }, LANG);

  it('keine falsche Diagnose: jede Behauptung trifft auf die Eingabe zu', () => {
    const gezaehlt = new Map<string, number>();
    for (const t of AUFGABEN) {
      for (const raw of falscheEingaben(t)) {
        const m = meldung(t, raw);
        if (!DIAGNOSEN.has(m)) continue;
        gezaehlt.set(m, (gezaehlt.get(m) ?? 0) + 1);
        const wo = `${t.generatorId} ${t.variant} ${t.seed}: „${raw}“ → ${m}`;
        if (t.answerType === 'pair') {
          const [x, y] = raw.split('|').map((k) => Number(k.replace(',', '.'))) as [number, number];
          const [ex, ey] = [zahl(t.expectedPair!.x), zahl(t.expectedPair!.y)];
          if (m === DIAGNOSE.xFalsch) expect(x !== ex && y === ey, wo).toBe(true);
          if (m === DIAGNOSE.yFalsch) expect(x === ex && y !== ey, wo).toBe(true);
          if (m === DIAGNOSE.koordinatenVertauscht) expect(x === ey && y === ex && !(x === -ex && y === -ey), wo).toBe(true);
          continue;
        }
        if (t.answerType !== 'number' && t.answerType !== 'fraction') continue;
        const x = zahl(parseInput(raw, t.answerType).value);
        const e = zahl(t.expected);
        if (m === DIAGNOSE.vorzeichen || m === DIAGNOSE.betrag || m === DIAGNOSE.flaecheNegativ || m === DIAGNOSE.positiveLoesung) expect(x, wo).toBe(-e);
        if (m === DIAGNOSE.kehrwert) expect(x * e, wo).toBeCloseTo(1, 9);
        if (m === WURZEL_NEGATIV) expect(x, wo).toBeLessThan(0);
        if ([DIAGNOSE.einheit, DIAGNOSE.massstab, DIAGNOSE.groessenordnung].includes(m as never)) {
          const k = Math.log10(x / e);
          expect(Math.abs(k - Math.round(k)) < 1e-9 && Math.round(k) !== 0, wo).toBe(true);
        }
        if (m === DIAGNOSE.halb) expect([2, 0.5].some((q) => Math.abs(x / e - q) < 1e-9), wo).toBe(true);
        if (m === DIAGNOSE.laengeOderQuadrat) expect(x, wo).toBeCloseTo(e * e, 9);
      }
    }
    for (const m of [DIAGNOSE.vorzeichen, DIAGNOSE.kehrwert, DIAGNOSE.einheit, DIAGNOSE.xFalsch, DIAGNOSE.yFalsch, DIAGNOSE.koordinatenVertauscht, DIAGNOSE.einFeld, WURZEL_NEGATIV]) expect(gezaehlt.get(m) ?? 0, m).toBeGreaterThan(0);
  }, LANG);

  it('verrät das Ergebnis nicht: weder als Zahl noch als Antwortmöglichkeit', () => {
    // Zahlen in den Texten, die nur eine Regel oder Schreibweise nennen, nie eine Lösung.
    const ohneRegel = (m: string) => m.replace('100 %', '').replace(/1 dm²|1 dm³|1 mℓ|1 ℓ/g, '').replace('Primfaktoren 2 und 5', '').replace('mit 1.', '.').replace('Figuren 1, 2 und 3', '').replace('x = 1?', '?').replace('zwischen 0 und 1', '');
    const verraten = new Set<string>();
    for (const t of AUFGABEN) {
      for (const m of new Set(falscheEingaben(t).map((raw) => rueckmeldung(raw, t, validateTaskAnswer(raw, t))))) {
        if (m === null) continue;
        const wo = `${t.generatorId} ${t.variant}: ${m}`;
        if (t.answerType === 'single_choice') {
          const r = t.choices!.find((c) => c.id === t.expectedChoiceId)!.text;
          if (r.length > 2 && m.toLowerCase().includes(r.toLowerCase())) verraten.add(`${wo} (${r})`);
        } else if (/\d/.test(ohneRegel(m))) verraten.add(wo);
      }
    }
    // Diagnosen hängen an bestimmten Eingaben, die oben nicht alle vorkommen: Kein Text nennt eine Zahl als Ergebnis.
    for (const m of DIAGNOSEN) if (/\d/.test(ohneRegel(m))) verraten.add(m);
    for (const id of Object.keys(KERNAUFGABEN)) {
      const t = kernaufgabe(id, 'a');
      const richtig = t.answerType === 'single_choice' ? t.choices!.find((c) => c.id === t.expectedChoiceId)!.text : typedRaw(t);
      for (const raw of [...falscheEingaben(t), ...(t.answerType === 'number' ? Array.from({ length: 40 }, (_, i) => String(i)) : [])]) {
        const m = rueckmeldung(raw, t, validateTaskAnswer(raw, t));
        if (m !== null && (/\d/.test(ohneRegel(m)) || (richtig.length > 2 && m.toLowerCase().includes(richtig.toLowerCase())))) verraten.add(`${id}: ${m}`);
      }
    }
    expect([...verraten]).toEqual([]);
  }, LANG);

  it('Meldungen der Antwortprüfung, die schon genauer sind, bleiben stehen', () => {
    for (const [id, variant] of [['M05-GW-10', 'groesse-schaetzen'], ['M06-GW-18', 'gegenbeispiel-angeben'], ['M06-GW-16', 'schritte-ordnen'], ['M06-BEG-01', 'aequivalenz-umformen']] as const) {
      const t = aufgabe(id, variant);
      const raw = t.answerType === 'number' ? (t.eingabe?.art === 'bereich' ? '999999' : '-1') : falscheEingaben(t)[0]!;
      const v = validateTaskAnswer(raw, t);
      expect(v.state).toBe('incorrect');
      expect(mitRueckmeldung(raw, t, v)).toBe(v);
    }
    const i = aufgabe('M07-ALG-03', 'ungleichung-ein-schritt', (t) => t.expectedInterval!.rechtsDabei);
    const offen = typedRaw(i).replace(/\]$/, '[');
    expect(meldung(i, offen)).toMatch(/^Die Ränder stimmen/);
    expect(meldung(i, ']-∞;99]')).toBe(denkanstoss(i));
  });

  it('im Missionskern: neuer Text, aber dieselbe Zählung (ein Fehlversuch, keine Hilfe)', () => {
    const task = aufgabe('M06-PROP-03', 'prozentwert-einfach');
    const progress = { result: 'open', help: 0, incorrectAttempts: 0, needsFormAttempts: 0 };
    const start = { status: 'active', mission: { currentIndex: 0, tasks: [{ task, progress }] } } as unknown as MissionState;
    const r = submitAnswer(start, '99999');
    expect(r.validation).toEqual({ state: 'incorrect', message: 'Überlege, welcher Wert hier 100 % entspricht.' });
    expect(r.state).toMatchObject({ mission: { tasks: [{ progress: { ...progress, incorrectAttempts: 1 } }] } });
  });
});
