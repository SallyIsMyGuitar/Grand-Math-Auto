/**
 * TB – Darstellung der Kulissen (leben/kulissen.ts): Marktstände, Tische, Beete, Wimpelketten, Wasserspiel und Personen mit
 * festem Platz. Jede Kulisse ist ein vorab gemaltes Canvas-Bild in doppelter Auflösung und wird nur im Ausschnitt gezeichnet;
 * je Bild bewegt sich nur, was sichtbar ist. Nur Palette v2, keine Asset-Dateien.
 */
import Phaser from 'phaser';
import { KULISSEN, kulisseRect, STATISTEN, WIMPEL, type Kulisse, type KulisseArt, type Statist, type Wimpel } from '../../leben/kulissen';
import type { Rect } from '../../world/types';
import { passantBild } from '../pixelArt/passanten';
import { beruehrt, nurImAusschnitt } from '../sichtpruefung';
import { textur } from './flussView';
import type { KindFactory } from './reaktionenView';

const S = 2;
type Ctx = CanvasRenderingContext2D;

const BODEN_TIEFE = 1;
/** Unter den bewegten Teilen aus `wahrzeichenView.ts` (2). */
const FAHRGESCHAEFT_TIEFE = 1.5;
/** Möbel und Stände unter den Figuren (4), Schirme und Wimpel darüber. */
const MOEBEL_TIEFE = 3;
const FIGUR_TIEFE = 4;
const HOCH_TIEFE = 8.5;

const KONTUR = '#2e2c36';
const CREME = '#fbf3de';
const HOLZ = '#a87c4e';
const HOLZ_DUNKEL = '#7a5434';
const BUNT = ['#dc3132', '#f8b425', '#4f8a2a', '#3a70c2', '#8e5cc4', '#ea6634'] as const;
const bunt = (i: number): string => BUNT[((i % BUNT.length) + BUNT.length) % BUNT.length]!;

function kasten(c: Ctx, x: number, y: number, w: number, h: number, r: number, farbe: string, rand = 1.2): void {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = farbe;
  c.fill();
  if (rand) {
    c.strokeStyle = KONTUR;
    c.lineWidth = rand;
    c.stroke();
  }
}

function punkt(c: Ctx, x: number, y: number, r: number, farbe: string, rand = 0): void {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = farbe;
  c.fill();
  if (rand) {
    c.strokeStyle = KONTUR;
    c.lineWidth = rand;
    c.stroke();
  }
}

function schatten(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = 'rgba(22,20,27,0.24)';
  c.beginPath();
  c.roundRect(x, y, w, h, 3);
  c.fill();
}

/** Warenauslage je Variante: Obst, Käse, Blumen, Brot, Honig, Gemüse. */
function maleStand(c: Ctx, v: number): void {
  schatten(c, -21, -9, 47, 26);
  kasten(c, -24, -4, 48, 18, 2, HOLZ);
  c.fillStyle = HOLZ_DUNKEL;
  c.fillRect(-23, 11, 46, 2);
  const farben = [['#dc3132', '#f8b425', '#4f8a2a'], ['#f8b425', '#fbf3de', '#d4ae6e'], ['#dc3132', '#8e5cc4', '#fbf3de'], ['#a87c4e', '#d4ae6e', '#7a5434'], ['#ea6634', '#f8b425', '#ea6634'], ['#ea6634', '#4f8a2a', '#8e5cc4']][v % 6]!;
  farben.forEach((f, i) => {
    const x = -22 + i * 15;
    kasten(c, x, 0, 14, 10, 1, v % 6 === 2 ? '#4f8a2a' : HOLZ_DUNKEL, 0.8);
    for (let k = 0; k < 6; k++) punkt(c, x + 3 + (k % 3) * 4, 3 + Math.floor(k / 3) * 4, 1.9, f, 0.5);
  });
  // Markise zur Rückseite, gestreift, mit Bogenkante
  const farbe = bunt(v);
  for (let i = 0; i < 8; i++) {
    const x = -26 + i * 6.5;
    c.fillStyle = i % 2 ? CREME : farbe;
    c.fillRect(x, -14, 6.6, 12);
    c.beginPath();
    c.arc(x + 3.25, -2, 3.25, 0, Math.PI);
    c.fill();
  }
  c.strokeStyle = KONTUR;
  c.lineWidth = 1.2;
  c.strokeRect(-26, -14, 52, 12);
}

function maleCafetisch(c: Ctx): void {
  schatten(c, -8, -7, 20, 20);
  punkt(c, 0, 0, 10, HOLZ, 1.2);
  punkt(c, -3, -3, 2.4, CREME, 0.8);
  punkt(c, 4, 2, 2.4, CREME, 0.8);
}

/** Sonnenschirm von oben: acht Felder, etwas neben der Tischmitte, damit die Gäste sichtbar bleiben. */
function maleSchirm(c: Ctx, v: number): void {
  const r = 15;
  for (let i = 0; i < 8; i++) {
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, r, (i / 4) * Math.PI, ((i + 1) / 4) * Math.PI);
    c.closePath();
    c.fillStyle = i % 2 ? CREME : bunt(v * 3);
    c.fill();
  }
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.strokeStyle = KONTUR;
  c.lineWidth = 1.2;
  c.stroke();
  punkt(c, 0, 0, 2, '#f8b425', 0.8);
}

function maleBiertisch(c: Ctx, v: number): void {
  schatten(c, -25, -12, 56, 30);
  for (const y of [-15, 10]) kasten(c, -27, y, 54, 5, 1.5, HOLZ_DUNKEL, 1);
  kasten(c, -28, -7, 56, 14, 2, HOLZ);
  c.fillStyle = HOLZ_DUNKEL;
  c.fillRect(-27, -0.5, 54, 1);
  [[-18, -3], [-4, 3], [9, -3], [20, 3]].forEach(([x, y], i) => punkt(c, x!, y!, 2.2, (i + v) % 2 ? '#f8b425' : CREME, 0.8));
  kasten(c, -1, -5, 6, 4, 1, bunt(v), 0.7);
}

function maleBuecherkiste(c: Ctx, v: number): void {
  schatten(c, -14, -5, 32, 14);
  kasten(c, -16, -7, 32, 14, 1.5, HOLZ);
  for (let i = 0; i < 9; i++) kasten(c, -14 + i * 3.1, -5 + (i % 3 === 0 ? 1 : 0), 2.8, 9, 0.4, i % 4 === 3 ? CREME : bunt(i + v * 2), 0.4);
}

function maleBeet(c: Ctx, v: number): void {
  kasten(c, -32, -14, 64, 28, 6, '#c9c1ba');
  kasten(c, -29, -11, 58, 22, 4, '#4f8a2a', 0.8);
  for (let i = 0; i < 24; i++) punkt(c, -25 + (i % 8) * 7.1, -7 + Math.floor(i / 8) * 7 + (i % 2), 2.5, i % 3 === 1 ? CREME : bunt(v * 3 + (i % 3)), 0.5);
}

function maleTeppich(c: Ctx): void {
  kasten(c, -30, -17, 60, 34, 2, '#dc3132');
  c.strokeStyle = '#f8b425';
  c.lineWidth = 1.5;
  c.strokeRect(-26.5, -13.5, 53, 27);
  // Offener Instrumentenkoffer mit Münzen
  kasten(c, -12, 5, 24, 9, 4, KONTUR, 1);
  kasten(c, -10, 6.5, 20, 6, 3, '#3a70c2', 0);
  for (const [x, y] of [[-5, 9], [0, 10], [4, 8.5], [7, 10]] as const) punkt(c, x, y, 1.2, '#f8b425');
}

function maleTroedel(c: Ctx, v: number): void {
  kasten(c, -22, -14, 44, 28, 1, ['#8e5cc4', '#3a70c2', '#ea6634'][v % 3]!);
  c.strokeStyle = 'rgba(251,243,222,0.6)';
  c.lineWidth = 1;
  c.strokeRect(-19.5, -11.5, 39, 23);
  // Vase, Bilderrahmen, Uhr, Teller, Bücherstapel
  punkt(c, -13, -4, 3.4, '#3bbfd6', 0.8);
  kasten(c, -6, -9, 11, 8, 0.5, '#f8b425', 0.8);
  kasten(c, -4, -7.5, 7, 5, 0, '#4f8a2a', 0);
  punkt(c, 13, -4, 4, CREME, 1);
  kasten(c, 12.6, -7, 0.9, 3.4, 0, KONTUR, 0);
  kasten(c, -16, 4, 9, 6, 0.5, '#dc3132', 0.8);
  punkt(c, 1, 6, 3.6, CREME, 0.8);
  punkt(c, 1, 6, 1.7, '#3a70c2');
  kasten(c, 9, 3, 8, 7, 0.5, HOLZ, 0.8);
}

function maleGeige(c: Ctx): void {
  c.rotate(-0.6);
  c.beginPath();
  c.ellipse(0, 0, 4.6, 2.8, 0, 0, Math.PI * 2);
  c.fillStyle = '#ea6634';
  c.fill();
  c.strokeStyle = KONTUR;
  c.lineWidth = 0.9;
  c.stroke();
  kasten(c, 4, -0.7, 6, 1.4, 0, KONTUR, 0);
}

function maleAkkordeon(c: Ctx): void {
  kasten(c, -7, -3, 14, 6, 1, CREME, 0.9);
  for (let x = -3; x <= 3; x += 2) kasten(c, x, -3, 0.8, 6, 0, KONTUR, 0);
  kasten(c, -8, -3.5, 4, 7, 1, '#dc3132', 0.9);
  kasten(c, 4, -3.5, 4, 7, 1, '#dc3132', 0.9);
}

const SPIEL_BILDER = 12;

/** Acht Strahlen fallen im Bogen ins Becken, dazu Ringe auf dem Wasser; `t` 0 bis 1 schließt nahtlos. */
function maleWasserspiel(c: Ctx, t: number): void {
  for (let i = 0; i < 2; i++) {
    const q = (t + i / 2) % 1;
    c.beginPath();
    c.arc(0, 0, 6 + q * 11, 0, Math.PI * 2);
    c.strokeStyle = `rgba(232,246,255,${0.7 * (1 - q)})`;
    c.lineWidth = 1.2;
    c.stroke();
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * Math.PI;
    for (let n = 0; n < 3; n++) {
      const q = (t + n / 3 + i * 0.14) % 1;
      punkt(c, Math.cos(a) * q * 14, Math.sin(a) * q * 14 - Math.sin(q * Math.PI) * 9, 1.7 - q * 0.6, `rgba(232,246,255,${0.95 - q * 0.4})`);
    }
  }
  punkt(c, 0, -6 - Math.sin(t * 2 * Math.PI), 2.6, '#ffffff');
}

function maleMast(c: Ctx): void {
  schatten(c, -2, -1, 9, 8);
  punkt(c, 0, 0, 4, HOLZ, 1.2);
  punkt(c, 0, 0, 1.5, HOLZ_DUNKEL);
}

/** Podest des Riesenrads aus Holzbohlen; Rad, Stützen und Gondeln zeichnet `wahrzeichenView.ts`. */
function malePodest(c: Ctx): void {
  schatten(c, -118, -116, 248, 248);
  kasten(c, -124, -124, 248, 248, 4, HOLZ_DUNKEL, 2);
  c.fillStyle = '#4e3524';
  for (let y = -112; y < 120; y += 14) c.fillRect(-122, y, 244, 2);
  punkt(c, 0, -14, 96, 'rgba(46,44,54,0.55)');
  // Kassenhaus und Geländer am Eingang
  kasten(c, 58, 84, 44, 30, 3, CREME, 1.5);
  kasten(c, 64, 92, 32, 12, 1, '#3bbfd6', 1);
  for (let x = 58; x < 102; x += 11) kasten(c, x, 80, 11, 7, 1, (x - 58) % 22 ? CREME : '#8e5cc4', 0.8);
}

function maleKarussellboden(c: Ctx): void {
  punkt(c, 4, 6, 78, 'rgba(22,20,27,0.24)');
  punkt(c, 0, 0, 79, '#c9c1ba', 1.5);
}

function figuerchen(c: Ctx, x: number, y: number, i: number): void {
  punkt(c, x, y + 3.5, 3.6, bunt(i), 0.8);
  punkt(c, x, y, 3.2, i % 3 ? '#ebc09b' : '#8d5a3b', 0.8);
  c.beginPath();
  c.arc(x, y - 0.4, 3.2, Math.PI, 2 * Math.PI);
  c.fillStyle = i % 2 ? '#4e3524' : '#2e2c36';
  c.fill();
}

function maleKettenboden(c: Ctx): void {
  punkt(c, 0, 0, 86, '#c9c1ba', 1.5);
  punkt(c, 0, 0, 80, '#a69e99');
  punkt(c, 0, 0, 26, HOLZ_DUNKEL, 1.5);
}

/** Drehender Teil von oben: Ketten, zwölf Sitze und das gestreifte Dach. */
function maleKettenkarussell(c: Ctx): void {
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * Math.PI;
    const [x, y] = [Math.cos(a) * 70, Math.sin(a) * 70];
    c.beginPath();
    c.moveTo(Math.cos(a) * 40, Math.sin(a) * 40);
    c.lineTo(x, y);
    c.strokeStyle = KONTUR;
    c.lineWidth = 1;
    c.stroke();
    punkt(c, x, y, 6, bunt(i), 1.2);
    punkt(c, x, y, 3.2, i % 3 ? '#4e3524' : '#d4ae6e', 0.8);
  }
  for (let i = 0; i < 16; i++) {
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 44, (i / 8) * Math.PI, ((i + 1) / 8) * Math.PI);
    c.closePath();
    c.fillStyle = i % 2 ? CREME : '#3a70c2';
    c.fill();
  }
  c.beginPath();
  c.arc(0, 0, 44, 0, Math.PI * 2);
  c.strokeStyle = KONTUR;
  c.lineWidth = 2;
  c.stroke();
  for (let i = 0; i < 16; i++) punkt(c, Math.cos((i / 8) * Math.PI) * 40, Math.sin((i / 8) * Math.PI) * 40, 1.8, '#f8b425');
  punkt(c, 0, 0, 9, '#f8b425', 1.5);
}

/** Gestell der Schiffschaukel; das Schiff hängt an der Achse oben. */
function maleSchaukelgestell(c: Ctx): void {
  kasten(c, -76, 26, 152, 22, 3, HOLZ_DUNKEL, 1.5);
  kasten(c, -76, 26, 152, 5, 2, HOLZ, 1);
  c.lineCap = 'round';
  for (const [b, f] of [[8, KONTUR], [5, '#dc3132']] as const) {
    c.strokeStyle = f;
    c.lineWidth = b;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(0, -42);
      c.lineTo(s * 46, 34);
      c.stroke();
    }
  }
}

function maleSchiff(c: Ctx): void {
  c.strokeStyle = KONTUR;
  c.lineWidth = 2;
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(s * 30, 52);
    c.stroke();
  }
  for (let i = 0; i < 6; i++) figuerchen(c, -30 + i * 12, 48, i);
  c.beginPath();
  c.moveTo(-56, 40);
  c.quadraticCurveTo(-44, 53, 0, 53);
  c.quadraticCurveTo(44, 53, 56, 40);
  c.quadraticCurveTo(48, 72, 0, 74);
  c.quadraticCurveTo(-48, 72, -56, 40);
  c.closePath();
  c.fillStyle = '#f8b425';
  c.fill();
  c.stroke();
  for (let i = 0; i < 5; i++) punkt(c, -28 + i * 14, 63, 3, '#3a70c2', 0.8);
  punkt(c, 0, 0, 5, '#f8b425', 1.5);
}

/** Bude von vorn: Dach, Theke mit Waren und Schild. Varianten: Zuckerwatte, Lose, Ringwerfen, Lebkuchen. */
function maleBude(c: Ctx, v: number): void {
  schatten(c, -32, -16, 74, 44);
  kasten(c, -34, -8, 68, 30, 2, HOLZ_DUNKEL, 1.5);
  kasten(c, -30, -4, 60, 14, 1, KONTUR, 0);
  figuerchen(c, v % 2 ? 12 : -12, 3, v * 2 + 1);
  for (let i = 0; i < 5; i++) {
    const x = (v % 2 ? -25 : 1) + i * 5.5;
    if (v === 0) {
      kasten(c, x - 0.5, 3, 1, 6, 0, CREME, 0);
      punkt(c, x, 1.5, 2.6, i % 2 ? '#f5a6c0' : CREME);
    } else if (v === 1) kasten(c, x - 2, 0, 4.5, 6, 0.5, bunt(i), 0.5);
    else if (v === 2) {
      c.beginPath();
      c.arc(x, 4, 2.4, 0, Math.PI * 2);
      c.strokeStyle = bunt(i);
      c.lineWidth = 1.4;
      c.stroke();
    } else {
      punkt(c, x - 1.2, 2.5, 1.9, '#a87c4e');
      punkt(c, x + 1.2, 2.5, 1.9, '#a87c4e');
      punkt(c, x, 4.6, 1.9, '#a87c4e');
    }
  }
  kasten(c, -36, 9, 72, 13, 2, HOLZ, 1.5);
  c.fillStyle = bunt(v + 2);
  for (let x = -32; x < 30; x += 13) c.fillRect(x, 12, 7, 7);
  for (let i = 0; i < 9; i++) {
    const x = -38 + i * 8.45;
    c.fillStyle = i % 2 ? CREME : bunt(v);
    c.fillRect(x, -24, 8.5, 17);
    c.beginPath();
    c.arc(x + 4.22, -7, 4.22, 0, Math.PI);
    c.fill();
  }
  c.strokeStyle = KONTUR;
  c.lineWidth = 1.4;
  c.strokeRect(-38, -24, 76, 17);
  kasten(c, -27, -22, 54, 11, 2, CREME, 1.2);
  schrift(c, ['Zuckerwatte', 'Lose', 'Ringwerfen', 'Lebkuchen'][v % 4]!, 0, -16, 8);
}

function schrift(c: Ctx, text: string, x: number, y: number, groesse: number, farbe = KONTUR): void {
  c.font = `700 ${groesse}px system-ui, sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = farbe;
  c.fillText(text, x, y);
}

function maleFestzelt(c: Ctx): void {
  schatten(c, -86, -50, 184, 112);
  for (let i = 0; i < 12; i++) {
    const x = -92 + i * (184 / 12);
    c.fillStyle = i % 2 ? CREME : '#3a70c2';
    c.fillRect(x, -56, 184 / 12 + 0.3, 88);
  }
  c.fillStyle = 'rgba(22,20,27,0.14)';
  c.fillRect(-92, -12, 184, 44);
  c.strokeStyle = KONTUR;
  c.lineWidth = 2;
  c.strokeRect(-92, -56, 184, 88);
  c.beginPath();
  c.moveTo(-92, -12);
  c.lineTo(92, -12);
  c.stroke();
  // Vorderseite mit offenem Eingang, dahinter gedeckte Tische
  kasten(c, -92, 32, 184, 24, 1, CREME, 2);
  kasten(c, -34, 32, 68, 24, 1, '#4e3524', 1.5);
  for (const x of [-22, 0, 22]) kasten(c, x - 8, 42, 16, 5, 1, HOLZ, 0.8);
  for (const x of [-22, 0, 22]) punkt(c, x, 40, 2.6, '#ebc09b', 0.7);
  kasten(c, -34, -4, 68, 16, 3, '#dc3132', 1.5);
  schrift(c, 'Festzelt', 0, 4.5, 11, CREME);
  for (const x of [-92, 0, 92]) {
    kasten(c, x - 1, -26, 2, 14, 0, KONTUR, 0);
    c.beginPath();
    c.moveTo(x + 1, -26);
    c.lineTo(x + 12, -22);
    c.lineTo(x + 1, -18);
    c.closePath();
    c.fillStyle = '#f8b425';
    c.fill();
    c.lineWidth = 0.8;
    c.stroke();
  }
}

/** Kiesweg mit unregelmäßigem Korn; die Streuung ist fest, damit jedes Bild gleich aussieht. */
function maleWeg(c: Ctx, w: number, h: number): void {
  c.beginPath();
  c.roundRect(-w / 2, -h / 2, w, h, 18);
  c.fillStyle = '#d4ae6e';
  c.fill();
  c.strokeStyle = 'rgba(122,84,52,0.45)';
  c.lineWidth = 2;
  c.stroke();
  for (let i = 0; i < (w * h) / 260; i++) {
    const [x, y] = [((i * 97.3) % (w - 16)) - w / 2 + 8, ((i * 53.7 + (i % 7) * 11) % (h - 12)) - h / 2 + 6];
    punkt(c, x, y, i % 3 ? 1 : 1.6, i % 2 ? 'rgba(122,84,52,0.35)' : 'rgba(251,243,222,0.55)');
  }
}

function maleFestschild(c: Ctx): void {
  for (const x of [-46, 42]) kasten(c, x, 0, 4, 13, 0, HOLZ_DUNKEL, 1);
  kasten(c, -52, -13, 104, 20, 4, '#dc3132', 1.6);
  schrift(c, 'Volksfest', 0, -2.5, 13, CREME);
  for (let i = 0; i < 8; i++) punkt(c, -46 + i * 13.2, i % 2 ? -10.5 : 4.5, 1.4, '#f8b425');
}

/** Ballontraube über der Verkäuferin bzw. dem Verkäufer. */
function maleBallons(c: Ctx): void {
  const p = [[-11, -8], [0, -13], [11, -8], [-6, 0], [6, 0]] as const;
  for (const [x, y] of p) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(1, 22);
    c.strokeStyle = 'rgba(46,44,54,0.7)';
    c.lineWidth = 0.7;
    c.stroke();
  }
  p.forEach(([x, y], i) => {
    punkt(c, x, y, 6.4, bunt(i), 1);
    punkt(c, x - 2, y - 2.2, 1.5, 'rgba(255,255,255,0.75)');
  });
}

/** Malfunktion und Bildgröße je Art; die Bilder ragen um Schatten und Konturen über die Kulisse hinaus. */
const BILD: Readonly<Partial<Record<KulisseArt, { readonly tiefe: number; readonly male: (c: Ctx, v: number, w: number, h: number) => void }>>> = {
  riesenrad: { tiefe: FAHRGESCHAEFT_TIEFE, male: malePodest },
  karussell: { tiefe: FAHRGESCHAEFT_TIEFE, male: maleKarussellboden },
  kettenkarussell: { tiefe: FAHRGESCHAEFT_TIEFE, male: maleKettenboden },
  schiffschaukel: { tiefe: MOEBEL_TIEFE, male: maleSchaukelgestell },
  bude: { tiefe: MOEBEL_TIEFE, male: maleBude },
  festzelt: { tiefe: MOEBEL_TIEFE, male: maleFestzelt },
  festweg: { tiefe: BODEN_TIEFE - 0.1, male: (c, _, w, h) => maleWeg(c, w, h) },
  festschild: { tiefe: HOCH_TIEFE, male: maleFestschild },
  stand: { tiefe: MOEBEL_TIEFE, male: maleStand },
  cafetisch: { tiefe: MOEBEL_TIEFE, male: maleCafetisch },
  biertisch: { tiefe: MOEBEL_TIEFE, male: maleBiertisch },
  buecherkiste: { tiefe: MOEBEL_TIEFE, male: maleBuecherkiste },
  beet: { tiefe: MOEBEL_TIEFE, male: maleBeet },
  mast: { tiefe: MOEBEL_TIEFE, male: maleMast },
  teppich: { tiefe: BODEN_TIEFE, male: maleTeppich },
  troedel: { tiefe: BODEN_TIEFE, male: maleTroedel },
};
const BILDRAND = 14;

const BLICK: Readonly<Record<Statist['blick'], number>> = { o: 0, s: Math.PI / 2, w: Math.PI, n: -Math.PI / 2 };
const INSTRUMENT = { geige: maleGeige, akkordeon: maleAkkordeon, ballons: maleBallons } as const;

type Bewegt = { readonly rahmen: Rect; readonly bewege: (steps: number) => void };

export class KulissenView {
  private readonly bewegt: Bewegt[] = [];
  private readonly ruhig = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** `person`: Figuren für Personen mit festem Platz; ohne belebte Welt `null`. */
  constructor(private readonly scene: Phaser.Scene, welt: string, person: KindFactory | null) {
    for (const k of KULISSEN[welt] ?? []) this.kulisse(k);
    for (const w of WIMPEL[welt] ?? []) this.wimpel(w);
    if (person) for (const [i, s] of (STATISTEN[welt] ?? []).entries()) this.statist(s, i, person);
  }

  update(steps: number, sicht: Rect): void {
    const zeit = this.ruhig ? 0 : steps;
    const v = { x: sicht.x, y: sicht.y, width: sicht.w, height: sicht.h };
    for (const b of this.bewegt) if (beruehrt(v, b.rahmen)) b.bewege(zeit);
  }

  private bild(key: string, x: number, y: number, w: number, h: number, tiefe: number, male: (c: Ctx) => void): Phaser.GameObjects.Image {
    const img = this.scene.add.image(x, y, textur(this.scene, `gma-kulisse-${key}`, w, h, male)).setScale(1 / S).setDepth(tiefe);
    return nurImAusschnitt(img, { x: -w / 2, y: -h / 2, w, h });
  }

  private kulisse(k: Kulisse): void {
    const v = k.v ?? 0;
    const r = kulisseRect(k);
    const b = BILD[k.art];
    if (b) this.bild(`${k.art}-${v}-${r.w}`, k.x, k.y, r.w + 2 * BILDRAND, r.h + 2 * BILDRAND, b.tiefe, (c) => b.male(c, v, r.w, r.h));
    if (k.art === 'cafetisch') this.bild(`schirm-${v}`, k.x + 2, k.y - 7, 36, 36, HOCH_TIEFE, (c) => maleSchirm(c, v));
    if (k.art === 'brunnenspiel') this.wasserspiel(k, r);
    if (k.art === 'kettenkarussell') {
      const dreh = this.bild('ketten', k.x, k.y - 4, 160, 160, MOEBEL_TIEFE, maleKettenkarussell);
      this.bewegt.push({ rahmen: r, bewege: (steps) => void dreh.setRotation(((steps % 540) / 540) * 2 * Math.PI) });
    }
    if (k.art === 'schiffschaukel') {
      const schiff = this.bild('schiff', k.x, k.y - 42, 152, 152, MOEBEL_TIEFE + 0.1, maleSchiff);
      this.bewegt.push({ rahmen: { x: r.x - 20, y: r.y - 30, w: r.w + 40, h: r.h + 60 }, bewege: (steps) => void schiff.setRotation(Math.sin(steps / 48) * 0.62) });
    }
  }

  /** Wasserspiel als vorgemalte Bilderfolge: Vektorkreise je Bild wären am Platz der größte Posten. */
  private wasserspiel(k: Kulisse, rahmen: Rect): void {
    const n = SPIEL_BILDER;
    const keys = Array.from({ length: n }, (_, i) => textur(this.scene, `gma-kulisse-wasserspiel-${i}`, 44, 44, (c) => maleWasserspiel(c, i / n)));
    const img = nurImAusschnitt(this.scene.add.image(k.x, k.y, keys[0]!).setScale(1 / S).setDepth(MOEBEL_TIEFE), { x: -22, y: -22, w: 44, h: 44 });
    this.bewegt.push({ rahmen, bewege: (steps) => void img.setTexture(keys[Math.floor(steps / 4) % n]!) });
  }

  private wimpel({ von: [x0, y0], bis: [x1, y1] }: Wimpel): void {
    const n = Math.max(6, Math.round(Math.hypot(x1 - x0, y1 - y0) / 15));
    const p = Array.from({ length: n + 1 }, (_, i) => ({ x: x0 + ((x1 - x0) * i) / n, y: y0 + ((y1 - y0) * i) / n + Math.sin((i / n) * Math.PI) * 18 }));
    const [ax, ay] = [Math.min(x0, x1) - 4, Math.min(y0, y1) - 4];
    const [w, h] = [Math.abs(x1 - x0) + 8, Math.abs(y1 - y0) + 40];
    const [mx, my] = [ax + w / 2, ay + h / 2];
    this.bild(`wimpel-${x0}-${y0}-${x1}-${y1}`, mx, my, w, h, HOCH_TIEFE, (c) => {
      c.translate(-mx, -my);
      c.beginPath();
      p.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
      c.strokeStyle = KONTUR;
      c.lineWidth = 1;
      c.stroke();
      for (let i = 0; i < n; i++) {
        const [a, b] = [p[i]!, p[i + 1]!];
        const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        c.beginPath();
        c.moveTo(m.x - 4.5, m.y);
        c.lineTo(m.x + 4.5, m.y);
        c.lineTo(m.x, m.y + 10);
        c.closePath();
        c.fillStyle = bunt(i);
        c.fill();
        c.lineWidth = 0.7;
        c.stroke();
      }
    });
  }

  private statist(s: Statist, i: number, person: KindFactory): void {
    const g = person(s.look).setPosition(s.x, s.y).setDepth(FIGUR_TIEFE);
    const rahmen = { x: s.x - 16, y: s.y - 16, w: 32, h: 32 };
    nurImAusschnitt(g, { x: -16, y: -16, w: 32, h: 32 });
    const ballons = s.tut === 'ballons';
    const instrument = s.tut ? this.bild(s.tut, s.x, s.y + (ballons ? -24 : 6), ballons ? 52 : 24, ballons ? 52 : 24, ballons ? HOCH_TIEFE : FIGUR_TIEFE + 0.1, INSTRUMENT[s.tut]) : null;
    this.bewegt.push({
      rahmen,
      bewege: (steps) => {
        if (g instanceof Phaser.GameObjects.Image) g.setFrame(passantBild(BLICK[s.blick], false, 0, steps + i * 23));
        instrument?.setRotation(Math.sin((steps + i * 40) / 11) * 0.18);
      },
    });
  }
}
