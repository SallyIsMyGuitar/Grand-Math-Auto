// Ergebnisjob der CI (CI-03): einziger erforderlicher Statuscheck des Rulesets und Pflicht-Job des Deployment-Gates.
// Ein übersprungener Job gilt für GitHub-Statuschecks als bestanden; dieses Skript lässt "übersprungen" daher nur
// zu, wenn die Klassifizierung ausdrücklich "docs" für einen pull_request ergeben hat.
//
// Grün ist das Ergebnis nur in genau zwei Fällen (R3):
//  - Modus "docs", Ereignis pull_request, Klassifizierung "success" und ALLE technischen Jobs "skipped";
//  - jeder andere Modus (auch leer/unbekannt = vollständig) und ALLE technischen Jobs "success".
// Alles andere (failure, cancelled, gemischt, docs auf push, fehlende Angaben) ist rot.
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** Technische Jobs (Schlüssel = Name in der Umgebungsvariable GMA_RESULT_<SCHLÜSSEL>). */
export const TECHNICAL_JOBS = {
  CHECKS: 'Typprüfung, Unit-Tests, Build',
  AUDIT: 'Abhängigkeiten (npm audit)',
  E2E: 'Browser-Tests (Playwright, Chromium)',
  E2E_CANVAS: 'Browser-Tests (Playwright, Chromium Canvas-Fallback)',
  E2E_WEBKIT: 'Browser-Tests (Playwright, WebKit)',
};

/**
 * @param {{ event?: string, mode?: string, classify?: string, jobs: Record<string, string | undefined> }} input
 *   `jobs` ordnet jedem Schlüssel aus TECHNICAL_JOBS das needs-Ergebnis zu.
 * @returns {{ ok: boolean, kind: 'docs' | 'full', reasons: string[] }}
 */
export function evaluateResult({ event, mode, classify, jobs }) {
  const reasons = [];
  const docs = mode === 'docs';
  const expected = docs ? 'skipped' : 'success';
  if (docs) {
    if (event !== 'pull_request') reasons.push(`Modus "docs" ist nur bei pull_request zulässig (Ereignis: "${event}").`);
    if (classify !== 'success') reasons.push(`Klassifizierung hat Ergebnis "${classify}" (erwartet: success).`);
  }
  for (const [key, name] of Object.entries(TECHNICAL_JOBS)) {
    const result = jobs?.[key];
    if (result !== expected) reasons.push(`"${name}": Ergebnis "${result}", erwartet "${expected}".`);
  }
  return { ok: reasons.length === 0, kind: docs ? 'docs' : 'full', reasons };
}

function main() {
  const env = process.env;
  const jobs = Object.fromEntries(Object.keys(TECHNICAL_JOBS).map((k) => [k, env[`GMA_RESULT_${k}`]]));
  const r = evaluateResult({ event: env.GMA_EVENT, mode: env.GMA_MODE, classify: env.GMA_RESULT_CLASSIFY, jobs });
  const line = r.ok
    ? r.kind === 'docs'
      ? '**Nur Dokumentation – technische Prüfungen wurden nicht ausgeführt.** Dieser PR gilt nicht als technisch geprüft.'
      : '**Vollständig geprüft:** alle technischen Pflicht-Jobs erfolgreich.'
    : `**CI-Ergebnis nicht bestanden:**\n\n${r.reasons.map((x) => `- ${x}`).join('\n')}`;
  console.log(line);
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `### CI-Ergebnis\n\n${line}\n`);
  if (!r.ok) process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
