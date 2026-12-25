import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
// @ts-expect-error – reines JS-Modul ohne Typdeklarationen (scripts/ci-classify.mjs, mit JSDoc)
import { classifyEntries, parseRawDiff, runClassification, summaryMarkdown, whyNotDoc } from '../../scripts/ci-classify.mjs';
// @ts-expect-error – reines JS-Modul ohne Typdeklarationen (scripts/ci-result.mjs)
import { TECHNICAL_JOBS, evaluateResult } from '../../scripts/ci-result.mjs';

const H = 40; // SHA-1
const SHA = (c: string, n = H) => c.repeat(n);
const MERGE = SHA('a');
const BASE = SHA('b');
const HEAD = SHA('c');
const NULL = SHA('0');
const PR = '25';

type E = { status: string; oldMode: string; newMode: string; oldId: string; newId: string; path: string };
const mod = (path: string): E => ({ status: 'M', oldMode: '100644', newMode: '100644', oldId: SHA('1'), newId: SHA('2'), path });
const add = (path: string, mode = '100644'): E => ({ status: 'A', oldMode: '000000', newMode: mode, oldId: NULL, newId: SHA('2'), path });
const del = (path: string): E => ({ status: 'D', oldMode: '100644', newMode: '000000', oldId: SHA('1'), newId: NULL, path });
/** Rohausgabe von `git diff --raw -z --no-abbrev --no-renames` aus Einträgen. */
const raw = (entries: E[]) => entries.map((e) => `:${e.oldMode} ${e.newMode} ${e.oldId} ${e.newId} ${e.status}\0${e.path}\0`).join('');

const env = (over: Record<string, string | undefined> = {}): Record<string, string | undefined> => ({
  GITHUB_EVENT_NAME: 'pull_request', GITHUB_REF: `refs/pull/${PR}/merge`, GITHUB_SHA: MERGE, GMA_PR_NUMBER: PR, GMA_PR_HEAD_SHA: HEAD, GMA_CI_DOCS_FAST: 'true', ...over,
});
/** Git-Simulation. */
const fakeGit = (opts: { format?: string; parents?: string; diff?: string; throwOn?: string } = {}) => (args: string[]) => {
  if (opts.throwOn && args[0] === opts.throwOn) throw new Error(`git ${args[0]} fehlgeschlagen`);
  if (args[0] === 'rev-parse') return `${opts.format ?? 'sha1'}\n`;
  if (args[0] === 'rev-list') return opts.parents ?? `${MERGE} ${BASE} ${HEAD}\n`;
  if (args[0] === 'cat-file') return '';
  if (args[0] === 'diff') {
    expect(args).toEqual(['diff', '--raw', '-z', '--no-abbrev', '--no-renames', BASE, 'HEAD']);
    return opts.diff ?? '';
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

  it('2b. Markdown in den Doku-Ordnern → docs; andere Ordner, Ebenen und Endungen → full', () => {
    for (const o of ['archiv', 'betrieb', 'grafik', 'mathe', 'pruefung', 'spiel', 'welten']) expect(classify([mod(`docs/${o}/TEXT.md`)]).mode, o).toBe('docs');
    expect(classify([del('SPIELSYSTEM.md'), add('docs/spiel/SPIELSYSTEM.md')]).mode).toBe('docs');
    for (const p of ['docs/assets/a.md', 'docs/zahlenheim/a.md', 'docs/portraets/a.md', 'docs/mathe/tief/a.md', 'docs/mathe/a.png', 'docs/mathe/.a.md', 'docs/mathe/../../src/a.md', 'docs/mathe2/a.md', 'src/docs/mathe/a.md', 'Docs/mathe/a.md']) expect(classify([mod(p)]).mode, p).toBe('full');
    expect(classify([add('docs/mathe/LINK.md', '120000')]).mode).toBe('full');
  });

  it('3. technische Änderung → full (Anwendungscode, Tests, Konfiguration, Lockfile, index.html)', () => {
    for (const p of ['src/main.ts', 'tests/unit/core.test.ts', 'tests/e2e/helpers.ts', 'package.json', 'package-lock.json', 'vite.config.ts', 'index.html', 'overlay-test.html', 'scripts/ci-gate.mjs', 'tsconfig.json', '.nvmrc', '.gitignore']) {
      expect(classify([mod(p)]).mode, p).toBe('full');
    }
  });

  it('4. gemischte Änderung → full, Grund nennt die technische Datei', () => {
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

  it('6. neue oder unbekannte Dateien → full', () => {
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
    expect(classify([{ ...mod('README.md'), status: 'T', newMode: '120000' }]).mode).toBe('full');
    expect(classify([{ ...mod('README.md'), newMode: '100755' }]).mode).toBe('full');
    expect(classify([{ ...mod('README.md'), oldMode: '100755' }]).mode).toBe('full');
  });

  it('7c. Statuskombinationen: nur A, M, D in den drei zulässigen Formen (Modus und Objekt-ID), alles andere → full', () => {
    expect(whyNotDoc(add('A.md'))).toBeNull();
    expect(whyNotDoc(mod('A.md'))).toBeNull();
    expect(whyNotDoc(del('A.md'))).toBeNull();
    const bad: E[] = [
      { ...add('A.md'), oldMode: '100644' }, { ...add('A.md'), newMode: '000000' }, { ...add('A.md'), newMode: '100755' },
      { ...del('A.md'), newMode: '100644' }, { ...del('A.md'), oldMode: '000000' },
      { ...mod('A.md'), oldMode: '000000' }, { ...mod('A.md'), newMode: '000000' },
      { ...mod('A.md'), status: 'U' }, { ...mod('A.md'), status: 'R' }, { ...mod('A.md'), status: 'C' }, { ...mod('A.md'), status: 'X' },
    ];
    for (const e of bad) expect(whyNotDoc(e), JSON.stringify(e)).not.toBeNull();
  });

  it('7d. Objekt-IDs: Null-ID bei vorhandener Datei, Nicht-Null-ID bei abwesender Datei, ungültige IDs → full', () => {
    const bad: E[] = [
      { ...add('A.md'), oldId: SHA('1') }, { ...add('A.md'), newId: NULL },
      { ...del('A.md'), oldId: NULL }, { ...del('A.md'), newId: SHA('2') },
      { ...mod('A.md'), oldId: NULL }, { ...mod('A.md'), newId: NULL }, { ...mod('A.md'), oldId: NULL, newId: NULL },
      { ...mod('A.md'), oldId: SHA('g') }, { ...mod('A.md'), newId: SHA('A') }, { ...mod('A.md'), newId: '' },
      { ...mod('A.md'), oldId: undefined as never }, { ...mod('A.md'), newId: undefined as never },
      { ...mod('A.md'), newId: SHA('2', 64) }, // gemischte Längen
    ];
    for (const e of bad) expect(whyNotDoc(e), JSON.stringify(e)).not.toBeNull();
    // Null-ID mit falscher Länge ist keine gültige Null-ID bei exakter Längenprüfung im Parser (siehe unten) – hier: gemischt.
    expect(whyNotDoc({ ...add('A.md'), oldId: SHA('0', 64), newId: SHA('2') })).not.toBeNull();
  });

  it('8. fehlende oder mehrdeutige Vergleichsgrundlage → full', () => {
    const doc = raw([mod('README.md')]);
    for (const parents of [`${MERGE}\n`, `${MERGE} ${BASE}\n`, `${MERGE} ${BASE} ${HEAD} ${SHA('d')}\n`, '', '\n']) {
      expect(classify([], env(), fakeGit({ parents, diff: doc })).mode, parents).toBe('full');
    }
    // zweiter Elternteil ist nicht der Head-Commit des PRs (PR inzwischen weitergeschoben)
    expect(classify([], env(), fakeGit({ parents: `${MERGE} ${BASE} ${SHA('e')}\n`, diff: doc })).mode).toBe('full');
    // Eltern-Kennungen keine vollständigen IDs
    expect(classify([], env(), fakeGit({ parents: `${MERGE} abc ${HEAD}\n`, diff: doc })).mode).toBe('full');
    // Basisrevision nicht verfügbar
    expect(classify([], env(), fakeGit({ throwOn: 'cat-file', diff: doc })).mode).toBe('full');
    // leere Änderungsliste
    expect(classify([], env(), fakeGit({ diff: '' })).mode).toBe('full');
  });

  describe('B02: GitHub-Metadaten verbindlich prüfen (jede Abweichung → full)', () => {
    const doc = raw([mod('README.md')]);
    const run = (over: Record<string, string | undefined>, git = fakeGit({ diff: doc })) => runClassification(env(over), git);

    it('Positivfall: alle Metadaten vorhanden, gültig und widerspruchsfrei → docs', () => {
      expect(run({}).mode).toBe('docs');
    });

    it('GITHUB_SHA: fehlt, leer, ungültig, abgekürzt, Großbuchstaben, falsche Länge, weicht vom ausgecheckten HEAD ab', () => {
      for (const v of [undefined, '', 'abc', MERGE.slice(0, 39), MERGE + 'a', MERGE.toUpperCase(), 'g'.repeat(40), SHA('f')]) expect(run({ GITHUB_SHA: v }).mode, String(v)).toBe('full');
    });

    it('GITHUB_REF: fehlt, leer, Branch statt Merge-Ref, falsche PR-Nummer, Head-Ref, Zusatztext', () => {
      for (const v of [undefined, '', 'refs/heads/main', 'refs/heads/claude/x', `refs/pull/${PR}/head`, 'refs/pull/26/merge', `refs/pull/${PR}/merge/x`, ` refs/pull/${PR}/merge`, `refs/pull//merge`]) {
        expect(run({ GITHUB_REF: v }).mode, String(v)).toBe('full');
      }
    });

    it('PR-Nummer: fehlt, leer, ungültig; Widerspruch zwischen Nummer und Merge-Ref', () => {
      for (const v of [undefined, '', '0', '-1', '01', '2.5', 'abc', '25 ', '25\n', '12345678901', '１２']) expect(run({ GMA_PR_NUMBER: v }).mode, String(v)).toBe('full');
      expect(run({ GMA_PR_NUMBER: '26' }).mode).toBe('full'); // Ref bezeichnet 25
    });

    it('PR-Head-SHA: fehlt, leer, ungültig, abgekürzt, stimmt nicht mit dem zweiten Elternteil überein', () => {
      for (const v of [undefined, '', 'abc', HEAD.slice(0, 7), HEAD.toUpperCase(), 'z'.repeat(40), SHA('e')]) expect(run({ GMA_PR_HEAD_SHA: v }).mode, String(v)).toBe('full');
    });

    it('Ereignis und Notschalter: nur pull_request mit exakt "true" kann docs ergeben', () => {
      for (const ev of ['push', 'workflow_dispatch', 'schedule', 'pull_request_target', 'Pull_Request', undefined, '']) expect(run({ GITHUB_EVENT_NAME: ev }).mode, String(ev)).toBe('full');
      for (const flag of ['false', '', 'TRUE', 'True', '1', 'yes', ' true', undefined]) expect(run({ GMA_CI_DOCS_FAST: flag }).mode, String(flag)).toBe('full');
    });

    it('Objektformat: unbekannt oder nicht ermittelbar → full; SHA-256 erfordert 64-stellige IDs', () => {
      expect(run({}, fakeGit({ format: 'sha512', diff: doc })).mode).toBe('full');
      expect(run({}, fakeGit({ format: '', diff: doc })).mode).toBe('full');
      expect(run({}, fakeGit({ throwOn: 'rev-parse', diff: doc })).mode).toBe('full');
      expect(run({}, fakeGit({ format: 'constructor', diff: doc })).mode).toBe('full');
      // SHA-256-Repository mit 40-stelligen Metadaten → full
      expect(run({}, fakeGit({ format: 'sha256', diff: doc })).mode).toBe('full');
    });
  });

  describe('B03: Raw-Diff-Parser strikt', () => {
    const line = (o = SHA('1'), n = SHA('2'), st = 'M', om = '100644', nm = '100644') => `:${om} ${nm} ${o} ${n} ${st}`;
    const parse = (r: string, len = H) => parseRawDiff(r, len);

    it('akzeptiert vollständige IDs der erwarteten Länge (SHA-1 und SHA-256) und liest die IDs mit', () => {
      expect(parse(`${line()}\0README.md\0`)).toEqual([mod('README.md')]);
      const e = { ...mod('README.md'), oldId: SHA('1', 64), newId: SHA('2', 64) };
      expect(parse(raw([e]), 64)).toEqual([e]);
      expect(parseRawDiff(Buffer.from(raw([mod('README.md')])), H)).toHaveLength(1);
    });

    it('lehnt ab: abgekürzte, zu lange, gemischte Längen, ungültige Zeichen, Großbuchstaben', () => {
      const bad = [
        line(SHA('1', 7), SHA('2', 7)), line(SHA('1', 39), SHA('2')), line(SHA('1', 41), SHA('2')), line(SHA('1'), SHA('2', 64)),
        line(SHA('1', 64), SHA('2', 64)), // 64 bei erwarteten 40
        line(SHA('g'), SHA('2')), line(SHA('1'), SHA('A')), line('', SHA('2')),
      ];
      for (const b of bad) expect(() => parse(`${b}\0README.md\0`), b).toThrow();
      expect(() => parse(raw([mod('README.md')]), 64)).toThrow(); // 40-stellig bei erwarteten 64
    });

    it('lehnt ab: ungültige Objekt-ID-Länge des Aufrufers', () => {
      for (const len of [0, 7, 39, 41, 63, 128, NaN, undefined as never, '40' as never]) expect(() => parseRawDiff(raw([mod('A.md')]), len), String(len)).toThrow();
    });

    it('lehnt ab: fehlende Felder, abgeschnittene Einträge, fehlerhafte NUL-Trennung, unbekannte Status', () => {
      const ok = `${line()}\0README.md\0`;
      for (const r of [
        'kaputt', ok.slice(0, -1), ok + 'Rest', ok + ok.slice(0, 30), ok.replace(/\0/g, '\n'), `${line()}\0\0`, `${line()}\0README.md`,
        `${line()}\0`, `:100644 100644 ${SHA('1')} M\0README.md\0`, `:100644 ${SHA('1')} ${SHA('2')} M\0README.md\0`, `100644 100644 ${SHA('1')} ${SHA('2')} M\0README.md\0`,
        `${line(SHA('1'), SHA('2'), 'm')}\0README.md\0`, `${line(SHA('1'), SHA('2'), 'MM')}\0README.md\0`, `${line(SHA('1'), SHA('2'), '1')}\0README.md\0`,
        `${line(SHA('1'), SHA('2'), 'Z')}\0README.md\0`, `${line(SHA('1'), SHA('2'), 'M', '10064', '100644')}\0README.md\0`,
      ]) expect(() => parse(r), JSON.stringify(r)).toThrow();
    });

    it('leere Ausgabe ergibt eine leere Liste und damit full (leere Änderungsliste)', () => {
      expect(parse('')).toEqual([]);
      expect(classify([], env(), fakeGit({ diff: '' })).mode).toBe('full');
    });

    it('Pfade mit Sonderzeichen werden über NUL getrennt gelesen (kein Quoting-Problem)', () => {
      const e = add('a"b\\c.md');
      expect(parse(raw([e]))).toEqual([e]);
      expect(classify([e]).mode).toBe('full');
    });

    it('gemischte gültige und ungültige Einträge: ein ungültiger Eintrag → Fehler bzw. full', () => {
      const r = raw([mod('README.md')]) + `${line(SHA('1', 7), SHA('2', 7))}\0GDD.md\0`;
      expect(() => parse(r)).toThrow();
      expect(classify([], env(), fakeGit({ diff: r })).mode).toBe('full');
      // gültig geparst, aber ein Eintrag widersprüchlich → full (A-Eintrag mit Nicht-Null alter ID)
      expect(classify([mod('README.md'), { ...add('GDD.md'), oldId: SHA('1') }]).mode).toBe('full');
    });

    it('Git-Fehler und fehlerhafte Diff-Ausgabe → full (kein Wurf)', () => {
      for (const t of ['rev-parse', 'rev-list', 'cat-file', 'diff']) expect(classify([], env(), fakeGit({ throwOn: t })).mode, t).toBe('full');
      for (const diff of ['kaputt', raw([mod('README.md')]).slice(0, -1), raw([mod('README.md')]) + 'Rest']) expect(classify([], env(), fakeGit({ diff })).mode).toBe('full');
      expect(runClassification(env(), () => { throw 'kein Error-Objekt'; }).mode).toBe('full');
    });

    it('classifyEntries: ungültige Eingaben → full', () => {
      for (const v of [undefined, null, [], 'x', {}, [null], [{}], [{ path: 5 }]]) expect(classifyEntries(v).mode, JSON.stringify(v)).toBe('full');
    });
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
  // Die Klassifizierungstests nennen Dokumentationsdateien notwendigerweise als Testdaten.
  const isClassifyTest = (rel: string) => /^tests\/unit\/ci-classify(-git)?\.test\.ts$/.test(rel);
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });
  const files = [
    ...['src', 'tests', 'scripts'].flatMap((d) => walk(join(ROOT, d))),
    ...['index.html', 'overlay-test.html', 'package.json', 'vite.config.ts', 'playwright.config.ts', 'tsconfig.json'].map((f) => join(ROOT, f)),
  ].filter((f) => /\.(ts|mjs|js|json|html|css)$/.test(f) && !isClassifyTest(relative(ROOT, f)));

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

  it('kein Stringliteral nennt eine Markdown-Datei der Doku-Ordner (AU-3)', () => {
    const literal = /['"`][^'"`\n]*\bdocs\/(?:archiv|betrieb|grafik|mathe|pruefung|spiel|welten)\b/;
    const ohneKommentare = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
    expect(literal.test("readFileSync('docs/mathe/CURRICULUM.md')")).toBe(true);
    const hits = files.filter((f) => literal.test(ohneKommentare(readFileSync(f, 'utf8')))).map((f) => relative(ROOT, f));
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
