import { describe, expect, it } from 'vitest';
// @ts-expect-error – reines JS-Modul ohne Typdeklarationen (scripts/ci-gate.mjs, mit JSDoc)
import { REQUIRED_JOBS, evaluateGate, fetchAttemptJobs } from '../../scripts/ci-gate.mjs';
// @ts-expect-error – reines JS-Modul ohne Typdeklarationen (scripts/ci-classify.mjs)
import { runClassification } from '../../scripts/ci-classify.mjs';
// @ts-expect-error – reines JS-Modul ohne Typdeklarationen (scripts/verify-prod-build.mjs)
import { FORBIDDEN_MARKERS, findForbidden } from '../../scripts/verify-prod-build.mjs';
import { existsSync, readdirSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SHA = 'a'.repeat(40);
const run = (over: Record<string, unknown> = {}) => ({
  id: 10,
  head_sha: SHA,
  head_branch: 'main',
  event: 'push',
  status: 'completed',
  conclusion: 'success',
  run_started_at: '2026-01-01T10:00:00Z',
  run_attempt: 1,
  ...over,
});
const job = (name: string, i: number, over: Record<string, unknown> = {}) => ({
  id: 1000 + i, run_id: 10, run_attempt: 1, head_sha: SHA, name, status: 'completed', conclusion: 'success', ...over,
});
/** Vollständige Jobliste eines Laufs/Versuchs im Format von fetchAttemptJobs. */
const jobList = (jobs: Record<string, unknown>[], total = jobs.length) => ({ total_count: total, jobs });
const greenJobs = (runId = 10, attempt = 1) =>
  (REQUIRED_JOBS as string[]).map((name, i) => job(name, runId * 100 + i, { run_id: runId, run_attempt: attempt }));
const allGreen = (id = 10, attempt = 1) => ({ [id]: jobList(greenJobs(id, attempt)) });
const target = { sha: SHA, branch: 'main' };

describe('Deployment-Gate (scripts/ci-gate.mjs)', () => {
  it('erlaubt: exakt dieser Commit auf main, alle Pflicht-Jobs inklusive E2E grün', () => {
    expect(evaluateGate([run()], allGreen(), target)).toMatchObject({ ok: true, runId: 10 });
  });

  it('verweigert ohne CI-Lauf für den Commit', () => {
    expect(evaluateGate([], {}, target).ok).toBe(false);
    expect(evaluateGate([run({ head_sha: 'b'.repeat(40) })], allGreen(), target).ok).toBe(false);
  });

  it('verweigert Läufe fremder Zweige oder Pull-Requests (ungeprüfte Entwicklungsbranches)', () => {
    expect(evaluateGate([run({ head_branch: 'claude/feature' })], allGreen(), target).ok).toBe(false);
    expect(evaluateGate([run({ event: 'pull_request' })], allGreen(), target).ok).toBe(false);
  });

  it('verweigert laufende oder fehlgeschlagene Läufe', () => {
    expect(evaluateGate([run({ status: 'in_progress', conclusion: null })], allGreen(), target).ok).toBe(false);
    const failed = evaluateGate([run({ conclusion: 'failure' })], allGreen(), target);
    expect(failed.ok).toBe(false);
    expect(failed.reasons.join()).toContain('failure');
  });

  it('verweigert, wenn ein Pflicht-Job rot ist, fehlt, übersprungen oder abgebrochen wurde', () => {
    for (const name of REQUIRED_JOBS as string[]) {
      const withJob = (conclusion: string | null) => ({
        10: jobList((REQUIRED_JOBS as string[]).map((n, i) => job(n, i, { conclusion: n === name ? conclusion : 'success' }))),
      });
      for (const c of ['failure', 'skipped', 'cancelled', null]) {
        const r = evaluateGate([run()], withJob(c), target);
        expect(r.ok, `${name}: ${c}`).toBe(false);
        expect(r.reasons.join()).toContain(name);
      }
      const missing = { 10: jobList((REQUIRED_JOBS as string[]).map((n, i) => job(n, i)).filter((j) => j.name !== name)) };
      const r = evaluateGate([run()], missing, target);
      expect(r.ok, `${name}: fehlt`).toBe(false);
      expect(r.reasons.join()).toContain(name);
    }
  });

  it('WebKit und Audit sind Pflicht-Jobs (tatsächliche Job-Namen aus ci.yml)', () => {
    expect(REQUIRED_JOBS).toContain('Browser-Tests (Playwright, WebKit)');
    expect(REQUIRED_JOBS).toContain('Abhängigkeiten (npm audit)');
  });

  describe('jüngster Lauf entscheidet (GMA-P1-07 / R02)', () => {
    const older = run({ id: 10, run_started_at: '2026-01-01T10:00:00Z' });
    const newer = (over: Record<string, unknown>) => run({ id: 11, run_started_at: '2026-01-01T11:00:00Z', ...over });
    const jobs = { ...allGreen(10), ...allGreen(11) };

    it('älterer grüner Lauf, neuerer queued → verweigert', () => {
      const r = evaluateGate([older, newer({ status: 'queued', conclusion: null })], jobs, target);
      expect(r.ok).toBe(false);
      expect(r.reasons.join()).toContain('11');
    });
    it('älterer grüner Lauf, neuerer in_progress → verweigert', () => {
      expect(evaluateGate([older, newer({ status: 'in_progress', conclusion: null })], jobs, target).ok).toBe(false);
    });
    it('älterer grüner Lauf, neuerer fehlgeschlagen → verweigert', () => {
      expect(evaluateGate([older, newer({ conclusion: 'failure' })], jobs, target).ok).toBe(false);
    });
    it('älterer grüner Lauf, neuerer abgebrochen → verweigert', () => {
      expect(evaluateGate([older, newer({ conclusion: 'cancelled' })], jobs, target).ok).toBe(false);
    });
    it('Reihenfolge der Eingabe spielt keine Rolle', () => {
      expect(evaluateGate([newer({ status: 'queued', conclusion: null }), older], jobs, target).ok).toBe(false);
    });
    it('neuester Lauf vollständig erfolgreich (älterer rot) → erlaubt, Lauf 11 entscheidet', () => {
      const r = evaluateGate([run({ id: 10, conclusion: 'failure' }), newer({})], jobs, target);
      expect(r).toMatchObject({ ok: true, runId: 11 });
    });
    it('Wiederholung (Re-Run, gleiche ID, neuer Versuch) ist der jüngste Lauf – auch gegenüber höherer ID', () => {
      // Lauf 10 wurde nach Lauf 11 erneut gestartet (run_started_at neuer) und läuft noch.
      const rerun = run({ id: 10, run_attempt: 2, status: 'in_progress', conclusion: null, run_started_at: '2026-01-01T12:00:00Z' });
      expect(evaluateGate([rerun, newer({})], jobs, target).ok).toBe(false);
      // Erfolgreicher zweiter Versuch mit Jobs des zweiten Versuchs → erlaubt.
      const done = run({ id: 10, run_attempt: 2, run_started_at: '2026-01-01T12:00:00Z' });
      const j2 = { ...allGreen(10, 2), ...allGreen(11) };
      expect(evaluateGate([done, newer({})], j2, target)).toMatchObject({ ok: true, runId: 10 });
      // Jobs des ersten Versuchs dürfen für den zweiten nicht zählen.
      expect(evaluateGate([done], allGreen(10, 1), target).ok).toBe(false);
    });
    it('nicht bestimmbare Reihenfolge oder fehlende Jobs blockieren', () => {
      expect(evaluateGate([run({ run_started_at: undefined })], allGreen(), target).ok).toBe(false);
      expect(evaluateGate([older, newer({ run_started_at: older.run_started_at })], jobs, target).ok).toBe(false);
      expect(evaluateGate([run()], {}, target).ok).toBe(false);
    });
    it('Läufe fremder SHA/Zweige/Ereignisse beeinflussen die Auswahl nicht', () => {
      const foreign = [
        newer({ head_sha: 'b'.repeat(40), conclusion: 'failure' }),
        newer({ head_branch: 'feature', conclusion: 'failure' }),
        newer({ event: 'pull_request', conclusion: 'failure' }),
      ];
      expect(evaluateGate([older, ...foreign], jobs, target)).toMatchObject({ ok: true, runId: 10 });
    });
  });

  describe('Jobstatus und -ergebnis gemeinsam (Phase 1.4 / R02)', () => {
    const gate = (over: Record<string, unknown>, only?: string) =>
      evaluateGate([run()], { 10: jobList((REQUIRED_JOBS as string[]).map((n, i) => job(n, i, !only || n === only ? over : {}))) }, target);
    const missing = (key: string) => ({ [key]: undefined });

    it('completed + success wird akzeptiert', () => {
      expect(gate({ status: 'completed', conclusion: 'success' }).ok).toBe(true);
    });

    it('blockiert bei jedem der sechs Pflichtjobs einzeln', () => {
      const bad: Record<string, unknown>[] = [
        { status: 'in_progress' }, { status: 'queued' }, missing('status'),
        missing('conclusion'), { conclusion: 'failure' }, { conclusion: 'skipped' },
      ];
      for (const name of REQUIRED_JOBS as string[]) {
        for (const over of bad) {
          const r = gate(over, name);
          expect(r.ok, `${name}: ${JSON.stringify(over)}`).toBe(false);
          expect(r.reasons.join()).toContain(name);
        }
      }
    });

    it('Matrix: nur completed + success wird akzeptiert', () => {
      const statuses = ['completed', 'in_progress', 'queued', 'waiting', 'requested', 'pending', null, undefined, '', 'Completed'];
      const conclusions = ['success', 'failure', 'skipped', 'cancelled', 'neutral', 'timed_out', 'action_required', 'stale', null, undefined, '', 'Success'];
      for (const status of statuses) {
        for (const conclusion of conclusions) {
          const ok = gate({ status, conclusion }, REQUIRED_JOBS[2] as string).ok;
          expect(ok, `${status} / ${conclusion}`).toBe(status === 'completed' && conclusion === 'success');
        }
      }
    });
  });

  describe('Vollständigkeit und Versuchszuordnung (Phase 1.3 / R02)', () => {
    const green = () => greenJobs(10, 1);
    const blocked = (r: unknown, jobs: unknown, part?: string) => {
      const res = evaluateGate(r as never, { 10: jobs } as never, target);
      expect(res.ok).toBe(false);
      if (part) expect(res.reasons.join(' ')).toContain(part);
    };

    it('Lauf ohne oder mit ungültiger Versuchsnummer blockiert', () => {
      for (const v of [undefined, null, 0, -1, 1.5, '1', NaN]) {
        const res = evaluateGate([run({ run_attempt: v })], allGreen(), target);
        expect(res.ok, String(v)).toBe(false);
        expect(res.reasons.join()).toContain('run_attempt');
      }
    });

    it('Job ohne oder mit ungültiger Versuchsnummer blockiert', () => {
      for (const v of [undefined, null, 0, -2, 1.5, '1']) {
        const jobs = green();
        jobs[2] = { ...jobs[2]!, run_attempt: v } as never;
        blocked([run()], jobList(jobs), 'run_attempt');
      }
    });

    it('Jobs eines anderen Ausführungsversuchs blockieren (älterer und späterer)', () => {
      for (const attempt of [1, 3]) {
        const jobs = green();
        jobs[0] = { ...jobs[0]!, run_attempt: attempt } as never;
        blocked([run({ run_attempt: 2 })], jobList(jobs), 'Versuch');
      }
    });

    it('Jobs eines anderen Laufs oder Commits blockieren', () => {
      const other = green();
      other[1] = { ...other[1]!, run_id: 99 } as never;
      blocked([run()], jobList(other), 'Lauf');
      const sha = green();
      sha[1] = { ...sha[1]!, head_sha: 'b'.repeat(40) } as never;
      blocked([run()], jobList(sha), 'Commit');
    });

    it('unvollständige Jobliste (total_count 7, nur sechs geliefert) blockiert – auch wenn alle sechs grün sind', () => {
      blocked([run()], jobList(green(), 7), 'unvollständig');
    });

    it('abweichende Gesamtanzahl blockiert (mehr oder weniger Jobs als total_count; ungültiges total_count)', () => {
      blocked([run()], jobList(green(), 5), 'unvollständig');
      for (const t of [undefined, null, 0, '6', -1]) blocked([run()], { total_count: t, jobs: green() });
      blocked([run()], { total_count: 6 });
    });

    it('doppelte Job-IDs blockieren', () => {
      const jobs = green();
      jobs[3] = { ...jobs[3]!, id: jobs[0]!.id } as never;
      blocked([run()], jobList(jobs), 'doppelt');
    });

    it('Pflicht-Job doppelt vorhanden (z. B. zusätzlicher Treffer) ist nicht eindeutig → blockiert', () => {
      blocked([run()], jobList([...green(), job(REQUIRED_JOBS[0] as string, 77)]), 'eindeutig');
    });

    it('zusätzliche, nicht erforderliche Jobs sind erlaubt, solange alles konsistent ist', () => {
      expect(evaluateGate([run()], { 10: jobList([...green(), job('Zusatz', 88, { conclusion: 'skipped' })]) }, target).ok).toBe(true);
    });

    it('vollständige erfolgreiche Jobliste des richtigen Versuchs wird akzeptiert (Versuch 2)', () => {
      expect(evaluateGate([run({ run_attempt: 2 })], allGreen(10, 2), target)).toMatchObject({ ok: true, runId: 10 });
    });

    it('fehlende Jobdaten zum Lauf blockieren', () => {
      expect(evaluateGate([run()], {}, target).ok).toBe(false);
    });
  });

  describe('fetchAttemptJobs: versuchsspezifischer Endpunkt, Pagination, API-Fehler', () => {
    const page = (total: number, jobs: unknown[]) => ({ total_count: total, jobs });

    it('ruft den offiziellen Endpunkt …/runs/{run_id}/attempts/{n}/jobs mit per_page=100 auf', () => {
      const paths: string[] = [];
      const r = fetchAttemptJobs((p: string) => (paths.push(p), page(1, [{ id: 1 }])), 'o/r', 42, 3);
      expect(paths).toEqual(['repos/o/r/actions/runs/42/attempts/3/jobs?per_page=100&page=1']);
      expect(r).toEqual({ total_count: 1, jobs: [{ id: 1 }] });
    });

    it('liest alle Seiten, bis total_count erreicht ist', () => {
      const all = Array.from({ length: 230 }, (_, i) => ({ id: i + 1 }));
      const seen: string[] = [];
      const api = (p: string) => {
        seen.push(p);
        const n = Number(/&page=(\d+)/.exec(p)![1]);
        return page(230, all.slice((n - 1) * 100, n * 100));
      };
      const r = fetchAttemptJobs(api, 'o/r', 1, 1);
      expect(seen.length).toBe(3);
      expect(r.jobs.map((j: { id: number }) => j.id)).toEqual(all.map((j) => j.id));
    });

    it('API-Fehler, leere Folgeseite, ungültige Antwort und sich ändernde Gesamtanzahl werfen', () => {
      expect(() => fetchAttemptJobs(() => { throw new Error('HTTP 502'); }, 'o/r', 1, 1)).toThrow('HTTP 502');
      expect(() => fetchAttemptJobs((p: string) => (p.includes('page=1') ? page(150, Array(100).fill({ id: 1 })) : page(150, [])), 'o/r', 1, 1)).toThrow('unvollständig');
      expect(() => fetchAttemptJobs(() => ({}), 'o/r', 1, 1)).toThrow('Ungültige');
      expect(() => fetchAttemptJobs(() => ({ total_count: 'x', jobs: [] }), 'o/r', 1, 1)).toThrow('Ungültige');
      let n = 0;
      expect(() => fetchAttemptJobs(() => page(++n === 1 ? 150 : 151, Array(100).fill({ id: 1 })), 'o/r', 1, 1)).toThrow('total_count');
      expect(() => fetchAttemptJobs(() => page(1, [{ id: 1 }, { id: 2 }]), 'o/r', 1, 1)).toThrow('zu groß');
    });
  });

  it('Pflicht-Jobs: Typprüfung/Unit/Build, Audit, E2E (WebGL), E2E (Canvas-Fallback), WebKit, CI-Ergebnis', () => {
    expect(REQUIRED_JOBS.length).toBe(6);
    expect(REQUIRED_JOBS).toContain('CI-Ergebnis');
  });
});

describe('Prüfung des Produktions-Builds (scripts/verify-prod-build.mjs)', () => {
  const dirWith = (files: Record<string, string>): string => {
    const dir = mkdtempSync(join(tmpdir(), 'gma-build-'));
    mkdirSync(join(dir, 'assets'));
    for (const [name, content] of Object.entries(files)) writeFileSync(join(dir, name), content);
    return dir;
  };

  it('akzeptiert einen sauberen Build', () => {
    expect(findForbidden(dirWith({ 'index.html': '<html></html>', 'assets/app.js': 'console.log(1)' }))).toEqual([]);
  });

  it('erkennt jede Testschnittstellen-Markierung (E2E-Artefakt)', () => {
    for (const marker of FORBIDDEN_MARKERS as string[]) {
      const hits = findForbidden(dirWith({ 'assets/app.js': `window.${marker}=1` }));
      expect(hits.length, marker).toBeGreaterThan(0);
    }
  });
});

describe('Workflow-Dateien (statische Prüfung; GitHub-Ausführung selbst nicht testbar)', () => {
  const ci = readFileSync('.github/workflows/ci.yml', 'utf8');
  const pages = readFileSync('.github/workflows/pages.yml', 'utf8');

  it('jeder Pflicht-Job des Gates existiert unter genau diesem Namen in ci.yml', () => {
    for (const name of REQUIRED_JOBS as string[]) expect(ci, name).toContain(`name: ${name}`);
  });

  /** Text zwischen zwei Jobkennungen in ci.yml. */
  const abschnitt = (von: string, bis: string): string => ci.slice(ci.indexOf(`\n  ${von}:\n`), ci.indexOf(`\n  ${bis}:\n`));
  const auswahlen = (t: string): string[] => [...t.matchAll(/\n {12}auswahl: (.*)/g)].map((m) => m[1]!);
  /** Zerlegt die Teile in Gruppen gleicher Auswahl und prüft, dass jede Gruppe alle Shards 1/n bis n/n genau einmal hat. */
  const gruppen = (teile: string[]): string[] => {
    const shards = new Map<string, string[]>();
    for (const t of teile) {
      const [, auswahl, shard] = /^(.*?)(?: --shard=(\d+\/\d+))?$/.exec(t)!;
      shards.set(auswahl!, [...(shards.get(auswahl!) ?? []), shard ?? '1/1']);
    }
    for (const [auswahl, s] of shards) expect(s, auswahl).toEqual(s.map((_, i) => `${i + 1}/${s.length}`));
    return [...shards.keys()];
  };

  it('Browser-Teile (EF-1): je Projektgruppe decken die Ordner alle Testdateien genau einmal ab, alle Shards vorhanden', () => {
    // dauer/ und spieltest/ laufen nie in der CI; chromium/ gehört nicht zum WebKit-Projekt (playwright.config.ts).
    const alle = readdirSync('tests/e2e', { recursive: true, encoding: 'utf8' }).map((f) => `tests/e2e/${f.replaceAll('\\', '/')}`).filter((f) => f.endsWith('.spec.ts') && !f.includes('/dauer/') && !f.includes('/spieltest/'));
    for (const [text, dateien] of [
      [abschnitt('e2e-shard', 'e2e'), alle],
      [abschnitt('e2e-webkit-shard', 'e2e-webkit'), alle.filter((f) => !f.includes('/chromium/'))],
    ] as [string, string[]][]) {
      expect(text).toContain('fail-fast: false');
      expect(text).toContain(' ${{ matrix.auswahl }}\n');
      const pfade = gruppen(auswahlen(text)).flatMap((g) => g.split(' '));
      expect(pfade.length).toBeGreaterThan(0);
      for (const f of dateien) expect(pfade.filter((p) => f.startsWith(p)), f).toHaveLength(1);
    }
    expect(abschnitt('e2e-shard', 'e2e')).toContain('--project=chromium-desktop --project=chromium-ipad-landscape ${{ matrix.auswahl }}');
  });

  it('Unit-Test-Teile (EF-1): Asset-Tests und alle übrigen ergänzen sich, alle Shards vorhanden', () => {
    const unit = abschnitt('unit', 'checks');
    expect(unit).toContain('fail-fast: false');
    expect(gruppen(auswahlen(unit))).toEqual(['tests/unit/assets-', "--exclude 'tests/unit/assets-*'"]);
  });

  it('Sammeljobs tragen die Pflichtnamen und sind nur bei Erfolg aller Teile grün', () => {
    for (const [id, naechster, name, teil] of [
      ['e2e', 'e2e-canvas', 'Browser-Tests (Playwright, Chromium)', 'e2e-shard'],
      ['e2e-webkit', 'result', 'Browser-Tests (Playwright, WebKit)', 'e2e-webkit-shard'],
    ] as const) {
      const agg = abschnitt(id, naechster);
      expect(agg).toContain(`name: ${name}\n`);
      expect(agg).toContain(`needs: [classify, ${teil}]`);
      expect(agg).toContain(`RESULT: \${{ needs.${teil}.result }}`);
      expect(agg).toContain('test "$RESULT" = "success"');
    }
    const checks = abschnitt('checks', 'audit');
    expect(checks).toContain('name: Typprüfung, Unit-Tests, Build\n');
    expect(checks).toContain('needs: [classify, bau, unit]');
    expect(checks).toContain('BAU: ${{ needs.bau.result }}');
    expect(checks).toContain('UNIT: ${{ needs.unit.result }}');
    expect(checks).toContain('test "$BAU" = "success" && test "$UNIT" = "success"');
  });

  it('alle Actions sind auf vollständige Commit-SHAs gepinnt (Versionstag als Kommentar)', () => {
    for (const [file, text] of [['ci.yml', ci], ['pages.yml', pages]] as [string, string][]) {
      const uses = text.split('\n').filter((l) => /^\s*(- )?uses:/.test(l));
      expect(uses.length, file).toBeGreaterThan(0);
      for (const l of uses) expect(l, `${file}: ${l}`).toMatch(/uses: [\w.-]+\/[\w.-]+@[0-9a-f]{40} # v\d+\.\d+\.\d+$/);
    }
  });

  it('Pages-Build stellt für npm test dieselbe Umgebung bereit wie der Job unit (Runner, ImageMagick 6, Variablen)', () => {
    const unit = abschnitt('unit', 'checks');
    const build = pages.slice(pages.indexOf('  build:'), pages.indexOf('  deploy:'));
    const magick = (t: string) => /- name: ImageMagick 6 bereitstellen und prüfen\n(?: {8,}.*\n)+/.exec(t)?.[0];
    const testEnv = (t: string) => /- run: npm test(?: -- .*)?\n((?: {8,}.*\n)+)/.exec(t)?.[1];
    const runner = (t: string) => /runs-on: (.*)/.exec(t)?.[1];
    expect(magick(unit)).toBeDefined();
    expect(testEnv(unit)).toContain('GMA_ASSET_TESTS_PFLICHT');
    expect(magick(build)).toBe(magick(unit));
    expect(testEnv(build)).toBe(testEnv(unit));
    expect(runner(build)).toBe(runner(unit));
    expect(build.indexOf('ImageMagick 6 bereitstellen')).toBeLessThan(build.indexOf('- run: npm test'));
  });

  it('Pages: nur manuell (workflow_dispatch), nur main, keine Standardrechte, Gate vor Build und Deploy', () => {
    expect(pages).toMatch(/on:\s+workflow_dispatch:/);
    expect(pages).not.toMatch(/\n\s+(push|pull_request|schedule):/);
    expect(pages).toContain('refs/heads/main');
    expect(pages).toMatch(/\npermissions: \{\}/);
    expect(pages).toContain('node scripts/ci-gate.mjs');
    expect(pages).toMatch(/build:[\s\S]*needs: gate/);
    expect(pages).toMatch(/deploy:[\s\S]*needs: build/);
    expect(pages).toContain('ref: ${{ github.sha }}');
  });

  it('Pages veröffentlicht nur dist/ (regulärer Build) und nie den E2E-Build', () => {
    expect(pages).toMatch(/path: dist\n/);
    expect(pages).not.toMatch(/path:\s*dist-e2e/);
    const code = pages.split('\n').filter((l) => !l.trim().startsWith('#')).join('\n'); // Kommentare ausgenommen
    expect(code).not.toMatch(/--mode e2e|build:e2e/);
    expect(code).toContain('test ! -e dist-e2e'); // Schutz: kein E2E-Artefakt im Arbeitsverzeichnis
    expect(pages).toContain('scripts/verify-prod-build.mjs dist');
  });

  it('Rechte sind minimal: nur das Gate liest Actions, nur deploy schreibt Pages, nirgends contents: write', () => {
    expect(pages.match(/actions: read/g)?.length).toBe(1);
    expect(pages.match(/pages: write/g)?.length).toBe(1);
    expect(pages).not.toMatch(/contents: write/);
  });

  describe('CI-Struktur: Klassifizierung, Ergebnisjob, Concurrency (CI-01 ff.)', () => {
    /** Text eines Jobs in ci.yml (von „  <id>:“ bis zum nächsten Job auf Einrückungsebene 2). */
    const jobText = (id: string): string => {
      const start = ci.indexOf(`\n  ${id}:\n`);
      expect(start, `Job ${id}`).toBeGreaterThan(-1);
      const rest = ci.slice(start + 1);
      const next = rest.slice(1).search(/\n  [a-z0-9-]+:\n/);
      return next < 0 ? rest : rest.slice(0, next + 1);
    };
    const code = (t: string) => t.split('\n').filter((l) => !l.trim().startsWith('#')).join('\n');
    const NOT_DOCS = "needs.classify.outputs.mode != 'docs'";
    const technical = ['bau', 'unit', 'checks', 'audit', 'e2e-shard', 'e2e', 'e2e-canvas', 'e2e-webkit-shard', 'e2e-webkit'];

    it('keine Workflow-Path-Filter, kein pull_request_target, kein workflow_run', () => {
      const c = code(ci);
      expect(c).not.toMatch(/\n\s+(paths|paths-ignore):/);
      expect(c).not.toContain('pull_request_target');
      expect(c).not.toContain('workflow_run');
      expect(c).toMatch(/on:\n {2}push:\n {4}branches: \[main\]\n {2}pull_request:\n/);
    });

    it('Concurrency: je PR-Nummer mit Abbruch, auf main je Commit ohne Abbruch, getrennt von „pages“', () => {
      expect(ci).toContain("group: ci-${{ github.event_name == 'pull_request' && format('pr-{0}', github.event.pull_request.number) || format('push-{0}', github.sha) }}");
      expect(ci).toContain("cancel-in-progress: ${{ github.event_name == 'pull_request' }}");
      expect(pages).toMatch(/concurrency:\n {2}group: pages\n {2}cancel-in-progress: false/);
    });

    it('classify läuft immer (keine Bedingung am Job) und liest den Klassifikator aus der Basisrevision', () => {
      const c = jobText('classify');
      expect(c).toContain('name: Änderungsklassifizierung\n');
      expect(c).not.toMatch(/\n {4}if:/);
      expect(c).toContain('fetch-depth: 2');
      expect(c).toContain('git show HEAD^1:scripts/ci-classify.mjs');
      expect(c).not.toContain('node scripts/ci-classify.mjs');
      expect(c).toContain('GMA_PR_HEAD_SHA: ${{ github.event.pull_request.head.sha }}');
      // Keine Interpolation von PR-Daten in Shell-Skripte (Script-Injection): nur über env.
      for (const run of c.match(/run: \|[\s\S]*?(?=\n {6}- |\s*$)/g) ?? []) expect(run).not.toContain('${{');
    });

    it('Aktivierung (CI-12): Notschalter GMA_CI_DOCS_FAST steht im Workflow auf "true", genau einmal und nicht überschrieben', () => {
      expect(ci).toMatch(/\nenv:\n(?: {2}#.*\n)* {2}GMA_CI_DOCS_FAST: 'true'\n/);
      expect(code(ci).match(/GMA_CI_DOCS_FAST/g)).toHaveLength(1);
      expect(code(ci)).not.toMatch(/GMA_CI_DOCS_FAST: ['"]?false/);
    });

    it('Notschalter: der im Workflow gesetzte Wert aktiviert den Schnellpfad; jeder abweichende Wert erzwingt mit dem echten Klassifikator immer full', () => {
      const flag = /GMA_CI_DOCS_FAST: '([^']*)'/.exec(ci)?.[1];
      const sha = (c: string) => c.repeat(40);
      const git = (args: string[]) =>
        args[0] === 'rev-parse' ? 'sha1' : args[0] === 'rev-list' ? `${sha('a')} ${sha('b')} ${sha('c')}` : args[0] === 'cat-file' ? '' : `:100644 100644 ${sha('1')} ${sha('2')} M\0README.md\0`;
      const env = { GITHUB_EVENT_NAME: 'pull_request', GITHUB_REF: 'refs/pull/1/merge', GITHUB_SHA: sha('a'), GMA_PR_NUMBER: '1', GMA_PR_HEAD_SHA: sha('c') };
      expect(flag).toBe('true');
      // Aktivierter Workflow-Wert: reine Root-Markdown-Änderung wird als docs klassifiziert.
      expect(runClassification({ ...env, GMA_CI_DOCS_FAST: flag }, git).mode).toBe('docs');
      // Sicherheitsnetz (B01) bleibt wirksam: deaktivierter oder abweichender Schalter ergibt immer die vollständige Prüfung.
      for (const off of ['false', '', 'TRUE', 'True', '1', 'yes', ' true']) expect(runClassification({ ...env, GMA_CI_DOCS_FAST: off }, git).mode, off).toBe('full');
      expect(runClassification({ ...env }, git).mode).toBe('full');
    });

    it('main (CI-04): Push-Lauf setzt unmittelbar mode=full, ohne Klassifizierung; Auslöser und technische Jobs unverändert', () => {
      const c = jobText('classify');
      const pushStep = c.slice(c.indexOf('id: push'), c.indexOf('- uses: actions/checkout'));
      expect(pushStep).toContain("if: github.event_name != 'pull_request'");
      expect(pushStep).toContain('echo "mode=full" >> "$GITHUB_OUTPUT"');
      // Alle Schritte mit Klassifizierung gelten ausschließlich für pull_request.
      expect(c.match(/if: github\.event_name == 'pull_request'/g)).toHaveLength(2);
      expect(c).toContain('mode: ${{ steps.classify.outputs.mode || steps.push.outputs.mode }}');
      expect(ci).toMatch(/\n {2}push:\n {4}branches: \[main\]\n/);
    });

    it('Metadaten werden dem Klassifikator nur über env übergeben (PR-Nummer, Head-SHA; GITHUB_REF/SHA sind Standardvariablen)', () => {
      const c = jobText('classify');
      expect(c).toContain('GMA_PR_NUMBER: ${{ github.event.pull_request.number }}');
      expect(c).toContain('GMA_PR_HEAD_SHA: ${{ github.event.pull_request.head.sha }}');
      const run = c.slice(c.indexOf('git show HEAD^1:scripts/ci-classify.mjs'));
      expect(run.slice(0, run.indexOf('\n\n') < 0 ? undefined : run.indexOf('\n\n'))).not.toContain('${{');
    });

    it('Gate: sechs Pflicht-Jobs, unverändert in pages.yml verdrahtet (Gate vor Build und Deploy, keine zweite Jobliste)', () => {
      expect(REQUIRED_JOBS).toHaveLength(6);
      expect(new Set(REQUIRED_JOBS).size).toBe(6);
      expect(pages).not.toContain('CI-Ergebnis');
      expect(pages).toContain('node scripts/ci-gate.mjs');
    });

    it('jeder technische Job entfällt nur im Modus docs und hängt (Browser-Tests) von erfolgreichen checks ab', () => {
      for (const id of technical) {
        const c = jobText(id);
        expect(c, id).toMatch(/\n {4}needs: \[?classify[,\]\n]/);
        expect(c, id).toContain('!cancelled()');
        expect(c, id).toContain(NOT_DOCS);
        // Nie die pauschale Freigabe ohne Modusprüfung.
        expect(c, id).not.toMatch(/\n {4}if: \$\{\{ (always\(\)|!cancelled\(\)) \}\}/);
      }
      for (const id of ['e2e-shard', 'e2e-canvas', 'e2e-webkit-shard']) expect(jobText(id), id).toContain("needs.checks.result == 'success'");
    });

    it('CI-Ergebnis: Name, läuft immer, wertet alle technischen Jobs und die Klassifizierung aus', () => {
      const c = jobText('result');
      expect(c).toContain('name: CI-Ergebnis\n');
      expect(c).toContain('if: ${{ always() }}');
      expect(c).toContain('needs: [classify, checks, audit, e2e, e2e-canvas, e2e-webkit]');
      for (const k of ['CLASSIFY', 'CHECKS', 'AUDIT', 'E2E', 'E2E_CANVAS', 'E2E_WEBKIT']) expect(c).toContain(`GMA_RESULT_${k}: `);
      expect(c).toContain('GMA_MODE: ${{ needs.classify.outputs.mode }}');
      expect(c).toContain('run: node scripts/ci-result.mjs');
      // Werte nur über env, nie in run: interpolieren.
      expect(c.slice(c.indexOf('run: node'))).not.toContain('${{');
    });

    it('Berechtigungen unverändert minimal: nur contents: read, keine Schreibrechte', () => {
      expect(ci.match(/\npermissions:\n {2}contents: read\n/)).not.toBeNull();
      expect(ci).not.toMatch(/(contents|pull-requests|actions|checks|statuses): write/);
      expect(ci).not.toContain('secrets.');
    });
  });

  it('regulärer Build nach dist/, E2E-Build nach dist-e2e/ (getrennte Ausgabeordner)', () => {
    const vite = readFileSync('vite.config.ts', 'utf8');
    expect(vite).toContain("outDir: e2e ? 'dist-e2e' : 'dist'");
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(pkg.scripts.build).toContain('verify-prod-build.mjs dist');
    expect(pkg.scripts.build).not.toContain('--mode e2e');
    expect(pkg.scripts['build:e2e']).toContain('--mode e2e');
    expect(existsSync('scripts/verify-prod-build.mjs')).toBe(true);
  });
});
