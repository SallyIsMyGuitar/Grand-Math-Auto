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
      if (typeof params['kisten'] === 'number') {
        return {
          n:
            BigInt(params['kisten'] as number) * BigInt(params['jeKiste'] as number) - BigInt(params['entnommen'] as number),
          d: 1n,
        };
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

/** Prüft einen Lösungsschritt mit Formel auf korrekte Gleichheitsketten. */
export function checkStepFormula(formula: string): void {
  if (formula.includes('ggT')) {
    const m = /ggT\\?\(\\?(\d+);?\s*(\d+)\\?\)\s*=\s*(-?\d+)/.exec(
      formula.replaceAll('\\operatorname{ggT}', 'ggT'),
    );
    if (m) {
      const g = bgcd(BigInt(String(m[1])), BigInt(String(m[2])));
      if (g !== BigInt(String(m[3]))) {
        throw new Error(`ggT-Schritt falsch: ${formula}`);
      }
      return;
    }
    throw new Error(`Nicht prüfbarer ggT-Schritt: ${formula}`);
  }
  if (formula.includes('?') || formula.includes('xrightarrow') || formula.includes('\\text')) {
    return;
  }
  const prepared = formula
    .replaceAll(/\\tfrac\{(-?\d+)\}\{(\d+)\}/g, '$1/$2')
    .replaceAll(/\\frac\{(-?\d+)\}\{(\d+)\}/g, '$1/$2')
    .replaceAll('\\cdot', '*')
    .replaceAll('\\left', '')
    .replaceAll('\\right', '')
    .replaceAll('\\;', '')
    .replaceAll('\\,', '')
    .replaceAll('(', '(')
    .replaceAll('[', '(')
    .replaceAll(']', ')');
  const parts = prepared.split('=').map((p) => p.trim()).filter((p) => p.length > 0);
  if (parts.length < 2) {
    return;
  }
  const values = parts.map((p) => evaluateExact(p));
  for (let i = 1; i < values.length; i++) {
    if (!beq(values[i - 1] as BigRat, values[i] as BigRat)) {
      throw new Error(`Falsche Gleichheitskette: ${formula}`);
    }
  }
}
