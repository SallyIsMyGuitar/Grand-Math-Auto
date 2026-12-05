// Zuordnungsgraphen (P2.2.5, M06-PROP-01): Datenvertrag und Prüfung.
//
// Reine, deterministische Funktionen ohne Phaser-, DOM- oder Rendererbezug. Der
// eigenständige SVG-Renderer (src/geometry/svgRenderer.ts) zeichnet dieselben
// Daten; die Layoutmaße stehen hier, damit Datenprüfung und Zeichnung nicht
// auseinanderlaufen können.
//
// Fachlicher Hintergrund: Grundlegende Inhalte Mathematik 6 (Stand 19.04.2024),
// S. 21–22 – direkt proportionale Zuordnungen sind verhältnis- bzw.
// quotientengleich, der konstante Quotient k = P : W heißt
// Proportionalitätsfaktor, die graphische Darstellung ist eine
// Ursprungshalbgerade. Der Ursprung (0|0) gehört zur Ursprungshalbgeraden, bei
// x = 0 wird aber kein Quotient gebildet.

import type { ZuordnungsAchse, ZuordnungsGraph, ZuordnungsgraphFigure } from './types';

/** Breite der eigentlichen Zeichenfläche (Achsenkreuz) in Bildpunkten. */
export const ZUORDNUNG_PLOT_BREITE = 254;
/** Höhe der eigentlichen Zeichenfläche (Achsenkreuz) in Bildpunkten. */
export const ZUORDNUNG_PLOT_HOEHE = 194;
/** Schriftgröße der Teilstrich-Beschriftung in Bildpunkten (kleiner als die 16 px der Figuren). */
export const ZUORDNUNG_SCHRIFT_TICK = 12;
/** Anteil der Schriftgröße, den ein Zeichen im Mittel einnimmt (Textbreitenschätzung). */
export const ZUORDNUNG_ZEICHEN_ANTEIL = 0.58;
/** Mindestabstand zweier benachbarter Beschriftungen in Bildpunkten. */
export const ZUORDNUNG_MINDESTABSTAND = 6;

const EPS = 1e-9;

/** Geschätzte Textbreite einer Beschriftung in Bildpunkten. */
export function zuordnungTextBreite(text: string, groesse: number): number {
  return text.length * groesse * ZUORDNUNG_ZEICHEN_ANTEIL;
}

/**
 * Deutsche Zahlschreibweise einer Achsenbeschriftung: ganze Zahlen ohne
 * Nachkommastellen, sonst Dezimalkomma ohne überflüssige Endnullen
 * (z. B. „0,5“, „2,5“, „500“).
 */
export function zuordnungZahlText(wert: number): string {
  const gerundet = Math.round(wert * 1e6) / 1e6;
  const text = String(gerundet);
  return text.replace('.', ',');
}

/** Teilstrichwerte einer Achse einschließlich 0 und `max`. */
export function zuordnungTeilstriche(achse: ZuordnungsAchse): number[] {
  const werte: number[] = [];
  for (let i = 0; i <= achse.teilung; i++) {
    werte.push((achse.max * i) / achse.teilung);
  }
  return werte;
}

/**
 * Proportionalitätsfaktor eines Graphen, wenn er eine Ursprungshalbgerade
 * darstellt (Verbindungsart, Achsenabschnitt 0 und alle Punkte auf y = k · x
 * mit gemeinsamem k > 0); sonst null. Punkte mit x = 0 werden übersprungen,
 * weil dort kein Quotient gebildet wird.
 */
export function ursprungsHalbgeradeFaktor(graph: ZuordnungsGraph): number | null {
  if (graph.verbindung !== 'ursprungshalbgerade') {
    return null;
  }
  if (Math.abs(graph.achsenabschnitt) > EPS) {
    return null;
  }
  let k: number | null = null;
  for (const punkt of graph.punkte) {
    if (Math.abs(punkt.y) > EPS && punkt.x <= EPS) {
      return null;
    }
    if (punkt.x <= EPS) {
      continue;
    }
    const quotient = punkt.y / punkt.x;
    if (quotient <= EPS) {
      return null;
    }
    if (k === null) {
      k = quotient;
    } else if (Math.abs(quotient - k) > 1e-9) {
      return null;
    }
  }
  return k;
}

/** Steigung und Achsenabschnitt der Geraden durch die ersten zwei verschiedenen Punkte. */
export function geradeDurch(
  punkte: readonly { readonly x: number; readonly y: number }[],
): { steigung: number; achsenabschnitt: number } | null {
  const [a, b] = punkte;
  if (!a || !b || Math.abs(b.x - a.x) < EPS) {
    return null;
  }
  const steigung = (b.y - a.y) / (b.x - a.x);
  return { steigung, achsenabschnitt: a.y - steigung * a.x };
}

/**
 * Prüft die Abbildungsdaten eines Zuordnungsgraphen. Rückgabe: Liste der
 * Befunde; leer bedeutet gültig. Geprüft werden Achsen, Teilstriche,
 * Punktkoordinaten, Verbindungsarten, die Verträglichkeit von Verbindung und
 * Punkten sowie die Lesbarkeit der Teilstrich-Beschriftung (keine Überlappung).
 */
export function pruefeZuordnungsFigur(figur: ZuordnungsgraphFigure): string[] {
  const befunde: string[] = [];
  const achsen: [string, ZuordnungsAchse][] = [
    ['x-Achse', figur.xAchse],
    ['y-Achse', figur.yAchse],
  ];
  for (const [name, achse] of achsen) {
    if (achse.bezeichnung.trim().length === 0) {
      befunde.push(`${name}: Bezeichnung fehlt.`);
    }
    if (typeof achse.max !== 'number' || !(achse.max > 0)) {
      befunde.push(`${name}: max muss positiv sein.`);
      continue;
    }
    if (!Number.isInteger(achse.teilung) || achse.teilung < 2 || achse.teilung > 10) {
      befunde.push(`${name}: teilung muss eine ganze Zahl von 2 bis 10 sein.`);
      continue;
    }
    const schritt = achse.max / achse.teilung;
    if (Math.abs(schritt - Math.round(schritt * 1e4) / 1e4) > 1e-9) {
      befunde.push(`${name}: Teilungsschritt ist keine endliche Dezimalzahl.`);
    }
    const texte = zuordnungTeilstriche(achse).map((wert) => zuordnungZahlText(wert));
    const breit = Math.max(...texte.map((text) => zuordnungTextBreite(text, ZUORDNUNG_SCHRIFT_TICK)));
    if (ZUORDNUNG_PLOT_BREITE / achse.teilung < breit + ZUORDNUNG_MINDESTABSTAND) {
      befunde.push(`${name}: waagerechter Abstand der Teilstriche reicht für die Beschriftung nicht.`);
    }
    if (ZUORDNUNG_PLOT_HOEHE / achse.teilung < ZUORDNUNG_SCHRIFT_TICK * 1.4) {
      befunde.push(`${name}: senkrechter Abstand der Teilstriche reicht für die Beschriftung nicht.`);
    }
  }
  if (figur.graphen.length === 0) {
    befunde.push('Kein Graph vorhanden.');
  }
  const kennungen = new Set<string>();
  figur.graphen.forEach((graph, index) => {
    const name = graph.kennung === null ? `Graph ${index + 1}` : `Graph ${graph.kennung}`;
    if (graph.kennung !== null) {
      if (kennungen.has(graph.kennung)) {
        befunde.push(`${name}: Kennung doppelt.`);
      }
      kennungen.add(graph.kennung);
    }
    if (graph.punkte.length === 0) {
      befunde.push(`${name}: keine Punkte.`);
    }
    const offen = graph.punkte.filter((punkt) => !punkt.gesucht);
    if (offen.length < 2 && graph.verbindung !== 'ursprungshalbgerade') {
      befunde.push(`${name}: mindestens zwei sichtbare Punkte erforderlich.`);
    }
    for (const punkt of graph.punkte) {
      if (punkt.x < -EPS || punkt.x > figur.xAchse.max + EPS) {
        befunde.push(`${name}: x-Wert ${punkt.x} liegt außerhalb der x-Achse.`);
      }
      if (punkt.y < -EPS || punkt.y > figur.yAchse.max + EPS) {
        befunde.push(`${name}: y-Wert ${punkt.y} liegt außerhalb der y-Achse.`);
      }
    }
    if (graph.verbindung === 'ursprungshalbgerade') {
      if (Math.abs(graph.achsenabschnitt) > EPS) {
        befunde.push(`${name}: Ursprungshalbgerade mit Achsenabschnitt ≠ 0.`);
      }
      if (ursprungsHalbgeradeFaktor(graph) === null) {
        befunde.push(`${name}: Punkte liegen nicht auf einer Ursprungshalbgeraden mit k > 0.`);
      }
    }
    if (graph.verbindung === 'gerade') {
      if (Math.abs(graph.achsenabschnitt) <= EPS) {
        befunde.push(`${name}: Gerade mit Achsenabschnitt 0 wäre eine Ursprungshalbgerade.`);
      }
      const g = geradeDurch(offen);
      if (g === null) {
        befunde.push(`${name}: Gerade ohne zwei Punkte mit verschiedenen x-Werten.`);
      } else {
        if (Math.abs(g.achsenabschnitt - graph.achsenabschnitt) > 1e-9) {
          befunde.push(`${name}: Achsenabschnitt passt nicht zu den Punkten.`);
        }
        for (const punkt of graph.punkte) {
          if (Math.abs(g.achsenabschnitt + g.steigung * punkt.x - punkt.y) > 1e-9) {
            befunde.push(`${name}: Punkt (${punkt.x}|${punkt.y}) liegt nicht auf der Geraden.`);
          }
        }
      }
    }
    if (graph.verbindung === 'keine') {
      const xs = new Set(graph.punkte.map((punkt) => punkt.x));
      if (xs.size !== graph.punkte.length) {
        befunde.push(`${name}: doppelte x-Werte bei diskreten Punkten.`);
      }
      if (Math.abs(graph.achsenabschnitt) > EPS) {
        befunde.push(`${name}: Achsenabschnitt ohne Verbindungsgerade.`);
      }
    }
  });
  const gesucht = figur.graphen.reduce(
    (summe, graph) => summe + graph.punkte.filter((punkt) => punkt.gesucht).length,
    0,
  );
  if (gesucht > 1) {
    befunde.push('Mehr als ein gesuchter Punkt.');
  }
  return befunde;
}
