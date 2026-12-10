// Deployment-Gate für den manuellen Pages-Workflow.
// Prüft, dass EXAKT der zu veröffentlichende Commit alle erforderlichen CI-Jobs bestanden hat.
//
// Aufruf im Workflow (Umgebung: GH_TOKEN, GITHUB_REPOSITORY, GITHUB_SHA):
//   node scripts/ci-gate.mjs
// Die Auswertung (evaluateGate) ist reine Logik und wird in tests/unit/ci-gate.test.ts getestet.
import { execFileSync } from 'node:child_process';

/**
 * Pflicht-Jobs des Workflows ci.yml (Namen müssen mit den `name:` in ci.yml übereinstimmen).
 * Jeder dieser Jobs muss im jüngsten Lauf status "completed" UND conclusion "success" haben; fehlend, übersprungen, abgebrochen
 * oder fehlgeschlagen verhindert die Veröffentlichung.
 */
export const REQUIRED_JOBS = [
  'Typprüfung, Unit-Tests, Build',
  'Abhängigkeiten (npm audit)',
  'Browser-Tests (Playwright, Chromium)',
  'Browser-Tests (Playwright, Chromium Canvas-Fallback)',
  'Browser-Tests (Playwright, WebKit)',
  // Ergebnisjob (CI-03/CI-07): auf main immer im Modus „vollständig“, also nur bei erfolgreichen technischen Jobs grün.
  'CI-Ergebnis',
];

const isPositiveInt = (n) => Number.isInteger(n) && n > 0;
const time = (r) => Date.parse(r.run_started_at ?? '');

/**
 * @param {{ id: number, head_sha: string, head_branch: string | null, event: string, status: string, conclusion: string | null,
 *   run_started_at?: string, run_attempt?: number }[]} runs
 *   Alle Workflow-Läufe von ci.yml für den SHA (jeder Status, nicht nur erfolgreiche)
 * @param {Record<number, { total_count: number, jobs: { id: number, run_id: number, run_attempt: number, head_sha: string,
 *   name: string, status: string, conclusion: string | null }[] }>} jobsByRun
 *   Vollständige Jobliste (alle Seiten) des Ausführungsversuchs `run_attempt` des jeweiligen Laufs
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
  // Ohne gültige Versuchsnummer ist der Ausführungsversuch nicht bestimmbar → blockieren (Unsicherheit = keine Veröffentlichung).
  if (candidates.some((r) => !isPositiveInt(r.run_attempt))) {
    return { ok: false, reasons: ['Ausführungsversuch eines CI-Laufs nicht bestimmbar (run_attempt fehlt oder ist keine positive ganze Zahl).'] };
  }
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

  const data = jobsByRun[latest.id];
  if (!data) reasons.push(`Jobs des CI-Laufs ${latest.id} (Versuch ${latest.run_attempt}) konnten nicht ermittelt werden.`);
  else {
    const { jobs, total_count: total } = data;
    if (!Array.isArray(jobs) || !isPositiveInt(total) || jobs.length !== total) {
      reasons.push(`Jobliste des CI-Laufs ${latest.id} unvollständig oder widersprüchlich (${Array.isArray(jobs) ? jobs.length : '?'} Jobs gelesen, total_count ${total}).`);
    } else {
      const ids = new Set();
      for (const j of jobs) {
        if (!isPositiveInt(j.id)) reasons.push(`Job "${j.name}" hat keine gültige ID.`);
        else if (ids.has(j.id)) reasons.push(`Job-ID ${j.id} kommt doppelt vor.`);
        else ids.add(j.id);
        if (!isPositiveInt(j.run_attempt)) reasons.push(`Job "${j.name}" hat keine gültige Versuchsnummer (run_attempt).`);
        else if (j.run_attempt !== latest.run_attempt) reasons.push(`Job "${j.name}" gehört zu Versuch ${j.run_attempt}, erwartet ${latest.run_attempt}.`);
        if (j.run_id !== latest.id) reasons.push(`Job "${j.name}" gehört zu Lauf ${j.run_id}, erwartet ${latest.id}.`);
        if (j.head_sha !== target.sha) reasons.push(`Job "${j.name}" gehört zu Commit ${j.head_sha}, erwartet ${target.sha}.`);
      }
      for (const name of required) {
        const matching = jobs.filter((j) => j.name === name);
        if (matching.length === 0) reasons.push(`Pflicht-Job "${name}" fehlt im CI-Lauf ${latest.id}.`);
        if (matching.length > 1) reasons.push(`Pflicht-Job "${name}" ist nicht eindeutig (${matching.length} Treffer).`);
        for (const job of matching) {
          // Beide Bedingungen gleichzeitig: nur "completed" + "success" zählt; fehlende oder widersprüchliche Angaben blockieren.
          if (job.status !== 'completed' || job.conclusion !== 'success') {
            reasons.push(`Pflicht-Job "${name}" hat Status "${job.status}" und Ergebnis "${job.conclusion}" (erwartet: completed und success).`);
          }
        }
      }
    }
  }
  return { ok: reasons.length === 0, reasons, runId: latest.id };
}

function gh(path) {
  return JSON.parse(execFileSync('gh', ['api', '-H', 'Accept: application/vnd.github+json', path], { encoding: 'utf8' }));
}

/**
 * Liest ALLE Jobs eines Ausführungsversuchs über den versuchsspezifischen Endpunkt
 * `GET /repos/{owner}/{repo}/actions/runs/{run_id}/attempts/{attempt_number}/jobs` (per_page ≤ 100, page).
 * Antwort: { total_count, jobs }. Jede Unstimmigkeit (Fehler, leere Folgeseite, zu viele/zu wenige Jobs) wirft.
 * @param {(path: string) => any} api
 */
export function fetchAttemptJobs(api, repo, runId, attempt) {
  const jobs = [];
  let total;
  for (let page = 1; page <= 10; page++) {
    const res = api(`repos/${repo}/actions/runs/${runId}/attempts/${attempt}/jobs?per_page=100&page=${page}`);
    if (!Array.isArray(res?.jobs) || !isPositiveInt(res.total_count) && res.total_count !== 0) throw new Error(`Ungültige Job-Antwort für Lauf ${runId}, Versuch ${attempt}.`);
    if (total !== undefined && res.total_count !== total) throw new Error(`total_count änderte sich während des Lesens (${total} → ${res.total_count}).`);
    total = res.total_count;
    jobs.push(...res.jobs);
    if (jobs.length >= total) break;
    if (res.jobs.length === 0) throw new Error(`Jobliste unvollständig (${jobs.length} von ${total}).`);
  }
  if (jobs.length !== total) throw new Error(`Jobliste unvollständig oder zu groß (${jobs.length} von ${total}).`);
  return { total_count: total, jobs };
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
    if (r.head_sha === sha && isPositiveInt(r.run_attempt)) jobsByRun[r.id] = fetchAttemptJobs(gh, repo, r.id, r.run_attempt);
  }
  const result = evaluateGate(runs, jobsByRun, { sha, branch });
  if (!result.ok) {
    console.error(`Deployment-Gate NICHT bestanden für ${sha}:\n- ${result.reasons.join('\n- ')}`);
    process.exit(1);
  }
  console.log(`Deployment-Gate bestanden: Commit ${sha}, CI-Lauf ${result.runId}, Jobs: ${REQUIRED_JOBS.join('; ')}.`);
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) main();
