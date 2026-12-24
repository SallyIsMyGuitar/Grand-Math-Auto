// Vorschau der Zuordnungsgraphen (P2.2.5 Teil A), nicht Teil des Produktionsspiels.
//
// Erzeugt aus dem tatsächlichen Generator- und Rendererstand eine eigenständige
// HTML-Seite (ohne Skripte, ohne externe Ressourcen) für die gezielte
// Sichtprüfung der Graphen in verschiedenen Fensterbreiten. Die Seite wird von
// tests/unit/prop-report.test.ts erzeugt bzw. gegen die eingecheckte Fassung
// geprüft (docs/abnahme/P2.2.5-graphen-vorschau.html) und von
// scripts/abbildungen-visual-check.mjs in Chromium geöffnet.

import type { MathTask } from '../math/types';
import { generateTask } from '../math/registry';
import { canonicalSeed } from '../math/random';
import { renderFigure } from './svgRenderer';

export interface Vorschaufall {
  readonly titel: string;
  readonly generatorId: string;
  readonly level: 1 | 2 | 3;
  readonly start: number;
  readonly variante: string;
  /** Optional: Der Aufgabentext muss diesen Text enthalten (Auswahl eines Sachkontexts). */
  readonly enthaelt?: string;
}

/** Fälle der Vorschau: Ablesen am Graphen und Graphauswahl mit vier Teilgraphen. */
export const VORSCHAUE_FAELLE: readonly Vorschaufall[] = [
  { titel: 'Ablesen am Graphen (Menge/Preis, stetig: Ursprungshalbgerade)', generatorId: 'M06-PROP-01', level: 2, start: 0, variante: 'graph-ablesen', enthaelt: 'Preis in €' },
  { titel: 'Ablesen am Graphen (Flaschen/Inhalt, diskret: einzelne Punkte)', generatorId: 'M06-PROP-01', level: 2, start: 0, variante: 'graph-ablesen', enthaelt: 'Flaschen' },
  { titel: 'Vier Teilgraphen A–D', generatorId: 'M06-PROP-01', level: 3, start: 0, variante: 'graph-auswahl' },
  { titel: 'Vier Teilgraphen A–D (andere Anordnung)', generatorId: 'M06-PROP-01', level: 3, start: 1, variante: 'graph-auswahl' },
];

export function baueGraphVorschau(version: string): string {
  const abschnitte: string[] = [];
  let nummer = 0;
  // Jeder Fall zeigt einen anderen Seed; bei der Graphauswahl außerdem eine andere richtige Kennung.
  const gezeigteSeeds = new Set<string>();
  const gezeigteKennungen = new Set<string>();
  for (const fall of VORSCHAUE_FAELLE) {
    for (let i = fall.start; i < fall.start + 500; i++) {
      const task = generateTask(fall.generatorId, fall.level, canonicalSeed(fall.generatorId, fall.level, i));
      if (task.variant !== fall.variante || task.figure?.kind !== 'zuordnungsgraph') {
        continue;
      }
      if (fall.enthaelt !== undefined && !task.prompt.includes(fall.enthaelt)) {
        continue;
      }
      const kennung = (task.params as Record<string, unknown>)['proportional'];
      if (gezeigteSeeds.has(task.seed) || (typeof kennung === 'string' && gezeigteKennungen.has(kennung))) {
        continue;
      }
      gezeigteSeeds.add(task.seed);
      if (typeof kennung === 'string') {
        gezeigteKennungen.add(kennung);
      }
      const ergebnis = renderFigure(task.figure, { id: `f${nummer}` });
      abschnitte.push(
        `<section class="aufgabe" id="b${nummer}"><h3>${fall.titel}</h3>` +
          `<p class="meta">${task.generatorId} · Stufe ${task.difficulty} · Variante <code>${task.variant}</code> · Seed <code>${task.seed}</code> · Fingerprint <code>${task.fingerprint}</code></p>` +
          `<p class="prompt">${task.prompt}</p>` +
          `<div class="abb">${ergebnis?.svg ?? ''}</div></section>`,
      );
      nummer += 1;
      break;
    }
  }
  return (
    '<!DOCTYPE html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    `<title>Grand Math Auto – P2.2.5 Zuordnungsgraphen: Sichtprüfung (${version})</title>\n<style>\n` +
    'body{font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;max-width:900px;margin:0 auto;padding:16px;color:#111827;line-height:1.45}\n' +
    'h1{font-size:1.4rem}h3{margin:0 0 4px}\n.aufgabe{border:1px solid #cbd5e1;border-radius:8px;padding:12px 14px;margin:14px 0;break-inside:avoid}\n' +
    '.meta{font-size:.82rem;color:#4b5563;margin:2px 0}.prompt{margin:6px 0}\n.abb{margin:8px 0;text-align:center}.abb svg{background:#fff;max-width:100%;height:auto}\n' +
    'code{font-size:.85rem;background:#f3f4f6;padding:1px 4px;border-radius:3px;word-break:break-word}\n' +
    '.hinweis{background:#fff7ed;border:1px solid #fdba74;border-radius:8px;padding:10px 14px}\n</style>\n</head>\n<body>\n' +
    `<h1>P2.2.5 Teil A – Zuordnungsgraphen: Sichtprüfung (${version})</h1>\n` +
    '<p class="hinweis"><b>Nicht freigegeben.</b> Die Seite wurde aus dem aktuellen Generator- und Rendererstand erzeugt und ist nicht Teil des Produktionsbuilds. Geprüfte Darstellung: Achsenkreuz mit geteilten Achsen, Ursprung O, Teilgraphen A–D mit unterschiedlichen Strichmustern, gesuchte Stellen mit Fragezeichen.</p>\n' +
    abschnitte.join('\n') +
    '\n</body>\n</html>\n'
  );
}

/**
 * Fälle der Prozentstreifen-Vorschau: maßstäbliche Streifen mit gesuchtem
 * Prozentwert und gesuchtem Grundwert, schematischer Streifen mit gesuchtem
 * Prozentsatz, Ablesen am Streifen und Füllstand.
 */
export const VORSCHAUE_FAELLE_PROZENT: readonly Vorschaufall[] = [
  { titel: 'Prozentwert gesucht (maßstäblich)', generatorId: 'M06-PROP-03', level: 1, start: 0, variante: 'prozentwert-einfach' },
  { titel: 'Grundwert gesucht (maßstäblich)', generatorId: 'M06-PROP-03', level: 1, start: 0, variante: 'grundwert-einfach' },
  { titel: 'Prozentsatz gesucht (schematisch)', generatorId: 'M06-PROP-03', level: 2, start: 0, variante: 'prozentsatz-berechnen' },
  { titel: 'Ablesen am Prozentstreifen', generatorId: 'M06-PROP-03', level: 2, start: 0, variante: 'prozentstreifen-ablesen' },
  { titel: 'Füllstand mit Prozentstreifen', generatorId: 'M06-PROP-03', level: 3, start: 0, variante: 'fuellstand' },
];

export function baueProzentstreifenVorschau(version: string): string {
  const abschnitte: string[] = [];
  let nummer = 0;
  for (const fall of VORSCHAUE_FAELLE_PROZENT) {
    for (let i = fall.start; i < fall.start + 500; i++) {
      const task = generateTask(fall.generatorId, fall.level, canonicalSeed(fall.generatorId, fall.level, i));
      if (task.variant !== fall.variante || task.figure?.kind !== 'prozentstreifen') {
        continue;
      }
      const ergebnis = renderFigure(task.figure, { id: `p${nummer}` });
      abschnitte.push(
        `<section class="aufgabe" id="b${nummer}"><h3>${fall.titel}</h3>` +
          `<p class="meta">${task.generatorId} · Stufe ${task.difficulty} · Variante <code>${task.variant}</code> · Seed <code>${task.seed}</code> · Fingerprint <code>${task.fingerprint}</code></p>` +
          `<p class="prompt">${task.prompt}</p>` +
          `<div class="abb">${ergebnis?.svg ?? ''}</div></section>`,
      );
      nummer += 1;
      break;
    }
  }
  return (
    '<!DOCTYPE html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    `<title>Grand Math Auto – P2.2.5 Prozentstreifen: Sichtprüfung (${version})</title>\n<style>\n` +
    'body{font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;max-width:900px;margin:0 auto;padding:16px;color:#111827;line-height:1.45}\n' +
    'h1{font-size:1.4rem}h3{margin:0 0 4px}\n.aufgabe{border:1px solid #cbd5e1;border-radius:8px;padding:12px 14px;margin:14px 0;break-inside:avoid}\n' +
    '.meta{font-size:.82rem;color:#4b5563;margin:2px 0}.prompt{margin:6px 0}\n.abb{margin:8px 0;text-align:center}.abb svg{background:#fff;max-width:100%;height:auto}\n' +
    'code{font-size:.85rem;background:#f3f4f6;padding:1px 4px;border-radius:3px;word-break:break-word}\n' +
    '.hinweis{background:#fff7ed;border:1px solid #fdba74;border-radius:8px;padding:10px 14px}\n</style>\n</head>\n<body>\n' +
    `<h1>P2.2.5 Teil B – Prozentstreifen: Sichtprüfung (${version})</h1>\n` +
    '<p class="hinweis"><b>Nicht freigegeben.</b> Die Seite wurde aus dem aktuellen Generator- und Rendererstand erzeugt und ist nicht Teil des Produktionsbuilds. Geprüfte Darstellung: Gesamtstreifen entspricht 100 %, maßstäbliche oder ausdrücklich schematische Teilflächen, Beschriftung der bekannten Größen unter dem Streifen, gesuchte Größen mit Fragezeichen.</p>\n' +
    abschnitte.join('\n') +
    '\n</body>\n</html>\n'
  );
}

// ---------------------------------------------------------------------------
// Abnahmebeispiele (Markdown)
// ---------------------------------------------------------------------------

export interface Beispiel {
  readonly titel: string;
  readonly aufgabe: MathTask;
}

/** Feste Seeds der Abnahmebeispiele; die erste passende Aufgabe wird verwendet. */
export const ABNAHME_REGULAER: readonly { readonly generatorId: string; readonly level: 1 | 2 | 3; readonly variante: string }[] = [
  { generatorId: 'M06-PROP-01', level: 1, variante: 'regel-zuordnen' },
  { generatorId: 'M06-PROP-01', level: 2, variante: 'graph-ablesen' },
  { generatorId: 'M06-PROP-01', level: 3, variante: 'graph-auswahl' },
  { generatorId: 'M06-PROP-02', level: 1, variante: 'dreisatz-hochrechnen' },
  { generatorId: 'M06-PROP-02', level: 2, variante: 'verhaeltnisgleichung-loesen' },
  { generatorId: 'M06-PROP-02', level: 3, variante: 'dreisatz-einheiten' },
];

/** Drei reguläre Abnahmebeispiele Teil B (Prozentrechnung): je eine Aufgabe aus Stufe 1, 2 und 3. */
export const ABNAHME_REGULAER_TEIL_B: readonly { readonly generatorId: string; readonly level: 1 | 2 | 3; readonly variante: string }[] = [
  { generatorId: 'M06-PROP-03', level: 1, variante: 'prozentwert-einfach' },
  { generatorId: 'M06-PROP-03', level: 2, variante: 'grundwert-berechnen' },
  { generatorId: 'M06-PROP-03', level: 3, variante: 'personengruppe' },
];

function findeAufgabe(
  generatorId: string,
  level: 1 | 2 | 3,
  variante: string,
  bedingung: (task: MathTask) => boolean = () => true,
): MathTask {
  for (let i = 0; i < 2000; i++) {
    const task = generateTask(generatorId, level, `abnahme-${generatorId}-L${level}-${i}`);
    if (task.variant === variante && bedingung(task)) {
      return task;
    }
  }
  throw new Error(`Abnahmebeispiel nicht gefunden: ${generatorId} L${level} ${variante}`);
}

function einheitText(task: MathTask): string {
  const wert = (task.params as Record<string, unknown>)['einheit'];
  return typeof wert === 'string' ? wert : '—';
}

function beispielBlock(task: MathTask, titel: string): string {
  const zeilen: string[] = [`### ${titel}`, ''];
  zeilen.push(
    `- **Generator:** ${task.generatorId} · Stufe ${task.difficulty} · Variante \`${task.variant}\` · Seed \`${task.seed}\` · Fingerprint \`${task.fingerprint}\``,
  );
  zeilen.push(`- **Aufgabentext:** ${task.prompt}`);
  if (task.promptFormula !== null) {
    zeilen.push(`- **KaTeX:** \`${task.promptFormula}\``);
  }
  if (task.figure?.kind === 'tabelle') {
    zeilen.push(
      `- **Tabelle:** Spalten ${task.figure.spalten.join(' | ')}; Zeilen: ${task.figure.zeilen.map((z) => z.join(' | ')).join(' ;; ')}`,
    );
  }
  if (task.figure?.kind === 'zuordnungsgraph') {
    const figur = task.figure;
    const achse = (a: { bezeichnung: string; einheit: string | null }): string =>
      a.einheit === null ? a.bezeichnung : `${a.bezeichnung} in ${a.einheit}`;
    zeilen.push(
      `- **Graph:** x-Achse „${achse(figur.xAchse)}“ 0–${figur.xAchse.max} (${figur.xAchse.teilung} Abschnitte), y-Achse „${achse(figur.yAchse)}“ 0–${figur.yAchse.max} (${figur.yAchse.teilung} Abschnitte), Gitter ${figur.gitter ? 'ja' : 'nein'}`,
    );
    for (const graph of figur.graphen) {
      const punkte = graph.punkte.map((punkt) => `(${punkt.x}|${punkt.gesucht ? '?' : punkt.y})`).join(', ');
      zeilen.push(
        `  - Teilgraph ${graph.kennung ?? '—'}: ${graph.verbindung}, Achsenabschnitt ${graph.achsenabschnitt}, Punkte ${punkte}`,
      );
    }
  }
  if (task.figure?.kind === 'prozentstreifen') {
    const figur = task.figure;
    const anteilText = (anteil: { readonly n: number; readonly d: number }): string =>
      `${(anteil.n * 100) / anteil.d} %`;
    zeilen.push(
      `- **Prozentstreifen:** ${figur.darstellung === 'massstaeblich' ? 'maßstäblich' : 'schematisch (nicht maßstäblich)'}; Gesamtbeschriftung „${figur.gesamtBeschriftung}“; Abschnitte: ${figur.abschnitte
        .map(
          (abschnitt) =>
            `„${abschnitt.beschriftung}“ (Anteil ${anteilText(abschnitt.anteil)}${abschnitt.gesucht ? ', gesucht' : ''})`,
        )
        .join(' ; ')}`,
    );
  }
  if (task.choices !== null) {
    zeilen.push('- **Antwortmöglichkeiten (Single Choice):**');
    for (const choice of task.choices) {
      zeilen.push(`  - ${choice.id}: ${choice.text}${choice.formula ? ` (KaTeX: \`${choice.formula}\`)` : ''}`);
    }
    zeilen.push(`- **Richtige Antwort:** ${task.expectedChoiceId ?? '—'}`);
  }
  const wert =
    task.answerType === 'single_choice'
      ? '— (Bewertung über die Antwort-ID)'
      : task.expected.d === 1
        ? String(task.expected.n)
        : `${task.expected.n}/${task.expected.d}`;
  zeilen.push(
    `- **Antworttyp:** ${task.answerType} (${task.requiredForm}); erwarteter Wert: ${wert}; Einheit: ${einheitText(task)}; Taschenrechner: nicht erlaubt`,
  );
  zeilen.push(`- **Hinweis 1:** ${task.hint1.text}${task.hint1.formula ? ` — \`${task.hint1.formula}\`` : ''}`);
  zeilen.push(`- **Hinweis 2:** ${task.hint2.text}${task.hint2.formula ? ` — \`${task.hint2.formula}\`` : ''}`);
  zeilen.push('- **Musterlösung:**');
  for (const step of task.solution) {
    zeilen.push(`  - ${step.text}${step.formula ? ` — \`${step.formula}\`` : ''}`);
  }
  zeilen.push('');
  return zeilen.join('\n');
}

/** Abnahmebeispiele Teil A als Markdown (sechs reguläre und neun Spezialbeispiele). */
export function baueAbnahmebeispiele(version: string): string {
  const regulaer = ABNAHME_REGULAER.map((eintrag) =>
    findeAufgabe(eintrag.generatorId, eintrag.level, eintrag.variante),
  );
  const spezial: Beispiel[] = [
    {
      titel: 'Spezial: Zuordnungstabelle, die nicht direkt proportional ist',
      aufgabe: findeAufgabe('M06-PROP-01', 1, 'tabelle-pruefen', (task) => (task.params as Record<string, unknown>)['art'] === 'nicht-proportional'),
    },
    {
      titel: 'Spezial: genau eine falsche Zeile in einer Proportionaltabelle',
      aufgabe: findeAufgabe('M06-PROP-01', 3, 'fehlerhafte-tabelle', (task) => (task.params as Record<string, unknown>)['zeile'] === 4),
    },
    {
      titel: 'Spezial: Steigungsfaktor 4 mit gesuchter Stelle auf einem Teilstrich',
      aufgabe: findeAufgabe('M06-PROP-01', 2, 'graph-ablesen', (task) => (task.params as Record<string, unknown>)['k'] === 4),
    },
    {
      titel: 'Spezial: diskrete Flaschenanzahl (nur ganzzahlige Stützpunkte, keine durchgehende Linie)',
      aufgabe: findeAufgabe('M06-PROP-01', 2, 'graph-ablesen', (task) => task.prompt.includes('Flaschen')),
    },
    {
      titel: 'Spezial: Proportionalitätsfaktor als Dezimalzahl',
      aufgabe: findeAufgabe('M06-PROP-01', 2, 'faktor-bestimmen', (task) => task.expected.d === 2),
    },
    {
      titel: 'Spezial: Verhältnisgleichung mit Kürzen',
      aufgabe: findeAufgabe('M06-PROP-02', 2, 'verhaeltnisgleichung-kuerzen'),
    },
    {
      titel: 'Spezial: Dreisatz mit ganzzahligem Kilogrammergebnis',
      aufgabe: findeAufgabe('M06-PROP-02', 3, 'dreisatz-einheiten', (task) => task.expected.d === 1),
    },
    {
      titel: 'Spezial: Dreisatz mit Tabellenangaben und Einheitenumrechnung',
      aufgabe: findeAufgabe('M06-PROP-02', 3, 'dreisatz-tabelle'),
    },
    {
      titel: 'Spezial: Verhältnisgleichung aus einer Stichprobe',
      aufgabe: findeAufgabe('M06-PROP-02', 3, 'verhaeltnisgleichung-sachkontext'),
    },
  ];
  const regulaerTeilB = ABNAHME_REGULAER_TEIL_B.map((eintrag) =>
    findeAufgabe(eintrag.generatorId, eintrag.level, eintrag.variante),
  );
  const spezialTeilB: Beispiel[] = [
    {
      titel: 'Spezial: gesuchter Prozentsatz mit schematischem Prozentstreifen',
      aufgabe: findeAufgabe('M06-PROP-03', 2, 'prozentsatz-berechnen'),
    },
    {
      titel: 'Spezial: Ablesen am Prozentstreifen (Angaben nur in der Abbildung)',
      aufgabe: findeAufgabe('M06-PROP-03', 2, 'prozentstreifen-ablesen'),
    },
    {
      titel: 'Spezial: Grundwert mit gesuchtem Gesamtstreifen',
      aufgabe: findeAufgabe('M06-PROP-03', 1, 'grundwert-einfach'),
    },
    {
      titel: 'Spezial: Größen benennen (Single Choice, Grundwert/Prozentwert/Prozentsatz)',
      aufgabe: findeAufgabe('M06-PROP-03', 1, 'groesse-erkennen'),
    },
    {
      titel: 'Spezial: Preisnachlass als Prozentsatz',
      aufgabe: findeAufgabe('M06-PROP-03', 3, 'rabatt', (task) => (task.params as Record<string, unknown>)['modus'] === 'prozent'),
    },
    {
      titel: 'Spezial: Preissteigerung mit mehrschrittigem Rechenweg',
      aufgabe: findeAufgabe('M06-PROP-03', 3, 'preissteigerung', (task) => (task.params as Record<string, unknown>)['modus'] === 'neuer-preis'),
    },
    {
      titel: 'Spezial: Füllstand mit Einheitenumrechnung (Hektoliter)',
      aufgabe: findeAufgabe('M06-PROP-03', 3, 'fuellstand', (task) => task.prompt.includes('hℓ')),
    },
    {
      titel: 'Spezial: Sportstatistik mit gesuchter Anzahl der Würfe',
      aufgabe: findeAufgabe('M06-PROP-03', 3, 'sportstatistik', (task) => (task.params as Record<string, unknown>)['modus'] === 'wuerfe'),
    },
  ];
  const kopf =
    `# Abnahmebeispiele P2.2.5 – Direkte Proportionalität und Prozentrechnung (${version})\n\n` +
    'Status: erzeugt aus dem tatsächlichen Generatorcode. Kein HTML-Renderer; KaTeX-Formeln, Tabellen, Graph- und Prozentstreifendaten sind als Daten angegeben. Teil A: sechs reguläre Beispielaufgaben (je eine Variante pro Familie und Stufe) und neun Spezialbeispiele. Teil B: drei reguläre Beispielaufgaben und acht Spezialbeispiele. Nicht unabhängig nachgeprüft, nicht fachlich abgenommen; P2.2.5 ist **nicht freigegeben**.\n\n' +
    'Stand P2.2.5.1: Durch die Korrekturen K01–K07 haben sich die Aufgaben und damit die Fingerprints der betroffenen PROP-Aufgaben gegenüber 0.8.0-prototype geändert (diskrete Flaschengraphen, Dreisatz-Kandidatenlisten, Hinweise, Gleichungsoptionen, schematische Prozentstreifen); alle Seeds und aktuellen Fingerprints stehen in den Beispielen unten und in den beiden Vorschauen. Die Fingerprints der 22 früheren Generatorfamilien sind unverändert. O14 und die amtliche PDF-Sichtprüfung sind weiterhin offen.\n\n' +
    'Abbildungen: Die Vorschauen unter `docs/abnahme/P2.2.5-graphen-vorschau.html` und `docs/abnahme/P2.2.5-prozentstreifen-vorschau.html` werden aus demselben Code erzeugt (`GMA_WRITE_REPORT=1 npx vitest run tests/unit/prop-report.test.ts`).\n\n' +
    '## Sechs reguläre Beispielaufgaben Teil A\n\n';
  return (
    kopf +
    regulaer.map((task, index) => beispielBlock(task, `${task.generatorId} · Stufe ${task.difficulty} (reguläres Beispiel ${index + 1})`)).join('\n') +
    '\n## Spezialbeispiele Teil A\n\n' +
    spezial.map((eintrag) => beispielBlock(eintrag.aufgabe, eintrag.titel)).join('\n') +
    '\n## Drei reguläre Beispielaufgaben Teil B – Prozentrechnung\n\n' +
    regulaerTeilB
      .map((task, index) => beispielBlock(task, `${task.generatorId} · Stufe ${task.difficulty} (reguläres Beispiel B${index + 1})`))
      .join('\n') +
    '\n## Spezialbeispiele Teil B\n\n' +
    spezialTeilB.map((eintrag) => beispielBlock(eintrag.aufgabe, eintrag.titel)).join('\n')
  );
}
