// Reale Git-Tests der Änderungsklassifizierung (B03): echte temporäre Repositories, echte Merge-Commits, echte
// `git diff --raw`-Ausgaben. Fixtures allein genügen nicht – bei der ersten Umsetzung wich Git (abgekürzte Objekt-IDs)
// von den Fixtures ab. Der Notschalter ist hier ausschließlich im Testprozess aktiviert, nie im Workflow.
import { afterAll, describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
// @ts-expect-error – reines JS-Modul ohne Typdeklarationen (scripts/ci-classify.mjs)
import { runClassification } from '../../scripts/ci-classify.mjs';

const dirs: string[] = [];
afterAll(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

const gitIn = (cwd: string) => (args: string[]): string =>
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', '-c', 'core.autocrlf=false', ...args], {
    cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' },
  });

function supports(format: string): boolean {
  try {
    const d = mkdtempSync(join(tmpdir(), 'gma-fmt-'));
    dirs.push(d);
    execFileSync('git', ['init', '-q', `--object-format=${format}`, d]);
    return true;
  } catch {
    return false;
  }
}

/** Erzeugt Basis-Commit auf main, PR-Zweig mit Änderungen, echten Merge-Commit (--no-ff) und liefert die Metadaten. */
function scenario(format: 'sha1' | 'sha256', prChanges: (dir: string, git: (a: string[]) => string) => void, extraBaseCommit = false) {
  const dir = mkdtempSync(join(tmpdir(), `gma-git-${format}-`));
  dirs.push(dir);
  const git = gitIn(dir);
  git(['init', '-q', `--object-format=${format}`, '-b', 'main']);
  const put = (p: string, c: string) => { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), c); };
  put('README.md', 'a\n'); put('GDD.md', 'g\n'); put('src/a.ts', 'x\n'); put('docs/n.md', 'd\n');
  git(['add', '-A']); git(['commit', '-q', '-m', 'base']);
  git(['checkout', '-q', '-b', 'pr']);
  prChanges(dir, git);
  git(['add', '-A']); git(['commit', '-q', '--allow-empty', '-m', 'pr']);
  const head = git(['rev-parse', 'HEAD']).trim();
  git(['checkout', '-q', 'main']);
  if (extraBaseCommit) { put('NEWS.md', 'n\n'); git(['add', '-A']); git(['commit', '-q', '-m', 'main moves on']); }
  git(['checkout', '-q', '--detach']);
  git(['merge', '-q', '--no-ff', '-m', 'merge', head]);
  const merge = git(['rev-parse', 'HEAD']).trim();
  const env = { GITHUB_EVENT_NAME: 'pull_request', GITHUB_REF: 'refs/pull/25/merge', GITHUB_SHA: merge, GMA_PR_NUMBER: '25', GMA_PR_HEAD_SHA: head, GMA_CI_DOCS_FAST: 'true' };
  return { dir, git, env, head, merge, classify: (over: Record<string, string | undefined> = {}) => runClassification({ ...env, ...over }, git) };
}

const rm = (dir: string, p: string) => rmSync(join(dir, p));
const write = (dir: string, p: string, c: string) => { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), c); };

for (const format of ['sha1', 'sha256'] as const) {
  describe.skipIf(!supports(format))(`reale Git-Repositories (${format})`, () => {
    it('Dokumentation: ändern, hinzufügen, löschen (Root-.md) → docs', () => {
      const s = scenario(format, (d) => { write(d, 'README.md', 'neu\n'); write(d, 'NEU.md', 'n\n'); rm(d, 'GDD.md'); });
      expect(s.classify()).toMatchObject({ mode: 'docs', files: ['GDD.md', 'NEU.md', 'README.md'] });
    });

    it('Dokumentation, während main weiterläuft (Basis ≠ Merge-Basis) → docs, nur die PR-Änderung zählt', () => {
      const s = scenario(format, (d) => write(d, 'README.md', 'neu\n'), true);
      expect(s.classify().files).toEqual(['README.md']);
      expect(s.classify().mode).toBe('docs');
    });

    it('gemischt, technisch, docs/**, .github, Klassifizierung selbst → full', () => {
      const cases: [string, (d: string) => void][] = [
        ['gemischt', (d) => { write(d, 'README.md', 'x\n'); write(d, 'src/a.ts', 'y\n'); }],
        ['src', (d) => write(d, 'src/a.ts', 'y\n')],
        ['docs/**', (d) => write(d, 'docs/n.md', 'y\n')],
        ['neue Datei docs/**', (d) => write(d, 'docs/neu.md', 'y\n')],
        ['.github', (d) => write(d, '.github/workflows/ci.yml', 'x\n')],
        ['Klassifizierung', (d) => write(d, 'scripts/ci-classify.mjs', 'x\n')],
        ['unbekannt', (d) => write(d, 'notiz.txt', 'x\n')],
      ];
      for (const [name, fn] of cases) expect(scenario(format, fn).classify().mode, name).toBe('full');
    });

    it('Umbenennen zwischen Root-.md und Unterverzeichnis, Löschen von Code → full', () => {
      expect(scenario(format, (_d, g) => { g(['mv', 'README.md', 'src/README.md']); }).classify().mode).toBe('full');
      expect(scenario(format, (_d, g) => { g(['mv', 'src/a.ts', 'a.md']); }).classify().mode).toBe('full');
      expect(scenario(format, (d) => rm(d, 'src/a.ts')).classify().mode).toBe('full');
    });

    it('Symlink, ausführbare Datei, Dateimodus-Änderung → full', () => {
      expect(scenario(format, (d) => symlinkSync('src/a.ts', join(d, 'LINK.md'))).classify().mode).toBe('full');
      expect(scenario(format, (d) => { write(d, 'X.md', 'x\n'); chmodSync(join(d, 'X.md'), 0o755); }).classify().mode).toBe('full');
      expect(scenario(format, (d) => chmodSync(join(d, 'README.md'), 0o755)).classify().mode).toBe('full');
    });

    it('PR ohne Änderung (leerer Baumunterschied) → full', () => {
      expect(scenario(format, () => undefined).classify().mode).toBe('full');
    });

    it('Metadaten-Widersprüche gegen das echte Repository → full', () => {
      const s = scenario(format, (d) => write(d, 'README.md', 'neu\n'));
      expect(s.classify().mode).toBe('docs');
      const other = 'f'.repeat(s.merge.length);
      expect(s.classify({ GITHUB_SHA: other }).mode).toBe('full');
      expect(s.classify({ GMA_PR_HEAD_SHA: other }).mode).toBe('full');
      expect(s.classify({ GITHUB_REF: 'refs/heads/main' }).mode).toBe('full');
      expect(s.classify({ GMA_PR_NUMBER: '26' }).mode).toBe('full');
      expect(s.classify({ GMA_CI_DOCS_FAST: 'false' }).mode).toBe('full');
      expect(s.classify({ GITHUB_EVENT_NAME: 'push' }).mode).toBe('full');
      // HEAD ist kein Merge-Commit (z. B. PR-Head selbst ausgecheckt)
      s.git(['checkout', '-q', '--detach', s.head]);
      expect(s.classify({ GITHUB_SHA: s.head }).mode).toBe('full');
    });

    it('flaches Repository ohne Basisrevision → full', () => {
      const s = scenario(format, (d) => write(d, 'README.md', 'neu\n'));
      const shallow = mkdtempSync(join(tmpdir(), 'gma-shallow-'));
      dirs.push(shallow);
      // Nur der Merge-Commit mit Tiefe 1: erster Elternteil nicht verfügbar → Fehler → full.
      execFileSync('git', ['clone', '-q', '--no-local', '--depth', '1', `file://${s.dir}`, shallow, '--branch', 'main']);
      const g = gitIn(shallow);
      g(['fetch', '-q', '--depth', '1', 'origin', s.merge]);
      g(['checkout', '-q', '--detach', s.merge]);
      expect(runClassification(s.env, g).mode).toBe('full');
    });

    it('Dateinamen mit Leerzeichen und Umlauten (-z, kein Quoting) → full', () => {
      expect(scenario(format, (d) => write(d, 'a b.md', 'x\n')).classify().mode).toBe('full');
      expect(scenario(format, (d) => write(d, 'ä.md', 'x\n')).classify().mode).toBe('full');
    });
  });
}
