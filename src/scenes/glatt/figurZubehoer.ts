/**
 * KS-1 – Zubehör der Spielfigur im glatten Stil: Kopfbedeckungen, Brillen, Muster, Halsschmuck, Rückenteile und
 * Hosenschnitte. Gleiche Kontur, Lichtkante und Farben (Palette v2) wie die Figur; reine Zeichenfunktionen ohne Phaser.
 * Koordinaten wie `zeichneFigur`: Kopfmitte (kx, ky), Rumpf y 12,6 bis 22,2; seitlich immer mit Blick nach rechts gezeichnet.
 */
import type { Frisur, Richtung } from './figurGlatt';
import { KONTUR, fuellen, rund, strich, vieleck, type Punkte, type Zeichenflaeche } from './zeichenhilfe';

export type Kopfbedeckung =
  | 'strickmuetze' | 'strohhut' | 'fahrradhelm' | 'kopfhoerer' | 'blumenkranz' | 'katzenohren' | 'bauhelm' | 'schleife'
  | 'zauberhut' | 'zylinder' | 'doktorhut' | 'krone';
export type Brille = 'rund' | 'eckig' | 'sonne' | 'herz' | 'stern' | 'rennbrille';
export type Muster = 'quer' | 'laengs' | 'punkte' | 'karo' | 'stern' | 'herz' | 'blitz' | 'pi' | 'zehn';
export type Halsschmuck = 'schal' | 'halstuch' | 'fliege' | 'medaille';
export type Rueckenteil = 'rucksack' | 'gitarre' | 'geodreieck' | 'umhang' | 'fluegel' | 'rakete';
export type Schnitt = 'kurz' | 'rock' | 'latz';
type Farbe3 = readonly [string, string, string];

export interface Zubehoer {
  readonly kopf?: Kopfbedeckung;
  readonly brille?: Brille;
  readonly muster?: Muster;
  readonly hals?: Halsschmuck;
  readonly ruecken?: Rueckenteil;
  readonly schnitt?: Schnitt;
  /** Farbe des Zubehörs: dunkel, mittel, hell. */
  readonly akzent: Farbe3;
}

const CREME = '#fbf3de';
const GOLD: Farbe3 = ['#be4329', '#f8b425', '#fbf3de'];
const STROH: Farbe3 = ['#a87c4e', '#d4ae6e', '#f0e1c7'];
const HOLZ: Farbe3 = ['#7a5434', '#a87c4e', '#d4ae6e'];
const DUNKEL: Farbe3 = ['#16141b', '#2e2c36', '#4e4e58'];
const GLAS = '#c9edf0';

const quer = (r: Richtung): boolean => r === 'o' || r === 'w';

function verlauf(c: Zeichenflaeche, x0: number, x1: number, f: Farbe3): CanvasGradient {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, f[2]);
  g.addColorStop(0.35, f[1]);
  g.addColorStop(1, f[0]);
  return g;
}

function kreis(c: Zeichenflaeche, x: number, y: number, r: number): void {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
}

/** Fünfzackiger Stern. */
const sternPunkte = (r: number): Punkte =>
  Array.from({ length: 10 }, (_x, i) => {
    const w = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 === 0 ? r : r * 0.45;
    return [Math.cos(w) * q, Math.sin(w) * q] as const;
  });

function herzPfad(c: Zeichenflaeche, x: number, y: number, r: number): void {
  c.beginPath();
  c.moveTo(x, y + r);
  c.quadraticCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.8, y - r * 0.8);
  c.quadraticCurveTo(x - r * 0.2, y - r * 1.1, x, y - r * 0.35);
  c.quadraticCurveTo(x + r * 0.2, y - r * 1.1, x + r * 0.8, y - r * 0.8);
  c.quadraticCurveTo(x + r * 1.5, y - r * 0.1, x, y + r);
  c.closePath();
}

/** Hüte, die den Oberkopf bedecken: darunter keine Frisur, die nach oben herausragt. */
const BEDECKT: ReadonlySet<Kopfbedeckung> = new Set(['strickmuetze', 'strohhut', 'fahrradhelm', 'bauhelm', 'zauberhut', 'zylinder', 'doktorhut']);

export function frisurUnter(z: Zubehoer, frisur: Frisur): Frisur {
  if (!z.kopf) return frisur;
  if (frisur === 'muetze') return z.kopf === 'kopfhoerer' ? frisur : 'kurz';
  return BEDECKT.has(z.kopf) && (frisur === 'dutt' || frisur === 'stacheln') ? 'kurz' : frisur;
}

/** Kopfbedeckung über den Haaren. */
export function zeichneKopfbedeckung(c: Zeichenflaeche, z: Zubehoer, r: Richtung, kx: number, ky: number): void {
  const k = z.kopf;
  if (!k) return;
  const s = quer(r);
  const a = z.akzent;
  c.save();
  c.lineWidth = 0.9;
  c.strokeStyle = KONTUR;
  /** Kuppel über dem Kopf bis zur Höhe `unten`. */
  const kuppel = (f: Farbe3, unten: number, radius = 6.7): void => {
    c.beginPath();
    c.arc(kx, ky + unten, radius, Math.PI, 0);
    c.closePath();
    fuellen(c, verlauf(c, kx - radius, kx + radius, f));
  };
  const krempe = (f: string, y: number, breite: number, hoehe: number): void => {
    c.beginPath();
    c.ellipse(kx, ky + y, breite, hoehe, 0, 0, Math.PI * 2);
    fuellen(c, f);
  };
  switch (k) {
    case 'strickmuetze':
      kuppel(a, -0.6);
      for (const dx of [-3.4, 0, 3.4]) strich(c, kx + dx, ky, [[0, -2.8], [dx * -0.12, -6]], a[0], 0.5);
      rund(c, kx - 7, ky - 2.9, 14, 2.9, 1.3);
      fuellen(c, a[2]);
      for (const dx of [-4.6, -2.3, 0, 2.3, 4.6]) strich(c, kx + dx, ky, [[0, -2.3], [0, -0.7]], a[1], 0.6);
      kreis(c, kx, ky - 7.9, 2);
      fuellen(c, CREME);
      break;
    case 'strohhut':
      krempe(STROH[1], -2.4, 9.4, 2.5);
      c.beginPath();
      c.moveTo(kx - 5.4, ky - 2.8);
      c.quadraticCurveTo(kx - 5.4, ky - 8.4, kx, ky - 8.4);
      c.quadraticCurveTo(kx + 5.4, ky - 8.4, kx + 5.4, ky - 2.8);
      c.quadraticCurveTo(kx, ky - 1.2, kx - 5.4, ky - 2.8);
      c.closePath();
      fuellen(c, verlauf(c, kx - 5.4, kx + 5.4, STROH));
      strich(c, kx, ky, [[-5, -3.6], [-2.4, -2.9], [2.4, -2.9], [5, -3.6]], a[1], 1.5);
      break;
    case 'fahrradhelm':
      kuppel(a, -1);
      rund(c, kx - 6.9, ky - 2.6, 13.8, 1.7, 0.8);
      fuellen(c, a[0]);
      for (const dx of s ? [-3.6, -0.4, 2.8] : [-3.2, 0, 3.2]) {
        rund(c, kx + dx - 0.7, ky - 6.6 + Math.abs(dx) * 0.35, 1.4, 3, 0.7);
        c.fillStyle = KONTUR;
        c.fill();
      }
      if (r !== 'n') strich(c, kx, ky, s ? [[-1.4, -1], [0.6, 5.6]] : [[-6, 0], [-4.6, 4.4]], KONTUR, 0.6);
      if (r === 's') strich(c, kx, ky, [[6, 0], [4.6, 4.4]], KONTUR, 0.6);
      break;
    case 'kopfhoerer':
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(kx, ky - 0.2, 6.9, Math.PI * 1.03, Math.PI * 1.97);
      c.stroke();
      c.lineWidth = 1.1;
      c.strokeStyle = a[1];
      c.stroke();
      c.strokeStyle = KONTUR;
      c.lineWidth = 0.9;
      if (s) {
        kreis(c, kx - 1.2, ky + 1, 2.7);
        fuellen(c, a[1]);
        kreis(c, kx - 1.2, ky + 1, 1.2);
        c.fillStyle = a[0];
        c.fill();
      } else {
        for (const seite of [-1, 1]) {
          rund(c, kx + seite * 6.7 - 1.4, ky - 1.6, 2.8, 5, 1.3);
          fuellen(c, a[seite < 0 ? 2 : 1]);
        }
      }
      break;
    case 'blumenkranz': {
      const bogen: Punkte = s ? [[-6, -1.2], [-3.4, -3], [0, -3.9], [3.4, -3.8], [5.4, -3]] : [[-5.7, -2.2], [-3, -3.8], [0, -4.4], [3, -3.8], [5.7, -2.2]];
      strich(c, kx, ky, bogen, KONTUR, 2.6);
      strich(c, kx, ky, bogen, '#4f8a2a', 1.3);
      bogen.forEach(([dx, dy], i) => {
        const farbe = i % 2 === 0 ? a[1] : CREME;
        c.lineWidth = 0.6;
        kreis(c, kx + dx, ky + dy, 1.7);
        fuellen(c, farbe);
        kreis(c, kx + dx, ky + dy, 0.6);
        c.fillStyle = farbe === '#f8b425' ? '#be4329' : '#f8b425';
        c.fill();
      });
      break;
    }
    case 'katzenohren':
      for (const seite of s ? [-0.55, 0.35] : [-1, 1]) {
        const x = kx + seite * 4.3;
        const aussen = s ? 0 : seite;
        vieleck(c, x, ky, [[-2.8, -3.6], [aussen * 1.3, -10], [2.8, -3.6]], a[1]);
        if (r !== 'n') {
          c.save();
          c.lineWidth = 0.1;
          c.strokeStyle = '#e77fa6';
          vieleck(c, x, ky, [[-0.8 + aussen * 0.4, -5.6], [aussen * 1.1, -7.8], [0.8 + aussen * 0.4, -5.6]], '#e77fa6');
          c.restore();
        }
      }
      c.lineWidth = 0.9;
      c.beginPath();
      c.arc(kx, ky - 0.1, 6.6, Math.PI * 1.14, Math.PI * 1.86);
      c.strokeStyle = a[0];
      c.lineWidth = 1.2;
      c.stroke();
      break;
    case 'bauhelm':
      kuppel(GOLD, -1.4, 6.5);
      rund(c, kx - 1.3, ky - 8.5, 2.6, 5.6, 1.1);
      fuellen(c, GOLD[1]);
      if (r === 'o' || r === 'w') rund(c, kx - 6.6, ky - 2.6, 15, 1.9, 0.9);
      else rund(c, kx - 7.6, ky - 2.6, 15.2, 1.9, 0.9);
      fuellen(c, '#f2902a');
      break;
    case 'schleife': {
      const x = s ? kx - 1 : kx + 3.6;
      const y = ky - 5.4;
      vieleck(c, x, y, [[0, 0], [-3.4, -2.3], [-3.2, 2]], a[1]);
      vieleck(c, x, y, [[0, 0], [3.4, -2.3], [3.2, 2]], a[1]);
      kreis(c, x, y, 1.1);
      fuellen(c, a[2]);
      break;
    }
    case 'zauberhut': {
      krempe(a[0], -2.6, 8.8, 2.3);
      c.beginPath();
      c.moveTo(kx - 5.4, ky - 3);
      c.quadraticCurveTo(kx - 2.4, ky - 8, kx + (s ? -2.6 : 2.2), ky - 14.4);
      c.quadraticCurveTo(kx + 2.8, ky - 8, kx + 5.4, ky - 3);
      c.quadraticCurveTo(kx, ky - 1.4, kx - 5.4, ky - 3);
      c.closePath();
      fuellen(c, verlauf(c, kx - 5.4, kx + 5.4, a));
      c.lineWidth = 0.4;
      vieleck(c, kx - 1.5, ky - 5.2, sternPunkte(1.5), sternFarbe(a));
      vieleck(c, kx + 1.6, ky - 7.6, sternPunkte(1.1), sternFarbe(a));
      break;
    }
    case 'zylinder':
      krempe(DUNKEL[1], -3, 8.4, 2);
      c.beginPath();
      c.moveTo(kx - 4.6, ky - 3.4);
      c.lineTo(kx - 5.2, ky - 11.6);
      c.quadraticCurveTo(kx, ky - 12.8, kx + 5.2, ky - 11.6);
      c.lineTo(kx + 4.6, ky - 3.4);
      c.quadraticCurveTo(kx, ky - 2, kx - 4.6, ky - 3.4);
      c.closePath();
      fuellen(c, verlauf(c, kx - 5, kx + 5, DUNKEL));
      strich(c, kx, ky, [[-4.3, -4.6], [0, -3.8], [4.3, -4.6]], a[1], 1.7);
      break;
    case 'doktorhut':
      c.beginPath();
      c.moveTo(kx - 6, ky - 2.2);
      c.lineTo(kx - 5.4, ky - 6);
      c.lineTo(kx + 5.4, ky - 6);
      c.lineTo(kx + 6, ky - 2.2);
      c.quadraticCurveTo(kx, ky - 0.6, kx - 6, ky - 2.2);
      c.closePath();
      fuellen(c, DUNKEL[1]);
      vieleck(c, kx, ky - 7, [[-9.2, 0], [0, -3.2], [9.2, 0], [0, 3.2]], '#3a4250');
      strich(c, kx, ky - 7, [[0, 0], [r === 'n' ? -6 : 6, 1.4], [r === 'n' ? -6 : 6, 5]], a[1], 0.8);
      rund(c, kx + (r === 'n' ? -7 : 5), ky - 2.6, 2, 2.8, 0.7);
      c.lineWidth = 0.6;
      fuellen(c, a[1]);
      break;
    case 'krone':
      vieleck(c, kx, ky, [[-5.6, -3], [-6.4, -8.6], [-3.2, -6.4], [0, -10], [3.2, -6.4], [6.4, -8.6], [5.6, -3], [2.4, -2.2], [-2.4, -2.2]], '#f8b425');
      strich(c, kx, ky, [[-5, -4], [-5.4, -6.6]], CREME, 0.8);
      c.lineWidth = 0.5;
      for (const [dx, dy, f] of [[-3.4, -4, a[1]], [0, -3.8, '#dc3132'], [3.4, -4, a[1]]] as const) {
        kreis(c, kx + dx, ky + dy, 0.95);
        fuellen(c, f);
      }
      break;
  }
  c.restore();
}

const sternFarbe = (a: Farbe3): string => (a[1] === '#f8b425' || a[1] === '#f0e1c7' ? '#8e5cc4' : '#f8b425');

/** Brille über den Augen (Augen bei kx ± 2,4 bzw. seitlich kx + 3,4; ky + 1,5). */
export function zeichneBrille(c: Zeichenflaeche, z: Zubehoer, r: Richtung, kx: number, ky: number): void {
  const b = z.brille;
  if (!b || r === 'n') return;
  const s = quer(r);
  const y = ky + 1.5;
  const augen = s ? [kx + 3.5] : [kx - 2.5, kx + 2.5];
  c.save();
  c.strokeStyle = KONTUR;
  if (b === 'rennbrille') {
    strich(c, kx, y, s ? [[-6.2, -0.4], [2, 0]] : [[-6.2, -0.4], [6.2, -0.4]], '#dc3132', 1.6);
    c.lineWidth = 0.7;
    rund(c, s ? kx + 0.8 : kx - 5, y - 2, s ? 5.4 : 10, 3.9, 1.7);
    fuellen(c, '#f2902a');
    strich(c, s ? kx + 1.2 : kx - 4.4, y, [[1, -0.2], [2.4, -1.2]], CREME, 0.7);
    c.restore();
    return;
  }
  // Bügel und Steg
  if (s) strich(c, kx, y, [[-2.4, -0.7], [2, -0.3]], KONTUR, 0.7);
  else strich(c, kx, y, [[-0.7, -0.3], [0.7, -0.3]], KONTUR, 0.7);
  for (const x of augen) {
    c.lineWidth = 0.7;
    switch (b) {
      case 'rund':
        kreis(c, x, y, 1.95);
        c.globalAlpha = 0.45;
        c.fillStyle = GLAS;
        c.fill();
        c.globalAlpha = 1;
        c.stroke();
        break;
      case 'eckig':
        rund(c, x - 2, y - 1.7, 4, 3.3, 0.7);
        c.globalAlpha = 0.45;
        c.fillStyle = GLAS;
        c.fill();
        c.globalAlpha = 1;
        c.strokeStyle = '#1d4f78';
        c.lineWidth = 0.9;
        c.stroke();
        c.strokeStyle = KONTUR;
        break;
      case 'sonne':
        rund(c, x - 2.2, y - 1.6, 4.4, 3.2, 1.3);
        fuellen(c, '#16141b');
        strich(c, x, y, [[-1.1, 0.2], [0, -0.8]], '#75828f', 0.6);
        break;
      case 'herz':
        herzPfad(c, x, y + 0.1, 2);
        fuellen(c, '#e77fa6');
        break;
      case 'stern':
        vieleck(c, x, y, sternPunkte(2.7), '#f8b425');
        break;
    }
  }
  c.restore();
}

/** Akzentfarbe des Musters; bei gleicher Farbe wie das Oberteil hell bzw. dunkel, damit das Muster sichtbar bleibt. */
function musterFarbe(z: Zubehoer, jacke: Farbe3): string {
  if (z.akzent[1] !== jacke[1]) return z.akzent[1];
  return jacke[1] === '#f0e1c7' || jacke[1] === '#f8b425' ? '#3a4250' : CREME;
}

/** Muster auf dem Rumpf; der Aufrufer begrenzt die Fläche auf den Rumpf. */
export function zeichneMuster(c: Zeichenflaeche, z: Zubehoer, jacke: Farbe3, r: Richtung): void {
  const f = musterFarbe(z, jacke);
  const m = quer(r) ? 10.4 : 10;
  c.strokeStyle = KONTUR;
  c.lineWidth = 0.5;
  switch (z.muster) {
    case 'quer':
      c.fillStyle = f;
      for (const y of [14.4, 17.2, 20]) c.fillRect(3, y, 14, 1.4);
      return;
    case 'laengs':
      c.fillStyle = f;
      for (const x of [5.6, 8, 10.8, 13.2]) c.fillRect(x, 12, 1.2, 11);
      return;
    case 'punkte':
      c.fillStyle = f;
      for (const [x, y] of [[6.6, 15], [10, 15], [13.4, 15], [8.3, 17.4], [11.7, 17.4], [6.6, 19.8], [10, 19.8], [13.4, 19.8]] as const) {
        kreis(c, x, y, 0.8);
        c.fill();
      }
      return;
    case 'karo':
      c.fillStyle = f;
      c.globalAlpha = 0.6;
      for (const x of [5.4, 9.1, 12.8]) c.fillRect(x, 12, 1.8, 11);
      for (const y of [14, 17.4, 20.8]) c.fillRect(3, y, 14, 1.6);
      c.globalAlpha = 1;
      return;
  }
  if (quer(r)) return; // Motive nur auf Brust und Rücken
  const y = 17.7;
  switch (z.muster) {
    case 'stern':
      vieleck(c, m, y, sternPunkte(3.1), f);
      return;
    case 'herz':
      herzPfad(c, m, y, 2.4);
      fuellen(c, f);
      return;
    case 'blitz':
      vieleck(c, m, y, [[0.8, -3.6], [-2.4, 0.5], [-0.3, 0.5], [-1, 3.7], [2.4, -0.8], [0.3, -0.8]], f);
      return;
    case 'pi':
      strich(c, m, y, [[-2.9, -1.2], [-2.1, -2], [2.9, -2]], f, 1.1);
      strich(c, m, y, [[-1.1, -1.8], [-1.6, 2.4]], f, 1.1);
      strich(c, m, y, [[1.1, -1.8], [1.1, 1.8], [2.2, 2.3]], f, 1.1);
      return;
    case 'zehn':
      strich(c, m, y, [[-2.9, -1.4], [-1.7, -2.5], [-1.7, 2.5]], f, 1.1);
      c.save();
      c.strokeStyle = f;
      c.lineWidth = 1.1;
      c.beginPath();
      c.ellipse(m + 1.6, y, 1.4, 2.4, 0, 0, Math.PI * 2);
      c.stroke();
      c.restore();
      return;
  }
}

/** Rock und Latzhose über dem Rumpf (die kurze Hose zeichnen die Beine). */
export function zeichneSchnitt(c: Zeichenflaeche, z: Zubehoer, hose: string, r: Richtung, schritt: number): void {
  const s = quer(r);
  c.save();
  c.lineWidth = 0.9;
  c.strokeStyle = KONTUR;
  if (z.schnitt === 'rock') {
    const w = s ? schritt * 0.5 : 0;
    c.beginPath();
    c.moveTo(s ? 6.8 : 5.4, 19.6);
    c.lineTo(s ? 13.8 : 14.6, 19.6);
    c.lineTo((s ? 15 : 16.2) + w, 24.6);
    c.quadraticCurveTo(10, 25.8, (s ? 5.6 : 3.8) - w, 24.6);
    c.closePath();
    fuellen(c, hose);
    for (const x of s ? [9, 11.6] : [8, 12]) strich(c, x, 0, [[0, 21.4], [(x - 10) * 0.25, 24.4]], KONTUR, 0.4);
  } else if (z.schnitt === 'latz') {
    if (s) {
      rund(c, 6.1, 18.2, 8.2, 4, 1.4);
      fuellen(c, hose);
      strich(c, 0, 0, [[9.6, 18.2], [8.6, 13.2]], hose, 1.4);
    } else {
      for (const x of [7, 13]) strich(c, x, 0, [[0, 17], [0, 12.8]], hose, 1.5);
      rund(c, 4.8, 18.8, 10.4, 3.5, 1.4);
      fuellen(c, hose);
      rund(c, 6.2, r === 's' ? 15.8 : 17, 7.6, r === 's' ? 5 : 3.4, 0.9);
      fuellen(c, hose);
      if (r === 's') {
        c.fillStyle = '#f8b425';
        for (const x of [7.2, 12.8]) {
          kreis(c, x, 16.8, 0.6);
          c.fill();
        }
        strich(c, 0, 0, [[8.6, 18.4], [11.4, 18.4], [11.2, 20.2], [8.8, 20.2], [8.6, 18.4]], KONTUR, 0.4);
      }
    }
  }
  c.restore();
}

/** Schal, Halstuch, Fliege, Medaille: über Rumpf und Armen, unter dem Kopf. */
export function zeichneHals(c: Zeichenflaeche, z: Zubehoer, r: Richtung): void {
  const s = quer(r);
  const a = z.akzent;
  c.save();
  c.lineWidth = 0.8;
  c.strokeStyle = KONTUR;
  switch (z.hals) {
    case 'schal':
      if (r === 'n') {
        rund(c, 11, 13.6, 2.7, 6.6, 0.9);
        fuellen(c, a[1]);
      } else if (!s) {
        rund(c, 11.2, 14, 2.8, 6.8, 0.9);
        fuellen(c, a[1]);
        strich(c, 0, 0, [[11.6, 18.9], [13.6, 18.9]], a[2], 0.8);
      } else {
        rund(c, 4.4, 13.8, 2.7, 6, 0.9);
        fuellen(c, a[1]);
      }
      rund(c, s ? 6 : 4.8, 12.6, s ? 8.6 : 10.4, 3.2, 1.6);
      fuellen(c, verlauf(c, 4.8, 15.2, a));
      break;
    case 'halstuch':
      if (r === 'n') vieleck(c, 10, 13, [[-4.4, 0], [4.4, 0], [0, 4.6]], a[1]);
      else if (s) vieleck(c, 10.6, 13, [[-3.6, 0], [3.4, 0], [2.4, 3.8]], a[1]);
      else {
        vieleck(c, 10, 13.2, [[-4.6, 0], [4.6, 0], [0, 4.4]], a[1]);
        c.fillStyle = a[2];
        for (const [dx, dy] of [[-1.8, 1.2], [1.8, 1.2], [0, 2.6]] as const) {
          kreis(c, 10 + dx, 13.2 + dy, 0.45);
          c.fill();
        }
      }
      break;
    case 'fliege':
      if (r === 'n') break;
      if (s) vieleck(c, 13.4, 15, [[-1, -1.3], [1.2, -0.9], [1.2, 1], [-1, 1.3]], a[1]);
      else {
        vieleck(c, 10, 15.2, [[0, 0], [-3.2, -1.7], [-3.2, 1.7]], a[1]);
        vieleck(c, 10, 15.2, [[0, 0], [3.2, -1.7], [3.2, 1.7]], a[1]);
        kreis(c, 10, 15.2, 0.9);
        fuellen(c, a[0]);
      }
      break;
    case 'medaille':
      if (r === 'n') {
        strich(c, 10, 13, [[-3.4, 0], [0, 1.6], [3.4, 0]], a[1], 1.2);
        break;
      }
      strich(c, s ? 12 : 10, 13, s ? [[-3, 0.4], [0.6, 4.4]] : [[-3.2, 0], [0, 4.6], [3.2, 0]], a[1], 1.3);
      kreis(c, s ? 12.8 : 10, 18.6, s ? 1.7 : 2.2);
      fuellen(c, '#f8b425');
      strich(c, s ? 12.4 : 9.5, 18.6, [[-0.5, 0], [0.3, -1]], CREME, 0.6);
      break;
  }
  c.restore();
}

function gitarre(c: Zeichenflaeche, x: number, y: number, kipp: number): void {
  // Hals schräg nach oben, Korpus unten; `kipp` > 0 neigt nach rechts
  strich(c, x, y, [[0, 0], [kipp * 6.4, -11]], KONTUR, 2.6);
  strich(c, x, y, [[0, 0], [kipp * 6.4, -11]], HOLZ[0], 1.2);
  rund(c, x + kipp * 6.8 - 1.4, y - 13.6, 2.8, 3.2, 0.8);
  fuellen(c, HOLZ[0]);
  c.beginPath();
  c.ellipse(x + kipp * 1.6, y - 3, 2.9, 2.6, 0, 0, Math.PI * 2);
  fuellen(c, HOLZ[1]);
  c.beginPath();
  c.ellipse(x - kipp * 0.6, y + 0.6, 4, 3.5, 0, 0, Math.PI * 2);
  fuellen(c, HOLZ[1]);
  c.beginPath();
  c.ellipse(x + kipp * 1.5, y - 2.4, 1.8, 1.4, 0, 0, Math.PI * 2);
  c.fillStyle = HOLZ[1];
  c.fill();
  kreis(c, x + kipp * 0.3, y - 1, 1.2);
  fuellen(c, KONTUR);
}

/** Teile, die hinter dem Körper liegen (Blick nach vorn oder zur Seite). */
export function zeichneRueckenHinten(c: Zeichenflaeche, z: Zubehoer, r: Richtung, schritt: number): void {
  if (!z.ruecken || r === 'n') return;
  const s = quer(r);
  const a = z.akzent;
  c.save();
  c.lineWidth = 0.9;
  c.strokeStyle = KONTUR;
  switch (z.ruecken) {
    case 'rucksack':
      if (s) {
        rund(c, 2.4, 13.2, 6.4, 8.2, 2.4);
        fuellen(c, a[1]);
        rund(c, 1.8, 17, 3.6, 3.8, 1.2);
        fuellen(c, a[2]);
      } else {
        rund(c, 2.8, 12, 14.4, 7.8, 2.6);
        fuellen(c, a[0]);
      }
      break;
    case 'gitarre':
      if (s) gitarre(c, 5.4, 19, -0.35);
      else gitarre(c, 6, 20.2, 1.9);
      break;
    case 'geodreieck':
      if (s) vieleck(c, 5, 16, [[-2.4, -6], [1.6, -4], [1.6, 5.6], [-0.4, 6]], GLAS);
      else {
        vieleck(c, 10, 16.4, [[-12, -5.4], [12, -5.4], [0, 6.6]], GLAS);
        for (const dx of [-9, -7.5, 7.5, 9]) strich(c, 10 + dx, 11, [[0, 0.3], [0, 1.5]], '#1f7aa8', 0.5);
      }
      break;
    case 'umhang':
      c.beginPath();
      if (s) {
        c.moveTo(10, 12.8);
        c.quadraticCurveTo(4, 14, 1 - schritt * 1, 25.2);
        c.quadraticCurveTo(4, 26.8, 8.4, 25);
        c.lineTo(11, 13.4);
      } else {
        c.moveTo(6, 12.8);
        c.quadraticCurveTo(3, 17, 1.4 + schritt * 0.5, 25);
        c.quadraticCurveTo(10, 27.6, 18.6 + schritt * 0.5, 25);
        c.quadraticCurveTo(17, 17, 14, 12.8);
      }
      c.closePath();
      fuellen(c, s ? a[1] : a[0]);
      break;
    case 'fluegel':
      if (s) fluegel(c, 6.4, 16.4, -1, a, 0.62 + schritt * 0.08);
      else for (const seite of [-1, 1] as const) fluegel(c, 10 + seite * 3.2, 16.4, seite, a, 0.86 + schritt * 0.06);
      break;
    case 'rakete':
      if (s) rakete(c, 4.2, a, schritt);
      else for (const x of [2.4, 17.6]) rakete(c, x, a, schritt);
      break;
  }
  c.restore();
}

function fluegel(c: Zeichenflaeche, x: number, y: number, seite: 1 | -1, a: Farbe3, breite: number): void {
  const q = (dx: number): number => x + seite * dx * breite;
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(q(3), y - 9, q(9.4), y - 6.6);
  c.quadraticCurveTo(q(11), y - 1, x, y);
  c.closePath();
  fuellen(c, a[1]);
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(q(9.4), y + 0.4, q(7.4), y + 6);
  c.quadraticCurveTo(q(2.4), y + 7.4, x, y);
  c.closePath();
  fuellen(c, a[2]);
  kreis(c, q(6.8), y - 4, 1.2);
  c.fillStyle = CREME;
  c.fill();
  kreis(c, q(5.4), y + 3.4, 0.9);
  c.fillStyle = a[0];
  c.fill();
}

function rakete(c: Zeichenflaeche, x: number, a: Farbe3, schritt: number): void {
  // Flamme nur als Zierde; sie flackert mit dem Schritt
  vieleck(c, x, 20.4, [[-1.4, 0], [1.4, 0], [0, 4.6 + Math.abs(schritt)]], '#f2902a');
  vieleck(c, x, 10.6, [[-2, 0], [2, 0], [0, -3]], a[1]);
  rund(c, x - 2, 10.6, 4, 9.8, 1);
  fuellen(c, '#a69e99');
  strich(c, x, 0, [[-0.8, 12], [-0.8, 18.6]], CREME, 0.7);
  strich(c, x, 0, [[-1.6, 14.6], [1.6, 14.6]], a[1], 1);
}

/** Rückansicht: Teile vor Rumpf und Armen, unter dem Kopf. Von vorn nur die Träger. */
export function zeichneRueckenVorn(c: Zeichenflaeche, z: Zubehoer, r: Richtung): void {
  if (!z.ruecken || quer(r)) return;
  const a = z.akzent;
  c.save();
  c.lineWidth = 0.9;
  c.strokeStyle = KONTUR;
  if (r === 's') {
    if (z.ruecken === 'rucksack' || z.ruecken === 'rakete') {
      for (const x of [6.4, 13.6]) {
        strich(c, x, 0, [[0, 13], [x < 10 ? -0.5 : 0.5, 18.6]], KONTUR, 2);
        strich(c, x, 0, [[0, 13], [x < 10 ? -0.5 : 0.5, 18.6]], a[0], 1);
      }
    } else if (z.ruecken === 'gitarre') {
      strich(c, 0, 0, [[13.2, 13.2], [5.4, 20.6]], KONTUR, 1.8);
      strich(c, 0, 0, [[13.2, 13.2], [5.4, 20.6]], HOLZ[0], 0.9);
    } else if (z.ruecken === 'umhang') {
      kreis(c, 10, 14.6, 1.2);
      fuellen(c, '#f8b425');
    }
    c.restore();
    return;
  }
  switch (z.ruecken) {
    case 'rucksack':
      rund(c, 4.9, 12.8, 10.2, 9.4, 3);
      fuellen(c, verlauf(c, 4.9, 15.1, a));
      rund(c, 6.4, 17.2, 7.2, 4.2, 1.4);
      fuellen(c, a[1]);
      strich(c, 0, 0, [[8.6, 18.6], [11.4, 18.6]], a[2], 0.8);
      break;
    case 'gitarre':
      gitarre(c, 13, 19.4, -1.35);
      break;
    case 'geodreieck':
      vieleck(c, 10, 16.4, [[-12, -3.4], [12, -3.4], [0, 8.2]], GLAS);
      vieleck(c, 10, 16.4, [[-4, -1], [4, -1], [0, 3]], '#f0e1c7');
      for (const dx of [-9, -7.4, -5.8, 5.8, 7.4, 9]) strich(c, 10 + dx, 13, [[0, 0.4], [0, 1.6]], '#1f7aa8', 0.5);
      break;
    case 'umhang':
      c.beginPath();
      c.moveTo(6, 12.4);
      c.quadraticCurveTo(3, 17, 2, 25.2);
      c.quadraticCurveTo(10, 28, 18, 25.2);
      c.quadraticCurveTo(17, 17, 14, 12.4);
      c.closePath();
      fuellen(c, verlauf(c, 2, 18, a));
      for (const x of [7.4, 12.6]) strich(c, x, 0, [[0, 17], [(x - 10) * 0.35, 25.6]], a[0], 0.6);
      break;
    case 'fluegel':
      for (const seite of [-1, 1] as const) fluegel(c, 10 + seite * 0.6, 16.4, seite, a, 1.08);
      break;
    case 'rakete':
      for (const x of [7.4, 12.6]) rakete(c, x, a, 0);
      break;
  }
  c.restore();
}

/** Farbe und Krempe einer Kopfbedeckung von oben (Fahrrad); was nur aufliegt (Schleife, Ohren, Kranz, Kopfhörer), entfällt. */
export function hutVonOben(k: Kopfbedeckung, akzent: Farbe3): { farbe: Farbe3; krempe: number } | undefined {
  switch (k) {
    case 'strickmuetze': case 'fahrradhelm': return { farbe: akzent, krempe: 0 };
    case 'zauberhut': return { farbe: akzent, krempe: 1.2 };
    case 'strohhut': return { farbe: STROH, krempe: 1.4 };
    case 'bauhelm': return { farbe: GOLD, krempe: 0.6 };
    case 'krone': return { farbe: GOLD, krempe: 0 };
    case 'zylinder': case 'doktorhut': return { farbe: DUNKEL, krempe: 1.2 };
    default: return undefined;
  }
}
