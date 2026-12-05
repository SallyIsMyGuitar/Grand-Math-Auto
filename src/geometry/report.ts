// Beispielvorschau / Abnahmebericht P2.2.3 (nicht Teil des Produktionsspiels).
//
// Erzeugt aus dem tatsächlichen Generator- und Rendererstand eine eigenständige HTML-Seite
// (ohne Skripte, ohne externe Ressourcen): 27 Beispielaufgaben (9 Familien × 3 Stufen) und
// Spezialbeispiele. Die Seite wird von tests/unit/geometry-report.test.ts erzeugt bzw. gegen
// die eingecheckte Fassung geprüft (docs/abnahme/P2.2.3-geometrie-vorschau.html).

import type { MathTask } from '../math/types';
import { generators, generateTask } from '../math/registry';
import { renderFigure } from './svgRenderer';

export const GEO_FAMILIEN = [
  'M05-GEO-01',
  'M05-GEO-02',
  'M05-GEO-03',
  'M06-GEO-01',
  'M06-GEO-02',
  'M06-GEO-03',
  'M06-GEO-04',
  'M06-GEO-05',
  'M06-GEO-06',
] as const;

const TITEL: Record<string, string> = {
  'M05-GEO-01': 'Umfang',
  'M05-GEO-02': 'Flächeninhalt von Rechteck und Quadrat',
  'M05-GEO-03': 'Zusammengesetzte Figuren und Flächeneinheiten',
  'M06-GEO-01': 'Flächeninhalt des Dreiecks',
  'M06-GEO-02': 'Flächeninhalt des Parallelogramms',
  'M06-GEO-03': 'Flächeninhalt des Trapezes',
  'M06-GEO-04': 'Drachenviereck und Raute',
  'M06-GEO-05': 'Zusammengesetzte Flächen',
  'M06-GEO-06': 'Oberflächeninhalt von Würfel und Quader',
};

interface Spezial {
  readonly name: string;
  readonly beschreibung: string;
  readonly generatorId: string;
  readonly level: 1 | 2 | 3;
  readonly variante: string;
  /** Optionale zusätzliche Bedingung an die Aufgabe. */
  readonly bedingung?: (t: MathTask) => boolean;
  /** Fester Seed (Review-Regressionsexemplare); die Variante wird dann nur geprüft. */
  readonly festerSeed?: string;
}

export const SPEZIALBEISPIELE: readonly Spezial[] = [
  { name: 'rechter-winkel', beschreibung: 'Rechter Winkel als Winkelbogen mit Punkt (rechtwinkliges Dreieck)', generatorId: 'M06-GEO-01', level: 1, variante: 'flaeche-rechtwinklig' },
  { name: 'hoehe-ausserhalb', beschreibung: 'Außen liegende Höhe mit gepunkteter Verlängerung der Grundseite', generatorId: 'M06-GEO-01', level: 3, variante: 'hoehe-ausserhalb' },
  { name: 'parallelogramm-zwei-paare', beschreibung: 'Parallelogramm mit zwei Seiten-Höhen-Paaren (h_b gesucht)', generatorId: 'M06-GEO-02', level: 3, variante: 'zweites-paar' },
  { name: 'trapez', beschreibung: 'Trapez mit Höhe', generatorId: 'M06-GEO-03', level: 1, variante: 'flaeche-trapez' },
  { name: 'drachenviereck', beschreibung: 'Drachenviereck mit Diagonalen', generatorId: 'M06-GEO-04', level: 1, variante: 'flaeche-drachenviereck' },
  { name: 'raute', beschreibung: 'Raute mit Diagonalen', generatorId: 'M06-GEO-04', level: 1, variante: 'flaeche-raute' },
  { name: 'aussparung', beschreibung: 'Rechteck mit dreieckiger Aussparung', generatorId: 'M06-GEO-05', level: 3, variante: 'aussparung-dreieck' },
  { name: 'wuerfel-schraegbild', beschreibung: 'Schrägbild eines Würfels', generatorId: 'M06-GEO-06', level: 1, variante: 'wuerfel-schraegbild' },
  { name: 'quader-schraegbild', beschreibung: 'Schrägbild eines Quaders (verdeckte Kanten gestrichelt)', generatorId: 'M06-GEO-06', level: 1, variante: 'quader-schraegbild' },
  { name: 'wuerfelnetz', beschreibung: 'Würfelnetz', generatorId: 'M06-GEO-06', level: 2, variante: 'netz-wuerfel' },
  { name: 'quadernetz', beschreibung: 'Quadernetz', generatorId: 'M06-GEO-06', level: 2, variante: 'netz-quader' },
  { name: 'review-l-figur', beschreibung: 'Review P2.2.3.1 (K01): L-Figur, Umfang – „Alle benachbarten Seiten … senkrecht“', generatorId: 'M05-GEO-01', level: 3, variante: 'l-form-umfang', festerSeed: 'review-0' },
  { name: 'review-raster', beschreibung: 'Review P2.2.3.1 (K02): sichtbares Einheitsflächenraster', generatorId: 'M05-GEO-03', level: 1, variante: 'quadrate-zaehlen', festerSeed: 'review-0' },
  { name: 'review-drehung', beschreibung: 'Review P2.2.3.1 (K04): gedrehte zusammengesetzte Figur mit Teilflächen A₁, A₂, A₃', generatorId: 'M06-GEO-05', level: 3, variante: 'drei-teilfiguren', festerSeed: 'review-3' },
  { name: 'review-quadernetz', beschreibung: 'Review P2.2.3.1 (K03): Quadernetz mit geprüfter Flächenzuordnung', generatorId: 'M06-GEO-06', level: 2, variante: 'netz-quader', festerSeed: 'review-2' },
];

export function beispielSeed(generatorId: string, level: number): string {
  return `beispiel-${generatorId}-L${level}`;
}

/** Erster Seed `spezial-<name>-<i>`, dessen Aufgabe die gewünschte Variante hat. */
export function spezialSeed(s: Spezial): string {
  if (s.festerSeed !== undefined) {
    if (generateTask(s.generatorId, s.level, s.festerSeed).variant !== s.variante) {
      throw new Error(`Fester Seed ${s.festerSeed} liefert nicht die Variante ${s.variante}`);
    }
    return s.festerSeed;
  }
  for (let i = 0; i < 5000; i++) {
    const seed = `spezial-${s.name}-${i}`;
    const t = generateTask(s.generatorId, s.level, seed);
    if (t.variant === s.variante && (s.bedingung === undefined || s.bedingung(t))) {
      return seed;
    }
  }
  throw new Error(`Kein Seed für Spezialbeispiel ${s.name}`);
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function aufgabeHtml(titel: string, seed: string, t: MathTask, index: number): string {
  const r = t.figure !== null ? renderFigure(t.figure, { id: `f${index}` }) : null;
  const schritte = t.solution
    .map((s) => `<li>${esc(s.text)}${s.formula !== null ? `<br><code>${esc(s.formula)}</code>` : ''}</li>`)
    .join('');
  return `<section class="aufgabe" id="b${index}">
<h3>${esc(titel)}</h3>
<p class="meta">Generator ${esc(t.generatorId)} · Stufe ${t.difficulty} · Variante <code>${esc(t.variant)}</code> · Seed <code>${esc(seed)}</code> · Fingerprint <code>${esc(t.fingerprint)}</code></p>
<p class="prompt">${esc(t.prompt)}</p>
${t.promptFormula !== null ? `<p class="prompt"><code>${esc(t.promptFormula)}</code></p>` : ''}
${r !== null ? `<div class="abb">${r.svg}</div>` : '<p class="meta">(ohne Abbildung)</p>'}
<p class="meta">Antworttyp: ${esc(t.answerType)} (${esc(t.requiredForm)}) · Zieleinheit: <code>${esc(String(t.params['ziel'] ?? '–'))}</code></p>
<details><summary>Hinweise und Musterlösung</summary>
<p><b>Hinweis 1:</b> ${esc(t.hint1.text)}${t.hint1.formula !== null ? ` <code>${esc(t.hint1.formula)}</code>` : ''}</p>
<p><b>Hinweis 2:</b> ${esc(t.hint2.text)}</p>
<ol>${schritte}</ol>
<p><b>Erwartete Antwort:</b> <code>${esc(JSON.stringify(t.expected))}</code></p>
</details>
</section>`;
}

export function baueAbnahmebericht(version: string): string {
  const teile: string[] = [];
  let index = 0;
  for (const id of GEO_FAMILIEN) {
    teile.push(`<h2>${esc(id)} – ${esc(TITEL[id] as string)}</h2>`);
    for (const level of [1, 2, 3] as const) {
      const seed = beispielSeed(id, level);
      const t = generateTask(id, level, seed);
      teile.push(aufgabeHtml(`${id}, Stufe ${level}`, seed, t, index++));
    }
  }
  teile.push('<h2>Spezialbeispiele</h2>');
  for (const s of SPEZIALBEISPIELE) {
    const seed = spezialSeed(s);
    const t = generateTask(s.generatorId, s.level, seed);
    teile.push(aufgabeHtml(s.beschreibung, seed, t, index++));
  }
  const anzahl = generators.filter((g) => (GEO_FAMILIEN as readonly string[]).includes(g.generatorId)).length;
  return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Grand Math Auto – P2.2.3 Geometrie: Beispielvorschau (${esc(version)})</title>
<style>
body{font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;max-width:900px;margin:0 auto;padding:16px;color:#111827;line-height:1.45}
h1{font-size:1.5rem}h2{margin-top:2.2rem;border-bottom:2px solid #1f2937;padding-bottom:4px}h3{margin:0 0 4px}
.aufgabe{border:1px solid #cbd5e1;border-radius:8px;padding:12px 14px;margin:14px 0;break-inside:avoid}
.meta{font-size:.82rem;color:#4b5563;margin:2px 0}.prompt{margin:6px 0}
.abb{margin:8px 0;text-align:center}.abb svg{background:#fff;max-width:100%;height:auto}
code{font-size:.85rem;background:#f3f4f6;padding:1px 4px;border-radius:3px;word-break:break-word}
.hinweis{background:#fff7ed;border:1px solid #fdba74;border-radius:8px;padding:10px 14px}
</style>
</head>
<body>
<h1>P2.2.3 Geometrie und SVG-Abbildungen – Beispielvorschau</h1>
<p class="hinweis"><b>Stand ${esc(version)}.</b> Vorschau zur fachlichen Abnahme durch den Game Director. P2.2.3 ist <b>nicht freigegeben</b>: Die unabhängige Prüfung und die fachliche Abnahme stehen aus. Die Abbildungen sind nicht in das Spiel eingebunden; diese Seite ist nicht Teil des Produktionsbuilds. Alle Inhalte wurden aus dem aktuellen Code erzeugt (${anzahl} Generatorfamilien, 27 Beispielaufgaben, ${SPEZIALBEISPIELE.length} Spezialbeispiele). Formeln stehen als KaTeX-Quelltext.</p>
${teile.join('\n')}
</body>
</html>
`;
}
