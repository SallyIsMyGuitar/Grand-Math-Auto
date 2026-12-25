// Die drei Kurierfahrten Termstadts (TK-1) als reine Daten in Weltpixeln. Alle Halte liegen auf befahrbaren Straßen.
import type { KurierSpiel } from './kurier';

// Fristen: Ein Testfahrer ohne Verkehr (tests/unit/kurier-fahrer.ts) schafft jede Fahrt in guter Reihenfolge mit mindestens 20 %
// Reserve vollständig pünktlich. Eine ungünstige Reihenfolge verfehlt Gold auch mit perfektem Fahren.

const E = 0;

/** Altstadt: kurze Wege, kleiner Kofferraum. Einmal nachladen, also Ost- und Westseite geschickt bündeln. */
export const PIZZABLITZ: KurierSpiel = {
  art: 'kurier',
  id: 'termstadt-pizzablitz',
  fahrzeug: 'motorroller',
  postenName: 'Pizzabäcker am Torhaus',
  ort: 'Koeffizientengasse, westlich der Torgasse',
  posten: { x: 2860, y: 986 },
  start: { x: 2860, y: 1016, heading: E },
  einleitung: 'Sechs Pizzen, sechs hungrige Kunden, aber nur drei passen auf den Roller! Überleg dir, welche Kunden du zuerst belieferst, und hol dann bei mir Nachschub. Die Uhr an jeder Adresse zeigt, wie eilig es ist.',
  ware: 'Pizzen',
  lager: { x: 2860, y: 1008, name: 'Pizzeria' },
  ladung: 3,
  lieferungen: [
    { name: 'Rathaus', x: 3568, y: 1168, frist: 18 },
    { name: 'Stadtkirche', x: 4144, y: 1264, frist: 30 },
    { name: 'Stadtmauer', x: 3840, y: 1632, frist: 24 },
    { name: 'Kaufhaus', x: 2384, y: 1168, frist: 48 },
    { name: 'Hinterhof', x: 1968, y: 1328, frist: 58 },
    { name: 'Vorstadt', x: 2480, y: 608, frist: 75 },
  ],
  abzug: 1,
  trinkgeld: [26, 20, 12],
};

/** Neubausiedlung und Sportpark mit dem Fahrrad: alles passt in den Korb, aber jeder Rempler knickt Blüten. */
export const BLUMENKURIER: KurierSpiel = {
  art: 'kurier',
  id: 'termstadt-blumenkurier',
  fahrzeug: 'fahrrad',
  postenName: 'Gärtnerin der Neubausiedlung',
  ort: 'Zweite Zeile in der Neubausiedlung',
  posten: { x: 900, y: 3414 },
  start: { x: 900, y: 3468, heading: E },
  einleitung: 'Alle sechs Sträuße passen in den Fahrradkorb. Such dir selbst den besten Weg, aber fahr vorsichtig: Jeder Rempler knickt Blüten und kostet doppelt Trinkgeld.',
  ware: 'Sträuße',
  lager: { x: 900, y: 3456, name: 'Gärtnerei' },
  ladung: 6,
  lieferungen: [
    { name: 'Schulzentrum', x: 1328, y: 3040, frist: 40 },
    { name: 'Wohnblock Süd', x: 1104, y: 3760, frist: 12 },
    { name: 'Dritte Zeile', x: 1328, y: 3872, frist: 18 },
    { name: 'Variablenweg', x: 688, y: 2832, frist: 32 },
    { name: 'Stadion', x: 2160, y: 2624, frist: 54 },
    { name: 'Strandbad', x: 2976, y: 2800, frist: 64 },
  ],
  abzug: 2,
  trinkgeld: [26, 20, 12],
};

/** Große Runde durch die ganze Stadt: acht Pakete, vier je Fahrt, zwei Brücken. */
export const PAKETRUNDE: KurierSpiel = {
  art: 'kurier',
  id: 'termstadt-paketrunde',
  fahrzeug: 'kleinwagen',
  postenName: 'Lagerchefin der Spedition',
  ort: 'Südufer vor der Spedition am Gewerbehafen',
  posten: { x: 4800, y: 2684 },
  start: { x: 4800, y: 2648, heading: E },
  einleitung: 'Acht Pakete für die ganze Stadt, vier passen in den Kofferraum. Zwei Touren also: Welche Adressen gehören zusammen, und über welche Brücke fährst du?',
  ware: 'Pakete',
  lager: { x: 4800, y: 2624, name: 'Spedition' },
  ladung: 4,
  lieferungen: [
    { name: 'Bahnhof', x: 5600, y: 1344, frist: 48 },
    { name: 'Hotel', x: 5040, y: 1296, frist: 45 },
    { name: 'Nordring', x: 3808, y: 608, frist: 52 },
    { name: 'Nordufer', x: 3700, y: 2000, frist: 72 },
    { name: 'Fischhalle', x: 5704, y: 4016, frist: 108 },
    { name: 'Badesee', x: 3560, y: 4240, frist: 125 },
    { name: 'Volksfest', x: 2280, y: 4240, frist: 135 },
    { name: 'Neubausiedlung', x: 1104, y: 3248, frist: 150 },
  ],
  abzug: 1,
  trinkgeld: [35, 27, 16],
};

export const KURIERFAHRTEN: readonly KurierSpiel[] = [PIZZABLITZ, BLUMENKURIER, PAKETRUNDE];
