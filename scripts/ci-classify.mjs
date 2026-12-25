// Änderungsklassifizierung für die CI (CI-01/CI-02, DECISIONS.md).
// Entscheidet, ob ein Pull-Request ausschließlich Dokumentation ändert ("docs") und die technischen Prüfungen entfallen
// dürfen, oder ob die vollständige CI laufen muss ("full"). Grundsatz: Jede Unsicherheit ergibt "full".
//
// Aufruf im Workflow (Job `classify`, nur bei pull_request; Umgebung: GITHUB_EVENT_NAME, GITHUB_REF, GITHUB_SHA,
// GMA_PR_NUMBER, GMA_PR_HEAD_SHA, GMA_CI_DOCS_FAST, GITHUB_OUTPUT, GITHUB_STEP_SUMMARY):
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
/**
 * Kategorie A: Wurzelverzeichnis oder genau eine Ebene in den reinen Doku-Ordnern (AU-3), Endung exakt ".md" (klein), Name
 * beginnt mit Buchstabe, Ziffer oder Unterstrich. Ordner, deren Dateien Tests oder Skripte lesen (docs/abnahme,
 * docs/assets, docs/zahlenheim), gehören bewusst nicht dazu.
 */
const DOC_PATH = /^(?:docs\/(?:archiv|betrieb|grafik|mathe|pruefung|spiel|welten)\/)?[A-Za-z0-9_][A-Za-z0-9_.-]*\.md$/;

/** Länge vollständiger Objekt-IDs je Git-Objektformat (`git rev-parse --show-object-format`). Unbekanntes Format → full. */
const HEX_LENGTH = { sha1: 40, sha256: 64 };
/** Änderungsarten, die der Parser überhaupt zulässt (Kategorie A nur A/M/D, siehe DOC_STATUS). */
const KNOWN_STATUS = /^[ACDMRTUXB]$/;

/**
 * Liest die Ausgabe von `git diff --raw -z --no-abbrev --no-renames`: `:<alt> <neu> <id> <id> <Status>\0<Pfad>\0 …`.
 * Es werden ausschließlich vollständige Objekt-IDs der Länge `hexLength` (Kleinbuchstaben-Hex) akzeptiert; abgekürzte,
 * zu lange, gemischte oder ungültige IDs, Modi, Status, fehlende Felder und falsche NUL-Trennung werfen
 * (→ Aufrufer entscheidet "full").
 * @param {Buffer | string} raw
 * @param {number} hexLength 40 (SHA-1) oder 64 (SHA-256)
 * @returns {{ status: string, oldMode: string, newMode: string, oldId: string, newId: string, path: string }[]}
 */
export function parseRawDiff(raw, hexLength) {
  if (!Number.isInteger(hexLength) || !Object.values(HEX_LENGTH).includes(hexLength)) throw new Error('Objekt-ID-Länge nicht eindeutig bestimmbar.');
  const tokens = String(raw).split('\0');
  if (tokens.length === 0 || tokens[tokens.length - 1] !== '') throw new Error('Diff-Ausgabe nicht mit NUL abgeschlossen.');
  tokens.pop();
  if (tokens.length % 2 !== 0) throw new Error('Diff-Eintrag ohne Pfad (ungerade Anzahl NUL-getrennter Felder).');
  const line = new RegExp(`^:(\\d{6}) (\\d{6}) ([0-9a-f]{${hexLength}}) ([0-9a-f]{${hexLength}}) ([A-Z])$`);
  const entries = [];
  for (let i = 0; i < tokens.length; i += 2) {
    const m = line.exec(tokens[i] ?? '');
    if (!m) throw new Error(`Unerwartete Diff-Zeile: ${JSON.stringify(tokens[i])}`);
    if (!KNOWN_STATUS.test(m[5])) throw new Error(`Unbekannter Änderungsstatus ${m[5]}.`);
    const path = tokens[i + 1];
    if (path === undefined || path === '') throw new Error('Diff-Eintrag ohne Pfad.');
    entries.push({ oldMode: m[1], newMode: m[2], oldId: m[3], newId: m[4], status: m[5], path });
  }
  return entries;
}

const isNullId = (id) => typeof id === 'string' && /^0+$/.test(id);
const isRealId = (id) => typeof id === 'string' && /^[0-9a-f]+$/.test(id) && !isNullId(id);

/**
 * Prüft einen einzelnen Eintrag auf Kategorie A (ausschließlich Dokumentation). Gibt den Grund der Ablehnung zurück,
 * `null` bei Kategorie A. Erlaubt sind genau drei Kombinationen aus Status, Modi und Objekt-IDs:
 *   A: 000000 → 100644, alte ID = Null-ID, neue ID = Nicht-Null-ID
 *   M: 100644 → 100644, beide IDs Nicht-Null
 *   D: 100644 → 000000, alte ID Nicht-Null, neue ID = Null-ID
 */
export function whyNotDoc(e) {
  if (!e || typeof e.path !== 'string') return 'ungültiger Eintrag';
  if (!DOC_PATH.test(e.path)) return 'Pfad ist keine Markdown-Datei im Wurzelverzeichnis oder in einem Doku-Ordner';
  const combo = { A: ['000000', '100644', 'null', 'real'], M: ['100644', '100644', 'real', 'real'], D: ['100644', '000000', 'real', 'null'] }[e.status];
  if (!combo) return `Änderungsart ${e.status}`;
  if (e.oldMode !== combo[0] || e.newMode !== combo[1]) return `Dateimodus ${e.oldMode} → ${e.newMode} bei Änderungsart ${e.status}`;
  const kind = (id) => (isNullId(id) ? 'null' : isRealId(id) ? 'real' : 'invalid');
  if (kind(e.oldId) !== combo[2] || kind(e.newId) !== combo[3]) return `widersprüchliche Objekt-IDs bei Änderungsart ${e.status}`;
  if (e.oldId !== undefined && e.newId !== undefined && e.oldId.length !== e.newId.length) return 'Objekt-IDs unterschiedlicher Länge';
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
 * "docs" ist nur zulässig, wenn ALLE GitHub-Metadaten vorhanden, gültig und widerspruchsfrei sind (Ereignis, Notschalter,
 * PR-Nummer, Merge-Ref, GITHUB_SHA, PR-Head-SHA) und die Git-Struktur dazu passt (HEAD = GITHUB_SHA, genau zwei Eltern,
 * zweiter Elternteil = PR-Head, Basisrevision vorhanden). Jede Abweichung und jeder Fehler ergibt "full".
 * @param {Record<string, string | undefined>} env
 * @param {(args: string[]) => Buffer | string} git
 */
export function runClassification(env, git) {
  try {
    if (env.GITHUB_EVENT_NAME !== 'pull_request') return full(`Ereignis "${env.GITHUB_EVENT_NAME}" ist kein pull_request: immer vollständige Prüfung.`);
    if (env.GMA_CI_DOCS_FAST !== 'true') return full('Dokumentations-Schnellpfad abgeschaltet (GMA_CI_DOCS_FAST ist nicht "true").');
    const number = env.GMA_PR_NUMBER ?? '';
    if (!/^[1-9][0-9]{0,9}$/.test(number)) return full('Nummer des Pull-Requests fehlt oder ist ungültig.');
    if (env.GITHUB_REF !== `refs/pull/${number}/merge`) return full(`GITHUB_REF (${JSON.stringify(env.GITHUB_REF ?? null)}) ist nicht der erwartete Merge-Ref refs/pull/${number}/merge.`);
    const format = String(git(['rev-parse', '--show-object-format'])).trim();
    const hexLength = Object.hasOwn(HEX_LENGTH, format) ? HEX_LENGTH[format] : undefined;
    if (!hexLength) return full(`Git-Objektformat "${format}" nicht eindeutig unterstützt.`);
    const fullId = new RegExp(`^[0-9a-f]{${hexLength}}$`);
    if (!fullId.test(env.GITHUB_SHA ?? '')) return full('GITHUB_SHA fehlt oder ist keine vollständige Objekt-ID.');
    if (!fullId.test(env.GMA_PR_HEAD_SHA ?? '')) return full('Head-Commit des Pull-Requests fehlt oder ist keine vollständige Objekt-ID.');
    // Erwartet: HEAD ist der von GitHub erzeugte Merge-Commit (Eltern: Basis, PR-Head).
    const parents = String(git(['rev-list', '--parents', '-n', '1', 'HEAD'])).trim().split(/\s+/);
    if (parents.length !== 3) return full(`HEAD ist kein Merge-Commit mit genau zwei Eltern (${parents.length - 1} Eltern).`);
    const [commit, base, second] = parents;
    if (![commit, base, second].every((id) => fullId.test(id ?? ''))) return full('Commit-Kennungen aus Git sind keine vollständigen Objekt-IDs.');
    if (commit !== env.GITHUB_SHA) return full('Ausgechecktes HEAD weicht von GITHUB_SHA ab.');
    if (second !== env.GMA_PR_HEAD_SHA) return full('Zweiter Elternteil des Merge-Commits ist nicht der Head-Commit des Pull-Requests.');
    git(['cat-file', '-e', `${base}^{commit}`]); // Basisrevision muss verfügbar sein (wirft sonst)
    // Baumdifferenz Basis → Merge-Ergebnis: genau das, was der Pull-Request an main ändern würde.
    const entries = parseRawDiff(git(['diff', '--raw', '-z', '--no-abbrev', '--no-renames', base, 'HEAD']), hexLength);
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
