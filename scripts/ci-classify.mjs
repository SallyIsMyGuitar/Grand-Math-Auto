// Änderungsklassifizierung für die CI (CI-01/CI-02, DECISIONS.md).
// Entscheidet, ob ein Pull-Request ausschließlich Dokumentation ändert ("docs") und die technischen Prüfungen entfallen
// dürfen, oder ob die vollständige CI laufen muss ("full"). Grundsatz: Jede Unsicherheit ergibt "full".
//
// Aufruf im Workflow (Job `classify`, nur bei pull_request; Umgebung: GITHUB_EVENT_NAME, GITHUB_SHA, GMA_PR_HEAD_SHA,
// GMA_CI_DOCS_FAST, GITHUB_OUTPUT, GITHUB_STEP_SUMMARY):
//   node ci-classify.mjs        (die Datei wird aus der BASISREVISION des Merge-Commits gelesen, nie aus dem PR)
// Das Skript ist bewusst eigenständig (nur Node-Bordmittel) und beendet sich immer mit Exit 0; fehlt die Ausgabe
// `mode`, behandelt der Workflow dies als "full".
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** Dateimodi, die bei Kategorie A erlaubt sind: reguläre, nicht ausführbare Datei (oder 000000 = nicht vorhanden). */
const DOC_MODES = new Set(['100644', '000000']);
/** Erlaubte Änderungsarten bei Kategorie A. Umbenennungen werden mit --no-renames als D + A abgebildet. */
const DOC_STATUS = new Set(['A', 'M', 'D']);
/** Kategorie A: Wurzelverzeichnis, Endung exakt ".md" (klein), Name beginnt mit Buchstabe, Ziffer oder Unterstrich. */
const DOC_PATH = /^[A-Za-z0-9_][A-Za-z0-9_.-]*\.md$/;

/**
 * Liest die Ausgabe von `git diff --raw -z --no-renames`: `:<alt> <neu> <sha> <sha> <Status>\0<Pfad>\0 …`.
 * Jede Abweichung vom erwarteten Format wirft (→ Aufrufer entscheidet "full").
 * @param {Buffer | string} raw
 * @returns {{ status: string, oldMode: string, newMode: string, path: string }[]}
 */
export function parseRawDiff(raw) {
  const tokens = String(raw).split('\0');
  if (tokens.length === 0 || tokens[tokens.length - 1] !== '') throw new Error('Diff-Ausgabe nicht mit NUL abgeschlossen.');
  tokens.pop();
  const entries = [];
  for (let i = 0; i < tokens.length; i += 2) {
    const m = /^:(\d{6}) (\d{6}) ([0-9a-f]{7,64}) ([0-9a-f]{7,64}) ([A-Z])$/.exec(tokens[i] ?? '');
    if (!m) throw new Error(`Unerwartete Diff-Zeile: ${JSON.stringify(tokens[i])}`);
    const path = tokens[i + 1];
    if (path === undefined || path === '') throw new Error('Diff-Eintrag ohne Pfad.');
    entries.push({ oldMode: m[1], newMode: m[2], status: m[5], path });
  }
  return entries;
}

/**
 * Prüft einen einzelnen Eintrag auf Kategorie A (ausschließlich Dokumentation). Gibt den Grund der Ablehnung zurück,
 * `null` bei Kategorie A.
 */
export function whyNotDoc(e) {
  if (!e || typeof e.path !== 'string') return 'ungültiger Eintrag';
  if (!DOC_PATH.test(e.path)) return 'Pfad ist keine Markdown-Datei im Wurzelverzeichnis';
  if (!DOC_STATUS.has(e.status)) return `Änderungsart ${e.status}`;
  if (!DOC_MODES.has(e.oldMode) || !DOC_MODES.has(e.newMode)) return `Dateimodus ${e.oldMode} → ${e.newMode}`;
  if (e.status === 'A' && e.oldMode !== '000000') return 'inkonsistenter Eintrag (A)';
  if (e.status === 'D' && e.newMode !== '000000') return 'inkonsistenter Eintrag (D)';
  if (e.status === 'M' && (e.oldMode === '000000' || e.newMode === '000000')) return 'inkonsistenter Eintrag (M)';
  return null;
}

/**
 * "docs" nur, wenn mindestens ein Eintrag existiert und ALLE Einträge Kategorie A sind; sonst "full".
 * @returns {{ mode: 'docs' | 'full', reasons: string[], files: string[] }}
 */
export function classifyEntries(entries) {
  if (!Array.isArray(entries) || entries.length === 0) {
    return { mode: 'full', reasons: ['Keine Änderungen erkannt (leere oder ungültige Änderungsliste).'], files: [] };
  }
  const reasons = [];
  for (const e of entries) {
    const why = whyNotDoc(e);
    if (why) reasons.push(`${JSON.stringify(e?.path)}: ${why}`);
  }
  const files = entries.map((e) => String(e?.path));
  return reasons.length === 0 ? { mode: 'docs', reasons: [], files } : { mode: 'full', reasons, files };
}

const full = (reason) => ({ mode: 'full', reasons: [reason], files: [] });

/**
 * Gesamtentscheidung für einen Lauf. `git(args)` liefert die Standardausgabe von `git <args>` oder wirft.
 * Nur pull_request kann "docs" ergeben; jeder Fehler ergibt "full".
 * @param {Record<string, string | undefined>} env
 * @param {(args: string[]) => Buffer | string} git
 */
export function runClassification(env, git) {
  try {
    if (env.GITHUB_EVENT_NAME !== 'pull_request') return full(`Ereignis "${env.GITHUB_EVENT_NAME}" ist kein pull_request: immer vollständige Prüfung.`);
    if (env.GMA_CI_DOCS_FAST !== 'true') return full('Dokumentations-Schnellpfad abgeschaltet (GMA_CI_DOCS_FAST ist nicht "true").');
    const head = env.GMA_PR_HEAD_SHA ?? '';
    if (!/^[0-9a-f]{40}$/.test(head)) return full('Head-Commit des Pull-Requests nicht bestimmbar.');
    // Erwartet: HEAD ist der von GitHub erzeugte Merge-Commit (Eltern: Basis, PR-Head).
    const parents = String(git(['rev-list', '--parents', '-n', '1', 'HEAD'])).trim().split(/\s+/);
    if (parents.length !== 3) return full(`HEAD ist kein Merge-Commit mit genau zwei Eltern (${parents.length - 1} Eltern).`);
    const [commit, base, second] = parents;
    if (env.GITHUB_SHA && commit !== env.GITHUB_SHA) return full('Ausgechecktes HEAD weicht von GITHUB_SHA ab.');
    if (second !== head) return full('Zweiter Elternteil des Merge-Commits ist nicht der Head-Commit des Pull-Requests.');
    // Baumdifferenz Basis → Merge-Ergebnis: genau das, was der Pull-Request an main ändern würde.
    const entries = parseRawDiff(git(['diff', '--raw', '-z', '--no-abbrev', '--no-renames', base, 'HEAD']));
    return classifyEntries(entries);
  } catch (err) {
    return full(`Fehler bei der Änderungserkennung: ${err instanceof Error ? err.message : String(err)}`);
  }
}

/** Markdown für die Job-Zusammenfassung (R4): macht sichtbar, dass im Modus "docs" nicht technisch geprüft wurde. */
export function summaryMarkdown(result) {
  const list = (items) => items.slice(0, 40).map((s) => `- \`${s.replaceAll('`', "'")}\``).join('\n') + (items.length > 40 ? `\n- … (${items.length - 40} weitere)` : '');
  if (result.mode === 'docs') {
    return `### Änderungsklassifizierung: nur Dokumentation\n\n**Technische Prüfungen wurden nicht ausgeführt.** Geänderte Dateien (${result.files.length}):\n\n${list(result.files)}\n`;
  }
  return `### Änderungsklassifizierung: vollständige Prüfung\n\nGrund:\n\n${list(result.reasons)}\n`;
}

function main() {
  const git = (args) => execFileSync('git', args, { maxBuffer: 256 * 1024 * 1024 });
  const result = runClassification(process.env, git);
  console.log(`Änderungsklassifizierung: ${result.mode}`);
  for (const r of result.reasons.slice(0, 40)) console.log(`  - ${r}`);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `mode=${result.mode}\n`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summaryMarkdown(result));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
