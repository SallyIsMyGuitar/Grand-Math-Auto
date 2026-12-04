// Gezielte Gegenproben (P2.2.1.2, R10): setzt bekannte Ursprungsfehler als Mutation in eine
// KOPIE des Projekts ein und verlangt, dass die Mathematik-Unit-Tests dadurch scheitern.
// Der Quellcode im Arbeitsverzeichnis wird nie verändert (kein Wiederherstellen nötig).
// Eine Mutation gilt AUSSCHLIESSLICH als erkannt, wenn Vitest tatsächlich gelaufen ist und
// der maschinenlesbare JSON-Bericht mindestens einen fehlgeschlagenen Test ausweist.
// Konfigurationsfehler, Startfehler, Timeouts, fehlende/ungültige Berichte oder null
// ausgeführte/fehlgeschlagene Tests sind Infrastrukturfehler und brechen mit Exit-Code 2 ab.
// Aufruf: npm run test:mutations   (Exit-Code 1, wenn eine Mutation überlebt; 2 bei Infrastrukturfehler)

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
    befund: 'R07 Fingerprint enthält die interne Variantenbezeichnung (Feldauswahl an der Serialisierungsstelle)',
    edits: [
      [
        'src/math/fingerprint.ts',
        '    targetDenominator: content.targetDenominator,\n  };',
        '    targetDenominator: content.targetDenominator,\n    variant: (content as { variant?: string }).variant,\n  };',
      ],
    ],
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
    befund: 'R08 INT-01 Hinweiszweig „Addition“ wird für alle Operationen deaktiviert',
    edits: [['src/math/generators/int01.ts', 'if (op === \'+\') {\n    if (b === 0 || a === 0) {', "if (op === '+' && false) {\n    if (b === 0 || a === 0) {"]],
  },
];

const REPORT = '.mutation-report.json';

/**
 * Führt Vitest mit JSON-Reporter aus und liest den maschinenlesbaren Bericht.
 * Rückgabe: { spawnError, status, signal, report } – report ist null, wenn keiner geschrieben wurde.
 */
function run(cwd) {
  const reportPath = join(cwd, REPORT);
  rmSync(reportPath, { force: true });
  const result = spawnSync(
    process.execPath,
    [join(cwd, 'node_modules/vitest/vitest.mjs'), 'run', ...TESTS, '--reporter=json', `--outputFile=${reportPath}`],
    { cwd, encoding: 'utf8', timeout: 300_000 },
  );
  let report = null;
  if (existsSync(reportPath)) {
    try {
      report = JSON.parse(readFileSync(reportPath, 'utf8'));
    } catch {
      report = null;
    }
  }
  return { spawnError: result.error ?? null, status: result.status, signal: result.signal ?? null, report };
}

/**
 * Klassifikation eines Laufs:
 * - 'detected': Bericht vorhanden, mindestens ein Test ausgeführt, mindestens einer fehlgeschlagen.
 * - 'survived': Bericht vorhanden, Tests ausgeführt, keiner fehlgeschlagen (Mutation nicht erkannt).
 * - 'infra': jedes andere Problem (Startfehler, Signal/Timeout, fehlender/ungültiger Bericht,
 *   null ausgeführte Tests) – niemals eine Mutationserkennung.
 */
function classify(outcome) {
  if (outcome.spawnError || outcome.status === null || outcome.signal !== null) {
    return { kind: 'infra', reason: `Prozessstart/-fehler (${outcome.spawnError?.code ?? outcome.signal ?? 'unbekannt'})` };
  }
  const report = outcome.report;
  if (report === null || typeof report !== 'object') {
    return { kind: 'infra', reason: 'kein verwertbarer JSON-Testbericht (z. B. Konfigurationsfehler)' };
  }
  const total = Number(report.numTotalTests ?? 0);
  const failed = Number(report.numFailedTests ?? 0);
  if (!Number.isFinite(total) || total <= 0) {
    return { kind: 'infra', reason: 'null ausgeführte Tests' };
  }
  if (failed > 0) {
    return { kind: 'detected', failed, total };
  }
  return { kind: 'survived', failed, total };
}

const work = mkdtempSync(join(tmpdir(), 'gma-mutation-'));
let survived = 0;
try {
  for (const entry of ['src', 'tests', 'package.json', 'tsconfig.json', 'vite.config.ts']) {
    cpSync(join(root, entry), join(work, entry), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(work, 'node_modules'), 'dir');

  const baselineOutcome = run(work);
  const baseline = classify(baselineOutcome);
  if (baseline.kind === 'infra') {
    console.error(`Ausgangsstand: Infrastrukturfehler – ${baseline.reason}`);
    process.exit(2);
  }
  if (baseline.kind !== 'survived' || baselineOutcome.status !== 0) {
    console.error(`Ausgangsstand (unmutiert): FEHLGESCHLAGEN (${baseline.failed} Tests fehlgeschlagen)`);
    process.exit(1);
  }
  console.log(`Ausgangsstand (unmutiert): bestanden (${baseline.total} Tests)`);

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
    const verdict = classify(run(work));
    if (verdict.kind === 'infra') {
      console.error(`${mutation.id}: Infrastrukturfehler – ${verdict.reason} (keine Mutationserkennung)`);
      for (const [file, original] of originals) {
        writeFileSync(join(work, file), original); // Kopie zurücksetzen
      }
      process.exit(2);
    }
    if (verdict.kind === 'detected') {
      console.log(`${mutation.id} ERKANNT   ${mutation.befund} (${verdict.failed} von ${verdict.total} Tests fehlgeschlagen)`);
    } else {
      survived++;
      console.log(`${mutation.id} ÜBERLEBT  ${mutation.befund} (${verdict.total} Tests gelaufen, 0 fehlgeschlagen)`);
    }
    for (const [file, original] of originals) {
      writeFileSync(join(work, file), original); // Kopie zurücksetzen
    }
  }

  // Kontrollprobe (ursprünglicher Falsch-positiv-Fall): selbst bei bestandener Baseline darf ein
  // Vitest-Startfehler (hier: defekte Konfiguration) NIEMALS als erkannte Mutation zählen.
  const configPath = join(work, 'vite.config.ts');
  const configOriginal = readFileSync(configPath, 'utf8');
  writeFileSync(configPath, 'export default { /* absichtlich defekt für die Kontrollprobe */\n');
  const probe = classify(run(work));
  writeFileSync(configPath, configOriginal);
  if (probe.kind !== 'infra') {
    console.error(`Kontrollprobe FEHLGESCHLAGEN: Infrastrukturfehler wurde als „${probe.kind}“ gewertet`);
    process.exit(2);
  }
  console.log(`Kontrollprobe bestanden: Vitest-Startfehler (defekte Konfiguration) ist kein „ERKANNT“ – ${probe.reason}`);
} finally {
  if (existsSync(work)) {
    rmSync(work, { recursive: true, force: true });
  }
}
console.log(survived === 0 ? 'Alle Mutationen wurden erkannt.' : `${survived} Mutation(en) überlebt.`);
process.exit(survived === 0 ? 0 : 1);
