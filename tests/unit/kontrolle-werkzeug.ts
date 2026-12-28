// Werkzeug der unabhängigen mathematischen Kontrolle (kontrolle-jgst*.test.ts).
// Eigene Bruchrechnung (BigInt), eigener Auswerter für KaTeX und Klartext, eigene Einheiten- und Figurenrechnung.
// Aus src/ kommen nur die Aufgaben selbst und (zum Schluss) die Antwortprüfung, der das unabhängig berechnete Ergebnis vorgelegt wird.
import { describe, expect, it } from 'vitest';
import { generators } from '../../src/math/registry';
import { validateTaskAnswer } from '../../src/math/validation';
import type { BaumKnoten, DiagrammFigure, EbeneFigur, GeoSkizzeFigure, MathTask, SkizzenWinkel, TabelleFigure, TaskFigure } from '../../src/math/types';

// ---------------------------------------------------------------- Zahlen: exakter Bruch, nur bei Wurzeln und π Gleitkomma
export type W = { readonly n: bigint; readonly d: bigint } | number;
const ggt = (a: bigint, b: bigint): bigint => (b === 0n ? (a < 0n ? -a : a) : ggt(b, a % b));
export function br(n: bigint | number, d: bigint | number = 1n): W {
  const p = BigInt(n);
  const q = BigInt(d);
  if (q === 0n) throw new Error('Division durch null');
  const g = ggt(p, q) || 1n;
  const s = q < 0n ? -1n : 1n;
  return { n: (s * p) / g, d: (s * q) / g };
}
export const num = (a: W): number => (typeof a === 'number' ? a : Number(a.n) / Number(a.d));
const zwei = (a: W, b: W, exakt: (x: { n: bigint; d: bigint }, y: { n: bigint; d: bigint }) => W, nah: (x: number, y: number) => number): W =>
  typeof a === 'number' || typeof b === 'number' ? nah(num(a), num(b)) : exakt(a, b);
export const plus = (a: W, b: W): W => zwei(a, b, (x, y) => br(x.n * y.d + y.n * x.d, x.d * y.d), (x, y) => x + y);
export const mal = (a: W, b: W): W => zwei(a, b, (x, y) => br(x.n * y.n, x.d * y.d), (x, y) => x * y);
export const minus = (a: W, b: W): W => plus(a, mal(br(-1n), b));
export const durch = (a: W, b: W): W => {
  if (num(b) === 0) throw new Error('Division durch null');
  return zwei(a, b, (x, y) => br(x.n * y.d, x.d * y.n), (x, y) => x / y);
};
export function gleich(a: W, b: W): boolean {
  if (typeof a !== 'number' && typeof b !== 'number') return a.n === b.n && a.d === b.d;
  return Math.abs(num(a) - num(b)) <= 1e-9 * Math.max(1, Math.abs(num(a)), Math.abs(num(b)));
}
export const kleiner = (a: W, b: W): boolean => (typeof a !== 'number' && typeof b !== 'number' ? a.n * b.d < b.n * a.d : num(a) < num(b) && !gleich(a, b));
export const ganz = (a: W): boolean => typeof a !== 'number' && a.d === 1n;
/** Ganze Zahl oder Gleitkommazahl aus einer Figur; Koordinaten sind auf sechs Stellen gerundet. */
export const w = (x: number | W): W => (typeof x === 'number' && Number.isInteger(x) ? br(x) : x);
function hoch(a: W, e: W): W {
  if (typeof e === 'number' || e.d !== 1n) throw new Error('Exponent nicht ganz');
  if (num(a) === 0 && e.n <= 0n) throw new Error('0^0 oder Division durch null');
  if (typeof a === 'number') return a ** Number(e.n);
  return e.n >= 0n ? br(a.n ** e.n, a.d ** e.n) : br(a.d ** -e.n, a.n ** -e.n);
}
function isqrt(x: bigint): bigint | null {
  let r = BigInt(Math.round(Math.sqrt(Number(x))));
  while (r * r > x) r--;
  while ((r + 1n) * (r + 1n) <= x) r++;
  return r * r === x ? r : null;
}
export function wurzel(a: W): W {
  if (num(a) < 0) throw new Error('Wurzel aus negativer Zahl');
  if (typeof a === 'number') return Math.sqrt(a);
  const [p, q] = [isqrt(a.n), isqrt(a.d)];
  return p !== null && q !== null ? br(p, q) : Math.sqrt(num(a));
}
export const wText = (a: W): string => (typeof a === 'number' ? `≈${a}` : a.d === 1n ? `${a.n}` : `${a.n}/${a.d}`);

// ---------------------------------------------------------------- Einheiten: Primzahlen als Grundeinheiten, damit falsche Größenarten auffallen
const E: Record<string, W> = {};
{
  const m = br(1009);
  const zehn = (k: number): W => (k >= 0 ? br(10n ** BigInt(k)) : br(1n, 10n ** BigInt(-k)));
  const vor: [string, number][] = [['f', -15], ['p', -12], ['n', -9], ['µ', -6], ['μ', -6], ['m', -3], ['', 0], ['k', 3], ['M', 6], ['G', 9], ['T', 12], ['P', 15], ['E', 18]];
  for (const [basis, wert] of [['m', m], ['g', br(1013)], ['W', br(1031)], ['B', br(1033)], ['Hz', br(1039)], ['V', br(1049)], ['A', br(1051)], ['J', br(1061)], ['s', br(1019)]] as const)
    for (const [v, k] of vor) E[v + basis] = mal(zehn(k), wert);
  E['cm'] = mal(zehn(-2), m);
  E['dm'] = mal(zehn(-1), m);
  for (const l of ['mm', 'cm', 'dm', 'm', 'km']) {
    E[`${l}²`] = mal(E[l]!, E[l]!);
    E[`${l}³`] = mal(E[`${l}²`]!, E[l]!);
  }
  E['Ar'] = mal(br(100), E['m²']!);
  E['ha'] = mal(br(10000), E['m²']!);
  for (const [v, k] of [['m', -3], ['c', -2], ['d', -1], ['', 0], ['h', 2]] as const) E[`${v}ℓ`] = mal(zehn(k), E['dm³']!);
  E['Liter'] = E['Litern'] = E['ℓ']!;
  E['t'] = E['Mg']!;
  E['min'] = mal(br(60), E['s']!);
  E['h'] = mal(br(60), E['min']!);
  E['d'] = mal(br(24), E['h']!);
  E['Jahr'] = mal(br(365), E['d']!);
  E['€'] = br(1021);
  E['Euro'] = E['€'];
  E['ct'] = durch(E['€'], br(100));
  E['Cent'] = E['ct'];
  for (const u of ['°', '°C', 'FE', 'LE']) E[u] = br(1);
  E['%'] = br(1, 100);
}
export function einheit(u: string, umgebung = ''): W {
  if (u === 'a') return /\bd\b|Tage|Jahr/.test(umgebung) ? E['Jahr']! : E['Ar']!;
  const e = E[u];
  if (!e) throw new Error(`Einheit unbekannt: ${u}`);
  return e;
}

// ---------------------------------------------------------------- Auswerter für KaTeX und Klartext
/** Macht aus KaTeX und Klartext eine gemeinsame einfache Schreibweise. */
function schlicht(tex: string): string {
  return tex
    .replace(/\\text\{\s*([mcdh]?)\s*\}\s*\\ell|\\ell/g, (_, v: string | undefined) => `⟦${v ?? ''}ℓ⟧`)
    .replace(/\\mu\s*\\text\{\s*(\w+)\s*\}/g, '⟦µ$1⟧')
    .replace(/\\text\{\s*([^{}]*?)\s*\}/g, (_, x: string) => `⟦${x}⟧`)
    .replace(/⟧\^\{?([23])\}?/g, (_, p: string) => (p === '2' ? '²⟧' : '³⟧'))
    .replace(/\^\{?\\circ\}?|°C?/g, '⟦°⟧')
    .replace(/\\,?%|%/g, '⟦%⟧')
    .replace(/(\d)\{,\}(\d|\\overline)/g, '$1.$2')
    .replace(/(\d),(\d|\\overline)/g, '$1.$2')
    .replace(/\\(?:left|right|mathopen|mathclose|bigl?|bigr?|Bigl?|Bigr?|quad|qquad|displaystyle)(?![a-zA-Z])/g, ' ')
    .replace(/\\[,;:! ]|~/g, ' ')
    .replace(/\{\}/g, ' ')
    .replace(/[−–]/g, '-')
    .replace(/\\cdot|·/g, '*')
    .replace(/\\[lr]vert/g, '|')
    .replace(/²/g, '^{2}').replace(/³/g, '^{3}')
    .replace(/⟦([^⟧]*)\^\{(\d)\}⟧/g, (_, u: string, p: string) => `⟦${u}${p === '2' ? '²' : '³'}⟧`);
}
const TOKEN = /\s+|⟦[^⟧]*⟧|\d+\.\d*\\overline\{\d+\}|\d+(?:\.\d+)?|\\(?:[dt]?frac|sqrt|pi|sin|cos|tan|overline|alpha|beta|gamma|delta|varepsilon|varphi|square)|\\[a-zA-Z]+|[A-Za-zα-ω](?:_\{[^}]*\}|_\w|[₀-₉])?'*|[+\-*/:^(){}[\]|]|./gu;
export type Umgebung = Readonly<Record<string, W | number>>;
/** Exakter Wert eines Terms; unbekannte Zeichen und Division durch null werfen. */
export function wert(tex: string, env: Umgebung = {}): W {
  const s = schlicht(tex);
  const t = (s.match(TOKEN) ?? []).filter((x) => x.trim() !== '');
  let i = 0;
  let betragOffen = 0;
  const fehler = (was: string): never => { throw new Error(`${was} in „${tex}“`); };
  const nimm = (x: string): void => { if (t[i++] !== x) fehler(`${x} erwartet`); };
  const gruppe = (auf: string, zu: string): W => { nimm(auf); const x = summe(); nimm(zu); return x; };
  const kurz = (): W => (t[i] === '{' ? gruppe('{', '}') : kern());
  const istZahl = (x: string | undefined): boolean => x !== undefined && /^\d/.test(x);
  function kern(): W {
    const x = t[i];
    if (x === undefined) return fehler('Ende');
    if (x === '(') return gruppe('(', ')');
    if (x === '[') return gruppe('[', ']');
    if (x === '{') return gruppe('{', '}');
    if (x === '|') { i++; betragOffen++; const v = summe(); nimm('|'); betragOffen--; return num(v) < 0 ? mal(br(-1), v) : v; }
    i++;
    if (istZahl(x)) return zahl(x);
    if (/^\\[dt]?frac$/.test(x)) { const p = kurz(); return durch(p, kurz()); }
    if (x === '\\sqrt') return wurzel(kurz());
    if (x === '\\pi' || x === 'π') return Math.PI;
    if (x.startsWith('⟦')) return einheit(x.slice(1, -1), s);
    const v = env[x.replace(/^\\/, '')] ?? env[x];
    if (v === undefined) return fehler(`unbekannt: ${x}`);
    return w(v);
  }
  function zahl(x: string): W {
    const [g, rest = ''] = x.split('.');
    const per = /^(\d*)\\overline\{(\d+)\}$/.exec(rest);
    if (per) {
      const [, v, p] = per as unknown as [string, string, string];
      const nenner = 10n ** BigInt(v.length) * (10n ** BigInt(p.length) - 1n);
      return plus(br(BigInt(g + v), 10n ** BigInt(v.length)), br(BigInt(p), nenner));
    }
    let r = br(BigInt(g + rest), 10n ** BigInt(rest.length));
    if (/^\\[dt]?frac$/.test(t[i] ?? '')) r = plus(r, kern()); // gemischte Zahl
    return r;
  }
  function potenz(): W {
    let b = kern();
    while (t[i] === '^') {
      i++;
      let e: W;
      if (t[i] === '-') { i++; e = mal(br(-1), kern()); } else e = kurz();
      b = hoch(b, e);
    }
    return b;
  }
  const istEnde = (x: string | undefined): boolean => x === undefined || ['+', '-', ')', ']', '}'].includes(x) || (x === '|' && betragOffen > 0);
  function produkt(): W {
    let r = potenz();
    let warEinheit = false;
    for (;;) {
      const x = t[i];
      if (istEnde(x)) return r;
      if (x === '*') { i++; r = mal(r, vorzeichen()); warEinheit = false; continue; }
      if (x === ':' || x === '/') { i++; let q = vorzeichen(); while (t[i]?.startsWith('⟦')) q = mal(q, potenz()); r = durch(r, q); warEinheit = false; continue; }
      const warE: boolean = warEinheit || (t[i - 1] ?? '').startsWith('⟦');
      if (istZahl(x) && warE) return plus(r, produkt()); // „4 m 48 cm“
      if (istZahl(x)) return fehler('zwei Zahlen ohne Malpunkt');
      warEinheit = x!.startsWith('⟦');
      r = mal(r, potenz());
    }
  }
  function vorzeichen(): W {
    if (t[i] === '-') { i++; return mal(br(-1), potenz()); }
    return potenz();
  }
  function summe(): W {
    let r: W | null = null;
    for (;;) {
      let vz = 1;
      if (t[i] === '-') { vz = -1; i++; } else if (t[i] === '+') i++;
      else if (r !== null) return r;
      const p = produkt();
      const q = vz === 1 ? p : mal(br(-1), p);
      r = r === null ? q : plus(r, q);
      if (t[i] !== '+' && t[i] !== '-') return r;
    }
  }
  const r = summe();
  if (i !== t.length) fehler(`Rest ab ${t[i]}`);
  return r;
}
export const versuch = (tex: string, env: Umgebung = {}): W | null => { try { return wert(tex, env); } catch { return null; } };

// ---------------------------------------------------------------- Zahlen und Größen aus dem Text
export function klar(tex: string): string {
  return tex
    .replace(/\\text\{([^{}]*)\}/g, '$1').replace(/\\ell/g, 'ℓ').replace(/\{,\}/g, ',')
    .replace(/\\[ ,;:!]/g, ' ').replace(/\^\{?2\}?/g, '²').replace(/\^\{?3\}?/g, '³').replace(/\^\{?\\circ\}?/g, '°')
    .replace(/\\%/g, '%').replace(/([a-zA-Z])_\{?\w+\}?/g, '$1').replace(/\\mid/g, '|');
}
const zahlRe = /(?<![\d,A-Za-z])(?:(?<![\d)}]\s*|\p{L})[−-])?\d+(?:,\d+)?(?![a-z]\b)/gu;
const deutsch = (s: string): W => wert(s);
export function zahlenAus(text: string): W[] {
  return (text.match(zahlRe) ?? []).map(deutsch);
}
const einheitenListe = Object.keys(E).filter((u) => !['B', 'A', 'V', 'J', 'E'].includes(u)).concat(['a']).sort((a, b) => b.length - a.length);
const groesseRe = new RegExp(`(?<![\\d,])((?:(?<![\\d)}]\\s*|\\p{L})[−-])?\\d+(?:,\\d+)?)\\s?(${einheitenListe.join('|')})(?![\\p{L}\\d²³])`, 'gu');
export function groessenAus(text: string): W[] {
  return [...text.matchAll(groesseRe)].map((m) => mal(deutsch(m[1]!), einheit(m[2]!, text)));
}
function zielEinheit(text: string): W | null {
  const k = [...text.matchAll(/in (?:die |das |den )?\p{L}+ \(([^)\s]+)\)/gu)].at(-1)?.[1] ?? [...text.matchAll(/(?:in|als Dezimalzahl in) ([^\s.]+?)(?: an| um)?\s?\./gu)].at(-1)?.[1];
  if (!k) return null;
  try { return einheit(k, text); } catch { return null; }
}

/** Aufgabe mit Zugriffshilfen für die Regeln. */
export class K {
  readonly p: string;
  readonly f: string;
  readonly text: string;
  constructor(readonly t: MathTask) {
    this.p = t.prompt.replace(/Klasse \d+\s?[a-z]?/g, 'Klasse');
    this.f = t.promptFormula ?? '';
    this.text = `${this.p} ${klar(this.f)}`;
  }
  get z(): W[] { return zahlenAus(this.text); }
  get zf(): W[] { return zahlenAus(klar(this.f)); }
  get n(): number[] { return this.z.map(num); }
  get g(): W[] { return groessenAus(this.text); }
  get u(): W {
    const e = zielEinheit(this.p);
    if (!e) throw new Error('Zieleinheit fehlt im Text');
    return e;
  }
  /** Rechnet einen Kurzterm aus: a, b, c … Zahlen des Textes, A, B, C … Größen mit Einheit, U Zieleinheit. */
  r(term: string): W {
    const env: Record<string, W> = {};
    this.z.forEach((x, i) => (env['abcdefghijklmnopqrstuvwxyz'[i]!] = x));
    this.g.forEach((x, i) => (env['ABCDEFGHIJKLMNOPQRST'[i]!] = x));
    if (/U/.test(term)) env['U'] = this.u;
    return wert(term, env);
  }
  m(re: RegExp): string[] {
    const m = re.exec(this.p) ?? re.exec(this.f) ?? re.exec(this.text);
    if (!m) throw new Error(`Text passt nicht zu ${re}`);
    return m.slice(1);
  }
  get skizze(): GeoSkizzeFigure {
    if (this.t.figure?.kind !== 'geo-skizze') throw new Error('keine Skizze');
    return this.t.figure;
  }
  get tabelle(): TabelleFigure {
    if (this.t.figure?.kind !== 'tabelle') throw new Error('keine Tabelle');
    return this.t.figure;
  }
  get diagramm(): DiagrammFigure {
    if (this.t.figure?.kind !== 'diagramm') throw new Error('kein Diagramm');
    return this.t.figure;
  }
  get eben(): EbeneFigur {
    if (this.t.figure?.kind !== 'ebene-figur') throw new Error('keine ebene Figur');
    return this.t.figure;
  }
  /** Wertetabelle quer (x-Zeile in den Überschriften) oder längs als Paare. */
  get paare(): [W | null, W | null][] {
    const { spalten, zeilen } = this.tabelle;
    const roh: [string, string][] = zeilen.length === 1 && spalten.length > 2
      ? spalten.slice(1).map((s, i) => [s, zeilen[0]![i + 1]!])
      : zeilen.map((r) => [r[0]!, r[1]!]);
    return roh.map(([a, b]) => [zelle(a), zelle(b)]);
  }
}
const zelle = (s: string): W | null => (s.includes('?') || s.trim() === '' ? null : (groessenAus(s)[0] ?? zahlenAus(s)[0] ?? null));

// ---------------------------------------------------------------- Figuren
export type P = readonly [number, number];
export const pkt = (fig: { readonly punkte: readonly { name: string; x: number; y: number }[] }, name: string): P => {
  const q = fig.punkte.find((x) => x.name === name);
  if (!q) throw new Error(`Punkt ${name} fehlt`);
  return [q.x, q.y];
};
export const kreuz = (a: P, b: P): number => a[0] * b[1] - a[1] * b[0];
export const skalar = (a: P, b: P): number => a[0] * b[0] + a[1] * b[1];
export const diff = (a: P, b: P): P => [b[0] - a[0], b[1] - a[1]];
export const abstand = (a: P, b: P): number => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const flaeche = (ps: readonly P[]): number => ps.reduce((s, q, i) => s + kreuz(q, ps[(i + 1) % ps.length]!), 0) / 2;
export const umfang = (ps: readonly P[]): number => ps.reduce((s, q, i) => s + abstand(q, ps[(i + 1) % ps.length]!), 0);
/** Winkel bei s von a nach b gegen den Uhrzeigersinn, 0 bis 360 Grad. */
export const winkel = (s: P, a: P, b: P): number => {
  const [u, v] = [diff(s, a), diff(s, b)];
  const g = (Math.atan2(kreuz(u, v), skalar(u, v)) * 180) / Math.PI;
  return g < -1e-6 ? g + 360 : g;
};
export const innen = (s: P, a: P, b: P): number => { const g = winkel(s, a, b); return g > 180 ? 360 - g : g; };
export const nah = (x: number, y: number, tol = 1e-3): boolean => Math.abs(x - y) <= tol * Math.max(1, Math.abs(y));
/** Rundet einen aus Koordinaten gemessenen Wert auf den nächsten kleinen Bruch; wirft, wenn keiner passt. */
export function glatt(x: number): W {
  for (const d of [1, 2, 4, 5, 10, 3, 8, 20, 25, 50, 100, 1000]) if (Math.abs(x * d - Math.round(x * d)) < 2e-4 * d) return br(Math.round(x * d), d);
  throw new Error(`gemessener Wert ${x} ist nicht glatt`);
}
export const skizzenWinkel = (k: K, w0: SkizzenWinkel): number => winkel(pkt(k.skizze, w0.scheitel), pkt(k.skizze, w0.schenkel1), pkt(k.skizze, w0.schenkel2));
/** Misst den Winkel, dessen Beschriftung mit dem Zeichen beginnt. */
export function winkelMit(k: K, zeichen: string): W {
  const q = k.skizze.winkel.filter((x) => x.beschriftung?.startsWith(zeichen));
  if (q.length !== 1) throw new Error(`Winkel ${zeichen}: ${q.length} Treffer`);
  return glatt(skizzenWinkel(k, q[0]!));
}
export const linie = (k: K, name: string): [P, P] => {
  const l = k.skizze.linien.find((x) => x.name === name);
  if (!l) throw new Error(`Linie ${name} fehlt`);
  return [pkt(k.skizze, l.von), pkt(k.skizze, l.bis)];
};
export const abstandGerade = (q: P, [a, b]: readonly [P, P]): number => Math.abs(kreuz(diff(a, b), diff(a, q))) / abstand(a, b);
export function polyFlaeche(k: K): W {
  const f = k.eben;
  const teil = (rolle: string): number => f.flaechen.filter((x) => x.rolle === rolle).reduce((s, x) => s + Math.abs(flaeche(x.punkte.map((q) => pkt(f, q)))), 0);
  const a = teil('figur') || teil('teil');
  return durch(mal(glatt(a - teil('aussparung')), mal(einheit(f.einheit), einheit(f.einheit))), k.u);
}
export function polyUmfang(k: K): W {
  const f = k.eben;
  const aussen = f.flaechen.find((x) => x.rolle === 'figur')!;
  return durch(mal(glatt(umfang(aussen.punkte.map((q) => pkt(f, q)))), einheit(f.einheit)), k.u);
}
export const blaetter = (k: readonly BaumKnoten[]): number => k.reduce((s, x) => s + (x.kinder.length ? blaetter(x.kinder) : 1), 0);
/** Ergänzt eine Vierfeldertafel nur aus den eingetragenen Zahlen; gibt alle neun Werte zurück. */
export function tafel(zeilen: readonly (readonly string[])[]): (number | null)[][] {
  const m = zeilen.map((r) => r.slice(1).map((s) => (/^\d+$/.test(s) ? Number(s) : null)));
  const reihen = [0, 1, 2].flatMap((i) => [[[i, 0], [i, 1], [i, 2]], [[0, i], [1, i], [2, i]]] as [number, number][][]);
  for (let lauf = 0; lauf < 9; lauf++)
    for (const r of reihen) {
      const v = r.map(([a, b]) => m[a]![b]!) as (number | null)[];
      const leer = v.indexOf(null);
      if (v.filter((x) => x === null).length === 1) {
        const [a, b] = r[leer]!;
        m[a]![b] = leer === 2 ? v[0]! + v[1]! : v[2]! - v[1 - leer]!;
      }
      if (v.every((x) => x !== null) && v[0]! + v[1]! !== v[2]) throw new Error('Vierfeldertafel widerspricht sich');
    }
  return m;
}
export const fragefeld = (zeilen: readonly (readonly string[])[]): number => {
  const i = zeilen.findIndex((r) => r.includes('?'));
  return tafel(zeilen)[i]![zeilen[i]!.indexOf('?') - 1]!;
};

// ---------------------------------------------------------------- Terme vergleichen, Gleichungen lösen
const PROBEN = [br(7, 3), br(-5, 2), br(11, 7), br(13)];
/** Sind zwei Terme an vier „zufälligen“ Bruchstellen gleich? Alle Buchstaben bekommen verschiedene Werte. */
export function gleichwertig(a: string, b: string, positiv = false): boolean {
  return PROBEN.every((q, i) => {
    const env = Object.fromEntries('abcxyzmnpqrstuvwABCT'.split('').map((c, j) => [c, plus(positiv ? (num(q) < 0 ? mal(br(-1), q) : q) : q, br(positiv ? j : j * (i % 2 ? 1 : -1), 3))]));
    const [u, v] = [wert(a, env), wert(b, env)];
    return gleich(u, v);
  });
}
export function seiten(gl: string): [string, string] {
  const s = gl.split('=');
  if (s.length !== 2) throw new Error(`keine Gleichung: ${gl}`);
  return [s[0]!, s[1]!];
}
/** Löst eine lineare Gleichung (auch wenn sich Quadrate aufheben) exakt; 'alle' oder null (keine Lösung) in Sonderfällen. */
export function loeseLinear(gl: string, v = 'x'): W | null | 'alle' {
  const [l, r] = seiten(gl);
  const d = (x: W): W => minus(wert(l, { [v]: x }), wert(r, { [v]: x }));
  const [f0, f1, f2] = [d(br(0)), d(br(1)), d(br(2))];
  const m = minus(f1, f0);
  if (!gleich(minus(f2, f1), m) || !gleich(d(br(-7, 3)), plus(f0, mal(m, br(-7, 3))))) throw new Error(`nicht linear: ${gl}`);
  if (num(m) === 0) return num(f0) === 0 ? 'alle' : null;
  const x = durch(mal(br(-1), f0), m);
  if (!gleich(wert(l, { [v]: x }), wert(r, { [v]: x }))) throw new Error('Probe scheitert');
  return x;
}
export const erfuellt = (gl: string, env: Umgebung): boolean => { const [l, r] = seiten(gl); return gleich(wert(l, env), wert(r, env)); };
/** Gleichungen I und II aus einer aligned-Umgebung. */
export const system = (f: string): [string, string] => {
  const m = [...f.replace(/\\text\{(II?:?)\}/g, '@').replace(/&|\\begin\{aligned\}|\\end\{aligned\}/g, '').matchAll(/@(?:\{:\}|:)?((?:(?!@|\\\\|\\qquad).)+)/g)].map((x) => x[1]!);
  if (m.length !== 2) throw new Error(`System: ${f}`);
  return [m[0]!, m[1]!];
};
/** Löst zwei lineare Gleichungen in x und y nach der cramerschen Regel. */
export function loeseSystem([e1, e2]: readonly [string, string]): [W, W] | 'alle' | null {
  const koeff = (gl: string): [W, W, W] => {
    const [l, r] = seiten(gl);
    const d = (x: number, y: number): W => minus(wert(l, { x: br(x), y: br(y) }), wert(r, { x: br(x), y: br(y) }));
    const c = d(0, 0);
    const [a, b] = [minus(d(1, 0), c), minus(d(0, 1), c)];
    if (!gleich(d(3, -5), plus(c, plus(mal(a, br(3)), mal(b, br(-5)))))) throw new Error('nicht linear');
    return [a, b, mal(br(-1), c)];
  };
  const [a, b, c] = koeff(e1);
  const [p, q, r] = koeff(e2);
  const det = (s: W, t: W, u: W, v: W): W => minus(mal(s, v), mal(t, u));
  const D = det(a, b, p, q);
  if (num(D) === 0) return num(det(c, b, r, q)) === 0 && num(det(a, c, p, r)) === 0 ? 'alle' : null;
  return [durch(det(c, b, r, q), D), durch(det(a, c, p, r), D)];
}
/** Elemente einer aufzählenden Menge „{1; 2}“ bzw. ∅ als Liste. */
export function menge(tex: string): W[] | null {
  if (/emptyset|∅|varnothing/.test(tex)) return [];
  const m = /\\\{(.*)\\\}|\{(.*)\}/.exec(tex.replace(/\\left|\\right|^.*\\setminus/g, ''));
  const inhalt = m?.[1] ?? m?.[2];
  if (inhalt === undefined || /mid/.test(inhalt)) return null;
  return inhalt.split(/;/).map((x) => wert(x));
}
export const gleicheMenge = (a: readonly W[], b: readonly W[]): boolean => a.length === b.length && a.every((x) => b.some((y) => gleich(x, y)));
export const paar = (tex: string): [W, W] => {
  const m = /\((.+?)(?:\\mid|\|)(.+)\)/.exec(tex.replace(/\\left|\\right/g, ''));
  if (!m) throw new Error(`kein Paar: ${tex}`);
  return [wert(m[1]!), wert(m[2]!)];
};
export const paareAus = (text: string): [W, W][] => [...text.matchAll(/\(([^()|]+?)(?:\\mid|\|)([^()|]+?)\)/g)].map((m) => [wert(m[1]!), wert(m[2]!)]);
export const spalte = (tex: string): [W, W][] => [...tex.matchAll(/\\begin\{pmatrix\}(.*?)\\\\(.*?)\\end\{pmatrix\}/g)].map((m) => [wert(m[1]!), wert(m[2]!)]);

// ---------------------------------------------------------------- Wahrheit einer Gleichungs-/Vergleichskette
const RELATION = /(\\approx|\\neq?|\\leq?|\\geq?|(?<!\\widehat\{)=|<|>)(?![a-z])/;
/** Prüft alle auswertbaren Vergleiche einer Formel; Rückgabe: Anzahl geprüfter Vergleiche und falsche Stellen. */
export function pruefeKetten(tex: string): { geprueft: number; falsch: string[] } {
  let geprueft = 0;
  const falsch: string[] = [];
  const roh = (/\\text\{d\}/.test(tex) ? tex.replace(/\\text\{a\}/g, '\\text{Jahr}') : tex).replace(/\\begin\{aligned\}|\\end\{aligned\}|&/g, ' ').replace(/\\widehat\{=\}/g, '≙').replace(/\\,\\%/g, '\\%');
  for (const teil of roh.split(/\\qquad|\\quad|\\\\|\\Rightarrow|\\Leftrightarrow|\\longrightarrow|,\\|, |\\text\{ (?:und|also|für|bis) \}|;\s*\\(?:text|\s)/)) {
    const s = teil.split(RELATION);
    for (let i = 1; i < s.length; i += 2) {
      const [a, b] = [versuch(s[i - 1]!.replace(/^\s*,|,\s*$/g, '')), versuch(s[i + 1]!.replace(/^\s*,|,\s*$/g, ''))];
      if (a === null || b === null) continue;
      geprueft++;
      const rel = s[i]!;
      const ok = rel === '=' ? gleich(a, b)
        : rel === '\\approx' ? Math.abs(num(a) - num(b)) <= 0.501 * 10 ** Math.max(0, Math.floor(Math.log10(Math.abs(num(a)) || 1)))
        : rel.startsWith('\\ne') ? !gleich(a, b)
        : rel === '<' ? kleiner(a, b) : rel === '>' ? kleiner(b, a)
        : rel.startsWith('\\l') ? !kleiner(b, a) : !kleiner(a, b);
      if (!ok) falsch.push(`${s[i - 1]} ${rel} ${s[i + 1]}`.trim());
    }
  }
  return { geprueft, falsch };
}

// ---------------------------------------------------------------- Regeln und Lauf
export type Ergebnis = W | string | null | readonly (W | string)[] | { readonly intervall: string } | { readonly menge: readonly P[] };
/** Rechenregel: Kurzterm, Rechnung oder Bedingung für eine Antwortmöglichkeit (genau die richtige muss sie erfüllen). */
export type Regel = string | ((k: K) => Ergebnis) | { readonly option: (o: string, k: K, figur: TaskFigure | undefined) => boolean } | { readonly pruefe: (k: K) => string | null } | readonly Regel[];
export type Regeln = Record<string, Record<string, Regel>>;
export const opt = (option: (o: string, k: K, figur: TaskFigure | undefined) => boolean): Regel => ({ option });
/** Wert des Terms in der Aufgabenformel (vor „= ?“). */
export const TERM: Regel = (k) => wert(k.f.replace(/=\s*(?:\\;)?\s*(?:\?|\\frac\{\\;\?).*$/, '').replace(/\\;\\xrightarrow.*$/, ''));
/** Antwortmöglichkeit hat denselben Wert wie der Kurzterm. */
export const optWert = (term: string): Regel => opt((o, k) => { const v = versuch(o) ?? groessenAus(o)[0]; return v !== null && v !== undefined && gleich(v, k.r(term)); });
/** Antwortmöglichkeit ist als Term gleichwertig zum Aufgabenterm. */
export const optTerm: Regel = opt((o, k) => gleichwertig(o, k.f));

export interface Befund { ort: string; text: string; erwartet: string; richtig: string }
const zeigeAufgabe = (t: MathTask, l: number, seed: string): string => `${t.generatorId} | ${t.variant} | Niveau ${l} | Seed ${seed}`;
const rat = (q: { n: number; d: number }): W => br(q.n, q.d);
export function erwartet(t: MathTask): string {
  if (t.choices) { const c = t.choices.find((x) => x.id === t.expectedChoiceId); return `${c?.id}) ${c?.formula ?? c?.text}`; }
  if (t.expectedPair) return `(${wText(rat(t.expectedPair.x))} | ${wText(rat(t.expectedPair.y))})`;
  if (t.expectedInterval) return JSON.stringify(t.expectedInterval);
  if (t.eingabe) return JSON.stringify('zulaessig' in t.eingabe ? t.eingabe.zulaessig : 'werte' in t.eingabe ? t.eingabe.werte.map((x) => wText(rat(x))) : 'punkte' in t.eingabe ? t.eingabe.punkte : t.eingabe);
  return wText(rat(t.expected));
}
const komma = (a: W): string => {
  if (typeof a === 'number') return String(a);
  let d = a.d;
  let s = 0;
  while (d % 10n === 0n || d % 5n === 0n || d % 2n === 0n) { d = d % 10n === 0n ? d / 10n : d % 5n === 0n ? d / 5n : d / 2n; s++; }
  if (d !== 1n) return `${a.n}/${a.d}`;
  if (s === 0) return String(a.n);
  const x = (a.n < 0n ? -a.n : a.n) * 10n ** BigInt(s) / a.d;
  const z = x.toString().padStart(s + 1, '0');
  return `${a.n < 0n ? '-' : ''}${z.slice(0, -s)},${z.slice(-s)}`;
};
/** Rohtext, wie ihn das Aufgabenfenster für das unabhängig berechnete Ergebnis übergibt. */
function eingabeText(t: MathTask, e: Ergebnis): string {
  const eins = (x: W): string => {
    if (typeof x === 'number') return String(x);
    if (t.answerType === 'fraction') {
      if (t.requiredForm === 'fraction_denominator') { const f = BigInt(t.targetDenominator!) / x.d; return `${x.n * f}/${x.d * f}`; }
      return x.d === 1n ? `${x.n}` : `${x.n}/${x.d}`;
    }
    if (t.answerType === 'mixed') { const b = x.n < 0n ? -x.n : x.n; return `${x.n < 0n ? '-' : ''}${b / x.d}|${b % x.d}|${x.d}`; }
    return komma(x);
  };
  if (e === null) return '{}';
  if (Array.isArray(e)) return (e as W[]).map(eins).join(t.answerType === 'pair' ? '|' : ';');
  return eins(e as W);
}
const gleichesErgebnis = (e: Ergebnis, t: MathTask): boolean => {
  const einzeln = (x: W | string, q: { n: number; d: number }): boolean => gleich(typeof x === 'string' ? wert(x) : x, rat(q));
  if (t.expectedPair) return Array.isArray(e) && einzeln(e[0], t.expectedPair.x) && einzeln(e[1], t.expectedPair.y);
  if (t.expectedInterval) {
    const v = t.expectedInterval;
    const s = `${v.linksDabei ? '[' : ']'}${v.links ? wText(rat(v.links)) : '-inf'};${v.rechts ? wText(rat(v.rechts)) : 'inf'}${v.rechtsDabei ? ']' : '['}`;
    return typeof e === 'object' && e !== null && 'intervall' in e && e.intervall === s;
  }
  const g = t.eingabe;
  if (g?.art === 'loesungsmenge') return e === null ? g.wert === null : g.wert !== null && einzeln(e as W, g.wert);
  if (g?.art === 'felder') return Array.isArray(e) && e.length === g.werte.length && e.every((x, i) => einzeln(x as W, g.werte[i]!));
  if (g?.art === 'gitter') return typeof e === 'object' && e !== null && 'menge' in e && e.menge.length === g.punkte.length && e.menge.every((p) => g.punkte.some((q) => nah(p[0], q.x) && nah(p[1], q.y)));
  if (g?.art === 'bereich') return e !== null && typeof e !== 'string' && !Array.isArray(e) && (typeof e === 'number' || 'n' in e) && !kleiner(e as W, rat(g.min)) && !kleiner(rat(g.max), e as W);
  if (g?.art === 'reihenfolge') return Array.isArray(e) && g.zulaessig.length === 1 && g.zulaessig[0]!.split(',').every((id, i) => { const s = g.schritte.find((x) => x.id === id)!; return (s.formel ?? s.text) === e[i] || s.text === e[i]; });
  if (g?.art === 'luecken') {
    // Regel liefert je zulässiger Belegung einen mit „¦“ verbundenen Text der Bausteine.
    const name = (id: string): string => g.bausteine.find((x) => x.id === id)!.text;
    const soll = g.zulaessig.map((z) => z.split(',').map(name).join('¦')).sort();
    const ist = (Array.isArray(e) ? [...e] : [e]).map(String).sort();
    return soll.length === ist.length && soll.every((x, i) => x === ist[i]);
  }
  if (e === null || Array.isArray(e) || (typeof e === 'object' && ('intervall' in e || 'menge' in e))) return false;
  return einzeln(e as W | string, t.expected);
};
const zeigeErgebnis = (e: Ergebnis): string => (e === null ? '∅' : Array.isArray(e) ? e.map((x) => (typeof x === 'string' ? x : wText(x as W))).join(' ; ') : typeof e === 'string' ? e : typeof e === 'object' && ('intervall' in e || 'menge' in e) ? JSON.stringify(e) : wText(e as W));

function wende(regel: Regel, k: K): string | null {
  if (Array.isArray(regel)) { for (const r of regel as readonly Regel[]) { const f = wende(r, k); if (f) return f; } return null; }
  const t = k.t;
  if (typeof regel === 'object' && 'option' in regel) {
    if (!t.choices) return 'Regel erwartet Auswahl';
    const wahr = t.choices.filter((c) => regel.option(c.formula ?? c.text, k, c.figure)).map((c) => c.id);
    return wahr.length === 1 && wahr[0] === t.expectedChoiceId ? null : `richtig wäre [${wahr.map((id) => { const c = t.choices!.find((x) => x.id === id)!; return `${id}) ${c.formula ?? c.text}`; }).join(', ')}]`;
  }
  if (typeof regel === 'object' && 'pruefe' in regel) return regel.pruefe(k);
  const e = typeof regel === 'string' ? k.r(regel) : (regel as (k: K) => Ergebnis)(k);
  if (!gleichesErgebnis(e, t)) return zeigeErgebnis(e);
  // Das unabhängig berechnete Ergebnis muss auch von der Antwortprüfung des Spiels angenommen werden.
  if (['number', 'fraction', 'mixed', 'pair', 'solution_set', 'fields'].includes(t.answerType)) {
    const roh = eingabeText(t, typeof e === 'string' ? wert(e) : Array.isArray(e) ? e.map((x) => (typeof x === 'string' ? wert(x) : (x as W))) : e);
    const v = validateTaskAnswer(roh, t);
    if (v.state !== 'correct') return `${roh} wird als ${v.state} bewertet (${v.message})`;
  }
  return null;
}

export const familienDer = (grade: number[]): string[] => generators.filter((g) => grade.includes(g.grade)).map((g) => g.generatorId);
export function* aufgaben(id: string, seeds: number): Generator<{ t: MathTask; l: 1 | 2 | 3; seed: string }> {
  const g = generators.find((x) => x.generatorId === id)!;
  for (const l of [1, 2, 3] as const)
    for (let i = 0; i < seeds; i++) {
      const stage = ([undefined, 1, 2, 3] as const)[i % 4];
      const seed = `kontrolle-${i}`;
      yield { t: g.generate(stage ? { level: l, seed, stage } : { level: l, seed }), l, seed: stage ? `${seed} (Stufe ${stage})` : seed };
    }
}
/** Rechnet alle Aufgaben einer Familie nach; Rückgabe: Befunde und Varianten ohne Regel. */
export function rechneNach(id: string, regeln: Record<string, Regel>, seeds: number): { befunde: Befund[]; ohne: Set<string>; gesehen: Set<string> } {
  const befunde: Befund[] = [];
  const ohne = new Set<string>();
  const gesehen = new Set<string>();
  for (const { t, l, seed } of aufgaben(id, seeds)) {
    gesehen.add(t.variant);
    const regel = regeln[t.variant] ?? regeln['*'];
    if (regel === undefined) { ohne.add(t.variant); continue; }
    if (regel === NUR) continue;
    let f: string | null;
    try { f = wende(regel, new K(t)); } catch (e) { f = `nicht auswertbar: ${(e as Error).message}`; }
    if (f) befunde.push({ ort: zeigeAufgabe(t, l, seed), text: `${t.prompt} ${t.promptFormula ?? ''}`.trim(), erwartet: erwartet(t), richtig: f });
  }
  return { befunde, ohne, gesehen };
}
/** Je Variante und Art des Befunds ein Beispiel. */
export function drucke(b: readonly Befund[]): string {
  const je = new Map<string, Befund[]>();
  for (const x of b) { const k = `${x.ort.split(' | ')[1]} ${x.richtig.slice(0, 22)}`; je.set(k, [...(je.get(k) ?? []), x]); }
  return [...je.values()].slice(0, 8).map((xs) => { const x = xs[0]!; return `${x.ort} (${xs.length} Fälle)\n  Aufgabe: ${x.text}\n  Spiel: ${x.erwartet}\n  Kontrolle: ${x.richtig}`; }).join('\n');
}

// ---------------------------------------------------------------- Allgemeine Invarianten
/** Kein Rechenweg nachgebaut (Begriffs-, Bild- oder Schätzaufgabe ohne Rechnung): nur Invarianten. */
export const NUR: Regel = opt(() => { throw new Error('nur Invarianten'); });

const texteVon = (t: MathTask): string[] => {
  const raus: string[] = [];
  const lauf = (x: unknown): void => {
    if (typeof x === 'string') raus.push(x);
    else if (typeof x === 'number') raus.push(Number.isFinite(x) ? (Object.is(x, -0) ? 'Zahl −0' : '') : 'NaN');
    else if (Array.isArray(x)) x.forEach(lauf);
    else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (k !== 'params') lauf(v);
  };
  lauf(t);
  return raus;
};
const kaputt = /(?:aligned\}|\\text\{ \p{Ll}+ \}|[{(=+]|\\\\|\\quad)\s*(?:&\s*)?(?:\\ )?\\cdot|NaN|Periode \p{Lu}{2}|undefined|Infinity|\[object|(?<![\d,}a-zA-Z)\]]\s*)[−-]\s?0(?![\d,{.^]|\s*[<>]|\s*\\)|\\frac\{[^{}]*\}\{0\}|\+\s*[−-]\s*\d|[−-]\s*[−-]\s*\d/u;
export interface Ausnahmen {
  /** Varianten, in denen zwei wertgleiche Schreibweisen zur Auswahl gehören dürfen (die Aufgabe fragt nach der Form). */
  readonly formFrage?: RegExp;
  /** Varianten, deren Hinweise oder Lösung eine falsche Rechnung zitieren (Fehlersuche). */
  readonly falscheKette?: RegExp;
  /** Varianten, deren Lösung die Antwort nicht als Zahl oder Wortlaut nennt. */
  readonly ohneAntwort?: RegExp;
}
const glattText = (s: string): string => klar(s).replace(/\\(?:left|right|cdot|;|,)|[\s{}()]/g, '').replace(/[−–]/g, '-').toLowerCase();
/** Nennt der Text den Wert als Zahl, Bruch, gemischte Zahl oder Dezimalzahl? */
function nenntWert(formel: string, text: string, e: W): boolean {
  const stuecke = [...zahlenAus(`${text} ${klar(formel)}`)];
  for (const m of formel.matchAll(/-?\s*\d*\s*\\[dt]?frac\{[^{}]+\}\{[^{}]+\}|-?\d+(?:\{,\}\d+)?(?:\\overline\{\d+\})?/g)) { const v = versuch(m[0]); if (v) stuecke.push(v); }
  for (const m of text.matchAll(/([−-]?)(\d+)\/(\d+)/g)) if (m[3] !== '0') stuecke.push(br(BigInt(m[2]!) * (m[1] ? -1n : 1n), BigInt(m[3]!)));
  for (const teil of formel.split(/=|\\qquad|\\quad|\\approx/)) { const v = versuch(teil); if (v !== null) stuecke.push(v); }
  return stuecke.some((x) => gleich(x, e));
}
export function invarianten(t: MathTask, aus: Ausnahmen = {}): string[] {
  const f: string[] = [];
  const k = `${t.generatorId}|${t.variant}`;
  for (const s of texteVon(t)) if (kaputt.test(s)) f.push(`verdächtiger Text: ${s}`);
  if (t.choices) {
    const o = t.choices.map((c) => (c.figure ? JSON.stringify(c.figure) : (c.formula ?? c.text)).trim());
    if (new Set(o).size !== o.length) f.push('doppelte Antwortmöglichkeit');
    if (new Set(t.choices.map((c) => c.id)).size !== o.length || t.choices.filter((c) => c.id === t.expectedChoiceId).length !== 1) f.push('nicht genau eine richtige Antwort');
    if (o.length < 2) f.push('weniger als zwei Antwortmöglichkeiten');
    if (!aus.formFrage?.test(k) && !t.choices.some((c) => c.figure))
      for (let i = 0; i < o.length; i++) for (let j = i + 1; j < o.length; j++) if ([t.choices[i]!.id, t.choices[j]!.id].includes(t.expectedChoiceId!) && gleichBedeutend(o[i]!, o[j]!)) f.push(`gleichwertige Antworten: ${o[i]} und ${o[j]}`);
  }
  if (t.solution.length === 0) f.push('Lösung fehlt');
  if (!aus.falscheKette?.test(k))
    for (const s of [t.hint1, t.hint2, ...t.solution]) if (s?.formula) for (const x of pruefeKetten(s.formula).falsch) f.push(`falsche Rechnung in Hinweis/Lösung: ${x}`);
  // Beschriftete Winkel und Rechte-Winkel-Zeichen stimmen mit der Zeichnung überein.
  if (t.figure?.kind === 'geo-skizze')
    for (const x of t.figure.winkel) {
      const soll = x.recht ? 90 : /^(?:\S+ = )?(\d+(?:,\d+)?)°$/.exec(x.beschriftung ?? '')?.[1]?.replace(',', '.');
      const fig = t.figure;
      const ist = winkel(pkt(fig, x.scheitel), pkt(fig, x.schenkel1), pkt(fig, x.schenkel2));
      if (soll !== undefined && Math.abs(Number(soll) - ist) > 0.6) f.push(`Winkel ${x.beschriftung ?? '90°'} ist mit ${ist.toFixed(1)}° gezeichnet`);
    }
  // Antwort in der Lösung: gesucht wird in den letzten beiden Schritten.
  const ende = t.solution.slice(-2);
  const [ef, et] = [ende.map((s) => s.formula ?? '').join(' \\qquad '), ende.map((s) => s.text ?? '').join(' ')];
  if (!aus.ohneAntwort?.test(k)) {
    let ok = true;
    if (t.choices && !t.choices.some((c) => c.figure)) {
      const c = t.choices.find((x) => x.id === t.expectedChoiceId)!;
      const ziel = glattText(c.formula ?? c.text).replace(/[.]$/, '');
      ok = glattText(`${ef} ${et}`).includes(ziel) || glattText(`${ef} ${et}`).includes(glattText(c.text).replace(/[.]$/, ''));
    } else if (['number', 'fraction', 'mixed'].includes(t.answerType)) ok = nenntWert(ef, et, rat(t.expected));
    else if (t.expectedPair) ok = nenntWert(ef, et, rat(t.expectedPair.x)) && nenntWert(ef, et, rat(t.expectedPair.y));
    else if (t.eingabe?.art === 'felder') ok = t.eingabe.werte.some((q) => nenntWert(ef, et, rat(q)));
    if (!ok) f.push(`letzte Lösungsschritte nennen die Antwort nicht: ${et} ${ef}`);
  }
  if (t.answerType === 'number' || t.answerType === 'fraction' || t.answerType === 'mixed') {
    const e = rat(t.expected);
    if (t.expected.d === 0) f.push('Nenner null');
    if (/Wie viele (?!Grad|Stunden|Kilometer|Liter|Meter|Minuten|Zentimeter|Prozent)\p{Lu}/u.test(t.prompt) && !t.eingabe && !/als gemischte Zahl/.test(t.prompt) && !ganz(e)) f.push('Anzahl ist nicht ganz');
    if (/Wie viele (?!Punkte)\p{Lu}|(?<!Bahn)Länge|Umfang|Flächeninhalt|Volumen|Radius|Durchmesser|Abstand|Oberfläche|Wahrscheinlichkeit|(?:Berechne|Bestimme) den Winkel/u.test(t.prompt) && !/Hochzahl/.test(t.prompt) && num(e) < 0) f.push('negatives Ergebnis für eine Größe oder Anzahl');
    if (/Wahrscheinlichkeit|relative Häufigkeit/.test(t.prompt) && /als Bruch/.test(t.prompt) && num(e) > 1) f.push('Wahrscheinlichkeit über 1');
  }
  return f;
}
function gleichBedeutend(a: string, b: string): boolean {
  if (/[<>=∈∉]|\\(?:in|notin|mid|nmid|parallel|perp|text|sphericalangle|le|ge)\b/.test(a + b)) return false;
  const [u, v] = [versuch(a), versuch(b)];
  if (u !== null && v !== null) return gleich(u, v);
  if (/^[^\\]*\p{L}{2}/u.test(a) || /\p{L}{3}/u.test(b.replace(/\\[a-z]+/g, ''))) return false;
  try { return gleichwertig(a, b, true); } catch { return false; }
}

/** Prüft alle Familien der Jahrgangsstufen: Nachrechnung nach Regeln und Invarianten. */
export function kontrolliere(grade: number[], regeln: Regeln, aus: Ausnahmen, seeds: number): void {
  describe.each(familienDer(grade))('%s', (id) => {
    const r = regeln[id] ?? {};
    it('Ergebnis stimmt mit der unabhängigen Rechnung überein', () => {
      const erg = rechneNach(id, r, seeds);
      expect([...erg.ohne], 'Varianten ohne Regel').toEqual([]);
      expect(erg.befunde.length, `\n${drucke(erg.befunde)}\n`).toBe(0);
    }, 30_000);
    it('erfüllt die allgemeinen Invarianten', () => {
      const b: Befund[] = [];
      for (const { t, l, seed } of aufgaben(id, seeds)) for (const text of invarianten(t, aus)) b.push({ ort: zeigeAufgabe(t, l, seed), text: `${t.prompt} ${t.promptFormula ?? ''}`.trim(), erwartet: erwartet(t), richtig: text });
      expect(b.length, `\n${drucke(b)}\n`).toBe(0);
    }, 30_000);
  });
}

// ---------------------------------------------------------------- Gemeinsame Bausteine der Regeln
const TAG: Record<string, string> = { Mo: 'Montag', Di: 'Dienstag', Mi: 'Mittwoch', Do: 'Donnerstag', Fr: 'Freitag', Sa: 'Samstag', So: 'Sonntag' };
const MONAT: Record<string, string> = { Jan: 'Januar', Feb: 'Februar', Mrz: 'März', Mär: 'März', Apr: 'April', Jun: 'Juni', Jul: 'Juli', Aug: 'August', Sep: 'September', Okt: 'Oktober', Nov: 'November', Dez: 'Dezember' };
/** Werte des Diagramms in der Reihenfolge, in der ihre Kategorien im Text (ohne Titel) vorkommen. */
export function genannt(k: K): W[] {
  const d = k.diagramm;
  const text = k.p.replace(d.titel, '');
  return d.kategorien
    .map((c, i) => {
      const name = TAG[c] ?? MONAT[c] ?? c;
      const re = /^\d+$/.test(c) ? new RegExp(`(?<!\\d)${c}(?=(?:\\.|\\s+)(?:und \\d+\\. )?\\s*(?:Woche|Tag|Stunde|Monat|Jahr))`) : new RegExp(`(?<![\\p{L}\\d])${name.replace(/[.+]/g, '\\$&')}(?![\\p{L}\\d])`, 'u');
      return [text.search(re), br(d.werte[i]!)] as const;
    })
    .filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
}
export const dSumme = (k: K): W => k.diagramm.werte.reduce<W>((s, x) => plus(s, w(x)), br(0));
/** Anteile des Kreisdiagramms in der Reihenfolge der Nennung im Text. */
export function anteile(k: K): W[] {
  const f = k.t.figure;
  if (f?.kind !== 'kreisdiagramm') throw new Error('kein Kreisdiagramm');
  if (!gleich(f.sektoren.reduce<W>((s, x) => plus(s, rat(x.anteil)), br(0)), br(1))) throw new Error('Sektoren ergeben kein Ganzes');
  const text = k.p.replace(f.titel, '');
  return f.sektoren.map((s) => [text.indexOf(s.beschriftung), rat(s.anteil)] as const).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
}
export const wortZahl = (s: string): number => {
  const i = [/ein(?:mal|fach)?|gleich/, /dopp|zwei|halb/, /drei/, /vier/, /fünf/, /sechs/, /sieben/, /acht/, /neun/, /zehn/].findIndex((re) => new RegExp(`^(?:${re.source})`).test(s.toLowerCase()));
  if (i < 0) throw new Error(`Zahlwort ${s}`);
  return i + 1;
};
export const istPrim = (n: number): boolean => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
export const bis = (a: number, b: number): number[] => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
/** Alle Anordnungen von k verschiedenen Elementen. */
export const anordnungen = <T>(m: readonly T[], k: number): T[][] => (k === 0 ? [[]] : m.flatMap((x, i) => anordnungen([...m.slice(0, i), ...m.slice(i + 1)], k - 1).map((r) => [x, ...r])));
export const summeVon = (x: readonly W[]): W => x.reduce(plus, br(0));
export const sortiert = <T>(x: readonly T[], v: (a: T) => W): T[] => [...x].sort((a, b) => (kleiner(v(a), v(b)) ? -1 : kleiner(v(b), v(a)) ? 1 : 0));
/** Schritte einer Ordnungsaufgabe als Formel oder Text. */
export const schritte = (k: K): string[] => { const e = k.t.eingabe; if (e?.art !== 'reihenfolge') throw new Error('keine Reihenfolge'); return e.schritte.map((s) => s.formel ?? s.text); };
export const ordne: Regel = (k) => sortiert(schritte(k), (s) => groessenAus(s)[0] ?? versuch(s) ?? zahlenAus(s)[0]!);
/** Runden auf die Stelle 10^s (s darf negativ sein), kaufmännisch. */
export function runde(x: W, s: number): W {
  const e = s >= 0 ? br(10n ** BigInt(s)) : br(1n, 10n ** BigInt(-s));
  const q = durch(x, e);
  if (typeof q === 'number') return mal(br(Math.round(q)), e);
  const betrag = q.n < 0n ? -q.n : q.n;
  const g = (2n * betrag + q.d) / (2n * q.d);
  return mal(br(q.n < 0n ? -g : g), e);
}
/** Richtung zweier Geraden der Skizze: parallel, senkrecht oder keines. */
export function lage(k: K, a: string, b: string): 'parallel' | 'senkrecht' | 'keins' {
  const [u, v] = [diff(...linie(k, a)), diff(...linie(k, b))];
  return nah(kreuz(u, v), 0, 1e-4) ? 'parallel' : nah(skalar(u, v), 0, 1e-4) ? 'senkrecht' : 'keins';
}
/** Wahrheit von „g ∥ h“, „g ∦ h“, „g ⊥ h“, „g ⊥̸ h“ in der Skizze. */
export function lageAussage(o: string, k: K): boolean {
  const m = /([a-z])\s*(\\not\s*\\?(?:perp|parallel)|\\nparallel|\\parallel|\\perp|\\not\\perp)\s*([a-z])/.exec(o);
  if (!m) throw new Error(`Aussage ${o}`);
  const wahr = lage(k, m[1]!, m[3]!) === (m[2]!.includes('perp') ? 'senkrecht' : 'parallel');
  return /not|npar/.test(m[2]!) ? !wahr : wahr;
}
/** Wahrheit von „P ∈ g“, „P ∉ Strecke AB“ in der Skizze. */
export function elementAussage(o: string, k: K): boolean {
  const m = /([A-Z])\s*(\\in|\\notin)\s*(.+)/.exec(o)!;
  const strecke = /([A-Z])\s*([A-Z])/.exec(m[3]!.replace(/\\[a-z]+/g, ''));
  const q = pkt(k.skizze, m[1]!);
  const [a, b] = strecke ? [pkt(k.skizze, strecke[1]!), pkt(k.skizze, strecke[2]!)] : linie(k, m[3]!.trim());
  const drin = nah(kreuz(diff(a, b), diff(a, q)), 0, 1e-4) && (!strecke || skalar(diff(q, a), diff(q, b)) <= 1e-6);
  return m[2] === '\\in' ? drin : !drin;
}
/** Alle besonderen Vierecksarten, die auf vier Punkte zutreffen (inklusive Sichtweise). */
export function viereckArten(p: readonly P[]): Set<string> {
  const [a, b, c, d] = p as [P, P, P, P];
  const s = [abstand(a, b), abstand(b, c), abstand(c, d), abstand(d, a)] as const;
  const par = (x: P, y: P, u: P, v: P): boolean => nah(kreuz(diff(x, y), diff(u, v)), 0, 1e-4);
  const [p1, p2] = [par(a, b, c, d), par(b, c, d, a)];
  const recht = nah(skalar(diff(a, b), diff(b, c)), 0, 1e-4);
  const r = new Set<string>();
  if (p1 && p2) r.add('Parallelogramm');
  if (p1 && p2 && nah(s[0], s[1])) r.add('Raute');
  if (p1 && p2 && recht) r.add('Rechteck');
  if (r.has('Raute') && r.has('Rechteck')) r.add('Quadrat');
  if ((nah(s[0], s[1]) && nah(s[2], s[3])) || (nah(s[1], s[2]) && nah(s[3], s[0]))) r.add('Drachenviereck');
  if ((p1 && !p2 && nah(s[1], s[3])) || (p2 && !p1 && nah(s[0], s[2])) || r.has('Rechteck')) r.add('gleichschenkliges Trapez');
  return r;
}
/** Genauester Name unter den zutreffenden Arten. */
export const viereckName = (p: readonly P[]): string => ['Quadrat', 'Rechteck', 'Raute', 'Parallelogramm', 'gleichschenkliges Trapez', 'Drachenviereck'].find((x) => viereckArten(p).has(x)) ?? 'allgemein';
/** Beispielvierecke: allgemeine Vertreter jeder Art; eine Aussage „für jedes …“ muss bei allen gelten. */
export const VERTRETER: Record<string, P[][]> = {
  Parallelogramm: [[[0, 0], [5, 1], [7, 4], [2, 3]], [[0, 0], [6, 0], [7, 5], [1, 5]]],
  Raute: [[[0, 0], [5, 0], [8, 4], [3, 4]], [[-3, 0], [0, -1], [3, 0], [0, 1]]],
  Rechteck: [[[0, 0], [6, 0], [6, 2], [0, 2]], [[0, 0], [3, 1], [1, 7], [-2, 6]]],
  Quadrat: [[[0, 0], [3, 1], [2, 4], [-1, 3]]],
  Drachenviereck: [[[0, -4], [2, 0], [0, 1], [-2, 0]], [[-1, 0], [0, -2], [1, 0], [0, 5]]],
  'gleichschenkliges Trapez': [[[0, 0], [7, 0], [5, 3], [2, 3]], [[0, 0], [9, 0], [5, 2], [4, 2]]],
};
export function viereckEigenschaft(o: string, p: readonly P[]): boolean {
  const [a, b, c, d] = p as [P, P, P, P];
  const mitte = (x: P, y: P): P => [(x[0] + y[0]) / 2, (x[1] + y[1]) / 2];
  const arten = viereckArten(p);
  if (/halbieren/.test(o)) return nah(abstand(mitte(a, c), mitte(b, d)), 0);
  if (/Diagonalen (?:sind )?(?:stehen )?.*senkrecht|senkrecht aufeinander/.test(o)) return nah(skalar(diff(a, c), diff(b, d)), 0, 1e-4);
  if (/Diagonalen.*gleich lang/.test(o)) return nah(abstand(a, c), abstand(b, d));
  if (/alle(?: vier)? Seiten gleich lang|vier gleich lange Seiten/.test(o)) return [[b, c], [c, d], [d, a]].every(([x, y]) => nah(abstand(x!, y!), abstand(a, b)));
  if (/rechte Winkel/.test(o)) return arten.has('Rechteck');
  if (/gegenüberliegende Seiten(?: sind)? parallel|zwei Paare paralleler Seiten/.test(o)) return arten.has('Parallelogramm');
  if (/achsensymmetrisch/.test(o)) return ['Rechteck', 'Raute', 'Drachenviereck', 'gleichschenkliges Trapez'].some((x) => arten.has(x));
  const ist = /auch ein(?:e)? (\S+)/.exec(o)?.[1]?.replace(/\.$/, '');
  if (ist) return arten.has(ist);
  throw new Error(`Eigenschaft unbekannt: ${o}`);
}
export const jedes = (art: string, o: string): boolean => VERTRETER[art]!.every((v) => viereckEigenschaft(o, v));
/** Minuten seit Mitternacht aller Uhrzeiten im Text. */
export const uhren = (s: string): number[] => [...s.matchAll(/(\d{1,2}):(\d{2})\s*Uhr/g)].map((m) => Number(m[1]) * 60 + Number(m[2]));
/** Wert eines Punktes der Zahlengeraden über zwei beschriftete Striche. */
export function strichWert(k: K, name: string): W {
  const f = k.t.figure;
  if (f?.kind !== 'zahlengerade') throw new Error('keine Zahlengerade');
  const [a, b] = [f.beschriftungen[0]!, f.beschriftungen.at(-1)!];
  const [u, v] = [zahlAusText(a.text), zahlAusText(b.text)];
  const q = f.punkte.find((x) => x.name === name)!;
  return plus(u, mal(durch(minus(v, u), br(b.strich - a.strich)), br(q.strich - a.strich)));
}
const zahlAusText = (s: string): W => versuch(s) ?? zahlenAus(s)[0]!;

/** Eigene Prüfung statt eines einzelnen Ergebnisses; null heißt „stimmt“. */
export const pruefe = (f: (k: K) => string | null): Regel => ({ pruefe: f });
/** Lückenaufgabe: Zeilen mit „@“ für Lücken und die Texte der Bausteine. */
export const luecken = (k: K): { zeilen: string[]; bausteine: string[] } => { const e = k.t.eingabe; if (e?.art !== 'luecken') throw new Error('keine Lücken'); return { zeilen: e.zeilen.map((z) => z.map((x) => ('feld' in x ? '@' : 'text' in x ? x.text : x.formel)).join(' ')), bausteine: e.bausteine.map((b) => b.text) }; };
/** Lückentext aus Zahlen und Wörtern, wie er auf den Bausteinen steht. */
export const belegung = (...x: (W | number | string)[]): string => x.map((y) => (typeof y === 'string' ? y : typeof y === 'number' ? String(y).replace('-', '−').replace('.', ',') : komma(y).replace('-', '−'))).join('¦');
/** Zeilen „Zeile n: … = Term“ einer Fehlersuche; Zeile 0 ist der Ausgangsterm, falls vorhanden. */
export const rechenzeilen = (f: string): string[] => f.replace(/\\begin\{aligned\}|\\end\{aligned\}|\\text\{Zeile \d+:\}|\\quad|&/g, '').split('\\\\').map((z) => z.trim().replace(/^\\ /, '').trim()).filter(Boolean);
/** Nummer der ersten Zeile, deren Wert von der Zeile davor abweicht; 0 = alle richtig. */
export function fehlerzeile(werte: readonly W[]): number {
  const falsch = werte.slice(1).map((x, i) => (gleich(x, werte[i]!) ? 0 : i + 1)).filter(Boolean);
  if (falsch.length > 1) throw new Error(`mehrere Fehlerzeilen: ${falsch.join(', ')}`);
  return falsch[0] ?? 0;
}
export const zeileOpt = (zeile: (k: K) => number): Regel => opt((o, k) => { const n = zeile(k); return n === 0 ? /Alle Zeilen/.test(o) : o === `Zeile ${n}`; });
/** Felder einer Eingabe als Text, Lücken als „@“. */
export const felder = (k: K): string[] => { const e = k.t.eingabe; if (e?.art !== 'felder') throw new Error('keine Felder'); return e.zeilen.map((z) => z.map((x) => ('feld' in x ? '@' : 'text' in x ? x.text : x.formel)).join(' ')); };
export const spiegle = (p: P, [a, b]: readonly [P, P]): P => { const u = diff(a, b); const t = (2 * skalar(diff(a, p), u)) / skalar(u, u); return [2 * a[0] + t * u[0] - p[0], 2 * a[1] + t * u[1] - p[1]]; };
export const gleicherPunkt = (a: P, b: P): boolean => nah(a[0], b[0]) && nah(a[1], b[1]);
/** Anzahl der Symmetrieachsen eines Vielecks durch Probieren aller Achsen durch Ecken und Seitenmitten. */
export function achsenZahl(ps: readonly P[]): number {
  const n = ps.length;
  const orte = [...ps, ...ps.map((q, i): P => [(q[0] + ps[(i + 1) % n]![0]) / 2, (q[1] + ps[(i + 1) % n]![1]) / 2])];
  const s: P = [ps.reduce((x, q) => x + q[0], 0) / n, ps.reduce((x, q) => x + q[1], 0) / n];
  const winkel0 = new Set<string>();
  for (const o of orte) {
    if (gleicherPunkt(o, s)) continue;
    if (ps.every((q) => ps.some((r) => gleicherPunkt(spiegle(q, [s, o]), r)))) { let g = (Math.atan2(o[1] - s[1], o[0] - s[0]) * 180) / Math.PI; g = ((g % 180) + 180) % 180; winkel0.add((g > 179.99 ? 0 : g).toFixed(1)); }
  }
  return winkel0.size;
}
/** Art einer Zirkelkonstruktion, aus Lage der hervorgehobenen Linie und den Kreisbögen erkannt. */
export function konstruktion(f: TaskFigure | null | undefined): 'mittelsenkrechte' | 'winkelhalbierende' | 'lot' | 'senkrechte' {
  if (f?.kind !== 'geo-skizze') throw new Error('keine Skizze');
  const m = f.linien.find((l) => l.stil === 'markiert')!;
  const [u, v] = [pkt(f, m.von), pkt(f, m.bis)];
  const rest = f.linien.filter((l) => l !== m);
  for (const b of f.boegen) if (!f.boegen.some((c) => c !== b && Math.abs(c.radius - b.radius) < 1e-6) && b.mittelpunkt !== m.von && b.mittelpunkt !== 'P') throw new Error('Bogen ohne Partner');
  if (rest.length === 2) {
    const [a, b] = rest.map((l) => pkt(f, l.bis)) as [P, P];
    if (!nah(innen(u, a, v), innen(u, b, v))) throw new Error('Winkel nicht halbiert');
    return 'winkelhalbierende';
  }
  const g = rest[0]!;
  const [a, b] = [pkt(f, g.von), pkt(f, g.bis)];
  if (!nah(skalar(diff(a, b), diff(u, v)), 0, 1e-4)) throw new Error('nicht senkrecht');
  if (g.art === 'strecke') { if (!nah(abstandGerade([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [u, v]), 0)) throw new Error('nicht durch die Mitte'); return 'mittelsenkrechte'; }
  const p = pkt(f, 'P');
  if (!nah(abstandGerade(p, [u, v]), 0)) throw new Error('nicht durch P');
  return nah(abstandGerade(p, [a, b]), 0) ? 'senkrechte' : 'lot';
}

/** Löst eine lineare Ungleichung in ℚ über die Grenzstelle und drei Probewerte; Ergebnis als Intervalltext. */
export function loeseUngleichung(f: string): string {
  const m = /^(.*?)(\\leq|\\geq|\\le|\\ge|<|>)(.*)$/.exec(f)!;
  const x0 = loeseLinear(`${m[1]}=${m[3]}`);
  if (x0 === null || x0 === 'alle') throw new Error('Ungleichung ohne Grenze');
  const wahr = (x: W): boolean => { const [l, r] = [wert(m[1]!, { x }), wert(m[3]!, { x })]; return m[2] === '<' ? kleiner(l, r) : m[2] === '>' ? kleiner(r, l) : m[2]!.startsWith('\\l') ? !kleiner(r, l) : !kleiner(l, r); };
  const [links, mitte, rechts] = [wahr(minus(x0, br(1, 7))), wahr(x0), wahr(plus(x0, br(1, 7)))];
  if (links === rechts) throw new Error('keine Halbgerade');
  return rechts ? `${mitte ? '[' : ']'}${wText(x0)};inf[` : `]-inf;${wText(x0)}${mitte ? ']' : '['}`;
}
/** Beliebige Intervall- oder Mengenschreibweise als Intervalltext. */
export function alsIntervall(o: string): string {
  const m = /\\mid (.*)\\\}/.exec(o);
  if (m) return loeseUngleichung(m[1]!);
  const s = o.replace(/\\math(?:open|close)\{(.)\}/g, '$1').replace(/\\[,;]|\s/g, '').replace(/\\infty/g, 'inf');
  const [, a, l, r, z] = /^([\][])(.+);(.+)([\][])$/.exec(s)!;
  return `${a}${/inf/.test(l!) ? '-inf' : wText(wert(l!))};${/inf/.test(r!) ? 'inf' : wText(wert(r!))}${z}`;
}
/** Fachlich beurteilte Aussagen; ein unbekannter Text ist ein Fehler, damit neue Aussagen beurteilt werden. */
export const urteil = (o: string, wahr: RegExp, falsch: RegExp): boolean => { if (wahr.test(o) === falsch.test(o)) throw new Error(`Aussage nicht beurteilt: ${o}`); return wahr.test(o); };
export const buchstabe = (t: string): string => /[a-z]/.exec(t.replace(/\\[a-z]+/g, ''))![0];
/** Bestimmt die Hochzahl im Kästchen durch Einsetzen bei drei Basiswerten. */
export const HOCHZAHL: Regel = (k) => {
  const basis = /[a-z]/.exec(k.f.replace(/\\[a-z]+/g, ''))?.[0];
  const teile = k.f.includes('\\square') ? seiten(k.f) : null;
  const ist = (e: number): boolean => [2, 3, 5].every((q) => {
    const env = basis ? { [basis]: br(q) } : {};
    if (teile) return gleich(wert(teile[0].replace('\\square', `(${e})`), env), wert(teile[1].replace('\\square', `(${e})`), env));
    const koeff = basis ? wert(k.f, { [basis]: br(1) }) : br(1);
    const b = basis ? br(q) : wert(/\d+/.exec(k.f)![0]);
    return gleich(wert(k.f, env), mal(koeff, wert(`(${wText(b)})^{${e}}`)));
  });
  const treffer = bis(-60, 60).filter(ist);
  if (treffer.length !== 1) throw new Error(`Hochzahl nicht eindeutig: ${treffer.join(', ')}`);
  return br(treffer[0]!);
};
/** Nummer der ersten Zeile, deren Lösung (als Text) von der vorigen abweicht; 0 = alle richtig. */
export const loesungszeile = (f: string, l: (z: string) => string): number => { const z = rechenzeilen(f).map((x) => l(x.replace(/^\{(.*)\}$/, '$1'))); const falsch = z.slice(1).map((x, i) => (x === z[i] ? 0 : i + 1)).filter(Boolean); if (falsch.length > 1) throw new Error('mehrere Fehler'); return falsch[0] ?? 0; };
/** Zahl aus „x = …“ im Text. */
export const xWert = (s: string): W => wert(/x = ([−-]?\d+(?:,\d+)?)/.exec(s)![1]!);
