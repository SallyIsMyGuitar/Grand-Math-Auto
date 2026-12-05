// Unabhängige Referenz für P2.2.4 (Terme und Termumformungen).
//
// Eigene kleine BigInt-Brucharithmetik und ein eigener Ausdruckauswerter für
// lineare Terme in x – absichtliche unabhängige Implementierung, die weder
// src/math/rational.ts noch linTerm.ts verwendet. Normalisiert jeden Ausdruck
// der Schulgrammatik (Zahlen mit deutschem Komma, +, −, ·, :, Klammern, x)
// exakt auf die Normalform a·x + b und lehnt nichtlineare Ausdrücke ab.

export interface BLin {
  readonly a: { n: bigint; d: bigint };
  readonly b: { n: bigint; d: bigint };
}

function bgcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function bnorm(n: bigint, d: bigint): { n: bigint; d: bigint } {
  if (d === 0n) {
    throw new Error('Nenner null.');
  }
  if (n === 0n) {
    return { n: 0n, d: 1n };
  }
  const g = bgcd(n, d);
  let rn = n / g;
  let rd = d / g;
  if (rd < 0n) {
    rn = -rn;
    rd = -rd;
  }
  return { n: rn, d: rd };
}

export const badd = (p: { n: bigint; d: bigint }, q: { n: bigint; d: bigint }) =>
  bnorm(p.n * q.d + q.n * p.d, p.d * q.d);
export const bsub = (p: { n: bigint; d: bigint }, q: { n: bigint; d: bigint }) =>
  bnorm(p.n * q.d - q.n * p.d, p.d * q.d);
export const bmul = (p: { n: bigint; d: bigint }, q: { n: bigint; d: bigint }) =>
  bnorm(p.n * q.n, p.d * q.d);
export const bdiv = (p: { n: bigint; d: bigint }, q: { n: bigint; d: bigint }) => {
  if (q.n === 0n) {
    throw new Error('Division durch null.');
  }
  return bnorm(p.n * q.d, p.d * q.n);
};

export function bEq(p: { n: bigint; d: bigint }, q: { n: bigint; d: bigint }): boolean {
  return p.n === q.n && p.d === q.d;
}

export function linEq(l1: BLin, l2: BLin): boolean {
  return bEq(l1.a, l2.a) && bEq(l1.b, l2.b);
}

export const konst = (n: bigint | number): BLin => ({
  a: { n: 0n, d: 1n },
  b: typeof n === 'bigint' ? bnorm(n, 1n) : bnorm(BigInt(n), 1n),
});
export const istKonstant = (l: BLin): boolean => l.a.n === 0n;

export function linWert(l: BLin, x: { n: bigint; d: bigint }): { n: bigint; d: bigint } {
  return badd(bmul(l.a, x), l.b);
}

// ---------------------------------------------------------------------------
// Parser für die Schulgrammatik
// ---------------------------------------------------------------------------

type Token = { art: 'zahl'; wert: { n: bigint; d: bigint } } | { art: 'x' } | { art: 'op'; zeichen: string };

function tokenize(ausdruck: string): Token[] {
  const text = ausdruck
    .replace(/\\tfrac\{(-?\d+)\}\{(\d+)\}/g, '(($1)/($2))')
    .replace(/\\cdot/g, '*')
    .replace(/\\times/g, '*')
    .replace(/·/g, '*')
    .replace(/−/g, '-')
    .replace(/\{/g, '')
    .replace(/\}/g, '')
    .replace(/,/g, '.')
    .replace(/\\,/g, '')
    .replace(/\\;/g, '')
    .replace(/\\ /g, '')
    .replace(/\s/g, '');
  const tokens: Token[] = [];
  let i = 0;
  while (i < text.length) {
    const c = text[i] as string;
    if (/[0-9]/.test(c)) {
      let j = i;
      while (j < text.length && /[0-9.]/.test(text[j] as string)) {
        j++;
      }
      const roh = text.slice(i, j);
      const punkt = roh.indexOf('.');
      if (punkt === -1) {
        tokens.push({ art: 'zahl', wert: bnorm(BigInt(roh), 1n) });
      } else {
        const ganze = roh.slice(0, punkt);
        const stellen = roh.length - punkt - 1;
        const ziffern = `${ganze}${roh.slice(punkt + 1)}`;
        tokens.push({ art: 'zahl', wert: bnorm(BigInt(ziffern || '0'), 10n ** BigInt(stellen)) });
      }
      i = j;
      continue;
    }
    if (/[a-z]/.test(c)) {
      tokens.push({ art: 'x' });
      i++;
      continue;
    }
    if ('+-*/():'.includes(c)) {
      tokens.push({ art: 'op', zeichen: c });
      i++;
      continue;
    }
    throw new Error(`Unzulässiges Zeichen „${c}“ im Ausdruck.`);
  }
  return tokens;
}

class LinParser {
  private pos = 0;
  constructor(private readonly tokens: readonly Token[]) {}

  parse(): BLin {
    const wert = this.parseSumme();
    if (this.pos !== this.tokens.length) {
      throw new Error('Unerwartete Restzeichen.');
    }
    return wert;
  }

  private parseSumme(): BLin {
    let links = this.parseProdukt();
    while (this.peekOp('+') || this.peekOp('-')) {
      const op = (this.tokens[this.pos] as { art: 'op'; zeichen: string }).zeichen;
      this.pos++;
      const rechts = this.parseProdukt();
      links = op === '+' ? linAdd(links, rechts) : linSub(links, rechts);
    }
    return links;
  }

  private parseProdukt(): BLin {
    let links = this.parseFaktor();
    for (;;) {
      const istOp = this.peekOp('*') || this.peekOp('/') || this.peekOp(':');
      const naechstes = this.tokens[this.pos];
      const implizit =
        !istOp &&
        naechstes !== undefined &&
        (naechstes.art === 'x' || (naechstes.art === 'op' && naechstes.zeichen === '('));
      if (!istOp && !implizit) {
        break;
      }
      const op = istOp ? (this.tokens[this.pos] as { art: 'op'; zeichen: string }).zeichen : '*';
      if (istOp) {
        this.pos++;
      }
      const rechts = this.parseFaktor();
      if (op === '*') {
        if (istKonstant(links)) {
          links = linScale(rechts, links.b);
        } else if (istKonstant(rechts)) {
          links = linScale(links, rechts.b);
        } else {
          throw new Error('Nicht linearer Ausdruck (x · x).');
        }
      } else {
        if (!istKonstant(rechts) || rechts.b.n === 0n) {
          throw new Error('Division nur durch Konstante ungleich null.');
        }
        links = linScale(links, { n: rechts.b.d, d: rechts.b.n });
      }
    }
    return links;
  }

  private parseFaktor(): BLin {
    const token = this.tokens[this.pos];
    if (token === undefined) {
      throw new Error('Unerwartetes Ende.');
    }
    if (token.art === 'zahl') {
      this.pos++;
      return { a: { n: 0n, d: 1n }, b: token.wert };
    }
    if (token.art === 'x') {
      this.pos++;
      return { a: { n: 1n, d: 1n }, b: { n: 0n, d: 1n } };
    }
    if (token.art === 'op' && token.zeichen === '(') {
      this.pos++;
      const inner = this.parseSumme();
      if (!this.peekOp(')')) {
        throw new Error('Schließende Klammer fehlt.');
      }
      this.pos++;
      return inner;
    }
    if (token.art === 'op' && token.zeichen === '-') {
      this.pos++;
      const operand = this.parseFaktor();
      return linSub(konst(0), operand);
    }
    if (token.art === 'op' && token.zeichen === '+') {
      this.pos++;
      return this.parseFaktor();
    }
    throw new Error('Unerwartetes Zeichen.');
  }

  private peekOp(zeichen: string): boolean {
    const token = this.tokens[this.pos];
    return token !== undefined && token.art === 'op' && token.zeichen === zeichen;
  }
}

export function linAdd(l1: BLin, l2: BLin): BLin {
  return { a: badd(l1.a, l2.a), b: badd(l1.b, l2.b) };
}

export function linSub(l1: BLin, l2: BLin): BLin {
  return { a: bsub(l1.a, l2.a), b: bsub(l1.b, l2.b) };
}

export function linScale(l: BLin, k: { n: bigint; d: bigint }): BLin {
  return { a: bmul(l.a, k), b: bmul(l.b, k) };
}

/** Normalisiert einen Ausdruck der Schulgrammatik auf a · x + b; wirft bei nichtlinearen Ausdrücken. */
export function parseLin(ausdruck: string): BLin {
  return new LinParser(tokenize(ausdruck)).parse();
}

/** Wertet einen konstanten Ausdruck aus; wirft, wenn x vorkommt. */
export function parseKonst(ausdruck: string): { n: bigint; d: bigint } {
  const lin = parseLin(ausdruck);
  if (!istKonstant(lin)) {
    throw new Error('Ausdruck ist nicht konstant.');
  }
  return lin.b;
}

/** Termdefinitionen je Funktionsname (unabh\u00e4ngig aus den Aufgabenparametern bestimmt). */
export type Termdefinitionen = Readonly<Record<string, BLin>>;

/**
 * Pr\u00fcft eine Gleichungskette (Segmente durch \u201e=\u201c verbunden; Teile durch \u201e,\u201c
 * getrennt). Ein f\u00fchrender Funktionskopf wie \u201eT(9)\u201c oder \u201eK((\u22124))\u201c wird mit der
 * \u00fcbergebenen Termdefinition ausgewertet: Bei konkretem Argument ist der Kopfwert
 * linWert(Definition, Argument), und jedes folgende Segment muss exakt diesen Wert
 * ergeben (\u201eT(9) = 5x + 3\u201c, \u201eT(9) = 47\u201c, \u201eT(8) = 5 \u00b7 9 + 3\u201c und
 * \u201eT(9) = 5 \u00b7 8 + 3 = 43\u201c sind Fehler). Bei Argument x muss jedes folgende Segment die
 * Normalform der Definition haben. Ohne \u00fcbergebene Definitionen gilt die schw\u00e4chere
 * Pr\u00fcfung (nur Konstanz bzw. Kettengleichheit). Gibt eine Liste von Problemen zur\u00fcck.
 */
export function pruefeKette(formula: string, definitionen?: Termdefinitionen): string[] {
  const probleme: string[] = [];
  const normalisiert = formula.replace(/\{,\}/g, '.');
  for (const teil of normalisiert.split(',')) {
    const segmente = teil
      .replace(/\\[;, ]/g, ' ')
      .split('=')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    if (segmente.length === 0) {
      continue;
    }
    let start = 0;
    let kopfWert: { n: bigint; d: bigint } | null = null;
    let kopfForm: BLin | null = null;
    let kopfIstKonkreterWert: boolean | null = null;
    const kopf = /^([A-Za-z_]\w*)\(([^=]*)\)$/.exec(segmente[0] as string);
    if (kopf !== null) {
      start = 1;
      const argument = (kopf[2] as string).trim();
      const definition = definitionen?.[kopf[1] as string];
      if (definitionen !== undefined && definition === undefined) {
        probleme.push(`Funktionskopf \u201e${segmente[0]}\u201c ohne bekannte Termdefinition.`);
      }
      try {
        const wert = parseKonst(argument);
        kopfIstKonkreterWert = true;
        if (definition !== undefined) {
          kopfWert = linWert(definition, wert);
        }
      } catch {
        kopfIstKonkreterWert = false;
        if (definition !== undefined) {
          try {
            const arg = parseLin(argument);
            if (bEq(arg.a, { n: 1n, d: 1n }) && bEq(arg.b, { n: 0n, d: 1n })) {
              kopfForm = definition;
            } else {
              probleme.push(`Funktionskopf \u201e${segmente[0]}\u201c: Argument ist weder Zahl noch x.`);
            }
          } catch {
            probleme.push(`Funktionskopf \u201e${segmente[0]}\u201c: Argument nicht auswertbar.`);
          }
        }
      }
    }
    const formen: BLin[] = [];
    for (let i = start; i < segmente.length; i++) {
      try {
        const lin = parseLin(segmente[i] as string);
        if (kopfIstKonkreterWert === true && !istKonstant(lin)) {
          probleme.push(`Funktionskopf mit konkretem Wert \u201e${segmente[0]}\u201c verlangt konstanten Termwert, nicht \u201e${segmente[i]}\u201c in \u201e${teil.trim()}\u201c.`);
        } else if (kopfWert !== null && !bEq(lin.b, kopfWert)) {
          probleme.push(`Termwert falsch: \u201e${segmente[0]}\u201c ist ${kopfWert.n}${kopfWert.d === 1n ? '' : `/${kopfWert.d}`}, aber \u201e${segmente[i]}\u201c ergibt ${lin.b.n}${lin.b.d === 1n ? '' : `/${lin.b.d}`} in \u201e${teil.trim()}\u201c.`);
        }
        if (kopfForm !== null && !linEq(lin, kopfForm)) {
          probleme.push(`Funktionskopf \u201e${segmente[0]}\u201c: \u201e${segmente[i]}\u201c ist nicht der definierte Term in \u201e${teil.trim()}\u201c.`);
        }
        formen.push(lin);
      } catch (fehler) {
        probleme.push(`Segment \u201e${segmente[i]}\u201c nicht auswertbar: ${fehler instanceof Error ? fehler.message : '?'}`);
        formen.push(konst(0));
      }
    }
    if (formen.length === 1 && start === 0 && istKonstant(formen[0] as BLin)) {
      // Ohne Funktionskopf ist ein einzelnes Segment nur als Termdarstellung zul\u00e4ssig.
      probleme.push(`Einzelnes konstantes Segment ohne Gleichheit: \u201e${teil.trim()}\u201c`);
    }
    for (let i = 1; i < formen.length; i++) {
      if (!linEq(formen[0] as BLin, formen[i] as BLin)) {
        probleme.push(`Kette falsch: \u201e${segmente[start]}\u201c \u2260 \u201e${segmente[start + i]}\u201c in \u201e${teil.trim()}\u201c`);
      }
    }
  }
  return probleme;
}

/**
 * Pr\u00fcft eine Gleichung (\u201elinks = rechts\u201c): Die Normalformen beider Seiten m\u00fcssen
 * \u00fcbereinstimmen. Damit wird eine \u201ef\u00fcr alle x\u201c-Behauptung strukturell gepr\u00fcft,
 * nicht anhand einzelner Termwerte.
 */
export function pruefeGleichung(formula: string): boolean {
  const seiten = formula.split('=');
  if (seiten.length !== 2) {
    throw new Error('Erwartet genau eine Gleichung.');
  }
  return linEq(parseLin(seiten[0] as string), parseLin(seiten[1] as string));
}

/** Setzt T_1(x)/T_2(x)/T_1(z)/T_2(z) anhand gegebener Terme ein und liefert den ersetzten Ausdruck. */
export function ersetzeTerme(formula: string, t1: BLin, t2: BLin): string {
  const linText = (l: BLin): string => {
    const a = l.a.n === 1n && l.a.d === 1n ? '' : `${l.a.n}${l.a.d === 1n ? '' : `/${l.a.d}`}`;
    const vorzeichen = l.b.n < 0n ? '-' : '+';
    const betrag = `${l.b.n < 0n ? -l.b.n : l.b.n}${l.b.d === 1n ? '' : `/${l.b.d}`}`;
    return `(${a}x${l.b.n === 0n ? '' : ` ${vorzeichen} ${betrag}`})`;
  };
  return formula
    .replace(/T_1\((-?\d+)\)/g, (_, z) => linWert(t1, bnorm(BigInt(z), 1n)).n.toString())
    .replace(/T_2\((-?\d+)\)/g, (_, z) => linWert(t2, bnorm(BigInt(z), 1n)).n.toString())
    .replace(/T_1\(x\)/g, linText(t1))
    .replace(/T_2\(x\)/g, linText(t2));
}

/** BLin aus ganzen Koeffizienten (Hilfe für Tests). */
export function blin(a: number | bigint, b: number | bigint): BLin {
  const zuBig = (v: number | bigint): bigint => (typeof v === 'bigint' ? v : BigInt(v));
  return { a: bnorm(zuBig(a), 1n), b: bnorm(zuBig(b), 1n) };
}

/** Vergleich eines BLin mit Zähler/Nenner-Paar (Number). */
export function linEqNumber(l: BLin, a: { n: number; d: number }, b: { n: number; d: number }): boolean {
  return bEq(l.a, bnorm(BigInt(a.n), BigInt(a.d))) && bEq(l.b, bnorm(BigInt(b.n), BigInt(b.d)));
}
