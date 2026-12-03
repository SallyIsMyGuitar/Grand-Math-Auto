// Deployment-Gate für den manuellen Pages-Workflow.
// Prüft, dass EXAKT der zu veröffentlichende Commit alle erforderlichen CI-Jobs bestanden hat.
//
// Aufruf im Workflow (Umgebung: GH_TOKEN, GITHUB_REPOSITORY, GITHUB_SHA):
//   node scripts/ci-gate.mjs
// Die Auswertung (evaluateGate) ist reine Logik und wird in tests/unit/ci-gate.test.ts getestet.
import { execFileSync } from 'node:child_process';

/** Pflicht-Jobs des Workflows ci.yml (Namen müssen mit den `name:` in ci.yml übereinstimmen). */
export const REQUIRED_JOBS = [
  'Typprüfung, Unit-Tests, Build',
  'Browser-Tests (Playwright, Chromium)',
  'Browser-Tests (Playwright, Chromium Canvas-Fallback)',
];

/**
 * @param {{ id: number, head_sha: string, head_branch: string | null, event: string, status: string, conclusion: string | null }[]} runs
 *   Workflow-Läufe von ci.yml (alle, nicht nur erfolgreiche)
 * @param {Record<number, { name: string, conclusion: string | null }[]>} jobsByRun
 * @param {{ sha: string, branch: string, required?: string[] }} target
 * @returns {{ ok: boolean, reasons: string[], runId?: number }}
 */
export function evaluateGate(runs, jobsByRun, target) {
  const required = target.required ?? REQUIRED_JOBS;
  const reasons = [];
  // Nur Läufe für exakt diesen Commit auf dem freigegebenen Zweig (kein Pull-Request-Lauf eines Fremdzweigs).
  const candidates = runs.filter(
    (r) => r.head_sha === target.sha && r.head_branch === target.branch && r.event === 'push' && r.status === 'completed',
  );
  if (candidates.length === 0) {
    return { ok: false, reasons: [`Kein abgeschlossener CI-Lauf (push auf ${target.branch}) für Commit ${target.sha} gefunden.`] };
  }
  // Der jüngste Lauf entscheidet (Re-Runs); ein früher grüner Lauf neben einem späteren roten zählt nicht.
  const latest = [...candidates].sort((a, b) => b.id - a.id)[0];
  if (latest.conclusion !== 'success') reasons.push(`CI-Lauf ${latest.id} endete mit "${latest.conclusion}".`);
  const jobs = jobsByRun[latest.id] ?? [];
  for (const name of required) {
    const job = jobs.find((j) => j.name === name);
    if (!job) reasons.push(`Pflicht-Job "${name}" fehlt im CI-Lauf ${latest.id}.`);
    else if (job.conclusion !== 'success') reasons.push(`Pflicht-Job "${name}" ist "${job.conclusion}" (erwartet: success).`);
  }
  return { ok: reasons.length === 0, reasons, runId: latest.id };
}

function gh(path) {
  return JSON.parse(execFileSync('gh', ['api', '-H', 'Accept: application/vnd.github+json', path], { encoding: 'utf8' }));
}

function main() {
  const repo = process.env.GITHUB_REPOSITORY;
  const sha = process.env.GITHUB_SHA;
  const branch = process.env.GMA_RELEASE_BRANCH ?? 'main';
  if (!repo || !sha) throw new Error('GITHUB_REPOSITORY und GITHUB_SHA müssen gesetzt sein.');

  const { workflow_runs: runs } = gh(`repos/${repo}/actions/workflows/ci.yml/runs?head_sha=${sha}&per_page=100`);
  const jobsByRun = {};
  for (const r of runs) {
    if (r.head_sha === sha) jobsByRun[r.id] = gh(`repos/${repo}/actions/runs/${r.id}/jobs?per_page=100`).jobs;
  }
  const result = evaluateGate(runs, jobsByRun, { sha, branch });
  if (!result.ok) {
    console.error(`Deployment-Gate NICHT bestanden für ${sha}:\n- ${result.reasons.join('\n- ')}`);
    process.exit(1);
  }
  console.log(`Deployment-Gate bestanden: Commit ${sha}, CI-Lauf ${result.runId}, Jobs: ${REQUIRED_JOBS.join('; ')}.`);
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) main();
