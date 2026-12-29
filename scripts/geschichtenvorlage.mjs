// QM-D1: erzeugt die Prüfvorlage aller Spezialmissionen und Geschichten mit ihren Kernaufgaben aus dem Quelltext.
// Aufruf: node scripts/geschichtenvorlage.mjs <zieldatei>
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
if (!process.argv[2]) throw new Error('Zieldatei fehlt: node scripts/geschichtenvorlage.mjs <zieldatei>');
const ziel = resolve(process.argv[2]);
const server = await createServer({ root, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });

const zeile = (z) => (z.formula ? `${z.text} $${z.formula}$` : z.text);
const wert = (r) => (r.d === 1 ? String(r.n) : `${r.n}/${r.d}`);
function antwort(t) {
  if (t.answerType === 'single_choice') return t.choices.find((c) => c.id === t.expectedChoiceId).text;
  if (t.eingabe?.art === 'felder') return t.eingabe.werte.map(wert).join('; ');
  if (t.expectedPair) return `(${wert(t.expectedPair.x)} | ${wert(t.expectedPair.y)})`;
  return t.expected ? wert(t.expected) : 'siehe Musterlösung';
}

try {
  const { ALLE_SPEZIALMISSIONEN } = await server.ssrLoadModule('/src/spielverdrahtung.ts');
  const { KERNAUFGABEN, kernaufgabe } = await server.ssrLoadModule('/src/missions/kernaufgaben/index.ts');
  const { szenenZeilen } = await server.ssrLoadModule('/src/missions/spezial.ts');
  const { getTeacher } = await server.ssrLoadModule('/src/characters/index.ts');
  const reden = (s) => szenenZeilen(s).map((g) => `   ${g.sprecher}: „${g.text}“`);
  const out = [
    '# Prüfvorlage: Spezialmissionen und Geschichten mit Kernaufgaben (QM-D1)',
    '',
    '**Status:** technisch geprüft, von KI-Agenten unabhängig nachgerechnet, **fachlich freigegeben** durch den Game Director am 28.12.2026 (Entscheidung QM-F1). Spätere Änderungen brauchen eine neue Freigabe.',
    '',
    `Erzeugt mit \`node scripts/geschichtenvorlage.mjs <zieldatei>\`; maßgeblich ist der Code. ${ALLE_SPEZIALMISSIONEN.length} Missionen, ${Object.keys(KERNAUFGABEN).length} Kernaufgaben.`,
    '',
  ];
  let abschnitt = '';
  for (const m of ALLE_SPEZIALMISSIONEN) {
    const welt = /^(termstadt|achsenburg|wurzelburg)-/.exec(m.lehrkraft)?.[1] ?? 'zahlenheim';
    const kopf = welt[0].toUpperCase() + welt.slice(1) + (m.geschichte ? ' – weitere Geschichten' : '');
    if (kopf !== abschnitt) {
      abschnitt = kopf;
      out.push(`## ${kopf}`, '');
    }
    out.push(`### ${getTeacher(m.lehrkraft).displayName}: „${m.titel}“`, '', `**Einleitung:** ${m.einleitung}`, '');
    m.schritte.forEach((s, i) => {
      const pool = s.aufgaben?.pool ?? [];
      const familien = [...new Set(pool.filter((e) => !e.kern).map((e) => e.generatorId))];
      const kerne = pool.filter((e) => e.kern);
      const n = (s.aufgaben?.anzahl ?? 0) - kerne.length;
      const uebung = n > 0 ? ` – ${n} ${n > 1 ? 'Übungsaufgaben' : 'Übungsaufgabe'} aus ${familien.join(', ')}` : '';
      out.push(`${i + 1}. ${s.auftrag} (${s.zielName})${uebung}`, ...reden(s.abholGespraech), ...reden(s.gespraech));
      for (const e of kerne) {
        const t = kernaufgabe(e.kern, 'vorlage');
        const formel = t.promptFormula ? ` $${t.promptFormula}$` : '';
        out.push(`   - **Kernaufgabe \`${e.kern}\`:** ${t.prompt}${formel}${t.figure ? ' *(mit Abbildung)*' : ''}`);
        if (t.answerType === 'single_choice') out.push(`     - Auswahl: ${t.choices.map((c) => c.text).join(' / ')}`);
        out.push(`     - **Antwort:** ${antwort(t)}`, `     - Hinweis 1: ${zeile(t.hint1)}`, `     - Hinweis 2: ${zeile(t.hint2)}`);
        out.push(`     - Musterlösung: ${t.solution.map(zeile).join(' · ')}`);
      }
    });
    out.push('', `**Finale:** ${szenenZeilen(m.finale).map((g) => g.text).join(' ')}`, '', `**Abschluss:** ${m.abschluss}`, '', `**Rückblick:** ${m.rueckblick ?? '–'}`, '');
  }
  writeFileSync(ziel, `${out.join('\n').trimEnd()}\n`);
  console.log(ziel);
} finally {
  await server.close();
}
