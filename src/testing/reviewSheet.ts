// Fachliche Prüfvorlage je Rezept (MA-5, M-E7, MISSIONEN_ZAHLENHEIM.md 2.4). Erzeugt aus festen Seeds eine druckbare
// HTML-Seite: Aufgabe, gerenderte Formel, erwartete Antwort, Hinweis 1, Hinweis 2, Musterlösung, Spalte „Befund“.
// Nur Werkzeug für die Abnahme durch den Game Director; nicht Teil des Spiels (src/testing, nicht im Produktionsbundle).

import katex from 'katex';
import { generateTask } from '../math/registry';
import type { MathTask } from '../math/types';
import type { MissionRecipe } from '../missions/types';

/** Aufgaben je Pooleintrag (bei zwei Einträgen 2 · 15 = 30). */
export const TASKS_PER_ENTRY = 15;
const MAX_SEEDS_PER_ENTRY = 2000;

export interface ReviewItem {
  readonly nr: number;
  readonly task: MathTask;
}

/**
 * Deterministische Auswahl: je Pooleintrag `TASKS_PER_ENTRY` verschiedene Aufgaben (Fingerprint), reihum über die
 * Varianten verteilt, damit jede Variante vorkommt. Seeds `pruefvorlage#<Rezept-ID>#<Eintrag>#<i>`.
 */
export function selectReviewTasks(recipe: MissionRecipe, perEntry = TASKS_PER_ENTRY): ReviewItem[] {
  const items: MathTask[] = [];
  const seen = new Set<string>();
  for (const [e, entry] of recipe.pool.entries()) {
    const byVariant = new Map<string, MathTask[]>();
    for (let i = 0; i < MAX_SEEDS_PER_ENTRY; i++) {
      const t = generateTask(entry.generatorId, entry.generatorLevel, `pruefvorlage#${recipe.id}#${e}#${i}`);
      if (seen.has(t.fingerprint)) continue;
      seen.add(t.fingerprint);
      const list = byVariant.get(t.variant) ?? [];
      list.push(t);
      byVariant.set(t.variant, list);
    }
    const variants = [...byVariant.keys()].sort();
    const picked: MathTask[] = [];
    for (let round = 0; picked.length < perEntry; round++) {
      let added = false;
      for (const v of variants) {
        const t = byVariant.get(v)![round];
        if (t && picked.length < perEntry) {
          picked.push(t);
          added = true;
        }
      }
      if (!added) throw new Error(`${recipe.id}: zu wenige verschiedene Aufgaben für ${entry.generatorId}`);
    }
    items.push(...picked);
  }
  return items.map((task, i) => ({ nr: i + 1, task }));
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tex = (f: string): string => katex.renderToString(f, { throwOnError: true, displayMode: false, output: 'html', strict: 'error' });
const textAndFormula = (text: string, formula: string | null): string =>
  `${esc(text)}${formula ? `<div class="f">${tex(formula)}</div>` : ''}`;

const FORM_TEXT: Record<MathTask['requiredForm'], string> = {
  integer: 'als ganze Zahl',
  fraction_reduced: 'vollständig gekürzt',
  fraction_denominator: 'mit vorgegebenem Nenner',
  any: 'beliebige wertgleiche Form',
};

/** Erwartete Antwort in Schulschreibweise samt Formforderung. */
export function expectedAnswerHtml(t: MathTask): string {
  if (t.answerType === 'single_choice') {
    const c = t.choices?.find((x) => x.id === t.expectedChoiceId);
    return c ? `Auswahl: ${c.formula ? tex(c.formula) : esc(c.text)}` : 'Auswahl: (fehlt)';
  }
  const { n, d } = t.expected;
  let f: string;
  if (t.requiredForm === 'fraction_denominator' && t.targetDenominator) {
    const z = (n * t.targetDenominator) / d;
    f = `\\frac{${z}}{${t.targetDenominator}}`;
  } else if (d === 1) {
    f = String(n);
  } else {
    f = `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}`;
  }
  return `${tex(f)}<div class="klein">${esc(FORM_TEXT[t.requiredForm])}</div>`;
}

export interface ReviewSheetOptions {
  /** Pfad zur KaTeX-CSS relativ zur HTML-Datei. */
  readonly katexCss: string;
  /** Erzeugungsdatum (ISO), wird nur angezeigt. */
  readonly date: string;
}

/** Vollständige, druckbare HTML-Seite. */
export function renderReviewSheet(recipe: MissionRecipe, items: readonly ReviewItem[], opt: ReviewSheetOptions): string {
  const rows = items
    .map(({ nr, task: t }) => {
      const choices = t.choices?.length
        ? `<ul class="klein">${t.choices.map((c) => `<li>${c.formula ? tex(c.formula) : esc(c.text)}</li>`).join('')}</ul>`
        : '';
      const solution = t.solution.map((s) => `<li>${textAndFormula(s.text, s.formula)}</li>`).join('');
      return `<tr>
  <td class="nr">${nr}<div class="klein">${esc(t.generatorId)}<br>${esc(t.variant)}<br>Niveau ${t.difficulty}<br><code>${esc(t.seed)}</code></div></td>
  <td>${textAndFormula(t.prompt, t.promptFormula)}${choices}</td>
  <td>${expectedAnswerHtml(t)}</td>
  <td>${textAndFormula(t.hint1.text, t.hint1.formula)}</td>
  <td>${textAndFormula(t.hint2.text, t.hint2.formula)}</td>
  <td><ol>${solution}</ol></td>
  <td class="befund"><div>☐ freigegeben</div><div>☐ Befund:</div></td>
</tr>`;
    })
    .join('\n');
  const pool = recipe.pool.map((e) => `${e.generatorId} (Niveau ${e.generatorLevel})`).join(', ');
  return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>Prüfvorlage ${esc(recipe.id)}</title>
<link rel="stylesheet" href="${esc(opt.katexCss)}">
<style>
  @page { size: A4 landscape; margin: 10mm; }
  body { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; font-size: 11px; color: #1b1f23; margin: 0 0 24px; }
  h1 { font-size: 18px; margin: 0 0 4px; }
  .kopf { margin: 0 0 10px; }
  .kopf p { margin: 2px 0; }
  table { width: 100%; border-collapse: collapse; table-layout: fixed; }
  th, td { border: 1px solid #6b7178; padding: 4px 6px; vertical-align: top; overflow-wrap: anywhere; }
  th { background: #ddbb65; text-align: left; }
  tr { break-inside: avoid; }
  thead { display: table-header-group; }
  col.nr { width: 9%; } col.a { width: 16%; } col.e { width: 9%; } col.h { width: 14%; } col.l { width: 24%; } col.b { width: 14%; }
  .f { margin: 3px 0; }
  .klein { font-size: 9px; color: #444; }
  ol, ul { margin: 0; padding-left: 16px; }
  li { margin-bottom: 3px; }
  .befund div { margin-bottom: 18px; }
  code { font-size: 8px; }
</style>
</head>
<body>
<div class="kopf">
  <h1>Fachliche Prüfvorlage: ${esc(recipe.title)} – Stufe ${recipe.stage} (<code>${esc(recipe.id)}</code>)</h1>
  <p>Lehrkraft: ${esc(recipe.providerId)} · Aufgabenpool: ${esc(pool)} · ${items.length} Aufgaben · erzeugt ${esc(opt.date)} (reproduzierbar über die angegebenen Seeds)</p>
  <p>Je Aufgabe „freigegeben“ ankreuzen oder einen Befund notieren. Das Rezept gilt erst nach Freigabe durch den Game Director als fachlich freigegeben (M-E7).</p>
</div>
<table>
<colgroup><col class="nr"><col class="a"><col class="e"><col class="h"><col class="h"><col class="l"><col class="b"></colgroup>
<thead><tr><th>Nr. / Herkunft</th><th>Aufgabe</th><th>Erwartete Antwort</th><th>Hinweis 1</th><th>Hinweis 2</th><th>Musterlösung</th><th>Befund</th></tr></thead>
<tbody>
${rows}
</tbody>
</table>
</body>
</html>
`;
}
