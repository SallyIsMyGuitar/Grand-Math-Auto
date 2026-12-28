// GK-4 Herr Komma (Jgst. 6, LB 1 und LB 6): Stellenwerte, Bruch – Dezimalzahl – Prozent, periodische Dezimalzahlen, Runden,
// Rechnen mit Dezimalzahlen, Prozentrechnung mit Dezimalprozent, Zuordnungen. Fachlich abgenommen (GK-F1, CR-F1).
import type { RandomSource } from '../../random';
import type { GeoSkizzeFigure, TeilflaechenFigure, ZahlengeradeFigure } from '../../types';
import { bruchTex, dr, dt, dx, einheitTex, familie, felder, fr, gekuerzterBruch, gem, gemischteZahl, ggt, kette, klx, kommazahl, punkt, skizze, waehle, waehleBild, waehleFormel, waehleText, zahl, ziehe } from './bau';

const LB1 = 'RS-M6-LB1';
const LB6 = 'RS-M6-LB6';

/** Ziffer ohne 0. */
const zf = (r: RandomSource): number => r.int(1, 9);
const PZ = '\\,\\%';

// ---------------------------------------------------------------------------
// M06-GW-05 Stellenwerte von Dezimalzahlen (GW6-08)
// ---------------------------------------------------------------------------

const STELLEN = [
  { name: 'Zehntel', kurz: 'z', s: 1 },
  { name: 'Hundertstel', kurz: 'h', s: 2 },
  { name: 'Tausendstel', kurz: 't', s: 3 },
  { name: 'Zehntausendstel', kurz: 'zt', s: 4 },
] as const;
const STELLEN_TIPP = 'Hinter dem Komma stehen nacheinander die Zehntel (z), Hundertstel (h), Tausendstel (t) und Zehntausendstel (zt).';
/** „4 z 7 t“ mit schmalem Abstand. */
const inStellen = (teile: readonly (readonly [number, string])[]): string => teile.map(([n, k]) => `${n}\\,\\text{${k}}`).join('\\ ');

export const M06_GW_05 = familie('M06-GW-05', LB1, 6, [
  {
    'ziffer-an-der-stelle': (r) => {
      const ziffern = waehle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9], 5);
      const m = Number(ziffern.join(''));
      const st = r.pick(STELLEN);
      return {
        params: { zahl: dt(m, 4), stelle: st.kurz },
        text: `Welche Ziffer steht an der ${st.name}stelle (${st.kurz})?`,
        formel: dx(m, 4),
        antwort: zahl(ziffern[st.s]!),
        tipps: ['Zähle die Stellen vom Komma aus nach rechts.', STELLEN_TIPP],
        loesung: [['Die Zahl in Stellenwerte zerlegen:', `${dx(m, 4)} = ${inStellen([[ziffern[0]!, 'E'], ...STELLEN.map((x) => [ziffern[x.s]!, x.kurz] as const)])}`], `An der ${st.name}stelle steht die Ziffer ${ziffern[st.s]!}.`],
      };
    },
    'stellenwert-benennen': (r) => {
      const ziffern = waehle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9], 6);
      const m = Number(ziffern.join(''));
      const st = r.pick(STELLEN);
      const alle = ['Zehner', 'Einer', ...STELLEN.map((x) => x.name)];
      return {
        params: { zahl: dt(m, 4), ziffer: ziffern[st.s + 1]! },
        text: `Welchen Stellenwert hat die Ziffer ${ziffern[st.s + 1]!} in dieser Zahl? Wähle aus.`,
        formel: dx(m, 4),
        antwort: waehleText(st.name, [...waehle(r, alle.filter((x) => x !== st.name), 3)]),
        tipps: ['Gehe vom Komma aus Stelle für Stelle nach rechts.', 'Die erste Stelle hinter dem Komma sind die Zehntel. Jede weitere Stelle ist nur noch ein Zehntel der vorherigen wert.'],
        loesung: [['Die Zahl in Stellenwerte zerlegen:', `${dx(m, 4)} = ${inStellen([[ziffern[0]!, 'Z'], [ziffern[1]!, 'E'], ...STELLEN.map((x) => [ziffern[x.s + 1]!, x.kurz] as const)])}`], `Die Ziffer ${ziffern[st.s + 1]!} gibt die ${st.name} an.`],
      };
    },
  },
  {
    'aus-stellenwerten': (r) => {
      const [a, b] = waehle(r, STELLEN, 2).sort((x, y) => x.s - y.s) as [(typeof STELLEN)[number], (typeof STELLEN)[number]];
      const [e, p, q] = [r.int(0, 12), zf(r), zf(r)];
      const m = e * 10 ** b.s + p * 10 ** (b.s - a.s) + q;
      return {
        params: { e, p, q, a: a.kurz, b: b.kurz },
        text: 'Schreibe als Dezimalzahl.',
        formel: inStellen([...(e > 0 ? [[e, 'E'] as const] : []), [p, a.kurz], [q, b.kurz]]),
        antwort: kommazahl(dr(m, b.s)),
        tipps: [STELLEN_TIPP, 'Eine Stelle, die nicht genannt ist, bekommt die Ziffer 0.'],
        loesung: [['Als Summe schreiben:', `${e > 0 ? `${e} + ` : ''}${dx(p, a.s)} + ${dx(q, b.s)}`], ['Dezimalzahl:', dx(m, b.s)]],
      };
    },
    'zahlengerade-ablesen': (r) => {
      const s = r.int(1, 2);
      const start = r.int(1, 60);
      const p = ziehe(r, (q) => q.int(1, 19), (x) => x !== 10);
      const m = start * 10 + p;
      const figur: ZahlengeradeFigure = { kind: 'zahlengerade', teilstriche: 20, beschriftungen: [0, 1, 2].map((i) => ({ strich: 10 * i, text: dt(start + i, s, true) })), punkte: [{ strich: p, name: 'P' }] };
      return {
        params: { start, s, p },
        text: 'Lies die Dezimalzahl ab, die zum Punkt P gehört.',
        figur,
        antwort: kommazahl(dr(m, s + 1)),
        tipps: ['Wie groß ist der Abstand zwischen zwei beschrifteten Strichen? In wie viele Abschnitte ist er geteilt?', 'Schreibe die beschrifteten Zahlen mit einer weiteren Stelle, indem du eine 0 anhängst.'],
        loesung: [['Der Abstand der beschrifteten Striche ist in 10 Abschnitte geteilt. Ein Abschnitt entspricht:', `${dx(1, s)} : 10 = ${dx(1, s + 1)}`], ['P liegt bei:', `${dx(start * 10, s + 1, true)} + ${p} \\cdot ${dx(1, s + 1)} = ${dx(m, s + 1)}`]],
      };
    },
  },
  {
    entbuendeln: (r) => {
      const [a, b] = waehle(r, STELLEN, 2).sort((x, y) => x.s - y.s) as [(typeof STELLEN)[number], (typeof STELLEN)[number]];
      const [p, q] = [r.int(11, 39), zf(r)];
      const m = p * 10 ** (b.s - a.s) + q;
      return {
        params: { p, q, a: a.kurz, b: b.kurz },
        text: 'Schreibe als Dezimalzahl.',
        formel: inStellen([[p, a.kurz], [q, b.kurz]]),
        antwort: kommazahl(dr(m, b.s)),
        tipps: ['An jeder Stelle darf nur eine Ziffer stehen. Zehn Teile einer Stelle ergeben einen Teil der nächstgrößeren Stelle.', `Schreibe zuerst nur die ${p} ${a.name} als Dezimalzahl.`],
        loesung: [[`${p} ${a.name}:`, dx(p, a.s)], [`${q} ${b.name}:`, dx(q, b.s)], ['Addieren:', `${dx(p, a.s)} + ${dx(q, b.s)} = ${dx(m, b.s)}`]],
      };
    },
    'dezimalzahlen-ordnen': (r) => {
      const [e, p] = [r.int(0, 9), zf(r)];
      const [q, u] = ziehe(r, (x) => [zf(x), zf(x)] as const, ([x, y]) => x !== y);
      // e,0p · e,p0q · e,pq · e,p(q)u: gleiche Ziffern an verschiedenen Stellen
      const werte = ziehe(r, () => [[e * 100 + p, 2], [e * 1000 + p * 100 + q, 3], [e * 10 + p, 1], [e * 1000 + p * 100 + u * 10 + q, 3], [e * 100 + p * 10 + q, 2]] as const, () => true);
      const vier = waehle(r, werte, 4);
      const wert = ([m, s]: readonly [number, number]): number => m * 10 ** (3 - s);
      const sortiert = [...vier].sort((x, y) => wert(x) - wert(y));
      const [richtig, falsch] = [sortiert, [...sortiert].reverse()];
      const nachLaenge = [...sortiert].sort((x, y) => x[1] - y[1] || wert(x) - wert(y));
      const tausch = [sortiert[1]!, sortiert[0]!, sortiert[2]!, sortiert[3]!];
      const tausch2 = [sortiert[0]!, sortiert[1]!, sortiert[3]!, sortiert[2]!];
      const f = (l: readonly (readonly [number, number])[]): string => l.map(([m, s]) => dx(m, s)).join(' < ');
      return {
        params: { werte: sortiert.map(([m, s]) => dt(m, s)) },
        text: 'Welche Reihenfolge ist richtig? Wähle aus.',
        antwort: waehleFormel(f(richtig), [f(nachLaenge), f(tausch), f(tausch2), f(falsch)]),
        tipps: ['Die Anzahl der Stellen sagt nichts darüber aus, wie groß eine Dezimalzahl ist.', 'Hänge Endnullen an, bis alle Zahlen gleich viele Stellen hinter dem Komma haben.'],
        loesung: [['Mit gleich vielen Stellen hinter dem Komma:', sortiert.map((x) => dx(wert(x), 3, true)).join(' < ')], ['Also gilt:', f(richtig)]],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M06-GW-06 Bruch, Dezimalzahl und Prozent (GW6-09, 10, 12, 13, 16)
// ---------------------------------------------------------------------------

/** Wichtige Bruchteile: Zähler, Nenner, Prozent (in Zehntelprozent). */
const WICHTIG = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [1, 100], [1, 20], [1, 25], [1, 50]] as const;

export const M06_GW_06 = familie('M06-GW-06', LB1, 6, [
  {
    'wichtige-bruchteile': (r) => {
      const [n, d] = r.pick(WICHTIG);
      const h = (n * 100) / d;
      return {
        params: { n, d },
        text: 'Ergänze die Dezimalzahl und den Prozentsatz.',
        antwort: felder([`${fr(n, d)} =`, dr(h, 2), '=', h, '\\%']),
        tipps: ['Erweitere oder kürze den Bruch so, dass im Nenner 100 steht.', 'Hundertstel kannst du als Dezimalzahl mit zwei Stellen und als Prozent schreiben.'],
        loesung: [['Als Hundertstel schreiben:', kette(fr(n, d), fr(h, 100))], ['Als Dezimalzahl und in Prozent:', `${fr(h, 100)} = ${dx(h, 2)} = ${h}${PZ}`]],
      };
    },
    'stufenzahl-in-dezimalzahl': (r) => {
      const s = r.int(1, 4);
      const n = ziehe(r, (q) => q.int(1, 10 ** Math.min(s + 1, 4) - 1), (x) => x % 10 !== 0);
      return {
        params: { n, s },
        text: 'Schreibe den Bruch als Dezimalzahl.',
        formel: fr(n, 10 ** s),
        antwort: kommazahl(dr(n, s)),
        tipps: ['Wie viele Nullen hat der Nenner?', 'Bei einer Stufenzahl im Nenner gibt es hinter dem Komma so viele Stellen, wie der Nenner Nullen hat.'],
        loesung: [`Der Nenner hat ${s} ${s === 1 ? 'Null' : 'Nullen'}. Die Dezimalzahl hat also ${s} ${s === 1 ? 'Stelle' : 'Stellen'} hinter dem Komma.`, ['Also:', `${fr(n, 10 ** s)} = ${dx(n, s)}`]],
      };
    },
    'prozent-als-hundertstel': (r) => {
      const p = r.int(1, 99);
      return {
        params: { p },
        text: 'Schreibe als Dezimalzahl.',
        formel: `${p}${PZ}`,
        antwort: kommazahl(dr(p, 2)),
        tipps: ['Prozent bedeutet Hundertstel.', 'Schreibe zuerst einen Bruch mit dem Nenner 100.'],
        loesung: [['Als Hundertstel und als Dezimalzahl:', `${p}${PZ} = ${fr(p, 100)} = ${dx(p, 2)}`]],
      };
    },
  },
  {
    'dezimalzahl-in-bruch': (r) => {
      const [m, s] = ziehe(r, (q) => ((t) => [q.int(1, 10 ** t - 1), t] as const)(q.int(1, 3)), ([x, t]) => x % 10 !== 0 && ggt(x, 10 ** t) > 1);
      const g = ggt(m, 10 ** s);
      return {
        params: { m, s },
        text: 'Schreibe die Dezimalzahl als vollständig gekürzten Bruch.',
        formel: dx(m, s),
        antwort: gekuerzterBruch(m, 10 ** s),
        tipps: ['Lies die Stellenwerte ab: Welche Stelle steht ganz rechts?', `Schreibe einen Bruch mit dem Nenner ${10 ** s} und kürze ihn vollständig.`],
        loesung: [['Als Bruch schreiben:', `${dx(m, s)} = ${fr(m, 10 ** s)}`], [`Mit ${g} kürzen:`, `${fr(m, 10 ** s)} = ${bruchTex(m, 10 ** s)}`]],
      };
    },
    'bruch-erweitern-in-dezimalzahl': (r) => {
      const d = r.pick([4, 5, 8, 20, 25, 40, 50, 125]);
      const n = ziehe(r, (q) => q.int(1, 2 * d), (x) => ggt(x, d) === 1);
      const s = [1, 2, 3].find((x) => 10 ** x % d === 0)!;
      const k = 10 ** s / d;
      return {
        params: { n, d },
        text: 'Schreibe den Bruch als Dezimalzahl.',
        formel: fr(n, d),
        antwort: kommazahl(dr(n * k, s)),
        tipps: ['Erweitere so, dass im Nenner eine Stufenzahl steht (10, 100, 1000 …).', `Mit welcher Zahl musst du ${d} multiplizieren, um ${10 ** s} zu erhalten?`],
        loesung: [[`Mit ${k} erweitern:`, `${fr(n, d)} = ${fr(n * k, 10 ** s)}`], ['Als Dezimalzahl:', `${fr(n * k, 10 ** s)} = ${dx(n * k, s)}`]],
      };
    },
    'prozent-in-bruch': (r) => {
      const p = ziehe(r, (q) => q.int(2, 98), (x) => ggt(x, 100) > 1);
      return {
        params: { p },
        text: 'Schreibe als vollständig gekürzten Bruch.',
        formel: `${p}${PZ}`,
        antwort: gekuerzterBruch(p, 100),
        tipps: ['Prozent bedeutet Hundertstel.', 'Suche eine Zahl, durch die Zähler und Nenner teilbar sind, und kürze vollständig.'],
        loesung: [['Als Hundertstel schreiben:', `${p}${PZ} = ${fr(p, 100)}`], [`Mit ${ggt(p, 100)} kürzen:`, `${fr(p, 100)} = ${bruchTex(p, 100)}`]],
      };
    },
    'gefaerbter-anteil': (r) => {
      const [zeilen, spalten] = r.pick([[2, 5], [4, 5], [5, 5], [5, 10], [2, 10], [4, 10], [2, 4]] as const);
      const d = zeilen * spalten;
      const n = r.int(1, d - 1);
      const tausendstel = (n * 1000) / d;
      const figur: TeilflaechenFigure = { kind: 'teilflaechen-raster', zeilen, spalten, gefaerbt: Array.from({ length: n }, (_, i) => i) };
      return {
        params: { n, d },
        text: 'Welcher Anteil der Figur ist gefärbt? Gib ihn als Dezimalzahl und in Prozent an.',
        figur,
        antwort: felder([['Dezimalzahl:'], dr(tausendstel, 3)], [['Prozentsatz:'], dr(tausendstel, 1), '\\%']),
        tipps: ['Zähle die gefärbten Teile und alle Teile. Schreibe den Anteil zuerst als Bruch.', 'Erweitere oder kürze den Bruch so, dass im Nenner eine Stufenzahl steht.'],
        loesung: [`${n} von ${d} gleich großen Teilen ${n === 1 ? 'ist' : 'sind'} gefärbt.`, ['Als Bruch, Dezimalzahl und in Prozent:', `${kette(fr(n, d), bruchTex(n, d))} = ${dx(tausendstel, 3)} = ${dx(tausendstel, 1)}${PZ}`]],
      };
    },
  },
  {
    'mehr-als-hundert-prozent': (r) => {
      const p = ziehe(r, (q) => q.int(101, 480), (x) => x % 100 !== 0 && ggt(x, 100) > 1);
      return {
        params: { p },
        text: 'Schreibe als gemischte Zahl. Kürze den Bruch vollständig.',
        formel: `${p}${PZ}`,
        antwort: gemischteZahl(p, 100),
        tipps: ['100 % sind ein Ganzes. Mehr als 100 % sind also mehr als ein Ganzes.', 'Schreibe zuerst einen Bruch mit dem Nenner 100 und wandle ihn dann um.'],
        loesung: [['Als Hundertstel schreiben:', `${p}${PZ} = ${fr(p, 100)}`], ['Als gemischte Zahl schreiben und kürzen:', `${fr(p, 100)} = ${kette(`${Math.floor(p / 100)}${fr(p % 100, 100)}`, gem(p, 100))}`]],
      };
    },
    'dezimalzahl-in-gemischte-zahl': (r) => {
      const neg = r.bool();
      const [m, s] = ziehe(r, (q) => ((t) => [q.int(10 ** t + 1, 9 * 10 ** t), t] as const)(q.int(1, 3)), ([x, t]) => x % 10 !== 0 && ggt(x, 10 ** t) > 1);
      const v = neg ? -m : m;
      return {
        params: { m: v, s },
        text: 'Schreibe die Dezimalzahl als gemischte Zahl. Kürze den Bruch vollständig.',
        formel: dx(v, s),
        antwort: gemischteZahl(v, 10 ** s),
        tipps: ['Die Zahl vor dem Komma ist die ganze Zahl der gemischten Zahl.', 'Schreibe die Stellen hinter dem Komma als Bruch mit einer Stufenzahl im Nenner. Kürze danach.'],
        loesung: [['Stellen hinter dem Komma als Bruch:', `${dx(m % 10 ** s, s)} = ${kette(fr(m % 10 ** s, 10 ** s), bruchTex(m % 10 ** s, 10 ** s))}`], ['Als gemischte Zahl:', `${dx(v, s)} = ${gem(v, 10 ** s)}`]],
      };
    },
    'nicht-gleichwertig': (r) => {
      const [n, d] = r.pick([[1, 4], [3, 4], [2, 5], [3, 5], [1, 8], [3, 8], [5, 8], [7, 8], [1, 20], [3, 20], [7, 20], [1, 40], [3, 40], [9, 20]] as const);
      const t = (n * 1000) / d;
      const k = r.int(2, 5);
      const falsch = r.pick([dx(t * 10, 3), `${dx(t, 2)}${PZ}`, dx(n * 10 + (d % 10 === 0 ? d / 10 : d), 2)].filter((x) => x !== dx(t, 3) && x !== `${dx(t, 1)}${PZ}`));
      return {
        params: { n, d, falsch },
        text: 'Drei dieser Angaben haben denselben Wert. Welche Angabe gehört nicht dazu? Wähle aus.',
        antwort: waehleFormel(falsch, [fr(n * k, d * k), dx(t, 3), `${dx(t, 1)}${PZ}`]),
        tipps: ['Wandle alle Angaben in dieselbe Schreibweise um, zum Beispiel in Dezimalzahlen.', 'Kürze den Bruch zuerst. Für Prozentangaben gilt: Prozent bedeutet Hundertstel.'],
        loesung: [['Diese drei Angaben sind gleichwertig:', `${fr(n * k, d * k)} = ${fr(n, d)} = ${dx(t, 3)} = ${dx(t, 1)}${PZ}`], ['Nicht dazu gehört:', falsch]],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M06-GW-07 Periodische Dezimalzahlen (GW6-09, GW6-14)
// ---------------------------------------------------------------------------

/** Rein periodische Dezimalzahl 0,(Periode). */
const per = (p: number, laenge: number): string => `0{,}\\overline{${String(p).padStart(laenge, '0')}}`;
const neuner = (l: number): number => 10 ** l - 1;

export const M06_GW_07 = familie('M06-GW-07', LB1, 6, [
  {
    'schreibweise-mit-periode': (r) => {
      const l = r.int(1, 3);
      const p = ziehe(r, (q) => q.int(10 ** (l - 1), neuner(l) - 1), (x) => l === 1 || (l === 2 ? x % 11 !== 0 : x % 111 !== 0));
      const e = r.int(0, 9);
      const ziffern = String(p).repeat(4).slice(0, l === 1 ? 5 : l === 2 ? 6 : 9);
      const vorn = `${e}{,}`;
      const kurz = String(p);
      const falsch = l === 1 ? [`${vorn}${kurz}`, `${vorn}${kurz}\\overline{0}`, `\\overline{${e}{,}${kurz}}`] : [`${vorn}${kurz}`, `${vorn}${kurz.slice(0, -1)}\\overline{${kurz.slice(-1)}}`, `${vorn}${kurz}\\overline{0}`];
      return {
        params: { e, p, l },
        text: 'Die Ziffern wiederholen sich ohne Ende. Welche kurze Schreibweise ist richtig? Wähle aus.',
        formel: `${vorn}${ziffern}\\ldots`,
        antwort: waehleFormel(`${vorn}\\overline{${kurz}}`, falsch),
        tipps: ['Suche die kleinste Zifferngruppe, die sich immer wiederholt.', 'Der Periodenstrich steht genau über den Ziffern, die sich wiederholen.'],
        loesung: [`Es ${l === 1 ? `wiederholt sich die Ziffer ${kurz}` : `wiederholt sich die Zifferngruppe ${kurz}`}.`, ['Der Periodenstrich steht genau darüber:', `${vorn}${ziffern}\\ldots = ${vorn}\\overline{${kurz}}`]],
      };
    },
    'ziffer-in-der-periode': (r) => {
      const l = r.int(2, 3);
      const p = ziehe(r, (q) => q.int(10 ** (l - 1), neuner(l) - 1), (x) => new Set(String(x)).size === l);
      const stelle = r.int(l + 1, 9);
      const ziffer = Number(String(p)[(stelle - 1) % l]);
      return {
        params: { p, stelle },
        text: `Welche Ziffer steht an der ${stelle}. Stelle hinter dem Komma?`,
        formel: per(p, l),
        antwort: zahl(ziffer),
        tipps: ['Die Ziffern unter dem Strich wiederholen sich immer in derselben Reihenfolge.', `Schreibe die ersten ${stelle} Stellen hinter dem Komma auf.`],
        loesung: [['Ausgeschrieben:', `${per(p, l)} = 0{,}${String(p).repeat(5).slice(0, stelle)}\\ldots`], `An der ${stelle}. Stelle hinter dem Komma steht die Ziffer ${ziffer}.`],
      };
    },
  },
  {
    'durch-division': (r) => {
      const d = r.pick([3, 9, 11, 33]);
      const n = ziehe(r, (q) => q.int(1, d - 1), (x) => ggt(x, d) === 1);
      const l = d === 3 || d === 9 ? 1 : 2;
      const p = (n * neuner(l)) / d;
      const s = String(p).padStart(l, '0');
      const falsch = [`0{,}${s}`, l === 1 ? `0{,}0\\overline{${s}}` : `0{,}${s[0]!}\\overline{${s[1]!}}`, l === 1 ? `0{,}\\overline{${n === p ? `${n}0` : n}}` : `0{,}\\overline{${s[1]!}${s[0]!}}`, `0{,}0\\overline{${s}}`];
      return {
        params: { n, d },
        text: 'Wandle durch Dividieren in eine Dezimalzahl um. Welches Ergebnis ist richtig? Wähle aus.',
        formel: fr(n, d),
        antwort: waehleFormel(per(p, l), falsch),
        tipps: ['Dividiere den Zähler schriftlich durch den Nenner. Setze das Komma, wenn du die erste 0 anhängst.', 'Sobald ein Rest zum zweiten Mal auftritt, wiederholen sich die Ziffern.'],
        loesung: [['Schriftlich dividieren:', `${n} : ${d} = 0{,}${s.repeat(3)}\\ldots`], ['Die Reste wiederholen sich, also ist die Dezimalzahl periodisch:', `${fr(n, d)} = ${per(p, l)}`]],
      };
    },
    'endlich-oder-periodisch': (r) => {
      const endl = ziehe(r, (q) => ((d) => [q.int(1, d - 1), d] as const)(q.pick([4, 5, 8, 20, 25])), ([n, d]) => ggt(n, d) === 1);
      const peri = waehle(r, [3, 6, 9, 11, 12, 15], 3).map((d) => fr(ziehe(r, (q) => q.int(1, d - 1), (n) => ggt(n, d) === 1), d));
      const s = [1, 2, 3].find((x) => 10 ** x % endl[1] === 0)!;
      const k = 10 ** s / endl[1];
      return {
        params: { n: endl[0], d: endl[1] },
        text: 'Welcher Bruch lässt sich als endliche Dezimalzahl schreiben? Wähle aus.',
        antwort: waehleFormel(fr(...endl), peri),
        tipps: ['Eine endliche Dezimalzahl hört hinter dem Komma irgendwann auf. Eine periodische Dezimalzahl wiederholt sich ohne Ende.', 'Welcher Bruch lässt sich so erweitern, dass im Nenner eine Stufenzahl steht?'],
        loesung: [[`Dieser Bruch lässt sich mit ${k} auf eine Stufenzahl im Nenner erweitern:`, `${fr(...endl)} = ${fr(endl[0] * k, 10 ** s)} = ${dx(endl[0] * k, s)}`], 'Bei den anderen Brüchen ist das nicht möglich. Beim Dividieren wiederholen sich dort die Reste, es entsteht eine periodische Dezimalzahl.'],
      };
    },
  },
  {
    'periodisch-in-bruch': (r) => {
      const l = r.int(1, 3);
      const p = l === 1 ? r.int(1, 8) : l === 2 ? ziehe(r, (q) => q.int(1, 98), (x) => x % 11 !== 0) : r.int(1, 12);
      const n = neuner(l);
      return {
        params: { p, l },
        text: 'Schreibe die periodische Dezimalzahl als vollständig gekürzten Bruch.',
        formel: per(p, l),
        antwort: gekuerzterBruch(p, n),
        tipps: ['Wie viele Ziffern stehen unter dem Periodenstrich?', ['Im Nenner stehen so viele Neunen, wie die Periode Ziffern hat, zum Beispiel:', '0{,}\\overline{1} = \\tfrac{1}{9}, \\quad 0{,}\\overline{01} = \\tfrac{1}{99}']],
        loesung: [`Die Periode hat ${l} ${l === 1 ? 'Ziffer' : 'Ziffern'}. Der Nenner besteht also aus ${l} ${l === 1 ? 'Neun' : 'Neunen'}.`, ['Als Bruch schreiben und vollständig kürzen:', `${per(p, l)} = ${kette(fr(p, n), bruchTex(p, n))}`]],
      };
    },
    'periodisch-vergleichen': (r) => {
      const a = r.int(1, 8);
      const art = r.int(0, 2);
      // 0,a mit einer oder zwei Stellen gegen 0,a periodisch; auch umgekehrt mit aufgerundeter Endziffer
      const links = art === 0 ? `0{,}${a}` : art === 1 ? `0{,}${a}${a}` : `0{,}${a}${a + 1}`;
      const rechts = per(a, 1);
      const richtig = art === 2 ? '>' : '<';
      return {
        params: { a, art },
        text: 'Welches Zeichen gehört in das Kästchen, damit eine wahre Aussage entsteht? Wähle aus.',
        formel: `${links} \\;\\square\\; ${rechts}`,
        antwort: waehleFormel(richtig, ['<', '>', '='].filter((x) => x !== richtig)),
        tipps: ['Schreibe beide Zahlen mit drei Stellen hinter dem Komma auf.', 'Vergleiche dann Stelle für Stelle von links nach rechts.'],
        loesung: [['Beide Zahlen ausführlich schreiben:', `${links}${art === 0 ? '00' : '0'} \\quad\\text{und}\\quad 0{,}${a}${a}${a}\\ldots`], ['Der Vergleich Stelle für Stelle ergibt:', `${links} ${richtig} ${rechts}`]],
      };
    },
    'gemischt-periodisch-in-bruch': (r) => {
      const e = r.int(1, 6);
      const p = r.int(1, 8);
      return {
        params: { e, p },
        text: 'Schreibe die periodische Dezimalzahl als gemischte Zahl. Kürze den Bruch vollständig.',
        formel: `${e}{,}\\overline{${p}}`,
        antwort: gemischteZahl(9 * e + p, 9),
        tipps: ['Die Zahl vor dem Komma bleibt als ganze Zahl stehen.', ['Für den Rest hilft dir:', '0{,}\\overline{1} = \\tfrac{1}{9}']],
        loesung: [['Die Stellen hinter dem Komma als Bruch:', `${per(p, 1)} = ${kette(fr(p, 9), bruchTex(p, 9))}`], ['Als gemischte Zahl:', `${e}{,}\\overline{${p}} = ${gem(9 * e + p, 9)}`]],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M06-GW-08 Dezimalzahlen runden (GW6-15)
// ---------------------------------------------------------------------------

const RUND = [
  { s: 0, name: 'Einer', kurz: 'E' },
  { s: 1, name: 'Zehntel', kurz: 'z' },
  { s: 2, name: 'Hundertstel', kurz: 'h' },
] as const;
/** Runden dem Betrag nach (Ziffernregel): 0–4 abrunden, 5–9 aufrunden. */
const rund = (m: number, s: number, auf: number): number => {
  const f = 10 ** (s - auf);
  const b = Math.abs(m);
  return Math.sign(m) * (Math.floor(b / f) + (Math.floor((b % f) / (f / 10)) >= 5 ? 1 : 0));
};
const folgeziffer = (m: number, s: number, auf: number): number => Math.floor(Math.abs(m) / 10 ** (s - auf - 1)) % 10;
const NACHBAR = ['Zehntel', 'Hundertstel', 'Tausendstel'] as const;

const rundungsaufgabe = (m: number, s: number, ziel: (typeof RUND)[number]) => {
  const e = rund(m, s, ziel.s);
  const f = folgeziffer(m, s, ziel.s);
  return {
    params: { m, s, auf: ziel.kurz },
    text: `Runde auf ${ziel.name} (${ziel.kurz}).`,
    formel: dx(m, s),
    antwort: kommazahl(dr(e, ziel.s)),
    tipps: [`Suche die Stelle der ${ziel.name}. Entscheidend ist nur die Ziffer direkt rechts daneben.`, 'Bei 0, 1, 2, 3, 4 wird abgerundet, bei 5, 6, 7, 8, 9 wird aufgerundet.'],
    loesung: [`Rechts neben den ${ziel.name}n steht an der ${NACHBAR[ziel.s]!}stelle die Ziffer ${f}. Es wird ${f < 5 ? 'abgerundet' : 'aufgerundet'}.`, ['Gerundet:', `${dx(m, s)} \\approx ${dx(e, ziel.s, true)}`]],
  } as const;
};

export const M06_GW_08 = familie('M06-GW-08', LB1, 6, [
  {
    'auf-einer-oder-zehntel': (r) => {
      const ziel = r.pick([RUND[0], RUND[1]]);
      const s = ziel.s + r.int(1, 2);
      return rundungsaufgabe(ziehe(r, (q) => q.int(10 ** s, 60 * 10 ** s), (x) => x % 10 !== 0 && Math.floor(x / 10 ** (s - ziel.s)) % 10 !== 9), s, ziel);
    },
  },
  {
    'mit-uebertrag': (r) => {
      const ziel = r.pick([RUND[1], RUND[2]]);
      const s = 3 + (ziel.s === 2 ? r.int(0, 1) : 0);
      const m = ziehe(r, (q) => q.int(10 ** s, 30 * 10 ** s), (x) => x % 10 !== 0 && Math.floor(x / 10 ** (s - ziel.s)) % 10 === 9 && folgeziffer(x, s, ziel.s) >= 5);
      return rundungsaufgabe(m, s, ziel);
    },
    'negativ-runden': (r) => {
      const ziel = r.pick(RUND);
      return rundungsaufgabe(-ziehe(r, (q) => q.int(1001, 19999), (x) => x % 10 !== 0), 3, ziel);
    },
  },
  {
    'kleinste-zahl': (r) => {
      const n = r.int(11, 99);
      const kleinste = r.bool();
      const m = kleinste ? n * 10 - 5 : n * 10 + 4;
      return {
        params: { n, kleinste },
        text: `Eine Zahl hat genau zwei Stellen hinter dem Komma. Auf Zehntel (z) gerundet ergibt sie die angegebene Zahl. Bestimme die ${kleinste ? 'kleinste' : 'größte'} solche Zahl.`,
        formel: dx(n, 1, true),
        antwort: kommazahl(dr(m, 2)),
        tipps: ['Entscheidend ist die Ziffer an der Hundertstelstelle.', kleinste ? 'Kann man auch durch Aufrunden zu der Zahl kommen? Welche Ziffer an der Hundertstelstelle ist dann die kleinste?' : 'Bei welchen Ziffern an der Hundertstelstelle wird abgerundet? Welche davon ist die größte?'],
        loesung: [...(kleinste
          ? ([['Gehe von der gerundeten Zahl um ein Zehntel zurück:', `${dx(n, 1, true)} - 0{,}1 = ${dx(n - 1, 1, true)}`], 'Aufgerundet wird ab der Ziffer 5 an der Hundertstelstelle.'] as const)
          : ['Abgerundet wird bis zur Ziffer 4 an der Hundertstelstelle.']), ['Also:', `${dx(m, 2, true)} \\approx ${dx(n, 1, true)}`], ['Probe mit der Nachbarzahl:', `${dx(kleinste ? m - 1 : m + 1, 2, true)} \\approx ${dx(kleinste ? n - 1 : n + 1, 1, true)}`]],
      };
    },
    'falsch-gerundet': (r) => {
      const neu = (): { m: number; ziel: (typeof RUND)[number] } => ({ m: ziehe(r, (q) => q.pick([-1, 1]) * q.int(1001, 19999), (x) => x % 10 !== 0), ziel: r.pick([RUND[1], RUND[2]]) });
      const form = (m: number, e: number, s: number): string => `${dx(m, 3)} \\approx ${dx(e, s, true)}`;
      const l = [neu(), neu(), neu(), neu()];
      const f = l[0]!;
      const e = rund(f.m, 3, f.ziel.s);
      const daneben = folgeziffer(f.m, 3, f.ziel.s) >= 5 ? e - Math.sign(f.m) : e + Math.sign(f.m);
      return {
        params: { m: f.m, auf: f.ziel.kurz },
        text: 'Drei Zahlen sind richtig gerundet, eine ist falsch gerundet. Wähle die falsche Rundung aus.',
        antwort: waehleFormel(form(f.m, daneben, f.ziel.s), l.slice(1).map((x) => form(x.m, rund(x.m, 3, x.ziel.s), x.ziel.s))),
        tipps: ['An der gerundeten Zahl erkennst du, auf welche Stelle gerundet wurde.', 'Prüfe jeweils die Ziffer rechts neben dieser Stelle: Bei 0 bis 4 wird abgerundet, bei 5 bis 9 aufgerundet. Das gilt auch bei negativen Zahlen.'],
        loesung: [`Bei der falschen Rundung steht an der ${NACHBAR[f.ziel.s]!}stelle die Ziffer ${folgeziffer(f.m, 3, f.ziel.s)}. Es müsste ${folgeziffer(f.m, 3, f.ziel.s) < 5 ? 'abgerundet' : 'aufgerundet'} werden.`, ['Richtig wäre:', form(f.m, e, f.ziel.s)]],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M06-GW-09 Rechnen mit Dezimalzahlen (GW6-17, 18, 19)
// ---------------------------------------------------------------------------

/** Zufällige Dezimalzahl ohne Endnull. */
const dez = (r: RandomSource, von: number, bis: number): number => ziehe(r, (q) => q.int(von, bis), (x) => x % 10 !== 0);
const produktLoesung = (a: number, sa: number, b: number, sb: number): [string, string][] => [
  ['Ohne Komma multiplizieren:', `${Math.abs(a)} \\cdot ${Math.abs(b)} = ${Math.abs(a * b)}`],
  [`Beide Faktoren haben zusammen ${sa + sb} Stellen hinter dem Komma, das Produkt also auch:`, `${dx(a, sa)} \\cdot ${klx(dx(b, sb))} = ${kette(dx(a * b, sa + sb, true), dx(a * b, sa + sb))}`],
];
const quotient = (q: number, sq: number, b: number, sb: number) => {
  // Dividend = Quotient · Divisor, exakt
  const m = q * b;
  const s = sq + sb;
  return {
    params: { dividend: dt(m, s), divisor: dt(b, sb) },
    text: 'Berechne.',
    formel: `${dx(m, s)} : ${dx(b, sb)}`,
    antwort: kommazahl(dr(q, sq)),
    tipps: ['Verschiebe bei beiden Zahlen das Komma um gleich viele Stellen nach rechts, bis der Divisor eine ganze Zahl ist.', `Multipliziere beide Zahlen mit ${10 ** sb}. Der Wert des Quotienten ändert sich dadurch nicht.`],
    loesung: [[`Komma bei beiden Zahlen um ${sb} ${sb === 1 ? 'Stelle' : 'Stellen'} nach rechts verschieben:`, `${dx(m, s)} : ${dx(b, sb)} = ${dx(m, sq)} : ${b}`], ['Dividieren:', `${dx(m, sq)} : ${b} = ${dx(q, sq)}`]],
  } as const;
};

export const M06_GW_09 = familie('M06-GW-09', LB1, 6, [
  {
    'komma-unter-komma': (r) => {
      const s = r.int(1, 2);
      const minus = r.bool();
      const [a, b] = ziehe(r, (q) => [dez(q, 10 ** s + 1, 60 * 10 ** s), dez(q, 10 ** s + 1, 40 * 10 ** s)] as const, ([x, y]) => x > y);
      const e = minus ? a - b : a + b;
      const o = minus ? '-' : '+';
      return {
        params: { a, b, s, minus },
        text: 'Berechne.',
        formel: `${dx(a, s)} ${o} ${dx(b, s)}`,
        antwort: kommazahl(dr(e, s)),
        tipps: ['Schreibe die Zahlen so untereinander, dass Komma unter Komma steht.', `${minus ? 'Subtrahiere' : 'Addiere'} Stelle für Stelle von rechts nach links. Achte auf den Übertrag.`],
        loesung: [[`Komma unter Komma schreiben und ${minus ? 'subtrahieren' : 'addieren'}:`, `${dx(a, s)} ${o} ${dx(b, s)} = ${kette(dx(e, s, true), dx(e, s))}`]],
      };
    },
    'mal-durch-stufenzahl': (r) => {
      const s = r.int(1, 3);
      const m = dez(r, 11, 999);
      const k = r.int(1, 3);
      const mal = r.bool();
      const ziel: readonly [number, number] = mal ? (k >= s ? [m * 10 ** (k - s), 0] : [m, s - k]) : [m, s + k];
      return {
        params: { m, s, k, mal },
        text: 'Berechne.',
        formel: `${dx(m, s)} ${mal ? '\\cdot' : ':'} ${10 ** k}`,
        antwort: kommazahl(dr(...ziel)),
        tipps: ['Beim Multiplizieren oder Dividieren mit einer Stufenzahl verschiebt sich nur das Komma.', `Die Stufenzahl hat ${k} ${k === 1 ? 'Null' : 'Nullen'}. Überlege, ob das Ergebnis größer oder kleiner wird.`],
        loesung: [[`Das Komma um ${k} ${k === 1 ? 'Stelle' : 'Stellen'} nach ${mal ? 'rechts' : 'links'} verschieben:`, `${dx(m, s)} ${mal ? '\\cdot' : ':'} ${10 ** k} = ${dx(...ziel)}`]],
      };
    },
  },
  {
    'verschiedene-stellenzahl': (r) => {
      const minus = r.bool();
      const [sa, sb] = ziehe(r, (q) => [q.int(0, 2), q.int(1, 3)] as const, ([x, y]) => x !== y);
      const [a, b] = ziehe(r, (q) => [sa === 0 ? q.int(5, 40) : dez(q, 5 * 10 ** sa, 40 * 10 ** sa), dez(q, 11, 9 * 10 ** sb)] as const, ([x, y]) => x * 10 ** (3 - sa) > y * 10 ** (3 - sb));
      const s = Math.max(sa, sb);
      const [A, B] = [a * 10 ** (s - sa), b * 10 ** (s - sb)];
      const e = minus ? A - B : A + B;
      const o = minus ? '-' : '+';
      return {
        params: { a: dt(a, sa), b: dt(b, sb), minus },
        text: 'Berechne.',
        formel: `${dx(a, sa)} ${o} ${dx(b, sb)}`,
        antwort: kommazahl(dr(e, s)),
        tipps: ['Hänge Endnullen an, bis beide Zahlen gleich viele Stellen hinter dem Komma haben.', 'Schreibe Komma unter Komma und rechne Stelle für Stelle von rechts nach links.'],
        loesung: [['Endnullen anhängen:', `${dx(A, s, true)} ${o} ${dx(B, s, true)}`], ['Berechnen:', `${dx(A, s, true)} ${o} ${dx(B, s, true)} = ${kette(dx(e, s, true), dx(e, s))}`]],
      };
    },
    multiplizieren: (r) => {
      const [sa, sb] = [r.int(1, 2), r.int(1, 2)];
      const [a, b] = [dez(r, 2, 49), dez(r, 2, 19)];
      return {
        params: { a: dt(a, sa), b: dt(b, sb) },
        text: 'Berechne.',
        formel: `${dx(a, sa)} \\cdot ${dx(b, sb)}`,
        antwort: kommazahl(dr(a * b, sa + sb)),
        tipps: ['Multipliziere zuerst so, als gäbe es kein Komma.', 'Zähle die Stellen hinter dem Komma bei beiden Faktoren zusammen. So viele Stellen hat auch das Produkt.'],
        loesung: produktLoesung(a, sa, b, sb),
      };
    },
    'durch-dezimalzahl': (r) => {
      const sb = r.int(1, 2);
      return quotient(r.int(2, 60), 0, dez(r, 2, 12), sb);
    },
  },
  {
    'negative-dezimalzahlen': (r) => {
      const mal = r.bool();
      if (mal) {
        const [a, b] = [dez(r, 2, 29), dez(r, 2, 15)];
        const [va, vb] = r.pick([[-1, 1], [1, -1], [-1, -1]] as const);
        return {
          params: { a: dt(a * va, 1), b: dt(b * vb, 1), mal },
          text: 'Berechne.',
          formel: `${klx(dx(a * va, 1))} \\cdot ${klx(dx(b * vb, 1))}`,
          antwort: kommazahl(dr(a * b * va * vb, 2)),
          tipps: ['Bestimme zuerst das Vorzeichen des Produkts.', 'Multipliziere dann ohne Komma und zähle die Stellen hinter dem Komma bei beiden Faktoren zusammen.'],
          loesung: [`Die Vorzeichen sind ${va === vb ? 'gleich. Das Produkt ist positiv' : 'verschieden. Das Produkt ist negativ'}.`, ['Ohne Komma multiplizieren:', `${a} \\cdot ${b} = ${a * b}`], ['Zwei Stellen hinter dem Komma:', `${klx(dx(a * va, 1))} \\cdot ${klx(dx(b * vb, 1))} = ${dx(a * b * va * vb, 2)}`]],
        };
      }
      const [a, b] = ziehe(r, (q) => [dez(q, 11, 99), dez(q, 11, 99)] as const, ([x, y]) => x !== y);
      return {
        params: { a: dt(-a, 1), b: dt(b, 1), mal },
        text: 'Berechne.',
        formel: `${dx(-a, 1)} + ${dx(b, 1)}`,
        antwort: kommazahl(dr(b - a, 1)),
        tipps: ['Die Vorzeichen sind verschieden. Vergleiche die Beträge.', 'Subtrahiere den kleineren Betrag vom größeren. Das Ergebnis hat das Vorzeichen der Zahl mit dem größeren Betrag.'],
        loesung: [['Beträge subtrahieren:', `${dx(Math.max(a, b), 1)} - ${dx(Math.min(a, b), 1)} = ${dx(Math.abs(a - b), 1)}`], [`Den größeren Betrag hat die ${a > b ? 'negative' : 'positive'} Zahl:`, `${dx(-a, 1)} + ${dx(b, 1)} = ${dx(b - a, 1)}`]],
      };
    },
    'komma-setzen': (r) => {
      const [a, b] = [dez(r, 13, 89), dez(r, 13, 49)];
      const [sa, sb] = [r.int(1, 3), r.int(0, 2)];
      return {
        params: { a, b, sa, sb },
        text: 'Das erste Produkt ist schon berechnet. Bestimme damit den Wert des zweiten Produkts.',
        formel: `${a} \\cdot ${b} = ${a * b}, \\qquad ${dx(a, sa)} \\cdot ${dx(b, sb)} = \\;?`,
        antwort: kommazahl(dr(a * b, sa + sb)),
        tipps: ['Die Ziffernfolge ist bei beiden Produkten gleich. Nur das Komma steht an einer anderen Stelle.', 'Zähle die Stellen hinter dem Komma bei beiden Faktoren zusammen.'],
        loesung: [[`Zusammen ${sa + sb} ${sa + sb === 1 ? 'Stelle' : 'Stellen'} hinter dem Komma:`, `${dx(a, sa)} \\cdot ${dx(b, sb)} = ${kette(dx(a * b, sa + sb, true), dx(a * b, sa + sb))}`]],
      };
    },
    'quotient-mit-komma': (r) => quotient(dez(r, 11, 99), 1, dez(r, 2, 12), r.int(1, 2)),
    'sachaufgabe-abfuellen': (r) => {
      const [voll, u, was] = r.pick([[75, 'ℓ', 'Flaschen'], [25, 'kg', 'Beutel'], [15, 'kg', 'Dosen'], [35, 'ℓ', 'Becher'], [45, 'kg', 'Gläser']] as const);
      const n = r.int(12, 60);
      const inhalt = r.pick([[voll * n, 2]] as const);
      return {
        params: { voll: dt(voll, 2), n, einheit: null },
        text: `${dt(...inhalt)} ${u} werden abgefüllt. In ${was === 'Flaschen' ? 'jede Flasche' : was === 'Beutel' ? 'jeden Beutel' : was === 'Dosen' ? 'jede Dose' : was === 'Becher' ? 'jeden Becher' : 'jedes Glas'} kommen ${dt(voll, 2)} ${u}. Wie viele ${was} werden gefüllt?`,
        antwort: zahl(n),
        tipps: [`Wie oft passt der Inhalt eines Gefäßes in die ganze Menge?`, 'Verschiebe vor dem Dividieren bei beiden Zahlen das Komma um zwei Stellen nach rechts.'],
        loesung: [['Rechnung:', `${dx(...inhalt)} : ${dx(voll, 2)} = ${voll * n} : ${voll} = ${n}`], `Es werden ${n} ${was} gefüllt.`],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M06-GW-10 Prozentrechnung mit Dezimalprozent (GW6-51, 54, 55)
// ---------------------------------------------------------------------------

/** Prozentsatz in Zehntelprozent. */
const pz = (zp: number): string => `${dx(zp, 1)}${PZ}`;
const pzText = (zp: number): string => `${dt(zp, 1)} %`;
const KONTEXT = [
  { u: '€', gw: 'Preis', satz: (p: string, g: string) => `Der Preis beträgt ${g}. Davon werden ${p} Rabatt gegeben.`, frage: 'Wie viel Euro beträgt der Rabatt?' },
  { u: 'kg', gw: 'Masse', satz: (p: string, g: string) => `Eine Lieferung wiegt ${g}. Davon sind ${p} Verpackung.`, frage: 'Wie viel Kilogramm wiegt die Verpackung?' },
  { u: 'ℓ', gw: 'Menge', satz: (p: string, g: string) => `In einem Fass sind ${g} Apfelschorle. Davon sind ${p} Apfelsaft.`, frage: 'Wie viel Liter Apfelsaft sind das?' },
] as const;

export const M06_GW_10 = familie('M06-GW-10', LB6, 6, [
  {
    'dezimalprozent-in-dezimalzahl': (r) => {
      const p = dez(r, 5, 499);
      return {
        params: { p },
        text: 'Schreibe als Dezimalzahl.',
        formel: pz(p),
        antwort: kommazahl(dr(p, 3)),
        tipps: ['Prozent bedeutet Hundertstel. Du musst also durch 100 dividieren.', 'Beim Dividieren durch 100 verschiebt sich das Komma um zwei Stellen nach links.'],
        loesung: [['Durch 100 dividieren:', `${pz(p)} = ${dx(p, 1)} : 100 = ${dx(p, 3)}`]],
      };
    },
    'dezimalzahl-in-prozent': (r) => {
      const p = ziehe(r, (q) => q.int(3, 1500), (x) => x % 10 !== 0);
      return {
        params: { p, ziel: '%' },
        text: 'Schreibe in Prozent.',
        formel: dx(p, 3),
        antwort: kommazahl(dr(p, 1)),
        tipps: ['Prozent bedeutet Hundertstel. Wie viele Hundertstel sind es?', 'Multipliziere mit 100. Das Komma verschiebt sich um zwei Stellen nach rechts.'],
        loesung: [['Mit 100 multiplizieren:', `${dx(p, 3)} \\cdot 100 = ${dx(p, 1)}`], ['Also:', `${dx(p, 3)} = ${pz(p)}`]],
      };
    },
  },
  {
    'prozentwert-dezimalprozent': (r) => {
      const k = r.pick(KONTEXT);
      const [p, g] = ziehe(r, (q) => [q.pick([5, 15, 25, 35, 45, 75, 125, 375]), q.int(2, 40) * 20] as const, ([x, y]) => (x * y) % 100 === 0);
      const w = (p * g) / 100; // in Zehnteln
      return {
        params: { p, g, einheit: k.u },
        text: `${k.satz(pzText(p), `${g} ${k.u}`)} ${k.frage}`,
        antwort: kommazahl(dr(w, 1)),
        tipps: ['Welche Angabe entspricht 100 %? Das ist der Grundwert.', 'Berechne zuerst 1 % und multipliziere dann mit der Zahl vor dem Prozentzeichen.'],
        loesung: [['Grundwert:', `100${PZ} \\;\\widehat{=}\\; ${g}${einheitTex(k.u)}`], ['1 % berechnen:', `1${PZ} \\;\\widehat{=}\\; ${g}${einheitTex(k.u)} : 100 = ${dx(g, 2)}${einheitTex(k.u)}`], [`${pzText(p)} berechnen:`, `${dx(p, 1)} \\cdot ${dx(g, 2)}${einheitTex(k.u)} = ${dx(w, 1)}${einheitTex(k.u)}`]],
      };
    },
    'prozentsatz-berechnen': (r) => {
      const [g, p] = ziehe(r, (q) => [q.pick([20, 25, 40, 50, 80, 120, 200, 250, 400]), q.int(1, 190) * 5] as const, ([x, y]) => (x * y) % 1000 === 0 && y < 1000);
      const w = (g * p) / 1000;
      const [mehrzahl, satz] = r.pick([['Losen', 'sind Gewinne'], ['Rädern', 'haben ein defektes Licht'], ['Büchern', 'sind ausgeliehen'], ['Plätzen', 'sind besetzt']] as const);
      return {
        params: { w, g, ziel: '%' },
        text: `${w} von ${g} ${mehrzahl} ${w === 1 ? satz.replace('sind Gewinne', 'ist ein Gewinn').replace('haben', 'hat').replace('sind', 'ist') : satz}. Wie viel Prozent sind das?`,
        antwort: kommazahl(dr(p, 1)),
        tipps: ['Der Prozentsatz gibt den Anteil am Ganzen an. Schreibe den Anteil zuerst als Bruch.', 'Wandle den Bruch in eine Dezimalzahl um und schreibe sie in Prozent.'],
        loesung: [['Anteil als Bruch und Dezimalzahl:', `${fr(w, g)} = ${w} : ${g} = ${dx(p, 3)}`], ['In Prozent:', `${dx(p, 3)} = ${pz(p)}`]],
      };
    },
  },
  {
    'grundwert-dezimalprozent': (r) => {
      const [p, w] = ziehe(r, (q) => [q.pick([5, 15, 25, 35, 45, 75, 125, 225]), q.int(2, 60)] as const, ([x, y]) => (y * 1000) % x === 0 && (y * 1000) / x <= 4000);
      const g = (w * 1000) / p;
      const [was, frage, u] = r.pick([['eines Preises', 'Wie hoch ist der Preis?', '€'], ['einer Strecke', 'Wie lang ist die ganze Strecke?', 'km'], ['einer Ernte', 'Wie groß ist die ganze Ernte?', 'kg']] as const);
      return {
        params: { p, w, einheit: u },
        text: `${pzText(p)} ${was} sind ${w} ${u}. ${frage}`,
        antwort: zahl(g),
        tipps: ['Gesucht ist der Grundwert, also der Wert für 100 %.', 'Berechne 1 %, indem du durch die Zahl vor dem Prozentzeichen dividierst. Verschiebe dabei das Komma.'],
        loesung: [[`Gegeben:`, `${pz(p)} \\;\\widehat{=}\\; ${w}\\ \\text{${u}}`], ['Durch 1 % auf 100 % schließen:', `${w}\\ \\text{${u}} : ${dx(p, 1)} \\cdot 100 = ${w * 1000}\\ \\text{${u}} : ${p}`], ['Grundwert:', `100${PZ} \\;\\widehat{=}\\; ${g}\\ \\text{${u}}`]],
      };
    },
    'prozentsatz-ueber-hundert': (r) => {
      const [g, p] = ziehe(r, (q) => [q.pick([40, 50, 80, 120, 160, 200, 240, 280]), q.int(205, 340) * 5] as const, ([x, y]) => (x * y) % 1000 === 0 && y % 1000 !== 0);
      const w = (g * p) / 1000;
      return {
        params: { w, g, ziel: '%' },
        text: `Zum ersten Schulfest kamen ${g} Gäste, zum zweiten Schulfest ${w} Gäste. Wie viel Prozent der ersten Besucherzahl sind das?`,
        antwort: kommazahl(dr(p, 1)),
        tipps: ['Die erste Besucherzahl ist der Grundwert und entspricht 100 %.', 'Es kamen mehr Gäste als beim ersten Mal. Der Prozentsatz ist deshalb größer als 100 %.'],
        loesung: [['Prozentwert durch Grundwert dividieren:', `${w} : ${g} = ${dx(p, 3)}`], ['In Prozent:', `${dx(p, 3)} = ${pz(p)}`]],
      };
    },
    'gesucht-bestimmen': (r) => {
      const [p, g] = ziehe(r, (q) => [q.pick([25, 75, 125, 150, 225, 375]), q.int(2, 50) * 40] as const, ([x, y]) => (x * y) % 1000 === 0);
      const w = (p * g) / 1000;
      const gesucht = r.int(0, 2);
      const [name, u] = [['Prozentwert', 'Prozentsatz', 'Grundwert'][gesucht]!, 'kg'];
      return {
        params: { p, g, w, gesucht, ziel: gesucht === 1 ? '%' : u },
        text: `Berechne den ${name}.`,
        formel: [`\\text{Grundwert } ${g}\\ \\text{kg}, \\quad \\text{Prozentsatz } ${pz(p)}`, `\\text{Prozentwert } ${w}\\ \\text{kg}, \\quad \\text{Grundwert } ${g}\\ \\text{kg}`, `\\text{Prozentwert } ${w}\\ \\text{kg}, \\quad \\text{Prozentsatz } ${pz(p)}`][gesucht]!,
        antwort: gesucht === 1 ? kommazahl(dr(p, 1)) : zahl(gesucht === 0 ? w : g),
        tipps: ['Der Grundwert entspricht 100 %. Der Prozentwert ist der Teil davon, der zum Prozentsatz gehört.', gesucht === 1 ? 'Schreibe den Anteil des Prozentwerts am Grundwert als Bruch.' : 'Bestimme zuerst, wie viel 1 % ist.'],
        loesung:
          gesucht === 0
            ? [['1 % berechnen:', `${g}\\ \\text{kg} : 100 = ${dx(g, 2)}\\ \\text{kg}`], ['Prozentwert:', `${dx(p, 1)} \\cdot ${dx(g, 2)}\\ \\text{kg} = ${w}\\ \\text{kg}`]]
            : gesucht === 1
              ? [['Anteil berechnen:', `${w} : ${g} = ${dx(p, 3)}`], ['Prozentsatz:', `${dx(p, 3)} = ${pz(p)}`]]
              : [['Durch 1 % auf 100 % schließen:', `${w}\\ \\text{kg} : ${dx(p, 1)} \\cdot 100 = ${w * 1000}\\ \\text{kg} : ${p}`], ['Grundwert:', `${w * 1000}\\ \\text{kg} : ${p} = ${g}\\ \\text{kg}`]],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M06-GW-11 Zuordnungen in Text, Tabelle und Graph, Verhältnisgleichungen (GW6-45, GW6-49)
// ---------------------------------------------------------------------------

/** Skizze eines Zeit-Höhe-Graphen ohne Werte: Achsen „Zeit“ (nach rechts) und „Höhe“ (nach oben), Streckenzug aus Stützpunkten. */
function verlauf(punkte: readonly (readonly [number, number])[]): GeoSkizzeFigure {
  // Klein gezeichnet, damit die Achsenbeschriftung auch als Antwortbild lesbar bleibt.
  const k = 0.5;
  const p = punkte.map(([x, y], i) => punkt(`P${i}`, x * k, y * k, false));
  return skizze({
    punkte: [punkt('O', 0, 0, false), punkt('X', 7 * k, 0, false), punkt('Y', 0, 5.4 * k, false), ...p],
    linien: [
      { von: 'O', bis: 'X', art: 'strecke', name: null, stil: 'normal', pfeil: true },
      { von: 'O', bis: 'Y', art: 'strecke', name: null, stil: 'normal', pfeil: true },
      ...p.slice(1).map((q, i) => ({ von: p[i]!.name, bis: q.name, art: 'strecke' as const, name: null, stil: 'markiert' as const })),
    ],
    streckenText: [{ von: 'O', bis: 'X', text: 'Zeit' }, { von: 'Y', bis: 'O', text: 'Höhe' }],
  });
}
const VERLAUF = {
  steigtGleich: verlauf([[0, 0], [6, 5]]),
  ersteSchnell: verlauf([[0, 0], [1.6, 3], [6, 5]]),
  ersteLangsam: verlauf([[0, 0], [4.4, 2], [6, 5]]),
  pause: verlauf([[0, 0], [2, 2.5], [4, 2.5], [6, 5]]),
  sinkt: verlauf([[0, 5], [6, 0]]),
  leeren: verlauf([[0, 0], [2.5, 5], [4, 5], [6, 0]]),
  mitteLangsam: verlauf([[0, 0], [1, 1.8], [5, 3.2], [6, 5]]),
  mitteSchnell: verlauf([[0, 0], [2.3, 1.2], [3.7, 3.8], [6, 5]]),
} as const;
type VerlaufName = keyof typeof VERLAUF;
/** Gefäße mit deutlich breiten und schmalen Teilen; jedem gehört genau ein Graph der Füllhöhe. */
const GEFAESSE: readonly { readonly form: string; readonly name: VerlaufName; readonly graph: string }[] = [
  { form: 'unten breit und oben schmal', name: 'ersteLangsam', graph: 'zuerst flach und dann steil' },
  { form: 'unten schmal und oben breit', name: 'ersteSchnell', graph: 'zuerst steil und dann flach' },
  { form: 'überall gleich breit', name: 'steigtGleich', graph: 'überall gleich steil' },
  { form: 'unten und oben schmal, in der Mitte breit', name: 'mitteLangsam', graph: 'zuerst steil, dann flach und wieder steil' },
  { form: 'unten und oben breit, in der Mitte schmal', name: 'mitteSchnell', graph: 'zuerst flach, dann steil und wieder flach' },
];

const NAMEN_STAFFEL = [['Kopien', 'Cent', [[1, 20], [21, 15], [101, 10]]], ['Anhänger', 'Cent', [[1, 80], [11, 60], [51, 50]]], ['Aufkleber', 'Cent', [[1, 50], [21, 40], [51, 30]]], ['Postkarten', 'Cent', [[1, 90], [11, 70], [31, 60]]]] as const;
const staffelFigur = (s: (typeof NAMEN_STAFFEL)[number]) => ({
  kind: 'tabelle' as const,
  spalten: [`Anzahl der ${s[0]}`, 'Preis je Stück'],
  zeilen: s[2].map(([ab, preis], i) => [i < 2 ? `${ab} bis ${s[2][i + 1]![0] - 1}` : `ab ${ab}`, `${preis} Cent`]),
});
const staffelPreis = (s: (typeof NAMEN_STAFFEL)[number], n: number): number => [...s[2]].reverse().find(([ab]) => n >= ab)![1];

export const M06_GW_11 = familie('M06-GW-11', LB6, 6, [
  {
    'fuellgraph-einfach': (r) => {
      const faelle: readonly { text: string; hoehe?: string; name: VerlaufName; falsch: readonly VerlaufName[]; grund: string }[] = [
        { text: 'Ein quaderförmiges Aquarium wird gleichmäßig mit Wasser gefüllt.', name: 'steigtGleich', falsch: ['pause', 'sinkt', 'ersteSchnell'], grund: 'Das Aquarium ist überall gleich breit. Die Höhe nimmt in gleichen Zeiten immer um gleich viel zu.' },
        { text: 'Ein quaderförmiges Becken wird gefüllt. Zwischendurch wird das Wasser eine Zeit lang abgestellt.', name: 'pause', falsch: ['steigtGleich', 'ersteLangsam', 'leeren'], grund: 'Solange kein Wasser zuläuft, bleibt die Höhe gleich. Dort verläuft der Graph waagrecht.' },
        { text: 'Aus einem vollen quaderförmigen Becken läuft das Wasser gleichmäßig ab.', name: 'sinkt', falsch: ['steigtGleich', 'leeren', 'pause'], grund: 'Die Höhe ist am Anfang am größten und nimmt gleichmäßig bis auf 0 ab.' },
        { text: 'Eine Badewanne mit senkrechten Wänden wird gefüllt. Eine Zeit lang bleibt das Wasser stehen, dann läuft es ab.', name: 'leeren', falsch: ['pause', 'sinkt', 'steigtGleich'], grund: 'Die Höhe nimmt zuerst zu, bleibt dann gleich und nimmt zuletzt bis auf 0 ab.' },
        { text: 'Eine quaderförmige Wanne wird zuerst mit einem dünnen und dann mit einem kräftigen Wasserstrahl gefüllt.', name: 'ersteLangsam', falsch: ['ersteSchnell', 'steigtGleich', 'pause'], grund: 'Beim dünnen Strahl steigt das Wasser langsam, der Graph ist dort flach. Beim kräftigen Strahl steigt es schneller, der Graph wird steiler.' },
        { text: 'Eine quaderförmige Wanne wird zuerst mit einem kräftigen und dann mit einem dünnen Wasserstrahl gefüllt.', name: 'ersteSchnell', falsch: ['ersteLangsam', 'steigtGleich', 'pause'], grund: 'Beim kräftigen Strahl steigt das Wasser schnell, der Graph ist dort steil. Beim dünnen Strahl steigt es langsamer, der Graph wird flacher.' },
        { text: 'Eine Kerze brennt gleichmäßig ganz ab.', hoehe: 'der Kerze', name: 'sinkt', falsch: ['steigtGleich', 'leeren', 'pause'], grund: 'Die Kerze ist am Anfang am höchsten. Ihre Höhe nimmt gleichmäßig bis auf 0 ab.' },
        { text: 'Ein Aufzug fährt gleichmäßig nach oben, hält eine Zeit lang an und fährt dann weiter nach oben.', hoehe: 'des Aufzugs', name: 'pause', falsch: ['steigtGleich', 'ersteSchnell', 'leeren'], grund: 'Solange der Aufzug hält, bleibt die Höhe gleich. Dort verläuft der Graph waagrecht.' },
        { text: 'Ein Heißluftballon steigt vom Boden auf, bleibt eine Zeit lang gleich hoch und sinkt dann wieder bis zum Boden.', hoehe: 'des Ballons', name: 'leeren', falsch: ['pause', 'sinkt', 'steigtGleich'], grund: 'Die Höhe nimmt zuerst zu, bleibt dann gleich und nimmt zuletzt bis auf 0 ab.' },
        { text: 'Eine Drohne startet am Boden und steigt immer gleich schnell nach oben.', hoehe: 'der Drohne', name: 'steigtGleich', falsch: ['ersteSchnell', 'pause', 'sinkt'], grund: 'Die Höhe nimmt in gleichen Zeiten immer um gleich viel zu.' },
      ];
      const i = r.int(0, faelle.length - 1);
      const f = faelle[i]!;
      const hoehe = f.hoehe ?? 'des Wassers';
      return {
        params: { fall: i, verlauf: f.name },
        text: `${f.text} Welcher Graph zeigt, wie sich die Höhe ${hoehe} mit der Zeit ändert? Wähle aus.`,
        antwort: waehleBild(VERLAUF[f.name], f.falsch.map((x) => VERLAUF[x])),
        tipps: [`Nach rechts ist die Zeit aufgetragen, nach oben die Höhe ${hoehe}. Wie groß ist die Höhe am Anfang?`, 'Überlege für jeden Abschnitt: Nimmt die Höhe zu, bleibt sie gleich oder nimmt sie ab?'],
        loesung: [f.grund],
      };
    },
    preisstaffel: (r) => {
      const s = r.pick(NAMEN_STAFFEL);
      const n = r.int(2, 9) * 10 + r.pick([0, 0, 5]);
      const p = staffelPreis(s, n);
      const cent = n * p;
      return {
        params: { was: s[0], n, einheit: '€' },
        text: `Der Preis je Stück richtet sich nach der Anzahl. Er gilt dann für alle Stücke. Wie viel Euro kosten ${n} ${s[0]}?`,
        figur: staffelFigur(s),
        antwort: kommazahl(dr(cent, 2)),
        tipps: ['Suche zuerst die Zeile der Tabelle, in die die Anzahl gehört.', 'Multipliziere den Preis je Stück mit der Anzahl. Wandle zum Schluss Cent in Euro um.'],
        loesung: [`Für ${n} ${s[0]} gilt der Preis ${p} Cent je Stück.`, ['Gesamtpreis:', `${n} \\cdot ${p}\\ \\text{Cent} = ${cent}\\ \\text{Cent} = ${dx(cent, 2, true)}\\ \\text{€}`]],
      };
    },
  },
  {
    'fuellgraph-gefaess': (r) => {
      const i = r.int(0, GEFAESSE.length - 1);
      const g = GEFAESSE[i]!;
      const rest = waehle(r, GEFAESSE.filter((x) => x !== g), 3);
      // Darstellungswechsel in beide Richtungen: vom Gefäß zum Graphen oder vom Graphen zum Gefäß.
      const umkehr = r.bool();
      const tipps = ['In jeder Sekunde läuft gleich viel Wasser in das Gefäß.', 'Steigt das Wasser in einem breiten oder in einem schmalen Teil schneller?'] as const;
      const loesung = [...(g.name === 'steigtGleich' ? ['In einem überall gleich breiten Gefäß steigt das Wasser immer gleich schnell.'] : ['In einem breiten Teil steigt das Wasser langsam. Der Graph ist dort flach.', 'In einem schmalen Teil steigt das Wasser schnell. Der Graph ist dort steil.']), umkehr ? `Der Graph ist ${g.graph}. Das Gefäß ist also ${g.form}.` : `Der Graph ist also ${g.graph}.`];
      return umkehr
        ? {
            params: { gefaess: i, umkehr },
            text: 'Ein Gefäß wird gleichmäßig mit Wasser gefüllt. Der Graph zeigt, wie sich die Höhe des Wassers mit der Zeit ändert. Welche Form hat das Gefäß? Wähle aus.',
            figur: VERLAUF[g.name],
            antwort: waehleText(g.form, rest.map((x) => x.form)),
            tipps,
            loesung,
          }
        : {
            params: { gefaess: i, umkehr },
            text: `Ein Gefäß ist ${g.form}. Es wird gleichmäßig mit Wasser gefüllt. Welcher Graph zeigt, wie sich die Höhe des Wassers mit der Zeit ändert? Wähle aus.`,
            antwort: waehleBild(VERLAUF[g.name], rest.map((x) => VERLAUF[x.name])),
            tipps,
            loesung,
          };
    },
    'verhaeltnisgleichung-aufstellen': (r) => {
      const [a, b] = ziehe(r, (q) => [q.int(2, 9), q.int(2, 9)] as const, ([x, y]) => x !== y && ggt(x, y) === 1);
      const k = r.int(2, 9);
      const [t1, t2, u] = r.pick([['Apfelsaft', 'Wasser', 'ℓ'], ['Zement', 'Sand', 'kg'], ['blaue Farbe', 'gelbe Farbe', 'ℓ']] as const);
      return {
        params: { a, b, k },
        text: `${t1[0]!.toUpperCase()}${t1.slice(1)} und ${t2} werden im Verhältnis ${a} zu ${b} gemischt. Es sind ${b * k} ${u} ${t2} vorhanden. Ergänze die Verhältnisgleichung für die gesuchte Menge x (${t1}) und die Lösung.`,
        antwort: felder(['x :', b * k, '=', a, ':', b], ['x =', a * k]),
        tipps: [`Auf beiden Seiten muss dieselbe Reihenfolge stehen: zuerst ${t1}, dann ${t2}.`, `Mit welcher Zahl wurde ${b} multipliziert, um ${b * k} zu erhalten?`],
        loesung: [['Verhältnisgleichung:', `x : ${b * k} = ${a} : ${b}`], ['Nach x auflösen:', `x = ${b * k} \\cdot ${fr(a, b)} = ${a * k}`], `Man braucht ${a * k} ${u} ${t1}.`],
      };
    },
    'tabelle-deuten': (r) => {
      const n = ziehe(r, (q) => [q.int(18, 24), q.int(18, 26), q.int(15, 24), q.int(18, 26), q.int(12, 20)], (l) => new Set(l).size === 5);
      const tage = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag'];
      const [i, j] = waehle(r, [0, 1, 2, 3, 4], 2).sort((x, y) => n[y]! - n[x]!) as [number, number];
      return {
        params: { n, i, j },
        text: `Die Tabelle ordnet jedem Wochentag die Anzahl der verkauften Brezen zu. Wie viele Brezen wurden am ${tage[i]} mehr verkauft als am ${tage[j]}?`,
        figur: { kind: 'tabelle', spalten: ['Wochentag', 'verkaufte Brezen'], zeilen: tage.map((t, k) => [t, String(n[k])]) },
        antwort: zahl(n[i]! - n[j]!),
        tipps: ['Suche in der Tabelle die beiden Wochentage.', '„Wie viele mehr“ fragt nach der Differenz.'],
        loesung: [['Differenz der beiden Anzahlen:', `${n[i]} - ${n[j]} = ${n[i]! - n[j]!}`]],
      };
    },
  },
  {
    'preisstaffel-vergleich': (r) => {
      const s = r.pick(NAMEN_STAFFEL);
      const grenze = s[2][1]![0];
      const n = grenze - r.int(1, 3);
      const [alt, neu] = [n * s[2][0]![1], grenze * s[2][1]![1]];
      const d = Math.abs(alt - neu);
      return {
        params: { was: s[0], n, grenze, einheit: 'Cent' },
        text: `Der Preis je Stück gilt für alle Stücke. Berechne, um wie viel Cent sich die Gesamtpreise für ${n} und für ${grenze} ${s[0]} unterscheiden.`,
        figur: staffelFigur(s),
        antwort: zahl(d),
        tipps: ['Berechne beide Gesamtpreise getrennt.', 'Achte darauf, dass für die beiden Anzahlen verschiedene Zeilen der Tabelle gelten.'],
        loesung: [[`${n} ${s[0]}:`, `${n} \\cdot ${s[2][0]![1]}\\ \\text{Cent} = ${alt}\\ \\text{Cent}`], [`${grenze} ${s[0]}:`, `${grenze} \\cdot ${s[2][1]![1]}\\ \\text{Cent} = ${neu}\\ \\text{Cent}`], ['Unterschied:', `${Math.max(alt, neu)}\\ \\text{Cent} - ${Math.min(alt, neu)}\\ \\text{Cent} = ${d}\\ \\text{Cent}`], ...(alt > neu ? [`Die größere Anzahl ist hier sogar billiger.`] : [])],
      };
    },
    'verhaeltnisgleichung-dezimal': (r) => {
      const [a, b] = ziehe(r, (q) => [q.int(2, 9), q.int(2, 9)] as const, ([x, y]) => x !== y && ggt(x, y) === 1);
      const k = ziehe(r, (q) => q.int(11, 45), (x) => x % 10 !== 0);
      const links = r.bool();
      return {
        params: { a, b, k, links },
        text: 'Löse die Verhältnisgleichung nach x auf. Gib x als Zahl an.',
        formel: links ? `x : ${dx(b * k, 1)} = ${a} : ${b}` : `${dx(a * k, 1)} : x = ${a} : ${b}`,
        antwort: kommazahl(dr((links ? a : b) * k, 1)),
        tipps: ['Beide Quotienten haben denselben Wert. Vergleiche die Glieder, die an derselben Stelle stehen.', links ? `Mit welcher Zahl muss man ${b} multiplizieren, um ${dt(b * k, 1)} zu erhalten?` : `Mit welcher Zahl muss man ${a} multiplizieren, um ${dt(a * k, 1)} zu erhalten?`],
        loesung: [['Gemeinsamen Faktor bestimmen:', links ? `${dx(b * k, 1)} : ${b} = ${dx(k, 1)}` : `${dx(a * k, 1)} : ${a} = ${dx(k, 1)}`], ['Damit x berechnen:', `x = ${links ? a : b} \\cdot ${dx(k, 1)} = ${dx((links ? a : b) * k, 1)}`]],
      };
    },
    'mischung-gesamtmenge': (r) => {
      const [a, b] = ziehe(r, (q) => [q.int(1, 5), q.int(2, 7)] as const, ([x, y]) => x < y && ggt(x, y) === 1);
      const k = r.int(2, 12);
      return {
        params: { a, b, gesamt: (a + b) * k, einheit: 'ℓ' },
        text: `Apfelsaft und Wasser werden im Verhältnis ${a} zu ${b} gemischt. Es sollen ${(a + b) * k} ℓ Apfelschorle entstehen. Wie viel Liter Apfelsaft braucht man?`,
        antwort: zahl(a * k),
        tipps: ['Aus wie vielen gleichen Teilen besteht die ganze Apfelschorle?', 'Stelle eine Verhältnisgleichung mit Apfelsaft und Gesamtmenge auf.'],
        loesung: [['Teile zusammen:', `${a} + ${b} = ${a + b}`], ['Verhältnisgleichung (Apfelsaft zur Gesamtmenge):', `x : ${(a + b) * k} = ${a} : ${a + b}`], ['Lösung:', `x = ${(a + b) * k} \\cdot ${fr(a, a + b)} = ${a * k}`], `Man braucht ${a * k} ℓ Apfelsaft.`],
      };
    },
  },
]);

export const dezimalGeneratoren = [M06_GW_05, M06_GW_06, M06_GW_07, M06_GW_08, M06_GW_09, M06_GW_10, M06_GW_11];
