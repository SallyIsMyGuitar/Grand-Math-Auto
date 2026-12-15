/**
 * GRAFIK-04.1, R-06 und R-07: Figuren in Draufsicht, Rahmen 16 × 24, Anker (8, 12) = Figurmitte = Weltposition.
 * Blickrichtung Süden: Von oben sind Haare/Kopf, Schultern mit Armen, Hände seitlich und die Fußspitzen vor dem
 * Körper sichtbar; das Gesicht nur als schmaler Streifen am Südrand des Kopfes. Licht von Nordwesten (Kante oben/
 * links hell, unten/rechts dunkel), geschlossene 1-px-Außenkontur N0, Kopf mit eigener Trennkontur gegen die
 * Schultern; Schlagschatten der Silhouette 2 px nach Südosten (N0, 35 %).
 *
 * Die Figuren sind als Pixelraster festgelegt (Zeichen → Palettenrolle); das Skript setzt Farben, Rahmen und Schatten.
 */
import { Img, fromRows, dropShadow } from '../lib/image.mjs';

/** Körperraster Blick Süden (Zeilen 7–20 des Rahmens). Rollen: o/R/r Jacke hell/Grund/dunkel, e/h/d Haar,
 * s/S Haut hell/dunkel, w Kragen, n Schuhe bzw. Krawatte, K Kontur, x Kennzeichen hell, y Kennzeichen dunkel. */
export const KOERPER_SUED = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '......KKKK......',
  '.....KeeehK.....',
  '....KeeehhdK....',
  '..KKKehhhhdKKK..',
  '.KooKhhhhhdKRrK.',
  'KooRKhssssdKRRrK',
  'KoRRRKssSSKRRRrK',
  'KoRRRRKKKKRRRRrK',
  '.KoKRRRwwRRRKrK.',
  '.KsKRRRRRRRrKsK.',
  '..KKKKRRRRrKKKK.',
  '.....KnnKnnK....',
  '......KK.KK.....',
  '................',
  '................',
  '................',
  '................',
];

/** Ersetzt einzelne Pixel im Raster (für Kennzeichen und Details), patches: [x, y, zeichen]. */
export function patch(rows, patches) {
  const r = rows.map((s) => [...s]);
  for (const [x, y, ch] of patches) r[y][x] = ch;
  return r.map((a) => a.join(''));
}

/** R-06 Spielfigur: rote Jacke (A2, eigene Figurfarbe), braunes Haar, cremefarbener Kragen, Idle Blick Süden. */
export function spielerIdleSued() {
  const img = fromRows(KOERPER_SUED, {
    K: 'N0', o: 'R4', R: 'A2', r: 'R2', e: 'E3', h: 'E2', d: 'E1', s: 'H3', S: 'H2', w: 'N7', n: 'N1',
  });
  return dropShadow(img, 2, 2);
}

/**
 * R-07 Herr Winkel: violettes Sakko (Hauptfarbe laut Katalog, A5), weißer Hemdkragen mit dunkler Krawatte, graues,
 * akkurat gescheiteltes Haar, Brille; Kennzeichen Geodreieck in der rechten Hand (Ostseite, ZD-20).
 */
export function winkelIdleSued() {
  const rows = patch(KOERPER_SUED, [
    // gerader Scheitel
    [6, 8, 'd'], [6, 9, 'd'], [6, 10, 'd'], [6, 11, 'd'],
    // Brille: Rahmen dunkel, Gläser hell
    [6, 12, 'K'], [7, 12, 'x'], [8, 12, 'x'], [9, 12, 'K'],
    // Krawatte
    [7, 16, 'n'], [8, 16, 'n'],
    // Geodreieck (gleichschenklig-rechtwinklig, Schenkel 4 px, rechter Winkel oben links) in der rechten Hand,
    // ragt nach Süden über die Figur hinaus; Fläche hell (W4), Skalenstrich und Hypotenusenkante W3
    [11, 17, 'K'], [12, 17, 'K'], [14, 17, 'K'], [15, 17, 'K'],
    [11, 18, 'K'], [12, 18, 'x'], [13, 18, 'x'], [14, 18, 'x'], [15, 18, 'K'],
    [11, 19, 'K'], [12, 19, 'x'], [13, 19, 'y'], [14, 19, 'K'],
    [11, 20, 'K'], [12, 20, 'y'], [13, 20, 'K'],
    [11, 21, 'K'], [12, 21, 'K'],
  ]);
  const img = fromRows(rows, {
    K: 'N0', o: 'A7', R: 'A5', r: 'B1', e: 'N6', h: 'N5', d: 'N4', s: 'H4', S: 'H3', w: 'N8', n: 'N1', x: 'W4', y: 'W3',
  });
  return dropShadow(img, 2, 2);
}
