// Gezielte Gegenproben (P2.2.1.3, R10): setzt bekannte Ursprungsfehler als Mutation in eine
// KOPIE des Projekts ein und verlangt, dass GENAU DIE ZUGEORDNETEN Regressionstests mit einem
// Assertionfehler fehlschlagen. Der Quellcode im Arbeitsverzeichnis wird nie verändert.
// Eine Mutation gilt AUSSCHLIESSLICH als erkannt, wenn im maschinenlesbaren Vitest-JSON-Bericht
// ein zuständiger Test tatsächlich ausgeführt wurde und mit "AssertionError" fehlgeschlagen ist.
// Hook-Fehler (beforeEach), Konfigurations-/Startfehler, Timeouts, fehlende/ungültige Berichte
// und null ausgeführte Tests sind Infrastrukturfehler -> Exit-Code 2 (Baseline rot: Exit 1).
// Aufruf: npm run test:mutations

import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const ALL_MATH_TESTS = ['tests/unit/math-engine.test.ts', 'tests/unit/math-validation.test.ts', 'tests/unit/math-generators.test.ts'];

// Jede Mutation mit den ausdrücklich zuständigen Regressionstests (Datei + Namteil des vollen Testnamens).
const mutations = [
  {
    id: 'G1',
    befund: 'R01 Ungenauer rationaler Wertvergleich (Number-Kreuzprodukt)',
    edits: [['src/math/rational.ts', 'return BigInt(a.n) * BigInt(b.d) === BigInt(b.n) * BigInt(a.d);', 'return a.n * b.d === b.n * a.d;']],
    tests: [
      { file: 'tests/unit/math-engine.test.ts', name: 'Kreuzprodukte sich um 1 unterscheiden' },
      { file: 'tests/unit/math-validation.test.ts', name: 'Beinahe-Wert nicht' },
    ],
  },
  {
    id: 'G2',
    befund: 'R02 Verlorenes Nennerzeichen (Math.abs am Originalnenner)',
    edits: [['src/math/validation.ts', 'originalDenominator: Number(d),', 'originalDenominator: Math.abs(Number(d)),']],
    tests: [
      { file: 'tests/unit/math-validation.test.ts', name: 'Formregel fraction_reduced' },
      { file: 'tests/unit/math-generators.test.ts', name: 'M06-FRAC-01 Stufe 1' },
    ],
  },
  {
    id: 'G3',
    befund: 'R02 integer akzeptiert wertgleiche Dezimal-/Brucheingaben',
    edits: [["src/math/validation.ts", "return parsed.kind === 'integer' ? null :", 'return parsed.originalDenominator === 1 ? null :']],
    tests: [
      { file: 'tests/unit/math-validation.test.ts', name: 'Formregel integer' },
      { file: 'tests/unit/math-generators.test.ts', name: 'M05-INT-01 Stufe 1' },
    ],
  },
  {
    id: 'G4',
    befund: 'R03 Falsche Behauptung vollständiger Kürzung bei ganzzahligem Ergebnis',
    edits: [
      ['src/math/generators/helpers.ts', 'if (g === d) {', 'if (g === d && false) {'],
      ['src/math/generators/helpers.ts', 'if (g === 1) {', 'if (g === 1 || g === d) {'],
    ],
    tests: [
      { file: 'tests/unit/math-generators.test.ts', name: 'Vereinfachungsschritte für die Referenzfälle des Auftrags' },
      { file: 'tests/unit/math-generators.test.ts', name: 'M06-FRAC-02 Stufe 1' },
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
    tests: [{ file: 'tests/unit/math-validation.test.ts', name: 'kürzbare Zwischenprodukte werden nicht abgewiesen' }],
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
    tests: [{ file: 'tests/unit/math-validation.test.ts', name: 'Komma und Punkt sind gleichwertige Trennzeichen' }],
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
    tests: [{ file: 'tests/unit/math-engine.test.ts', name: 'R07: öffentlich auf eine vollständige MathTask angewendet' }],
  },
  {
    id: 'G8',
    befund: 'R06 FRAC-02 erzeugt Operanden mit Zähler = Nenner',
    edits: [['src/math/generators/frac02.ts', 'return n >= d ? n + 1 : n;', 'return n;']],
    tests: [{ file: 'tests/unit/math-generators.test.ts', name: 'Ausgangsoperanden nie n = d' }],
  },
  {
    id: 'G9',
    befund: 'R06 FRAC-01 Stufe 3 wählt Zielnenner als Vielfaches des Ausgangsnenners',
    edits: [['src/math/generators/frac01.ts', 'if (f % g !== 0) {', 'if (f >= 2) {']],
    tests: [{ file: 'tests/unit/math-generators.test.ts', name: 'Zielnenner ist nie Ausgangsnenner und nie Vielfaches davon' }],
  },
  {
    id: 'G10',
    befund: 'R08 INT-01 Hinweiszweig „Addition“ wird für alle Operationen deaktiviert',
    edits: [['src/math/generators/int01.ts', 'if (op === \'+\') {\n    if (b === 0 || a === 0) {', "if (op === '+' && false) {\n    if (b === 0 || a === 0) {"]],
    tests: [
      { file: 'tests/unit/math-generators.test.ts', name: 'Gegenzahlen erhalten den Aufhebungshinweis' },
      { file: 'tests/unit/math-generators.test.ts', name: 'M05-INT-01 Stufe 1' },
    ],
  },
];

const REPORT = '.mutation-report.json';

/** RegExp-Sonderzeichen escapen, damit -t als Teilstring des vollen Testnamens wirkt. */
const escapePattern = (s) => s.replace(/[^\p{L}\p{N}]/gu, (c) => `\\${c}`);

function run(cwd, files, namePattern, outputFile = REPORT) {
  const reportPath = join(cwd, outputFile);
  try {
    rmSync(reportPath, { force: true });
  } catch {
    // nicht löschbar (z. B. Pfad unter einer Datei) – intentional für Gegenprobe 6
  }
  const args = [join(cwd, 'node_modules/vitest/vitest.mjs'), 'run', ...files, '--reporter=json', `--outputFile=${reportPath}`];
  if (namePattern) args.push('-t', namePattern);
  const result = spawnSync(process.execPath, args, { cwd, encoding: 'utf8', timeout: 300_000 });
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
 * Klassifikation gegen die Zuständigkeitsliste einer Mutation.
 * - 'detected': mindestens ein zuständiger Test wurde ausgeführt und mit AssertionError fehlgeschlagen.
 * - 'survived': zuständige Tests wurden ausgeführt, keiner mit AssertionError fehlgeschlagen.
 * - 'infra': alles andere (Prozessfehler, fehlender/ungültiger Bericht, keine zuständigen Tests
 *   ausgeführt, oder zuständige Tests nur mit Nicht-Assertion-Fehlern wie Hook-Fehlern rot).
 */
function classify(outcome, assignment) {
  if (outcome.spawnError || outcome.status === null || outcome.signal !== null) {
    return { kind: 'infra', reason: `Prozessstart/-fehler (${outcome.spawnError?.code ?? outcome.signal ?? 'unbekannt'})` };
  }
  const report = outcome.report;
  if (report === null || typeof report !== 'object' || !Array.isArray(report.testResults)) {
    return { kind: 'infra', reason: 'kein verwertbarer JSON-Testbericht (z. B. Konfigurationsfehler)' };
  }
  const assigned = [];
  for (const tr of report.testResults) {
    const file = String(tr.name ?? '');
    for (const a of tr.assertionResults ?? []) {
      if (a.status !== 'passed' && a.status !== 'failed') continue; // skipped/pending/todo: nicht ausgeführt
      const fullName = String(a.fullName ?? '');
      for (const t of assignment) {
        if (file.endsWith(t.file) && fullName.includes(t.name)) {
          assigned.push({ ...a, fullName });
        }
      }
    }
  }
  if (assigned.length === 0) {
    return { kind: 'infra', reason: 'kein zuständiger Test ausgeführt' };
  }
  // Ein Fehlschlag des zuständigen Tests zählt nur, wenn er auf die Mutation zurückgeht:
  // AssertionError (fehlgeschlagene Assertion) oder ein aus dem Produktcode (src/math/)
  // geworfener Fehler. Hook-Fehler (Stack nur in Testdatei/Runner) zählen nicht.
  const isMutationFailure = (a) =>
    a.status === 'failed' &&
    (a.failureMessages ?? []).some((m) => {
      const text = String(m);
      return text.startsWith('AssertionError') || text.includes('/src/math/');
    });
  const detected = assigned.filter(isMutationFailure);
  if (detected.length > 0) {
    return { kind: 'detected', tests: detected.map((d) => d.fullName) };
  }
  const otherFailures = assigned.filter((a) => a.status === 'failed');
  if (otherFailures.length > 0) {
    return { kind: 'infra', reason: 'zuständiger Test nur mit Nicht-Mutations-Fehler rot (z. B. Hook-Fehler)' };
  }
  return { kind: 'survived', ran: assigned.length };
}

function filesAndPattern(assignment, extraFiles = []) {
  const files = [...new Set([...assignment.map((t) => t.file), ...extraFiles])];
  const pattern = assignment.map((t) => escapePattern(t.name)).join('|');
  return { files, pattern };
}

const work = mkdtempSync(join(tmpdir(), 'gma-mutation-'));
let survived = 0;
let infra = false;
try {
  for (const entry of ['src', 'tests', 'package.json', 'tsconfig.json', 'vite.config.ts']) {
    cpSync(join(root, entry), join(work, entry), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(work, 'node_modules'), 'dir');

  // Gegenprobe 1: unveränderter Code – alle zuständigen Tests aller Mutationen bestehen.
  const baselineOutcome = run(work, ALL_MATH_TESTS);
  const baseline = classify(baselineOutcome, mutations.flatMap((m) => m.tests));
  if (baseline.kind !== 'survived' || baselineOutcome.status !== 0) {
    console.error(`Ausgangsstand (unmutiert): FEHLGESCHLAGEN oder Infrastrukturfehler (${baseline.reason ?? baseline.kind})`);
    process.exit(baseline.kind === 'infra' ? 2 : 1);
  }
  console.log(`Ausgangsstand (unmutiert): bestanden, alle zuständigen Tests grün (${baseline.ran} zugeordnete Tests)`);

  for (const mutation of mutations) {
    const { files, pattern } = filesAndPattern(mutation.tests);

    // Gegenprobe 1 pro Mutation: zuständige Tests bestehen unverändert.
    const clean = classify(run(work, files, pattern), mutation.tests);
    if (clean.kind !== 'survived') {
      console.error(`${mutation.id}: zuständige Tests bestehen am Ausgangsstand nicht (${clean.reason ?? clean.kind})`);
      process.exit(clean.kind === 'infra' ? 2 : 1);
    }

    const current = new Map();
    for (const [file, find, replace] of mutation.edits) {
      const path = join(work, file);
      const source = current.get(file) ?? readFileSync(join(root, file), 'utf8');
      if (source.split(find).length !== 2) {
        console.error(`${mutation.id}: Mutationsanker nicht eindeutig in ${file}`);
        process.exit(2);
      }
      const next = source.replace(find, () => replace);
      current.set(file, next);
      writeFileSync(path, next);
    }
    const verdict = classify(run(work, files, pattern), mutation.tests);
    for (const [file] of current) {
      writeFileSync(join(work, file), readFileSync(join(root, file), 'utf8')); // Kopie zurücksetzen
    }
    if (verdict.kind === 'infra') {
      console.error(`${mutation.id}: Infrastrukturfehler – ${verdict.reason} (keine Mutationserkennung)`);
      infra = true;
      break;
    }
    if (verdict.kind === 'detected') {
      console.log(`${mutation.id} ERKANNT   ${mutation.befund} (Assertionfehler: ${verdict.tests[0]})`);
    } else {
      survived++;
      console.log(`${mutation.id} ÜBERLEBT  ${mutation.befund}`);
    }
  }
  if (infra) process.exit(2);

  // --- Verbindliche Gegenproben 3–7 gegen falsch-positive Erkennung -------------------
  const g1 = mutations[0];
  const probeFiles = filesAndPattern(g1.tests);

  // Gegenprobe 3: sachfremder fehlgeschlagener Test zählt nicht.
  const sachfremd = join(work, 'tests/unit/zz-sachfremd-probe.test.ts');
  writeFileSync(sachfremd, "import { expect, it } from 'vitest';\nit('sachfremder Fehler', () => { expect(1).toBe(2); });\n");
  let probe = classify(run(work, [...probeFiles.files, 'tests/unit/zz-sachfremd-probe.test.ts'], probeFiles.pattern), g1.tests);
  rmSync(sachfremd, { force: true });
  console.log(`Gegenprobe 3 (sachfremder Fehlschlag): ${probe.kind === 'survived' ? 'bestanden (keine Erkennung)' : `FEHLGESCHLAGEN (${probe.kind})`}`);
  if (probe.kind !== 'survived') process.exit(2);

  // Gegenprobe 4: werfender beforeEach-Hook im zuständigen Testfile zählt nicht.
  const enginePath = join(work, 'tests/unit/math-engine.test.ts');
  const engineOriginal = readFileSync(enginePath, 'utf8');
  writeFileSync(
    enginePath,
    engineOriginal.replace(
      "import { describe, expect, it } from 'vitest';",
      "import { beforeEach, describe, expect, it } from 'vitest';\nbeforeEach(() => { throw new Error('absichtlicher Hook-Fehler'); });",
    ),
  );
  probe = classify(run(work, probeFiles.files, probeFiles.pattern), g1.tests);
  writeFileSync(enginePath, engineOriginal);
  const hookOk = probe.kind === 'infra' || probe.kind === 'survived';
  console.log(`Gegenprobe 4 (beforeEach-Hook): ${hookOk ? `bestanden (${probe.kind}, keine Erkennung)` : `FEHLGESCHLAGEN (${probe.kind})`}`);
  if (!hookOk) process.exit(2);

  // Gegenprobe 5: defekte Konfiguration zählt nicht.
  const configPath = join(work, 'vite.config.ts');
  const configOriginal = readFileSync(configPath, 'utf8');
  writeFileSync(configPath, 'export default { /* absichtlich defekt für die Kontrollprobe */\n');
  probe = classify(run(work, probeFiles.files, probeFiles.pattern), g1.tests);
  writeFileSync(configPath, configOriginal);
  console.log(`Gegenprobe 5 (defekte Konfiguration): ${probe.kind === 'infra' ? 'bestanden (Infrastrukturfehler)' : `FEHLGESCHLAGEN (${probe.kind})`}`);
  if (probe.kind !== 'infra') process.exit(2);

  // Gegenprobe 6: fehlender Bericht (outputFile unter einem bestehenden DATEI-Pfad, nicht schreibbar) zählt nicht.
  probe = classify(run(work, probeFiles.files, probeFiles.pattern, 'package.json/.bericht.json'), g1.tests);
  console.log(`Gegenprobe 6 (fehlender Bericht): ${probe.kind === 'infra' ? 'bestanden (Infrastrukturfehler)' : `FEHLGESCHLAGEN (${probe.kind})`}`);
  if (probe.kind !== 'infra') process.exit(2);

  // Gegenprobe 7: keine zuständigen Tests ausgeführt (Namensfilter trifft nichts) zählt nicht.
  probe = classify(run(work, probeFiles.files, '___trifft_keinen_Test___'), g1.tests);
  console.log(`Gegenprobe 7 (null zuständige Tests): ${probe.kind === 'infra' ? 'bestanden (Infrastrukturfehler)' : `FEHLGESCHLAGEN (${probe.kind})`}`);
  if (probe.kind !== 'infra') process.exit(2);
} finally {
  if (existsSync(work)) {
    rmSync(work, { recursive: true, force: true });
  }
}
console.log(survived === 0 ? 'Alle Mutationen wurden erkannt.' : `${survived} Mutation(en) überlebt.`);
process.exit(survived === 0 ? 0 : 1);
