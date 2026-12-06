// KaTeX-Darstellung für das Aufgabenoverlay (P2.3.2-A).
// Sichere Konfiguration: keine Vertrauensfunktionen (trust: false), kein beliebiges HTML, strenger Modus,
// Fehler werden nie still verschluckt, sondern sichtbar gekennzeichnet und gemeldet.

import katex from 'katex';

/**
 * Streng: jede KaTeX-Warnung ist ein Fehler. Einzige Ausnahme: das Euro-Zeichen im \text{…}-Teil
 * (Einheitenzeichen aus dem Zeichenkatalog) hat in den KaTeX-Schriften keine Metrik und wird mit der Systemschrift gesetzt.
 */
function strictMode(code: string, message: string): 'error' | 'ignore' {
  const euro = message.includes("'€'") || message.includes('"€"');
  return euro && (code === 'symbolNotInFont' || code === 'unknownSymbol') ? 'ignore' : 'error';
}

/**
 * Darstellungsvertrag (Befund P2.3.2): Die Generatoren schreiben das Prozentzeichen als `\text{%}`. In KaTeX beginnt `%`
 * einen Kommentar; die Formel wäre unlesbar bzw. fehlerhaft. Das Overlay setzt deshalb ausschließlich diese Zeichenfolge
 * auf `\text{\%}` um (reine Darstellung, Aufgabendaten und Fingerprints bleiben unverändert).
 */
function normalize(tex: string): string {
  return tex.replaceAll('\\text{%}', '\\text{\\%}');
}

const OPTIONS: katex.KatexOptions = {
  displayMode: false,
  throwOnError: true,
  trust: false,
  strict: strictMode,
  output: 'htmlAndMathml',
  maxSize: 20,
  maxExpand: 1000,
};

/** Rendert KaTeX nach HTML (nur KaTeX-Markup). Wirft bei fehlerhafter Formel. */
export function katexHtml(tex: string, displayMode = false): string {
  return katex.renderToString(normalize(tex), { ...OPTIONS, displayMode });
}

/** Meldungen fehlerhafter Formeln (für Tests und spätere Diagnose); wird nie automatisch geleert. */
export const formulaErrors: string[] = [];

/**
 * Setzt eine Formel in ein Element. Bei einem Fehler erscheint ein sichtbarer Hinweis ohne irreführende
 * Teildarstellung; die Formel selbst wird als Text für Assistenztechnik nicht ausgegeben.
 */
export function setMath(el: HTMLElement, tex: string, displayMode = false): void {
  try {
    el.innerHTML = katexHtml(tex, displayMode);
    delete el.dataset['formulaError'];
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    formulaErrors.push(`${tex}: ${detail}`);
    el.textContent = '⚠ Formel kann nicht dargestellt werden.';
    el.dataset['formulaError'] = 'true';
  }
}
