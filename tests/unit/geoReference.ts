// Unabhängige Referenz für die Geometrie-Generatoren (P2.2.3).
//
// Bewusst getrennt von src/math: eigene Flächeneinheiten-Tabelle (BigInt), eigener Tokenizer und
// Auswerter für Größenketten mit Klammern, Produkten von Längen (Flächen) und Hochstellung,
// eigene Polygonflächen- und Streckenrechnung. Grenzen automatisierter Prüfungen: Die Ketten
// werden mathematisch (Wert, Größenart, Hochstellung), nicht sprachlich geprüft.

import { REF_UNITS, badd, bdiv, beq, bmake, bmul, bsub, type BigRat } from './mathReference';

/** Flächeneinheiten in mm² – ausdrücklich ausgeschrieben (nicht aus den Längenfaktoren abgeleitet). */
export const REF_AREA_UNITS: Readonly<Record<string, bigint>> = {
  'mm²': 1n,
  'cm²': 100n,
  'dm²': 10_000n,
  'm²': 1_000_000n,
  a: 100_000_000n,
  ha: 10_000_000_000n,
  'km²': 1_000_000_000_000n,
};

export interface GeoQuantity {
  /** Wert in der Basiseinheit (mm^exp bzw. Basiseinheit der Größenart). */
  readonly value: BigRat;
  readonly dim: string | null;
  readonly exp: number;
}

type Tok =
  | { t: 'num'; v: BigRat }
  | { t: 'unit'; symbol: string; exp: number }
  | { t: 'op'; op: string }
  | { t: 'id'; name: string };

function tokenize(formula: string): Tok[] {
  const out: Tok[] = [];
  let rest = formula;
  for (;;) {
    rest = rest.replace(/^(\s|\;|\\,|\\ |\\quad|\\!)+/, '');
    if (rest.length === 0) {
      return out;
    }
    let m: RegExpExecArray | null;
    if ((m = /^\\[tg]?frac\{(\d+)\}\{(\d+)\}/.exec(rest))) {
      out.push({ t: 'num', v: bmake(BigInt(m[1] as string), BigInt(m[2] as string)) });
    } else if ((m = /^\\text\{([^}]*)\}(\^\{2\})?/.exec(rest))) {
      out.push({ t: 'unit', symbol: m[1] as string, exp: m[2] ? 2 : 1 });
    } else if ((m = /^\|\\overline\{([A-Z]+)\}\|/.exec(rest))) {
      // Q04 (E-03b): Streckenlänge in Betragsstrichen.
      out.push({ t: 'id', name: m[0] });
    } else if ((m = /^\\overline\{([A-Z]+)\}/.exec(rest))) {
      out.push({ t: 'id', name: m[0] });
    } else if ((m = /^\\cdot/.exec(rest))) {
      out.push({ t: 'op', op: '*' });
    } else if ((m = /^(\d+)\{,\}(\d+)/.exec(rest))) {
      const d = (m[2] as string).length;
      out.push({ t: 'num', v: bmake(BigInt(`${m[1]}${m[2]}`), 10n ** BigInt(d)) });
    } else if ((m = /^\d+/.exec(rest))) {
      out.push({ t: 'num', v: bmake(BigInt(m[0]), 1n) });
    } else if ((m = /^[A-Za-z](_\{?[A-Za-z0-9]+\}?)?/.exec(rest))) {
      out.push({ t: 'id', name: m[0] });
    } else if ((m = /^[+\-:=()]/.exec(rest))) {
      out.push({ t: 'op', op: m[0] });
    } else {
      throw new Error(`Unbekanntes Zeichen in Formel: ${rest.slice(0, 14)}`);
    }
    rest = rest.slice(m[0].length);
  }
}

function unitQuantity(symbol: string, exp: number, value: BigRat): GeoQuantity {
  const area = REF_AREA_UNITS[symbol];
  if (area !== undefined) {
    if (exp !== 1 && !symbol.includes('²')) {
      // Symbol a oder ha mit Hochstellung ist unzulässig.
      throw new Error(`Hochstellung bei ${symbol}`);
    }
    return { value: bmul(value, { n: area, d: 1n }), dim: 'laenge', exp: 2 };
  }
  const unit = REF_UNITS[symbol];
  if (!unit) {
    throw new Error(`Unbekannte Einheit ${symbol}`);
  }
  if (unit.kind !== 'laenge' && exp !== 1) {
    throw new Error(`Hochstellung bei ${symbol}`);
  }
  return { value: bmul(value, { n: unit.factor ** BigInt(exp), d: 1n }), dim: unit.kind, exp };
}

/** Fläche als Einheit in Klartext-Symbol (z. B. „cm²“) → Hochstellung für den Tokenizer. */
function mulQ(l: GeoQuantity, r: GeoQuantity): GeoQuantity {
  if (l.dim === null) {
    return { value: bmul(l.value, r.value), dim: r.dim, exp: r.exp };
  }
  if (r.dim === null) {
    return { value: bmul(l.value, r.value), dim: l.dim, exp: l.exp };
  }
  if (l.dim !== r.dim || l.dim !== 'laenge') {
    throw new Error(`Produkt verschiedener Größenarten: ${l.dim} · ${r.dim}`);
  }
  return { value: bmul(l.value, r.value), dim: 'laenge', exp: l.exp + r.exp };
}

function divQ(l: GeoQuantity, r: GeoQuantity): GeoQuantity {
  if (r.dim === null) {
    return { value: bdiv(l.value, r.value), dim: l.dim, exp: l.exp };
  }
  if (l.dim !== r.dim) {
    throw new Error(`Quotient verschiedener Größenarten: ${l.dim} : ${r.dim}`);
  }
  const exp = l.exp - r.exp;
  if (exp < 0) {
    throw new Error('Negative Hochstellung');
  }
  return { value: bdiv(l.value, r.value), dim: exp === 0 ? null : l.dim, exp };
}

function addQ(l: GeoQuantity, r: GeoQuantity, minus: boolean): GeoQuantity {
  if (l.dim !== r.dim || l.exp !== r.exp) {
    throw new Error(`Summe verschiedener Größen: ${l.dim}^${l.exp} und ${r.dim}^${r.exp}`);
  }
  return { value: minus ? bsub(l.value, r.value) : badd(l.value, r.value), dim: l.dim, exp: l.exp };
}

function evalTokens(tokens: readonly Tok[]): GeoQuantity {
  let pos = 0;
  const primary = (): GeoQuantity => {
    const tok = tokens[pos];
    if (!tok) {
      throw new Error('Unerwartetes Ende');
    }
    let base: GeoQuantity;
    if (tok.t === 'num') {
      pos += 1;
      base = { value: tok.v, dim: null, exp: 0 };
    } else if (tok.t === 'op' && tok.op === '(') {
      pos += 1;
      base = expr();
      const close = tokens[pos];
      if (!close || close.t !== 'op' || close.op !== ')') {
        throw new Error('Klammer nicht geschlossen');
      }
      pos += 1;
    } else {
      throw new Error(`Zahl oder Klammer erwartet, gefunden: ${JSON.stringify(tok)}`);
    }
    const next = tokens[pos];
    if (next && next.t === 'unit') {
      pos += 1;
      if (base.dim !== null) {
        throw new Error('Einheit an einer Größe');
      }
      return unitQuantity(next.symbol, next.exp, base.value);
    }
    return base;
  };
  const term = (): GeoQuantity => {
    let left = primary();
    for (;;) {
      const tok = tokens[pos];
      if (!tok || tok.t !== 'op' || (tok.op !== '*' && tok.op !== ':')) {
        return left;
      }
      pos += 1;
      const right = primary();
      left = tok.op === '*' ? mulQ(left, right) : divQ(left, right);
    }
  };
  function expr(): GeoQuantity {
    let left = term();
    for (;;) {
      const tok = tokens[pos];
      if (!tok || tok.t !== 'op' || (tok.op !== '+' && tok.op !== '-')) {
        return left;
      }
      pos += 1;
      left = addQ(left, term(), tok.op === '-');
    }
  }
  const result = expr();
  if (pos !== tokens.length) {
    throw new Error(`Nicht ausgewertet ab Token ${pos}`);
  }
  return result;
}

/**
 * Prüft eine Gleichungskette (a = b = c …): jedes Glied wird exakt ausgewertet; alle Glieder
 * müssen dieselbe Größenart, dieselbe Hochstellung und denselben Wert haben. Ein erstes Glied,
 * das nur ein Formelzeichen ist (u, A, O, h_c, \overline{AB} …), wird nicht ausgewertet.
 * Gibt das letzte Glied zurück.
 */
export function pruefeGeoKette(formula: string): GeoQuantity {
  const tokens = tokenize(formula);
  const segments: Tok[][] = [[]];
  for (const tok of tokens) {
    if (tok.t === 'op' && tok.op === '=') {
      segments.push([]);
    } else {
      (segments[segments.length - 1] as Tok[]).push(tok);
    }
  }
  if (segments.length < 2) {
    throw new Error(`Keine Gleichungskette: ${formula}`);
  }
  const first = segments[0] as Tok[];
  if (first.length === 1 && first[0]?.t === 'id') {
    segments.shift();
  }
  if (segments.some((s) => s.some((tok) => tok.t === 'id'))) {
    throw new Error(`Formelzeichen innerhalb der Kette: ${formula}`);
  }
  const values = segments.map((s) => evalTokens(s));
  const ref = values[0] as GeoQuantity;
  for (const v of values.slice(1)) {
    if (v.dim !== ref.dim || v.exp !== ref.exp) {
      throw new Error(`Größenart/Hochstellung verschieden in: ${formula} (${ref.dim}^${ref.exp} gegen ${v.dim}^${v.exp})`);
    }
    if (!beq(v.value, ref.value)) {
      throw new Error(`Gleichungskette stimmt nicht: ${formula}`);
    }
  }
  return values[values.length - 1] as GeoQuantity;
}

/** Fläche eines Polygons aus Koordinaten (Gaußsche Trapezformel, unabhängig von src/math/geometry.ts). */
export function polygonFlaeche(punkte: readonly (readonly [number, number])[]): number {
  let s = 0;
  for (let i = 0; i < punkte.length; i++) {
    const [x1, y1] = punkte[i] as readonly [number, number];
    const [x2, y2] = punkte[(i + 1) % punkte.length] as readonly [number, number];
    s += x1 * y2 - x2 * y1;
  }
  return s / 2;
}

/** Umfang eines Polygons aus den Randstrecken. */
export function polygonUmfang(punkte: readonly (readonly [number, number])[]): number {
  let s = 0;
  for (let i = 0; i < punkte.length; i++) {
    const [x1, y1] = punkte[i] as readonly [number, number];
    const [x2, y2] = punkte[(i + 1) % punkte.length] as readonly [number, number];
    s += Math.hypot(x2 - x1, y2 - y1);
  }
  return s;
}

export function skalarprodukt(o: readonly [number, number], a: readonly [number, number], b: readonly [number, number]): number {
  return (a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1]);
}

export function kreuzprodukt(o: readonly [number, number], a: readonly [number, number], b: readonly [number, number]): number {
  return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
}

export type { BigRat };
