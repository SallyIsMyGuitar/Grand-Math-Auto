// Abbildungen des Aufgabenoverlays (P2.3.2-B): Darstellung aller Figurarten des MathTask-Vertrags.
// - ebene Figuren, Schrägbilder, Zuordnungsgraphen, Prozentstreifen: vorhandener SVG-Renderer (src/geometry/svgRenderer.ts),
// - Teilflächen-Raster: einfaches SVG aus den strukturierten Rasterdaten,
// - Tabellen: semantische HTML-Tabelle.
// Keine eigene Geometrielogik; alle Inhalte stammen aus `task.figure`.

import type { TabelleFigure, TaskFigure, TeilflaechenFigure } from '../../math/types';
import { renderFigure } from '../../geometry/svgRenderer';
import { el } from './dom';

let figureSeq = 0;

/** Vergrößerungsfaktor der Renderer-Abbildungen auf dem iPad (Schrift 16 px im Bild → ca. 21 px). */
const SCALE = 1.3;
const MAX_WIDTH = 560;

function tableElement(figure: TabelleFigure): HTMLTableElement {
  return el(
    'table',
    { class: 'gma-ov-table', attrs: { 'data-ov': 'table' } },
    el('caption', { class: 'gma-sr-only', text: 'Tabelle zur Aufgabe' }),
    el('thead', {}, el('tr', {}, ...figure.spalten.map((s) => el('th', { text: s, attrs: { scope: 'col' } })))),
    el('tbody', {}, ...figure.zeilen.map((row) => el('tr', {}, ...row.map((cell) => el('td', { text: cell }))))),
  );
}

/** Teilflächen-Raster als SVG-Zeichenkette (auch für die Prüfvorlage, ohne DOM). */
export function gridSvg(figure: TeilflaechenFigure, id: string): string {
  const cell = Math.max(24, Math.min(56, Math.floor(420 / Math.max(figure.zeilen, figure.spalten))));
  const w = figure.spalten * cell;
  const h = figure.zeilen * cell;
  const colored = new Set(figure.gefaerbt);
  const title = 'Raster aus gleich großen Teilflächen';
  const desc = `${figure.zeilen} Zeilen und ${figure.spalten} Spalten, insgesamt ${figure.zeilen * figure.spalten} gleich große Teilflächen; ${figure.gefaerbt.length} davon sind gefärbt (schraffiert).`;
  const cells: string[] = [];
  for (let r = 0; r < figure.zeilen; r++) {
    for (let c = 0; c < figure.spalten; c++) {
      const index = r * figure.spalten + c;
      const on = colored.has(index);
      cells.push(
        `<rect x="${c * cell + 1}" y="${r * cell + 1}" width="${cell}" height="${cell}" fill="${on ? `url(#${id}-hatch)` : '#ffffff'}" stroke="#1f2937" stroke-width="2" data-index="${index}" data-colored="${on}"/>`,
      );
    }
  }
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w + 2} ${h + 2}" width="${w + 2}" height="${h + 2}" role="img" aria-labelledby="${id}-titel ${id}-beschr" style="max-width:100%;height:auto">` +
    `<title id="${id}-titel">${title}</title><desc id="${id}-beschr">${desc}</desc>` +
    `<defs><pattern id="${id}-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#bcd4ff"/><line x1="0" y1="0" x2="0" y2="8" stroke="#1d4ed8" stroke-width="3"/></pattern></defs>` +
    cells.join('') +
    '</svg>'
  );
}

/** Kleinste Schriftgröße eines SVG in Bildeinheiten, tiefgestellte Zeichen eingeschlossen; null ohne Text. */
export function kleinsteSchrift(svg: SVGSVGElement): number | null {
  const g = [...svg.querySelectorAll('[font-size]')].map((e) => Number(e.getAttribute('font-size'))).filter((x) => x > 0);
  return g.length === 0 ? null : Math.min(...g);
}

/** Setzt die Abbildung einer Aufgabe in den Container. Nicht darstellbare Abbildungen werden sichtbar gekennzeichnet. */
export function renderFigureInto(container: HTMLElement, figure: TaskFigure): void {
  const id = `gma-fig-${++figureSeq}`;
  container.replaceChildren();
  container.dataset['figureKind'] = figure.kind;
  if (figure.kind === 'tabelle') {
    container.append(tableElement(figure));
    return;
  }
  let svg: string | null;
  let natural: number | null = null;
  if (figure.kind === 'teilflaechen-raster') {
    svg = gridSvg(figure, id);
  } else {
    const result = renderFigure(figure, { id });
    svg = result === null ? null : result.svg;
    natural = result === null ? null : result.viewBox[2];
  }
  if (svg === null) {
    container.append(el('p', { class: 'gma-ov-figure-error', text: '⚠ Abbildung kann nicht dargestellt werden.' }));
    container.dataset['figureError'] = 'true';
    return;
  }
  container.insertAdjacentHTML('beforeend', svg);
  const node = container.querySelector('svg');
  if (node && natural !== null) {
    node.style.width = `${Math.min(Math.round(natural * SCALE), MAX_WIDTH)}px`;
  }
}
