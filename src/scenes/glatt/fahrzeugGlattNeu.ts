/**
 * FZ-2 – Fahrzeuge der Welten 2 bis 4 im glatten Stil: Motorroller, Taxi, Müllwagen (ab Termstadt), Cabrio, Quad,
 * Kipplaster (ab Achsenburg), Geländewagen, Wohnmobil, Holztransporter und Postauto (Wurzelburg). Zeichenlage und Rahmen wie
 * in `fahrzeugGlatt.ts`. Ohne reale Marken oder Logos; Rot bleibt der Spielfigur vorbehalten.
 */
import type { FahrzeugAnsicht } from '../../entities/vehicle';
import { rund, type Zeichenflaeche } from './figurGlatt';
import { FELGE, GLAS, KONTUR, SCHEINWERFER, flaeche, lichter, quer, rad, scheibe, spiegel, type FahrerAussehen, type Lack } from './fahrzeugFormen';

type NeueArt = Exclude<FahrzeugAnsicht, 'kleinwagen' | 'lieferwagen' | 'bus' | 'traktor' | 'fahrrad' | 'fahrrad-leer'>;
type Maler = (c: Zeichenflaeche, l: number, b: number, fahrer: FahrerAussehen) => void;

const CREME: Lack = ['#a69e99', '#f0e1c7', '#fbf3de'];
const GRAU: Lack = ['#5e5e68', '#8d8b90', '#c9c1ba'];
const DUNKEL: Lack = ['#2e2c36', '#46454c', '#5e5e68'];
const GELB: Lack = ['#b9761a', '#f8b425', '#fbd77a'];
const ORANGE: Lack = ['#b4581c', '#ea8a34', '#f7b877'];
const GRUEN: Lack = ['#2c7a4b', '#3fbf6f', '#8fdcaa'];
const OLIV: Lack = ['#4b5a34', '#74884e', '#a5b67c'];
const TUERKIS: Lack = ['#1f6f86', '#3bbfd6', '#9fe3ec'];
const BLAU: Lack = ['#1d4f78', '#3a70c2', '#7fa8e0'];
const HOLZ: Lack = ['#4e3524', '#8a6038', '#b98a56'];
const LEDER = '#8a6038';

/** Gewölbtes, abgerundetes Karosserieteil. */
function teil(c: Zeichenflaeche, x: number, y: number, l: number, b: number, r: number, lack: Lack, kontur = true): void {
  rund(c, x, y, l, b, r);
  flaeche(c, quer(c, y, y + b, lack), kontur);
}

function linien(c: Zeichenflaeche, farbe: string, breite: number, ...strecken: readonly (readonly [number, number, number, number])[]): void {
  c.strokeStyle = farbe;
  c.lineWidth = breite;
  c.beginPath();
  for (const [ax, ay, bx, by] of strecken) {
    c.moveTo(ax, ay);
    c.lineTo(bx, by);
  }
  c.stroke();
  c.strokeStyle = KONTUR;
  c.lineWidth = 0.8;
}

function scheibenrund(c: Zeichenflaeche, x: number, y: number, r: number, farbe: string, kontur = true): void {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  flaeche(c, farbe, kontur);
}

function raeder(c: Zeichenflaeche, b: number, laenge: number, ...xs: readonly number[]): void {
  for (const x of xs) {
    rad(c, x, -b / 2 - 0.6, laenge, 3);
    rad(c, x, b / 2 - 2.4, laenge, 3);
  }
}

/** Spielfigur von oben: Arme zum Lenker (`griffX`, ±`griffY`), Schultern, Kopf und ggf. Mützenschirm. */
function person(c: Zeichenflaeche, x: number, y: number, breite: number, griffX: number, griffY: number, f: FahrerAussehen): void {
  for (const [farbe, dicke] of [[KONTUR, 2.6], [f.jacke[1], 1.7]] as const) {
    linien(c, farbe, dicke, [x, y - breite / 2 + 2, griffX, y - griffY], [x, y + breite / 2 - 2, griffX, y + griffY]);
  }
  teil(c, x - 4, y - breite / 2, 7.5, breite, 3.6, f.jacke);
  if (f.ruecken) {
    rund(c, x - 5.9, y - 3.4, 4.2, 6.8, 1.4);
    flaeche(c, f.ruecken);
  }
  c.beginPath();
  c.arc(x + 0.8, y, 3.8, 0, Math.PI * 2);
  const g = c.createLinearGradient(x - 3, y - 4, x + 4, y + 4);
  g.addColorStop(0, f.haare[2]);
  g.addColorStop(0.5, f.haare[1]);
  g.addColorStop(1, f.haare[0]);
  flaeche(c, g);
  if (f.hut) {
    const { farbe, krempe } = f.hut;
    if (krempe > 0) scheibenrund(c, x + 0.8, y, 3.8 + krempe, farbe[1]);
    c.beginPath();
    c.arc(x + 0.8, y, krempe > 0 ? 3 : 3.8, 0, Math.PI * 2);
    flaeche(c, quer(c, y - 3.8, y + 3.8, farbe));
  }
  if (!f.muetze) return;
  c.beginPath();
  c.ellipse(x + 4.4, y, 1.5, 2.8, 0, -Math.PI / 2, Math.PI / 2);
  flaeche(c, f.haare[0]);
}

const motorroller = (mitFahrer: boolean): Maler => (c, l, b, fahrer) => {
  const x0 = -l / 2;
  rad(c, x0 + 0.5, -1.6, 7, 3.2);
  rad(c, x0 + l - 6.5, -1.4, 6, 2.8);
  // Trittbrett, Heckverkleidung mit Sitzbank, Frontschild
  teil(c, x0 + 7, -3, 10, 6, 2, GRAU);
  teil(c, x0 + 1.5, -4, 11, 8, 3.5, TUERKIS);
  teil(c, x0 + 15, -4.4, 4.6, 8.8, 2.2, TUERKIS);
  linien(c, KONTUR, 1.3, [x0 + l - 6, -b / 2 + 0.8, x0 + l - 6, b / 2 - 0.8]);
  scheibenrund(c, x0 + l - 3.6, 0, 1.4, SCHEINWERFER);
  if (mitFahrer) person(c, x0 + 8.5, 0, b + 2, x0 + l - 6.5, b / 2 - 1.4, fahrer);
  else {
    teil(c, x0 + 4.5, -2.5, 8, 5, 2.4, ['#4e3524', LEDER, '#b98a56']);
    teil(c, x0 + 0.6, -2.4, 3.6, 4.8, 1, DUNKEL);
  }
};

const quad = (mitFahrer: boolean): Maler => (c, l, b, fahrer) => {
  const x0 = -l / 2, y0 = -b / 2;
  for (const x of [x0 + 1, x0 + l - 9]) {
    for (const y of [y0 - 0.5, y0 + b - 4.5]) {
      rad(c, x, y, 8, 5);
      linien(c, FELGE, 0.6, [x + 2, y + 1, x + 2, y + 4], [x + 4, y + 1, x + 4, y + 4], [x + 6, y + 1, x + 6, y + 4]);
    }
  }
  linien(c, KONTUR, 1.6, [x0 + 5, y0 + 4, x0 + 5, y0 + b - 4], [x0 + l - 5, y0 + 4, x0 + l - 5, y0 + b - 4]);
  // Kotflügel vorn und hinten, schmaler Rumpf, Gepäckträger
  teil(c, x0 + 1.5, y0 + 3.2, 9, b - 6.4, 3, ORANGE);
  teil(c, x0 + l - 10, y0 + 3.2, 9, b - 6.4, 3.4, ORANGE);
  teil(c, x0 + 6, -3.4, l - 11, 6.8, 3, ORANGE);
  linien(c, DUNKEL[1], 0.7, [x0 + 2.8, -3.6, x0 + 2.8, 3.6], [x0 + 4.6, -3.6, x0 + 4.6, 3.6]);
  linien(c, KONTUR, 1.4, [x0 + 18, y0 + 2, x0 + 18, y0 + b - 2]);
  for (const y of [-3, 3]) scheibenrund(c, x0 + l - 2, y, 1.1, SCHEINWERFER, false);
  if (mitFahrer) person(c, x0 + 10.5, 0, 14, x0 + 17.5, b / 2 - 2.8, fahrer);
  else teil(c, x0 + 6.5, -2.4, 9, 4.8, 2.2, DUNKEL);
};

const cabrio = (mitFahrer: boolean): Maler => (c, l, b, fahrer) => {
  const x0 = -l / 2, y0 = -b / 2;
  raeder(c, b, 9, x0 + 6, x0 + l - 15);
  spiegel(c, x0 + l * 0.6, y0, y0 + b, TUERKIS[1]);
  teil(c, x0, y0, l, b, 8, TUERKIS);
  linien(c, TUERKIS[0], 0.5, [x0 + l - 13, -4, x0 + l - 3, -3], [x0 + l - 13, 4, x0 + l - 3, 3]);
  // Offener Innenraum mit gefaltetem Verdeck, zwei Sitzen und Lenkrad
  rund(c, x0 + 10, y0 + 3, 19, b - 6, 3.5);
  flaeche(c, '#46454c');
  teil(c, x0 + 6.5, y0 + 3, 5, b - 6, 2.2, HOLZ);
  for (const y of [-7, 1]) {
    teil(c, x0 + 13, y, 7.5, 6, 2, CREME);
    teil(c, x0 + 12.2, y + 0.5, 2.4, 5, 1.1, HOLZ);
  }
  linien(c, KONTUR, 1.2, [x0 + 24, -6.2, x0 + 24, -1.8]);
  scheibe(c, x0 + 27, x0 + 31.5, y0 + 2.6, y0 + b - 2.6, 1.6);
  lichter(c, x0, x0 + l, y0, y0 + b, 3.8);
  if (mitFahrer) person(c, x0 + 17, -4, 9, x0 + 23.6, 2, fahrer);
};

const taxi: Maler = (c, l, b) => {
  const x0 = -l / 2, y0 = -b / 2;
  raeder(c, b, 9, x0 + 6, x0 + l - 15);
  spiegel(c, x0 + l * 0.62, y0, y0 + b, CREME[1]);
  teil(c, x0, y0, l, b, 6.5, CREME);
  // Karoband an beiden Flanken
  c.fillStyle = KONTUR;
  for (let i = 0; i < 9; i++) for (const y of [y0 + 1.1, y0 + b - 2.9]) {
    c.beginPath();
    rund(c, x0 + 8 + i * 2.6, y + (i % 2) * 0.9, 1.6, 0.9, 0.1);
    c.fill();
  }
  rund(c, x0 + 8, y0 + 3.4, 24, b - 6.8, 4);
  flaeche(c, GLAS[1]);
  scheibe(c, x0 + 26, x0 + 32, y0 + 3.4, y0 + b - 3.4, 1.4);
  teil(c, x0 + 11.5, y0 + 4, 14.5, b - 8, 3, CREME, false);
  // Dachschild
  teil(c, x0 + 17, -5, 4.4, 10, 1.4, GELB);
  linien(c, KONTUR, 0.7, [x0 + 19.2, -3, x0 + 19.2, 3]);
  lichter(c, x0, x0 + l, y0, y0 + b, 3.6);
};

/** Führerhaus eines Lastwagens am vorderen Ende (`tiefe` px lang). */
function fuehrerhaus(c: Zeichenflaeche, l: number, b: number, tiefe: number, lack: Lack): void {
  const x1 = l / 2, y0 = -b / 2;
  spiegel(c, x1 - 5, y0 + 0.4, y0 + b - 0.4, lack[1]);
  teil(c, x1 - tiefe, y0 + 0.6, tiefe, b - 1.2, 3.6, lack);
  scheibe(c, x1 - 1.8, x1 - 6, y0 + 2.8, y0 + b - 2.8, 1.2);
}

const muellwagen: Maler = (c, l, b) => {
  const x0 = -l / 2, y0 = -b / 2;
  raeder(c, b, 9, x0 + 7, x0 + 17, x0 + l - 13);
  fuehrerhaus(c, l, b, 14, ORANGE);
  teil(c, x0 + 8, y0, l - 23, b, 2.6, ORANGE);
  linien(c, ORANGE[0], 0.7, ...[16, 23, 30, 37].map((d) => [x0 + d, y0 + 2.5, x0 + d, y0 + b - 2.5] as const));
  // Heckklappe mit Schüttung und Warnstreifen
  teil(c, x0, y0 + 1.4, 9.5, b - 2.8, 2.4, GRAU);
  teil(c, x0 + 1.6, y0 + 4.4, 4.2, b - 8.8, 1.4, DUNKEL);
  linien(c, CREME[2], 1.3, [x0 + 12, -4, x0 + 12, 4], [x0 + 40, -4, x0 + 40, 4]);
  for (const y of [y0 + 4, y0 + b - 4]) scheibenrund(c, x0 + l - 11, y, 1.5, GELB[1]);
  lichter(c, x0, x0 + l, y0, y0 + b, 3.6);
};

const kipplaster: Maler = (c, l, b) => {
  const x0 = -l / 2, y0 = -b / 2;
  raeder(c, b, 9, x0 + 5, x0 + 15, x0 + l - 13);
  fuehrerhaus(c, l, b, 14, GELB);
  // Mulde mit Kiesladung
  teil(c, x0, y0, l - 16, b, 2.2, GELB);
  rund(c, x0 + 2.4, y0 + 2.6, l - 20.8, b - 5.2, 1.6);
  flaeche(c, '#5e5e68');
  teil(c, x0 + 4, y0 + 4, l - 24.5, b - 8, 5, ['#8d8b90', '#b3aca4', '#d8d1c6'], false);
  for (let i = 0; i < 26; i++) scheibenrund(c, x0 + 6.5 + ((i * 7.3) % (l - 30)), -6 + ((i * 5.1) % 12), 0.7 + (i % 3) * 0.25, i % 2 ? '#8d8b90' : '#e9e2d6', false);
  linien(c, GELB[0], 0.8, [x0 + l - 18, y0 + 2.4, x0 + l - 18, y0 + b - 2.4]);
  lichter(c, x0, x0 + l, y0, y0 + b, 3.6);
};

const gelaendewagen: Maler = (c, l, b) => {
  const x0 = -l / 2, y0 = -b / 2;
  raeder(c, b, 10, x0 + 6, x0 + l - 15);
  spiegel(c, x0 + l - 17, y0 + 1, y0 + b - 1, OLIV[1]);
  // Ersatzrad am Heck, kantige Karosserie, Stoßfänger
  teil(c, x0, -4, 3.6, 8, 1.6, DUNKEL);
  teil(c, x0 + 2.6, y0 + 0.8, l - 3.6, b - 1.6, 3, OLIV);
  teil(c, x0 + l - 2.4, y0 + 2.4, 2.4, b - 4.8, 1, DUNKEL);
  linien(c, OLIV[0], 0.6, [x0 + l - 12, -5, x0 + l - 4, -5], [x0 + l - 12, 5, x0 + l - 4, 5]);
  rund(c, x0 + 5, y0 + 3, 27, b - 6, 2.4);
  flaeche(c, GLAS[1]);
  scheibe(c, x0 + 27.5, x0 + 32, y0 + 3, y0 + b - 3, 0.8);
  // Dach mit Träger und Kiste
  teil(c, x0 + 7, y0 + 4, 20, b - 8, 2, OLIV);
  linien(c, KONTUR, 0.8, [x0 + 8.5, y0 + 5.6, x0 + 25.5, y0 + 5.6], [x0 + 8.5, y0 + b - 5.6, x0 + 25.5, y0 + b - 5.6], ...[11, 17, 23].map((d) => [x0 + d, y0 + 5.6, x0 + d, y0 + b - 5.6] as const));
  teil(c, x0 + 9.5, -4, 8, 8, 1, HOLZ);
  lichter(c, x0 + 2.6, x0 + l, y0, y0 + b, 4);
};

const wohnmobil: Maler = (c, l, b) => {
  const x0 = -l / 2, y0 = -b / 2;
  raeder(c, b, 9, x0 + 9, x0 + l - 14);
  spiegel(c, x0 + l - 9, y0 + 0.4, y0 + b - 0.4, CREME[1]);
  teil(c, x0 + l - 16, y0 + 1, 16, b - 2, 5, CREME);
  scheibe(c, x0 + l - 3.6, x0 + l - 9, y0 + 3.2, y0 + b - 3.2, 1.6);
  teil(c, x0, y0, l - 9, b, 3.4, CREME);
  // Zierstreifen, Dachluken, Solarmodul, zusammengerollte Markise
  linien(c, GRUEN[1], 1.3, [x0 + 3, y0 + 2.4, x0 + l - 12, y0 + 2.4], [x0 + 3, y0 + b - 4.6, x0 + l - 12, y0 + b - 4.6]);
  teil(c, x0 + 6, y0 + b - 3.2, 28, 2.4, 1.2, ORANGE);
  for (const x of [x0 + 5, x0 + 38]) {
    rund(c, x, -4, 7, 7, 1.5);
    flaeche(c, GLAS[2]);
  }
  rund(c, x0 + 16, -5, 17, 9, 0.8);
  flaeche(c, BLAU[0]);
  linien(c, BLAU[2], 0.5, [x0 + 21.6, -4.4, x0 + 21.6, 3.4], [x0 + 27.3, -4.4, x0 + 27.3, 3.4], [x0 + 16.6, -0.5, x0 + 32.4, -0.5]);
  lichter(c, x0, x0 + l, y0, y0 + b, 4);
};

const holztransporter: Maler = (c, l, b) => {
  const x0 = -l / 2, y0 = -b / 2;
  raeder(c, b, 9, x0 + 5, x0 + 15, x0 + 38, x0 + l - 12);
  teil(c, x0 + 1, y0 + 3, l - 12, b - 6, 1.6, DUNKEL);
  fuehrerhaus(c, l, b, 14, GRUEN);
  // Fünf Stämme mit hellen Schnittflächen am Heck, darüber Rungen und Spanngurte
  for (let i = 0; i < 5; i++) {
    const y = y0 + 1.2 + i * 4.35;
    const v = (i * 3) % 4;
    teil(c, x0 + v, y, l - 19 - v, 4.2, 1.8, HOLZ);
    c.beginPath();
    c.ellipse(x0 + v + 1.2, y + 2.1, 1.1, 1.8, 0, 0, Math.PI * 2);
    flaeche(c, '#e6c48e');
  }
  linien(c, GRAU[1], 1.6, ...[12, 30, 46].map((d) => [x0 + d, y0 + 0.6, x0 + d, y0 + b - 0.6] as const));
  lichter(c, x0, x0 + l, y0, y0 + b, 3.6);
};

const postauto: Maler = (c, l, b) => {
  const x0 = -l / 2, y0 = -b / 2;
  raeder(c, b, 8, x0 + 6, x0 + l - 13);
  spiegel(c, x0 + l - 12, y0, y0 + b, GELB[1]);
  teil(c, x0 + l - 16, y0 + 0.4, 16, b - 0.8, 6, GELB);
  scheibe(c, x0 + l - 4.5, x0 + l - 10, y0 + 3, y0 + b - 3, 1.8);
  teil(c, x0, y0, l - 12, b, 3, GELB);
  // Briefumschlag auf dem Dach (kein reales Logo)
  rund(c, x0 + 8.5, -6, 9, 12, 1);
  flaeche(c, CREME[2]);
  linien(c, KONTUR, 0.7, [x0 + 17, -5.4, x0 + 12.5, 0], [x0 + 12.5, 0, x0 + 17, 5.4]);
  linien(c, GELB[0], 0.7, [x0 + 4, y0 + 3, x0 + 4, y0 + b - 3], [x0 + 23, y0 + 3, x0 + 23, y0 + b - 3]);
  lichter(c, x0, x0 + l, y0, y0 + b, 3.6);
};

/** Zeichenfunktionen der neuen Arten; Aufruf mit Fahrzeugmitte im Ursprung (`zeichneFahrzeug`). */
export const NEUE_ARTEN: Readonly<Record<NeueArt, Maler>> = {
  motorroller: motorroller(true),
  'motorroller-leer': motorroller(false),
  quad: quad(true),
  'quad-leer': quad(false),
  cabrio: cabrio(true),
  'cabrio-leer': cabrio(false),
  taxi, muellwagen, kipplaster, gelaendewagen, wohnmobil, holztransporter, postauto,
};
