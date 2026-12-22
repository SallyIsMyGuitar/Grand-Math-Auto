// Unabhängige mathematische Referenzimplementierung für Generatorprüfungen.
// Bewusst getrennt von src/math implementiert (BigInt, eigener Parser),
// damit nicht lediglich die Generatorfunktion erneut aufgerufen wird.

export interface BigRat {
  n: bigint;
  d: bigint;
}

export function bgcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function bmake(n: bigint, d: bigint): BigRat {
  if (d === 0n) {
    throw new Error('Nenner null');
  }
  if (n === 0n) {
    return { n: 0n, d: 1n };
  }
  const g = bgcd(n, d);
  const sign = d < 0n ? -1n : 1n;
  return { n: (n / g) * sign, d: (d / g) * sign };
}

export function badd(a: BigRat, b: BigRat): BigRat {
  return bmake(a.n * b.d + b.n * a.d, a.d * b.d);
}

export function bsub(a: BigRat, b: BigRat): BigRat {
  return bmake(a.n * b.d - b.n * a.d, a.d * b.d);
}

export function bmul(a: BigRat, b: BigRat): BigRat {
  return bmake(a.n * b.n, a.d * b.d);
}

export function bdiv(a: BigRat, b: BigRat): BigRat {
  if (b.n === 0n) {
    throw new Error('Division durch null');
  }
  return bmake(a.n * b.d, a.d * b.n);
}

export function beq(a: BigRat, b: BigRat): boolean {
  return a.n * b.d === b.n * a.d;
}

/**
 * Wertet einen Klartext-Rechenausdruck exakt aus.
 * Unterstützt: ganze Zahlen (mit unärem Minus), Bruchliterale „a/b“,
 * + − · : ( ) [ ]. Punkt vor Strich, Klammern zuerst.
 */
export function evaluateExact(input: string): BigRat {
  const s = input
    .replaceAll('\u2212', '-')
    .replaceAll('\u00b7', '*')
    .replaceAll('(', '(')
    .replaceAll('[', '(')
    .replaceAll(']', ')');
  let pos = 0;

  const skipWs = (): void => {
    while (pos < s.length && s[pos] === ' ') {
      pos++;
    }
  };

  const peek = (): string => {
    skipWs();
    return pos < s.length ? (s.charAt(pos)) : '';
  };

  const cur = (): string => s.charAt(pos);

  const eat = (ch: string): boolean => {
    skipWs();
    if (s[pos] === ch) {
      pos++;
      return true;
    }
    return false;
  };

  const parseNumber = (): BigRat => {
    skipWs();
    const start = pos;
    let neg = false;
    if (cur() === '-') {
      neg = true;
      pos++;
    }
    let digits = '';
    while (pos < s.length && cur() >= '0' && cur() <= '9') {
      digits += cur();
      pos++;
    }
    if (digits.length === 0) {
      throw new Error(`Keine Zahl an Position ${start} in „${input}“`);
    }
    let value = bmake(BigInt(digits) * (neg ? -1n : 1n), 1n);
    if (cur() === '/') {
      pos++;
      let denDigits = '';
      while (pos < s.length && cur() >= '0' && cur() <= '9') {
        denDigits += cur();
        pos++;
      }
      if (denDigits.length === 0) {
        throw new Error(`Kein Nenner nach / in „${input}“`);
      }
      value = bmake(BigInt(digits) * (neg ? -1n : 1n), BigInt(denDigits));
    }
    return value;
  };

  const parseFactor = (): BigRat => {
    skipWs();
    if (eat('(')) {
      const inner = parseExpr();
      if (!eat(')')) {
        throw new Error(`Fehlende schließende Klammer in „${input}“`);
      }
      return inner;
    }
    if (peek() === '-') {
      pos++;
      return bmul({ n: -1n, d: 1n }, parseFactor());
    }
    return parseNumber();
  };

  const parseTerm = (): BigRat => {
    let acc = parseFactor();
    for (;;) {
      const c = peek();
      if (c === '*' || c === ':') {
        pos++;
        const rhs = parseFactor();
        acc = c === '*' ? bmul(acc, rhs) : bdiv(acc, rhs);
      } else {
        return acc;
      }
    }
  };

  function parseExpr(): BigRat {
    let acc = parseTerm();
    for (;;) {
      const c = peek();
      if (c === '+' || c === '-') {
        pos++;
        const rhs = parseTerm();
        acc = c === '+' ? badd(acc, rhs) : bsub(acc, rhs);
      } else {
        return acc;
      }
    }
  }

  const result = parseExpr();
  skipWs();
  if (pos !== s.length) {
    throw new Error(`Nicht ausgewertet ab Position ${pos} in „${input}“`);
  }
  return result;
}

/** Berechnet den erwarteten Wert unabhängig aus den Aufgabenparametern. */
export function referenceExpected(generatorId: string, params: Record<string, unknown>): BigRat {
  switch (generatorId) {
    case 'M05-INT-01': {
      const operands = params['operanden'];
      const ops = params['operationen'];
      if (Array.isArray(operands) && Array.isArray(ops)) {
        const values = operands.map((v) => BigInt(v as number));
        const opList = ops as string[];
        let acc = values[0] ?? 0n;
        for (let i = 0; i < opList.length; i++) {
          const next = values[i + 1] ?? 0n;
          acc = opList[i] === '+' ? acc + next : acc - next;
        }
        return { n: acc, d: 1n };
      }
      const start = BigInt(params['start'] as number);
      const delta = BigInt(params['delta'] as number);
      return { n: start + delta, d: 1n };
    }
    case 'M05-INT-02': {
      if (typeof params['dividend'] === 'number' && typeof params['divisor'] === 'number') {
        return bdiv(
          { n: BigInt(params['dividend']), d: 1n },
          { n: BigInt(params['divisor']), d: 1n },
        );
      }
      if (typeof params['a'] === 'number' && typeof params['b'] === 'number') {
        const product = BigInt(params['a']) * BigInt(params['b']);
        if (typeof params['divisor'] === 'number') {
          return bdiv({ n: product, d: 1n }, { n: BigInt(params['divisor']), d: 1n });
        }
        return { n: product, d: 1n };
      }
      if (typeof params['gesamt'] === 'number' && typeof params['stunden'] === 'number') {
        return bdiv({ n: BigInt(params['gesamt']), d: 1n }, { n: BigInt(params['stunden']), d: 1n });
      }
      const perHour = BigInt(params['proStunde'] as number);
      const hours = BigInt(params['stunden'] as number);
      return { n: perHour * hours, d: 1n };
    }
    case 'M05-INT-03': {
      if (typeof params['anzahlPlus'] === 'number') {
        const zahl = (key: string): bigint => BigInt(params[key] as number);
        return { n: zahl('start') + zahl('anzahlPlus') * zahl('jePlus') - zahl('anzahlMinus') * zahl('jeMinus'), d: 1n };
      }
      const a = BigInt(params['a'] as number);
      const b = BigInt(params['b'] as number);
      if (typeof params['minusC'] === 'number') {
        const inner = b * BigInt(params['minusC'] as number) + BigInt(params['d'] as number);
        return { n: a - inner, d: 1n };
      }
      const c = BigInt(params['c'] as number);
      if (typeof params['op'] === 'string') {
        return { n: params['op'] === '+' ? a + b * c : a - b * c, d: 1n };
      }
      if (typeof params['e'] === 'number') {
        const d = BigInt(params['d'] as number);
        const e = BigInt(params['e']);
        const sum = a * b + c;
        if (sum % d !== 0n) {
          throw new Error('Referenz: Division nicht ganzzahlig');
        }
        return { n: sum / d - e, d: 1n };
      }
      const d = BigInt(params['d'] as number);
      return { n: (a + b) * c - d, d: 1n };
    }
    case 'M06-FRAC-01': {
      const n = BigInt(params['zaehler'] as number);
      const d = BigInt(params['nenner'] as number);
      return bmake(n, d);
    }
    case 'M06-FRAC-02': {
      const fracs = params['brueche'];
      const ops = params['operationen'];
      if (!Array.isArray(fracs) || !Array.isArray(ops)) {
        throw new Error('Fehlende Bruchparameter');
      }
      const fractions = fracs as { n: number; d: number }[];
      let acc = bmake(BigInt(fractions[0]?.n ?? 0), BigInt(fractions[0]?.d ?? 1));
      for (let i = 0; i < (ops as string[]).length; i++) {
        const f = fractions[i + 1];
        if (!f) {
          throw new Error('Fehlende Bruchparameter');
        }
        const value = bmake(BigInt(f.n), BigInt(f.d));
        acc = (ops as string[])[i] === '+' ? badd(acc, value) : bsub(acc, value);
      }
      return acc;
    }
    default:
      throw new Error(`Keine Referenz für ${generatorId}`);
  }
}

/** Wandelt die im Projekt verwendete KaTeX-Teilmenge in den Klartext des Referenzparsers. */
export function katexToPlain(formula: string): string {
  return formula
    .replaceAll(/\\[tg]?frac\{(-?\d+)\}\{(\d+)\}/g, '$1/$2')
    .replaceAll('\\cdot', '*')
    .replaceAll('\\left', '')
    .replaceAll('\\right', '')
    .replaceAll('[', '(')
    .replaceAll(']', ')');
}

export interface Fr {
  n: bigint;
  d: bigint;
}

/** Alle Brüche der Form \tfrac{a}{b} / \frac{a}{b} einer Formel in Reihenfolge (ungekürzt). */
export function fractionsIn(formula: string): Fr[] {
  const out: Fr[] = [];
  for (const m of formula.matchAll(/(-?)\\[tg]?frac\{(\d+)\}\{(\d+)\}/g)) {
    out.push({ n: BigInt(`${m[1] ?? ''}${m[2] ?? '0'}`), d: BigInt(m[3] ?? '1') });
  }
  return out;
}

/** Rechte Seite der letzten Gleichung einer Formelkette (ungekürzt, falls Bruch). */
export function rightmostValue(formula: string): Fr {
  const rhs = formula.split('=').pop() ?? '';
  const frs = fractionsIn(rhs);
  if (frs.length === 1 && /^\s*-?\\[tg]?frac\{\d+\}\{\d+\}\s*$/.test(rhs)) {
    return frs[0] as Fr;
  }
  const v = evaluateExact(katexToPlain(rhs));
  return { n: v.n, d: v.d };
}

const GGT = /^\\operatorname\{ggT\}\((\d+);\s*(\d+)\)\s*=\s*(\d+)$/;

/**
 * Strenge Prüfung einer Lösungsformel: JEDES Segment muss vollständig auswertbar sein
 * (kein Überspringen). Segmente trennt „, \quad“. ggT-Segmente werden per ggT geprüft,
 * alle übrigen Segmente als Gleichheitskette exakt ausgewertet.
 */
export function checkSolutionFormula(formula: string): void {
  for (const segment of formula.split(/,\s*\\quad\s*/)) {
    const seg = segment.trim();
    const g = GGT.exec(seg);
    if (g) {
      if (bgcd(BigInt(g[1] as string), BigInt(g[2] as string)) !== BigInt(g[3] as string)) {
        throw new Error(`ggT-Schritt falsch: ${formula}`);
      }
      continue;
    }
    if (seg.includes('ggT')) {
      throw new Error(`Nicht auswertbarer ggT-Schritt: ${formula}`);
    }
    const parts = katexToPlain(seg).split('=').map((p) => p.trim());
    if (parts.some((p) => p.length === 0)) {
      throw new Error(`Leere Formelseite: ${formula}`);
    }
    const values = parts.map((p) => evaluateExact(p));
    for (let i = 1; i < values.length; i++) {
      if (!beq(values[i - 1] as BigRat, values[i] as BigRat)) {
        throw new Error(`Falsche Gleichheitskette: ${formula}`);
      }
    }
  }
}

export interface StepLike {
  text: string;
  formula: string | null;
}

/**
 * Strukturprüfung der Textbehauptungen einer Musterlösung (keine Prüfung natürlicher Sprache):
 * - „Zähler A und Nenner B haben keinen gemeinsamen Teiler außer 1; … bereits vollständig gekürzt“: A/B ist der
 *   unmittelbar zuvor erreichte Bruch und tatsächlich teilerfremd (unabhängig per BigInt geprüft);
 * - „Zähler A und Nenner B sind beide durch G teilbar“: beide Teilbarkeiten stimmen, und die folgende Kürzung
 *   betrifft genau A/B mit dem Faktor G;
 * - „Kürzungsfaktor g“: Faktor = größter gemeinsamer Teiler des Ausgangsbruchs (unabhängig berechnet),
 *   beide Komponenten durch g geteilt; damit ist die Kürzung vollständig;
 * - „Der Nenner D teilt den Zähler N“: wahr und Umformung vollständig zur ganzen Zahl;
 * - „Der Zähler ist 0“: Zähler des Bruchs tatsächlich 0;
 * - „Erweiterungsfaktor/mit F“: Zähler und Nenner mit F multipliziert; „denn K : D = F“ stimmt.
 * Sichtbare Musterlösungen enthalten seit Q16 (K-O) keinen ggT-Beleg mehr; die Prüfung rechnet selbst.
 */
export function checkSolutionClaims(steps: readonly StepLike[]): void {
  let previous: Fr | null = null;
  let teilbarkeit: { a: bigint; b: bigint; g: bigint } | null = null;
  for (const step of steps) {
    const { text, formula } = step;
    if (text.includes('bereits vollständig gekürzt')) {
      const claim = /Zähler (\d+) und Nenner (\d+) haben keinen gemeinsamen Teiler außer 1/.exec(text);
      if (!claim || previous === null) {
        throw new Error(`Kürzungsbehauptung ohne Beleg: ${text}`);
      }
      const a = BigInt(claim[1] as string);
      const b = BigInt(claim[2] as string);
      const abs = previous.n < 0n ? -previous.n : previous.n;
      if (abs !== a || previous.d !== b) {
        throw new Error(`Kürzungsbehauptung gehört nicht zum vorherigen Bruch: ${text}`);
      }
      if (bgcd(a, b) !== 1n) {
        throw new Error(`Bruch ist nicht vollständig gekürzt: ${text}`);
      }
    }
    const teilbar = /Zähler (\d+) und Nenner (\d+) sind beide durch (\d+) teilbar/.exec(text);
    if (teilbar) {
      const g = BigInt(teilbar[3] as string);
      if (g < 2n || BigInt(teilbar[1] as string) % g !== 0n || BigInt(teilbar[2] as string) % g !== 0n) {
        throw new Error(`Teilbarkeitsbehauptung falsch: ${text}`);
      }
      teilbarkeit = { a: BigInt(teilbar[1] as string), b: BigInt(teilbar[2] as string), g };
    }
    const factor = /Kürzungsfaktor (\d+) dividieren/.exec(text);
    if (factor) {
      const g = BigInt(factor[1] as string);
      const frs = formula ? fractionsIn(formula) : [];
      if (frs.length !== 2) {
        throw new Error(`Kürzung ohne zwei Brüche: ${text}`);
      }
      const [from, to] = frs as [Fr, Fr];
      const absFrom = from.n < 0n ? -from.n : from.n;
      if (bgcd(absFrom, from.d) !== g || from.n !== to.n * g || from.d !== to.d * g) {
        throw new Error(`Kürzung stimmt nicht mit dem Kürzungsfaktor überein: ${text} / ${formula}`);
      }
      // Eine vorausgehende Teilbarkeitsbegründung muss genau diesen Bruch und diesen Faktor betreffen.
      if (teilbarkeit !== null && (teilbarkeit.a !== absFrom || teilbarkeit.b !== from.d || teilbarkeit.g !== g)) {
        throw new Error(`Teilbarkeitsbegründung passt nicht zur Kürzung: ${text} / ${formula}`);
      }
      teilbarkeit = null;
    }
    const divides = /Der Nenner (\d+) teilt den Zähler (\d+)/.exec(text);
    if (divides) {
      const frs = formula ? fractionsIn(formula) : [];
      const [from] = frs as [Fr];
      const absN = from.n < 0n ? -from.n : from.n;
      if (BigInt(divides[2] as string) % BigInt(divides[1] as string) !== 0n || from.d !== BigInt(divides[1] as string) || absN !== BigInt(divides[2] as string)) {
        throw new Error(`Teilbarkeitsbehauptung falsch: ${text} / ${formula}`);
      }
    }
    if (text.startsWith('Der Zähler ist 0')) {
      const frs = formula ? fractionsIn(formula) : [];
      if (frs.length !== 1 || (frs[0] as Fr).n !== 0n) {
        throw new Error(`Nullzähler-Behauptung falsch: ${text} / ${formula}`);
      }
    }
    const expand = /(?:Erweiterungsfaktor|mit(?: dem Erweiterungsfaktor)?) (\d+)(?: erweitert| multiplizieren)/.exec(text);
    if (expand && formula) {
      const frs = fractionsIn(formula);
      const f = BigInt(expand[1] as string);
      if (frs.length !== 2) {
        throw new Error(`Erweiterung ohne zwei Brüche: ${text}`);
      }
      const [from, to] = frs as [Fr, Fr];
      if (to.n !== from.n * f || to.d !== from.d * f) {
        throw new Error(`Erweiterung stimmt nicht mit dem Faktor überein: ${text} / ${formula}`);
      }
    }
    const because = /denn (\d+) : (\d+) = (\d+)/.exec(text);
    if (because && BigInt(because[1] as string) !== BigInt(because[2] as string) * BigInt(because[3] as string)) {
      throw new Error(`Faktorbegründung falsch: ${text}`);
    }
    if (formula !== null) {
      const frs = fractionsIn(formula);
      if (frs.length > 0) {
        const rhs = formula.split('=').pop() ?? '';
        const rf = fractionsIn(rhs);
        if (rf.length === 1) {
          previous = rf[0] as Fr;
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Größen (P2.2.2): unabhängige Einheitentabelle und Ausdrucksauswertung
// ---------------------------------------------------------------------------
//
// Bewusst getrennt von src/math/units.ts: eigene Tabelle mit BigInt-Faktoren,
// eigener Tokenizer und eigener Auswerter. Damit prüfen die Tests die
// Umrechnungsfaktoren des Produktcodes gegen eine zweite, unabhängige Quelle
// (Grundlegende Inhalte 5, S. 6–7).

export interface RefUnit {
  readonly kind: string;
  readonly factor: bigint;
}

export const REF_UNITS: Readonly<Record<string, RefUnit>> = {
  ct: { kind: 'geld', factor: 1n },
  '€': { kind: 'geld', factor: 100n },
  mg: { kind: 'masse', factor: 1n },
  g: { kind: 'masse', factor: 1000n },
  kg: { kind: 'masse', factor: 1_000_000n },
  t: { kind: 'masse', factor: 1_000_000_000n },
  mm: { kind: 'laenge', factor: 1n },
  cm: { kind: 'laenge', factor: 10n },
  dm: { kind: 'laenge', factor: 100n },
  m: { kind: 'laenge', factor: 1000n },
  km: { kind: 'laenge', factor: 1_000_000n },
  s: { kind: 'zeit', factor: 1n },
  min: { kind: 'zeit', factor: 60n },
  h: { kind: 'zeit', factor: 3600n },
  d: { kind: 'zeit', factor: 86_400n },
  // Literzeichen ℓ (Q15, MB-2)
  mℓ: { kind: 'hohlmass', factor: 1n },
  ℓ: { kind: 'hohlmass', factor: 1000n },
  hℓ: { kind: 'hohlmass', factor: 100_000n },
};

/** Einheit der unabhängigen Tabelle; unbekannte Zeichen gelten als Zählwort. */
export function refUnit(symbol: string): RefUnit {
  const known = REF_UNITS[symbol];
  if (known) {
    return known;
  }
  if (symbol.trim().length === 0) {
    throw new Error('Leere Einheit');
  }
  // Einzahl und Mehrzahl desselben Zählworts sind dieselbe Größenart („1 Kind“, „20 Kinder“).
  const wort = symbol === 'Kind' ? 'Kinder' : symbol === 'Person' ? 'Personen' : symbol;
  return { kind: `wort:${wort}`, factor: 1n };
}

/** Zahlenwert aus Aufgabenparametern (Zahl oder {n,d}). */
export function refRational(value: unknown): BigRat {
  if (typeof value === 'number') {
    if (!Number.isInteger(value)) {
      throw new Error(`Parameter ist keine ganze Zahl: ${value}`);
    }
    return bmake(BigInt(value), 1n);
  }
  if (value !== null && typeof value === 'object' && 'n' in value && 'd' in value) {
    const rational = value as { n: number; d: number };
    return bmake(BigInt(rational.n), BigInt(rational.d));
  }
  throw new Error(`Kein Zahlenwert: ${String(value)}`);
}

/** Exakte Umrechnung eines Werts zwischen zwei Einheiten derselben Größenart. */
export function refConvert(value: BigRat, from: string, to: string): BigRat {
  const f = refUnit(from);
  const t = refUnit(to);
  if (f.kind !== t.kind) {
    throw new Error(`Größenarten passen nicht zusammen: ${from}, ${to}`);
  }
  return bdiv(bmul(value, { n: f.factor, d: 1n }), { n: t.factor, d: 1n });
}

/** Ganzzahlige Umrechnungszahl größer → kleiner. */
export function refFactorRatio(gross: string, klein: string): bigint {
  const g = refUnit(gross);
  const k = refUnit(klein);
  if (g.kind !== k.kind || g.factor % k.factor !== 0n) {
    throw new Error(`Kein ganzzahliges Verhältnis: ${gross}, ${klein}`);
  }
  return g.factor / k.factor;
}

/** Deutsche Dezimaldarstellung eines exakten Werts (endliche Dezimalzahl). */
export function formatRatGerman(value: BigRat): string {
  const negative = value.n < 0n;
  let num = negative ? -value.n : value.n;
  let den = value.d;
  let digits = 0;
  while (den !== 1n) {
    if (digits > 12) {
      throw new Error('Keine endliche Dezimalzahl');
    }
    num *= 10n;
    digits += 1;
    const g = bgcd(num, den);
    num /= g;
    den /= g;
  }
  const text = num.toString().padStart(digits + 1, '0');
  const intPart = text.slice(0, text.length - digits);
  const decPart = digits > 0 ? `,${text.slice(text.length - digits)}` : '';
  return `${negative ? '-' : ''}${intPart}${decPart}`;
}

type QuantityToken =
  | { readonly kind: 'num'; readonly value: BigRat }
  | { readonly kind: 'unit'; readonly symbol: string }
  | { readonly kind: 'op'; readonly op: string };

export interface Quantity {
  /** Wert in der Basiseinheit der Größenart (bzw. unverändert ohne Einheit). */
  readonly value: BigRat;
  /** Größenart, Zählwort oder null (einheitenlos). */
  readonly dim: string | null;
}

function tokenizeQuantity(formula: string): QuantityToken[] {
  const tokens: QuantityToken[] = [];
  let rest = formula;
  const skipWhitespace = (): void => {
    for (;;) {
      const trimmed = rest.replace(/^(\s|\\;|\\,|\\ |\\quad|\\!)+/, '');
      if (trimmed === rest) {
        return;
      }
      rest = trimmed;
    }
  };
  while (rest.length > 0) {
    skipWhitespace();
    if (rest.length === 0) {
      break;
    }
    const frac = /^\\[tg]?frac\{(\d+)\}\{(\d+)\}/.exec(rest);
    if (frac) {
      tokens.push({ kind: 'num', value: bmake(BigInt(frac[1] as string), BigInt(frac[2] as string)) });
      rest = rest.slice(frac[0].length);
      continue;
    }
    // Literzeichen in KaTeX (Q15): \ell, \text{m}\ell, \text{h}\ell
    const liter = /^(?:\\text\{([mh])\})?\\ell(?![a-zA-Z])/.exec(rest);
    if (liter) {
      tokens.push({ kind: 'unit', symbol: `${liter[1] ?? ''}ℓ` });
      rest = rest.slice(liter[0].length);
      continue;
    }
    const text = /^\\text\{([^}]*)\}/.exec(rest);
    if (text) {
      tokens.push({ kind: 'unit', symbol: text[1] as string });
      rest = rest.slice(text[0].length);
      continue;
    }
    if (rest.startsWith('\\widehat{=}')) {
      tokens.push({ kind: 'op', op: '≙' });
      rest = rest.slice('\\widehat{=}'.length);
      continue;
    }
    if (rest.startsWith('\\cdot')) {
      tokens.push({ kind: 'op', op: '*' });
      rest = rest.slice('\\cdot'.length);
      continue;
    }
    const decimal = /^(\d+)\{,\}(\d+)/.exec(rest);
    if (decimal) {
      const digits = (decimal[2] as string).length;
      tokens.push({ kind: 'num', value: bmake(BigInt(`${decimal[1]}${decimal[2]}`), 10n ** BigInt(digits)) });
      rest = rest.slice(decimal[0].length);
      continue;
    }
    const plainDecimal = /^(\d+),(\d+)/.exec(rest);
    if (plainDecimal) {
      const digits = (plainDecimal[2] as string).length;
      tokens.push({ kind: 'num', value: bmake(BigInt(`${plainDecimal[1]}${plainDecimal[2]}`), 10n ** BigInt(digits)) });
      rest = rest.slice(plainDecimal[0].length);
      continue;
    }
    const integer = /^\d+/.exec(rest);
    if (integer) {
      tokens.push({ kind: 'num', value: bmake(BigInt(integer[0]), 1n) });
      rest = rest.slice(integer[0].length);
      continue;
    }
    const op = rest[0] as string;
    if (['+', '-', ':', '=', '(', ')'].includes(op)) {
      tokens.push({ kind: 'op', op });
      rest = rest.slice(1);
      continue;
    }
    throw new Error(`Unbekanntes Zeichen in Formel: ${rest.slice(0, 12)}`);
  }
  return tokens;
}

function mulDiv(left: Quantity, right: Quantity, op: string): Quantity {
  if (op === '*') {
    if (left.dim === null) {
      return { value: bmul(left.value, right.value), dim: right.dim };
    }
    if (right.dim === null) {
      return { value: bmul(left.value, right.value), dim: left.dim };
    }
    throw new Error('Produkt zweier Größen ist nicht vorgesehen');
  }
  if (right.dim === null) {
    return { value: bdiv(left.value, right.value), dim: left.dim };
  }
  if (left.dim === right.dim) {
    return { value: bdiv(left.value, right.value), dim: null };
  }
  throw new Error(`Division zweier Größen unterschiedlicher Art: ${left.dim} : ${right.dim}`);
}

function addSub(left: Quantity, right: Quantity, op: string): Quantity {
  if (left.dim !== right.dim) {
    throw new Error(`Addition verschiedener Größenarten: ${left.dim ?? 'ohne Einheit'} + ${right.dim ?? 'ohne Einheit'}`);
  }
  return {
    value: op === '+' ? badd(left.value, right.value) : bsub(left.value, right.value),
    dim: left.dim,
  };
}

/** Wertet eine Folge von Zahlen/Einheiten/Rechenzeichen aus (Punkt vor Strich). */
function evaluateQuantityTokens(tokens: readonly QuantityToken[]): Quantity {
  let pos = 0;
  const factor = (): Quantity => {
    const token = tokens[pos];
    if (!token || token.kind !== 'num') {
      throw new Error('Zahl erwartet');
    }
    pos += 1;
    const next = tokens[pos];
    if (next && next.kind === 'unit') {
      pos += 1;
      const unit = refUnit(next.symbol);
      return { value: bmul(token.value, { n: unit.factor, d: 1n }), dim: unit.kind };
    }
    return { value: token.value, dim: null };
  };
  const term = (): Quantity => {
    let left = factor();
    for (;;) {
      const token = tokens[pos];
      if (!token || token.kind !== 'op' || (token.op !== '*' && token.op !== ':')) {
        return left;
      }
      pos += 1;
      left = mulDiv(left, factor(), token.op);
    }
  };
  let result = term();
  for (;;) {
    const token = tokens[pos];
    if (!token || token.kind !== 'op' || (token.op !== '+' && token.op !== '-')) {
      return result;
    }
    pos += 1;
    result = addSub(result, term(), token.op);
  }
}

/** Wertet eine Größenangabe oder einen Rechenausdruck in KaTeX aus. */
export function evaluateQuantity(formula: string): Quantity {
  const tokens = tokenizeQuantity(formula);
  if (tokens.some((token) => token.kind === 'op' && (token.op === '=' || token.op === '≙'))) {
    throw new Error('Ausdruck mit Gleichheitszeichen an evaluateQuantity übergeben');
  }
  if (tokens.some((token) => token.kind === 'op' && (token.op === '(' || token.op === ')'))) {
    throw new Error('Klammern sind in Größenformeln nicht vorgesehen');
  }
  return evaluateQuantityTokens(tokens);
}

/** Zerlegt eine Formel in Segmente, die durch „=“ oder „≙“ getrennt sind. */
function splitQuantityFormula(formula: string): { separator: '=' | '≙' | null; segments: string[] } {
  const tokens = tokenizeQuantity(formula);
  const segments: string[] = [];
  let separator: '=' | '≙' | null = null;
  let current: QuantityToken[] = [];
  for (const token of tokens) {
    if (token.kind === 'op' && (token.op === '=' || token.op === '≙')) {
      if (separator !== null && separator !== token.op) {
        throw new Error('Gleichheits- und Entspricht-Zeichen gemischt');
      }
      separator = token.op;
      segments.push(serializeTokens(current));
      current = [];
      continue;
    }
    current.push(token);
  }
  segments.push(serializeTokens(current));
  return { separator, segments };
}

function serializeTokens(tokens: readonly QuantityToken[]): string {
  return tokens
    .map((token) => {
      if (token.kind === 'num') {
        return `${token.value.n}/${token.value.d}`;
      }
      if (token.kind === 'unit') {
        return `#${token.symbol}`;
      }
      return token.op;
    })
    .join(' ');
}

function evaluateSegment(segment: string): Quantity {
  const tokens: QuantityToken[] = [];
  for (const part of segment.split(' ')) {
    if (part === '') {
      continue;
    }
    if (part.startsWith('#')) {
      tokens.push({ kind: 'unit', symbol: part.slice(1) });
    } else if (part === '+' || part === '-' || part === '*' || part === ':') {
      tokens.push({ kind: 'op', op: part });
    } else {
      const [n, d] = part.split('/');
      tokens.push({ kind: 'num', value: bmake(BigInt(n as string), BigInt(d ?? '1')) });
    }
  }
  return evaluateQuantityTokens(tokens);
}

/**
 * Prüft eine Gleichungskette aus Größenangaben: alle „=“-Segmente müssen
 * dieselbe Größenart und denselben exakten Wert (in der Basiseinheit) haben.
 * Gibt das Ergebnis zurück.
 */
export function checkQuantityChain(formula: string): Quantity {
  const { separator, segments } = splitQuantityFormula(formula);
  if (separator === '≙') {
    throw new Error('Dreisatzzeile an checkQuantityChain übergeben');
  }
  if (segments.length < 2) {
    throw new Error('Keine Gleichungskette');
  }
  const values = segments.map((segment) => evaluateSegment(segment));
  const first = values[0] as Quantity;
  for (const value of values.slice(1)) {
    if (value.dim !== first.dim) {
      throw new Error(`Größenarten in der Kette verschieden: ${value.dim ?? 'ohne Einheit'} statt ${first.dim ?? 'ohne Einheit'}`);
    }
    if (!beq(value.value, first.value)) {
      throw new Error(`Gleichungskette stimmt nicht: ${segments.join(' = ')}`);
    }
  }
  return first;
}

/** Liest eine Dreisatzzeile „a ≙ b“ und gibt beide Seiten zurück. */
export function dreisatzPair(formula: string): { left: Quantity; right: Quantity } {
  const { separator, segments } = splitQuantityFormula(formula);
  if (separator !== '≙' || segments.length !== 2) {
    throw new Error('Keine Dreisatzzeile');
  }
  return {
    left: evaluateSegment(segments[0] as string),
    right: evaluateSegment(segments[1] as string),
  };
}

/** Erwarteter Zahlenwert einer Größenaufgabe, unabhängig aus den Parametern berechnet. */
export function referenceQuantityExpected(generatorId: string, params: Record<string, unknown>): BigRat {
  const num = (key: string): number => {
    const value = params[key];
    if (typeof value !== 'number') {
      throw new Error(`Parameter ${key} fehlt`);
    }
    return value;
  };
  const str = (key: string): string => {
    const value = params[key];
    if (typeof value !== 'string') {
      throw new Error(`Parameter ${key} fehlt`);
    }
    return value;
  };
  const liste = (key: string): readonly unknown[] => {
    const value = params[key];
    if (!Array.isArray(value)) {
      throw new Error(`Parameter ${key} fehlt`);
    }
    return value;
  };

  switch (generatorId) {
    case 'M05-GRO-02': {
      if (typeof params['ganz'] === 'number') {
        const ratio = refFactorRatio(str('gross'), str('klein'));
        const inKlein = badd(bmul(bmake(BigInt(num('ganz')), 1n), bmake(ratio, 1n)), bmake(BigInt(num('rest')), 1n));
        // Zieleinheit laut params.nach (klein oder gross): Umrechnung der gemischten Angabe.
        return refConvert(inKlein, str('klein'), str('nach'));
      }
      const von = str('von');
      const nach = str('nach');
      const wert =
        params['wert'] !== undefined
          ? refRational(params['wert'])
          : bmake(BigInt(num('zaehler')), BigInt(num('nenner')));
      return refConvert(wert, von, nach);
    }
    case 'M05-GRO-03': {
      const art = typeof params['art'] === 'string' ? str('art') : '';
      if (params['operanden'] !== undefined) {
        const operanden = liste('operanden').map((value) => refRational(value));
        const einheit = str('einheit');
        if (art === 'summe' || art === 'differenz') {
          const second = operanden[1] as BigRat;
          const result = art === 'summe' ? badd(operanden[0] as BigRat, second) : bsub(operanden[0] as BigRat, second);
          return refConvert(result, einheit, einheit);
        }
        if (art === 'vielfaches') {
          return bmul(operanden[0] as BigRat, bmake(BigInt(num('faktor')), 1n));
        }
        return bdiv(operanden[0] as BigRat, bmake(BigInt(num('divisor')), 1n));
      }
      if (params['a'] !== undefined) {
        const gross = str('gross');
        const klein = str('klein');
        const ziel = str('ziel');
        const links = refConvert(bmake(BigInt(num('a')), 1n), gross, ziel);
        const rechts = refConvert(bmake(BigInt(num('b')), 1n), klein, ziel);
        return art === 'summe' ? badd(links, rechts) : bsub(links, rechts);
      }
      const gross = str('gross');
      if (params['anzahl'] !== undefined) {
        const ware = bmul(bmake(BigInt(num('anzahl')), 1n), refRational(params['jeStueck']));
        const verpackung = refConvert(bmake(BigInt(num('zusatz')), 1n), str('klein'), gross);
        return badd(ware, verpackung);
      }
      const anzahlen = liste('anzahlen').map((value) => refRational(value));
      const werte = liste('werte').map((value) => refRational(value));
      const einheiten = liste('einheiten').map((value) => String(value));
      let summe: BigRat = bmake(0n, 1n);
      for (let i = 0; i < anzahlen.length; i++) {
        const posten = bmul(anzahlen[i] as BigRat, werte[i] as BigRat);
        summe = badd(summe, refConvert(posten, einheiten[i] as string, gross));
      }
      return summe;
    }
    case 'M05-GRO-04': {
      const aufgabe = str('aufgabe');
      if (aufgabe === 'wirkliche-laenge') {
        return bmake(BigInt(num('zeichnung')) * BigInt(num('massstab')), 1n);
      }
      if (aufgabe === 'zeichnungslaenge') {
        return bdiv(bmake(BigInt(num('wirklich')), 1n), bmake(BigInt(num('massstab')), 1n));
      }
      if (aufgabe === 'karte') {
        return bdiv(bmake(BigInt(num('zeichnung')) * BigInt(num('massstab')), 1n), bmake(100_000n, 1n));
      }
      if (aufgabe === 'modell') {
        return bdiv(bmake(BigInt(num('modell')) * BigInt(num('massstab')), 1n), bmake(100n, 1n));
      }
      if (aufgabe === 'massstab-bestimmen') {
        const wirklich = refConvert(bmake(BigInt(num('wirklich')), 1n), str('einheitWirklich'), 'cm');
        return bdiv(wirklich, bmake(BigInt(num('zeichnung')), 1n));
      }
      if (aufgabe === 'karte-mehrschrittig') {
        const teile = liste('teile').map((value) => BigInt(value as number));
        const gesamt = (teile[0] as bigint) + (teile[1] as bigint);
        return bdiv(bmul(bmake(gesamt, 1n), bmake(BigInt(num('massstab')), 1n)), bmake(100_000n, 1n));
      }
      if (aufgabe === 'massstab-vergroesserung') {
        const zeichnung = refConvert(bmake(BigInt(num('zeichnung')), 1n), str('einheitZeichnung'), 'cm');
        const wirklich = refConvert(bmake(BigInt(num('wirklich')), 1n), str('einheitWirklich'), 'cm');
        return bdiv(zeichnung, wirklich);
      }
      if (aufgabe === 'vergroesserung') {
        const cm = bdiv(bmake(BigInt(num('bild')), 1n), bmake(BigInt(num('massstab')), 1n));
        return refConvert(cm, 'cm', 'mm');
      }
      throw new Error(`Unbekannte Maßstabsaufgabe: ${aufgabe}`);
    }
    case 'M05-GRO-05': {
      const menge1 = bmake(BigInt(num('menge1')), 1n);
      const menge2 = bmake(BigInt(num('menge2')), 1n);
      const wert1 = refRational(params['wert1']);
      const einheit = str('einheit');
      const ziel = typeof params['ziel'] === 'string' ? str('ziel') : einheit;
      const mengeZiel = typeof params['menge3'] === 'number' ? bmake(BigInt(num('menge3')), 1n) : menge2;
      const gesucht = bdiv(bmul(wert1, mengeZiel), menge1);
      return refConvert(gesucht, einheit, ziel);
    }
    default:
      throw new Error(`Keine Größenreferenz für ${generatorId}`);
  }
}

/** Größenangabe als Klartext; Geldbeträge mit Komma haben zwei Nachkommastellen (FA-1). */
export function refAngabeText(wert: BigRat, einheit: string): string {
  const zahl = formatRatGerman(wert);
  return `${einheit === '€' && /,\d$/.test(zahl) ? `${zahl}0` : zahl} ${einheit}`;
}

/** Text der richtigen Antwortmöglichkeit einer Single-Choice-Größenaufgabe. */
export function referenceChoiceText(generatorId: string, params: Record<string, unknown>): string {
  if (generatorId !== 'M05-GRO-01') {
    throw new Error(`Keine Auswahlreferenz für ${generatorId}`);
  }
  const art = String(params['art']);
  if (art === 'einheit-waehlen') {
    return String(params['einheit']);
  }
  if (art === 'masszahl-einheit') {
    const ziel = String(params['ziel']);
    return refAngabeText(refConvert(refRational(params['wert']), String(params['einheit']), ziel), ziel);
  }
  if (art === 'plausibel') {
    return refAngabeText(refRational(params['wert']), String(params['einheit']));
  }
  if (art === 'groesste' || art === 'kleinste') {
    const angaben = (params['angaben'] as readonly unknown[]).map((value) => refRational(value));
    const einheiten = (params['einheiten'] as readonly string[]).map((value) => String(value));
    let ziel = 0;
    for (let i = 1; i < angaben.length; i++) {
      const wert = refConvert(angaben[i] as BigRat, einheiten[i] as string, einheiten[ziel] as string);
      const best = angaben[ziel] as BigRat;
      if (art === 'groesste' ? wert.n * best.d > best.n * wert.d : wert.n * best.d < best.n * wert.d) {
        ziel = i;
      }
    }
    return refAngabeText(angaben[ziel] as BigRat, einheiten[ziel] as string);
  }
  throw new Error(`Unbekannte Auswahlart: ${art}`);
}
