import type { RenderItem } from '../renderModel';
import type { BuildingStyle, RectSpec } from './types';

/**
 * TG-2: Vorderfassaden in Schrägansicht (Handheld-Rollenspiel-Optik), passend zu einer bayerischen Kleinstadt.
 * Jedes Gebäude zeigt vorn (Süden) innerhalb seines Grundrisses eine Fassade; darüber liegt das Dach. Die Gestaltung
 * richtet sich nach der Gebäudeart (`style.module`). Reine Darstellung in Farben der Palette v2; Kollision unverändert.
 */

/** Farben (Palette v2), damit glatter und Pixel-Stil dieselben Töne zeigen. */
const F = {
  N0: 0x16141b, N1: 0x2e2c36, N2: 0x46454c, N4: 0x5e5e68, N5: 0xa69e99, N6: 0xc9c1ba, N7: 0xf0e1c7, N8: 0xfbf3de,
  S1: 0x6e6461, S2: 0x8f7d75, S3: 0xae9888,
  R1: 0x5a221b, R2: 0x9a3324, R3: 0xbe4329,
  B1: 0x3a4250, B2: 0x556070, B3: 0x75828f,
  G2: 0x2a5a28, G3: 0x4f8a2a, G4: 0x78a030,
  W1: 0x1d4f78, W2: 0x1f7aa8, W3: 0x3bbfd6, W4: 0xc9edf0,
  E1: 0x4e3524, E2: 0x7a5434, E3: 0xa87c4e, E4: 0xd4ae6e,
  A1: 0xf8b425, A2: 0xdc3132, A4: 0x3a70c2, A7: 0xe77fa6,
} as const;

export type FassadenArt = 'putz' | 'laden' | 'markt' | 'kirche' | 'rathaus' | 'schule' | 'halle' | 'stadel' | 'bauernhaus' | 'stein' | 'modern';

/** Gebäudeart → Fassadengestaltung. Unbekannte Module erhalten das verputzte Wohnhaus. */
export const FASSADE_JE_MODUL: Readonly<Record<string, FassadenArt>> = {
  wohnhaus: 'putz',
  buergerhaus: 'putz',
  pfarrhaus: 'putz',
  geschaeftshaus: 'laden',
  laden: 'laden',
  baeckerei: 'laden',
  eisdiele: 'laden',
  supermarkt: 'markt',
  kirche: 'kirche',
  rathaus: 'rathaus',
  schule: 'schule',
  bibliothek: 'schule',
  gewerbehalle: 'halle',
  lager: 'halle',
  baumarkt: 'halle',
  werkstatt: 'halle',
  tankstelle: 'halle',
  sporthalle: 'halle',
  freibad: 'putz',
  scheune: 'stadel',
  stall: 'stadel',
  huette: 'stadel',
  bauernhaus: 'bauernhaus',
  vereinsheim: 'bauernhaus',
  eiskeller: 'stein',
  labor: 'modern',
  // Termstadt (W2-3)
  stadtarchiv: 'schule',
  kaufhaus: 'markt',
  cafe: 'laden',
  buchladen: 'laden',
  stadtkirche: 'kirche',
  stadtmauer: 'stein',
  torturm: 'stein',
  sternwarte: 'stein',
  aussichtsturm: 'stadel',
  burgruine: 'stein',
  muehle: 'stein',
  gasthaus: 'bauernhaus',
  bahnhof: 'rathaus',
  sparkasse: 'modern',
  hotel: 'putz',
  lokschuppen: 'halle',
  schulzentrum: 'schule',
  wohnblock: 'putz',
  tribuene: 'halle',
  strandbad: 'putz',
  bootshaus: 'stadel',
  wasserturm: 'stein',
};

export const fassadenArt = (s: BuildingStyle): FassadenArt => FASSADE_JE_MODUL[s.module] ?? 'putz';

/** Höhe der sichtbaren Vorderfassade (Weltpixel): gut ein Viertel der Gebäudetiefe, 16 bis 30 px. */
export function fassadenHoehe(r: RectSpec): number {
  return Math.max(16, Math.min(30, Math.round(r.h * 0.28)));
}

/** Freie Mitte für die Tür beschrifteter (betretbarer) Gebäude: dort keine Fenster. */
const TUER_FREI = 22;

const rect = (r: RectSpec, fill: number, extra: Partial<RenderItem> = {}): RenderItem => ({
  layer: 'building',
  bounds: { x: r.x, y: r.y, w: r.w, h: r.h },
  kind: 'rect',
  fill,
  ...extra,
});

const kreis = (cx: number, cy: number, rad: number, fill: number): RenderItem => ({
  layer: 'building',
  bounds: { x: cx - rad, y: cy - rad, w: rad * 2, h: rad * 2 },
  kind: 'circle',
  fill,
});

/** Mittelpunkte gleichmäßig verteilter Fassadenelemente, die Türmitte bei beschrifteten Gebäuden ausgespart. */
function achsen(f: RectSpec, abstand: number, breite: number, tuerFrei: boolean): number[] {
  const n = Math.max(1, Math.floor((f.w - 8) / abstand));
  const step = (f.w - 8) / n;
  const mitte = f.x + f.w / 2;
  const xs: number[] = [];
  for (let i = 0; i < n; i++) {
    const x = Math.round(f.x + 4 + step * (i + 0.5));
    if (tuerFrei && Math.abs(x - mitte) < TUER_FREI + breite / 2) continue;
    xs.push(x);
  }
  return xs;
}

/** Sprossenfenster mit dunklem Rahmen und Lichtreflex. */
function fenster(out: RenderItem[], x: number, y: number, w: number, h: number, glas: number = F.W3): void {
  out.push(rect({ x, y, w, h }, glas, { stroke: { color: F.N1, width: 1 } }));
  out.push(rect({ x: x + Math.floor(w / 2), y, w: 1, h }, F.N8));
  out.push(rect({ x, y: y + Math.floor(h / 2), w, h: 1 }, F.N8));
}

/** Blumenkasten mit roten Geranien unter einem Fenster. */
function geranien(out: RenderItem[], cx: number, y: number, w: number): void {
  out.push(rect({ x: cx - w / 2 + 1, y: y - 2, w: w - 2, h: 2 }, F.A2));
  out.push(rect({ x: cx - w / 2, y, w, h: 3 }, F.E2));
}

/** Verputztes Haus: Sprossenfenster mit Fensterläden und Geranien. */
function putz(out: RenderItem[], f: RectSpec, laden: number, tuerFrei: boolean, bays = 1): void {
  const wh = Math.min(11, f.h - 12);
  // Reihenhäuser: Brandmauern zwischen den Gebäudeteilen, Läden je Haus in eigener Farbe
  const LAEDEN = [laden, F.E2, F.G3, F.R2];
  for (let i = 1; i < bays; i++) out.push(rect({ x: Math.round(f.x + (f.w * i) / bays) - 1, y: f.y + 2, w: 2, h: f.h - 4 }, F.S2));
  for (const x of achsen(f, 34, 16, tuerFrei)) {
    const y = f.y + 5;
    laden = bays > 1 ? LAEDEN[Math.min(bays - 1, Math.floor(((x - f.x) / f.w) * bays)) % LAEDEN.length]! : LAEDEN[0]!;
    out.push(rect({ x: x - 9, y, w: 18, h: wh }, laden));
    fenster(out, x - 5, y, 10, wh);
    geranien(out, x, y + wh + 3, 14);
  }
}

/** Ladengeschäft: Schaufenster in dunklen Holzrahmen, darüber ein schmales Firmenband. */
/** Ausleger mit Zunftzeichen neben der Tür: Brezel (Bäckerei) oder Eistüte (Eisdiele). */
function zunftschild(out: RenderItem[], f: RectSpec, art: 'brezel' | 'eis', wand: number): void {
  const x = Math.round(f.x + f.w / 2 - TUER_FREI - 10);
  const y = f.y + 3;
  out.push(rect({ x: x - 1, y, w: 12, h: 2 }, F.N1), rect({ x: x + 10, y, w: 2, h: 5 }, F.N1));
  if (art === 'brezel') {
    out.push(kreis(x + 3, y + 7, 4, F.E1), kreis(x + 8, y + 7, 4, F.E1), kreis(x + 5.5, y + 10, 4, F.E1));
    out.push(kreis(x + 3, y + 7, 3, F.E3), kreis(x + 8, y + 7, 3, F.E3), kreis(x + 5.5, y + 10, 3, F.E3));
    out.push(kreis(x + 3, y + 7, 1.2, wand), kreis(x + 8, y + 7, 1.2, wand));
    out.push(rect({ x: x + 2, y: y + 6, w: 1, h: 1 }, F.N8), rect({ x: x + 8, y: y + 9, w: 1, h: 1 }, F.N8));
  } else {
    out.push({ layer: 'building', bounds: { x: x + 1, y: y + 8, w: 8, h: 10 }, kind: 'poly', fill: F.E4, points: [{ x: x + 1, y: y + 8 }, { x: x + 9, y: y + 8 }, { x: x + 5, y: y + 17 }], stroke: { color: F.N1, width: 1 } });
    out.push(kreis(x + 5, y + 6, 4, F.N1), kreis(x + 5, y + 6, 3, F.A7), kreis(x + 4, y + 5, 1, F.N8));
  }
}

function laden(out: RenderItem[], f: RectSpec, tuerFrei: boolean): void {
  const y = f.y + 5;
  const h = f.h - 10;
  for (const x of achsen(f, 34, 26, tuerFrei)) {
    out.push(rect({ x: x - 13, y: y - 1, w: 26, h: h + 2 }, F.E1));
    out.push(rect({ x: x - 12, y, w: 24, h }, F.W3));
    out.push(rect({ x: x - 11, y: y + 1, w: 3, h: h - 2 }, F.W4));
    out.push(rect({ x: x - 12, y: y + h - 4, w: 24, h: 2 }, F.E3));
  }
}

/** Supermarkt: durchgehende Glasfront mit Pfosten. */
function markt(out: RenderItem[], f: RectSpec): void {
  const g = { x: f.x + 6, y: f.y + 5, w: f.w - 12, h: f.h - 10 };
  out.push(rect({ x: g.x - 1, y: g.y - 1, w: g.w + 2, h: g.h + 2 }, F.N1), rect(g, F.W2));
  for (let x = g.x + 3; x < g.x + g.w; x += 28) out.push(rect({ x, y: g.y + 1, w: 6, h: g.h - 2 }, F.W3));
  for (let x = g.x + 24; x < g.x + g.w; x += 24) out.push(rect({ x, y: g.y, w: 2, h: g.h }, F.N6));
}

/** Kirche: hohe Rundbogenfenster, Natursteinsockel. */
function kirche(out: RenderItem[], f: RectSpec, tuerFrei: boolean): void {
  const h = f.h - 11;
  for (const x of achsen(f, 26, 8, tuerFrei)) {
    out.push(kreis(x, f.y + 8, 4, F.N1), rect({ x: x - 4, y: f.y + 8, w: 8, h: h - 3 }, F.N1));
    out.push(kreis(x, f.y + 8, 3, F.W2), rect({ x: x - 3, y: f.y + 8, w: 6, h: h - 4 }, F.W2));
    out.push(rect({ x: x - 1, y: f.y + 6, w: 1, h: h - 2 }, F.A1));
  }
}

/** Rathaus: Fenster mit rot-weißen Läden, Wappenschild mit weiß-blauen Rauten. */
function rathaus(out: RenderItem[], f: RectSpec, tuerFrei: boolean): void {
  putz(out, f, F.R2, tuerFrei);
  const cx = f.x + f.w / 2 - TUER_FREI - 4;
  const y = f.y + 4;
  out.push(rect({ x: cx - 5, y, w: 10, h: 11 }, F.N1));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) out.push(rect({ x: cx - 4 + i * 2, y: y + 1 + j * 2, w: 2, h: 2 }, (i + j) % 2 === 0 ? F.N8 : F.A4));
}

/** Schule, Bibliothek: lange Reihe großer Sprossenfenster. */
function schule(out: RenderItem[], f: RectSpec, tuerFrei: boolean): void {
  const h = f.h - 10;
  for (const x of achsen(f, 22, 16, tuerFrei)) fenster(out, x - 8, f.y + 5, 16, h);
}

/** Halle: Trapezblech, hohes Lichtband, Rolltore. */
function halle(out: RenderItem[], f: RectSpec, wand: number, tuerFrei: boolean): void {
  out.push(rect({ x: f.x + 2, y: f.y + 2, w: f.w - 4, h: f.h - 4 }, wand, { pattern: { kind: 'dach', color: F.N5, dir: 'v' } }));
  out.push(rect({ x: f.x + 6, y: f.y + 4, w: f.w - 12, h: 4 }, F.N1), rect({ x: f.x + 7, y: f.y + 5, w: f.w - 14, h: 2 }, F.W3));
  const tore = achsen(f, 120, 40, tuerFrei);
  for (const x of tore) {
    const t = { x: x - 18, y: f.y + 10, w: 36, h: f.h - 13 };
    out.push(rect({ x: t.x - 1, y: t.y - 1, w: t.w + 2, h: t.h + 1 }, F.N1), rect(t, F.B3));
    out.push(rect(t, F.B3, { pattern: { kind: 'dach', color: F.B2, dir: 'h' } }));
  }
}

/** Stadel (Scheune, Stall): senkrechte Bretterschalung und großes Holztor mit Strebe. */
function stadel(out: RenderItem[], f: RectSpec): void {
  out.push(rect({ x: f.x + 2, y: f.y + 2, w: f.w - 4, h: f.h - 4 }, F.E3, { pattern: { kind: 'ziegel', color: F.E1, dir: 'v' } }));
  const t = { x: f.x + f.w / 2 - 16, y: f.y + 5, w: 32, h: f.h - 7 };
  out.push(rect({ x: t.x - 1, y: t.y - 1, w: t.w + 2, h: t.h + 1 }, F.E1), rect(t, F.E3));
  out.push(rect({ x: t.x + t.w / 2 - 1, y: t.y, w: 2, h: t.h }, F.E1), rect({ x: t.x, y: t.y + t.h / 2 - 1, w: t.w, h: 2 }, F.E1));
}

/** Bayerisches Bauernhaus: weiß verputzt mit grünen Läden, darüber umlaufender Holzbalkon mit Geranien. */
function bauernhaus(out: RenderItem[], f: RectSpec, tuerFrei: boolean): void {
  const balkon = { x: f.x + 3, y: f.y + 7, w: f.w - 6, h: 7 };
  out.push(rect({ x: f.x + 2, y: f.y + 6, w: f.w - 4, h: 9 }, F.E2));
  out.push(rect(balkon, F.E3, { pattern: { kind: 'ziegel', color: F.E1, dir: 'v' } }));
  out.push(rect({ x: balkon.x, y: balkon.y + balkon.h - 1, w: balkon.w, h: 2 }, F.E1));
  // Geranien über der Brüstung, dicht in Rot mit einzelnen rosa Blüten
  out.push(rect({ x: balkon.x + 2, y: balkon.y - 1, w: balkon.w - 4, h: 2 }, F.G3));
  out.push(rect({ x: balkon.x + 2, y: balkon.y - 4, w: balkon.w - 4, h: 3 }, F.A2));
  for (let x = balkon.x + 6; x < balkon.x + balkon.w - 6; x += 18) out.push(rect({ x, y: balkon.y - 4, w: 4, h: 3 }, F.A7));
  const unten = { x: f.x, y: f.y + 15, w: f.w, h: f.h - 15 };
  const wh = Math.min(8, unten.h - 6);
  if (wh < 4) return;
  for (const x of achsen(unten, 30, 14, tuerFrei)) {
    out.push(rect({ x: x - 8, y: unten.y + 2, w: 16, h: wh }, F.G2));
    fenster(out, x - 4, unten.y + 2, 8, wh);
  }
}

/** Natursteinmauer (Eiskeller). */
function stein(out: RenderItem[], f: RectSpec): void {
  out.push(rect({ x: f.x + 2, y: f.y + 3, w: f.w - 4, h: f.h - 6 }, F.N5, { pattern: { kind: 'pflaster', color: F.S1 } }));
}

/** Modernes Laborgebäude: dunkles Glasband. */
function modern(out: RenderItem[], f: RectSpec): void {
  const g = { x: f.x + 4, y: f.y + 5, w: f.w - 8, h: f.h - 10 };
  out.push(rect(g, F.B1));
  for (let x = g.x + 2; x < g.x + g.w - 2; x += 12) out.push(rect({ x, y: g.y + 1, w: 10, h: g.h - 2 }, F.W1), rect({ x: x + 1, y: g.y + 2, w: 2, h: g.h - 4 }, F.W2));
}

/** Fachwerk (Wurzelburg): dunkle Ständer, Riegel und Streben zwischen den Fenstern. */
function fachwerk(out: RenderItem[], f: RectSpec, tuerFrei: boolean): void {
  const balken = F.E1;
  const n = Math.max(2, Math.round(f.w / 34));
  const feld = f.w / n;
  const mitte = f.x + f.w / 2;
  for (let i = 0; i <= n; i++) {
    const x = Math.min(f.x + f.w - 3, Math.max(f.x, f.x + feld * i - 1.5));
    if (tuerFrei && Math.abs(x + 1.5 - mitte) < TUER_FREI - 6) continue;
    out.push(rect({ x, y: f.y, w: 3, h: f.h }, balken));
  }
  for (let i = 0; i < n; i++) {
    const x0 = f.x + feld * i;
    const m = x0 + feld / 2;
    if (tuerFrei && Math.abs(m - mitte) < TUER_FREI) continue;
    if (i % 2 === 0) fenster(out, m - 5, f.y + 5, 10, Math.min(10, f.h - 11), F.A1);
    else {
      const [a, b] = i % 4 === 1 ? [x0, x0 + feld] : [x0 + feld, x0];
      const s = a < b ? 1 : -1;
      out.push({ layer: 'building', kind: 'poly', fill: balken, bounds: { x: x0, y: f.y, w: feld, h: f.h }, points: [{ x: a, y: f.y + f.h - 3 }, { x: a + 4 * s, y: f.y + f.h - 3 }, { x: b, y: f.y + 3 }, { x: b - 4 * s, y: f.y + 3 }] });
    }
  }
  out.push(rect({ x: f.x, y: f.y + 2, w: f.w, h: 2 }, balken));
}

/** Gesims (Achsenburg): helle Bänder und Pilaster, hohe Fenster mit blauen Läden. */
function gesims(out: RenderItem[], f: RectSpec, tuerFrei: boolean): void {
  const wh = Math.min(13, f.h - 10);
  for (const x of achsen(f, 30, 14, tuerFrei)) {
    const y = f.y + 5;
    out.push(rect({ x: x - 8, y, w: 16, h: wh }, F.A4));
    fenster(out, x - 4, y, 8, wh, F.W4);
    out.push(rect({ x: x - 9, y: y + wh, w: 18, h: 2 }, F.N6));
  }
  for (const x of [f.x + 1, f.x + f.w - 6]) out.push(rect({ x, y: f.y + 2, w: 5, h: f.h - 4 }, F.N6));
  out.push(rect({ x: f.x, y: f.y + 1, w: f.w, h: 3 }, F.N6));
}

/** Vorderfassade eines Gebäudes: Wand, Gestaltung je Gebäudeart, Schattenkante unter der Traufe, Sockel, Kontur. */
export function fassadeItems(g: RectSpec, fh: number, s: BuildingStyle): RenderItem[] {
  const f: RectSpec = { x: g.x, y: g.y + g.h - fh, w: g.w, h: fh };
  const art = fassadenArt(s);
  const tuerFrei = Boolean(s.label);
  const wand = art === 'kirche' || art === 'bauernhaus' ? F.N8 : art === 'stadel' ? F.E2 : art === 'stein' ? F.N5 : s.wall;
  const out: RenderItem[] = [rect(f, wand)];
  switch (art) {
    case 'putz':
      if (s.features?.includes('fachwerk')) fachwerk(out, f, tuerFrei);
      else if (s.features?.includes('gesims')) gesims(out, f, tuerFrei);
      else putz(out, f, s.module === 'pfarrhaus' ? F.E2 : F.G2, tuerFrei, s.bays ?? 1);
      break;
    case 'laden':
      laden(out, f, tuerFrei);
      if (s.module === 'baeckerei') zunftschild(out, f, 'brezel', wand);
      if (s.module === 'eisdiele') zunftschild(out, f, 'eis', wand);
      break;
    case 'markt':
      markt(out, f);
      break;
    case 'kirche':
      kirche(out, f, tuerFrei);
      break;
    case 'rathaus':
      rathaus(out, f, tuerFrei);
      break;
    case 'schule':
      schule(out, f, tuerFrei);
      break;
    case 'halle':
      halle(out, f, wand, tuerFrei);
      break;
    case 'stadel':
      stadel(out, f);
      break;
    case 'bauernhaus':
      bauernhaus(out, f, tuerFrei);
      break;
    case 'stein':
      stein(out, f);
      break;
    case 'modern':
      modern(out, f);
      break;
  }
  // Schatten unter der Traufe, Sockel und kräftige Kontur
  out.push(rect({ x: f.x, y: f.y, w: f.w, h: 2 }, F.N0, { alpha: 0.35 }));
  out.push(rect({ x: f.x, y: f.y + f.h - 3, w: f.w, h: 3 }, art === 'stadel' ? F.S1 : F.S2));
  out.push(rect(f, wand, { noFill: true, stroke: { color: F.N1, width: 2 } }));
  return out;
}
