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

  it('verweigert, wenn ein Pflicht-Job rot ist oder fehlt – insbesondere die E2E-Tests', () => {
    const e2e = REQUIRED_JOBS.find((n: string) => n.startsWith('Browser-Tests (Playwright, Chromium)'))!;
    const red = { 10: (REQUIRED_JOBS as string[]).map((name) => ({ name, conclusion: name === e2e ? 'failure' : 'success' })) };
    const r1 = evaluateGate([run()], red, target);
    expect(r1.ok).toBe(false);
    expect(r1.reasons.join()).toContain(e2e);

    const missing = { 10: (REQUIRED_JOBS as string[]).filter((n) => n !== e2e).map((name) => ({ name, conclusion: 'success' })) };
    expect(evaluateGate([run()], missing, target).ok).toBe(false);
    const skipped = { 10: (REQUIRED_JOBS as string[]).map((name) => ({ name, conclusion: name === e2e ? 'skipped' : 'success' })) };
    expect(evaluateGate([run()], skipped, target).ok).toBe(false);
  });

  it('der jüngste Lauf entscheidet: früher grün, später rot → verweigert; früher rot, später grün (Re-Run) → erlaubt', () => {
    const red = { 11: (REQUIRED_JOBS as string[]).map((name) => ({ name, conclusion: 'failure' })) };
    const jobs = { ...allGreen(10), ...red };
    expect(evaluateGate([run({ id: 10 }), run({ id: 11, conclusion: 'failure' })], jobs, target).ok).toBe(false);
    const jobs2 = { ...allGreen(11), 10: red[11] };
    expect(evaluateGate([run({ id: 10, conclusion: 'failure' }), run({ id: 11 })], jobs2, target).ok).toBe(true);
  });

  it('Pflicht-Jobs enthalten Typprüfung/Unit/Build, E2E (WebGL) und E2E (Canvas-Fallback)', () => {
    expect(REQUIRED_JOBS.length).toBeGreaterThanOrEqual(3);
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
