// GK-3 Frau Bruchmann (Jgst. 6, LB 1): gemischte Zahlen, Brüche an der Zahlengeraden, Rechnen mit gemischten und negativen
// Zahlen, Anteile und das Ganze. Fachlich abgenommen (GK-F1).
import type { RandomSource } from '../../random';
import type { ZahlengeradeFigure } from '../../types';
import { alsGemischt, bruchTex, familie, fr, gekuerzterBruch, gem, gemischteZahl, ggt, kette, klx, reihenfolge, waehle, waehleFormel, zahl, ziehe } from './bau';

const LB1 = 'RS-M6-LB1';

type B = readonly [n: number, d: number];
/** Echter, gekürzter Bruch. */
const echt = (r: RandomSource, dMax = 12): B => ziehe(r, (q) => ((d) => [q.int(1, d - 1), d] as const)(q.int(2, dMax)), ([n, d]) => ggt(n, d) === 1);
const plus = (a: B, b: B): B => [a[0] * b[1] + b[0] * a[1], a[1] * b[1]];
const mal = (a: B, b: B): B => [a[0] * b[0], a[1] * b[1]];
const kurz = ([n, d]: B): B => ((g) => [n / g, d / g] as const)(ggt(n, d) * Math.sign(d));
const istGemischt = (b: B): boolean => {
  const [n, d] = kurz(b);
  return d > 1 && Math.abs(n) > d;
};
const kgn = (a: number, b: number): number => (a * b) / ggt(a, b);

// ---------------------------------------------------------------------------
// M06-GW-01 Echte und unechte Brüche, gemischte Zahlen (GW6-01)
// ---------------------------------------------------------------------------

const zuGemischt = (r: RandomSource, neg: boolean) => {
  const [n, d] = echt(r, 9);
  const g = r.int(1, 7);
  const z = (g * d + n) * (neg ? -1 : 1);
  const b = Math.abs(z);
  return {
    params: { n: z, d },
    text: 'Schreibe den unechten Bruch als gemischte Zahl.',
    formel: fr(z, d),
    antwort: gemischteZahl(z, d),
    tipps: [`Wie viele Ganze stecken im Bruch? Dividiere den Zähler durch ${d}.`, neg ? 'Der Rest ist der neue Zähler. Das Minuszeichen gilt für die ganze gemischte Zahl.' : 'Der Rest der Division ist der neue Zähler. Der Nenner bleibt gleich.'],
    loesung: [['Zähler durch Nenner dividieren:', `${b} : ${d} = ${g} \\text{ Rest } ${n}`], [`Der Quotient ist die ganze Zahl, der Rest ist der neue Zähler${neg ? '. Das Minuszeichen steht vor der gemischten Zahl' : ''}:`, `${fr(z, d)} = ${gem(z, d)}`]],
  } as const;
};
const zuUnecht = (r: RandomSource, neg: boolean) => {
  const [n, d] = echt(r, 9);
  const g = r.int(1, 8);
  const z = (g * d + n) * (neg ? -1 : 1);
  return {
    params: { g, n, d, neg },
    text: 'Schreibe die gemischte Zahl als unechten Bruch.',
    formel: gem(z, d),
    antwort: gekuerzterBruch(z, d),
    tipps: [`Ein Ganzes besteht aus ${d} Teilen dieser Größe.`, neg ? 'Bestimme zuerst den Zähler ohne Vorzeichen. Das Minuszeichen gilt für die ganze Zahl und steht am Ende vor dem Bruch.' : 'Multipliziere die ganze Zahl mit dem Nenner und addiere den Zähler.'],
    loesung: [['Neuen Zähler berechnen:', `${g} \\cdot ${d} + ${n} = ${g * d + n}`], ['Als unechten Bruch schreiben:', `${gem(z, d)} = ${fr(z, d)}`]],
  } as const;
};

export const M06_GW_01 = familie('M06-GW-01', LB1, 6, [
  {
    'echt-unecht': (r) => {
      const unecht = r.bool();
      const [richtig, ...rest] = waehle(r, [3, 4, 5, 6, 7, 8, 9, 10, 11], 4).map((d, i) => ((i === 0) === unecht ? fr(r.int(d + 1, 2 * d + 3), d) : fr(r.int(1, d - 1), d))) as [string, ...string[]];
      return {
        params: { unecht, bruch: richtig },
        text: `Welcher Bruch ist ein ${unecht ? 'unechter' : 'echter'} Bruch? Wähle aus.`,
        antwort: waehleFormel(richtig, rest),
        tipps: ['Vergleiche bei jedem Bruch den Zähler mit dem Nenner.', 'Ein echter Bruch ist kleiner als 1.'],
        loesung: ['Bei einem echten Bruch ist der Zähler kleiner als der Nenner. Bei einem unechten Bruch ist der Zähler größer als der Nenner oder gleich groß.', [`Ein ${unecht ? 'unechter' : 'echter'} Bruch ist deshalb nur:`, richtig]],
      };
    },
    'in-gemischte-zahl': (r) => zuGemischt(r, false),
    'in-unechten-bruch': (r) => zuUnecht(r, false),
  },
  { 'in-gemischte-zahl-negativ': (r) => zuGemischt(r, true), 'in-unechten-bruch-negativ': (r) => zuUnecht(r, true) },
  {
    'kuerzen-und-umwandeln': (r) => {
      const [n, d] = echt(r, 7);
      const g = r.int(1, 6);
      const k = r.int(2, 6);
      const [z, nn] = [(g * d + n) * k, d * k];
      return {
        params: { z, nenner: nn },
        text: 'Kürze vollständig und schreibe das Ergebnis als gemischte Zahl.',
        formel: fr(z, nn),
        antwort: gemischteZahl(z, nn),
        tipps: ['Suche eine Zahl, durch die Zähler und Nenner teilbar sind.', 'Dividiere danach den gekürzten Zähler durch den gekürzten Nenner. Der Rest ist der neue Zähler.'],
        loesung: [[`Mit ${k} kürzen:`, `${fr(z, nn)} = ${fr(z / k, d)}`], ['Zähler durch Nenner dividieren:', `${z / k} : ${d} = ${g} \\text{ Rest } ${n}`], ['Als gemischte Zahl:', `${fr(z / k, d)} = ${gem(z, nn)}`]],
      };
    },
    'quotient-als-gemischte-zahl': (r) => {
      const [n, d] = echt(r, 12);
      const g = r.int(2, 9);
      const z = g * d + n;
      return {
        params: { z, d },
        text: 'Schreibe den Wert des Quotienten als gemischte Zahl.',
        formel: `${z} : ${d}`,
        antwort: gemischteZahl(z, d),
        tipps: ['Einen Quotienten kannst du als Bruch schreiben: Der Dividend wird zum Zähler.', 'Wie oft passt der Nenner in den Zähler? Welcher Rest bleibt?'],
        loesung: [['Als Bruch schreiben:', `${z} : ${d} = ${fr(z, d)}`], ['Als gemischte Zahl schreiben:', `${fr(z, d)} = ${gem(z, d)}`]],
      };
    },
    'sachaufgabe-stuecke': (r) => {
      const [was, d, teil] = r.pick([['Pizzen', 8, 'Achtel'], ['Kuchen', 12, 'Zwölftel'], ['Äpfel', 4, 'Viertel'], ['Tafeln Schokolade', 6, 'Sechstel'], ['Pizzen', 6, 'Sechstel'], ['Kuchen', 10, 'Zehntel']] as const);
      const g = r.int(2, 7);
      const n = ziehe(r, (q) => q.int(1, d - 1), (x) => ggt(x, d) === 1);
      const z = g * d + n;
      return {
        params: { z, d },
        text: `Nach dem Schulfest sind ${z} Stücke übrig. Jedes Stück ist ein ${teil} ${was === 'Pizzen' ? 'einer Pizza' : was === 'Kuchen' ? 'eines Kuchens' : was === 'Äpfel' ? 'eines Apfels' : 'einer Tafel'}. Wie viele ${was} sind das zusammen? Gib das Ergebnis als gemischte Zahl an.`,
        antwort: gemischteZahl(z, d),
        tipps: [`Wie viele Stücke ergeben ein Ganzes?`, 'Bestimme, wie viele Ganze sich zusammensetzen lassen und wie viele Stücke übrig bleiben.'],
        loesung: [['Als unechten Bruch schreiben:', `${z} \\cdot ${fr(1, d)} = ${fr(z, d)}`], ['Als gemischte Zahl schreiben:', `${fr(z, d)} = ${gem(z, d)}`], `Es sind ${g} ganze ${was} und ${n === 1 ? 'ein' : n} ${teil}.`],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M06-GW-02 Brüche an der Zahlengeraden, vergleichen und ordnen (GW6-03)
// ---------------------------------------------------------------------------

function bruchgerade(von: number, bis: number, d: number, punkt: number): ZahlengeradeFigure {
  return {
    kind: 'zahlengerade',
    teilstriche: (bis - von) * d,
    beschriftungen: Array.from({ length: bis - von + 1 }, (_, i) => ({ strich: i * d, text: String(von + i).replace('-', '−') })),
    punkte: [{ strich: punkt - von * d, name: 'P' }],
  };
}
const vergleiche = (a: B, b: B): number => a[0] * b[1] - b[0] * a[1];
const zeichen = (x: number): string => (x < 0 ? '<' : x > 0 ? '>' : '=');

const vergleichsaufgabe = (a: B, b: B, tipps: readonly [string, string], loesung: readonly (string | readonly [string, string])[]) =>
  ({
    params: { an: a[0], ad: a[1], bn: b[0], bd: b[1] },
    text: 'Welches Zeichen gehört in das Kästchen, damit eine wahre Aussage entsteht? Wähle aus.',
    formel: `${fr(...a)} \\;\\square\\; ${fr(...b)}`,
    antwort: waehleFormel(zeichen(vergleiche(a, b)), ['<', '>', '='].filter((x) => x !== zeichen(vergleiche(a, b)))),
    tipps,
    loesung: [...loesung, ['Also gilt:', `${fr(...a)} ${zeichen(vergleiche(a, b))} ${fr(...b)}`]] as const,
  }) as const;

export const M06_GW_02 = familie('M06-GW-02', LB1, 6, [
  {
    ablesen: (r) => {
      const d = r.int(3, 8);
      const p = ziehe(r, (q) => q.int(1, 2 * d - 1), (x) => x % d !== 0);
      return {
        params: { d, p },
        text: 'Lies ab: Welcher Bruch gehört zum Punkt P?',
        figur: bruchgerade(0, 2, d, p),
        antwort: { art: 'bruch', wert: { n: kurz([p, d])[0], d: kurz([p, d])[1] } },
        tipps: ['In wie viele gleich lange Abschnitte ist die Strecke von 0 bis 1 geteilt?', 'Diese Anzahl ist der Nenner. Zähle dann die Abschnitte von 0 bis P.'],
        loesung: [[`Die Strecke von 0 bis 1 ist in ${d} gleich lange Abschnitte geteilt. Ein Abschnitt entspricht also:`, fr(1, d)], [`P liegt ${p} ${p === 1 ? 'Abschnitt' : 'Abschnitte'} rechts von der Null:`, kette(fr(p, d), bruchTex(p, d))]],
      };
    },
    'gleicher-nenner-oder-zaehler': (r) => {
      if (r.bool()) {
        const d = r.int(5, 15);
        const [a, b] = waehle(r, Array.from({ length: d - 1 }, (_, i) => i + 1), 2) as [number, number];
        return vergleichsaufgabe([a, d], [b, d], ['Beide Brüche haben denselben Nenner. Die Teile sind also gleich groß.', 'Vergleiche, wie viele Teile es jeweils sind.'], [`Beide Brüche haben den Nenner ${d}. Es genügt, die Zähler ${a} und ${b} zu vergleichen.`]);
      }
      const n = r.int(1, 7);
      const [a, b] = waehle(r, Array.from({ length: 8 }, (_, i) => n + 1 + i), 2) as [number, number];
      return vergleichsaufgabe([n, a], [n, b], ['Beide Brüche haben denselben Zähler. Es sind also gleich viele Teile.', 'Je größer der Nenner ist, desto kleiner ist ein einzelner Teil.'], [`Beide Brüche haben den Zähler ${n}. Die Teile sind bei dem Nenner ${Math.max(a, b)} kleiner als bei dem Nenner ${Math.min(a, b)}.`]);
    },
  },
  {
    'ablesen-negativ': (r) => {
      const d = r.int(3, 6);
      const p = -ziehe(r, (q) => q.int(1, 2 * d - 1), (x) => x % d !== 0);
      const [n, e] = kurz([p, d]);
      return {
        params: { d, p },
        text: 'Lies ab: Welcher Bruch gehört zum Punkt P?',
        figur: bruchgerade(-2, 1, d, p),
        antwort: { art: 'bruch', wert: { n, d: e } },
        tipps: ['In wie viele gleich lange Abschnitte ist ein Ganzes geteilt?', 'Zähle die Abschnitte von der Null nach links bis P. Links von der Null sind die Zahlen negativ.'],
        loesung: [[`Ein Ganzes ist in ${d} gleich lange Abschnitte geteilt. Ein Abschnitt entspricht also:`, fr(1, d)], [`P liegt ${-p} ${p === -1 ? 'Abschnitt' : 'Abschnitte'} links von der Null:`, kette(fr(p, d), bruchTex(p, d))]],
      };
    },
    'verschiedene-nenner': (r) => {
      const [a, b] = ziehe(r, (q) => [echt(q, 12), echt(q, 12)] as const, ([x, y]) => x[1] !== y[1] && x[0] !== y[0] && kgn(x[1], y[1]) <= 60);
      const h = kgn(a[1], b[1]);
      return vergleichsaufgabe(a, b, ['Mache beide Brüche zuerst gleichnamig.', `Ein gemeinsamer Nenner ist ${h}.`], [['Gleichnamig machen:', `${kette(fr(...a), fr((a[0] * h) / a[1], h))}, \\quad ${kette(fr(...b), fr((b[0] * h) / b[1], h))}`], `Vergleiche die Zähler ${(a[0] * h) / a[1]} und ${(b[0] * h) / b[1]}.`]);
    },
  },
  {
    ordnen: (r) => {
      const h = r.pick([12, 24, 20, 30]);
      const teiler = [2, 3, 4, 5, 6, 8, 10, 12, 15].filter((t) => h % t === 0);
      const l = ziehe(
        r,
        (q) => [1, 2, 3, 4].map((i) => ((d) => [(i <= 2 ? -1 : 1) * q.int(1, d - 1), d] as const)(q.pick(teiler))),
        (x) => x.every(([n, d]) => ggt(n, d) === 1) && new Set(x.map(([n, d]) => (n * h) / d)).size === 4,
      ).sort(vergleiche);
      return {
        params: { brueche: l.map((b) => `${b[0]}:${b[1]}`) },
        text: 'Ordne die Brüche. Beginne mit dem kleinsten Bruch.',
        antwort: reihenfolge(l.map((b) => ['', fr(...b)] as const)),
        tipps: ['Die negativen Brüche sind kleiner als die positiven.', `Mache alle Brüche gleichnamig. Ein gemeinsamer Nenner ist ${h}.`],
        loesung: [['Gleichnamig machen:', l.map((b) => fr((b[0] * h) / b[1], h)).join(' < ')], ['Geordnet:', l.map((b) => fr(...b)).join(' < ')]],
      };
    },
    'negative-vergleichen': (r) => {
      const [x, y] = ziehe(r, (q) => [echt(q, 10), echt(q, 10)] as const, ([p, q]) => p[1] !== q[1] && kgn(p[1], q[1]) <= 60 && vergleiche(p, q) !== 0);
      const [a, b] = [[-x[0], x[1]], [-y[0], y[1]]] as const;
      const h = kgn(a[1], b[1]);
      return vergleichsaufgabe(a, b, ['Mache beide Brüche zuerst gleichnamig.', 'Von zwei negativen Zahlen ist diejenige kleiner, die auf der Zahlengeraden weiter links liegt.'], [['Gleichnamig machen:', `${kette(fr(...a), fr((a[0] * h) / a[1], h))}, \\quad ${kette(fr(...b), fr((b[0] * h) / b[1], h))}`], 'Beide Brüche sind negativ. Der Bruch mit dem größeren Betrag ist der kleinere.']);
    },
    'bruch-dazwischen': (r) => {
      const { a, b, m, falsch } = ziehe(
        r,
        (q) => {
          const [p, s] = [echt(q, 6), echt(q, 6)].sort(vergleiche) as [B, B];
          const kandidaten = waehle(q, [2, 3, 4, 5, 6, 7, 8, 9, 10, 12].flatMap((d) => Array.from({ length: d - 1 }, (_, i) => [i + 1, d] as const)).filter(([n, d]) => ggt(n, d) === 1), 40);
          return { a: p, b: s, m: kandidaten.find((x) => vergleiche(p, x) < 0 && vergleiche(x, s) < 0 && x[1] !== p[1] && x[1] !== s[1]), falsch: kandidaten.filter((x) => vergleiche(x, p) < 0 || vergleiche(x, s) > 0).slice(0, 3) };
        },
        (x) => x.m !== undefined && x.falsch.length === 3 && kgn(kgn(x.a[1], x.b[1]), x.m[1]) <= 120,
      );
      const h = kgn(kgn(a[1], b[1]), m![1]);
      return {
        params: { a: `${a[0]}:${a[1]}`, b: `${b[0]}:${b[1]}` },
        text: 'Welcher Bruch liegt auf der Zahlengeraden zwischen diesen beiden Brüchen? Wähle aus.',
        formel: `${fr(...a)} \\quad\\text{und}\\quad ${fr(...b)}`,
        antwort: waehleFormel(fr(...m!), falsch.map((x) => fr(...x))),
        tipps: ['Der gesuchte Bruch ist größer als der erste und kleiner als der zweite Bruch.', 'Vergleiche jeden Bruch mit beiden Grenzen. Mache dazu gleichnamig oder vergleiche mit einem Halben.'],
        loesung: [['Gleichnamig machen:', [a, m!, b].map((x) => fr((x[0] * h) / x[1], h)).join(' < ')], ['Dazwischen liegt also:', fr(...m!)]],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M06-GW-03 Rechnen mit gemischten Zahlen und negativen Brüchen (GW6-05, GW6-06, GW6-07)
// ---------------------------------------------------------------------------

/** Unechter Bruch zu einer gemischten Zahl mit Nenner d. */
const misch = (r: RandomSource, d: number, gMax: number): B => {
  const n = ziehe(r, (q) => q.int(1, d - 1), (x) => ggt(x, d) === 1);
  return [r.int(1, gMax) * d + n, d];
};
/** Ergebnis je nach Größe als gemischte Zahl, Bruch oder ganze Zahl. */
const ergebnisText = 'Gib das Ergebnis als gemischte Zahl an.';

export const M06_GW_03 = familie('M06-GW-03', LB1, 6, [
  {
    'gleicher-nenner': (r) => {
      const minus = r.bool();
      const d = r.int(3, 9);
      const [a, b] = ziehe(r, (q) => [misch(q, d, 6), misch(q, d, 4)] as const, ([x, y]) => istGemischt(plus(x, [minus ? -y[0] : y[0], d])) && x[0] > y[0]);
      const e = minus ? a[0] - b[0] : a[0] + b[0];
      const o = minus ? '-' : '+';
      return {
        params: { a: a[0], b: b[0], d, minus },
        text: `Berechne. ${ergebnisText}`,
        formel: `${gem(...a)} ${o} ${gem(...b)}`,
        antwort: gemischteZahl(e, d),
        tipps: ['Schreibe beide gemischten Zahlen als unechte Brüche.', 'Die Nenner sind schon gleich. Rechne mit den Zählern und wandle das Ergebnis wieder um.'],
        loesung: [['In unechte Brüche umwandeln:', `${gem(...a)} ${o} ${gem(...b)} = ${fr(...a)} ${o} ${fr(...b)}`], ['Zähler verrechnen:', `${fr(...a)} ${o} ${fr(...b)} = ${fr(e, d)}`], ['Als gemischte Zahl:', alsGemischt(e, d)]],
      };
    },
    'gemischt-und-bruch': (r) => {
      const [a, b] = ziehe(r, (q) => ((d) => [misch(q, d, 5), [q.int(1, d - 1), d] as const] as const)(q.int(3, 10)), ([x, y]) => ggt(y[0], y[1]) === 1 && istGemischt(plus(x, y)));
      const e = plus(a, b);
      const s = a[0] + b[0];
      return {
        params: { a: a[0], b: b[0], d: a[1] },
        text: `Berechne. ${ergebnisText}`,
        formel: `${gem(...a)} + ${fr(...b)}`,
        antwort: gemischteZahl(...e),
        tipps: ['Schreibe die gemischte Zahl als unechten Bruch.', 'Addiere die Zähler und wandle das Ergebnis in eine gemischte Zahl um.'],
        loesung: [['In einen unechten Bruch umwandeln:', `${gem(...a)} + ${fr(...b)} = ${fr(...a)} + ${fr(...b)}`], ['Zähler addieren und umwandeln:', alsGemischt(s, a[1])]],
      };
    },
  },
  {
    'verschiedene-nenner': (r) => {
      const minus = r.bool();
      const [a, b] = ziehe(
        r,
        (q) => [misch(q, q.pick([2, 3, 4, 5, 6, 8, 10]), 6), misch(q, q.pick([2, 3, 4, 5, 6, 8, 10]), 4)] as const,
        ([x, y]) => x[1] !== y[1] && kgn(x[1], y[1]) <= 30 && vergleiche(x, y) > 0 && istGemischt(plus(x, [minus ? -y[0] : y[0], y[1]])),
      );
      const h = kgn(a[1], b[1]);
      const [za, zb] = [(a[0] * h) / a[1], (b[0] * h) / b[1]];
      const e = minus ? za - zb : za + zb;
      const o = minus ? '-' : '+';
      return {
        params: { a: `${a[0]}:${a[1]}`, b: `${b[0]}:${b[1]}`, minus },
        text: `Berechne. ${ergebnisText}`,
        formel: `${gem(...a)} ${o} ${gem(...b)}`,
        antwort: gemischteZahl(e, h),
        tipps: ['Schreibe beide gemischten Zahlen als unechte Brüche.', `Mache die Brüche gleichnamig. Ein gemeinsamer Nenner ist ${h}.`],
        loesung: [['In unechte Brüche umwandeln:', `${gem(...a)} ${o} ${gem(...b)} = ${fr(...a)} ${o} ${fr(...b)}`], ['Gleichnamig machen und berechnen:', `${fr(za, h)} ${o} ${fr(zb, h)} = ${fr(e, h)}`], ['Als gemischte Zahl:', alsGemischt(e, h)]],
      };
    },
    'gemischt-mal-gemischt': (r) => {
      const [a, b] = ziehe(r, (q) => [misch(q, q.int(2, 6), 3), misch(q, q.int(2, 6), 3)] as const, ([x, y]) => istGemischt(mal(x, y)) && (ggt(x[0], y[1]) > 1 || ggt(y[0], x[1]) > 1) && x[0] * y[0] < 200);
      const e = mal(a, b);
      return {
        params: { a: `${a[0]}:${a[1]}`, b: `${b[0]}:${b[1]}` },
        text: `Berechne. ${ergebnisText}`,
        formel: `${gem(...a)} \\cdot ${gem(...b)}`,
        antwort: gemischteZahl(...e),
        tipps: ['Zum Multiplizieren müssen beide Zahlen als Brüche geschrieben sein.', 'Kürze vor dem Multiplizieren. Zähler mal Zähler, Nenner mal Nenner.'],
        loesung: [['In unechte Brüche umwandeln:', `${gem(...a)} \\cdot ${gem(...b)} = ${fr(...a)} \\cdot ${fr(...b)}`], ['Multiplizieren und vollständig kürzen:', `\\tfrac{${a[0]} \\cdot ${b[0]}}{${a[1]} \\cdot ${b[1]}} = ${bruchTex(...e)}`], ['Als gemischte Zahl:', `${bruchTex(...e)} = ${gem(...e)}`]],
      };
    },
    'gemischt-durch-bruch': (r) => {
      const [a, b] = ziehe(r, (q) => [misch(q, q.int(2, 6), 3), echt(q, 6)] as const, ([x, y]) => istGemischt(mal(x, [y[1], y[0]])) && x[0] * y[1] < 200 && y[0] > 1);
      const e = mal(a, [b[1], b[0]]);
      return {
        params: { a: `${a[0]}:${a[1]}`, b: `${b[0]}:${b[1]}` },
        text: `Berechne. ${ergebnisText}`,
        formel: `${gem(...a)} : ${fr(...b)}`,
        antwort: gemischteZahl(...e),
        tipps: ['Schreibe die gemischte Zahl als unechten Bruch.', 'Durch einen Bruch dividierst du, indem du mit seinem Kehrwert multiplizierst.'],
        loesung: [['In einen unechten Bruch umwandeln:', `${gem(...a)} : ${fr(...b)} = ${fr(...a)} : ${fr(...b)}`], ['Mit dem Kehrwert multiplizieren und kürzen:', `${fr(...a)} \\cdot ${fr(b[1], b[0])} = ${bruchTex(...e)}`], ['Als gemischte Zahl:', `${bruchTex(...e)} = ${gem(...e)}`]],
      };
    },
  },
  {
    'negative-brueche-mal': (r) => {
      const [va, vb] = r.pick([[-1, 1], [1, -1], [-1, -1]] as const);
      const [a, b] = ziehe(r, (q) => [echt(q, 12), echt(q, 12)] as const, ([x, y]) => (ggt(x[0], y[1]) > 1 || ggt(y[0], x[1]) > 1) && x[1] !== y[1]).map(([n, d], i) => [n * (i === 0 ? va : vb), d] as const) as [B, B];
      const e = mal(a, b);
      return {
        params: { a: `${a[0]}:${a[1]}`, b: `${b[0]}:${b[1]}` },
        text: 'Berechne. Gib das Ergebnis vollständig gekürzt an.',
        formel: `${klx(fr(...a))} \\cdot ${klx(fr(...b))}`,
        antwort: gekuerzterBruch(...e),
        tipps: ['Bestimme zuerst das Vorzeichen des Ergebnisses.', 'Gleiche Vorzeichen ergeben Plus, verschiedene Vorzeichen ergeben Minus. Kürze vor dem Multiplizieren.'],
        loesung: [`Die Vorzeichen sind ${va === vb ? 'gleich. Das Ergebnis ist positiv' : 'verschieden. Das Ergebnis ist negativ'}.`, ['Multiplizieren und vollständig kürzen:', `${va * vb < 0 ? '-' : ''}\\tfrac{${Math.abs(a[0])} \\cdot ${Math.abs(b[0])}}{${a[1]} \\cdot ${b[1]}} = ${bruchTex(...e)}`]],
      };
    },
    'negative-brueche-durch': (r) => {
      const [va, vb] = r.pick([[-1, 1], [1, -1], [-1, -1]] as const);
      const [a, b] = ziehe(r, (q) => [echt(q, 10), echt(q, 10)] as const, ([x, y]) => (ggt(x[0], y[0]) > 1 || ggt(x[1], y[1]) > 1) && kurz(mal(x, [y[1], y[0]]))[1] > 1);
      const e = kurz([a[0] * b[1] * va * vb, a[1] * b[0]]);
      const [A, C] = [fr(a[0] * va, a[1]), fr(b[0] * vb, b[1])];
      return {
        params: { a: `${a[0] * va}:${a[1]}`, b: `${b[0] * vb}:${b[1]}` },
        text: 'Berechne. Gib das Ergebnis als vollständig gekürzten Bruch an.',
        formel: `${klx(A)} : ${klx(C)}`,
        antwort: gekuerzterBruch(...e),
        tipps: ['Bestimme zuerst das Vorzeichen des Ergebnisses. Es gelten dieselben Regeln wie beim Multiplizieren.', 'Multipliziere dann mit dem Kehrwert des zweiten Bruchs.'],
        loesung: [`Die Vorzeichen sind ${va === vb ? 'gleich. Das Ergebnis ist positiv' : 'verschieden. Das Ergebnis ist negativ'}.`, ['Mit dem Kehrwert multiplizieren:', `${va * vb < 0 ? '-' : ''}${va * vb < 0 ? `(${fr(...a)} \\cdot ${fr(b[1], b[0])})` : `${fr(...a)} \\cdot ${fr(b[1], b[0])}`} = ${bruchTex(...e)}`]],
      };
    },
    'gemischt-negativ': (r) => {
      const teilen = r.bool();
      const [a, b] = ziehe(r, (q) => [misch(q, q.int(2, 5), 3), misch(q, q.int(2, 5), 2)] as const, ([x, y]) => istGemischt(mal(x, teilen ? [y[1], y[0]] : y)) && x[0] * Math.max(...y) < 200);
      const f: B = teilen ? [b[1], b[0]] : b;
      const e: B = [-a[0] * f[0], a[1] * f[1]];
      const o = teilen ? ':' : '\\cdot';
      return {
        params: { a: `${-a[0]}:${a[1]}`, b: `${b[0]}:${b[1]}`, teilen },
        text: `Berechne. ${ergebnisText}`,
        formel: `(${gem(-a[0], a[1])}) ${o} ${gem(...b)}`,
        antwort: gemischteZahl(...e),
        tipps: ['Das Minuszeichen gilt für die ganze gemischte Zahl. Wandle beide Zahlen in unechte Brüche um.', teilen ? 'Multipliziere mit dem Kehrwert. Bestimme das Vorzeichen des Ergebnisses.' : 'Multipliziere Zähler mit Zähler und Nenner mit Nenner. Bestimme das Vorzeichen des Ergebnisses.'],
        loesung: [['In unechte Brüche umwandeln:', `(${fr(-a[0], a[1])}) ${o} ${fr(...b)}`], [`${teilen ? 'Mit dem Kehrwert multiplizieren' : 'Multiplizieren'} und kürzen, das Ergebnis ist negativ:`, `-(${fr(...a)} \\cdot ${fr(...f)}) = ${bruchTex(...e)}`], ['Als gemischte Zahl:', `${bruchTex(...e)} = ${gem(...e)}`]],
      };
    },
    'sachaufgabe-gemischt': (r) => {
      const [a, n] = ziehe(r, (q) => [misch(q, q.pick([2, 3, 4, 5]), 3), q.int(3, 9)] as const, ([x, k]) => istGemischt([x[0] * k, x[1]]));
      const [was, einheit, stueck] = r.pick([['einen Kuchen', 'Becher Mehl', 'Kuchen'], ['ein Hochbeet', 'Säcke Erde', 'gleiche Hochbeete'], ['ein Trikot', 'Meter Stoff', 'gleiche Trikots']] as const);
      const e: B = [a[0] * n, a[1]];
      return {
        params: { a: `${a[0]}:${a[1]}`, n },
        text: `So viele ${einheit} braucht man für ${was}. Wie viele ${einheit} braucht man für ${n} ${stueck}? ${ergebnisText}`,
        formel: gem(...a),
        antwort: gemischteZahl(...e),
        tipps: ['Welche Rechenart passt, wenn dieselbe Menge mehrmals gebraucht wird?', 'Wandle die gemischte Zahl in einen unechten Bruch um. Multipliziere dann nur den Zähler.'],
        loesung: [['Rechnung aufstellen und umwandeln:', `${n} \\cdot ${gem(...a)} = ${n} \\cdot ${fr(...a)} = ${fr(...e)}`], ['Als gemischte Zahl:', alsGemischt(...e)]],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M06-GW-04 Anteile, Bruchteile und das Ganze (GW6-02, GW6-11)
// ---------------------------------------------------------------------------

const GROESSEN = [['Eine Strecke', 'km', 'der Strecke'], ['Ein Sack Kartoffeln', 'kg', 'des Sacks'], ['Ein Seil', 'm', 'des Seils'], ['Ein Geldbetrag', '€', 'des Betrags']] as const;

export const M06_GW_04 = familie('M06-GW-04', LB1, 6, [
  {
    'mehrere-ganze-verteilen': (r) => {
      const d = r.int(3, 12);
      const n = ziehe(r, (q) => q.int(2, d - 1), (x) => x < d);
      const [was, einzahl, ein] = r.pick([['Pizzen', 'einer Pizza', 'eine einzige Pizza'], ['Pfannkuchen', 'eines Pfannkuchens', 'ein einziger Pfannkuchen'], ['Melonen', 'einer Melone', 'eine einzige Melone'], ['Tafeln Schokolade', 'einer Tafel', 'eine einzige Tafel']] as const);
      return {
        params: { n, d },
        text: `${n} ${was} werden gerecht an ${d} Personen verteilt. Welchen Bruchteil ${einzahl} bekommt jede Person? Gib den Bruch vollständig gekürzt an.`,
        antwort: gekuerzterBruch(n, d),
        tipps: [`Überlege zuerst: Was bekommt jede Person, wenn nur ${ein} an ${d} Personen verteilt wird?`, 'Einen Quotienten kann man als Bruch schreiben.'],
        loesung: [['Als Quotient und als Bruch schreiben:', kette(`${n} : ${d}`, fr(n, d), bruchTex(n, d))]],
      };
    },
    'bruchteil-einer-groesse': (r) => {
      const [n, d] = echt(r, 10);
      const k = r.int(2, 12);
      const [, u] = r.pick(GROESSEN);
      return {
        params: { n, d, ganzes: d * k, einheit: u },
        text: `Berechne den angegebenen Bruchteil von ${d * k} ${u}.`,
        formel: `${fr(n, d)} \\text{ von } ${d * k}\\ \\text{${u}}`,
        antwort: zahl(n * k),
        tipps: ['Der Nenner gibt an, in wie viele gleiche Teile das Ganze geteilt wird.', 'Berechne zuerst einen Teil und dann die Anzahl der Teile, die der Zähler angibt.'],
        loesung: [['Ein Teil:', `${d * k}\\ \\text{${u}} : ${d} = ${k}\\ \\text{${u}}`], ...(n === 1 ? [] : [[`${n} Teile:`, `${n} \\cdot ${k}\\ \\text{${u}} = ${n * k}\\ \\text{${u}}`] as const])],
      };
    },
  },
  {
    'das-ganze-bestimmen': (r) => {
      const [n, d] = ziehe(r, (q) => echt(q, 10), ([x]) => x > 1);
      const k = r.int(3, 15);
      const [was, u] = r.pick(GROESSEN);
      return {
        params: { n, d, teil: n * k, einheit: u },
        text: `${was}: Der angegebene Bruchteil sind ${n * k} ${u}. Berechne das Ganze.`,
        formel: `${fr(n, d)} \\text{ des Ganzen} \\;\\widehat{=}\\; ${n * k}\\ \\text{${u}}`,
        antwort: zahl(d * k),
        tipps: [`Die ${n * k} ${u} bestehen aus ${n} gleich großen Teilen. Wie groß ist ein Teil?`, `Das Ganze besteht aus ${d} solchen Teilen.`],
        loesung: [['Ein Teil:', `${n * k}\\ \\text{${u}} : ${n} = ${k}\\ \\text{${u}}`], ['Das Ganze:', `${d} \\cdot ${k}\\ \\text{${u}} = ${d * k}\\ \\text{${u}}`]],
      };
    },
    'relativer-anteil': (r) => {
      const [n, d] = echt(r, 10);
      const k = r.int(2, 9);
      const [g, verb, was] = r.pick([['Elfmetern', 'wurden', 'verwandelt'], ['Jugendlichen', 'fahren', 'mit dem Rad zur Schule'], ['Losen', 'sind', 'Gewinne'], ['Freiwürfen', 'haben', 'getroffen']] as const);
      return {
        params: { teil: n * k, gesamt: d * k },
        text: `Von ${d * k} ${g} ${verb} ${n * k} ${was}. Wie groß ist die relative Häufigkeit? Gib sie als vollständig gekürzten Bruch an.`,
        antwort: gekuerzterBruch(n, d),
        tipps: ['Die relative Häufigkeit vergleicht die Anzahl der Treffer mit der Gesamtzahl.', 'Im Nenner steht die Gesamtzahl. Kürze danach vollständig.'],
        loesung: [['Anzahl durch Gesamtzahl dividieren:', `${n * k} : ${d * k} = ${fr(n * k, d * k)}`], [`Mit ${k} kürzen:`, `${fr(n * k, d * k)} = ${fr(n, d)}`]],
      };
    },
  },
  {
    'anteil-vom-anteil': (r) => {
      const [a, b, g] = ziehe(r, (q) => [echt(q, 6), echt(q, 6), q.int(2, 12) * 12] as const, ([x, y, w]) => (w * x[0]) % x[1] === 0 && (w * x[0] * y[0]) % (x[1] * y[1]) === 0);
      const teil = (g * a[0]) / a[1];
      const e = (teil * b[0]) / b[1];
      return {
        params: { a: `${a[0]}:${a[1]}`, b: `${b[0]}:${b[1]}`, g },
        text: `In einer Halle sind ${g} Personen. Der erste Bruch gibt den Anteil der Jugendlichen an, der zweite Bruch den Anteil dieser Jugendlichen, die Handball spielen. Wie viele Jugendliche spielen Handball?`,
        formel: `${fr(...a)} \\text{ Jugendliche}, \\quad \\text{davon } ${fr(...b)} \\text{ Handball}`,
        antwort: zahl(e),
        tipps: ['Berechne zuerst die Anzahl der Jugendlichen.', 'Der zweite Bruch bezieht sich nur auf die Jugendlichen, nicht auf alle Personen.'],
        loesung: [['Anzahl der Jugendlichen:', `${fr(...a)} \\cdot ${g} = ${teil}`], ['Davon spielen Handball:', `${fr(...b)} \\cdot ${teil} = ${e}`], `${e} Jugendliche spielen Handball.`],
      };
    },
    'ganzes-aus-dem-rest': (r) => {
      const [n, d] = ziehe(r, (q) => echt(q, 10), ([x, y]) => y - x > 1);
      const k = r.int(3, 14);
      const rest = (d - n) * k;
      return {
        params: { n, d, rest, einheit: '€' },
        text: `Lena gibt den angegebenen Bruchteil ihres Geldes aus. Danach hat sie noch ${rest} €. Wie viel Geld hatte sie am Anfang?`,
        formel: `${fr(n, d)} \\text{ ausgegeben}`,
        antwort: zahl(d * k),
        tipps: ['Welcher Bruchteil des Geldes ist übrig?', `Die ${rest} € gehören zum Rest, nicht zum ausgegebenen Teil.`],
        loesung: [['Übrig bleibt:', `1 - ${fr(n, d)} = ${fr(d - n, d)}`], ['Ein Teil:', `${rest}\\ \\text{€} : ${d - n} = ${k}\\ \\text{€}`], ['Das Ganze:', `${d} \\cdot ${k}\\ \\text{€} = ${d * k}\\ \\text{€}`], `Lena hatte am Anfang ${d * k} €.`],
      };
    },
    operatorkette: (r) => {
      const [a, b] = ziehe(r, (q) => [[q.int(2, 9), q.int(2, 9)] as const, [q.int(2, 9), q.int(2, 9)] as const] as const, ([x, y]) => ggt(...x) === 1 && ggt(...y) === 1 && kurz(mal(x, y))[1] > 1 && (ggt(x[0], y[1]) > 1 || ggt(y[0], x[1]) > 1));
      const e = kurz(mal(a, b));
      return {
        params: { a: `${a[0]}:${a[1]}`, b: `${b[0]}:${b[1]}` },
        text: `Eine Zahl wird mit ${a[0]} multipliziert und durch ${a[1]} dividiert. Das Ergebnis wird mit ${b[0]} multipliziert und durch ${b[1]} dividiert. Mit welchem Bruch kann man die Zahl stattdessen in einem Schritt multiplizieren? Gib ihn vollständig gekürzt an.`,
        antwort: gekuerzterBruch(...e),
        tipps: [`„Mal ${a[0]} und durch ${a[1]}“ kannst du mit einem einzigen Bruch schreiben.`, 'Zwei Brüche nacheinander anzuwenden bedeutet, sie zu multiplizieren.'],
        loesung: [['Beide Rechenanweisungen als Brüche schreiben:', `${fr(...a)} \\quad\\text{und}\\quad ${fr(...b)}`], ['Brüche multiplizieren und kürzen:', `${fr(...a)} \\cdot ${fr(...b)} = ${bruchTex(...e)}`]],
      };
    },
  },
]);

export const bruchGeneratoren = [M06_GW_01, M06_GW_02, M06_GW_03, M06_GW_04];
