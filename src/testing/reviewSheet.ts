// Fachliche Prüfvorlage je Rezept (MA-5, M-E7, docs/mathe/MISSIONEN_ZAHLENHEIM.md 2.4). Erzeugt aus festen Seeds eine druckbare
// HTML-Seite: Aufgabe, gerenderte Formel, erwartete Antwort, Hinweis 1, Hinweis 2, Musterlösung, Spalte „Befund“.
// Nur Werkzeug für die Abnahme durch den Game Director; nicht Teil des Spiels (src/testing, nicht im Produktionsbundle).

import { einkleiden } from '../missions/szenen';
import katex from 'katex';
import { renderFigure } from '../geometry/svgRenderer';
import { generateTask } from '../math/registry';
import { formatDecimalFromRational } from '../math/formatting';
import type { MathTask, Rational, TaskFigure } from '../math/types';
import { gliedereKatex, tausenderGliederung } from '../math/generators/tausender';
import { entryMatches } from '../missions/pool';
import type { MissionRecipe } from '../missions/types';
import { gridSvg } from '../ui/taskOverlay/figure';
import { strictMode } from '../ui/taskOverlay/math';

/** Aufgaben je Prüfvorlage (M-E7); bei zwei Pooleinträgen je 15. */
export const REVIEW_TASK_TOTAL = 30;
const MAX_SEEDS_PER_ENTRY = 2000;

/**
 * Aufgaben je Pooleintrag (MB-0): `total` gleichmäßig verteilt, der Rest an die ersten Einträge in Rezeptreihenfolge
 * (zwei Einträge → 15/15, drei → 10/10/10, vier → 8/8/7/7, neun → 4/4/4/3/3/3/3/3/3).
 */
export function reviewCounts(entries: number, total = REVIEW_TASK_TOTAL): number[] {
  if (entries < 1) return [];
  const base = Math.floor(total / entries);
  return Array.from({ length: entries }, (_, i) => base + (i < total % entries ? 1 : 0));
}

export interface ReviewItem {
  readonly nr: number;
  readonly task: MathTask;
  /** Aufgabe aus einem vernetzenden Pooleintrag (E-01b, MS-1). */
  readonly vernetzend?: true;
}

/**
 * Deterministische Auswahl: insgesamt `total` verschiedene Aufgaben (Fingerprint), nach `reviewCounts` auf die
 * Pooleinträge verteilt und je Eintrag reihum über die Varianten, damit jede Variante vorkommt (bei weniger Plätzen als
 * Varianten erhält der Eintrag so viele Aufgaben, wie er Varianten hat). Seeds `pruefvorlage#<Rezept-ID>#<Eintrag>#<i>`.
 */
export function selectReviewTasks(recipe: MissionRecipe, total = REVIEW_TASK_TOTAL): ReviewItem[] {
  const items: { task: MathTask; vernetzend: boolean }[] = [];
  const seen = new Set<string>();
  const counts = reviewCounts(recipe.pool.length, total);
  for (const [e, entry] of recipe.pool.entries()) {
    const byVariant = new Map<string, MathTask[]>();
    for (let i = 0; i < MAX_SEEDS_PER_ENTRY; i++) {
      const roh = generateTask(entry.generatorId, entry.generatorLevel, `pruefvorlage#${recipe.id}#${e}#${i}`, recipe.stage);
      if (!entryMatches(entry, roh)) continue;
      const t = entry.szene === undefined ? roh : einkleiden(roh, entry.szene);
      if (t === null || seen.has(t.fingerprint)) continue;
      seen.add(t.fingerprint);
      const list = byVariant.get(t.variant) ?? [];
      list.push(t);
      byVariant.set(t.variant, list);
    }
    const variants = [...byVariant.keys()].sort();
    const perEntry = Math.max(counts[e] ?? 0, variants.length);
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
    items.push(...picked.map((task) => ({ task, vernetzend: entry.vernetzend === true })));
  }
  return items.map(({ task, vernetzend }, i) => ({ nr: i + 1, task, ...(vernetzend ? { vernetzend: true as const } : {}) }));
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tex = (f: string): string => katex.renderToString(f, { throwOnError: true, displayMode: false, output: 'html', strict: strictMode });
const textAndFormula = (text: string, formula: string | null): string =>
  `${esc(text)}${formula ? `<div class="f">${tex(formula)}</div>` : ''}`;

/**
 * Abbildung wie im Aufgabenoverlay (MB-0): Tabellen als HTML-Tabelle, Teilflächen-Raster und alle übrigen Figurarten
 * über dieselben SVG-Renderer. Nicht darstellbare Abbildungen werden sichtbar gekennzeichnet (Befund für die Prüfung).
 */
export function figureHtml(figure: TaskFigure, id: string): string {
  if (figure.kind === 'tabelle') {
    const head = figure.spalten.map((s) => `<th>${esc(s)}</th>`).join('');
    const body = figure.zeilen.map((row) => `<tr>${row.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('');
    return `<table class="abb-tabelle"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  }
  const svg = figure.kind === 'teilflaechen-raster' ? gridSvg(figure, id) : renderFigure(figure, { id })?.svg;
  return svg ? `<div class="abb">${svg}</div>` : '<p class="abb-fehler">⚠ Abbildung kann nicht dargestellt werden.</p>';
}

const FORM_TEXT: Record<MathTask['requiredForm'], string> = {
  integer: 'als ganze Zahl',
  fraction_reduced: 'vollständig gekürzt',
  fraction_denominator: 'mit vorgegebenem Nenner',
  any: 'beliebige wertgleiche Form',
};

/** Zahl als KaTeX: Dezimalschreibweise, sofern endlich, sonst Bruch. */
function zahlKatex(r: Rational): string {
  const dez = formatDecimalFromRational(r);
  return dez === null ? `${r.n < 0 ? '-' : ''}\\frac{${Math.abs(r.n)}}{${r.d}}` : dez.replace('−', '-').replace(',', '{,}');
}

/** Erwartete Antwort in Schulschreibweise samt Formforderung. */
export function expectedAnswerHtml(t: MathTask): string {
  if (t.answerType === 'single_choice') {
    const c = t.choices?.find((x) => x.id === t.expectedChoiceId);
    return c ? `Auswahl: ${c.formula ? tex(c.formula) : esc(c.text)}` : 'Auswahl: (fehlt)';
  }
  if (t.answerType === 'pair' && t.expectedPair) {
    const { form, name, x, y } = t.expectedPair;
    const [a, b] = [x, y].map((r) => zahlKatex(r));
    return tex(form === 'vektor' ? `${name} = \\begin{pmatrix} ${a} \\\\ ${b} \\end{pmatrix}` : `${name}(${a} \\mid ${b})`);
  }
  if (t.answerType === 'interval' && t.expectedInterval) {
    const { links, rechts, linksDabei, rechtsDabei } = t.expectedInterval;
    return tex(`L = \\left${linksDabei ? '[' : ']'} ${links ? zahlKatex(links) : '-\\infty'};\\, ${rechts ? zahlKatex(rechts) : '\\infty'} \\right${rechtsDabei ? ']' : '['}`);
  }
  const e = t.eingabe;
  if (t.answerType === 'mixed') {
    const { n, d } = t.expected;
    const b = Math.abs(n);
    return `${tex(`${n < 0 ? '-' : ''}${Math.floor(b / d)}\\tfrac{${b % d}}{${d}}`)}<div class="klein">als gemischte Zahl, Bruch vollständig gekürzt</div>`;
  }
  if (e?.art === 'loesungsmenge') return tex(e.wert === null ? 'L = \\{\\ \\}' : `L = \\{${zahlKatex(e.wert)}\\}`);
  if (e?.art === 'gitter') return `Punkte antippen: ${e.punkte.map((p) => tex(`(${p.x} \\mid ${p.y})`)).join(', ')}`;
  if (e?.art === 'felder') {
    const teil = (x: (typeof e.zeilen)[number][number]): string => ('feld' in x ? `<b>[${tex(gliedereKatex(zahlKatex(e.werte[x.feld]!)))}]</b>` : 'formel' in x ? tex(x.formel) : esc(x.text));
    return e.zeilen.map((z) => `<div>${z.map(teil).join(' ')}</div>`).join('');
  }
  if (e?.art === 'reihenfolge') return `Reihenfolge: ${e.zulaessig.map((r) => esc(r.replaceAll(',', ' → '))).join(' oder ')}`;
  if (e?.art === 'luecken') {
    const belegung = (zulaessig: string): string => {
      const ids = zulaessig.split(',');
      const karte = (nr: number): string => {
        const b = e.bausteine.find((x) => x.id === ids[nr])!;
        return `<b>[${b.formel ? tex(b.formel) : esc(b.text)}]</b>`;
      };
      return e.zeilen.map((z) => `<div>${z.map((x) => ('feld' in x ? karte(x.feld) : 'formel' in x ? tex(x.formel) : esc(x.text))).join(' ')}</div>`).join('');
    };
    return e.zulaessig.map(belegung).join('<div class="klein">oder</div>');
  }
  if (e?.art === 'bereich') return `${e.groesse.art === 'diskret' ? 'jede ganze Zahl' : 'jeder Wert'} von ${tex(gliedereKatex(zahlKatex(e.min)))} bis ${tex(gliedereKatex(zahlKatex(e.max)))}`;
  if (e?.art === 'gegenbeispiel') return `jede Zahl der Grundmenge, ${e.mehrAls === undefined ? 'für die beide Terme verschiedene Werte haben' : `die größer als ${e.mehrAls} ist und die Behauptung widerlegt`}, z. B. ${tex(zahlKatex(t.expected))}`;
  const { n, d } = t.expected;
  let f: string;
  if (t.requiredForm === 'fraction_denominator' && t.targetDenominator) {
    const z = (n * t.targetDenominator) / d;
    f = `\\frac{${z}}{${t.targetDenominator}}`;
  } else if (d === 1) {
    f = String(n);
  } else if (t.requiredForm === 'any') {
    f = zahlKatex(t.expected);
  } else {
    f = `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}`;
  }
  return `${tex(gliedereKatex(f))}<div class="klein">${esc(FORM_TEXT[t.requiredForm])}</div>`;
}

export interface ReviewSheetOptions {
  /** Pfad zur KaTeX-CSS relativ zur HTML-Datei. */
  readonly katexCss: string;
  /** Erzeugungsdatum (ISO), wird nur angezeigt. */
  readonly date: string;
}

/** Gemeinsame Druckgestaltung der Prüfvorlagen. */
export const REVIEW_CSS = `  @page { size: A4 landscape; margin: 10mm; }
  body { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; font-size: 11px; color: #1b1f23; margin: 0 0 24px; }
  h1 { font-size: 18px; margin: 0 0 4px; }
  .kopf { margin: 0 0 10px; }
  .kopf p { margin: 2px 0; }
  table { width: 100%; border-collapse: collapse; table-layout: fixed; }
  th, td { border: 1px solid #6b7178; padding: 4px 6px; vertical-align: top; overflow-wrap: anywhere; }
  th { background: #ddbb65; text-align: left; }
  tr { break-inside: avoid; }
  thead { display: table-header-group; }
  col.nr { width: 8%; } col.a { width: 20%; } col.e { width: 9%; } col.h { width: 13%; } col.l { width: 23%; } col.b { width: 14%; }
  .f { margin: 3px 0; }
  .klein { font-size: 9px; color: #444; }
  ol, ul { margin: 0; padding-left: 16px; }
  li { margin-bottom: 3px; }
  .befund div { margin-bottom: 18px; }
  code { font-size: 8px; }
  .abb { margin: 4px 0; }
  .abb svg { max-width: 100%; max-height: 190px; width: auto; height: auto; }
  li .abb svg { max-height: 90px; }
  .abb-tabelle { width: auto; margin: 4px 0; }
  .abb-tabelle th, .abb-tabelle td { padding: 2px 4px; }
  .abb-fehler { color: #b00020; font-weight: bold; }
`;

/** Spalten und Tabellenkopf der Prüfvorlagen. */
export const REVIEW_HEAD = `<colgroup><col class="nr"><col class="a"><col class="e"><col class="h"><col class="h"><col class="l"><col class="b"></colgroup>
<thead><tr><th>Nr. / Herkunft</th><th>Aufgabe</th><th>Erwartete Antwort</th><th>Hinweis 1</th><th>Hinweis 2</th><th>Musterlösung</th><th>Befund</th></tr></thead>`;

/** Eine Aufgabe als Tabellenzeile mit Ankreuzfeldern; `zusatz` ist fertiges HTML hinter der Herkunft. */
export function reviewRow(nr: string, roh: MathTask, zusatz = ''): string {
  const t = tausenderGliederung(roh);
  const choices = t.choices?.length
    ? `<ul class="klein">${t.choices.map((c) => `<li>${c.formula ? tex(c.formula) : esc(c.text)}${c.figure ? figureHtml(c.figure, `abb-${nr.replace(/\W/g, '-')}-${c.id}`) : ''}</li>`).join('')}</ul>`
    : t.eingabe?.art === 'reihenfolge'
      ? `<ul class="klein">${t.eingabe.schritte.map((s) => `<li>${esc(s.id)}: ${textAndFormula(s.text, s.formel ?? null)}</li>`).join('')}</ul>`
      : '';
  const luecken = t.eingabe?.art === 'luecken' ? `<div class="klein">Bausteine:</div><ul class="klein">${t.eingabe.bausteine.map((b) => `<li>${esc(b.id)}: ${b.formel ? tex(b.formel) : esc(b.text)}</li>`).join('')}</ul>` : '';
  const solution = t.solution.map((s) => `<li>${textAndFormula(s.text, s.formula)}</li>`).join('');
  return `<tr>
  <td class="nr">${esc(nr)}<div class="klein">${esc(t.generatorId)}<br>${esc(t.variant)}<br>Niveau ${t.difficulty}${zusatz}<br><code>${esc(t.seed)}</code></div></td>
  <td>${textAndFormula(t.prompt, t.promptFormula)}${t.figure ? figureHtml(t.figure, `abb-${nr.replace(/\W/g, '-')}`) : ''}${choices}${luecken}</td>
  <td>${expectedAnswerHtml(t)}</td>
  <td>${textAndFormula(t.hint1.text, t.hint1.formula)}</td>
  <td>${textAndFormula(t.hint2.text, t.hint2.formula)}</td>
  <td><ol>${solution}</ol></td>
  <td class="befund"><div>☐ freigegeben</div><div>☐ Befund:</div></td>
</tr>`;
}

/** Vollständige, druckbare HTML-Seite. */
export function renderReviewSheet(recipe: MissionRecipe, items: readonly ReviewItem[], opt: ReviewSheetOptions): string {
  const rows = items
    .map(({ nr, task, vernetzend }) => reviewRow(String(nr), task, vernetzend ? '<br><b>vernetzend</b>' : ''))
    .join('\n');
  const pool = recipe.pool
    .map(
      (e) =>
        `${e.generatorId} (Niveau ${e.generatorLevel}${e.variants ? `; nur ${e.variants.join(', ')}` : ''}${e.vernetzend ? '; vernetzend' : ''})`,
    )
    .join(', ');
  const quote = recipe.pool.some((e) => e.vernetzend)
    ? '<p>Stufe 3: Im Spiel stammt mindestens die Hälfte der Aufgaben aus vernetzenden Einträgen (2 von 3, 3 von 5, 5 von 10; E-01b). Bitte auch die Einstufung „vernetzend“ prüfen (M-E15).</p>'
    : '';
  return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>Prüfvorlage ${esc(recipe.id)}</title>
<link rel="stylesheet" href="${esc(opt.katexCss)}">
<style>
${REVIEW_CSS}</style>
</head>
<body>
<div class="kopf">
  <h1>Fachliche Prüfvorlage: ${esc(recipe.title)} – Stufe ${recipe.stage} (<code>${esc(recipe.id)}</code>)</h1>
  <p>Lehrkraft: ${esc(recipe.providerId)} · Aufgabenpool: ${esc(pool)} · ${items.length} Aufgaben · erzeugt ${esc(opt.date)} (reproduzierbar über die angegebenen Seeds)</p>
  <p>Dialogtext (Beschreibung des Auftrags): „${esc(recipe.description)}“</p>
  ${quote}
  <p>Je Aufgabe „freigegeben“ ankreuzen oder einen Befund notieren. Das Rezept gilt erst nach Freigabe durch den Game Director als fachlich freigegeben (M-E7).</p>
</div>
<table>
${REVIEW_HEAD}
<tbody>
${rows}
</tbody>
</table>
</body>
</html>
`;
}
