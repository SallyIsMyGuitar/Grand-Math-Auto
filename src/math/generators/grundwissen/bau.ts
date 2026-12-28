// Baukasten der Familien des Grundwissenskatalogs (GK-2 bis GK-6, Jgst. 5 und 6). Gleiche Bauweise wie `welten34/bau.ts`:
// je Generatorniveau benannte Varianten. Alle Aufgaben sind ohne Taschenrechner lösbar. Fachlich abgenommen (GK-F1).
import type { FeldTeil, Rational, TaskFigure } from '../../types';
import type { RandomSource } from '../../random';
import type { ZwAntwort } from '../zwHelpers';
import { unitTex } from '../../units';
import { bruch } from '../zwHelpers';
import { bruchTex, ggt, klartext as klartextBasis } from '../welten34/bau';

export { familie, bruchTex, ggt, kl, summe, waehleText, z, zahl, type Entwurf, type Variante, type Zeile } from '../welten34/bau';
export { bruch, punkt, skizze, waehle } from '../zwHelpers';

/** Klartext einer Formel (Bildschirmleser, Eindeutigkeit der Optionen) einschließlich der Mengen- und Vergleichszeichen. */
export function klartext(tex: string): string {
  return klartextBasis(
    tex
      .replace(/\\not\\perp/g, 'nicht ⊥')
      .replace(/\\mathbb\{([NZQ])\}/g, (_m, m: string) => ({ N: 'ℕ', Z: 'ℤ', Q: 'ℚ' })[m]!)
      .replace(/\\notin/g, '∉')
      .replace(/\\in(?![a-z])/g, '∈')
      .replace(/\\nmid/g, '∤')
      .replace(/\\cap/g, '∩')
      .replace(/\\parallel/g, '∥')
      .replace(/\\perp/g, '⊥')
      .replace(/\\neq/g, '≠')
      .replace(/\\leq?(?![a-z])/g, '≤')
      .replace(/\\geq?(?![a-z])/g, '≥')
      .replace(/\\[lr]vert/g, '|')
      .replace(/\\square/g, '▢')
      .replace(/\\%/g, '%')
      .replace(/\{,\}/g, ',')
      .replace(/\\overline\{([A-Z]+)\}/g, '$1')
      .replace(/\\overline\{([^{}]*)\}/g, ' (Periode $1)')
      .replace(/\\text\{([^{}]*)\}/g, '$1')
      .replace(/\\nparallel/g, '∦')

      .replace(/\\approx/g, '≈')
      .replace(/\s*\^\\circ/g, '°')
      .replace(/\\ldots/g, '…'),
  );
}

export const waehleFormel = (richtig: string, falsch: readonly string[]): ZwAntwort => {
  const gesehen = new Set([klartext(richtig)]);
  const rest = falsch.filter((f) => !gesehen.has(klartext(f)) && gesehen.add(klartext(f))).slice(0, 3);
  return { art: 'auswahl', optionen: [{ text: klartext(richtig), formula: richtig, correct: true }, ...rest.map((f) => ({ text: klartext(f), formula: f, correct: false }))] };
};

/** Auswahl aus Abbildungen (AF16). */
export const waehleBild = (richtig: TaskFigure, falsch: readonly TaskFigure[]): ZwAntwort => ({
  art: 'auswahl',
  optionen: [{ text: 'richtig', figure: richtig, correct: true }, ...falsch.map((figure, i) => ({ text: `falsch ${i}`, figure, correct: false }))],
});

export const kommazahl = (wert: Rational): ZwAntwort => ({ art: 'dezimal', wert });
/** Vollständig gekürzter Bruch. */
export const gekuerzterBruch = (n: number, d: number): ZwAntwort => ({ art: 'gekuerzt', wert: bruch(n, d) });
export const gemischteZahl = (n: number, d: number): ZwAntwort => {
  if (n % d === 0 || Math.abs(n) < d) throw new Error(`Keine gemischte Zahl: ${n}/${d}`);
  return { art: 'gemischt', wert: bruch(n, d) };
};
export const menge = (wert: Rational | null): ZwAntwort => ({ art: 'loesungsmenge', wert });
export const gitter = (...punkte: readonly (readonly [number, number])[]): ZwAntwort => ({ art: 'gitter', punkte: punkte.map(([x, y]) => ({ x: x + 0, y: y + 0 })) });

/** Vorlage mit Feldern: Zeichenketten sind KaTeX, `['…']` ist Klartext, Zahlen sind Werte der Felder (in Reihenfolge). */
export function felder(...zeilen: readonly (readonly (string | readonly [string] | number | Rational)[])[]): ZwAntwort {
  const werte: Rational[] = [];
  const teile = zeilen.map((zeile) =>
    zeile.map((t): FeldTeil => {
      if (typeof t === 'string') return { formel: t };
      if (Array.isArray(t)) return { text: (t as readonly [string])[0] };
      werte.push(typeof t === 'number' ? bruch(t, 1) : (t as Rational));
      return { feld: werte.length - 1 };
    }),
  );
  return { art: 'felder', zeilen: teile, werte };
}

/** Schritte in richtiger Reihenfolge; Zeichenkette = Text, Paar = Text und Formel. */
export const reihenfolge = (schritte: readonly (string | readonly [string, string])[], weitere?: readonly (readonly number[])[]): ZwAntwort => ({
  art: 'reihenfolge',
  schritte: schritte.map((s) => (typeof s === 'string' ? { text: s } : { text: s[0], formel: s[1] })),
  ...(weitere ? { weitere } : {}),
});

/** Wiederholt eine Ziehung, bis die Bedingung gilt (begrenzt; ein Fehlschlag ist ein Fehler der Variante). */
export function ziehe<T>(r: RandomSource, zug: (r: RandomSource) => T, ok: (t: T) => boolean): T {
  for (let i = 0; i < 2000; i++) {
    const t = zug(r);
    if (ok(t)) return t;
  }
  throw new Error('Keine passende Ziehung gefunden');
}

// ---------------------------------------------------------------------------
// Dezimalzahlen als ganze Zahl mal 10^(−stellen): exakt, ohne Gleitkomma
// ---------------------------------------------------------------------------

/** Dezimalzahl m · 10^(−s) als Klartext mit Komma; `fest` behält die Endnullen. */
export function dt(m: number, s: number, fest = false): string {
  const ziffern = String(Math.abs(m)).padStart(s + 1, '0');
  const ganz = ziffern.slice(0, ziffern.length - s);
  let teil = s === 0 ? '' : ziffern.slice(-s);
  if (!fest) teil = teil.replace(/0+$/, '');
  return `${m < 0 ? '−' : ''}${ganz}${teil === '' ? '' : `,${teil}`}`;
}
/** Dieselbe Zahl als KaTeX. */
export const dx = (m: number, s: number, fest = false): string => dt(m, s, fest).replace(',', '{,}').replace('−', '-');
export const dr = (m: number, s: number): Rational => bruch(m, 10 ** s);
/** Negative Zahl in Klammern (zweiter Operand). */
export const klx = (tex: string): string => (tex.startsWith('-') ? `(${tex})` : tex);

// ---------------------------------------------------------------------------
// Brüche
// ---------------------------------------------------------------------------

/** Bruch, wie er dasteht (ungekürzt), Vorzeichen vor dem Bruch. */
export const fr = (n: number, d: number): string => `${n < 0 ? '-' : ''}\\tfrac{${Math.abs(n)}}{${d}}`;
/** Gemischte Zahl als KaTeX, Bruchanteil gekürzt; ganze Zahlen ohne Bruch. */
export function gem(n: number, d: number): string {
  const g = ggt(n, d);
  const [a, b] = [Math.abs(n) / g, d / g];
  if (b === 1) return `${n < 0 ? '-' : ''}${a}`;
  const ganz = Math.floor(a / b);
  return `${n < 0 ? '-' : ''}${ganz === 0 ? '' : ganz}\\tfrac{${a % b}}{${b}}`;
}
/** Gleichungskette aus verschiedenen Teilen: gleiche aufeinanderfolgende Teile erscheinen nur einmal. */
export const kette = (...teile: readonly string[]): string => teile.filter((t, i) => t !== teile[i - 1]).join(' = ');
/** Unechter Bruch und gekürzter Wert als gemischte Zahl, z. B. 22/6 = 11/3 = 3 2/3. */
export const alsGemischt = (n: number, d: number): string => kette(fr(n, d), bruchTex(n, d), gem(n, d));
export const abs = (tex: string | number): string => `\\lvert ${tex} \\rvert`;
/** Schmaler Abstand und Einheit als KaTeX: Hochzahlen von Flächen- und Raumeinheiten, Literzeichen als \ell (Q15). */
export const einheitTex = (u: string): string => `\\ ${unitTex(u.replace(/[²³]/g, ''))}${u.endsWith('²') ? '^{2}' : u.endsWith('³') ? '^{3}' : ''}`;
/** Größe als KaTeX, z. B. 12 cm³. */
export const gr = (wert: number | string, u: string): string => `${wert}${einheitTex(u)}`;
/**
 * Schätzaufgabe: richtig ist jeder Wert von min bis max; die Musterlösung nennt den Bereich. `zaehlt` (Mehrzahl, z. B. „Autos“)
 * kennzeichnet eine Anzahl, bei der nur ganze Zahlen sinnvoll sind; null steht für eine gemessene Größe (QM-E1).
 */
export const schaetzung = (beispiel: number, min: number, max: number, zaehlt: string | null): ZwAntwort => ({
  art: 'schaetzung',
  beispiel: bruch(beispiel, 1),
  min: bruch(min, 1),
  max: bruch(max, 1),
  groesse: zaehlt === null ? { art: 'kontinuierlich' } : { art: 'diskret', zaehlt },
});
