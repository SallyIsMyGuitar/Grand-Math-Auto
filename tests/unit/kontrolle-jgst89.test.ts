// Unabhängige mathematische Kontrolle der Familien der Jahrgangsstufen 8 und 9.
// Jede Regel rechnet das Ergebnis aus dem Text, der Formel oder der Abbildung neu aus, nie aus der Musterantwort oder den Parametern.
import { HOCHZAHL, K, TERM, abstand, belegung, bis, br, diff, durch, einheit, erfuellt, fehlerzeile, ganz, glatt, gleich, gleicheMenge, gleichwertig, istPrim, klar, kleiner, kontrolliere, kreuz, linie, loeseLinear, loeseSystem, loesungszeile, luecken, mal, menge, minus, nah, num, opt, optTerm, paar, paareAus, pkt, plus, rechenzeilen, seiten, spalte, summeVon, system, tafel, umfang, urteil, wText, wert, winkel, wortZahl, wurzel, xWert, zahlenAus, zeileOpt } from './kontrolle-werkzeug';
import type { W, P, Regel, Regeln, Ausnahmen } from './kontrolle-werkzeug';
import type { BaumKnoten } from '../../src/math/types';


/** Seiten a, b, c und Winkel α, β, γ aus „a = 5 cm“ bzw. „α = 40°“ in Text und Formel. */
const stuecke = (k: K): Record<string, number> => Object.fromEntries([...klar(`${k.p} ${k.f}`.replace(/\\alpha/g, 'α').replace(/\\beta/g, 'β').replace(/\\gamma/g, 'γ')).matchAll(/([abcαβγ]) = (\d+(?:,\d+)?)/g)].map((m) => [m[1]!, num(wert(m[2]!))]));
const GEGENWINKEL: Record<string, string> = { a: 'α', b: 'β', c: 'γ' };
/** Kongruenzsatz zu drei Stücken; SsW nur, wenn der Winkel der längeren Seite gegenüberliegt. */
function kongruenzsatz(teile: readonly string[], seiten0: Record<string, number> = {}): string {
  const s = teile.filter((x) => 'abc'.includes(x));
  const w0 = teile.filter((x) => 'αβγ'.includes(x));
  if (s.length === 3) return 'SSS';
  if (s.length === 1 && w0.length === 2) return 'WSW';
  if (s.length === 2 && w0.length === 1) {
    const gegen = Object.keys(GEGENWINKEL).find((x) => GEGENWINKEL[x] === w0[0])!;
    if (!s.includes(gegen)) return 'SWS';
    const andere = s.find((x) => x !== gegen)!;
    const laenger = seiten0[gegen] !== undefined && seiten0[gegen]! > seiten0[andere]!;
    return laenger ? 'SsW' : 'mehrdeutig';
  }
  return 'keiner';
}
/** Anzahl nicht kongruenter Dreiecke zu drei Maßen, durch Rechnung und nicht über den Satz bestimmt. */
function dreieckszahl(s: Record<string, number>): number {
  const [sn, wn] = [Object.keys(s).filter((x) => 'abc'.includes(x)), Object.keys(s).filter((x) => 'αβγ'.includes(x))];
  const sin = (g: number): number => Math.sin((g * Math.PI) / 180);
  if (sn.length + wn.length !== 3) throw new Error('nicht drei Stücke');
  if (sn.length === 3) { const [x, y, z] = sn.map((n) => s[n]!).sort((p, q) => p - q) as [number, number, number]; return x + y > z ? 1 : 0; }
  if (sn.length === 0) return wn.reduce((x, n) => x + s[n]!, 0) === 180 ? Infinity : 0;
  if (sn.length === 1) return wn.reduce((x, n) => x + s[n]!, 0) < 180 ? 1 : 0;
  const gegen = sn.find((n) => GEGENWINKEL[n] === wn[0]);
  if (!gegen) return s[wn[0]!]! < 180 ? 1 : 0;
  const [p, q, w0] = [s[gegen]!, s[sn.find((n) => n !== gegen)!]!, s[wn[0]!]!]; // Sinussatz: sin(zweiter Winkel) = q · sin(w0) / p
  const v = (q * sin(w0)) / p;
  if (v > 1 + 1e-9) return 0;
  const x = (Math.asin(Math.min(1, v)) * 180) / Math.PI;
  return new Set([x, 180 - x].filter((g) => w0 + g < 180 - 1e-6).map((g) => g.toFixed(6))).size;
}
const messe = (s: string): Record<string, number> => Object.fromEntries([...griechisch(klar(s)).matchAll(/([abcαβγ]) = (\d+(?:,\d+)?)/g)].map((m) => [m[1]!, num(wert(m[2]!))]));
const satzZu = (k: K): string => { const s = messe(k.f); if (dreieckszahl(s) !== 1) throw new Error(`${dreieckszahl(s)} Dreiecke zu diesen Maßen`); return kongruenzsatz(Object.keys(s), s); };
/** Ecken des Quaders ABCDEFGH: AB auf der Schrägbildachse, BC nach hinten, E über A. */
const QUADERECKE: Record<string, readonly [number, number, number]> = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1] };
const nachHinten = (kante: string): boolean => { const [p, q] = [...kante].map((e) => QUADERECKE[e]!) ; const d = p!.map((x, i) => Math.abs(x - q![i]!)); if (d.reduce((x, y) => x + y, 0) !== 1) throw new Error(`${kante} ist keine Kante`); return d[1] === 1; };
/** Anzahl der günstigen Ergebnisse durch Aufzählen der Ergebnismenge. */
const guenstige = (k: K): number => {
  const e = k.m(/„(.+?)“/)[0]!;
  if (/^Eine Münze wird zweimal/.test(k.p)) { const om = ['KK', 'KZ', 'ZK', 'ZZ']; if (/Mindestens einmal fällt Zahl/.test(e)) return om.filter((x) => x.includes('Z')).length; if (/Zuerst fällt Kopf, dann Zahl/.test(e)) return om.filter((x) => x === 'KZ').length; throw new Error(`Ereignis unbekannt: ${e}`); }
  if (/^Zwei verschiedenfarbige Würfel/.test(k.p)) { const n = Number(/^Die Augensumme ist (\d+)\.$/.exec(e)![1]); return bis(1, 6).flatMap((x) => bis(1, 6).map((y) => x + y)).filter((x) => x === n).length; }
  if (/^Aus den Buchstaben/.test(k.p)) { const om = k.m(/Buchstaben (.+?) wird/)[0]!.split(', '); const m = /^Es wird das ([A-Z]) gezogen/.exec(e); if (!m && !/ein Vokal/.test(e)) throw new Error(`Ereignis unbekannt: ${e}`); return om.filter((x) => (m ? x === m[1] : 'AEIOU'.includes(x))).length; }
  const om = /^Ein Würfel wird einmal/.test(k.p) ? bis(1, 6) : bis(1, Number(k.m(/(?:Karten|Kugeln|Feldern) 1 bis (\d+)/)[0]));
  const teiler = /ein Teiler von (\d+)/.exec(e);
  return om.filter(teiler ? (x) => Number(teiler[1]) % x === 0 : ereignis(e)).length;
};
const KREISTEIL: [RegExp, string][] = [
  [/^Alle Punkte, die vom Mittelpunkt genau den Abstand r/, 'Kreislinie'], [/^Der Punkt, der von allen Punkten der Kreislinie gleich weit/, 'Mittelpunkt'], [/^Der Teil der Kreislinie zwischen zwei Punkten/, 'Kreisbogen'], [/^Der Winkel, den zwei Radien/, 'Mittelpunktswinkel'],
  [/^Die Fläche zwischen einer Sehne und/, 'Kreissegment'], [/^Die Fläche zwischen zwei Radien und/, 'Kreissektor'], [/^Die Fläche zwischen zwei verschieden großen Kreisen mit demselben Mittelpunkt/, 'Kreisring'], [/^Die Strecke vom Mittelpunkt zu/, 'Radius'],
  [/^Die Strecke zwischen zwei Punkten der Kreislinie/, 'Sehne'], [/^Die längste Strecke zwischen zwei Punkten/, 'Durchmesser'], [/^Eine Gerade, .* in zwei Punkten schneidet/, 'Sekante'], [/^Eine Gerade, .* genau einen Punkt gemeinsam/, 'Tangente'], [/^Eine Gerade, .* keinen Punkt gemeinsam/, 'Passante'],
];
const griechisch = (s: string): string => s.replace(/\\alpha/g, 'α').replace(/\\beta/g, 'β').replace(/\\gamma/g, 'γ').replace(/\\delta/g, 'δ');
const teileAus = (s: string): string[] => griechisch(s).split(',').map((x) => x.trim());
const KONSTR_SCHRITT = (s: string): string => (/^Zeichne die Strecke AB/.test(s) ? 'AB' : /Kreis um A mit dem Radius b/.test(s) ? 'b' : /Kreis um B mit dem Radius a/.test(s) ? 'a' : /in A den Winkel α/.test(s) ? 'α' : /in B den Winkel β/.test(s) ? 'β' : /Schnittpunkt/.test(s) ? 'C' : '?');
/** Scheitelform eines quadratischen Terms aus drei Einsetzungen: [a, Stelle, Extremwert]. */
const scheitel = (f: string): { a: W; x: W; y: W } => {
  const [m, n, p] = [-1, 0, 1].map((x) => wert(f, { x })) as [W, W, W];
  const a = durch(minus(plus(m, p), mal(br(2), n)), br(2));
  const b = durch(minus(p, m), br(2));
  if (num(a) === 0 || !gleichwertig(f, `(${wText(a)})\\cdot x^2+(${wText(b)})\\cdot x+(${wText(n)})`)) throw new Error('nicht quadratisch');
  const x = durch(mal(br(-1), b), mal(br(2), a));
  return { a, x, y: wert(f, { x }) };
};
/** Zähler und Nenner jeder Seite einer Bruchgleichung. */
const bruchseiten = (f: string): [string, string][] => seiten(f).map((s) => { const m = /^\s*(-?)\s*\\frac\{(.*)\}\{(.*)\}\s*$/.exec(s); return m ? [`${m[1]}(${m[2]})`, m[3]!] : [s, '1']; });
const loeseBruch = (f: string): W | null => {
  const [[a, b], [c, d]] = bruchseiten(f) as [[string, string], [string, string]];
  const x = loeseLinear(b === d ? `${a}=${c}` : `(${a})\\cdot(${d})=(${c})\\cdot(${b})`) as W;
  return num(wert(b, { x })) === 0 || num(wert(d, { x })) === 0 ? null : x;
};
/** Nullstellen der linearen Nenner einer Formel. */
const luecken0 = (f: string): W[] => { const n = [...f.matchAll(/\\frac\{[^{}]*\}\{([^{}]*)\}/g)].map((m) => m[1]!).filter((x) => /x/.test(x)).map((x) => loeseLinear(`${x}=0`) as W); return n.filter((x, i) => n.findIndex((y) => gleich(x, y)) === i); };
const D_OPT: Regel = opt((o, k) => gleicheMenge(/\\\{/.test(o) ? menge(o)! : [], luecken0(k.f)));
/** Lösungsmenge als Liste, „ℚ“ für allgemeingültige Gleichungen. */
const lMenge = (o: string): W[] | 'alle' => { const r = o.replace(/^L = /, ''); return /mathbb|ℚ/.test(r) ? 'alle' : menge(r)!; };
const L_OPT = (loese: (k: K) => W | null | 'alle'): Regel => opt((o, k) => { const [x, l] = [loese(k), lMenge(o)]; if (x === 'alle' || l === 'alle') return x === l; return gleicheMenge(l, x === null ? [] : [x]); });
const gleichungAus = (k: K): string => k.f.split(/, *\\quad/)[0]!;
const xLoesung: Regel = (k) => loeseLinear(gleichungAus(k)) as W;
/** Text „a: 1/4“ eines Baumknotens. */
const knoten = (k: K): BaumKnoten[] => { const f = k.t.figure; if (f?.kind !== 'baumdiagramm') throw new Error('kein Baum'); return [...f.aeste]; };
const ast = (n: readonly BaumKnoten[], name: string): BaumKnoten => { const x = n.filter((y) => y.text.split(':')[0]!.trim() === name); if (x.length !== 1) throw new Error(`Ast ${name}`); return x[0]!; };
const astwert = (n: BaumKnoten): W | null => { const s = n.text.split(':')[1]?.trim(); return !s || s === '?' ? null : wert(s); };
/** Wert eines Astes, notfalls aus dem Geschwisterast ergänzt (Summe = ganzes). */
const ergaenzt = (geschwister: readonly BaumKnoten[], name: string, ganzes: W): W => { const w0 = astwert(ast(geschwister, name)); const rest = geschwister.filter((x) => x.text.split(':')[0]!.trim() !== name).map(astwert); if (w0) { if (rest.every((x) => x !== null) && !gleich(plus(w0, summeVon(rest as W[])), ganzes)) throw new Error('Äste passen nicht zusammen'); return w0; } if (rest.some((x) => x === null)) throw new Error('Baum unbestimmt'); return minus(ganzes, summeVon(rest as W[])); };
/** Zeile und Spalte einer Vierfeldertafel nach ihren Namen. */
const tafelfeld = (k: K, zeile: string, sp: string): number => { const t = k.tabelle; return tafel(t.zeilen as string[][])[t.zeilen.findIndex((z) => z[0] === zeile)]![t.spalten.indexOf(sp) - 1]!; };
const ereignis = (e: string): ((x: number) => boolean) => { const n = Number(/\d+/.exec(e)?.[0]); return /Primzahl/.test(e) ? istPrim : /ungerade/.test(e) ? (x) => x % 2 === 1 : /gerade/.test(e) ? (x) => x % 2 === 0 : /durch \d+ teilbar/.test(e) ? (x) => x % n === 0 : /höchstens/.test(e) ? (x) => x <= n : /mindestens/.test(e) ? (x) => x >= n : /größer als/.test(e) ? (x) => x > n : /kleiner als/.test(e) ? (x) => x < n : /(?:die|der) \d+/.test(e) ? (x) => x === n : (() => { throw new Error(`Ereignis unbekannt: ${e}`); })(); };
const zahlVon = (o: string): W => wert(o.split('=')[1]!);
const VIELFACH: Record<string, number> = { Doppelte: 2, Zweifache: 2, Dreifache: 3, Vierfache: 4, Fünffache: 5, Sechsfache: 6, Siebenfache: 7, Achtfache: 8, Neunfache: 9 };
const beschreibung = (s: string): string => { const [, v, op, n] = /das (\S+) von x, (vermehrt|vermindert) um (\d+)/.exec(s)!; return `${VIELFACH[v!]}\\cdot x${op === 'vermehrt' ? '+' : '-'}${n}`; };
const termzeilen = (k: K): number => { const z = rechenzeilen(k.f).map((x) => x.replace(/^=/, '')); const falsch = z.slice(1).map((x, i) => (gleichwertig(x, z[i]!) ? 0 : i + 1)).filter(Boolean); if (falsch.length > 1) throw new Error('mehrere Fehler'); return falsch[0] ?? 0; };
const FKT = (k: K): string => k.f.split(/, *\\quad/)[0]!.split('=')[1]!;
const ungeordnet = (s: string): string => { const [a, b, ...r] = s.split('¦'); return [b, a, ...r].join('¦'); };

const REGELN8: Regeln = {
  'M08-DRE-01': {
    'groesster-winkel': opt((o, k) => { const s = stuecke(k); const v = Object.entries(s).sort((x, y) => x[1] - y[1]); return GEGENWINKEL[v.at(/kleinste/.test(k.p) ? 0 : -1)![0]] === o; }),
    existenz: opt((o, k) => { const { a, b, c } = stuecke(k) as { a: number; b: number; c: number }; if (a + c <= b || b + c <= a) throw new Error('Begründung passt nicht'); return /^Ja/.test(o) ? a + b > c : /genauso lang/.test(o) ? a + b === c : a + b < c; }),
    kongruenzsatz: opt((o, k) => o === satzZu(k)), 'grenze-dritte-seite': (k) => { const { a, b } = stuecke(k) as { a: number; b: number }; const m = bis(1, 200).filter((c) => a + b > c && a + c > b && b + c > a); return br(/kleinste/.test(k.p) ? m[0]! : m.at(-1)!); },
    'kongruenz-pruefen': opt((o, k) => { const s = stuecke(k); const satz = kongruenzsatz(Object.keys(s), s); return /^Ja/.test(o) ? o.includes(satz) : /gleiche Winkel/.test(o) ? satz === 'keiner' : satz === 'mehrdeutig'; }),
    'laengste-seite-aus-winkeln': opt((o, k) => { const s = stuecke(k); s['γ'] ??= 180 - s['α']! - s['β']!; s['β'] ??= 180 - s['α']! - s['γ']!; s['α'] ??= 180 - s['β']! - s['γ']!; const m = Math.max(s['α']!, s['β']!, s['γ']!); return s[GEGENWINKEL[o.slice(-1)]!] === m; }),
  },
  'M08-DRE-02': {
    'satz-zur-konstruktion': opt((o, k) => o === satzZu(k)),
    'stueck-fuer-sws': opt((o, k) => { const g = Object.keys(messe(k.f)); const text = [...k.m(/Von einem Dreieck sind (.+?) bekannt/)[0]!.replace(/die |der |Seiten?|Winkel|und/g, '')].filter((x) => x.trim()); if (g.length !== 2 || g.join() !== text.join()) throw new Error('Text und Formel nennen verschiedene Stücke'); return !g.includes(o.slice(-1)) && kongruenzsatz([...g, o.slice(-1)]) === 'SWS'; }),
    'nicht-eindeutig': opt((o) => { const n = dreieckszahl(messe(o)); if (n === 0) throw new Error(`kein Dreieck: ${o}`); return n > 1; }),
    'naechster-schritt': opt((o, k) => { const t = teileAus(k.f); const s = KONSTR_SCHRITT(o); const fertig = k.p.split('Bisher erledigt: ')[1]!.split('. ').map(KONSTR_SCHRITT); if (fertig[0] !== 'AB') throw new Error('Strecke AB fehlt'); return t.includes(s) && s !== 'c' && !fertig.includes(s); }),
    reihenfolge: opt((o, k) => { const s = [...k.p.matchAll(/\((\d)\) (.+?)(?= \(\d\)|$)/g)].map((m) => KONSTR_SCHRITT(m[2]!)); const f = [...o.matchAll(/\((\d)\)/g)].map((m) => s[Number(m[1]) - 1]!); return new Set(f).size === 4 && f[0] === 'AB' && f[3] === 'C'; }),
    'dritter-winkel-zuerst': (k) => { const s = stuecke(k); return br(180 - s['α']! - s['β']!); },
  },
  'M08-VIE-01': {
    'winkel-parallelogramm': (k) => (/Winkel γ in/.test(k.p) ? k.z[0]! : minus(br(180), k.z[0]!)), 'winkel-drachen': (k) => { const s = stuecke(k); return br(360 - s['α']! - 2 * s['β']!); },
    'viereck-erkennen': opt((o, k) => o === (/^Alle Winkel sind rechte Winkel, aber/.test(k.p) ? 'Rechteck' : /^Alle vier Seiten sind gleich lang und/.test(k.p) ? 'Quadrat' : /^Alle vier/.test(k.p) ? 'Raute' : /^Gegenüberliegende Seiten sind parallel/.test(k.p) ? 'Parallelogramm' : /^Genau ein Paar/.test(k.p) ? 'gleichschenkliges Trapez' : 'Drachenviereck')),
    // Bekannt sind Seiten, eine Diagonale und Innenwinkel des Vierecks. Im Teildreieck ist nur der Winkel an der Ecke zwischen zwei Viereckseiten ganz enthalten.
    teildreiecke: opt((o, k) => { const [t, satz] = /^Dreieck (\w{3}) nach (\w+)$/.exec(o)!.slice(1) as [string, string]; const kopf = k.p.split('bekannt')[0]!; const n: Record<string, string> = { a: 'AB', b: 'BC', c: 'CD', d: 'AD' }; if (!k.p.includes('(a = AB, b = BC, c = CD, d = DA)')) throw new Error('Bezeichnungen'); const s = (/alle vier Seiten/.test(kopf) ? ['a', 'b', 'c', 'd'] : k.m(/die Seiten (\w) und (\w)/)).map((x) => n[x]!); const diagonale = /Diagonale (\w\w)/.exec(kopf)?.[1]; if (diagonale) s.push(diagonale); const ecke: Record<string, string> = { A: 'α', B: 'β', C: 'γ', D: 'δ' };
      const mitte = { ABC: 'B', ABD: 'A', ACD: 'D', BCD: 'C' }[t]!; const strecken = [t[0]! + t[1]!, t[0]! + t[2]!, t[1]! + t[2]!]; const bekannt = strecken.filter((x) => s.includes(x)); const anMitte = strecken.filter((x) => x.includes(mitte)); return satz === 'SSS' ? bekannt.length === 3 : satz === 'SWS' && anMitte.every((x) => bekannt.includes(x)) && kopf.includes(ecke[mitte]!); }),
    'winkel-trapez': (k) => (/größer/.test(k.p) ? k.r('(180-a)/2') : k.r('180/(a+1)')), 'wahre-aussage': opt((o) => urteil(o, /^(?:In jedem Parallelogramm halbieren|In jedem Rechteck sind die Diagonalen gleich|In jeder Raute stehen|Jedes Quadrat ist auch eine Raute|Jedes Rechteck ist auch ein Par)/, /^(?:In jedem Parallelogramm sind die Diagonalen gleich|In jedem Rechteck stehen|Jede Raute ist auch ein Quadrat|Jedes Drachenviereck hat vier|Jedes Parallelogramm ist achsen|Jedes Trapez hat zwei)/)),
    'seite-aus-umfang': (k) => { const z = k.z; const u = /Trapez/.test(k.p) ? minus(z[0]!, mal(br(2), z[1]!)) : durch(z[0]!, br(2)); const n = z.at(-1)!; return /-mal so lang/.test(k.p) ? durch(u, plus(n, br(1))) : durch(minus(u, n), br(2)); },
  },
  'M08-RAU-01': {
    'verzerrte-laenge': (k) => mal(zahlenAus(k.p)[0]!, wert(/q = (\\tfrac\{\d+\}\{\d+\}|[\d{},]+?)(?:,|$)/.exec(k.f)![1]!)), 'wahre-groesse': opt((o, k) => { const kante = /^Kante (\w\w)$/.exec(o)?.[1]; if (!kante) return /parallel zur Schrägbildachse und Kanten senkrecht/.test(o); if (!/AB auf der Schrägbildachse\. ABCD ist die Grundfläche\. Die Ecken E, F, G und H liegen über A, B, C und D/.test(k.p) || num(wert(/q = (\\tfrac\{\d+\}\{\d+\})/.exec(k.f)![1]!)) >= 1) throw new Error('Lage'); return nachHinten(kante) === /verkürzt gezeichnet/.test(k.p); }), 'wahre-laenge': (k) => durch(zahlenAus(k.p)[0]!, wert(k.f.split('=')[1]!)), verzerrungsmassstab: 'a*c/b',
    'pyramide-hoehe': opt((o, k) => { const [ab, bc, h] = zahlenAus(k.p) as [W, W, W]; const q = wert(/\\tfrac\{\d+\}\{\d+\}/.exec(k.f)![0]); const z = zahlenAus(o); return gleich(z[0]!, ab) && gleich(z[1]!, mal(bc, q)) && gleich(z[2]!, h); }), 'kanten-im-bild': '4*a+4*b*d+4*c',
  },
  'M08-POT-01': { 'fehlender-faktor': opt((o, k) => { const [l, r] = seiten(k.f); return gleichwertig(l.replace('\\square', `(${o})`), r); }), 'exponent-gesucht': HOCHZAHL, '*': optTerm },
  'M08-ALG-01': { 'vereinfachen-und-einsetzen': (k) => wert(k.f, { x: xWert(k.p) }), '*': optTerm },
  'M08-GLE-01': { grundmenge: L_OPT((k) => { const x = loeseLinear(gleichungAus(k)) as W; const g = /mathbb\{(\w)\}/.exec(k.f)![1]; if (!k.p.includes(g === 'N' ? 'natürlichen' : 'ganzen')) throw new Error('Grundmenge im Text anders'); return g === 'N' ? (ganz(x) && num(x) > 0 ? x : null) : ganz(x) ? x : null; }), sonderfall: L_OPT((k) => loeseLinear(gleichungAus(k))), '*': xLoesung },
  'M08-BIN-01': {
    'variable-ausklammern': opt((o, k) => { if (!gleichwertig(o, k.f)) return false; const i = /\(([^()]*)\)$/.exec(o)![1]!; const z = [wert(i, { x: 0, y: 1 }), wert(i, { x: 1, y: 0 })].map((q) => Math.abs(num(q))) as [number, number]; const ggt = (a: number, b: number): number => (b ? ggt(b, a % b) : a); return z.every((q) => q !== 0) && ggt(...z) === 1; }),
    ausklammern: optTerm, 'flaeche-als-term': opt((o, k) => gleichwertig(o, `(x+${k.n[0]})(x-${k.n[1]})`)), 'koeffizient-gesucht': (k) => durch(minus(wert(k.f, { x: 1 }), wert(k.f, { x: -1 })), br(2)), '*': optTerm,
  },
  'M08-BIN-02': { 'glied-ergaenzen': (k) => { const ohne = k.f.replace(/\+ \\square\\, x/, ''); const c0 = wert(ohne, { x: 0 }); const [a, c] = [wurzel(minus(wert(ohne, { x: 1 }), c0)), wurzel(c0)]; const s = mal(br(2), mal(a, c)); if (!gleichwertig(k.f.replace('\\square\\,', `${wText(s)}\\cdot `), `(${wText(a)}\\cdot x+${wText(c)})^2`)) throw new Error('kein Quadrat'); return s; }, 'geschickt-rechnen': TERM, '*': optTerm },
  'M08-EXT-01': {
    'art-des-extremwerts': opt((o, k) => { const { a, y } = scheitel(k.f); return /^Minimum/.test(o) === num(a) > 0 && gleich(zahlenAus(o)[0]!, y); }), 'extremwert-ablesen': (k) => { const s = scheitel(k.f); return /Für welchen Wert von x/.test(k.p) ? s.x : s.y; },
    'extremwert-berechnen': (k) => { const s = scheitel(k.f); if (num(s.a) > 0 !== /kleinsten/.test(k.p)) throw new Error('falsche Art'); return s.y; }, 'ergaenzung-mit-faktor': (k) => { const s = scheitel(k.f); if (num(s.a) > 0 !== /kleinsten/.test(k.p)) throw new Error('falsche Art'); return s.y; },
    'quadratisch-ergaenzen': optTerm, 'groesste-flaeche': (k) => { const u = k.n[0]!; const f = scheitel(/^An einer langen Mauer/.test(k.p) ? `x\\cdot(${u}-2\\cdot x)` : `x\\cdot(${u}:2-x)`); return /Bei welcher Seitenlänge/.test(k.p) ? f.x : f.y; },
  },
  'M08-BRG-01': {
    definitionsmenge: D_OPT, 'definitionsmenge-zwei-nenner': D_OPT, 'loesung-ausgeschlossen': L_OPT((k) => loeseBruch(gleichungAus(k))),
    '*': (k) => { const f = gleichungAus(k); const D = /D = (.*)$/.exec(k.f); if (D && !gleicheMenge(menge(D[1]!)!, luecken0(f))) throw new Error('Definitionsmenge falsch'); return loeseBruch(f); },
  },
  'M08-FKT-01': {
    'funktion-erkennen': opt((o, k) => { const p = k.paare as [W, W][]; const f = p.every(([x, y]) => p.every(([u, v]) => !gleich(x, u) || gleich(y, v))); return /^Ja/.test(o) ? f : /zu einem x-Wert/.test(o) ? !f : false; }),
    funktionswert: (k) => wert(FKT(k), { x: xWert(k.p) }), 'x-gesucht': (k) => loeseLinear(`${FKT(k)}=${wText(zahlenAus(k.p)[0]!)}`) as W, wertemenge: opt((o, k) => { const w0 = menge(k.f.split('D =')[1]!)!.map((x) => wert(FKT(k), { x })); return gleicheMenge(menge(o)!, w0.filter((x, i) => w0.findIndex((y) => gleich(x, y)) === i)); }),
    'indirekte-zuordnung': (k) => { const m = [...k.f.matchAll(/[PQ]\((-?[\d{},]+) \\mid (-?[\d{},]+|y)\)/g)]; return durch(mal(wert(m[0]![1]!), wert(m[0]![2]!)), wert(m[1]![1]!)); }, 'vorschrift-zur-tabelle': opt((o, k) => k.paare.every(([x, y]) => gleich(wert(o.split('=')[1]!, { x: x! }), y!))),
  },
  'M08-GER-01': {
    nullstelle: (k) => loeseLinear(`${FKT(k)}=0`) as W, 'steigung-ablesen': (k) => { const p = pkt(k.skizze, 'P'); return durch(glatt(p[1]), glatt(p[0])); }, 'gleichung-zur-tabelle': opt((o, k) => k.paare.every(([x, y]) => gleich(wert(o.split('=')[1]!, { x: x! }), y!))),
    'gleichung-zum-graphen': opt((o, k) => { const p = pkt(k.skizze, 'P'); return nah(num(wert(o.split('=')[1]!, { x: p[0] })), p[1]); }), 'steigung-aus-punkt': (k) => { const [x, y] = paar(k.f); return durch(y, x); }, orthogonal: (k) => { const [x, y] = paar(k.f); return durch(mal(br(-1), x), y); }, // Skalarprodukt (x|y)·(1|m) = 0
    'fehlende-koordinate': (k) => { const m = [...k.f.matchAll(/[PQ]\((-?[\d{},]+) \\mid (-?[\d{},]+|y)\)/g)]; return durch(mal(wert(m[0]![2]!), wert(m[1]![1]!)), wert(m[0]![1]!)); },
  },
  'M08-DAT-01': {
    'ergebnis-oder-ereignis': opt((o, k) => { const n = guenstige(k); return /genau einem/.test(o) ? n === 1 : /mehrere/.test(o) ? n > 1 : n === 0; }),
    'tafel-ergaenzen': (k) => { const [z, s] = k.m(/Feld „(.+?) und (.+?)“/) as [string, string]; return br(tafelfeld(k, z, s)); }, 'tafel-anteil': (k) => { const [z, s] = k.m(/Zeile „(.+?)“.*Häufigkeit von „(.+?)“/) as [string, string]; return br(100 * tafelfeld(k, z, s), tafelfeld(k, z, 'gesamt')); },
    'baum-mit-haeufigkeiten': (k) => { const n = br(Number(k.m(/für (\d+) /)[0])); const [a, b] = k.m(/Ast von „(.+?)“ zu „(.+?)“/) as [string, string]; const x = ergaenzt(knoten(k), a, n); return durch(ergaenzt(ast(knoten(k), a).kinder, b, x), x); },
    gewinnchance: opt((o, k) => { const [n, a, m, b] = zahlenAus(k.p) as [W, W, W, W]; const [p, q] = [durch(a, n), durch(b, m)]; return gleich(p, q) ? /gleich, denn/.test(o) : /relative Häufigkeit der Gewinne ist dort größer/.test(o) && o.includes(`An Stand ${kleiner(p, q) ? 'B' : 'A'}`); }),
    'tafel-aus-text': (k) => { const [g, a, b, d] = k.m(/sind es (\d+)\..*?gehören (\d+) zu .*? und (\d+) zu .*?trifft auf (\d+) zu/).map(Number) as [number, number, number, number]; return br(g - (a + b - d)); },
  },
  'M08-HFK-01': {
    'relativ-als-bruch': (k) => { const e = ereignis(k.m(/„(.+?)“/)[0]!); const p = k.paare as [W, W][]; return durch(summeVon(p.filter(([x]) => e(num(x))).map((x) => x[1])), summeVon(p.map((x) => x[1]))); },
    'relativ-in-prozent': (k) => { const f = k.m(/„(\S+) oder (\S+)“/); const t = k.tabelle; const w0 = t.zeilen[0]!.slice(1).map(Number); return br(100 * t.spalten.slice(1).reduce((s, x, i) => s + (f.includes(x) ? w0[i]! : 0), 0), w0.reduce((a, b) => a + b, 0)); },
    'absolut-aus-prozent': 'a*(100-b)/100', gegenanteil: '100*(a-b-c)/a', 'zwei-serien': '(a*b+c*d)/(b+d)', 'gesamtzahl-gesucht': 'a*100/b',
  },
  'M08-BEG-01': {
    'funktion-oder-nicht': (k) => { const p = k.paare as [W, W][]; const f = p.every(([x, y]) => p.every(([u, v]) => !gleich(x, u) || gleich(y, v))); const { bausteine } = luecken(k); return f ? ['genau ein y-Wert', bausteine.find((x) => /einmal/.test(x))!, bausteine.find((x) => /^erlaubt/.test(x))!, 'eine Funktion'].join('¦') : 'genau ein y-Wert¦zwei verschiedene y-Werte¦keine Funktion'; },
    'dreieck-existenz': (k) => { const s = [...zahlenAus(k.p).map(num)].sort((a, b) => a - b) as [number, number, number]; if (s[0] + s[1] === s[2]) throw new Error('Grenzfall'); const da = s[0] + s[1] > s[2]; return `${s[0] + s[1]} cm¦${da ? 'mehr' : 'weniger'}¦Dreiecksungleichung¦${da ? 'ein' : 'kein'} Dreieck`; },
    'besondere-loesungsmenge': (k) => { const [l, r] = seiten(k.f); const [m, a, b] = [minus(wert(l, { x: 1 }), wert(l, { x: 0 })), wert(l, { x: 0 }), wert(r, { x: 0 })]; const x = loeseLinear(k.f); if (x !== null && x !== 'alle') throw new Error('kein Sonderfall'); return `${belegung(m)}${/\\cdot x/.test(k.f) ? ' · ' : ''}x¦${belegung(a)} = ${belegung(b)}¦eine ${x === 'alle' ? 'wahre' : 'falsche'} Aussage¦L = ${x === 'alle' ? 'ℚ' : '∅'}`; },
    'kongruenz-begruenden': (k) => { const satz = kongruenzsatz(Object.keys(stuecke(k)), stuecke(k)); const { bausteine } = luecken(k); const w0 = bausteine.find((x) => (satz === 'SWS' ? /eingeschlossenen/ : /anliegenden/).test(x))!; const s = `${satz === 'SWS' ? 'zwei Seiten' : 'einer Seite'}¦${w0}¦${satz}`; return [s, ungeordnet(s)]; },
    'kleinster-wert': (k) => { const { x, y } = scheitel(k.f.split('=')[1]!); return belegung('negativ', 0, `x = ${belegung(x)}`, y); },
    'geraden-senkrecht': (k) => { const m = [...k.f.matchAll(/y = ([^h]+?)x/g)].map((x) => wert(`${x[1]}x`, { x: 1 })) as [W, W]; const s = gleich(mal(m[0], m[1]), br(-1)); return belegung(mal(m[0], m[1]), s ? 'erfüllt' : 'nicht erfüllt', `${s ? '' : 'nicht '}aufeinander senkrecht`); },
  },
  'M08-ERG-01': {
    'gleichung-zur-beschreibung': opt((o, k) => gleichwertig(o.split('=')[1]!, beschreibung(k.p))), 'beschreibung-zur-tabelle': opt((o, k) => k.paare.every(([x, y]) => gleich(wert(beschreibung(o), { x: x! }), y!))),
    'nullstellen-am-graphen': (k) => { const p = k.skizze.punkte.filter((q) => /^K\d+$/.test(q.name)); const [a, b, c] = [p[0]!, p[8]!, p[16]!]; const teil = (u: typeof a, v: typeof a): number => (v.y - u.y) / (v.x - u.x); const q = (teil(b, c) - teil(a, b)) / (c.x - a.x); const m = teil(a, b) - q * (a.x + b.x); const n = a.y - q * a.x ** 2 - m * a.x; if (!p.every((z) => nah(z.y, q * z.x ** 2 + m * z.x + n, 1e-3))) throw new Error('keine Parabel'); const D = Math.sqrt(m * m - 4 * q * n); return [(-m - D) / (2 * q), (-m + D) / (2 * q)].sort((x, y) => x - y).map((x) => br(Math.round(x * 100), 100)); },
    'fehlender-anteil-am-baum': (k) => { const alle = knoten(k); const eltern = [alle, ...alle.map((x) => x.kinder)].find((g) => g.some((x) => /\?$/.test(x.text)))!; return ergaenzt(eltern, eltern.find((x) => /\?$/.test(x.text))!.text.split(':')[0]!, br(1)); },
    'anzahl-am-baum': (k) => { const [a, b] = k.m(/Pfad „(.+?), (.+?)“/) as [string, string]; const x = ast(knoten(k), a); return mal(zahlenAus(k.p)[0]!, mal(ergaenzt(knoten(k), a, br(1)), ergaenzt(x.kinder, b, br(1)))); },
    'nullstellen-pruefen': opt((o, k) => { const z = o.split('\\quad').map((x) => zahlVon(x.replace(/,\s*$/, ''))); return !gleich(z[0]!, z[1]!) && z.every((x) => num(wert(FKT(k), { x })) === 0); }),
  },
  'M08-SAC-01': {
    'zahlenraetsel-loesen': (k) => (/vergrößert/.test(k.p) ? k.r('(b+c)/(a-1)') : k.r('(b-c)/(a-1)')), 'gleichung-zum-zahlenraetsel': opt((o, k) => { const [a, b, c, d] = k.n; const z = `${a}x-${b}=${d}x+${c}`; return gleichwertig(seiten(o)[0], seiten(z)[0]) && gleichwertig(seiten(o)[1], seiten(z)[1]); }), 'laenge-im-plan': 'b*c/a',
    'mischung-auffuellen': 'a*d/b-c', 'quadrat-veraendert': (k) => { const [p, m, d] = k.n as [number, number, number]; const x = loeseLinear(`(x+${p})(x-${m})=x^2${/kleiner als/.test(k.p) ? '-' : '+'}${d}`) as W; if (num(x) <= m) throw new Error('Seite zu kurz'); return x; },
    einholen: 'a*b/(c-a)', begegnen: '(a-b*c)/(b+d)', 'raetsel-mit-quadraten': (k) => loeseLinear(`(x+${k.n[0]})^2=x^2+${k.n[1]}`) as W,
  },
  'M08-FEH-01': {
    'summe-mal-summe': zeileOpt(termzeilen), minusklammer: zeileOpt(termzeilen), 'binomische-formel': zeileOpt(termzeilen),
    bruchgleichung: zeileOpt((k) => loesungszeile(k.f, (z) => wText(loeseBruch(z)!))), 'gleichung-mit-quadrat': zeileOpt((k) => loesungszeile(k.f, (z) => wText(loeseLinear(z) as W))),
  },
};


/** Strecken |AB| = … aus der Formel, in cm. */
const strecken = (f: string): Record<string, W> => Object.fromEntries([...f.matchAll(/overline\{(\w'?\w'?)\}\\rvert = (\d+(?:\{,\}\d+)?)/g)].map((m) => [m[1]!, wert(m[2]!)]));
/** Verhältnis zweier Strecken in der gezeichneten Strahlensatzfigur; dabei werden Parallelität und Lage geprüft. */
const strahlFaktor = (k: K): W => { const [Z, A, B, C, D] = ['Z', 'A', 'B', 'C', 'D'].map((n) => pkt(k.skizze, n)) as [P, P, P, P, P]; if (!nah(kreuz(diff(A, B), diff(C, D)), 0) || !nah(kreuz(diff(Z, A), diff(Z, C)), 0) || !nah(kreuz(diff(Z, B), diff(Z, D)), 0)) throw new Error('keine Strahlensatzfigur'); if (!nah(abstand(Z, C) / abstand(Z, A), abstand(C, D) / abstand(A, B))) throw new Error('Verhältnisse verschieden'); return br(Math.round((abstand(Z, C) / abstand(Z, A)) * 27720), 27720); };
const quadrat = (x: W): W => mal(x, x);
const RELSUMME = (a: W, b: W): W => wurzel(plus(quadrat(a), quadrat(b)));
/** Seiten a, b, c des Dreiecks mit rechtem Winkel bei C; c über Pythagoras ergänzt. */
const rechtwinklig = (k: K): { a: W; b: W; c: W } => { const s = stuecke(k); const [a, b, c] = ['a', 'b', 'c'].map((x) => (s[x] === undefined ? null : br(s[x]!))); const r = { a: a ?? wurzel(minus(quadrat(c!), quadrat(b!))), b: b ?? wurzel(minus(quadrat(c!), quadrat(a!))), c: c ?? RELSUMME(a!, b!) }; if (!gleich(plus(quadrat(r.a), quadrat(r.b)), quadrat(r.c))) throw new Error('kein rechter Winkel'); return r; };
const trig = (f: string, w0: string, { a, b, c }: { a: W; b: W; c: W }): W => { const [g, n] = w0 === 'α' ? [a, b] : [b, a]; return f === 'sin' ? durch(g, c) : f === 'cos' ? durch(n, c) : durch(g, n); };
const radius = (k: K): number => { const r = num(zahlenAus(k.p)[0]!); return /Durchmesser/.test(k.p) ? r / 2 : r; };
/** Flächeninhalt bzw. Länge des Sektors durch Aufsummieren schmaler Dreiecke – ohne die Sektorformel. */
const sektor = (r: number, grad: number): { flaeche: number; bogen: number } => { const n = 20000; const d = (grad * Math.PI) / 180 / n; return { flaeche: n * 0.5 * r * r * Math.sin(d), bogen: n * 2 * r * Math.sin(d / 2) }; };
const pinah = (x: number): W => glatt(Math.round((x / Math.PI) * 1e4) / 1e4);
const abKoord = (k: K): [W, W][] => [...k.f.matchAll(/[A-Z]\((-?[\d{},]+(?:\/\d+)?|-?\\tfrac\{\d+\}\{\d+\}) \\mid (-?[\d{},]+|-?\\tfrac\{\d+\}\{\d+\})\)/g)].map((m) => [wert(m[1]!), wert(m[2]!)]);
/** Rechte Seite von „y = …“ einer Geradengleichung; Vorspann „g:“ entfällt. */
const gerade = (f: string): string => f.split(/, *\\quad|\\qquad/)[0]!.replace(/^.*?y = /, '');
const mt = (g: string): [W, W] => { const t = wert(g, { x: 0 }); const m = minus(wert(g, { x: 1 }), t); if (!gleichwertig(g, `(${wText(m)})\\cdot x+(${wText(t)})`)) throw new Error('nicht linear'); return [m, t]; };
const LGS = (k: K): [W, W] => { const l = loeseSystem(system(k.f)); if (!l || l === 'alle') throw new Error('keine eindeutige Lösung'); if (!system(k.f).every((g) => erfuellt(g, { x: l[0], y: l[1] }))) throw new Error('Probe'); return l; };
const LGSX: Regel = (k) => LGS(k)[/Gib (\w) an/.exec(k.p)![1] === 'x' ? 0 : 1];
const quote = (k: K): string => k.m(/„(.+?)“/)[0]!;
const laplace = (k: K): W => {
  const e = quote(k);
  if (/^Eine Münze wird zweimal/.test(k.p)) { const o = ['ZZ', 'ZK', 'KZ', 'KK'].map((s) => [...s].filter((c) => c === 'Z').length); return br(o.filter((n) => (/genau einmal/.test(e) ? n === 1 : n >= 1)).length, 4); }
  if (/^Eine Karte/.test(k.p)) { const n = k.n[0]!; return br(/Herz/.test(e) ? n / 4 : 4, n); }
  const m = bis(1, /Würfel/.test(k.p) ? 6 : /acht gleich/.test(k.p) ? 8 : Number(k.m(/1 bis (\d+)/)[0]));
  const f = /Quadratzahl/.test(e) ? (x: number) => Number.isInteger(Math.sqrt(x)) : /einstellig/.test(e) ? (x: number) => x < 10 : ereignis(e);
  return br(m.filter(f).length, m.length);
};
const GEOM_WAHR = /^(?:Bildstrecke und Urstrecke sind parallel|Das Verhältnis zweier|Geraden werden auf|Kreise werden auf|Winkel behalten)/;
const GEOM_FALSCH = /^(?:Alle Strecken behalten|Der Umlaufsinn der Figur wird um|Figur und Bildfigur sind immer|Jeder Punkt der Figur|Winkel werden mit dem Faktor)/;
const ZAHL_WAHR = /^(?:Das Produkt zweier irrationaler Zahlen kann|Jede ganze Zahl ist auch eine rationale|Jede irrationale Zahl ist eine reelle|Jede natürliche Zahl ist auch eine reelle|Zwischen zwei verschiedenen)/;
const ZAHL_FALSCH = /^(?:Die Summe zweier irrationaler|Jede Quadratwurzel|Jede negative Zahl ist eine ganze|Jede rationale Zahl ist eine ganze|Jede reelle Zahl ist rational|Jeder unendliche)/;
const lgsOption = (o: string): [string, string] => { const z = o.replace(/\\begin\{aligned\}|\\end\{aligned\}|&/g, '').split('\\\\').map((x) => x.trim().replace(/^\\cdot /, '')); return [z[0]!, z[1]!]; };
const anzahlMenge = (s: string, n: number): Set<number> => { const [, art, z] = /(höchstens|mindestens|genau|mehr als|weniger als) (\d+)/.exec(s.replace(/\b(?:einen|ein|eine)\b/, '1'))!; const m = Number(z); return new Set(bis(0, n).filter((x) => (art === 'höchstens' ? x <= m : art === 'mindestens' ? x >= m : art === 'genau' ? x === m : art === 'mehr als' ? x > m : x < m))); };
const mengeGleich = (a: ReadonlySet<number>, b: ReadonlySet<number>): boolean => a.size === b.size && [...a].every((x) => b.has(x));
const LOESUNGSMENGE_QUADRAT = (f: string): W[] => { const [l, r] = seiten(f); const c = minus(wert(l, { x: 0 }), wert(r, { x: 0 })); const a = minus(minus(wert(l, { x: 1 }), wert(r, { x: 1 })), c); const q = durch(mal(br(-1), c), a); if (num(q) < 0) return []; const w0 = wurzel(q); return num(w0) === 0 ? [w0] : [w0, mal(br(-1), w0)]; };
const personen = (s: string): [number, number] => { const z = (re: RegExp): number => { const m = re.exec(s); if (!m) throw new Error(`Personen: ${s}`); return /^eine?$/i.test(m[1]!) ? 1 : wortZahl(m[1]!.toLowerCase()); }; return [z(/(\p{L}+) Kind(?:er)?\b/u), z(/und (\p{L}+) (?:Erwachsene|erwachsene Person)/u)]; };

const WURZELOPT: Regel = opt((o, k) => nah(num(wert(o)), num(wert(k.f)), 1e-9));
const rechtwinkligNum = (k: K): { a: number; b: number } => { const s = stuecke(k); return { a: s['a'] ?? Math.sqrt(s['c']! ** 2 - s['b']! ** 2), b: s['b'] ?? Math.sqrt(s['c']! ** 2 - s['a']! ** 2) }; };

const REGELN9: Regeln = {
  'M09-ZAH-01': {
    'kleinste-menge': opt((o, k) => { const x = wert(k.f); const v = /mathbb\{(\w)\}/.exec(o)![1]; return v === (typeof x === 'number' ? 'R' : !ganz(x) ? 'Q' : num(x) > 0 ? 'N' : 'Z'); }), 'irrationale-zahl': opt((o) => typeof wert(o) === 'number'), 'wahre-aussage': opt((o) => urteil(o, ZAHL_WAHR, ZAHL_FALSCH)),
  },
  'M09-WUR-01': {
    abschaetzen: opt((o, k) => { const n = wert(/\{(\d+)\}/.exec(k.f)![1]!); const [a, b] = zahlenAus(o) as [W, W]; return gleich(plus(a, br(1)), b) && kleiner(quadrat(a), n) && kleiner(n, quadrat(b)); }), 'wurzel-berechnen': TERM, 'wurzel-aus-bruch': TERM,
    'quadratische-gleichung': opt((o, k) => { const l = lMenge(o); return l !== 'alle' && gleicheMenge(l, LOESUNGSMENGE_QUADRAT(k.f)); }), 'anzahl-der-loesungen': opt((o, k) => ['keine Lösung', 'genau eine Lösung', 'zwei Lösungen'][LOESUNGSMENGE_QUADRAT(k.f).length] === o), 'gleichung-umstellen': (k) => LOESUNGSMENGE_QUADRAT(k.f)[0]!,
  },
  'M09-WUR-02': {
    'produkt-von-wurzeln': (k) => glatt(num(wert(k.f))), 'quotient-von-wurzeln': (k) => glatt(num(wert(k.f))), 'gleiche-wurzeln': WURZELOPT, 'teilweise-radizieren': WURZELOPT,
    'mit-variablen': opt((o, k) => { const f = k.f.split('\\quad')[0]!; const v = [...new Set(f.replace(/\\[a-z]+/g, '').match(/[a-z]/g))]; return [[2, 3], [5, 1], [0.7, 4]].every(([p, q]) => { const env = Object.fromEntries(v.map((x, i) => [x, i ? q! : p!])); return nah(num(wert(f, env)), num(wert(o, env)), 1e-9); }); }),
    'radizieren-und-zusammenfassen': (k) => { const [l, r] = seiten(k.f); return glatt(num(wert(l)) / num(wert(r.replace('\\square', '1')))); },
  },
  'M09-STR-01': {
    eigenschaft: opt((o) => urteil(o, GEOM_WAHR, GEOM_FALSCH)), bildlaenge: (k) => { const x = mal(strecken(k.f)['AB']!, wert(k.f.split('k =')[1]!)); return num(x) < 0 ? mal(br(-1), x) : x; }, streckungsfaktor: (k) => { const s = strecken(k.f); return durch(s["A'B'"]!, s['AB']!); },
    'lage-des-bildes': opt((o, k) => { const f = num(wert(k.f.split('=')[1]!)); if (Math.abs(f) === 1) throw new Error('kongruent'); return /derselben/.test(o) === f > 0 && /vergrößert/.test(o) === Math.abs(f) > 1; }), 'abstand-urpunkt-bildpunkt': (k) => { const d = mal(zahlenAus(k.p)[0]!, minus(wert(k.f.split('=')[1]!), br(1))); return num(d) < 0 ? mal(br(-1), d) : d; },
    bildpunkt: opt((o, k) => { const [x, y] = paar(k.f.split(/, *\\quad/)[0]!); const f = wert(k.f.split('k =')[1]!); const [u, v] = paar(o); return gleich(u, mal(f, x)) && gleich(v, mal(f, y)); }),
  },
  'M09-STR-02': {
    'x-figur': [(k) => { const s = strecken(k.f); return durch(mal(s['AB']!, s['ZC']!), s['ZA']!); }, (k) => mal(strecken(k.f)['AB']!, strahlFaktor(k))], 'v-figur': [(k) => { const s = strecken(k.f); return durch(mal(s['ZB']!, s['ZC']!), s['ZA']!); }, (k) => mal(strecken(k.f)['ZB']!, strahlFaktor(k))],
    'abschnitt-zwischen-parallelen': [(k) => { const s = strecken(k.f); return durch(mal(s['ZB']!, s['AC']!), s['ZA']!); }, (k) => mal(strecken(k.f)['ZB']!, minus(strahlFaktor(k), br(1)))], 'kurze-parallele': [(k) => { const s = strecken(k.f); return durch(mal(s['CD']!, s['ZA']!), s['ZC']!); }, (k) => durch(strecken(k.f)['CD']!, strahlFaktor(k))],
    flussbreite: [(k) => { const [ab, d, cd] = zahlenAus(k.p) as [W, W, W]; const x = durch(mal(ab, d), minus(cd, ab)); if (!gleich(durch(x, plus(x, d)), durch(ab, cd))) throw new Error('Strahlensatz'); return x; }, (k) => { const [ab, d, cd] = zahlenAus(k.p) as [W, W, W]; if (!gleich(mal(ab, strahlFaktor(k)), cd)) throw new Error('Skizze'); return durch(d, minus(strahlFaktor(k), br(1))); }], schattenlaenge: 'a*c/b',
  },
  'M09-FLA-01': { bildflaeche: (k) => mal(zahlenAus(k.p)[0]!, quadrat(wert(k.f.split('=')[1]!))), 'verkleinerte-flaeche': (k) => mal(zahlenAus(k.p)[0]!, quadrat(wert(k.f.split('=')[1]!))), 'plan-und-wirklichkeit': 'b*b*c/10000', 'faktor-aus-flaechen': (k) => { const g = k.g; return wurzel(durch(g[1]!, g[0]!)); } },
  'M09-PYT-01': {
    hypotenuse: [(k) => { const s = k.skizze.streckenText.map((x) => zahlenAus(x.text)[0]!); return RELSUMME(s[0]!, s[1]!); }, (k) => glatt(abstand(pkt(k.skizze, 'A'), pkt(k.skizze, 'B')))], kathete: (k) => { const t = (n: string): W | undefined => { const x = k.skizze.streckenText.find((q) => q.von + q.bis === n || q.bis + q.von === n); return x && zahlenAus(x.text)[0]!; }; const c = t('AB')!; const [p, q] = k.m(/Seite ([ABC])([ABC]) /); const l = glatt(abstand(pkt(k.skizze, p!), pkt(k.skizze, q!))); const andere = t(p! + q! === 'BC' ? 'AC' : 'BC')!; if (!gleich(plus(quadrat(l), quadrat(andere)), quadrat(c))) throw new Error('Skizze passt nicht zu den Maßen'); return wurzel(minus(quadrat(c), quadrat(andere))); },
    'hypotenuse-benennen': opt((o, k) => { if (/gibt es einen rechten Winkel/.test(k.p)) { const s = messe(k.f); const [x, y, z] = Object.entries(s).sort((p, q) => p[1] - q[1]) as [[string, number], [string, number], [string, number]]; if (x[1] ** 2 + y[1] ** 2 !== z[1] ** 2) throw new Error('nicht rechtwinklig'); return o === `Seite ${z[0]}`; } const e = { α: 'A', β: 'B', γ: 'C' }[k.m(/ABC ist ([αβγ])/)[0]!]!; const s = ['AB', 'AC', 'BC']; const hyp = s.find((x) => !x.includes(e))!; const w0 = o.split(' und '); return /Hypotenuse/.test(k.p) ? o === hyp : w0.length === 2 && !w0.includes(hyp); }),
    'hypotenuse-als-wurzel': opt((o, k) => nah(num(wert(o.split('=')[1]!.replace(/\\ \\text\{cm\}/, ''))), Math.hypot(stuecke(k)['a']!, stuecke(k)['b']!), 1e-9)),
    'rechtwinklig-pruefen': opt((o, k) => { const [a, b, c] = k.n.sort((x, y) => x - y) as [number, number, number]; const d = a * a + b * b - c * c; if (a + b <= c) throw new Error('kein Dreieck'); if (/^Ja/.test(o)) return d === 0; if (!/zusammen (?:kleiner|größer) als das Quadrat der längsten/.test(o)) throw new Error(o); return /zusammen kleiner/.test(o) ? d < 0 : d > 0; }),
    'gleichschenkliges-dreieck': (k) => { const [g, s] = zahlenAus(k.p).map(num) as [number, number]; const p = g / 2 + s; return glatt(Math.sqrt(p * (p - g) * (p - s) ** 2)); }, leiter: (k) => { const [l, x] = zahlenAus(k.p) as [W, W]; return /Wie lang ist/.test(k.p) ? RELSUMME(l, x) : wurzel(minus(quadrat(l), quadrat(x))); }, 'raute-diagonalen': (k) => { const [e, f] = zahlenAus(k.p) as [W, W]; const s = RELSUMME(durch(e, br(2)), durch(f, br(2))); return /Umfang/.test(k.p) ? mal(br(4), s) : s; },
  },
  'M09-PYT-02': {
    ansatz: opt((o, k) => { const m = [...k.p.matchAll(/((?:\d+ · |\d*)x|\d+) cm/g)].map((x) => x[1]!.replace(' · ', '\\cdot ')); return gleichwertig(o, /ist die Hypotenuse/.test(k.p) ? `(${m[0]})^2-(${m[1]})^2` : `(${m[0]})^2+(${m[1]})^2`); }),
    'diagonale-im-quadrat': opt((o, k) => { const a = /a = ((?:\d+ \\cdot |\d*)x)/.exec(k.f)![1]!; return [1, 2, 5].every((x) => nah(num(wert(o, { x })), Math.hypot(num(wert(a, { x })), num(wert(a, { x }))), 1e-9)); }), 'term-auswerten': (k) => wert(k.f.split('=')[1]!.replace(/\\ \\text\{cm\}/, ''), { x: xWert(k.p) }),
    'kathete-gesucht': (k) => { const [a, d] = k.n as [number, number]; const x = loeseLinear(`(x+${d})^2=x^2+${a}^2`) as W; if (num(x) <= 0) throw new Error('Länge'); return x; }, 'kuerzeste-strecke': (k) => { const s = scheitel(/\\sqrt\{(.*)\}\\ /.exec(k.f)![1]!); if (num(s.a) <= 0) throw new Error('kein Minimum'); return /Für welchen Wert/.test(k.p) ? s.x : wurzel(s.y); },
  },
  'M09-RAU-01': {
    flaechendiagonale: (k) => RELSUMME(k.z[0]!, k.z[1]!), raumdiagonale: (k) => wurzel(summeVon(k.z.slice(0, 3).map(quadrat))), 'pyramide-seitenhoehe': (k) => { const [a, h] = k.z as [W, W]; const r = durch(a, br(2)); return /Höhe der Pyramide/.test(k.p) ? wurzel(minus(quadrat(h), quadrat(r))) : RELSUMME(h, r); }, 'kante-aus-raumdiagonale': (k) => { const [a, b, d] = k.z as [W, W, W]; return wurzel(minus(minus(quadrat(d), quadrat(a)), quadrat(b))); },
  },
  'M09-VEK-01': {
    'betrag-eines-vektors': (k) => { const [x, y] = spalte(k.f)[0]!; return RELSUMME(x, y); }, parallelenschar: opt((o, k) => gleich(mt(gerade(o))[0], wert(gerade(k.f).replace(/\+ t$/, ''), { x: 1 }))), streckenlaenge: (k) => glatt(abstand(...(abKoord(k).map(([x, y]) => [num(x), num(y)] as P) as [P, P]))),
    'gerade-der-schar': (k) => { const [x, y] = abKoord(k)[0]!; return minus(y, wert(gerade(k.f).replace(/\+ t$/, ''), { x })); }, 'umfang-im-koordinatensystem': (k) => glatt(umfang(abKoord(k).map(([x, y]) => [num(x), num(y)] as P))),
  },
  'M09-TRI-01': {
    'funktion-waehlen': opt((o, k) => { const s = rechtwinklig(k); const [, f, v] = /\\(sin|cos|tan) \\alpha = (.+)$/.exec(o)!; const g = stuecke(k); const bekannt = Object.values(g); return gleich(wert(v!), trig(f!, 'α', s)) && zahlenAus(v!.replace(/\\frac|[{}]/g, ' ')).every((x) => bekannt.includes(num(x))); }),
    // Verhältnis aus den Koordinaten gemessen; Buchstaben oder Maße an den Seiten müssen zur Zeichnung passen.
    'verhaeltnis-benennen': opt((o, k) => { const [, f, w0] = /\\(sin|cos|tan) \\(alpha|beta)/.exec(k.f)!; const [A, B, C] = ['A', 'B', 'C'].map((n) => pkt(k.skizze, n)) as [P, P, P]; if (!nah(winkel(C, A, B) % 180, 90)) throw new Error('kein rechter Winkel bei C'); const s: Record<string, W> = { a: glatt(abstand(B, C)), b: glatt(abstand(A, C)), c: glatt(abstand(A, B)) }; const name: Record<string, string> = { BC: 'a', AC: 'b', AB: 'c' };
      if (k.skizze.streckenText.length !== 3) throw new Error('Beschriftung'); for (const x of k.skizze.streckenText) { const n = name[[x.von, x.bis].sort().join('')]!; if (x.text !== n && !gleich(wert(x.text.replace(' cm', '')), s[n]!)) throw new Error('Beschriftung passt nicht zur Zeichnung'); }
      const [z, n] = w0 === 'alpha' ? { sin: ['a', 'c'], cos: ['b', 'c'], tan: ['a', 'b'] }[f!]! : { sin: ['b', 'c'], cos: ['a', 'c'], tan: ['b', 'a'] }[f!]!; return gleich(wert(o, s), durch(s[z!]!, s[n!]!)); }),
    'seite-aus-sinus': (k) => { const [, f, v] = /\\(sin|cos|tan) \\alpha = (\d+(?:\{,\}\d+)?)/.exec(k.f)!; const [, n, l] = /([abc]) = (\d+)\\/.exec(k.f)!; const [q, x] = [wert(v!), wert(l!)]; const [oben, unten] = f === 'sin' ? ['a', 'c'] : f === 'cos' ? ['b', 'c'] : ['a', 'b']; const ziel = k.m(/Seite ([abc]) in/)[0]!; if (ziel === oben && n === unten) return mal(q, x); if (ziel === unten && n === oben) return durch(x, q); throw new Error('Seiten passen nicht'); },
    'verhaeltnis-berechnen': (k) => trig(k.m(/Berechne (sin|cos|tan)/)[0]!, k.m(/Berechne \w+ ([αβ])/)[0]!, rechtwinklig(k)), 'anderes-verhaeltnis': (k) => { const s = wert(k.f.split('=')[1]!); const c = wurzel(minus(br(1), quadrat(s))); if (typeof c === 'number') throw new Error('cos nicht rational'); return /cos α als/.test(k.p) ? c : durch(s, c); },
    steigungswinkel: (k) => { const [g, l] = zahlenAus(k.p).map(num) as [number, number]; const s = Math.sin((g * Math.PI) / 180); if (!nah(s, num(wert(k.f.split('=')[1]!)))) throw new Error('Sinuswert'); return glatt(/überwindet/.test(k.p) ? l / s : l * s); }, 'winkel-gesucht': (k) => { const { a, b } = rechtwinkligNum(k); return glatt((Math.atan2(a, b) * 180) / Math.PI); },
  },
  'M09-KRE-01': {
    kreisteil: opt((o, k) => { const t = KREISTEIL.filter(([re]) => re.test(k.p)); if (t.length !== 1) throw new Error(`Fachbegriff: ${t.length} Treffer`); return o === t[0]![1]; }),
    'umfang-mit-pi': (k) => pinah(sektor(radius(k), 360).bogen), 'flaeche-mit-pi': (k) => pinah(sektor(radius(k), 360).flaeche), 'naeherung-mit-22-siebteln': (k) => { const r = br(radius(k)); return mal(br(22, 7), /Umfang/.test(k.p) ? mal(br(2), r) : quadrat(r)); },
    'radius-gesucht': (k) => { const f = wert(/= (\d+)\\pi/.exec(k.f)![1]!); return /^A/.test(k.f) ? wurzel(f) : durch(f, br(2)); }, kreisring: '(b-a)*(b+a)', 'flaeche-aus-umfang': (k) => quadrat(durch(wert(/u = (\d+)\\pi/.exec(k.f)![1]!), br(2))),
  },
  'M09-KRE-02': {
    'winkel-aus-teilen': (k) => { const [n, m = br(1)] = zahlenAus(k.p) as [W, W?]; return durch(mal(br(360), m), n); }, 'anteil-am-kreis': (k) => { const [a, b, m] = ['A', 'B', 'M'].map((n) => pkt(k.skizze, n)) as [P, P, P]; const g = zahlenAus(k.p)[0]!; if (!nah(winkel(m, a, b), num(g))) throw new Error('Skizze'); return durch(g, br(360)); },
    'bogen-mit-pi': (k) => pinah(sektor(...(k.n.slice(0, 2) as [number, number])).bogen), 'sektorflaeche-mit-pi': (k) => pinah(sektor(...(k.n.slice(0, 2) as [number, number])).flaeche),
    segment: opt((o, k) => { const [r, g] = zahlenAus(k.p).map(num) as [number, number]; const s = sektor(r, g).flaeche - 0.5 * r * r * Math.sin((g * Math.PI) / 180); return nah(num(wert(o.replace(/\\ \\text\{cm\}\^2/, ''))), s, 1e-6); }),
    'zusammengesetzte-figur': (k) => { const [l, r] = zahlenAus(k.p).map(num) as [number, number]; const ganzes = /Runde/.test(k.p) ? 2 * l + sektor(r, 360).bogen : 2 * r * l + sektor(r, 360).flaeche; const f = k.f.split('=')[1]!.replace(/\\ \\text\{m\}(?:\^2)?/, ''); const [f0, f1] = [num(wert(f.replace('\\square', '0'))), num(wert(f.replace('\\square', '1')))]; return glatt(Math.round(((ganzes - f0) / (f1 - f0)) * 1000) / 1000); },
    'winkel-gesucht': (k) => { const r = zahlenAus(k.p)[0]!; const b = num(wert(k.f.split('=')[1]!.replace(/\\ \\text\{\w+\}(?:\^2)?/, ''))); return glatt(Math.round(/^b/.test(k.f) ? (b * 180) / Math.PI / num(r) : (b * 360) / Math.PI / num(r) ** 2)); },
  },
  'M09-LIN-01': {
    'achsenabschnitt-ablesen': (k) => { const [a, b] = linie(k, 'g'); return glatt(a[1] - (a[0] * (b[1] - a[1])) / (b[0] - a[0])); }, 'steigung-und-achsenabschnitt': opt((o, k) => { const [m, t] = mt(gerade(k.f)); const [, a, b] = /m = (.+?), \\; t = (.+)$/.exec(o)!; return gleich(wert(a!), m) && gleich(wert(b!), t); }), 'gleichung-zum-graphen': opt((o, k) => linie(k, 'g').every(([x, y]) => nah(num(wert(gerade(o), { x })), y))),
    'steigung-aus-zwei-punkten': (k) => { const [a, b] = abKoord(k) as [[W, W], [W, W]]; return durch(minus(b[1], a[1]), minus(b[0], a[0])); }, 'tarife-vergleichen': 'a/(c-b)', 'nullstelle-berechnen': (k) => loeseLinear(`${gerade(k.f)}=0`) as W, 'punkt-auf-gerade': opt((o, k) => { const [x, y] = paar(o); return gleich(wert(gerade(k.f), { x }), y); }),
  },
  'M09-LIN-02': {
    'besondere-gerade': opt((o, k) => { const f = k.f.replace(/^.*?:\}?\\ /, ''); if (/^x =/.test(f)) return /y-Achse/.test(o); const [m, t] = mt(gerade(f)); return num(m) === 0 ? num(t) !== 0 && /x-Achse/.test(o) : num(t) === 0 && /Ursprung/.test(o); }),
    'parallele-gerade': opt((o, k) => { const [a, b] = [mt(gerade(k.f)), mt(gerade(o))]; return gleich(a[0], b[0]) && !gleich(a[1], b[1]); }), 'orthogonale-steigung': (k) => durch(br(-1), mt(gerade(k.f))[0]), 'punkt-und-steigung': (k) => { const m = wert(/m = (.+?), *\\quad/.exec(k.f)![1]!); const [x, y] = abKoord(k)[0]!; return minus(y, mal(m, x)); },
    'lot-durch-punkt': (k) => { const m = durch(br(-1), mt(gerade(k.f))[0]); const [x, y] = abKoord(k)[0]!; return minus(y, mal(m, x)); }, 'gerade-durch-zwei-punkte': opt((o, k) => abKoord(k).length === 2 && abKoord(k).every(([x, y]) => gleich(wert(gerade(o), { x }), y))),
  },
  'M09-LGS-01': {
    probe: opt((o, k) => { const [x, y] = paar(o); return system(k.f).every((g) => erfuellt(g, { x, y })) && LGS(k).length === 2; }), schnittpunkt: opt((o, k) => { const [x, y] = paar(o); const l = LGS(k); return gleich(x, l[0]) && gleich(y, l[1]); }), 'gleichsetzen-einfach': LGSX, einsetzen: LGSX, 'einsetzen-mit-umstellen': LGSX,
    eintrittspreise: (k) => { const s = k.p.split(/(?<=€\.) /); const gl = s.slice(0, 2).map((x) => { const [a, b] = personen(x); return `${a}\\cdot x+${b}\\cdot y=${wText(zahlenAus(x).at(-1)!)}`; }) as [string, string]; const l = loeseSystem(gl) as [W, W]; if (l.some((x) => num(x) <= 0)) throw new Error('Preis nicht positiv'); return l[/für ein Kind/.test(s[2]!) ? 0 : 1]; },
  },
  'M09-LGS-02': {
    addieren: LGSX, 'mit-faktor': LGSX, 'was-faellt-weg': opt((o, k) => { const [a, b] = system(k.f).map((g) => `(${g.split('=')[0]!.replace(/^\s*\\ /, '')})`) as [string, string]; const s = `${a}+${b}`; const c = (v: 'x' | 'y'): boolean => num(minus(wert(s, { x: 0, y: 0, [v]: 1 }), wert(s, { x: 0, y: 0 }))) === 0; return /keine Variable/.test(o) ? !c('x') && !c('y') : c(/fällt x/.test(o) ? 'x' : 'y'); }),
    'anzahl-der-loesungen': opt((o, k) => { const l = loeseSystem(system(k.f)); return o === (l === null ? 'keine Lösung' : l === 'alle' ? 'unendlich viele Lösungen' : 'genau eine Lösung'); }),
    zahlenraetsel: (k) => { const [s, t] = k.n as [number, number]; const l = loeseSystem([`x+y=${s}`, `${/Doppelten/.test(k.p) ? 2 : 3}x+y=${t}`]) as [W, W]; return l[/erste Zahl\?/.test(k.p) ? 0 : 1]; },
    'parameter-gesucht': (k) => { const ziel = /keine Lösung/.test(k.p) ? null : 'alle'; const m = bis(-300, 300).filter((q) => loeseSystem(system(k.f.replace('\\square', `(${q})`))) === ziel); if (m.length !== 1) throw new Error(`${m.length} mögliche Zahlen`); return br(m[0]!); },
  },
  'M09-WKT-01': {
    laplace, 'maechtigkeit-ergebnisraum': (k) => { const z = [...k.p.matchAll(/mit (\p{L}+) verschiedenen/gu)].map((m) => wortZahl(m[1]!)); return br(z.length === 2 ? z[0]! * z[1]! : z[0]! ** (/dreimal/.test(k.p) ? 3 : 2)); },
    'laplace-experiment-erkennen': opt((o) => urteil(o, /^(?:aus gut gemischten|ein Glücksrad mit gleich|eine Münze|einen Spielwürfel)/, /^(?:ein Glücksrad mit verschieden|eine Streichholz|einen (?:Baustein|Elfmeter|Kronkorken|Reißnagel))/)), gegenereignis: (k) => minus(br(1), wert(k.f.split('=')[1]!)),
    'bester-schaetzwert': opt((o, k) => { const s = [...k.p.matchAll(/bei (\d+(?:\s\d{3})?) Würfen zu (\d+) %/g)].map((m) => [Number(m[1]!.replace(/\s/g, '')), Number(m[2])] as const); if (s.length !== 3) throw new Error('Serien'); const best = s.reduce((a, b) => (b[0] > a[0] ? b : a)); return o === `etwa ${best[1]} %`; }), 'schaetzwert-nutzen': 'b*c/a', 'fehlende-kugeln': (k) => { const r = zahlenAus(k.p)[0]!; return minus(durch(r, wert(k.f.split('=')[1]!)), r); },
  },
  'M09-WKT-02': {
    'gluecksrad-anteil': 'a/360', 'lostrommel-prozent': (k) => { const [n, g] = zahlenAus(k.p) as [W, W]; return durch(mal(br(100), g), n); }, 'winkel-am-gluecksrad': 'a*360/100', 'anzahl-der-gewinne': (k) => { const [n, p] = zahlenAus(k.p) as [W, W]; const g = durch(mal(n, p), br(100)); return /Wie viele Nieten/.test(k.p) ? minus(n, g) : g; }, 'anteil-vom-anteil': 'a*(b*c+(100-b)*d)/10000',
    'lose-hinzufuegen': (k) => { const [g, n = br(1)] = zahlenAus(k.p) as [W, W?]; const p = wert(k.f.split('=')[1]!); const x = minus(minus(durch(g, p), g), n); if (!ganz(x) || num(x) <= 0) throw new Error('Anzahl'); return x; },
  },
  'M09-BEG-01': {
    'rechtwinklig-pruefen': (k) => { const [a, b, c] = zahlenAus(k.p).map(num).sort((x, y) => x - y) as [number, number, number]; const r = a * a + b * b === c * c; return belegung(c * c, r ? 'gleich' : 'verschieden', `${r ? '' : 'nicht '}rechtwinklig`); }, 'parallele-geraden': (k) => { if (loeseSystem(system(k.f)) !== null) throw new Error('nicht parallel'); return 'Steigung¦y-Achsenabschnitte¦parallel¦keine Lösung'; },
    'wurzel-aus-quadrat': (k) => { const x = num(wert(k.f)); return belegung(x * x, 'nicht negative', x); }, 'nicht-fifty-fifty': (k) => { const [r, b] = k.n as [number, number]; if (r === b) throw new Error('doch gleich wahrscheinlich'); return `Kugel¦${r + b}¦${r}¦${r}/${r + b}`; },
    'punkt-auf-gerade': (k) => { const [x, y] = paareAus(k.p.replace(/−/g, '-'))[0]!; const v = wert(gerade(k.f), { x }); const auf = gleich(v, y); return `y = ${belegung(v)}¦${auf ? '' : 'nicht '}die y-Koordinate von S¦${auf ? '' : 'nicht '}auf der Geraden g`; }, 'kreis-vergroessern': (k) => { const n = k.n[0]!; return `${n * n}r² · π¦${n * n}¦${n}`; },
  },
  'M09-ERG-01': {
    'gegenereignis-als-menge': opt((o, k) => { const n = /1 bis (\d+)/.exec(k.p) ? Number(/1 bis (\d+)/.exec(k.p)![1]) : 6; const e = ereignis(quote(k)); return mengeGleich(new Set(menge(o)!.map(num)), new Set(bis(1, n).filter((x) => !e(x)))); }), 'wurzel-aus-quadrat': TERM, 'potenz-einer-wurzel': (k) => glatt(num(wert(k.f))),
    fixgerade: opt((o, k) => { const durchZ = !/nicht durch Z/.test(k.p); return /dieselbe Gerade wie g/.test(o) ? durchZ : /parallel, aber nicht/.test(o) ? !durchZ : /senkrecht/.test(o) ? false : /verläuft nicht durch Z/.test(o) ? !durchZ : durchZ; }),
    'faktor-am-kreis': (k) => (/^Der Radius/.test(k.p) ? quadrat(k.z[0]!) : wurzel(k.z[0]!)), 'gleichungssystem-am-graphen': (k) => { const s = k.f.split('\\qquad').map((x) => x.replace(/^.*?\}\\ /, '')) as [string, string]; const l = loeseSystem(s) as [W, W]; const geraden = k.skizze.linien.map((x) => [pkt(k.skizze, x.von), pkt(k.skizze, x.bis)] as [P, P]); if (!s.every((g) => geraden.some((x) => x.every(([u, v]) => nah(num(wert(g.split('=')[1]!, { x: u })), v))))) throw new Error('Graph passt nicht zu den Gleichungen'); return l; },
  },
  'M09-FEH-01': {
    'kathete-berechnen': zeileOpt((k) => { const [h, x] = zahlenAus(k.p) as [W, W]; return fehlerzeile([minus(quadrat(h), quadrat(x)), ...rechenzeilen(k.f).map((z) => { const r = wert(z.split('=')[1]!); return /\^/.test(z.split('=')[0]!) ? r : quadrat(r); })]); }),
    'einsetzen-in-gleichung': zeileOpt((k) => { const [, t, g] = /y = (.+?) in die Gleichung (.+?) ein/.exec(k.p.replace(/−/g, '-'))!; return loesungszeile([g!.replace(/y/, `\\cdot(${t})`).replace(/([+-]) ?\\cdot/, '$1'), ...rechenzeilen(k.f)].join('\\\\'), (z) => wText(loeseLinear(z) as W)); }),
    'falsche-wurzelumformung': opt((o) => { const [l, r] = seiten(o); return !nah(num(wert(l)), num(wert(r)), 1e-9); }),
    kreisflaeche: zeileOpt((k) => { const cm = num(einheit('cm')); const r = radius(k) * cm; const w0 = [Math.PI * r * r, ...rechenzeilen(k.f).map((z) => num(wert(z.split('=')[1]!)))]; const f = w0.slice(1).map((x, i) => (nah(x / w0[i]!, 1, 1e-9) ? 0 : i + 1)).filter(Boolean); if (f.length > 1) throw new Error('mehrere Fehler'); return f[0] ?? 0; }),
    strahlensatz: zeileOpt((k) => { const [za, ac, ab] = zahlenAus(k.p) as [W, W, W]; const soll = mal(ab, strahlFaktor(k)); if (!gleich(soll, durch(mal(ab, plus(za, ac)), za))) throw new Error('Skizze passt nicht'); return fehlerzeile([soll, ...rechenzeilen(k.f).map((z) => loeseLinear(z, 'y') as W)]); }),
  },
  'M09-ANW-01': {
    'gegenereignis-zum-text': opt((o, k) => { const n = k.n[0]!; const e = anzahlMenge(quote(k), n); return mengeGleich(anzahlMenge(o, n), new Set(bis(0, n).filter((x) => !e.has(x)))); }), 'diagonal-durch-die-oeffnung': (k) => RELSUMME(k.z[0]!, k.z[1]!), 'steigung-in-prozent': '100*b/a', radumdrehungen: (k) => durch(mal(k.z[1]!, br(100)), mal(k.z[0]!, br(22, 7))),
    'chance-und-wahrscheinlichkeit': (k) => { const [a, b] = k.m(/stehen (\d+) zu (\d+)/).map(Number) as [number, number]; return br(a, a + b); }, 'umweg-in-prozent': (k) => { const [a, b] = k.z as [W, W]; const d = RELSUMME(a, b); const m = minus(plus(a, b), d); return [m, durch(mal(br(100), m), d)]; },
    'gleichungssystem-zum-text': opt((o, k) => { const [p, q, n, s] = k.n as [number, number, number, number]; const g = lgsOption(o); const l = loeseSystem(g); const soll = loeseSystem([`x+y=${n}`, `${p}x+${q}y=${s}`]) as [W, W]; if (!soll.every((x) => ganz(x) && num(x) > 0)) throw new Error('Anzahlen nicht ganzzahlig'); return Array.isArray(l) && gleich(l[0]!, soll[0]) && gleich(l[1]!, soll[1]); }),
    'gewinn-ab-wann': (k) => { const [f, c, p] = k.n as [number, number, number]; return br(bis(1, 5000).find((n) => p * n > f + c * n)!); }, 'mindestens-einmal': (k) => { const [n, g = 1] = k.n as [number, number?]; const w0 = /dreimal/.test(k.p) ? 3 : 2; let treffer = 0; for (let i = 0; i < n ** w0; i++) { let x = i; let da = false; for (let j = 0; j < w0; j++) { if (x % n < g) da = true; x = Math.floor(x / n); } if (da) treffer++; } return br(treffer, n ** w0); },
  },
};

const AUSNAHMEN: Ausnahmen = {
  formFrage: /M08-DRE-02\|reihenfolge/,
  falscheKette: /M08-GLE-01\|sonderfall/, // nennt bewusst die falsche Aussage „1 = 2“
  ohneAntwort: /M08-DRE-02\|(?:nicht-eindeutig|reihenfolge)|RAU-01\|(?:wahre-groesse|pyramide-hoehe)|EXT-01\|art-des|M08-ERG-01\|nullstellen-pruefen|M08-FEH-01|WUR-01\|abschaetzen|STR-01\|lage|PYT-01\|hypotenuse-als-wurzel|LGS-01\|probe|WKT-01\|bester|M09-ERG-01\|fixgerade|M09-FEH-01|ANW-01\|gleichungssystem-zum-text/,
};
kontrolliere([8, 9], { ...REGELN8, ...REGELN9 }, AUSNAHMEN, 100);
