import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
// @ts-expect-error – reines JS-Modul ohne Typdeklarationen (scripts/ci-classify.mjs, mit JSDoc)
import { classifyEntries, parseRawDiff, runClassification, summaryMarkdown, whyNotDoc } from '../../scripts/ci-classify.mjs';
// @ts-expect-error – reines JS-Modul ohne Typdeklarationen (scripts/ci-result.mjs)
import { TECHNICAL_JOBS, evaluateResult } from '../../scripts/ci-result.mjs';

const SHA = (c: string) => c.repeat(40);
const MERGE = SHA('a');
const BASE = SHA('b');
const HEAD = SHA('c');
const ZERO = '0'.repeat(40);

type E = { status: string; oldMode: string; newMode: string; path: string };
const mod = (path: string): E => ({ status: 'M', oldMode: '100644', newMode: '100644', path });
const add = (path: string, mode = '100644'): E => ({ status: 'A', oldMode: '000000', newMode: mode, path });
const del = (path: string): E => ({ status: 'D', oldMode: '100644', newMode: '000000', path });
/** Rohausgabe von `git diff --raw -z --no-renames` aus Einträgen. */
const raw = (entries: E[]) =>
  entries.map((e) => `:${e.oldMode} ${e.newMode} ${e.status === 'A' ? ZERO : SHA('1')} ${e.status === 'D' ? ZERO : SHA('2')} ${e.status}\0${e.path}\0`).join('');

const env = (over: Record<string, string | undefined> = {}) => ({
  GITHUB_EVENT_NAME: 'pull_request', GITHUB_SHA: MERGE, GMA_PR_HEAD_SHA: HEAD, GMA_CI_DOCS_FAST: 'true', ...over,
});
/** Git-Simulation: Elternliste und Diff. */
const fakeGit = (opts: { parents?: string; diff?: string | (() => string); throwOn?: string } = {}) => (args: string[]) => {
  if (opts.throwOn && args[0] === opts.throwOn) throw new Error(`git ${args[0]} fehlgeschlagen`);
  if (args[0] === 'rev-list') return opts.parents ?? `${MERGE} ${BASE} ${HEAD}\n`;
  if (args[0] === 'diff') {
    expect(args).toEqual(['diff', '--raw', '-z', '--no-abbrev', '--no-renames', BASE, 'HEAD']);
    return typeof opts.diff === 'function' ? opts.diff() : opts.diff ?? '';
  }
  throw new Error(`unerwarteter Aufruf ${args.join(' ')}`);
};
const classify = (entries: E[], e = env(), git = fakeGit({ diff: raw(entries) })) => runClassification(e, git);

describe('Änderungsklassifizierung (scripts/ci-classify.mjs)', () => {
  it('1. reine Dokumentationsänderung → docs', () => {
    expect(classify([mod('README.md')])).toMatchObject({ mode: 'docs', reasons: [], files: ['README.md'] });
  });

  it('2. mehrere Dokumentationsänderungen (Ändern, Hinzufügen, Löschen) → docs', () => {
    const r = classify([mod('AGENTS.md'), mod('TESTING.md'), add('NEU_KONZEPT.md'), del('ROADMAP.md')]);
    expect(r.mode).toBe('docs');
    expect(r.files).toHaveLength(4);
  });

  it('3. technische Änderung → full (Anwendungscode, Tests, Assets, Konfiguration, Lockfile, index.html)', () => {
    for (const p of ['src/main.ts', 'tests/unit/core.test.ts', 'tests/e2e/helpers.ts', 'package.json', 'package-lock.json', 'vite.config.ts', 'index.html', 'overlay-test.html', 'scripts/ci-gate.mjs', 'tsconfig.json', '.nvmrc', '.gitignore']) {
      expect(classify([mod(p)]).mode, p).toBe('full');
    }
  });

  it('4. gemischte Änderung (Dokumentation und Code) → full, Grund nennt die technische Datei', () => {
    const r = classify([mod('README.md'), mod('src/config.ts'), mod('TASKS.md')]);
    expect(r.mode).toBe('full');
    expect(r.reasons.join()).toContain('src/config.ts');
    expect(r.reasons.join()).not.toContain('README.md');
  });

  it('5. Änderung an CI/CD und an der Klassifizierung selbst → full', () => {
    for (const p of ['.github/workflows/ci.yml', '.github/workflows/pages.yml', '.github/dependabot.yml', 'scripts/ci-classify.mjs', 'scripts/ci-result.mjs', 'tests/unit/ci-classify.test.ts']) {
      expect(classify([mod('CHANGELOG.md'), mod(p)]).mode, p).toBe('full');
    }
  });

  it('6. neue oder unbekannte Dateien → full (Unterverzeichnisse, andere Endungen, Groß-/Kleinschreibung, Dotfiles)', () => {
    const unknown = ['docs/notiz.md', 'docs/abnahme/P2.2.5-proportionalitaet.md', 'a/README.md', 'foo.txt', 'notiz.markdown', 'X.MD', 'X.Md', 'README.md.bak', 'README.mdx', '.hidden.md', '.md', 'datei', 'LICENSE', 'Neu.json', '-dash.md', 'ä.md', 'a b.md', 'a\nb.md'];
    for (const p of unknown) expect(classify([add(p)]).mode, JSON.stringify(p)).toBe('full');
  });

  it('7. Löschen und Umbenennen: gelöschte Root-.md → docs; Umbenennen zwischen md und Code (D + A) → full', () => {
    expect(classify([del('ROADMAP.md')]).mode).toBe('docs');
    expect(classify([del('src/main.ts')]).mode).toBe('full');
    expect(classify([del('ROADMAP.md'), add('src/ROADMAP.md')]).mode).toBe('full');
    expect(classify([del('src/main.ts'), add('main.md')]).mode).toBe('full');
  });

  it('7b. Dateimodi: Symlink, ausführbar, Submodul, Typwechsel → full', () => {
    expect(classify([add('LINK.md', '120000')]).mode).toBe('full');
    expect(classify([add('SKRIPT.md', '100755')]).mode).toBe('full');
    expect(classify([add('SUB.md', '160000')]).mode).toBe('full');
    expect(classify([{ status: 'T', oldMode: '100644', newMode: '120000', path: 'README.md' }]).mode).toBe('full');
    expect(classify([{ status: 'M', oldMode: '100644', newMode: '100755', path: 'README.md' }]).mode).toBe('full');
    expect(classify([{ status: 'M', oldMode: '100755', newMode: '100644', path: 'README.md' }]).mode).toBe('full');
  });

  it('7c. unmögliche Statuskombinationen → full', () => {
    for (const e of [
      { status: 'A', oldMode: '100644', newMode: '100644', path: 'README.md' },
      { status: 'D', oldMode: '100644', newMode: '100644', path: 'README.md' },
      { status: 'M', oldMode: '000000', newMode: '100644', path: 'README.md' },
      { status: 'U', oldMode: '100644', newMode: '100644', path: 'README.md' },
      { status: 'R', oldMode: '100644', newMode: '100644', path: 'README.md' },
    ]) expect(whyNotDoc(e), JSON.stringify(e)).not.toBeNull();
  });

  it('8. fehlende oder mehrdeutige Vergleichsgrundlage → full', () => {
    const doc = raw([mod('README.md')]);
    // kein Elternteil, nur ein Elternteil (kein Merge-Commit), drei Eltern (Octopus)
    for (const parents of [`${MERGE}\n`, `${MERGE} ${BASE}\n`, `${MERGE} ${BASE} ${HEAD} ${SHA('d')}\n`, '', '\n']) {
      const r = classify([], env(), fakeGit({ parents, diff: doc }));
      expect(r.mode, parents).toBe('full');
    }
    // zweiter Elternteil ist nicht der Head-Commit des PRs (PR inzwischen weitergeschoben)
    expect(classify([], env(), fakeGit({ parents: `${MERGE} ${BASE} ${SHA('e')}\n`, diff: doc })).mode).toBe('full');
    // ausgechecktes HEAD ist nicht der ausgelöste Merge-Commit
    expect(classify([], env({ GITHUB_SHA: SHA('f') }), fakeGit({ diff: doc })).mode).toBe('full');
    // Head-Commit unbekannt oder ungültig
    for (const h of [undefined, '', 'abc', 'G'.repeat(40), HEAD.toUpperCase()]) expect(classify([], env({ GMA_PR_HEAD_SHA: h }), fakeGit({ diff: doc })).mode, String(h)).toBe('full');
    // leere Änderungsliste
    expect(classify([], env(), fakeGit({ diff: '' })).mode).toBe('full');
  });

  it('9. Fehler bei der Änderungserkennung → full (kein Wurf)', () => {
    expect(classify([], env(), fakeGit({ throwOn: 'rev-list' })).mode).toBe('full');
    expect(classify([], env(), fakeGit({ throwOn: 'diff' })).mode).toBe('full');
    const bad = ['kaputt', ':100644 100644 x y M\0README.md\0', raw([mod('README.md')]).slice(0, -1), raw([mod('README.md')]) + 'Rest', ':100644 100644 ' + SHA('1') + ' ' + SHA('2') + ' M\0\0'];
    for (const diff of bad) expect(classify([], env(), fakeGit({ diff })).mode, JSON.stringify(diff)).toBe('full');
    const r = runClassification(env(), () => { throw 'kein Error-Objekt'; });
    expect(r.mode).toBe('full');
  });

  it('Ereignis und Notschalter: nur pull_request mit aktivem Schnellpfad kann docs ergeben', () => {
    const docs = raw([mod('README.md')]);
    for (const ev of ['push', 'workflow_dispatch', 'schedule', 'pull_request_target', undefined, '']) {
      expect(classify([], env({ GITHUB_EVENT_NAME: ev }), fakeGit({ diff: docs })).mode, String(ev)).toBe('full');
    }
    for (const flag of ['false', '', 'TRUE', '1', undefined]) {
      expect(classify([], env({ GMA_CI_DOCS_FAST: flag }), fakeGit({ diff: docs })).mode, String(flag)).toBe('full');
    }
  });

  it('Mehrere Commits, Merge von main in den PR, Rebase: nur die Baumdifferenz Basis → Merge-Ergebnis zählt', () => {
    // Die Eingabe ist unabhängig von der Anzahl der PR-Commits; geprüft wird genau der Aufruf `diff BASE HEAD`.
    expect(classify([mod('README.md'), mod('GDD.md')]).mode).toBe('docs');
    // Heben sich technische Änderungen im Baum auf (z. B. Revert im PR), ist die Differenz leer bzw. nur Doku.
    expect(classify([mod('README.md')]).mode).toBe('docs');
  });

  it('Pfade mit Sonderzeichen werden über NUL getrennt gelesen (kein Quoting-Problem)', () => {
    const e = add('a"b\\c.md');
    expect(parseRawDiff(raw([e]))).toEqual([e]);
    expect(classify([e]).mode).toBe('full');
    expect(parseRawDiff(Buffer.from(raw([mod('README.md')])))).toHaveLength(1);
  });

  it('abgekürzte Objekt-IDs (Standardausgabe von git diff --raw) werden gelesen', () => {
    expect(parseRawDiff(':100644 100644 7898192 422c2b7 M\0README.md\0')).toEqual([mod('README.md')]);
  });

  it('classifyEntries: ungültige Eingaben → full', () => {
    for (const v of [undefined, null, [], 'x', {}, [null], [{}], [{ path: 5 }]]) expect(classifyEntries(v).mode, JSON.stringify(v)).toBe('full');
  });

  it('Zusammenfassung kennzeichnet den Modus docs ausdrücklich als nicht technisch geprüft', () => {
    expect(summaryMarkdown(classify([mod('README.md')]))).toContain('Technische Prüfungen wurden nicht ausgeführt');
    expect(summaryMarkdown(classify([mod('src/a.ts')]))).toContain('vollständige Prüfung');
  });
});

describe('Ergebnisjob (scripts/ci-result.mjs)', () => {
  const KEYS = Object.keys(TECHNICAL_JOBS as Record<string, string>);
  const jobs = (v: string, over: Record<string, string | undefined> = {}) => ({ ...Object.fromEntries(KEYS.map((k) => [k, v])), ...over });
  const res = (o: { event?: string; mode?: string | undefined; classify?: string; jobs: Record<string, string | undefined> }) =>
    evaluateResult({ event: 'pull_request', classify: 'success', ...o });

  it('TECHNICAL_JOBS entspricht den fünf technischen Pflicht-Jobs des Gates', () => {
    expect(Object.values(TECHNICAL_JOBS).sort()).toEqual(
      ['Typprüfung, Unit-Tests, Build', 'Abhängigkeiten (npm audit)', 'Browser-Tests (Playwright, Chromium)', 'Browser-Tests (Playwright, Chromium Canvas-Fallback)', 'Browser-Tests (Playwright, WebKit)'].sort(),
    );
  });

  it('docs: grün nur, wenn alle technischen Jobs übersprungen sind', () => {
    expect(res({ mode: 'docs', jobs: jobs('skipped') })).toMatchObject({ ok: true, kind: 'docs' });
  });

  it('full: grün nur, wenn alle technischen Jobs erfolgreich sind (auch bei push)', () => {
    expect(res({ mode: 'full', jobs: jobs('success') })).toMatchObject({ ok: true, kind: 'full' });
    expect(res({ event: 'push', mode: 'full', jobs: jobs('success') }).ok).toBe(true);
  });

  it('13./14. full: jeder Job einzeln failure, skipped, cancelled, fehlend oder unbekannt → rot', () => {
    for (const k of KEYS) {
      for (const v of ['failure', 'skipped', 'cancelled', '', undefined, 'neutral', 'Success']) {
        const r = res({ mode: 'full', jobs: jobs('success', { [k]: v }) });
        expect(r.ok, `${k}: ${v}`).toBe(false);
        expect(r.reasons.join()).toContain(TECHNICAL_JOBS[k]);
      }
    }
  });

  it('docs: jeder Job einzeln nicht übersprungen → rot (gemischter Zustand ist verboten)', () => {
    for (const k of KEYS) {
      for (const v of ['success', 'failure', 'cancelled', '', undefined]) {
        expect(res({ mode: 'docs', jobs: jobs('skipped', { [k]: v }) }).ok, `${k}: ${v}`).toBe(false);
      }
    }
  });

  it('docs ist nur bei pull_request und erfolgreicher Klassifizierung gültig', () => {
    for (const event of ['push', 'workflow_dispatch', undefined]) expect(res({ event, mode: 'docs', jobs: jobs('skipped') }).ok, String(event)).toBe(false);
    for (const classify of ['failure', 'cancelled', 'skipped', '', undefined]) expect(res({ mode: 'docs', classify, jobs: jobs('skipped') }).ok, String(classify)).toBe(false);
  });

  it('fehlender oder unbekannter Modus (Klassifizierung gestört) gilt als vollständige Prüfung: übersprungen ist verboten', () => {
    for (const mode of [undefined, '', 'full', 'DOCS', 'Docs', 'unbekannt']) {
      expect(res({ mode, jobs: jobs('skipped') }).ok, String(mode)).toBe(false);
      expect(res({ mode, jobs: jobs('success') }).ok, String(mode)).toBe(true);
    }
    // Ausfall des Klassifizierungsjobs allein blockiert die vollständige Prüfung nicht, übersprungene Jobs aber schon.
    expect(res({ mode: '', classify: 'failure', jobs: jobs('success') }).ok).toBe(true);
    expect(res({ mode: '', classify: 'failure', jobs: jobs('skipped') }).ok).toBe(false);
  });

  it('fehlende jobs-Angabe → rot', () => {
    expect(evaluateResult({ event: 'push', mode: 'full', jobs: {} }).ok).toBe(false);
    expect(evaluateResult({ event: 'push', mode: 'full', jobs: undefined as never }).ok).toBe(false);
  });
});

describe('Schutztest: Wurzel-Markdown-Dateien dürfen technisch nicht verwendet werden (CI-02)', () => {
  // Kategorie A (nur Dokumentation) überspringt alle technischen Prüfungen. Das ist nur zulässig, solange keine
  // Root-*.md-Datei von Build, Anwendung, Tests oder Skripten gelesen wird. Wer das ändert, ändert Code (Kategorie B) –
  // und dieser Test schlägt an, bis Klassifizierung (CI-02) und Entscheidung angepasst sind.
  const ROOT = join(__dirname, '../..');
  const SELF = 'tests/unit/ci-classify.test.ts';
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });
  const files = [
    ...['src', 'tests', 'scripts'].flatMap((d) => walk(join(ROOT, d))),
    ...['index.html', 'overlay-test.html', 'package.json', 'vite.config.ts', 'playwright.config.ts', 'tsconfig.json'].map((f) => join(ROOT, f)),
  ].filter((f) => /\.(ts|mjs|js|json|html|css)$/.test(f) && relative(ROOT, f) !== SELF);

  it('erfasst die erwarteten Quellen', () => {
    expect(files.length).toBeGreaterThan(80);
    expect(files.some((f) => f.endsWith('vite.config.ts'))).toBe(true);
    expect(existsSync(join(ROOT, 'scripts/ci-classify.mjs'))).toBe(true);
  });

  it('kein Stringliteral nennt eine Markdown-Datei des Wurzelverzeichnisses', () => {
    const literal = /(['"`])((?:\.\.?\/)*[A-Za-z0-9_][\w.-]*\.md)\1/;
    const hits = files.filter((f) => literal.test(readFileSync(f, 'utf8'))).map((f) => relative(ROOT, f));
    expect(hits).toEqual([]);
  });

  it('keine Markdown-Importe (?raw, import.meta.glob) und kein publicDir', () => {
    const hits = files
      .filter((f) => /\.md\?raw|import\.meta\.glob|\bpublicDir\b|\*\.md['"`]/.test(readFileSync(f, 'utf8')))
      .map((f) => relative(ROOT, f));
    expect(hits).toEqual([]);
  });

  it('das Wurzelverzeichnis enthält kein Verzeichnis public/', () => {
    expect(existsSync(join(ROOT, 'public'))).toBe(false);
  });
});
