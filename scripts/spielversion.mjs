// VB-1: Version einer Veröffentlichung nach Datum: 2026.12.25, weitere am selben Tag 2026.12.25-a, 2026.12.25-b, …
//
// Aufruf im Pages-Workflow (Umgebung: GH_TOKEN, GITHUB_REPOSITORY, GITHUB_RUN_ID, GITHUB_OUTPUT):
//   node scripts/spielversion.mjs
// Tag ist der Start des Pages-Laufs in deutscher Zeit. Gezählt werden nur erfolgreiche Läufe; abgebrochene, fehlgeschlagene
// oder nicht freigegebene verbrauchen keinen Buchstaben. Doppelte Namen sind ausgeschlossen, weil `concurrency: pages` nur
// einen Lauf zugleich zulässt.
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

/** Anzeige in lokalen Builds, CI und Tests: dort gibt es keine Veröffentlichung. */
export const ENTWICKLUNG = 'Entwicklung';
export const VERSIONSFORMAT = /^\d{4}\.\d{2}\.\d{2}(-[a-z])?$/;

const TAG = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' });

/** Kalendertag in deutscher Zeit, z. B. „2026.12.25“. */
export function tagVon(zeitpunkt) {
  const datum = new Date(zeitpunkt ?? NaN);
  if (Number.isNaN(datum.getTime())) throw new Error(`Ungültiger Startzeitpunkt: ${zeitpunkt}`);
  const teile = Object.fromEntries(TAG.formatToParts(datum).map((t) => [t.type, t.value]));
  return `${teile.year}.${teile.month}.${teile.day}`;
}

/**
 * @param {{ id: number, conclusion: string | null, run_started_at?: string }[]} laeufe Läufe von pages.yml, neueste zuerst
 * @param {number} laufId der Lauf, der gerade veröffentlicht
 */
export function versionFuer(laeufe, laufId) {
  const lauf = laeufe.find((l) => l.id === laufId);
  if (!lauf) throw new Error(`Pages-Lauf ${laufId} nicht gefunden.`);
  const tag = tagVon(lauf.run_started_at);
  const vorher = laeufe.filter((l) => l.id !== laufId && l.conclusion === 'success' && tagVon(l.run_started_at) === tag).length;
  if (vorher > 26) throw new Error(`Mehr als 27 Veröffentlichungen am ${tag}: kein Buchstabe mehr frei.`);
  return vorher === 0 ? tag : `${tag}-${String.fromCharCode(96 + vorher)}`;
}

/** Version für den Build aus der Umgebungsvariable GMA_VERSION; ein falsches Format bricht den Build ab. */
export function buildVersion(wert) {
  if (!wert) return ENTWICKLUNG;
  if (!VERSIONSFORMAT.test(wert)) throw new Error(`GMA_VERSION „${wert}“ entspricht nicht JJJJ.MM.TT oder JJJJ.MM.TT-a.`);
  return wert;
}

function main() {
  const { GITHUB_REPOSITORY: repo, GITHUB_RUN_ID: laufId, GITHUB_OUTPUT: ausgabe } = process.env;
  if (!repo || !laufId) throw new Error('GITHUB_REPOSITORY und GITHUB_RUN_ID müssen gesetzt sein.');
  const antwort = execFileSync('gh', ['api', `repos/${repo}/actions/workflows/pages.yml/runs?per_page=100`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const version = versionFuer(JSON.parse(antwort).workflow_runs, Number(laufId));
  console.log(`Version dieser Veröffentlichung: ${version}`);
  if (ausgabe) appendFileSync(ausgabe, `version=${version}\n`);
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) main();
