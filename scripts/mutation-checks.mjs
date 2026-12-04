// Gezielte Gegenproben (P2.2.1.1, R10): setzt bekannte Ursprungsfehler als Mutation in eine
// KOPIE des Projekts ein und verlangt, dass die Mathematik-Unit-Tests dadurch scheitern.
// Der Quellcode im Arbeitsverzeichnis wird nie verändert (kein Wiederherstellen nötig).
// Aufruf: npm run test:mutations   (Exit-Code 1, wenn eine Mutation überlebt)

import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const TESTS = ['tests/unit/math-engine.test.ts', 'tests/unit/math-validation.test.ts', 'tests/unit/math-generators.test.ts'];

const mutations = [
  {
    id: 'G1',
    befund: 'R01 Ungenauer rationaler Wertvergleich (Number-Kreuzprodukt)',
    edits: [['src/math/rational.ts', 'return BigInt(a.n) * BigInt(b.d) === BigInt(b.n) * BigInt(a.d);', 'return a.n * b.d === b.n * a.d;']],
  },
  {
    id: 'G2',
    befund: 'R02 Verlorenes Nennerzeichen (Math.abs am Originalnenner)',
    edits: [['src/math/validation.ts', 'originalDenominator: Number(d),', 'originalDenominator: Math.abs(Number(d)),']],
  },
  {
    id: 'G3',
    befund: 'R02 integer akzeptiert wertgleiche Dezimal-/Brucheingaben',
    edits: [["src/math/validation.ts", "return parsed.kind === 'integer' ? null :", 'return parsed.originalDenominator === 1 ? null :']],
  },
  {
    id: 'G4',
    befund: 'R03 Falsche Behauptung vollständiger Kürzung bei ganzzahligem Ergebnis',
    edits: [
      ['src/math/generators/helpers.ts', 'if (g === d) {', 'if (g === d && false) {'],
      ['src/math/generators/helpers.ts', 'if (g === 1) {', 'if (g === 1 || g === d) {'],
    ],
  },
  {
    id: 'G5',
    befund: 'R04 Dezimalzahl wird vor der Kürzung abgewiesen (1001,000000)',
    edits: [
      [
        'src/math/validation.ts',
        'const value = canonical(negative ? -digits : digits, 10n ** BigInt(decPart.length));',
        "if (digits > LIMIT_BIG) { throw new Error('Zahl außerhalb des erlaubten Bereichs.'); }\n  const value = canonical(negative ? -digits : digits, 10n ** BigInt(decPart.length));",
      ],
    ],
  },
  {
    id: 'G6',
    befund: 'R04 Dezimalpunkt mit genau drei Nachkommastellen wird abgelehnt (0.125)',
    edits: [
      [
        'src/math/validation.ts',
        'if (decPart.length > MAX_DECIMALS) {',
        "if (unified[sepIndex] === '.' && decPart.length === 3) { throw new Error('Tausendertrennzeichen?'); }\n  if (decPart.length > MAX_DECIMALS) {",
      ],
    ],
  },
  {
    id: 'G7',
    befund: 'R07 Fingerprint enthält die interne Variantenbezeichnung',
    edits: [['src/math/generators/helpers.ts', 'const fingerprintContent = {', 'const fingerprintContent = {\n    variant: input.variant,']],
  },
  {
    id: 'G8',
    befund: 'R06 FRAC-02 erzeugt Operanden mit Zähler = Nenner',
    edits: [['src/math/generators/frac02.ts', 'return n >= d ? n + 1 : n;', 'return n;']],
  },
  {
    id: 'G9',
    befund: 'R06 FRAC-01 Stufe 3 wählt Zielnenner als Vielfaches des Ausgangsnenners',
    edits: [['src/math/generators/frac01.ts', 'if (f % g !== 0) {', 'if (f >= 2) {']],
  },
  {
    id: 'G10',
    befund: 'R08 INT-01 Hinweis „Subtraktion negativer Zahl“ bei jeder Aufgabe',
    edits: [['src/math/generators/int01.ts', 'if (op === \'+\') {\n    if (b === 0 || a === 0) {', "if (op === '+' && false) {\n    if (b === 0 || a === 0) {"]],
  },
];

function run(cwd) {
  const result = spawnSync(
    process.execPath,
    [join(cwd, 'node_modules/vitest/vitest.mjs'), 'run', ...TESTS, '--reporter=dot'],
    { cwd, encoding: 'utf8', timeout: 300_000 },
  );
  const text = `${result.stdout}\n${result.stderr}`;
  const failed = /Tests\s+(\d+) failed/.exec(text);
  return { status: result.status, failed: failed ? Number(failed[1]) : 0 };
}

const work = mkdtempSync(join(tmpdir(), 'gma-mutation-'));
let survived = 0;
try {
  for (const entry of ['src', 'tests', 'package.json', 'tsconfig.json', 'vite.config.ts']) {
    cpSync(join(root, entry), join(work, entry), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(work, 'node_modules'), 'dir');

  const baseline = run(work);
  console.log(`Ausgangsstand (unmutiert): ${baseline.status === 0 ? 'bestanden' : 'FEHLGESCHLAGEN'}`);
  if (baseline.status !== 0) {
    process.exit(1);
  }

  for (const mutation of mutations) {
    const originals = new Map();
    for (const [file, find, replace] of mutation.edits) {
      const path = join(work, file);
      const source = originals.has(file) ? readFileSync(path, 'utf8') : readFileSync(join(root, file), 'utf8');
      originals.set(file, readFileSync(join(root, file), 'utf8'));
      if (source.split(find).length !== 2) {
        console.error(`${mutation.id}: Mutationsanker nicht eindeutig in ${file}`);
        process.exit(2);
      }
      writeFileSync(path, source.replace(find, () => replace));
    }
    const outcome = run(work);
    const killed = outcome.status !== 0;
    if (!killed) survived++;
    console.log(
      `${mutation.id} ${killed ? 'ERKANNT  ' : 'ÜBERLEBT '} ${mutation.befund}${killed ? ` (${outcome.failed} Tests fehlgeschlagen)` : ''}`,
    );
    for (const [file, original] of originals) {
      writeFileSync(join(work, file), original); // Kopie zurücksetzen
    }
  }
} finally {
  if (existsSync(work)) {
    rmSync(work, { recursive: true, force: true });
  }
}
console.log(survived === 0 ? 'Alle Mutationen wurden erkannt.' : `${survived} Mutation(en) überlebt.`);
process.exit(survived === 0 ? 0 : 1);
