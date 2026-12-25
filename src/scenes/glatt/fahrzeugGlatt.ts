/**
 * FZ-1 – Fahrzeuge im glatten Stil (OV-E1, Vorschlag A): Draufsicht mit runden Formen, weichen Verläufen und der dünnen
 * dunklen Kontur der Figuren statt Pixelkanten. Gezeichnet zur Laufzeit in vierfacher Auflösung und im Spiel stufenlos
 * nach der Fahrtrichtung gedreht (statt 32 vorgerenderter Richtungen). Der Schatten ist ein eigenes Bild, das unter dem
 * Fahrzeug immer nach Südosten fällt wie bei Gebäuden, Ständen und Figuren. Reine Zeichenfunktionen ohne Phaser
 * (Unit-Tests). Farben aus Palette v2.
 *
 * Zeichenlage: Front nach Osten (heading 0), Fahrzeugmitte im Rahmenmittelpunkt. Grundmaße = Kollision
 * (`VEHICLE_PARAMS`), damit Bild und Fahrphysik übereinstimmen.
 */
import { rund, type Zeichenflaeche } from './figurGlatt';
export type { Zeichenflaeche };

export type GlattFahrzeugArt = 'kleinwagen' | 'lieferwagen' | 'bus' | 'traktor' | 'fahrrad' | 'fahrrad-leer';

/** Grundmaße (Länge × Breite in Weltpixeln) wie die Kollision; Rahmen mit Rand für Spiegel, Räder und Kontur. */
export const GLATT_FAHRZEUGE: Readonly<Record<GlattFahrzeugArt, { l: number; b: number }>> = {
  kleinwagen: { l: 44, b: 22 },
  lieferwagen: { l: 48, b: 22 },
  bus: { l: 72, b: 24 },
  traktor: { l: 34, b: 20 },
  fahrrad: { l: 22, b: 12 },
  'fahrrad-leer': { l: 22, b: 12 },
};

/** Rand um das Grundmaß (Weltpixel). */
export const FAHRZEUG_RAND = 4;
export const FAHRZEUG_AUFLOESUNG = 4;

export const rahmenGroesse = (art: GlattFahrzeugArt): { w: number; h: number } => {
  const m = GLATT_FAHRZEUGE[art];
  return { w: m.l + 2 * FAHRZEUG_RAND, h: m.b + 2 * FAHRZEUG_RAND };
};

/** Lack: dunkel, mittel, hell (Kante, Fläche, Glanz). */
export type Lack = readonly [string, string, string];

/** Lackfarben der Kleinwagen (Palette v2). Rot bleibt der Spielfigur vorbehalten. */
export const KLEINWAGEN_LACKE: readonly Lack[] = [
  ['#1d4f78', '#3a70c2', '#7fa8e0'], // blau
  ['#a69e99', '#f0e1c7', '#fbf3de'], // creme
  ['#2c7a4b', '#3fbf6f', '#8fdcaa'], // grün
  ['#b9761a', '#f8b425', '#fbd77a'], // gelb
  ['#1f6f86', '#3bbfd6', '#9fe3ec'], // türkis
  ['#5e3f8c', '#8e5cc4', '#bf9ee3'], // lila
];
export const KLEINWAGEN_LACK_NAMEN = ['blau', 'creme', 'gruen', 'gelb', 'tuerkis', 'lila'] as const;

/** Lack je Fahrzeug, deterministisch aus der Reihenfolge (wie `fahrzeugLack` im Pixel-Stil, mehr Farben). */
export const glattLackIndex = (index: number): number => ((index % KLEINWAGEN_LACKE.length) + KLEINWAGEN_LACKE.length) % KLEINWAGEN_LACKE.length;

const KONTUR = '#2e2c36';
const REIFEN = '#2e2c36';
const FELGE = '#5e5e68';
const GLAS: Lack = ['#3a4250', '#556070', '#8fb7c7'];
const SCHEINWERFER = '#fff6c8';
const RUECKLICHT = '#dc3132';
const SCHATTEN = 'rgba(22,20,27,';

/** Verlauf quer zur Fahrtrichtung: Kanten dunkler, Mitte hell (wirkt gewölbt und bleibt beim Drehen stimmig). */
function quer(c: Zeichenflaeche, y0: number, y1: number, lack: Lack): CanvasGradient {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, lack[0]);
  g.addColorStop(0.22, lack[1]);
  g.addColorStop(0.5, lack[2]);
  g.addColorStop(0.78, lack[1]);
  g.addColorStop(1, lack[0]);
  return g;
}

function flaeche(c: Zeichenflaeche, farbe: string | CanvasGradient, kontur = true): void {
  c.fillStyle = farbe;
  c.fill();
  if (kontur) c.stroke();
}

/** Rad als dunkles, rundes Rechteck (seitlich unter der Karosserie hervorstehend). */
function rad(c: Zeichenflaeche, x: number, y: number, l: number, b: number): void {
  rund(c, x, y, l, b, Math.min(b, l) / 2);
  flaeche(c, REIFEN);
}

function lichter(c: Zeichenflaeche, x0: number, x1: number, y0: number, y1: number, inset: number): void {
  c.fillStyle = SCHEINWERFER;
  c.beginPath();
  c.ellipse(x1 - 1.1, y0 + inset, 1.1, 1.6, 0, 0, Math.PI * 2);
  c.ellipse(x1 - 1.1, y1 - inset, 1.1, 1.6, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = RUECKLICHT;
  rund(c, x0 + 0.5, y0 + inset - 1.6, 1.3, 3.2, 0.6);
  c.fill();
  rund(c, x0 + 0.5, y1 - inset - 1.6, 1.3, 3.2, 0.6);
  c.fill();
}

/** Scheibe als Trapez (breit zur Karosseriemitte hin), Glas mit Lichtreflex. */
function scheibe(c: Zeichenflaeche, xa: number, xb: number, y0: number, y1: number, schraeg: number): void {
  const vorn = xb > xa;
  c.beginPath();
  c.moveTo(xa, y0);
  c.lineTo(xb, y0 + schraeg);
  c.lineTo(xb, y1 - schraeg);
  c.lineTo(xa, y1);
  c.closePath();
  const g = c.createLinearGradient(xa, 0, xb, 0);
  g.addColorStop(0, GLAS[vorn ? 1 : 2]);
  g.addColorStop(1, GLAS[vorn ? 2 : 1]);
  flaeche(c, g);
  c.globalAlpha = 0.55;
  c.strokeStyle = '#c9edf0';
  c.lineWidth = 0.6;
  c.beginPath();
  c.moveTo(xa + (xb - xa) * 0.3, y0 + 2);
  c.lineTo(xa + (xb - xa) * 0.7, y0 + 4);
  c.stroke();
  c.globalAlpha = 1;
  c.strokeStyle = KONTUR;
  c.lineWidth = 0.8;
}

function spiegel(c: Zeichenflaeche, x: number, y0: number, y1: number, farbe: string): void {
  rund(c, x, y0 - 1.6, 2, 2, 0.8);
  flaeche(c, farbe);
  rund(c, x, y1 - 0.4, 2, 2, 0.8);
  flaeche(c, farbe);
}

function kleinwagen(c: Zeichenflaeche, l: number, b: number, lack: Lack): void {
  const x0 = -l / 2, y0 = -b / 2;
  for (const x of [x0 + 6, x0 + l - 15]) {
    rad(c, x, y0 - 0.6, 9, 3);
    rad(c, x, y0 + b - 2.4, 9, 3);
  }
  spiegel(c, x0 + l * 0.62, y0, y0 + b, lack[1]);
  rund(c, x0, y0, l, b, 7);
  flaeche(c, quer(c, y0, y0 + b, lack));
  // Motorhaube mit Sicke, Kofferraumkante
  c.strokeStyle = lack[0];
  c.lineWidth = 0.5;
  c.beginPath();
  c.moveTo(x0 + l - 11, y0 + b / 2);
  c.lineTo(x0 + l - 3, y0 + b / 2);
  c.moveTo(x0 + 4.5, y0 + 4);
  c.lineTo(x0 + 4.5, y0 + b - 4);
  c.stroke();
  c.strokeStyle = KONTUR;
  c.lineWidth = 0.8;
  // Fahrgastzelle: Glasfläche rundum (vorn breit, hinten schmaler), darüber das gewölbte Dach mit Glanz
  rund(c, x0 + 9, y0 + 3, 23, b - 6, 4.5);
  const glas = c.createLinearGradient(x0 + 9, 0, x0 + 32, 0);
  glas.addColorStop(0, GLAS[1]);
  glas.addColorStop(0.5, GLAS[0]);
  glas.addColorStop(1, GLAS[2]);
  flaeche(c, glas);
  rund(c, x0 + 12, y0 + 3.6, 13, b - 7.2, 3.2);
  flaeche(c, quer(c, y0 + 3.6, y0 + b - 3.6, lack), false);
  c.globalAlpha = 0.55;
  rund(c, x0 + 14, y0 + b / 2 - 2.6, 8.5, 2, 1);
  flaeche(c, '#ffffff', false);
  c.globalAlpha = 0.6;
  c.strokeStyle = '#c9edf0';
  c.lineWidth = 0.6;
  c.beginPath();
  c.moveTo(x0 + 28, y0 + 5);
  c.lineTo(x0 + 30, y0 + 8);
  c.stroke();
  c.globalAlpha = 1;
  c.strokeStyle = KONTUR;
  c.lineWidth = 0.8;
  lichter(c, x0, x0 + l, y0, y0 + b, 3.6);
}

function lieferwagen(c: Zeichenflaeche, l: number, b: number): void {
  const x0 = -l / 2, y0 = -b / 2;
  for (const x of [x0 + 6, x0 + l - 13]) {
    rad(c, x, y0 - 0.6, 9, 3);
    rad(c, x, y0 + b - 2.4, 9, 3);
  }
  const kabine: Lack = ['#1d4f78', '#3a70c2', '#7fa8e0'];
  const kasten: Lack = ['#a69e99', '#f0e1c7', '#fbf3de'];
  spiegel(c, x0 + l - 13, y0, y0 + b, kabine[1]);
  // Kabine vorn
  rund(c, x0 + l - 16, y0 + 0.4, 16, b - 0.8, 6);
  flaeche(c, quer(c, y0, y0 + b, kabine));
  scheibe(c, x0 + l - 4.5, x0 + l - 10, y0 + 3, y0 + b - 3, 1.8);
  // Kasten mit Dachrippen und Logo-Streifen
  rund(c, x0, y0, l - 13, b, 2.5);
  flaeche(c, quer(c, y0, y0 + b, kasten));
  c.strokeStyle = '#c9c1ba';
  c.lineWidth = 0.7;
  c.beginPath();
  for (const x of [x0 + 8, x0 + 16, x0 + 24, x0 + 31]) {
    c.moveTo(x, y0 + 3);
    c.lineTo(x, y0 + b - 3);
  }
  c.stroke();
  c.strokeStyle = KONTUR;
  c.lineWidth = 0.8;
  rund(c, x0 + 1.5, y0 + b / 2 - 1.2, l - 16.5, 2.4, 1.2);
  flaeche(c, '#3bbfd6', false);
  lichter(c, x0, x0 + l, y0, y0 + b, 3.6);
}

function bus(c: Zeichenflaeche, l: number, b: number): void {
  const x0 = -l / 2, y0 = -b / 2;
  for (const x of [x0 + 9, x0 + l - 19]) {
    rad(c, x, y0 - 0.6, 10, 3);
    rad(c, x, y0 + b - 2.4, 10, 3);
  }
  const lack: Lack = ['#9a3324', '#be4329', '#ea6634'];
  spiegel(c, x0 + l - 5, y0, y0 + b, lack[1]);
  rund(c, x0, y0, l, b, 5);
  flaeche(c, quer(c, y0, y0 + b, lack));
  // Fensterband an beiden Seiten
  c.fillStyle = GLAS[1];
  for (const y of [y0 + 1.6, y0 + b - 3.4]) {
    rund(c, x0 + 4, y, l - 12, 1.8, 0.9);
    c.fill();
  }
  // Helles Dach mit Lüftungsklappen
  rund(c, x0 + 3, y0 + 4, l - 11, b - 8, 3);
  flaeche(c, quer(c, y0 + 4, y0 + b - 4, ['#c9c1ba', '#f0e1c7', '#fbf3de']));
  for (const x of [x0 + 13, x0 + 30, x0 + 47]) {
    rund(c, x, y0 + b / 2 - 3.5, 7, 7, 1.5);
    flaeche(c, '#c9c1ba');
    c.strokeStyle = '#a69e99';
    c.lineWidth = 0.5;
    c.beginPath();
    c.moveTo(x + 1.5, y0 + b / 2);
    c.lineTo(x + 5.5, y0 + b / 2);
    c.stroke();
    c.strokeStyle = KONTUR;
    c.lineWidth = 0.8;
  }
  // Frontscheibe mit Zielanzeige
  scheibe(c, x0 + l - 1.8, x0 + l - 7, y0 + 2.6, y0 + b - 2.6, 1.2);
  rund(c, x0 + l - 7.2, y0 + b / 2 - 4, 1.4, 8, 0.6);
  flaeche(c, '#f8b425', false);
  lichter(c, x0, x0 + l, y0, y0 + b, 3.4);
}

function traktor(c: Zeichenflaeche, l: number, b: number): void {
  const x0 = -l / 2, y0 = -b / 2;
  const lack: Lack = ['#9a3324', '#be4329', '#ea6634'];
  // Große Hinterräder mit Profil, kleine Vorderräder
  for (const [x, w, d] of [[x0 + 1, 12, 5], [x0 + l - 9, 7, 3.6]] as const) {
    for (const y of [y0 - 0.5, y0 + b + 0.5 - d]) {
      rad(c, x, y, w, d);
      c.strokeStyle = FELGE;
      c.lineWidth = 0.6;
      c.beginPath();
      for (let i = x + 1.6; i < x + w - 1; i += 2) {
        c.moveTo(i, y + 0.8);
        c.lineTo(i, y + d - 0.8);
      }
      c.stroke();
      c.strokeStyle = KONTUR;
      c.lineWidth = 0.8;
    }
  }
  // Motorhaube schmal vorn, mit Kühlerschlitzen und Auspuff
  rund(c, x0 + 14, y0 + 5.5, l - 14, b - 11, 3);
  flaeche(c, quer(c, y0 + 5.5, y0 + b - 5.5, lack));
  c.strokeStyle = lack[0];
  c.lineWidth = 0.5;
  c.beginPath();
  for (const x of [x0 + 22, x0 + 25, x0 + 28]) {
    c.moveTo(x, y0 + 7.5);
    c.lineTo(x, y0 + b - 7.5);
  }
  c.stroke();
  c.strokeStyle = KONTUR;
  c.lineWidth = 0.8;
  c.beginPath();
  c.arc(x0 + 17, y0 + 7.8, 1.2, 0, Math.PI * 2);
  flaeche(c, '#46454c');
  // Kabine mit hellem Dach
  rund(c, x0 + 2, y0 + 3.5, 14, b - 7, 3);
  flaeche(c, quer(c, y0 + 3.5, y0 + b - 3.5, lack));
  rund(c, x0 + 3.5, y0 + 5, 11, b - 10, 2.5);
  flaeche(c, quer(c, y0 + 5, y0 + b - 5, ['#c9c1ba', '#f0e1c7', '#fbf3de']));
  c.fillStyle = SCHEINWERFER;
  c.beginPath();
  c.ellipse(x0 + l - 0.9, y0 + 7, 0.9, 1.2, 0, 0, Math.PI * 2);
  c.ellipse(x0 + l - 0.9, y0 + b - 7, 0.9, 1.2, 0, 0, Math.PI * 2);
  c.fill();
}

/** FA-1: Aussehen der Fahrerin bzw. des Fahrers (von oben: Jacke, Haare, Schirmmütze ja/nein). */
export interface FahrerAussehen {
  readonly jacke: Lack;
  readonly haare: Lack;
  readonly muetze: boolean;
  /** KS-1: Hut von oben (Farbe, Breite der Krempe) und Farbe eines Rückenteils. */
  readonly hut?: { readonly farbe: Lack; readonly krempe: number };
  readonly ruecken?: string;
}

/** Standardfigur: rote Jacke, braunes Haar, Schirmmütze. */
export const STANDARD_FAHRER: FahrerAussehen = { jacke: ['#9a3324', '#dc3132', '#ea6634'], haare: ['#4e3524', '#7a5434', '#a87c4e'], muetze: true };

function fahrrad(c: Zeichenflaeche, l: number, b: number, mitFahrer: boolean, fahrer: FahrerAussehen = STANDARD_FAHRER): void {
  const { jacke: JACKE, haare: HAARE } = fahrer;
  const x0 = -l / 2, m = 0;
  // Räder (von oben schmal), Rahmen, Lenker
  for (const x of [x0 + 0.5, x0 + l - 7.5]) {
    rund(c, x, m - 1, 7, 2, 1);
    flaeche(c, REIFEN);
  }
  c.lineWidth = 1.6;
  c.strokeStyle = KONTUR;
  c.beginPath();
  c.moveTo(x0 + 4, m);
  c.lineTo(x0 + l - 5, m);
  c.stroke();
  c.lineWidth = 0.9;
  c.strokeStyle = '#3fbf6f';
  c.beginPath();
  c.moveTo(x0 + 4, m);
  c.lineTo(x0 + l - 5, m);
  c.stroke();
  c.strokeStyle = KONTUR;
  c.lineWidth = 1.1;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x0 + l - 6, m - b / 2 + 1.2);
  c.lineTo(x0 + l - 6, m + b / 2 - 1.2);
  c.stroke();
  c.lineWidth = 0.8;
  c.fillStyle = SCHEINWERFER;
  c.beginPath();
  c.arc(x0 + l - 0.6, m, 0.7, 0, Math.PI * 2);
  c.fill();
  if (!mitFahrer) {
    // Sattel und Gepäckträger
    rund(c, x0 + 6.5, m - 1.3, 3.5, 2.6, 1.2);
    flaeche(c, '#46454c');
    rund(c, x0 + 2.5, m - 1.6, 3.5, 3.2, 0.8);
    flaeche(c, '#a69e99');
    return;
  }
  // Fahrerin bzw. Fahrer von oben: Arme zum Lenker, Schultern in roter Jacke, Kopf mit Haaren
  c.lineWidth = 1.8;
  c.strokeStyle = KONTUR;
  c.beginPath();
  c.moveTo(x0 + 10, m - 5);
  c.lineTo(x0 + l - 6.5, m - b / 2 + 1.8);
  c.moveTo(x0 + 10, m + 5);
  c.lineTo(x0 + l - 6.5, m + b / 2 - 1.8);
  c.stroke();
  c.lineWidth = 1;
  c.strokeStyle = JACKE[1];
  c.stroke();
  c.strokeStyle = KONTUR;
  c.lineWidth = 0.8;
  // Etwas größer als das Fahrrad, damit die Figur neben den stehenden Figuren (Schrägansicht) nicht zu klein wirkt.
  rund(c, x0 + 5.5, m - b / 2 - 1.4, 8, b + 2.8, 4);
  flaeche(c, quer(c, m - b / 2 - 1.4, m + b / 2 + 1.4, JACKE));
  if (fahrer.ruecken) {
    rund(c, x0 + 3.6, m - 3.4, 4.2, 6.8, 1.4);
    flaeche(c, fahrer.ruecken);
  }
  c.beginPath();
  c.arc(x0 + 10.5, m, 3.9, 0, Math.PI * 2);
  const g = c.createLinearGradient(x0 + 7, m - 4, x0 + 14, m + 4);
  g.addColorStop(0, HAARE[2]);
  g.addColorStop(0.5, HAARE[1]);
  g.addColorStop(1, HAARE[0]);
  flaeche(c, g);
  if (fahrer.hut) {
    const { farbe, krempe } = fahrer.hut;
    if (krempe > 0) {
      c.beginPath();
      c.arc(x0 + 10.5, m, 3.9 + krempe, 0, Math.PI * 2);
      flaeche(c, farbe[1]);
    }
    c.beginPath();
    c.arc(x0 + 10.5, m, krempe > 0 ? 3.1 : 3.9, 0, Math.PI * 2);
    flaeche(c, quer(c, m - 3.9, m + 3.9, farbe));
  }
  if (!fahrer.muetze) return;
  // Schirm der Mütze nach vorn
  c.beginPath();
  c.ellipse(x0 + 14.2, m, 1.5, 2.8, 0, -Math.PI / 2, Math.PI / 2);
  flaeche(c, HAARE[0]);
}

/**
 * Zeichnet ein Fahrzeug in den Rahmen (0, 0)–(`rahmenGroesse`) in Weltpixeln, Front nach Osten. Der Aufrufer skaliert
 * die Fläche vorher auf die Texturauflösung. `lack` gilt für Kleinwagen, `fahrer` für das Fahrrad mit Spielfigur (FA-1).
 */
export function zeichneFahrzeug(c: Zeichenflaeche, art: GlattFahrzeugArt, lack: Lack = KLEINWAGEN_LACKE[0]!, fahrer: FahrerAussehen = STANDARD_FAHRER): void {
  const { l, b } = GLATT_FAHRZEUGE[art];
  const { w, h } = rahmenGroesse(art);
  c.save();
  c.translate(w / 2, h / 2);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.lineWidth = 0.8;
  c.strokeStyle = KONTUR;
  if (art === 'kleinwagen') kleinwagen(c, l, b, lack);
  else if (art === 'lieferwagen') lieferwagen(c, l, b);
  else if (art === 'bus') bus(c, l, b);
  else if (art === 'traktor') traktor(c, l, b);
  else fahrrad(c, l, b, art === 'fahrrad', fahrer);
  c.restore();
}

/** Versatz des Schattens unter dem Fahrzeug (Weltpixel, nach Südosten wie bei Gebäuden und Figuren). */
export const SCHATTEN_VERSATZ = { x: 1.5, y: 2.5 } as const;

/**
 * Weicher Bodenschatten in Fahrzeugform (mehrere Lagen mit geringer Deckkraft statt Unschärfefilter, den nicht jeder
 * Browser auf Canvas kennt).
 */
export function zeichneSchatten(c: Zeichenflaeche, art: GlattFahrzeugArt): void {
  const { l, b } = GLATT_FAHRZEUGE[art];
  const { w, h } = rahmenGroesse(art);
  const fahrrad = art === 'fahrrad' || art === 'fahrrad-leer';
  c.save();
  c.translate(w / 2, h / 2);
  for (const [aus, a] of [[1.6, 0.06], [0.9, 0.08], [0.2, 0.12]] as const) {
    const bb = fahrrad ? b * 0.5 : b;
    rund(c, -l / 2 - aus + 0.5, -bb / 2 - aus, l + 2 * aus - 1, bb + 2 * aus, (fahrrad ? 2 : 6) + aus);
    c.fillStyle = `${SCHATTEN}${a})`;
    c.fill();
  }
  c.restore();
}
