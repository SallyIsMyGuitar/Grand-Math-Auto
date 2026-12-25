// SVG-Renderer für die Geometrie-Abbildungen (P2.2.3).
//
// Eigenständig: keine Abhängigkeit von Phaser, GameScene, HUD oder DOM. Die Ausgabe ist eine
// SVG-Zeichenkette ohne Skripte, ohne externe Ressourcen und ohne Schriftdateien. Das Modul wird
// vom Produktionsspiel nicht eingebunden (nur Vorschau/Abnahmebericht und Tests).
//
// Zeichenregeln (siehe docs/mathe/MATH_STYLE_GUIDE.md):
// - gleichmäßige Skalierung, Beschriftungen mit 16 px Schriftgröße im Bild (Figur höchstens 340 × 280 px),
// - Linienstile unterscheiden sich in Strichmuster und Dicke, nicht nur in der Farbe:
//   Begrenzung durchgezogen dick; Höhe durchgezogen dünn; Diagonale Strich-Punkt;
//   Hilfslinie gestrichelt; Verlängerung gepunktet; verdeckte Kante kurz gestrichelt,
// - rechte Winkel ausschließlich als 90°-Winkelbogen mit Punkt auf der Winkelhalbierenden,
// - gesuchte Größen stehen nur mit Bezeichnung oder „?“ im Bild, nie mit Wert,
// - Eckpunkte sind gegen den Uhrzeigersinn benannt (Vorgabe der Datenstruktur).

import type {
  EbeneFigur,
  GeoMass,
  ProzentstreifenFigure,
  SchraegbildFigur,
  TaskFigure,
  ZuordnungsgraphFigure,
} from '../math/types';
import type { Vec } from '../math/geometry';
import { flaechenPunkte, schraegbildGeometrie } from '../math/geometry';
import { maszzahlText } from '../math/units';
import { gliedereText } from '../math/generators/tausender';
import {
  ZUORDNUNG_PLOT_BREITE,
  ZUORDNUNG_PLOT_HOEHE,
  ZUORDNUNG_SCHRIFT_TICK,
  geradeDurch,
  ursprungsHalbgeradeFaktor,
  zuordnungTeilstriche,
  zuordnungTextBreite,
  zuordnungZahlText,
} from '../math/zuordnung';
import {
  PROZENTSTREIFEN_BREITE,
  PROZENTSTREIFEN_HOEHE,
  PROZENTSTREIFEN_MINDESTABSTAND,
  PROZENTSTREIFEN_SCHRIFT,
  prozentstreifenBreiten,
  prozentstreifenTextBreite,
} from '../math/prozent';
import { renderBaumdiagramm, renderDiagramm, renderGeoSkizze, renderKoerper, renderKreisdiagramm, renderZahlengerade } from './svgZusatz';

export const SCHRIFTGROESSE = 16;
const TIEF = 11.5;
const ZIEL_BREITE = 340;
const ZIEL_HOEHE = 280;
const RAND = 12;
const WINKEL_RADIUS = 15;

const FARBEN = {
  linie: '#1f2937',
  hilfslinie: '#4b5563',
  text: '#111827',
  flaeche: '#e8f0fe',
  teilFarben: ['#e8f0fe', '#fff1cc', '#e3f4e6'],
  raster: '#cbd5e1',
  aussparung: '#fee2e2',
  hinten: '#cbd5e1',
};

export interface RenderOptionen {
  /** Eindeutiger Namensteil für ids innerhalb einer Seite (Muster, Titel, Beschreibung). */
  readonly id?: string;
}

export interface Beschriftung {
  readonly art: 'mass' | 'punkt' | 'flaeche';
  readonly text: string;
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
}

export interface RenderErgebnis {
  readonly svg: string;
  readonly titel: string;
  readonly beschreibung: string;
  readonly viewBox: readonly [number, number, number, number];
  readonly beschriftungen: readonly Beschriftung[];
}

// ---------------------------------------------------------------------------
// Text
// ---------------------------------------------------------------------------

interface Teil {
  readonly t: string;
  readonly tief?: boolean;
  readonly ueber?: boolean;
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** „h_a“ → h mit tiefgestelltem a; „AM“ → überstrichen; sonst unverändert. */
function bezeichnerTeile(b: string): Teil[] {
  const m = /^([A-Za-z]+)_\{?([A-Za-z0-9]+)\}?$/.exec(b);
  if (m) {
    return [{ t: m[1] as string }, { t: m[2] as string, tief: true }];
  }
  if (/^[A-Z]{2}$/.test(b)) {
    return [{ t: b, ueber: true }];
  }
  return b === '' ? [] : [{ t: b }];
}

function massTeile(m: GeoMass): Teil[] {
  // Q04 (E-03b): Die Länge einer Strecke steht in Betragsstrichen (|AM| = 3 cm); der Überstrich allein bezeichnet die Strecke.
  const strecke = /^[A-Z]{2}$/.test(m.bezeichner) && (m.gesucht || m.wert !== null);
  const bez = strecke ? [{ t: '|' }, ...bezeichnerTeile(m.bezeichner), { t: '|' }] : bezeichnerTeile(m.bezeichner);
  if (m.gesucht) {
    return bez.length > 0 ? [...bez, { t: ' = ?' }] : [{ t: '?' }];
  }
  if (m.wert !== null) {
    const wert: Teil = { t: `${gliedereText(maszzahlText(m.wert))} ${m.einheit}` };
    return bez.length > 0 ? [...bez, { t: ' = ' }, wert] : [wert];
  }
  return bez;
}

function teileText(teile: readonly Teil[]): string {
  return teile.map((t) => t.t).join('');
}

function breite(teile: readonly Teil[]): number {
  return teile.reduce((s, t) => s + t.t.length * (t.tief ? TIEF : SCHRIFTGROESSE) * 0.58, 0);
}

function textElement(teile: readonly Teil[], x: number, y: number): string {
  let tief = false;
  const teilStrings = teile.map((t) => {
    const attr: string[] = [];
    if (t.tief && !tief) {
      attr.push('dy="4"', `font-size="${TIEF}"`);
    } else if (t.tief) {
      attr.push(`font-size="${TIEF}"`);
    } else if (tief) {
      attr.push('dy="-4"');
    }
    if (t.ueber) {
      attr.push('text-decoration="overline"');
    }
    tief = t.tief === true;
    return attr.length > 0 ? `<tspan ${attr.join(' ')}>${esc(t.t)}</tspan>` : esc(t.t);
  });
  return `<text x="${f(x)}" y="${f(y)}" text-anchor="middle" dominant-baseline="central" font-size="${SCHRIFTGROESSE}" fill="${FARBEN.text}" stroke="#ffffff" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke">${teilStrings.join('')}</text>`;
}

// ---------------------------------------------------------------------------
// Geometriehilfen (Bildschirmkoordinaten: y nach unten)
// ---------------------------------------------------------------------------

function f(x: number): string {
  return String(Math.round(x * 100) / 100);
}

interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

function schneiden(a: Box, b: Box): boolean {
  return a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
}

function norm(v: Vec): Vec {
  const l = Math.hypot(v[0], v[1]);
  return l === 0 ? [0, 0] : [v[0] / l, v[1] / l];
}

function schwerpunkt(punkte: readonly Vec[]): Vec {
  // Flächenschwerpunkt (Polygon), bei Entartung Mittelwert.
  let a = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < punkte.length; i++) {
    const p = punkte[i] as Vec;
    const q = punkte[(i + 1) % punkte.length] as Vec;
    const k = p[0] * q[1] - q[0] * p[1];
    a += k;
    cx += (p[0] + q[0]) * k;
    cy += (p[1] + q[1]) * k;
  }
  if (Math.abs(a) < 1e-9) {
    const n = punkte.length;
    return [punkte.reduce((s, p) => s + p[0], 0) / n, punkte.reduce((s, p) => s + p[1], 0) / n];
  }
  return [cx / (3 * a), cy / (3 * a)];
}

/** Segment (a, b) schneidet das Rechteck (Liang-Barsky). */
function segmentSchneidetBox(a: Vec, b: Vec, box: Box): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const p = [-dx, dx, -dy, dy];
  const q = [a[0] - box.x0, box.x1 - a[0], a[1] - box.y0, box.y1 - a[1]];
  for (let i = 0; i < 4; i++) {
    const pi = p[i] as number;
    const qi = q[i] as number;
    if (pi === 0) {
      if (qi < 0) return false;
    } else {
      const t = qi / pi;
      if (pi < 0) {
        if (t > t1) return false;
        t0 = Math.max(t0, t);
      } else {
        if (t < t0) return false;
        t1 = Math.min(t1, t);
      }
    }
  }
  return t0 <= t1;
}

function imPolygon(p: Vec, poly: readonly Vec[]): boolean {
  let innen = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i] as Vec;
    const b = poly[j] as Vec;
    if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) {
      innen = !innen;
    }
  }
  return innen;
}

/** Sammlung der belegten Flächen (Beschriftungen, Winkelmarken, Linien) für die Kollisionsvermeidung. */
class Belegung {
  readonly boxen: Box[] = [];
  readonly linien: { readonly a: Vec; readonly b: Vec; readonly weich: boolean }[] = [];
  readonly sperrPolygone: Vec[][] = [];
  readonly beschriftungen: Beschriftung[] = [];

  frei(b: Box, streng = true): boolean {
    if (this.boxen.some((x) => schneiden(x, b))) return false;
    const gross = { x0: b.x0 - 1.5, y0: b.y0 - 1.5, x1: b.x1 + 1.5, y1: b.y1 + 1.5 };
    if (this.linien.some((l) => (streng || !l.weich) && segmentSchneidetBox(l.a, l.b, gross))) return false;
    const ecken: Vec[] = [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1], [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2]];
    return !this.sperrPolygone.some((poly) => ecken.some((e) => imPolygon(e, poly)));
  }

  sperre(b: Box): void {
    this.boxen.push(b);
  }

  /** Hartes Hindernis (Strecken, Kanten), `weich`: Umrisslinien der Flächen. */
  linie(a: Vec, b: Vec, weich = false): void {
    this.linien.push({ a, b, weich });
  }

  umriss(punkte: readonly Vec[]): void {
    punkte.forEach((p, i) => this.linie(p, punkte[(i + 1) % punkte.length] as Vec, true));
  }

  /**
   * Setzt eine Beschriftung neben `anker` in Richtung der Kandidatennormalen (erste freie Position);
   * bei Strecken wird zusätzlich entlang der Strecke verschoben (`laenge`, `tangente`).
   */
  platziere(
    art: Beschriftung['art'],
    teile: readonly Teil[],
    anker: Vec,
    normalen: readonly Vec[],
    abstand: number,
    strecke: { readonly tangente: Vec; readonly laenge: number } | null = null,
  ): { x: number; y: number } {
    const w = breite(teile);
    const h = SCHRIFTGROESSE * 1.1;
    const verschiebungen = strecke === null ? [0] : [0, 0.2, -0.2, 0.34, -0.34, 0.45, -0.45];
    const boxFuer = (a: Vec, n: Vec, extra: number): { x: number; y: number; box: Box } => {
      const halb = Math.abs(n[0]) * (w / 2) + Math.abs(n[1]) * (h / 2);
      const d = halb + abstand + extra;
      const x = a[0] + n[0] * d;
      const y = a[1] + n[1] * d;
      return { x, y, box: { x0: x - w / 2 - 1, y0: y - h / 2, x1: x + w / 2 + 1, y1: y + h / 2 } };
    };
    let wahl: { x: number; y: number; box: Box } | null = null;
    // Reihenfolge: nah und frei von allen Linien; dann nah, nur Strecken und Beschriftungen meiden
    // (Umrisslinien dürfen berührt werden, Text hat einen weißen Rand); dann weiter entfernt.
    const phasen: { von: number; bis: number; streng: boolean }[] = [
      { von: 0, bis: 3, streng: true },
      { von: 0, bis: 2, streng: false },
      { von: 4, bis: 12, streng: true },
    ];
    for (const ph of phasen) {
      for (let schritt = ph.von; schritt <= ph.bis && wahl === null; schritt++) {
        for (const v of verschiebungen) {
          const a: Vec = strecke === null ? anker : [anker[0] + strecke.tangente[0] * strecke.laenge * v, anker[1] + strecke.tangente[1] * strecke.laenge * v];
          for (const n of normalen) {
            const k = boxFuer(a, n, schritt * 4);
            if (this.frei(k.box, ph.streng)) {
              wahl = k;
              break;
            }
          }
          if (wahl !== null) break;
        }
      }
      if (wahl !== null) break;
    }
    if (wahl === null) {
      wahl = boxFuer(anker, normalen[0] as Vec, 0);
    }
    this.sperre(wahl.box);
    this.beschriftungen.push({ art, text: teileText(teile), ...wahl.box });
    return { x: wahl.x, y: wahl.y };
  }
}

// ---------------------------------------------------------------------------
// Ebene Figuren
// ---------------------------------------------------------------------------

interface Abbildung {
  readonly s: number;
  readonly minX: number;
  readonly maxY: number;
  readonly an: (p: Vec) => Vec;
}

function abbildung(punkte: readonly Vec[]): Abbildung {
  const xs = punkte.map((p) => p[0]);
  const ys = punkte.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const s = Math.min(ZIEL_BREITE / Math.max(maxX - minX, 1e-9), ZIEL_HOEHE / Math.max(maxY - minY, 1e-9));
  return { s, minX, maxY, an: (p) => [(p[0] - minX) * s, (maxY - p[1]) * s] };
}

const LINIEN: Record<string, string> = {
  hoehe: 'stroke-width="1.8"',
  diagonale: 'stroke-width="1.8" stroke-dasharray="10 3 2 3"',
  hilfslinie: 'stroke-width="1.6" stroke-dasharray="7 4"',
  verlaengerung: 'stroke-width="1.8" stroke-dasharray="1.5 4.5" stroke-linecap="round"',
};

function pfad(punkte: readonly Vec[]): string {
  return punkte.map((p, i) => `${i === 0 ? 'M' : 'L'}${f(p[0])} ${f(p[1])}`).join(' ') + ' Z';
}

function winkelMarke(scheitel: Vec, s1: Vec, s2: Vec): { svg: string; box: Box } {
  const u1 = norm([s1[0] - scheitel[0], s1[1] - scheitel[1]]);
  const u2 = norm([s2[0] - scheitel[0], s2[1] - scheitel[1]]);
  const kurz = Math.min(Math.hypot(s1[0] - scheitel[0], s1[1] - scheitel[1]), Math.hypot(s2[0] - scheitel[0], s2[1] - scheitel[1]));
  const r = Math.max(7, Math.min(WINKEL_RADIUS, kurz * 0.45));
  const a: Vec = [scheitel[0] + u1[0] * r, scheitel[1] + u1[1] * r];
  const b: Vec = [scheitel[0] + u2[0] * r, scheitel[1] + u2[1] * r];
  const kreuz = u1[0] * u2[1] - u1[1] * u2[0];
  const sweep = kreuz > 0 ? 1 : 0;
  const mitte = norm([u1[0] + u2[0], u1[1] + u2[1]]);
  const punkt: Vec = [scheitel[0] + mitte[0] * r * 0.55, scheitel[1] + mitte[1] * r * 0.55];
  const svg =
    `<path d="M${f(a[0])} ${f(a[1])} A${f(r)} ${f(r)} 0 0 ${sweep} ${f(b[0])} ${f(b[1])}" fill="none" stroke="${FARBEN.linie}" stroke-width="1.6" data-art="rechter-winkel"/>` +
    `<circle cx="${f(punkt[0])}" cy="${f(punkt[1])}" r="1.9" fill="${FARBEN.linie}" data-art="rechter-winkel-punkt"/>`;
  const xs = [scheitel[0], a[0], b[0], punkt[0]];
  const ys = [scheitel[1], a[1], b[1], punkt[1]];
  return { svg, box: { x0: Math.min(...xs) - 1, y0: Math.min(...ys) - 1, x1: Math.max(...xs) + 1, y1: Math.max(...ys) + 1 } };
}

function seitenNormalen(von: Vec, bis: Vec, platz: GeoMass['platz'], mitte: Vec, zentrum: Vec): Vec[] {
  const d = norm([bis[0] - von[0], bis[1] - von[1]]);
  const links: Vec = [d[1], -d[0]];
  const rechts: Vec = [-d[1], d[0]];
  if (platz === 'links') return [links, rechts];
  if (platz === 'rechts') return [rechts, links];
  const aussen = (mitte[0] - zentrum[0]) * links[0] + (mitte[1] - zentrum[1]) * links[1] >= 0 ? links : rechts;
  return [aussen, aussen === links ? rechts : links];
}

function beschreibeEbene(figur: EbeneFigur): { titel: string; beschreibung: string } {
  const aussen = figur.flaechen.find((x) => x.rolle === 'figur');
  const ecken = aussen ? aussen.punkte.length : 0;
  let titel: string;
  if (figur.netz !== null) {
    titel = figur.netz.koerper === 'wuerfel' ? 'Netz eines Würfels' : 'Netz eines Quaders';
  } else if (figur.raster !== null) {
    titel = 'Figur auf einem Gitternetz';
  } else if (ecken === 3) {
    titel = 'Dreieck';
  } else if (ecken === 4) {
    titel = 'Viereck';
  } else {
    titel = `Figur mit ${ecken} Ecken`;
  }
  const teile: string[] = [];
  const nameDerEcken = aussen ? aussen.punkte.filter((n) => figur.punkte.find((p) => p.name === n)?.beschriftet) : [];
  if (nameDerEcken.length > 0) {
    teile.push(`Eckpunkte ${nameDerEcken.join(', ')}`);
  }
  const teilflaechen = figur.flaechen.filter((x) => x.rolle === 'teil').length;
  if (figur.netz === null && teilflaechen > 1) {
    teile.push(`in ${teilflaechen} Teilflächen zerlegt`);
  }
  if (figur.flaechen.some((x) => x.rolle === 'aussparung')) {
    teile.push('mit einer schraffierten Aussparung');
  }
  if (figur.strecken.some((x) => x.art === 'hoehe')) {
    teile.push('mit eingezeichneter Höhe');
  }
  if (figur.strecken.some((x) => x.art === 'diagonale')) {
    teile.push('mit eingezeichneten Diagonalen');
  }
  if (figur.rechteWinkel.length > 0) {
    teile.push('rechte Winkel sind markiert');
  }
  const gegeben = figur.masse.filter((m) => !m.gesucht && m.wert !== null).map((m) => teileText(massTeile(m)));
  const gesucht = figur.masse.filter((m) => m.gesucht).map((m) => teileText(bezeichnerTeile(m.bezeichner)) || 'Länge');
  if (gegeben.length > 0) {
    teile.push(`Angegeben: ${gegeben.join('; ')}`);
  }
  if (gesucht.length > 0) {
    teile.push(`Gesucht: ${gesucht.join(', ')}`);
  }
  return { titel, beschreibung: `${titel}. ${teile.join('. ')}.` };
}

function renderEbene(figur: EbeneFigur, id: string): RenderErgebnis {
  const alle: Vec[] = figur.punkte.map((p) => [p.x, p.y] as Vec);
  const abb = abbildung(alle);
  const P = new Map(figur.punkte.map((p) => [p.name, abb.an([p.x, p.y])]));
  const pt = (n: string): Vec => P.get(n) as Vec;
  const aussen = figur.flaechen.filter((x) => x.rolle === 'figur');
  const zentrumPunkte = (aussen.length > 0 ? aussen : figur.flaechen).flatMap((x) => x.punkte.map(pt));
  const zentrum = schwerpunkt(zentrumPunkte);
  const belegung = new Belegung();
  const ist = figur.netz !== null;
  const unten: string[] = [];
  const oben: string[] = [];
  const defs: string[] = [];
  let rasterSvg: string | null = null;
  for (const fl of figur.flaechen) {
    const ps = flaechenPunkte(figur, fl).map((p) => abb.an(p));
    belegung.umriss(ps);
    if (fl.rolle === 'aussparung') {
      belegung.sperrPolygone.push(ps);
    }
  }
  for (const st of figur.strecken) {
    belegung.linie(pt(st.von), pt(st.bis));
  }

  // Gitter
  if (figur.raster !== null) {
    const xs = alle.map((p) => p[0]);
    const ys = alle.map((p) => p[1]);
    const r = figur.raster;
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const linien: string[] = [];
    for (let x = x0; x <= x1 + 1e-9; x += r) {
      const a = abb.an([x, y0]);
      const b = abb.an([x, y1]);
      linien.push(`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`);
    }
    for (let y = y0; y <= y1 + 1e-9; y += r) {
      const a = abb.an([x0, y]);
      const b = abb.an([x1, y]);
      linien.push(`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`);
    }
    // Raster nur innerhalb der Figur und ohne Aussparungen (even-odd); gezeichnet wird es erst
    // nach den deckenden Flächenfüllungen, sonst würde es übermalt.
    const umriss = [...aussen, ...figur.flaechen.filter((fl) => fl.rolle === 'aussparung')]
      .map((fl) => pfad(flaechenPunkte(figur, fl).map((p) => abb.an(p))))
      .join(' ');
    defs.push(`<clipPath id="${id}-raster"><path d="${umriss}" clip-rule="evenodd"/></clipPath>`);
    rasterSvg = `<path d="${linien.join('')}" fill="none" stroke="${FARBEN.raster}" stroke-width="1" clip-path="url(#${id}-raster)" data-art="raster"/>`;
  }

  // Flächen
  let teilIndex = 0;
  // Reihenfolge: Füllungen, Raster, Aussparungen (decken das Raster ab), danach Ränder und Hilfslinien.
  const reihenfolge = [
    ...figur.flaechen.filter((x) => x.rolle !== 'aussparung'),
    ...figur.flaechen.filter((x) => x.rolle === 'aussparung'),
  ];
  let rasterGesetzt = false;
  for (const fl of reihenfolge) {
    if (fl.rolle === 'aussparung' && !rasterGesetzt && rasterSvg !== null) {
      unten.push(rasterSvg);
      rasterGesetzt = true;
    }
    const ps = flaechenPunkte(figur, fl).map((p) => abb.an(p));
    if (fl.rolle === 'figur') {
      unten.push(`<path d="${pfad(ps)}" fill="${FARBEN.flaeche}" stroke="${FARBEN.linie}" stroke-width="2.6" stroke-linejoin="round" data-art="begrenzung"/>`);
    } else if (fl.rolle === 'teil') {
      const farbe = ist ? FARBEN.flaeche : (FARBEN.teilFarben[teilIndex % FARBEN.teilFarben.length] as string);
      teilIndex++;
      const rand = ist ? ` stroke="${FARBEN.linie}" stroke-width="1.8" stroke-linejoin="round"` : '';
      unten.push(`<path d="${pfad(ps)}" fill="${farbe}"${rand} data-art="teilflaeche"/>`);
    } else {
      unten.push(`<path d="${pfad(ps)}" fill="url(#${id}-schraffur)" stroke="${FARBEN.linie}" stroke-width="2" stroke-linejoin="round" data-art="aussparung"/>`);
      defs.push(
        `<pattern id="${id}-schraffur" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="${FARBEN.aussparung}"/><line x1="0" y1="0" x2="0" y2="7" stroke="${FARBEN.hilfslinie}" stroke-width="1.6"/></pattern>`,
      );
    }
  }
  if (rasterSvg !== null && !rasterGesetzt) {
    unten.push(rasterSvg);
  }
  // Rand der Gesamtfigur oben (nach den Teilflächen) erneut zeichnen, damit er nicht überdeckt wird.
  for (const fl of aussen) {
    const ps = flaechenPunkte(figur, fl).map((p) => abb.an(p));
    oben.push(`<path d="${pfad(ps)}" fill="none" stroke="${FARBEN.linie}" stroke-width="2.6" stroke-linejoin="round" data-art="begrenzung"/>`);
  }
  for (const fl of figur.flaechen.filter((x) => x.rolle === 'aussparung')) {
    const ps = flaechenPunkte(figur, fl).map((p) => abb.an(p));
    oben.push(`<path d="${pfad(ps)}" fill="none" stroke="${FARBEN.linie}" stroke-width="2" stroke-linejoin="round" data-art="aussparung-rand"/>`);
  }

  // Strecken
  for (const st of figur.strecken) {
    const a = pt(st.von);
    const b = pt(st.bis);
    oben.push(`<path d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}" fill="none" stroke="${st.art === 'hilfslinie' ? FARBEN.hilfslinie : FARBEN.linie}" ${LINIEN[st.art]} data-art="${st.art}"/>`);
  }

  // Rechte Winkel
  for (const w of figur.rechteWinkel) {
    const m = winkelMarke(pt(w.scheitel), pt(w.schenkel1), pt(w.schenkel2));
    oben.push(m.svg);
    belegung.sperre(m.box);
  }

  // Punkte (Markierung und Namen)
  const punktText: string[] = [];
  const punktPunkte: string[] = [];
  for (const p of figur.punkte) {
    if (!p.beschriftet) continue;
    const q = pt(p.name);
    punktPunkte.push(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="2.6" fill="${FARBEN.linie}" data-art="punkt"/>`);
  }
  // Reihenfolge der Beschriftungen: Flächenkennzeichnungen, Punktnamen, Maße (Maße dürfen entlang der Strecke ausweichen).
  const flaechenText: string[] = [];
  for (const fl of figur.flaechen) {
    if (fl.kennzeichnung === null) continue;
    const c = schwerpunkt(flaechenPunkte(figur, fl).map((p) => abb.an(p)));
    const teile = bezeichnerTeile(fl.kennzeichnung);
    const box = { x0: c[0] - breite(teile) / 2, y0: c[1] - 9, x1: c[0] + breite(teile) / 2, y1: c[1] + 9 };
    belegung.sperre(box);
    belegung.beschriftungen.push({ art: 'flaeche', text: teileText(teile), ...box });
    flaechenText.push(textElement(teile, c[0], c[1]));
  }
  for (const p of figur.punkte) {
    if (!p.beschriftet) continue;
    const q = pt(p.name);
    const richtung = norm([q[0] - zentrum[0], q[1] - zentrum[1]]);
    const teile: Teil[] = [{ t: p.name }];
    const kandidaten: Vec[] =
      Math.hypot(q[0] - zentrum[0], q[1] - zentrum[1]) < 4
        ? [[0.7, -0.7], [-0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]]
        : [richtung, [richtung[0], -Math.abs(richtung[1]) || -0.3], [richtung[0] + 0.5, richtung[1]], [richtung[0] - 0.5, richtung[1]], [-richtung[0], -richtung[1]]].map((v) => norm(v as Vec));
    const pos = belegung.platziere('punkt', teile, q, kandidaten, 7);
    punktText.push(textElement(teile, pos.x, pos.y));
  }
  const massText: string[] = [];
  for (const m of figur.masse) {
    const teile = massTeile(m);
    if (teile.length === 0) continue;
    const a = pt(m.von);
    const b = pt(m.bis);
    const mitte: Vec = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const n = seitenNormalen(a, b, m.platz, mitte, zentrum);
    const pos = belegung.platziere('mass', teile, mitte, n, 5, { tangente: norm([b[0] - a[0], b[1] - a[1]]), laenge: Math.hypot(b[0] - a[0], b[1] - a[1]) });
    massText.push(textElement(teile, pos.x, pos.y));
  }

  const inhalt = [...unten, ...oben, ...punktPunkte, ...flaechenText, ...massText, ...punktText];
  const { titel, beschreibung } = beschreibeEbene(figur);
  return fertig(id, titel, beschreibung, defs, inhalt, abb, alle.map((p) => abb.an(p)), belegung);
}

// ---------------------------------------------------------------------------
// Schrägbild
// ---------------------------------------------------------------------------

function renderSchraegbild(figur: SchraegbildFigur, id: string): RenderErgebnis {
  const g = schraegbildGeometrie(figur);
  const namen = Object.keys(g.punkte);
  const alle = namen.map((n) => g.punkte[n] as Vec);
  const abb = abbildung(alle);
  const P = (n: string): Vec => abb.an(g.punkte[n] as Vec);
  const flaeche = (ns: string[], farbe: string): string => `<path d="${pfad(ns.map(P))}" fill="${farbe}" stroke="none" data-art="seitenflaeche"/>`;
  const teile: string[] = [
    flaeche(['F0', 'F1', 'F2', 'F3'], FARBEN.teilFarben[0] as string),
    flaeche(['F3', 'F2', 'B2', 'B3'], FARBEN.teilFarben[1] as string),
    flaeche(['F1', 'B1', 'B2', 'F2'], FARBEN.teilFarben[2] as string),
  ];
  const kantenSvg: string[] = [];
  for (const k of g.kanten.filter((x) => x.verdeckt)) {
    const a = P(k.von);
    const b = P(k.bis);
    kantenSvg.push(`<path d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}" fill="none" stroke="${FARBEN.hilfslinie}" stroke-width="1.5" stroke-dasharray="5 4" data-art="verdeckte-kante"/>`);
  }
  for (const k of g.kanten.filter((x) => !x.verdeckt)) {
    const a = P(k.von);
    const b = P(k.bis);
    kantenSvg.push(`<path d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}" fill="none" stroke="${FARBEN.linie}" stroke-width="2.6" stroke-linecap="round" data-art="sichtbare-kante"/>`);
  }
  const zentrum = schwerpunkt(alle.map((p) => abb.an(p)));
  const belegung = new Belegung();
  for (const k of g.kanten) {
    belegung.linie(P(k.von), P(k.bis));
  }
  const massText: string[] = [];
  const wuerfel = figur.koerper === 'wuerfel';
  const kanten: { bez: 'a' | 'b' | 'c'; von: string; bis: string; platz: GeoMass['platz'] }[] = wuerfel
    ? [{ bez: 'a', von: 'F0', bis: 'F1', platz: 'aussen' }]
    : [
        { bez: 'a', von: 'F0', bis: 'F1', platz: 'aussen' },
        { bez: 'c', von: 'F0', bis: 'F3', platz: 'aussen' },
        { bez: 'b', von: 'F1', bis: 'B1', platz: 'aussen' },
      ];
  for (const k of kanten) {
    const kante = figur.kanten.find((x) => x.bezeichner === k.bez) as SchraegbildFigur['kanten'][number];
    const m: GeoMass = { von: k.von, bis: k.bis, bezeichner: k.bez, wert: kante.wert, einheit: kante.einheit, gesucht: false, platz: k.platz };
    const t = massTeile(m);
    const a = P(k.von);
    const b = P(k.bis);
    const mitte: Vec = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const pos = belegung.platziere('mass', t, mitte, seitenNormalen(a, b, k.platz, mitte, zentrum), 5, { tangente: norm([b[0] - a[0], b[1] - a[1]]), laenge: Math.hypot(b[0] - a[0], b[1] - a[1]) });
    massText.push(textElement(t, pos.x, pos.y));
  }
  const titel = wuerfel ? 'Schrägbild eines Würfels' : 'Schrägbild eines Quaders';
  const angaben = figur.kanten.map((k) => `${k.bezeichner} = ${maszzahlText(k.wert)} ${k.einheit}`).join('; ');
  const beschreibung = `${titel}. Die Tiefenkante ist unter 45° auf die Hälfte verkürzt gezeichnet, verdeckte Kanten sind gestrichelt. Angegeben: ${angaben}.`;
  return fertig(id, titel, beschreibung, [], [...teile, ...kantenSvg, ...massText], abb, alle.map((p) => abb.an(p)), belegung);
}

// ---------------------------------------------------------------------------
// Zuordnungsgraphen (P2.2.5)
// ---------------------------------------------------------------------------
//
// Achsenkreuz mit mathematisch geteilten Achsen (jeder Teilstrich trägt seinen
// echten Wert), Ursprung O, durchgezogene Achsen mit Pfeilspitze und
// Hilfsgitter. Teilgraphen unterscheiden sich in Strichmuster UND Kennung
// (A–D), nicht nur in der Farbe. Gesuchte Stellen werden mit einem
// Fragezeichen und einer gestrichelten senkrechten Hilfslinie markiert; der
// gesuchte y-Wert erscheint nirgends im Bild.

const ZU_LINKS = 54;
const ZU_OBEN = 26;
const ZU_RECHTS = 30;
const ZU_UNTEN = 46;
const ZU_TICK_SCHRIFT = ZUORDNUNG_SCHRIFT_TICK;
const ZU_ACHSEN_SCHRIFT = 14;
const ZU_STRICHMUSTER = ['', '8 4', '2 3', '10 3 2 3'];

interface ZuText {
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly anker: 'start' | 'middle' | 'end';
  readonly groesse: number;
  readonly art: Beschriftung['art'];
}

function zuTextSvg(t: ZuText): string {
  return `<text x="${f(t.x)}" y="${f(t.y)}" text-anchor="${t.anker}" dominant-baseline="central" font-size="${t.groesse}" fill="${FARBEN.text}" stroke="#ffffff" stroke-width="3" stroke-linejoin="round" paint-order="stroke">${esc(t.text)}</text>`;
}

function zuTextBox(t: ZuText): Box {
  const w = zuordnungTextBreite(t.text, t.groesse);
  const h = t.groesse * 1.2;
  const links = t.anker === 'start' ? t.x : t.anker === 'end' ? t.x - w : t.x - w / 2;
  return { x0: links, x1: links + w, y0: t.y - h / 2, y1: t.y + h / 2 };
}

function renderZuordnungsgraph(figur: ZuordnungsgraphFigure, id: string): RenderErgebnis {
  const ux = ZU_LINKS;
  const uy = ZU_OBEN + ZUORDNUNG_PLOT_HOEHE;
  const breite = ZU_LINKS + ZUORDNUNG_PLOT_BREITE + ZU_RECHTS;
  const hoehe = ZU_OBEN + ZUORDNUNG_PLOT_HOEHE + ZU_UNTEN;
  const sx = (wert: number): number => ux + (wert / figur.xAchse.max) * ZUORDNUNG_PLOT_BREITE;
  const sy = (wert: number): number => uy - (wert / figur.yAchse.max) * ZUORDNUNG_PLOT_HOEHE;
  const texte: ZuText[] = [];
  const inhalt: string[] = [];
  const belegt: Box[] = [];

  if (figur.gitter) {
    for (const wert of zuordnungTeilstriche(figur.xAchse).slice(1)) {
      inhalt.push(`<path d="M${f(sx(wert))} ${f(uy)}L${f(sx(wert))} ${f(sy(figur.yAchse.max))}" fill="none" stroke="${FARBEN.raster}" stroke-width="1" data-art="gitter"/>`);
    }
    for (const wert of zuordnungTeilstriche(figur.yAchse).slice(1)) {
      inhalt.push(`<path d="M${f(ux)} ${f(sy(wert))}L${f(sx(figur.xAchse.max))} ${f(sy(wert))}" fill="none" stroke="${FARBEN.raster}" stroke-width="1" data-art="gitter"/>`);
    }
  }

  const pfeil = (a: Vec, b: Vec): string => {
    const d = norm([b[0] - a[0], b[1] - a[1]]);
    const n: Vec = [-d[1], d[0]];
    const spitze: Vec = [b[0], b[1]];
    const links: Vec = [b[0] - d[0] * 7 + n[0] * 3.4, b[1] - d[1] * 7 + n[1] * 3.4];
    const rechts: Vec = [b[0] - d[0] * 7 - n[0] * 3.4, b[1] - d[1] * 7 - n[1] * 3.4];
    return `<path d="M${f(spitze[0])} ${f(spitze[1])}L${f(links[0])} ${f(links[1])}L${f(rechts[0])} ${f(rechts[1])}Z" fill="${FARBEN.linie}" data-art="achse-pfeil"/>`;
  };

  const xEnde: Vec = [sx(figur.xAchse.max) + 9, uy];
  const yEnde: Vec = [ux, sy(figur.yAchse.max) - 9];
  inhalt.push(
    `<path d="M${f(ux)} ${f(uy)}L${f(xEnde[0])} ${f(xEnde[1])}" fill="none" stroke="${FARBEN.linie}" stroke-width="1.8" stroke-linecap="round" data-art="x-achse"/>`,
    pfeil([ux, uy], xEnde),
    `<path d="M${f(ux)} ${f(uy)}L${f(yEnde[0])} ${f(yEnde[1])}" fill="none" stroke="${FARBEN.linie}" stroke-width="1.8" stroke-linecap="round" data-art="y-achse"/>`,
    pfeil([ux, uy], yEnde),
  );

  const achsenText = (achse: { bezeichnung: string; einheit: string | null }): string =>
    achse.einheit === null ? achse.bezeichnung : `${achse.bezeichnung} in ${achse.einheit}`;

  for (const wert of zuordnungTeilstriche(figur.xAchse)) {
    const x = sx(wert);
    inhalt.push(`<path d="M${f(x)} ${f(uy)}L${f(x)} ${f(uy + 4)}" fill="none" stroke="${FARBEN.linie}" stroke-width="1.4" data-art="x-teilstrich"/>`);
    if (wert > 0) {
      const t: ZuText = { text: zuordnungZahlText(wert), x, y: uy + 14, anker: 'middle', groesse: ZU_TICK_SCHRIFT, art: 'mass' };
      texte.push(t);
      inhalt.push(zuTextSvg(t));
    }
  }
  for (const wert of zuordnungTeilstriche(figur.yAchse)) {
    const y = sy(wert);
    inhalt.push(`<path d="M${f(ux)} ${f(y)}L${f(ux - 4)} ${f(y)}" fill="none" stroke="${FARBEN.linie}" stroke-width="1.4" data-art="y-teilstrich"/>`);
    if (wert > 0) {
      const t: ZuText = { text: zuordnungZahlText(wert), x: ux - 7, y, anker: 'end', groesse: ZU_TICK_SCHRIFT, art: 'mass' };
      texte.push(t);
      inhalt.push(zuTextSvg(t));
    }
  }

  const ursprungText: ZuText = { text: 'O', x: ux - 9, y: uy + 13, anker: 'end', groesse: ZU_ACHSEN_SCHRIFT, art: 'mass' };
  const xLabel: ZuText = { text: achsenText(figur.xAchse), x: ux + ZUORDNUNG_PLOT_BREITE / 2, y: uy + 34, anker: 'middle', groesse: ZU_ACHSEN_SCHRIFT, art: 'mass' };
  const yLabel: ZuText = { text: achsenText(figur.yAchse), x: ux + 4, y: 11, anker: 'start', groesse: ZU_ACHSEN_SCHRIFT, art: 'mass' };
  for (const t of [ursprungText, xLabel, yLabel]) {
    texte.push(t);
    inhalt.push(zuTextSvg(t));
    belegt.push(zuTextBox(t));
  }

  const frei = (box: Box): boolean => !belegt.some((b) => schneiden(b, box));
  const platzieren = (t: ZuText, versuche: readonly Vec[]): void => {
    let gewaehlt: ZuText = t;
    for (const [dx, dy] of versuche) {
      const kandidat: ZuText = { ...t, x: t.x + dx, y: t.y + dy };
      if (frei(zuTextBox(kandidat))) {
        gewaehlt = kandidat;
        break;
      }
    }
    texte.push(gewaehlt);
    inhalt.push(zuTextSvg(gewaehlt));
    belegt.push(zuTextBox(gewaehlt));
  };
  const PUNKT_VERSATZ: readonly Vec[] = [[8, -9], [9, 9], [-8, -9], [-9, 9], [10, 0], [-10, 0], [0, -11], [0, 11], [14, -14]];
  const KENNUNG_VERSATZ: readonly Vec[] = [[10, -10], [10, 12], [-10, -10], [-10, 12], [16, 0], [-16, 0]];
  const GESUCHT_VERSATZ: readonly Vec[] = [[0, -12], [12, -12], [-12, -12], [0, -18]];

  figur.graphen.forEach((graph, index) => {
    const strich = ZU_STRICHMUSTER[index % ZU_STRICHMUSTER.length] as string;
    const strichAttr = strich === '' ? '' : ` stroke-dasharray="${strich}"`;
    const sichtbar = graph.punkte.filter((punkt) => !punkt.gesucht);
    const gesucht = graph.punkte.find((punkt) => punkt.gesucht) ?? null;
    let ende: Vec | null = null;

    if (graph.verbindung === 'ursprungshalbgerade') {
      const k = ursprungsHalbgeradeFaktor(graph);
      if (k !== null) {
        const xEndeWert = Math.min(figur.xAchse.max, figur.yAchse.max / k);
        ende = [sx(xEndeWert), sy(k * xEndeWert)];
        inhalt.push(
          `<path d="M${f(sx(0))} ${f(sy(0))}L${f(ende[0])} ${f(ende[1])}" fill="none" stroke="${FARBEN.linie}" stroke-width="2.2" stroke-linecap="round"${strichAttr} data-art="graphlinie" data-kennung="${esc(graph.kennung ?? '')}"/>`,
        );
      }
    } else if (graph.verbindung === 'gerade') {
      const g = geradeDurch(sichtbar);
      if (g !== null) {
        const xStart = g.achsenabschnitt >= 0 ? 0 : Math.max(0, -g.achsenabschnitt / g.steigung);
        const xEndeWert =
          g.steigung > 0 ? Math.min(figur.xAchse.max, Math.max(xStart, (figur.yAchse.max - g.achsenabschnitt) / g.steigung)) : figur.xAchse.max;
        const a: Vec = [sx(xStart), sy(g.achsenabschnitt + g.steigung * xStart)];
        const b: Vec = [sx(xEndeWert), sy(g.achsenabschnitt + g.steigung * xEndeWert)];
        ende = b;
        inhalt.push(
          `<path d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}" fill="none" stroke="${FARBEN.linie}" stroke-width="2.2" stroke-linecap="round"${strichAttr} data-art="graphlinie" data-kennung="${esc(graph.kennung ?? '')}"/>`,
        );
      }
    } else if (graph.verbindung === 'hyperbelast') {
      const erster = graph.punkte[0];
      if (erster !== undefined) {
        const produkt = erster.x * erster.y;
        const xStart = produkt / figur.yAchse.max;
        const xEndeWert = figur.xAchse.max;
        const teile: string[] = [];
        for (let i = 0; i <= 60; i++) {
          // Gleichmäßig im Logarithmus: dichte Stützstellen im steilen Teil.
          const x = xStart * (xEndeWert / xStart) ** (i / 60);
          teile.push(`${f(sx(x))} ${f(sy(produkt / x))}`);
        }
        ende = [sx(xEndeWert), sy(produkt / xEndeWert)];
        inhalt.push(
          `<path d="M${teile.join('L')}" fill="none" stroke="${FARBEN.linie}" stroke-width="2.2" stroke-linecap="round"${strichAttr} data-art="graphlinie" data-kennung="${esc(graph.kennung ?? '')}"/>`,
        );
      }
    }

    for (const punkt of sichtbar) {
      const px = sx(punkt.x);
      const py = sy(punkt.y);
      inhalt.push(`<circle cx="${f(px)}" cy="${f(py)}" r="3.2" fill="${FARBEN.linie}" data-art="zuordnungspunkt"/>`);
      ende = [px, py];
      if (punkt.kennzeichen !== null) {
        platzieren({ text: punkt.kennzeichen, x: px, y: py, anker: 'middle', groesse: 13, art: 'punkt' }, PUNKT_VERSATZ);
      }
    }

    if (gesucht !== null) {
      const px = sx(gesucht.x);
      // Stetige Halbgerade: Die Hilfslinie reicht bis zur Linie, der y-Wert wird an der Linie abgelesen.
      // Diskrete Stützpunkte (Verbindung „keine“): Der gesuchte Stützpunkt wird gezeichnet und die
      // Hilfslinie reicht bis zu ihm; sein y-Wert ist nur über die Achsenbeschriftung ablesbar (kein Zahlenwert im Bild).
      const diskret = graph.verbindung === 'keine';
      const yOben = diskret || graph.verbindung === 'ursprungshalbgerade' || graph.verbindung === 'hyperbelast' ? sy(gesucht.y) : uy - 10;
      if (diskret) {
        inhalt.push(`<circle cx="${f(px)}" cy="${f(sy(gesucht.y))}" r="3.2" fill="${FARBEN.linie}" data-art="zuordnungspunkt"/>`);
      }
      inhalt.push(
        `<path d="M${f(px)} ${f(uy)}L${f(px)} ${f(yOben)}" fill="none" stroke="${FARBEN.hilfslinie}" stroke-width="1.4" stroke-dasharray="4 4" data-art="gesucht-hilfslinie"/>`,
      );
      platzieren({ text: '?', x: px, y: uy, anker: 'middle', groesse: 15, art: 'punkt' }, GESUCHT_VERSATZ);
    }

    if (graph.kennung !== null && ende !== null) {
      platzieren({ text: graph.kennung, x: ende[0], y: ende[1], anker: 'middle', groesse: 15, art: 'punkt' }, KENNUNG_VERSATZ);
    }
  });

  const titel = 'Zuordnungsgraph';
  const achsen = `${achsenText(figur.xAchse)} (waagerecht, 0 bis ${zuordnungZahlText(figur.xAchse.max)}) und ${achsenText(figur.yAchse)} (senkrecht, 0 bis ${zuordnungZahlText(figur.yAchse.max)})`;
  const teile: string[] = [`Achsen: ${achsen}`, 'der Ursprung ist mit O bezeichnet'];
  // Neutrale Beschreibung der gezeichneten Merkmale (Linie ja/nein, markierte Punkte mit Koordinaten);
  // keine Einordnung als Ursprungshalbgerade o. Ä. – die Beschreibung darf die Lösung nicht verraten.
  for (const graph of figur.graphen) {
    const name = graph.kennung === null ? 'Graph' : `Graph ${graph.kennung}`;
    const markiert = graph.punkte
      .filter((punkt) => !punkt.gesucht)
      .map((punkt) => `(${zuordnungZahlText(punkt.x)}|${zuordnungZahlText(punkt.y)})`)
      .join(', ');
    const linie = graph.verbindung === 'keine' ? 'einzelne, nicht verbundene Punkte' : 'durchgehende Linie mit den markierten Punkten';
    teile.push(`${name}: ${linie} ${markiert}`);
  }
  for (const graph of figur.graphen) {
    for (const punkt of graph.punkte.filter((eintrag) => eintrag.gesucht)) {
      const diskret = figur.graphen.some((graph) => graph.verbindung === 'keine' && graph.punkte.includes(punkt));
      teile.push(
        diskret
          ? `An der gesuchten Stelle bei x = ${zuordnungZahlText(punkt.x)} ist ein Punkt gezeichnet und mit einem Fragezeichen markiert; sein y-Wert ist an der y-Achse abzulesen und nicht angegeben`
          : `Die gesuchte Stelle bei x = ${zuordnungZahlText(punkt.x)} ist mit einem Fragezeichen markiert, ihr y-Wert ist nicht angegeben`,
      );
    }
  }
  const beschreibung = `${titel}. ${teile.join('. ')}.`;

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(breite)} ${f(hoehe)}" width="${f(breite)}" height="${f(hoehe)}" role="img" aria-labelledby="${id}-titel ${id}-beschr" font-family="system-ui, -apple-system, 'Segoe UI', Arial, sans-serif" style="max-width:100%;height:auto">` +
    `<title id="${id}-titel">${esc(titel)}</title><desc id="${id}-beschr">${esc(beschreibung)}</desc>` +
    inhalt.join('') +
    '</svg>';
  return {
    svg,
    titel,
    beschreibung,
    viewBox: [0, 0, Math.round(breite * 100) / 100, Math.round(hoehe * 100) / 100],
    beschriftungen: texte.map((t) => ({ art: t.art, text: t.text, ...zuTextBox(t) })),
  };
}

// ---------------------------------------------------------------------------
// Prozentstreifen (P2.2.5 Teil B)
// ---------------------------------------------------------------------------
//
// Der Gesamtstreifen entspricht 100 %. Maßstäblich sind die Abschnittsbreiten
// proportional zum Anteil; schematisch sind alle Abschnitte gleich breit und der
// Streifen wird ausdrücklich als „nicht maßstäblich“ gekennzeichnet. Die
// Beschriftung steht unter dem Streifen und wird zeilenweise so versetzt, dass
// sie weder abgeschnitten wird noch sich überlappt. Gesuchte Größen tragen ein
// Fragezeichen; der gesuchte Wert erscheint nirgends im Bild.

const PS_SCHRIFT = PROZENTSTREIFEN_SCHRIFT;
const PS_ZEILE = 17;
const PS_ERSTE_ZEILE = PROZENTSTREIFEN_HOEHE + 16;
const PS_MAX_ZEILE = 3;

function renderProzentstreifen(figur: ProzentstreifenFigure, id: string): RenderErgebnis {
  const breite = PROZENTSTREIFEN_BREITE;
  const hoehe = PROZENTSTREIFEN_HOEHE;
  const breiten = prozentstreifenBreiten(figur);
  const inhalt: string[] = [];
  const texte: ZuText[] = [];
  const belegt: Box[] = [];
  const kanten: number[] = [];

  let x = 0;
  figur.abschnitte.forEach((abschnitt, index) => {
    const abschnittBreite = breiten[index] ?? 0;
    kanten.push(x);
    const farbe = abschnitt.gesucht
      ? FARBEN.aussparung
      : (FARBEN.teilFarben[index % FARBEN.teilFarben.length] as string);
    const strich = abschnitt.gesucht ? ' stroke-dasharray="6 3"' : '';
    inhalt.push(
      `<rect x="${f(x)}" y="0" width="${f(abschnittBreite)}" height="${f(hoehe)}" fill="${farbe}" stroke="${FARBEN.linie}" stroke-width="2"${strich} data-art="abschnitt"/>`,
    );
    x += abschnittBreite;
  });
  inhalt.push(
    `<rect x="0" y="0" width="${f(breite)}" height="${f(hoehe)}" fill="none" stroke="${FARBEN.linie}" stroke-width="2.6" data-art="prozentstreifen-rahmen"/>`,
  );

  const zeileY = (reihe: number): number => PS_ERSTE_ZEILE + reihe * PS_ZEILE;
  const textBei = (text: string, mitte: number, y: number): ZuText => {
    const textBreite = prozentstreifenTextBreite(text, PS_SCHRIFT);
    const xMitte = textBreite >= breite ? breite / 2 : Math.min(Math.max(mitte, textBreite / 2), breite - textBreite / 2);
    return { text, x: xMitte, y, anker: 'middle', groesse: PS_SCHRIFT, art: 'flaeche' };
  };
  const kollidiert = (box: Box): boolean =>
    belegt.some(
      (a) =>
        box.x0 < a.x1 + PROZENTSTREIFEN_MINDESTABSTAND &&
        a.x0 < box.x1 + PROZENTSTREIFEN_MINDESTABSTAND &&
        box.y0 < a.y1 &&
        a.y0 < box.y1,
    );
  const setze = (text: string, mitte: number, reihe: number): number => {
    let gewaehlt = reihe;
    let t = textBei(text, mitte, zeileY(gewaehlt));
    while (kollidiert(zuTextBox(t)) && gewaehlt < PS_MAX_ZEILE) {
      gewaehlt += 1;
      t = textBei(text, mitte, zeileY(gewaehlt));
    }
    texte.push(t);
    inhalt.push(zuTextSvg(t));
    belegt.push(zuTextBox(t));
    return gewaehlt;
  };

  let letzteZeile = 0;
  figur.abschnitte.forEach((abschnitt, index) => {
    const mitte = (kanten[index] ?? 0) + (breiten[index] ?? 0) / 2;
    letzteZeile = Math.max(letzteZeile, setze(abschnitt.beschriftung, mitte, 0));
  });
  setze(figur.gesamtBeschriftung, breite / 2, letzteZeile + 1);

  const schematisch = figur.darstellung === 'schematisch';
  if (schematisch) {
    const hinweis: ZuText = {
      text: 'schematisch (nicht maßstäblich)',
      x: breite / 2,
      y: -10,
      anker: 'middle',
      groesse: PS_SCHRIFT,
      art: 'flaeche',
    };
    texte.push(hinweis);
    inhalt.push(zuTextSvg(hinweis));
  }

  const gesucht = figur.abschnitte.filter((abschnitt) => abschnitt.gesucht).length;
  const teile: string[] = [
    `Prozentstreifen: Der Gesamtstreifen entspricht 100 % und ist in ${figur.abschnitte.length} ${figur.abschnitte.length === 1 ? 'Abschnitt' : 'Abschnitte'} geteilt`,
  ];
  figur.abschnitte.forEach((abschnitt, index) => {
    teile.push(`Abschnitt ${index + 1} ist mit „${abschnitt.beschriftung}“ beschriftet`);
  });
  teile.push(`Der Gesamtstreifen ist mit „${figur.gesamtBeschriftung}“ beschriftet`);
  if (schematisch) {
    teile.push('Die Abschnitte sind gleich breit gezeichnet, die Darstellung ist nicht maßstäblich');
  } else {
    teile.push('Die Breiten der Abschnitte sind proportional zu den Anteilen');
  }
  if (gesucht > 0) {
    teile.push(
      'Der gesuchte Abschnitt ist mit einem Fragezeichen markiert, sein Wert ist nicht angegeben',
    );
  } else {
    teile.push('Die gesuchte Größe ist in der Gesamtbeschriftung mit einem Fragezeichen markiert');
  }
  const beschreibung = `${teile.join('. ')}.`;

  const y0 = schematisch ? -24 : -6;
  const y1 = zeileY(letzteZeile + 1) + 12;
  const titel = 'Prozentstreifen';
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${f(y0)} ${f(breite)} ${f(y1 - y0)}" width="${f(breite)}" height="${f(y1 - y0)}" role="img" aria-labelledby="${id}-titel ${id}-beschr" font-family="system-ui, -apple-system, 'Segoe UI', Arial, sans-serif" style="max-width:100%;height:auto">` +
    `<title id="${id}-titel">${esc(titel)}</title><desc id="${id}-beschr">${esc(beschreibung)}</desc>` +
    inhalt.join('') +
    '</svg>';
  return {
    svg,
    titel,
    beschreibung,
    viewBox: [0, y0, breite, Math.round((y1 - y0) * 100) / 100],
    beschriftungen: texte.map((t) => ({ art: t.art, text: t.text, ...zuTextBox(t) })),
  };
}

// ---------------------------------------------------------------------------
// Gemeinsamer Abschluss
// ---------------------------------------------------------------------------

function fertig(
  id: string,
  titel: string,
  beschreibung: string,
  defs: readonly string[],
  inhalt: readonly string[],
  abb: Abbildung,
  geometrie: readonly Vec[],
  belegung: Belegung,
): RenderErgebnis {
  void abb;
  const xs = [...geometrie.map((p) => p[0]), ...belegung.boxen.flatMap((b) => [b.x0, b.x1])];
  const ys = [...geometrie.map((p) => p[1]), ...belegung.boxen.flatMap((b) => [b.y0, b.y1])];
  const x0 = Math.min(...xs) - RAND;
  const y0 = Math.min(...ys) - RAND;
  const w = Math.max(...xs) + RAND - x0;
  const h = Math.max(...ys) + RAND - y0;
  const vb: [number, number, number, number] = [Math.round(x0 * 100) / 100, Math.round(y0 * 100) / 100, Math.round(w * 100) / 100, Math.round(h * 100) / 100];
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(f).join(' ')}" width="${f(w)}" height="${f(h)}" role="img" aria-labelledby="${id}-titel ${id}-beschr" font-family="system-ui, -apple-system, 'Segoe UI', Arial, sans-serif" style="max-width:100%;height:auto">` +
    `<title id="${id}-titel">${esc(titel)}</title><desc id="${id}-beschr">${esc(beschreibung)}</desc>` +
    (defs.length > 0 ? `<defs>${defs.join('')}</defs>` : '') +
    inhalt.join('') +
    '</svg>';
  return { svg, titel, beschreibung, viewBox: vb, beschriftungen: belegung.beschriftungen };
}

/**
 * Zeichnet eine ebene Figur, ein Schrägbild, einen Zuordnungsgraphen oder einen
 * Prozentstreifen als SVG-Zeichenkette. Teilflächen-Raster und Tabellen
 * (ältere Figurenarten) gehören nicht zu diesem Renderer.
 */
export function renderFigure(figur: TaskFigure, optionen: RenderOptionen = {}): RenderErgebnis | null {
  const id = (optionen.id ?? 'fig').replace(/[^A-Za-z0-9_-]/g, '-');
  if (figur.kind === 'ebene-figur') {
    return renderEbene(figur, id);
  }
  if (figur.kind === 'schraegbild') {
    return renderSchraegbild(figur, id);
  }
  if (figur.kind === 'zuordnungsgraph') {
    return renderZuordnungsgraph(figur, id);
  }
  if (figur.kind === 'prozentstreifen') {
    return renderProzentstreifen(figur, id);
  }
  // ZW-0: Abbildungen für Herrn Winkel und Frau Zufall (eigener Renderer, gleiches Ergebnisformat ohne Beschriftungsliste).
  const zusatz =
    figur.kind === 'diagramm'
      ? renderDiagramm(figur, id)
      : figur.kind === 'kreisdiagramm'
        ? renderKreisdiagramm(figur, id)
        : figur.kind === 'baumdiagramm'
          ? renderBaumdiagramm(figur, id)
          : figur.kind === 'geo-skizze'
            ? renderGeoSkizze(figur, id)
            : figur.kind === 'zahlengerade'
              ? renderZahlengerade(figur, id)
              : figur.kind === 'koerper'
                ? renderKoerper(figur, id)
                : null;
  return zusatz === null ? null : { ...zusatz, beschriftungen: [] };
}
