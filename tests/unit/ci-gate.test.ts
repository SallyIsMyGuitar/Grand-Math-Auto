import { describe, expect, it } from 'vitest';
// @ts-expect-error – reines JS-Modul ohne Typdeklarationen (scripts/ci-gate.mjs, mit JSDoc)
import { REQUIRED_JOBS, evaluateGate } from '../../scripts/ci-gate.mjs';
// @ts-expect-error – reines JS-Modul ohne Typdeklarationen (scripts/verify-prod-build.mjs)
import { FORBIDDEN_MARKERS, findForbidden } from '../../scripts/verify-prod-build.mjs';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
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
const allGreen = (id = 10) => ({ [id]: (REQUIRED_JOBS as string[]).map((name) => ({ name, conclusion: 'success' })) });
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
        10: (REQUIRED_JOBS as string[]).map((n) => ({ name: n, conclusion: n === name ? conclusion : 'success' })),
      });
      for (const c of ['failure', 'skipped', 'cancelled', null]) {
        const r = evaluateGate([run()], withJob(c), target);
        expect(r.ok, `${name}: ${c}`).toBe(false);
        expect(r.reasons.join()).toContain(name);
      }
      const missing = { 10: (REQUIRED_JOBS as string[]).filter((n) => n !== name).map((n) => ({ name: n, conclusion: 'success' })) };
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
      const j2 = { 10: (REQUIRED_JOBS as string[]).map((name) => ({ name, conclusion: 'success', run_attempt: 2 })), ...allGreen(11) };
      expect(evaluateGate([done, newer({})], j2, target)).toMatchObject({ ok: true, runId: 10 });
      // Jobs des ersten Versuchs dürfen für den zweiten nicht zählen.
      const j1 = { 10: (REQUIRED_JOBS as string[]).map((name) => ({ name, conclusion: 'success', run_attempt: 1 })) };
      expect(evaluateGate([done], j1, target).ok).toBe(false);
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

  it('Pflicht-Jobs: Typprüfung/Unit/Build, Audit, E2E (WebGL), E2E (Canvas-Fallback), WebKit', () => {
    expect(REQUIRED_JOBS.length).toBe(5);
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

  it('alle Actions sind auf vollständige Commit-SHAs gepinnt (Versionstag als Kommentar)', () => {
    for (const [file, text] of [['ci.yml', ci], ['pages.yml', pages]] as [string, string][]) {
      const uses = text.split('\n').filter((l) => /^\s*(- )?uses:/.test(l));
      expect(uses.length, file).toBeGreaterThan(0);
      for (const l of uses) expect(l, `${file}: ${l}`).toMatch(/uses: [\w.-]+\/[\w.-]+@[0-9a-f]{40} # v\d+\.\d+\.\d+$/);
    }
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
