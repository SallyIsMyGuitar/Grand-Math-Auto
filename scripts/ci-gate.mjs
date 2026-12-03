// Deployment-Gate für den manuellen Pages-Workflow.
// Prüft, dass EXAKT der zu veröffentlichende Commit alle erforderlichen CI-Jobs bestanden hat.
//
// Aufruf im Workflow (Umgebung: GH_TOKEN, GITHUB_REPOSITORY, GITHUB_SHA):
//   node scripts/ci-gate.mjs
// Die Auswertung (evaluateGate) ist reine Logik und wird in tests/unit/ci-gate.test.ts getestet.
import { execFileSync } from 'node:child_process';

/**
 * Pflicht-Jobs des Workflows ci.yml (Namen müssen mit den `name:` in ci.yml übereinstimmen).
 * Jeder dieser Jobs muss im jüngsten Lauf mit "success" enden; fehlend, übersprungen, abgebrochen
 * oder fehlgeschlagen verhindert die Veröffentlichung.
 */
export const REQUIRED_JOBS = [
  'Typprüfung, Unit-Tests, Build',
  'Abhängigkeiten (npm audit)',
  'Browser-Tests (Playwright, Chromium)',
  'Browser-Tests (Playwright, Chromium Canvas-Fallback)',
  'Browser-Tests (Playwright, WebKit)',
];

const time = (r) => Date.parse(r.run_started_at ?? '');

/**
 * @param {{ id: number, head_sha: string, head_branch: string | null, event: string, status: string, conclusion: string | null,
 *   run_started_at?: string, run_attempt?: number }[]} runs
 *   Alle Workflow-Läufe von ci.yml für den SHA (jeder Status, nicht nur erfolgreiche)
 * @param {Record<number, { name: string, conclusion: string | null, run_attempt?: number }[]>} jobsByRun
 *   Jobs des jeweils letzten Ausführungsversuchs eines Laufs
 * @param {{ sha: string, branch: string, required?: string[] }} target
 * @returns {{ ok: boolean, reasons: string[], runId?: number }}
 */
export function evaluateGate(runs, jobsByRun, target) {
  const required = target.required ?? REQUIRED_JOBS;
  // Erst den jüngsten passenden Lauf bestimmen (exakter SHA, freigegebener Zweig, Push-Ereignis) – und zwar
  // über ALLE Status: ein neuerer ausstehender/laufender/fehlgeschlagener Lauf darf nicht von einem älteren
  // grünen ersetzt werden.
  const candidates = runs.filter((r) => r.head_sha === target.sha && r.head_branch === target.branch && r.event === 'push');
  if (candidates.length === 0) {
    return { ok: false, reasons: [`Kein CI-Lauf (push auf ${target.branch}) für Commit ${target.sha} gefunden.`] };
  }
  // Ein erneuter Versuch (Re-Run) behält die Lauf-ID, aktualisiert aber run_started_at; neue Läufe haben höhere IDs.
  // Ohne gültigen Startzeitpunkt ist die Reihenfolge nicht bestimmbar → blockieren.
  if (candidates.some((r) => Number.isNaN(time(r)))) {
    return { ok: false, reasons: ['Reihenfolge der CI-Läufe nicht bestimmbar (run_started_at fehlt oder ist ungültig).'] };
  }
  const sorted = [...candidates].sort((a, b) => time(b) - time(a) || b.id - a.id);
  const latest = sorted[0];
  if (sorted[1] && time(sorted[1]) === time(latest) && sorted[1].id !== latest.id) {
    return { ok: false, reasons: [`Jüngster CI-Lauf nicht eindeutig (${latest.id} und ${sorted[1].id} starteten gleichzeitig).`] };
  }
  const reasons = [];
  if (latest.status !== 'completed') reasons.push(`Jüngster CI-Lauf ${latest.id} ist noch nicht abgeschlossen (Status "${latest.status}").`);
  else if (latest.conclusion !== 'success') reasons.push(`Jüngster CI-Lauf ${latest.id} endete mit "${latest.conclusion}".`);

  const jobs = jobsByRun[latest.id];
  if (!jobs) reasons.push(`Jobs des CI-Laufs ${latest.id} konnten nicht ermittelt werden.`);
  else {
    // Jobs eines früheren Ausführungsversuchs dürfen nicht für den aktuellen zählen.
    const stale = latest.run_attempt !== undefined && jobs.some((j) => j.run_attempt !== undefined && j.run_attempt !== latest.run_attempt);
    if (stale) reasons.push(`Jobs gehören nicht zum aktuellen Ausführungsversuch ${latest.run_attempt} des CI-Laufs ${latest.id}.`);
    for (const name of required) {
      const matching = jobs.filter((j) => j.name === name);
      if (matching.length === 0) reasons.push(`Pflicht-Job "${name}" fehlt im CI-Lauf ${latest.id}.`);
      for (const job of matching) {
        if (job.conclusion !== 'success') reasons.push(`Pflicht-Job "${name}" ist "${job.conclusion}" (erwartet: success).`);
      }
    }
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

  const { workflow_runs: runs, total_count: total } = gh(`repos/${repo}/actions/workflows/ci.yml/runs?head_sha=${sha}&per_page=100`);
  // Unvollständige Antwort (mehr als eine Seite): Reihenfolge nicht verlässlich bestimmbar → blockieren.
  if (typeof total !== 'number' || total > runs.length) throw new Error(`CI-Läufe unvollständig ermittelt (${runs.length} von ${total}).`);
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
