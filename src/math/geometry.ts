// Kleine geometrische Hilfsfunktionen (P2.2.3): Figurenaufbau, Plausibilitätsprüfung und
// Netzprüfung. Phaser-unabhängig, ohne DOM, ohne Zufall. Keine allgemeine Geometriesoftware:
// nur das, was die neun Generatorfamilien der Geometrie und der Renderer brauchen.
//
// Koordinaten sind Gleitkommazahlen (auf 6 Nachkommastellen gerundet, damit die JSON-Daten
// und der Fingerprint stabil bleiben). Die Toleranzen in diesem Modul gelten ausschließlich
// für technische Koordinatenprüfungen – nie für Antworten der Schülerinnen und Schüler;
// Erwartungswerte bleiben exakt rational.

import type {
  EbeneFigur,
  GeoFlaeche,
  GeoMass,
  GeoNetz,
  GeoPunkt,
  GeoRechterWinkel,
  GeoStrecke,
  Rational,
  SchraegbildFigur,
} from './types';
import { convertQuantity, getUnit } from './units';

export type Vec = readonly [number, number];

/** Toleranz technischer Koordinatenprüfungen (Koordinateneinheit). */
export const GEO_EPS = 1e-5;

/** Rundet auf 6 Nachkommastellen (und normalisiert −0). */
export function r6(x: number): number {
  const v = Math.round(x * 1e6) / 1e6;
  return v === 0 ? 0 : v;
}

export function ratToNumber(r: Rational): number {
  return r.n / r.d;
}

export function dist(p: Vec, q: Vec): number {
  return Math.hypot(q[0] - p[0], q[1] - p[1]);
}

/** Vorzeichenbehaftete Fläche (Gaußsche Trapezformel); positiv bei Umlauf gegen den Uhrzeigersinn. */
export function signedArea(points: readonly Vec[]): number {
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const p = points[i] as Vec;
    const q = points[(i + 1) % points.length] as Vec;
    sum += p[0] * q[1] - q[0] * p[1];
  }
  return sum / 2;
}

function cross(o: Vec, a: Vec, b: Vec): number {
  return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
}

/** Echte Überschneidung zweier Strecken (gemeinsame Endpunkte und Berührung zählen nicht). */
function segmentsCross(p1: Vec, p2: Vec, p3: Vec, p4: Vec): boolean {
  const d1 = cross(p3, p4, p1);
  const d2 = cross(p3, p4, p2);
  const d3 = cross(p1, p2, p3);
  const d4 = cross(p1, p2, p4);
  return ((d1 > GEO_EPS && d2 < -GEO_EPS) || (d1 < -GEO_EPS && d2 > GEO_EPS)) &&
    ((d3 > GEO_EPS && d4 < -GEO_EPS) || (d3 < -GEO_EPS && d4 > GEO_EPS));
}

function aufStrecke(a: Vec, b: Vec, p: Vec): boolean {
  return Math.abs(cross(a, b, p)) < GEO_EPS &&
    Math.min(a[0], b[0]) - GEO_EPS <= p[0] && p[0] <= Math.max(a[0], b[0]) + GEO_EPS &&
    Math.min(a[1], b[1]) - GEO_EPS <= p[1] && p[1] <= Math.max(a[1], b[1]) + GEO_EPS;
}

/** Zwei Strecken haben mindestens einen gemeinsamen Punkt (Überschneidung, Berührung, Überlappung). */
function segmentsTouch(p1: Vec, p2: Vec, p3: Vec, p4: Vec): boolean {
  return segmentsCross(p1, p2, p3, p4) || aufStrecke(p3, p4, p1) || aufStrecke(p3, p4, p2) ||
    aufStrecke(p1, p2, p3) || aufStrecke(p1, p2, p4);
}

/** Punkt strikt im Inneren eines einfachen Polygons (Strahlverfahren; Randpunkte gelten als nicht innen). */
export function pointInsidePolygon(p: Vec, poly: readonly Vec[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i] as Vec;
    const b = poly[j] as Vec;
    if (Math.abs(cross(a, b, p)) < GEO_EPS && Math.min(a[0], b[0]) - GEO_EPS <= p[0] && p[0] <= Math.max(a[0], b[0]) + GEO_EPS &&
      Math.min(a[1], b[1]) - GEO_EPS <= p[1] && p[1] <= Math.max(a[1], b[1]) + GEO_EPS) {
      return false;
    }
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) {
      inside = !inside;
    }
  }
  return inside;
}

/** Ein einfaches Polygon: mindestens drei verschiedene Ecken, keine Selbstüberschneidung. */
export function isSimplePolygon(points: readonly Vec[]): boolean {
  const n = points.length;
  if (n < 3) {
    return false;
  }
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (dist(points[i] as Vec, points[j] as Vec) < GEO_EPS) {
        return false;
      }
    }
  }
  for (let i = 0; i < n; i++) {
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) {
        continue;
      }
      // Nicht benachbarte Ränder dürfen sich weder kreuzen noch berühren.
      if (segmentsTouch(points[i] as Vec, points[(i + 1) % n] as Vec, points[j] as Vec, points[(j + 1) % n] as Vec)) {
        return false;
      }
    }
  }
  return true;
}

// ---------------------------------------------------------------------------
// Figurenaufbau
// ---------------------------------------------------------------------------

/** Schrittweiser Aufbau einer ebenen Figur; `build()` prüft die Figur (wirft bei Konstruktionsfehlern). */
export class FigurBuilder {
  private readonly punkte: GeoPunkt[] = [];
  private readonly flaechen: GeoFlaeche[] = [];
  private readonly strecken: GeoStrecke[] = [];
  private readonly masse: GeoMass[] = [];
  private readonly winkel: GeoRechterWinkel[] = [];
  private rasterSchritt: number | null = null;
  private netzInfo: GeoNetz | null = null;

  constructor(private readonly einheit: string) {}

  punkt(name: string, x: number, y: number, beschriftet = true): this {
    this.punkte.push({ name, x: r6(x), y: r6(y), beschriftet });
    return this;
  }

  pos(name: string): Vec {
    const p = this.punkte.find((q) => q.name === name);
    if (!p) {
      throw new Error(`Unbekannter Punkt ${name}`);
    }
    return [p.x, p.y];
  }

  flaeche(punkte: readonly string[], rolle: GeoFlaeche['rolle'] = 'figur', kennzeichnung: string | null = null): this {
    this.flaechen.push({ punkte: [...punkte], rolle, kennzeichnung });
    return this;
  }

  strecke(von: string, bis: string, art: GeoStrecke['art']): this {
    this.strecken.push({ von, bis, art });
    return this;
  }

  /** Maßangabe; `wert` null + `gesucht` false = nur Bezeichner. */
  mass(
    von: string,
    bis: string,
    bezeichner: string,
    wert: Rational | null,
    einheit: string,
    optionen: { gesucht?: boolean; platz?: GeoMass['platz'] } = {},
  ): this {
    const gesucht = optionen.gesucht ?? false;
    this.masse.push({
      von,
      bis,
      bezeichner,
      wert: gesucht ? null : wert,
      einheit,
      gesucht,
      platz: optionen.platz ?? 'aussen',
    });
    return this;
  }

  rechterWinkel(scheitel: string, schenkel1: string, schenkel2: string): this {
    this.winkel.push({ scheitel, schenkel1, schenkel2 });
    return this;
  }

  raster(schritt: number): this {
    this.rasterSchritt = schritt;
    return this;
  }

  netz(info: GeoNetz): this {
    this.netzInfo = info;
    return this;
  }

  /**
   * Zieht von `apex` die Höhe auf die Gerade durch `p` und `q`: Fußpunkt `fuss` (Hilfspunkt),
   * Höhenstrecke, Verlängerung der Grundseite bei außen liegendem Fußpunkt und rechter Winkel.
   * Fällt der Fußpunkt auf einen Endpunkt der Grundseite (rechtwinkliges Dreieck), entsteht
   * nur die Winkelmarkierung. Gibt den Namen des Fußpunkts (bzw. des Endpunkts) zurück.
   */
  hoehe(p: string, q: string, apex: string, fuss: string, optionen: { zeichneHoehe?: boolean } = {}): string {
    const P = this.pos(p);
    const Q = this.pos(q);
    const R = this.pos(apex);
    const len = dist(P, Q);
    const ux = (Q[0] - P[0]) / len;
    const uy = (Q[1] - P[1]) / len;
    const t = (R[0] - P[0]) * ux + (R[1] - P[1]) * uy;
    const F: Vec = [P[0] + t * ux, P[1] + t * uy];
    if (Math.abs(t) < GEO_EPS) {
      this.rechterWinkel(p, q, apex);
      return p;
    }
    if (Math.abs(t - len) < GEO_EPS) {
      this.rechterWinkel(q, p, apex);
      return q;
    }
    this.punkt(fuss, F[0], F[1], false);
    if (optionen.zeichneHoehe ?? true) {
      this.strecke(apex, fuss, 'hoehe');
    }
    if (t < 0) {
      this.strecke(p, fuss, 'verlaengerung');
      this.rechterWinkel(fuss, p, apex);
    } else if (t > len) {
      this.strecke(q, fuss, 'verlaengerung');
      this.rechterWinkel(fuss, q, apex);
    } else {
      // Schenkel auf der Seite der längeren Teilstrecke: der Winkelbogen bleibt gut erkennbar.
      this.rechterWinkel(fuss, t >= len / 2 ? p : q, apex);
    }
    return fuss;
  }

  build(): EbeneFigur {
    const figur: EbeneFigur = {
      kind: 'ebene-figur',
      einheit: this.einheit,
      punkte: this.punkte,
      flaechen: this.flaechen,
      strecken: this.strecken,
      masse: this.masse,
      rechteWinkel: this.winkel,
      raster: this.rasterSchritt,
      netz: this.netzInfo,
    };
    const fehler = pruefeEbeneFigur(figur);
    if (fehler.length > 0) {
      throw new Error(`Ungültige Figur: ${fehler.join('; ')}`);
    }
    return figur;
  }
}

// ---------------------------------------------------------------------------
// Prüfung ebener Figuren
// ---------------------------------------------------------------------------

function lookup(figur: EbeneFigur): Map<string, Vec> {
  return new Map(figur.punkte.map((p) => [p.name, [p.x, p.y] as Vec]));
}

/** Koordinaten der Eckpunkte einer Fläche (Fehler bei unbekannten Namen). */
export function flaechenPunkte(figur: EbeneFigur, flaeche: GeoFlaeche): Vec[] {
  const map = lookup(figur);
  return flaeche.punkte.map((name) => {
    const p = map.get(name);
    if (!p) {
      throw new Error(`Unbekannter Punkt ${name}`);
    }
    return p;
  });
}

/** Länge einer Maßangabe in der Koordinateneinheit (nur bei vorhandenem Wert). */
export function massInKoordinatenEinheit(figur: EbeneFigur, mass: GeoMass): number | null {
  if (mass.wert === null) {
    return null;
  }
  return ratToNumber(convertQuantity(mass.wert, mass.einheit, figur.einheit));
}

/**
 * Geschlossene Aussparung vollständig im Inneren der Außenfigur: Ecken und Kantenmitten strikt
 * innen, kein gemeinsamer Punkt von Aussparungs- und Außenrand, keine Außenecke in der Aussparung
 * (gilt auch für konkave Außenfiguren).
 */
function aussparungImInneren(loch: readonly Vec[], aussen: readonly Vec[]): boolean {
  const kanten = <T,>(pts: readonly Vec[], fn: (a: Vec, b: Vec) => T): T[] =>
    pts.map((a, i) => fn(a, pts[(i + 1) % pts.length] as Vec));
  if (!loch.every((p) => pointInsidePolygon(p, aussen))) {
    return false;
  }
  if (!kanten(loch, (a, b) => pointInsidePolygon([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], aussen)).every(Boolean)) {
    return false;
  }
  if (aussen.some((p) => pointInsidePolygon(p, loch))) {
    return false;
  }
  return !kanten(loch, (a, b) => kanten(aussen, (c, d) => segmentsTouch(a, b, c, d)).some(Boolean)).some(Boolean);
}

/**
 * Plausibilitätsprüfung einer ebenen Figur. Gibt eine Liste von Fehlern zurück (leer = gültig):
 * eindeutige Punktnamen, endliche Koordinaten, einfache Polygone gegen den Uhrzeigersinn,
 * Aussparungen im Inneren, Maße passend zu den Punktabständen, rechte Winkel tatsächlich
 * rechtwinklig, Netz faltbar.
 */
export function pruefeEbeneFigur(figur: EbeneFigur): string[] {
  const fehler: string[] = [];
  if (getUnit(figur.einheit).kind !== 'laenge') {
    fehler.push(`Koordinateneinheit ${figur.einheit} ist keine Längeneinheit`);
  }
  const map = lookup(figur);
  if (map.size !== figur.punkte.length) {
    fehler.push('Punktnamen nicht eindeutig');
  }
  for (const p of figur.punkte) {
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) {
      fehler.push(`Koordinate von ${p.name} nicht endlich`);
    }
  }
  const hat = (name: string): boolean => map.has(name);
  let figuren = 0;
  for (const f of figur.flaechen) {
    if (f.punkte.some((n) => !hat(n))) {
      fehler.push('Fläche mit unbekanntem Punkt');
      continue;
    }
    const pts = flaechenPunkte(figur, f);
    if (!isSimplePolygon(pts)) {
      fehler.push(`Fläche ${f.punkte.join('')} ist kein einfaches Polygon`);
    } else if (signedArea(pts) <= GEO_EPS) {
      fehler.push(`Fläche ${f.punkte.join('')} nicht gegen den Uhrzeigersinn oder ohne Inhalt`);
    }
    if (f.rolle === 'figur') {
      figuren += 1;
    }
  }
  if (figuren > 1) {
    fehler.push('Mehr als eine äußere Begrenzung');
  }
  if (figuren === 0 && figur.netz === null) {
    fehler.push('Keine äußere Begrenzung');
  }
  const aussen = figur.flaechen.find((f) => f.rolle === 'figur');
  if (aussen && aussen.punkte.every(hat)) {
    const rand = flaechenPunkte(figur, aussen);
    for (const f of figur.flaechen.filter((g) => g.rolle === 'aussparung' && g.punkte.every(hat))) {
      if (!aussparungImInneren(flaechenPunkte(figur, f), rand)) {
        fehler.push('Aussparung liegt nicht vollständig im Inneren der Figur');
      }
    }
  }
  for (const s of figur.strecken) {
    if (!hat(s.von) || !hat(s.bis) || s.von === s.bis) {
      fehler.push(`Ungültige Strecke ${s.von}${s.bis}`);
    }
  }
  for (const m of figur.masse) {
    if (!hat(m.von) || !hat(m.bis) || m.von === m.bis) {
      fehler.push(`Ungültige Maßstrecke ${m.von}${m.bis}`);
      continue;
    }
    if (m.gesucht && m.wert !== null) {
      fehler.push('Gesuchte Größe darf keinen Wert tragen');
    }
    const wert = massInKoordinatenEinheit(figur, m);
    if (wert !== null) {
      const echt = dist(map.get(m.von) as Vec, map.get(m.bis) as Vec);
      if (Math.abs(wert - echt) > GEO_EPS * Math.max(1, echt)) {
        fehler.push(`Maß ${m.bezeichner} stimmt nicht mit der Strecke ${m.von}${m.bis} überein (${wert} statt ${echt})`);
      }
    }
  }
  for (const w of figur.rechteWinkel) {
    if (![w.scheitel, w.schenkel1, w.schenkel2].every(hat)) {
      fehler.push('Rechter Winkel mit unbekanntem Punkt');
      continue;
    }
    const s = map.get(w.scheitel) as Vec;
    const a = map.get(w.schenkel1) as Vec;
    const b = map.get(w.schenkel2) as Vec;
    const dot = (a[0] - s[0]) * (b[0] - s[0]) + (a[1] - s[1]) * (b[1] - s[1]);
    if (Math.abs(dot) > GEO_EPS * Math.max(1, dist(s, a) * dist(s, b)) || dist(s, a) < GEO_EPS || dist(s, b) < GEO_EPS) {
      fehler.push(`Winkel bei ${w.scheitel} ist nicht rechtwinklig`);
    }
  }
  if (figur.raster !== null && !(figur.raster > 0)) {
    fehler.push('Rasterweite muss positiv sein');
  }
  if (figur.netz !== null) {
    fehler.push(...pruefeNetz(figur));
  }
  return fehler;
}

// ---------------------------------------------------------------------------
// Körpernetze: Faltsimulation
// ---------------------------------------------------------------------------

interface Rechteck {
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
}

type Vec3 = readonly [number, number, number];

function add3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function scale3(a: Vec3, s: number): Vec3 {
  return [a[0] * s, a[1] * s, a[2] * s];
}

/** Gemeinsame Kante zweier achsenparalleler Rechtecke: Richtung, Lage, Überlappung. */
function gemeinsameKante(
  a: Rechteck,
  b: Rechteck,
): { achse: 'x' | 'y'; lage: number; von: number; bis: number; vonA: boolean } | null {
  const tol = GEO_EPS;
  const ueber = (lo1: number, hi1: number, lo2: number, hi2: number): [number, number] =>
    [Math.max(lo1, lo2), Math.min(hi1, hi2)];
  // senkrechte Kante: rechter Rand von einem = linker Rand des anderen
  for (const [l, r, vonA] of [[a, b, true], [b, a, false]] as const) {
    if (Math.abs(l.x1 - r.x0) < tol) {
      const [lo, hi] = ueber(l.y0, l.y1, r.y0, r.y1);
      if (hi - lo > tol) {
        return { achse: 'x', lage: l.x1, von: lo, bis: hi, vonA };
      }
    }
    if (Math.abs(l.y1 - r.y0) < tol) {
      const [lo, hi] = ueber(l.x0, l.x1, r.x0, r.x1);
      if (hi - lo > tol) {
        return { achse: 'y', lage: l.y1, von: lo, bis: hi, vonA };
      }
    }
  }
  return null;
}

/**
 * Prüft, ob die Teilflächen der Figur das Netz eines Würfels oder Quaders bilden:
 * genau sechs achsenparallele Rechtecke, keine überlappenden Flächeninneren, benachbarte
 * Flächen teilen jeweils eine vollständige gleich lange Kante, das Netz ist zusammenhängend
 * und baumartig (fünf Faltkanten) – und beim tatsächlichen Falten (jede Fläche um 90° zur
 * Innenseite) liegen die sechs Flächen genau auf den sechs Seitenflächen eines Quaders.
 * Außerdem werden Zuordnung (ab/ac/bc) und Würfel-/Quadereigenschaften geprüft.
 */
export function pruefeNetz(figur: EbeneFigur): string[] {
  const netz = figur.netz;
  if (netz === null) {
    return [];
  }
  const fehler: string[] = [];
  const teile = figur.flaechen.filter((f) => f.rolle === 'teil');
  if (teile.length !== 6 || figur.flaechen.length !== 6) {
    return [`Ein Netz besteht aus genau sechs Flächen (gefunden: ${teile.length})`];
  }
  const rechtecke: Rechteck[] = [];
  for (const f of teile) {
    const pts = flaechenPunkte(figur, f);
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const r = { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
    const flaeche = (r.x1 - r.x0) * (r.y1 - r.y0);
    if (pts.length !== 4 || Math.abs(signedArea(pts) - flaeche) > GEO_EPS * Math.max(1, flaeche)) {
      return ['Netzfläche ist kein achsenparalleles Rechteck'];
    }
    rechtecke.push(r);
  }
  if (netz.zuordnung.length !== 6) {
    fehler.push('Zuordnung der Netzflächen unvollständig');
  }
  // Nachbarschaft, Überlappung, Kantenlängen
  const nachbarn: { i: number; j: number; achse: 'x' | 'y'; lage: number; von: number; bis: number }[] = [];
  for (let i = 0; i < 6; i++) {
    for (let j = i + 1; j < 6; j++) {
      const a = rechtecke[i] as Rechteck;
      const b = rechtecke[j] as Rechteck;
      const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
      const oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      if (ox > GEO_EPS && oy > GEO_EPS) {
        fehler.push('Netzflächen überlappen');
      }
      const k = gemeinsameKante(a, b);
      if (k) {
        const laenge = k.bis - k.von;
        const seiteA = k.achse === 'x' ? a.y1 - a.y0 : a.x1 - a.x0;
        const seiteB = k.achse === 'x' ? b.y1 - b.y0 : b.x1 - b.x0;
        if (Math.abs(laenge - seiteA) > GEO_EPS || Math.abs(laenge - seiteB) > GEO_EPS) {
          fehler.push('Gemeinsame Faltkante hat unterschiedliche Längen');
        }
        nachbarn.push({ i, j, achse: k.achse, lage: k.lage, von: k.von, bis: k.bis });
      }
    }
  }
  if (nachbarn.length !== 5) {
    fehler.push(`Netz muss genau fünf Faltkanten haben (gefunden: ${nachbarn.length})`);
  }
  if (fehler.length > 0) {
    return fehler;
  }
  // Falten: Breitensuche von Fläche 0 aus. Jede Fläche erhält X, Y (Bilder der Netzachsen),
  // den Ursprung O und die Innennormale N im Raum.
  interface Lage { O: Vec3; X: Vec3; Y: Vec3; N: Vec3 }
  const lagen = new Map<number, Lage>();
  lagen.set(0, { O: [0, 0, 0], X: [1, 0, 0], Y: [0, 1, 0], N: [0, 0, 1] });
  const queue = [0];
  while (queue.length > 0) {
    const i = queue.shift() as number;
    const eltern = lagen.get(i) as Lage;
    for (const k of nachbarn) {
      if (k.i !== i && k.j !== i) {
        continue;
      }
      const kind = k.i === i ? k.j : k.i;
      if (lagen.has(kind)) {
        continue;
      }
      const a = rechtecke[i] as Rechteck;
      const c = rechtecke[kind] as Rechteck;
      // 2D-Richtungen: Kante e2 (entlang), Außenrichtung o2 (vom Elternteil zum Kind).
      const e2: Vec = k.achse === 'x' ? [0, 1] : [1, 0];
      const kindRechts = k.achse === 'x' ? c.x0 > a.x0 : c.y0 > a.y0;
      const o2: Vec = k.achse === 'x' ? [kindRechts ? 1 : -1, 0] : [0, kindRechts ? 1 : -1];
      const P2: Vec = k.achse === 'x' ? [k.lage, k.von] : [k.von, k.lage];
      const abbilden = (p: Vec): Vec3 =>
        add3(add3(eltern.O, scale3(eltern.X, p[0])), scale3(eltern.Y, p[1]));
      const linear = (v: Vec): Vec3 => add3(scale3(eltern.X, v[0]), scale3(eltern.Y, v[1]));
      const E3 = linear(e2);
      const W3 = linear(o2);
      const P3 = abbilden(P2);
      const nF = eltern.N;
      const X = add3(scale3(E3, e2[0]), scale3(nF, o2[0]));
      const Y = add3(scale3(E3, e2[1]), scale3(nF, o2[1]));
      const pe = P2[0] * e2[0] + P2[1] * e2[1];
      const po = P2[0] * o2[0] + P2[1] * o2[1];
      const O = add3(P3, add3(scale3(E3, -pe), scale3(nF, -po)));
      lagen.set(kind, { O, X, Y, N: scale3(W3, -1) });
      queue.push(kind);
    }
  }
  if (lagen.size !== 6) {
    return ['Netz ist nicht zusammenhängend'];
  }
  // Ecken im Raum
  const ecken: Vec3[][] = [];
  for (let i = 0; i < 6; i++) {
    const r = rechtecke[i] as Rechteck;
    const l = lagen.get(i) as Lage;
    ecken.push(
      ([[r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1]] as Vec[]).map((p) =>
        add3(add3(l.O, scale3(l.X, p[0])), scale3(l.Y, p[1])),
      ),
    );
  }
  const alle = ecken.flat();
  const min = [0, 1, 2].map((ax) => Math.min(...alle.map((p) => p[ax] as number)));
  const max = [0, 1, 2].map((ax) => Math.max(...alle.map((p) => p[ax] as number)));
  const belegt = new Set<string>();
  const abmessungen = [0, 1, 2].map((ax) => (max[ax] as number) - (min[ax] as number));
  for (let i = 0; i < 6; i++) {
    const face = ecken[i] as Vec3[];
    let gefunden = false;
    for (let ax = 0; ax < 3; ax++) {
      const werte = face.map((p) => p[ax] as number);
      const lo = Math.min(...werte);
      const hi = Math.max(...werte);
      if (hi - lo > GEO_EPS) {
        continue;
      }
      const seite = Math.abs(lo - (min[ax] as number)) < GEO_EPS ? 'min' : Math.abs(lo - (max[ax] as number)) < GEO_EPS ? 'max' : null;
      if (seite === null) {
        continue;
      }
      // Die Fläche muss die gesamte Seite des umhüllenden Quaders ausfüllen.
      const voll = [0, 1, 2].every((b) => {
        if (b === ax) {
          return true;
        }
        const ws = face.map((p) => p[b] as number);
        return Math.abs(Math.min(...ws) - (min[b] as number)) < GEO_EPS && Math.abs(Math.max(...ws) - (max[b] as number)) < GEO_EPS;
      });
      if (voll) {
        belegt.add(`${ax}${seite}`);
        gefunden = true;
      }
    }
    if (!gefunden) {
      fehler.push('Beim Falten liegt eine Fläche nicht auf einer Seitenfläche des Quaders');
    }
  }
  if (belegt.size !== 6) {
    fehler.push('Beim Falten entsteht kein geschlossener Quader (Flächen decken sich oder fehlen)');
  }
  if (fehler.length > 0) {
    return fehler;
  }
  // Zuordnung und Körperart
  const sortiert = [...abmessungen].sort((x, y) => x - y);
  const gleich = (x: number, y: number): boolean => Math.abs(x - y) < GEO_EPS;
  const istWuerfel = gleich(sortiert[0] as number, sortiert[2] as number);
  if (netz.koerper === 'wuerfel' && !istWuerfel) {
    fehler.push('Würfelnetz faltet zu keinem Würfel');
  }
  if (netz.koerper === 'quader' && istWuerfel) {
    fehler.push('Quadernetz faltet zu einem Würfel');
  }
  const achsen = new Map<number, number>();
  for (let i = 0; i < 6; i++) {
    const r = rechtecke[i] as Rechteck;
    const seiten = [r.x1 - r.x0, r.y1 - r.y0].sort((x, y) => x - y);
    const zuordnung = netz.zuordnung[i];
    if (zuordnung === undefined) {
      continue;
    }
    // Die Dimension (a, b, c) einer Netzfläche ergibt sich aus der Lage im gefalteten Quader.
    const flaecheIm3d = ecken[i] as Vec3[];
    const festeAchse = [0, 1, 2].find((ax) => {
      const w = flaecheIm3d.map((p) => p[ax] as number);
      return Math.max(...w) - Math.min(...w) < GEO_EPS;
    }) as number;
    const andere = [0, 1, 2].filter((ax) => ax !== festeAchse).map((ax) => abmessungen[ax] as number).sort((x, y) => x - y);
    if (!gleich(andere[0] as number, seiten[0] as number) || !gleich(andere[1] as number, seiten[1] as number)) {
      fehler.push('Netzfläche passt nicht zu den Kantenlängen des gefalteten Körpers');
    }
    achsen.set(i, festeAchse);
  }
  fehler.push(...pruefeNetzZuordnung(figur, netz, achsen, abmessungen));
  return fehler;
}

/**
 * Prüft die Zuordnung ab/ac/bc gegen die gefaltete Lage: Gegenüberliegende Flächen (gleiche
 * Normalenachse) tragen dieselbe Zuordnung, beim Quader kommen ab, ac und bc je auf genau einer
 * Achse vor (je zweimal), beim Würfel gilt überall ab. Der Buchstabe, der in der Zuordnung fehlt,
 * benennt die Normalenachse; deren Abmessung muss zur Maßangabe dieses Buchstabens passen.
 * Bei gleichen Kantenlängen sind mehrere Buchstabenzuordnungen geometrisch gleichwertig und gültig.
 */
function pruefeNetzZuordnung(
  figur: EbeneFigur,
  netz: GeoNetz,
  achsen: ReadonlyMap<number, number>,
  abmessungen: readonly number[],
): string[] {
  const fehler: string[] = [];
  const nachAchse = new Map<number, string[]>();
  for (const [i, ax] of achsen) {
    const z = netz.zuordnung[i];
    if (z !== undefined) {
      nachAchse.set(ax, [...(nachAchse.get(ax) ?? []), z]);
    }
  }
  if (nachAchse.size !== 3 || [...nachAchse.values()].some((l) => l.length !== 2 || l[0] !== l[1])) {
    return ['Gegenüberliegende Netzflächen haben unterschiedliche Zuordnungen'];
  }
  const labels = [...nachAchse.values()].map((l) => l[0] as string);
  const wertVon = (b: string): number | null => {
    const m = figur.masse.find((x) => x.bezeichner === b);
    return m ? massInKoordinatenEinheit(figur, m) : null;
  };
  if (netz.koerper === 'wuerfel') {
    if (labels.some((l) => l !== 'ab')) {
      fehler.push('Würfelnetz: alle Flächen müssen ab zugeordnet sein');
    }
    const a = wertVon('a');
    if (a !== null && abmessungen.some((d) => Math.abs(d - a) > GEO_EPS)) {
      fehler.push('Würfelnetz: Kantenlänge a passt nicht zur gefalteten Abmessung');
    }
    return fehler;
  }
  if (new Set(labels).size !== 3) {
    return ['Quadernetz: ab, ac und bc müssen je genau auf einem gegenüberliegenden Flächenpaar stehen'];
  }
  for (const [ax, [l]] of nachAchse) {
    const buchstabe = ['a', 'b', 'c'].find((b) => !(l as string).includes(b)) as string;
    const w = wertVon(buchstabe);
    if (w !== null && Math.abs((abmessungen[ax] as number) - w) > GEO_EPS) {
      fehler.push(`Netzzuordnung ${l} passt nicht zur Abmessung ${buchstabe} des gefalteten Körpers`);
    }
  }
  return fehler;
}

// ---------------------------------------------------------------------------
// Schrägbild
// ---------------------------------------------------------------------------

export interface SchraegbildGeometrie {
  /** Eckpunkte in einer gemeinsamen Längeneinheit (Einheit der ersten Kante), y nach oben. */
  readonly punkte: Readonly<Record<string, Vec>>;
  readonly kanten: readonly { readonly von: string; readonly bis: string; readonly verdeckt: boolean }[];
  readonly einheit: string;
  /** Tatsächliche Kantenlängen a, b, c in `einheit`. */
  readonly laengen: readonly [number, number, number];
}

/**
 * Eckpunkte und Kanten des Schrägbilds. Vorderfläche F0..F3 (unten links, unten rechts,
 * oben rechts, oben links) unverzerrt, Rückfläche B0..B3 um die verkürzte Tiefenkante
 * verschoben (Richtung `winkelGrad`, Faktor `verkuerzung`). Verdeckt sind die drei Kanten
 * am Eckpunkt B0 (hinten unten links).
 */
export function schraegbildGeometrie(figur: SchraegbildFigur): SchraegbildGeometrie {
  const erste = figur.kanten[0];
  if (!erste) {
    throw new Error('Schrägbild ohne Kanten');
  }
  const einheit = erste.einheit;
  const wert = (bezeichner: 'a' | 'b' | 'c'): number => {
    const kante = figur.kanten.find((k) => k.bezeichner === bezeichner) ?? erste;
    return ratToNumber(convertQuantity(kante.wert, kante.einheit, einheit));
  };
  const a = wert('a');
  const b = figur.koerper === 'wuerfel' ? a : wert('b');
  const c = figur.koerper === 'wuerfel' ? a : wert('c');
  const winkel = (figur.winkelGrad * Math.PI) / 180;
  const k = ratToNumber(figur.verkuerzung);
  const dx = b * k * Math.cos(winkel);
  const dy = b * k * Math.sin(winkel);
  const punkte: Record<string, Vec> = {
    F0: [0, 0], F1: [a, 0], F2: [a, c], F3: [0, c],
    B0: [dx, dy], B1: [a + dx, dy], B2: [a + dx, c + dy], B3: [dx, c + dy],
  };
  const paare: [string, string][] = [
    ['F0', 'F1'], ['F1', 'F2'], ['F2', 'F3'], ['F3', 'F0'],
    ['B1', 'B2'], ['B2', 'B3'], ['B0', 'B1'], ['B3', 'B0'],
    ['F0', 'B0'], ['F1', 'B1'], ['F2', 'B2'], ['F3', 'B3'],
  ];
  return {
    punkte,
    einheit,
    laengen: [a, b, c],
    kanten: paare.map(([von, bis]) => ({ von, bis, verdeckt: von === 'B0' || bis === 'B0' })),
  };
}
