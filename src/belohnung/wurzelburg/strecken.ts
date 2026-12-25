// Strecken der Belohnungsspiele in Wurzelburg (WR-1, WR-2) in Weltpixeln der Karte. Die Rennen laufen auf Straßenmitten;
// Ecken sind Kreuzungen. Tempo der Gegner: siehe docs/spiel/BELOHNUNGSSPIELE.md (Richtwerte des Testfahrers).

import type { Rennstrecke } from './rennen';
import type { Verfolgung } from './gespenst';

/** Rund um die Altstadt: Buchenweg, Erlenweg, Birkenweg, Eichenweg. */
export const ALTSTADTRING: Rennstrecke = {
  fahrzeug: 'cabrio',
  start: { x: 3300, y: 2112 },
  ecken: [{ x: 5344, y: 2112 }, { x: 5344, y: 3840 }, { x: 2800, y: 3840 }, { x: 2800, y: 2112 }],
  runden: 1,
  gegner: [
    { name: 'Vroni Vollgas', tempo: 256, spur: -10 },
    { name: 'Kurven-Kalle', tempo: 226, spur: 10 },
    { name: 'Opa Gemach', tempo: 196, spur: -8 },
  ],
  turbos: [{ s: 1000, seite: 12 }, { s: 2850, seite: -12 }, { s: 4700, seite: 12 }, { s: 5700, seite: -12 }, { s: 7300, seite: 12 }],
};

/** Am See: Uferstraße, Erlenweg, Weidenweg, Eichenweg. */
export const SEERUNDE: Rennstrecke = {
  fahrzeug: 'motorroller',
  start: { x: 3300, y: 4864 },
  ecken: [{ x: 5344, y: 4864 }, { x: 5344, y: 4352 }, { x: 2800, y: 4352 }, { x: 2800, y: 4864 }],
  runden: 2,
  gegner: [
    { name: 'Möwen-Mara', tempo: 196, spur: 10 },
    { name: 'Benno Brise', tempo: 172, spur: -10 },
    { name: 'Welle Wanda', tempo: 150, spur: 8 },
  ],
  turbos: [{ s: 900, seite: -12 }, { s: 1650, seite: 14 }, { s: 3100, seite: 12 }, { s: 4300, seite: -12 }],
};

/** Durch Wald und Windpark: Waldstraße, Wurzelallee, Buchenweg, Eichenweg, Windradstraße und der schmale Windweg. */
export const WINDPARKRALLYE: Rennstrecke = {
  fahrzeug: 'gelaendewagen',
  start: { x: 2360, y: 1152 },
  ecken: [{ x: 4288, y: 1152 }, { x: 4288, y: 2112 }, { x: 2800, y: 2112 }, { x: 2800, y: 2944 }, { x: 2072, y: 2944 }, { x: 2072, y: 1152 }],
  runden: 1,
  gegner: [
    { name: 'Förster Funkel', tempo: 214, spur: 10 },
    { name: 'Steinbruch-Steffi', tempo: 190, spur: -10 },
    { name: 'Bauer Knollinger', tempo: 166, spur: 6 },
  ],
  turbos: [{ s: 900, seite: -14 }, { s: 2400, seite: 12 }, { s: 3500, seite: -12 }, { s: 4800, seite: 10 }, { s: 6700, seite: 0 }],
};

/** Kreuzungen von Kirmes und Neustadt: Spalten Erlenweg, Ulmenweg, Neustadtring; Zeilen Buchenweg, Bahnhofstraße, Birkenweg, Uferstraße. */
export const GESPENSTERJAGD: Verfolgung = {
  fahrzeug: 'motorroller',
  start: { x: 6848, y: 2800, heading: -Math.PI / 2 },
  knoten: [
    { x: 5344, y: 2112 }, { x: 6848, y: 2112 },
    { x: 5344, y: 3136 }, { x: 6096, y: 3136 }, { x: 6848, y: 3136 },
    { x: 5344, y: 3840 }, { x: 6096, y: 3840 }, { x: 6848, y: 3840 },
    { x: 5344, y: 4864 }, { x: 6096, y: 4864 }, { x: 6848, y: 4864 },
  ],
  kanten: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [3, 6], [4, 7], [5, 6], [6, 7], [5, 8], [6, 9], [7, 10], [8, 9], [9, 10]],
  beginn: { von: 4, nach: 1, weg: 540 },
  zeiten: [26, 45, 80],
};
