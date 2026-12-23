// Navi für Spezialmissionen (ZW-E1, 19.12.2026): Weg zum aktuellen Missionsziel entlang begehbarer Flächen statt Luftlinie.
// Rein rechnerisch, ohne Phaser und DOM: Die Szene zeichnet daraus den Richtungspfeil und die Türmarken, Minimap und
// Entdeckerkarte die Route. Das Wegnetz ist dasselbe Belegungsraster wie die Fußgängeranalyse (Spielfigurradius), nur zur
// Laufzeit und mit den Marktständen bzw. Händlern als Hindernis. Zu Fuß genau; im Fahrzeug eine Näherung (Wege für Fußgänger).
import { PLAYER } from '../config';
import { circleOverlapsAny, segmentClear, type Colliders } from '../world/collision';
import type { Rect } from '../world/types';
import type { Punkt } from '../missions/spezial';

/** Rasterweite des Wegnetzes in Weltpixeln. Engstellen ab etwa Spielfigurbreite + eine Zelle werden gefunden. */
export const NAVI_ZELLE = 8;
/** Kosten je Schritt (gerade / schräg), ganzzahlig für die Eimerwarteschlange. */
const GERADE = 2;
const SCHRAEG = 3;
/** So weit voraus (Weltpixel entlang der Route) zeigt der Pfeil: glättet Rasterstufen, folgt aber Ecken. */
const VORAUS = 56;
/** Zusatzabstand für die Luftlinie im Raum: Durch millimetergenaue Lücken führt der Pfeil nicht, sonst pendelt er zwischen Umweg und Lücke. */
const SICHT_RAND = 2;
/** Abstand der Routenpunkte für Minimap und Karte. */
const ROUTEN_ABSTAND = 32;
/** Nahe an einer Tür zeigt der Pfeil in die Laufrichtung durch die Tür (die Tür öffnet sich beim Draufgehen). */
const TUER_NAEHE = 36;

/** Was das Navi von der Welt braucht (Ausschnitt aus `GameCore`). */
export interface NaviWelt {
  readonly breite: number;
  readonly hoehe: number;
  readonly kollision: Colliders;
  /** Feste runde Hindernisse zusätzlich zur Karte (Händler am Wochenmarkt). */
  readonly kreise: readonly { readonly x: number; readonly y: number; readonly r: number }[];
  readonly raeume: readonly NaviRaum[];
}

export interface NaviRaum {
  readonly id: string;
  /** Außentüren: Punkt vor der Tür und Laufrichtung hinein (Einheitsvektor). */
  readonly tueren: readonly { readonly aussen: Punkt; readonly hinein: Punkt }[];
  /** Punkt vor der Innentür und Richtung hinaus. */
  readonly ausgang: Punkt;
  readonly hinaus: Punkt;
  /**
   * Begehbare Innenfläche und Wände/Einrichtung des Raums (Raumkoordinaten). Fehlen sie, gilt der Raum als frei begehbar
   * und der Pfeil zeigt in Luftlinie zur Person.
   */
  readonly boden?: Rect;
  readonly kollision?: readonly Rect[];
}

/** Ziel des laufenden Schritts, wie es der Schrittmotor liefert. */
export interface NaviZiel {
  readonly x: number;
  readonly y: number;
  /** Ziel in diesem Innenraum: Im Freien führt die Route zu einer seiner Türen. */
  readonly raum?: string;
  /** Suchkreis: Der Pfeil führt nur bis in den Kreis, gesucht wird selbst. */
  readonly suchRadius?: number;
}

/** Wo die Spielfigur steht: im Freien (Weltpunkt) oder im Innenraum (Raumpunkt) mit der Tür, durch die sie kam. */
export interface NaviPosition {
  readonly x: number;
  readonly y: number;
  readonly raum: string | null;
  /** Position auf der Karte (im Innenraum der Türpunkt). */
  readonly karte: Punkt;
}

export interface NaviStand {
  /** Einheitsvektor, in den die Spielfigur gehen soll; null am Ziel, im Suchkreis oder ohne Weg. */
  readonly richtung: Punkt | null;
  /** Route auf der Karte (Weltpunkte, Start bei der Spielfigur bzw. der Tür ihres Raums), leer ohne Route. */
  readonly route: readonly Punkt[];
  /** Weglänge in Weltpixeln (Schätzung), null ohne Route. */
  readonly weglaenge: number | null;
  /** Gewählte Tür des Zielraums (Weltpunkt vor der Tür) für die Marke in der Welt; leer, wenn das Ziel im Freien liegt. */
  readonly tueren: readonly Punkt[];
}

const LEER: NaviStand = { richtung: null, route: [], weglaenge: null, tueren: [] };

const NACHBARN: readonly (readonly [number, number, number])[] = [
  [1, 0, GERADE], [-1, 0, GERADE], [0, 1, GERADE], [0, -1, GERADE],
  [1, 1, SCHRAEG], [1, -1, SCHRAEG], [-1, 1, SCHRAEG], [-1, -1, SCHRAEG],
];

/**
 * Richtung an einer Tür: Steht die Figur vor der Öffnung (quer höchstens ein paar Pixel daneben), geht es hindurch; sonst
 * zuerst zum Punkt vor der Tür. null, wenn die Tür weiter als `TUER_NAEHE` entfernt ist.
 */
function durchTuer(pos: Punkt, vor: Punkt, durch: Punkt): Punkt | null {
  const vx = vor.x - pos.x;
  const vy = vor.y - pos.y;
  const d = Math.hypot(vx, vy);
  if (d >= TUER_NAEHE) return null;
  const quer = Math.abs(vx * durch.y - vy * durch.x);
  if (quer <= 4 || d < 3) return { x: durch.x, y: durch.y };
  return einheit(vx, vy);
}

const einheit = (x: number, y: number): Punkt | null => {
  const l = Math.hypot(x, y);
  return l < 1e-6 ? null : { x: x / l, y: y / l };
};

/** Belegungsraster der Spielfigur und Entfernungsfelder (Dijkstra mit Eimerwarteschlange). */
export class Wegnetz {
  readonly spalten: number;
  readonly zeilen: number;
  /** 1 = Mittelpunkt der Spielfigur dort frei. */
  readonly frei: Uint8Array;

  /**
   * `ursprung`: linke obere Ecke des Rasters (Weltpunkt). Die Welt beginnt bei 0/0; ein Innenraum liegt an seiner Stelle
   * im Raumkoordinatensystem und bekommt ein eigenes kleines Raster.
   */
  constructor(
    welt: Pick<NaviWelt, 'breite' | 'hoehe' | 'kollision' | 'kreise'>,
    readonly zelle = NAVI_ZELLE,
    readonly ursprung: Punkt = { x: 0, y: 0 },
  ) {
    this.spalten = Math.ceil(welt.breite / zelle);
    this.zeilen = Math.ceil(welt.hoehe / zelle);
    this.frei = new Uint8Array(this.spalten * this.zeilen);
    const r = PLAYER.radius;
    for (let cy = 0; cy < this.zeilen; cy++) {
      for (let cx = 0; cx < this.spalten; cx++) {
        const lx = (cx + 0.5) * zelle;
        const ly = (cy + 0.5) * zelle;
        if (lx > welt.breite || ly > welt.hoehe) continue;
        const x = ursprung.x + lx;
        const y = ursprung.y + ly;
        if (circleOverlapsAny(x, y, r, welt.kollision)) continue;
        if (welt.kreise.some((k) => Math.hypot(k.x - x, k.y - y) < k.r + r)) continue;
        this.frei[cy * this.spalten + cx] = 1;
      }
    }
  }

  index(p: Punkt): number {
    const cx = Math.min(this.spalten - 1, Math.max(0, Math.floor((p.x - this.ursprung.x) / this.zelle)));
    const cy = Math.min(this.zeilen - 1, Math.max(0, Math.floor((p.y - this.ursprung.y) / this.zelle)));
    return cy * this.spalten + cx;
  }

  mitte(i: number): Punkt {
    return {
      x: this.ursprung.x + ((i % this.spalten) + 0.5) * this.zelle,
      y: this.ursprung.y + (Math.floor(i / this.spalten) + 0.5) * this.zelle,
    };
  }

  /** Nächste freie Zelle im Umkreis (Weltpixel), die `ok` erfüllt; -1, wenn keine. */
  naechsteFreie(p: Punkt, umkreis = 48, ok: (i: number) => boolean = () => true): number {
    const z = this.zelle;
    const n = Math.ceil(umkreis / z);
    const c = this.index(p);
    const cx0 = c % this.spalten;
    const cy0 = Math.floor(c / this.spalten);
    let best = -1;
    let bestD = Infinity;
    for (let dy = -n; dy <= n; dy++) {
      for (let dx = -n; dx <= n; dx++) {
        const cx = cx0 + dx;
        const cy = cy0 + dy;
        if (cx < 0 || cy < 0 || cx >= this.spalten || cy >= this.zeilen) continue;
        const i = cy * this.spalten + cx;
        if (!this.frei[i] || !ok(i)) continue;
        const m = this.mitte(i);
        const d = Math.hypot(m.x - p.x, m.y - p.y);
        if (d <= umkreis && d < bestD) {
          bestD = d;
          best = i;
        }
      }
    }
    return best;
  }

  /** Entfernungsfeld (Kostenpunkte, GERADE je Zelle) von allen Quellen aus; -1 = unerreichbar. */
  feld(quellen: readonly Punkt[]): Int32Array {
    const dist = new Int32Array(this.frei.length).fill(-1);
    const eimer: number[][] = [[], [], [], []];
    let offen = 0;
    for (const q of quellen) {
      const i = this.naechsteFreie(q);
      if (i < 0 || dist[i] === 0) continue;
      dist[i] = 0;
      eimer[0]!.push(i);
      offen++;
    }
    const { spalten, zeilen, frei } = this;
    for (let d = 0; offen > 0; d++) {
      const b = eimer[d % 4]!;
      while (b.length > 0) {
        const i = b.pop()!;
        offen--;
        if (dist[i] !== d) continue; // veralteter Eintrag
        const cx = i % spalten;
        const cy = (i - cx) / spalten;
        for (const [dx, dy, k] of NACHBARN) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= spalten || ny >= zeilen) continue;
          const j = ny * spalten + nx;
          if (!frei[j]) continue;
          // Schräg nur, wenn beide Nachbarzellen frei sind (keine Ecken schneiden).
          if (dx !== 0 && dy !== 0 && (!frei[cy * spalten + nx] || !frei[ny * spalten + cx])) continue;
          const nd = d + k;
          const alt = dist[j]!;
          if (alt >= 0 && alt <= nd) continue;
          dist[j] = nd;
          eimer[nd % 4]!.push(j);
          offen++;
        }
      }
    }
    return dist;
  }

  /** Route von `start` entlang fallender Entfernung bis zu einer Quelle (Zellmittelpunkte); leer, wenn unerreichbar. */
  route(feld: Int32Array, start: Punkt): number[] {
    let i = this.naechsteFreie(start, 48, (j) => feld[j]! >= 0);
    if (i < 0) return [];
    const out = [i];
    const { spalten, zeilen } = this;
    while (feld[i]! > 0 && out.length < 20000) {
      const cx = i % spalten;
      const cy = (i - cx) / spalten;
      let best = i;
      let bestD = feld[i]!;
      for (const [dx, dy] of NACHBARN) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= spalten || ny >= zeilen) continue;
        const j = ny * spalten + nx;
        const d = feld[j]!;
        if (d >= 0 && d < bestD) {
          bestD = d;
          best = j;
        }
      }
      if (best === i) break;
      i = best;
      out.push(i);
    }
    return out;
  }

  /** Freie Zellen im Halbkreis vor einem Punkt (Maß für den Platz vor einer Tür). */
  freiraum(p: Punkt, richtungAussen: Punkt, umkreis = 40): number {
    let n = 0;
    const r = Math.ceil(umkreis / this.zelle);
    const c = this.index(p);
    const cx0 = c % this.spalten;
    const cy0 = Math.floor(c / this.spalten);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const cx = cx0 + dx;
        const cy = cy0 + dy;
        if (cx < 0 || cy < 0 || cx >= this.spalten || cy >= this.zeilen) continue;
        const i = cy * this.spalten + cx;
        const m = this.mitte(i);
        const vx = m.x - p.x;
        const vy = m.y - p.y;
        if (Math.hypot(vx, vy) > umkreis || vx * richtungAussen.x + vy * richtungAussen.y < 0) continue;
        if (this.frei[i]) n++;
      }
    }
    return n;
  }
}

/**
 * Navi: hält das Entfernungsfeld zum aktuellen Ziel und liefert je Abfrage Richtung und Route. Das Feld wird nur bei einem
 * neuen Ziel berechnet, das Wegnetz einmal beim ersten Gebrauch.
 */
export class Navi {
  private netz: Wegnetz | null = null;
  private feldSchluessel = '';
  private feld: Int32Array | null = null;
  private readonly tuerWahl = new Map<string, Punkt | null>();
  /** Je Raum und Ziel: kleines Wegnetz des Raums mit Entfernungsfeld zur Person (nur für Räume mit Einrichtung). */
  private readonly raumFelder = new Map<string, { netz: Wegnetz; feld: Int32Array }>();

  constructor(private readonly welt: NaviWelt) {}

  get wegnetz(): Wegnetz {
    return (this.netz ??= new Wegnetz(this.welt));
  }

  private raum(id: string): NaviRaum | undefined {
    return this.welt.raeume.find((r) => r.id === id);
  }

  /**
   * Tür eines Raums für die Marke auf Minimap und Karte: die mit dem meisten Platz davor (z. B. beim Rathaus nicht die
   * Tür hinter einem Marktstand). Bei Gleichstand die erste.
   */
  besteTuer(raumId: string): Punkt | null {
    if (this.tuerWahl.has(raumId)) return this.tuerWahl.get(raumId)!;
    const p = this.tuerWaehlen(raumId);
    this.tuerWahl.set(raumId, p);
    return p;
  }

  private tuerWaehlen(raumId: string): Punkt | null {
    const r = this.raum(raumId);
    if (!r || r.tueren.length === 0) return null;
    let best = r.tueren[0]!;
    let bestN = -1;
    for (const t of r.tueren) {
      const n = this.wegnetz.freiraum(t.aussen, { x: -t.hinein.x, y: -t.hinein.y });
      if (n > bestN) {
        bestN = n;
        best = t;
      }
    }
    return { x: best.aussen.x, y: best.aussen.y };
  }

  private feldFuer(ziel: NaviZiel): Int32Array {
    // Räume: nur die Tür, die auch Minimap und Karte markieren (einheitlich; nicht die Tür hinter einem Stand).
    const tuer = ziel.raum ? this.besteTuer(ziel.raum) : null;
    const quellen: Punkt[] = ziel.raum ? (tuer ? [tuer] : []) : [{ x: ziel.x, y: ziel.y }];
    const schluessel = quellen.map((q) => `${q.x},${q.y}`).join(';');
    if (schluessel !== this.feldSchluessel || !this.feld) {
      this.feld = this.wegnetz.feld(quellen);
      this.feldSchluessel = schluessel;
    }
    return this.feld;
  }

  /**
   * Richtung in einem Raum, wenn die Luftlinie zur Person bzw. zum Ausgang durch Einrichtung führt: Route im Raster des Raums, Pfeil zum
   * fernsten frei erreichbaren Routenpunkt (wie im Freien). null bei freier Luftlinie oder ohne Raumdaten.
   */
  private imRaum(raum: NaviRaum, ziel: Punkt, pos: Punkt): { richtung: Punkt | null; laenge: number } | null {
    const { boden, kollision } = raum;
    if (!boden || !kollision || segmentClear(pos, ziel, PLAYER.radius + SICHT_RAND, kollision)) return null;
    const schluessel = `${raum.id}|${ziel.x},${ziel.y}`;
    let eintrag = this.raumFelder.get(schluessel);
    if (!eintrag) {
      const netz = new Wegnetz({ breite: boden.w, hoehe: boden.h, kollision, kreise: [] }, NAVI_ZELLE, { x: boden.x, y: boden.y });
      eintrag = { netz, feld: netz.feld([ziel]) };
      this.raumFelder.set(schluessel, eintrag);
    }
    const { netz, feld } = eintrag;
    const zellen = netz.route(feld, pos);
    if (zellen.length <= 1) return null;
    let vor: Punkt | null = null;
    let letzte = netz.mitte(zellen[0]!);
    let gelaufen = 0;
    for (let k = 1; k < zellen.length; k++) {
      const m = netz.mitte(zellen[k]!);
      gelaufen += Math.hypot(m.x - letzte.x, m.y - letzte.y);
      letzte = m;
      if (gelaufen > VORAUS) break;
      if (vor === null || segmentClear(pos, m, PLAYER.radius, kollision)) vor = m;
    }
    return { richtung: vor ? einheit(vor.x - pos.x, vor.y - pos.y) : null, laenge: (feld[zellen[0]!]! / GERADE) * netz.zelle };
  }

  /** TU-2: Laufweg einer Figur im Freien (Zellmittelpunkte, zuletzt das Ziel); leer, wenn es keinen gibt. */
  weg(von: Punkt, nach: Punkt): Punkt[] {
    const netz = this.wegnetz;
    const zellen = netz.route(netz.feld([nach]), von);
    return zellen.length === 0 ? [] : [...zellen.slice(1).map((i) => netz.mitte(i)), { x: nach.x, y: nach.y }];
  }

  /** Stand für die Position der Spielfigur; `amZielRadius`: ab hier kein Pfeil mehr (Ziel erreicht bzw. gleich erreicht). */
  stand(ziel: NaviZiel | null, pos: NaviPosition, amZielRadius: number): NaviStand {
    if (!ziel) return LEER;
    const zielRaum = ziel.raum ? this.raum(ziel.raum) : undefined;
    const gewaehlt = ziel.raum ? this.besteTuer(ziel.raum) : null;
    const tueren = zielRaum && gewaehlt && pos.raum !== ziel.raum ? [gewaehlt] : [];

    // Im Zielraum: zur Person, bei freier Sicht in Luftlinie, sonst um die Einrichtung herum (z. B. Schulbänke).
    if (pos.raum !== null && pos.raum === ziel.raum) {
      const d = Math.hypot(ziel.x - pos.x, ziel.y - pos.y);
      if (d <= amZielRadius) return { richtung: null, route: [], weglaenge: d, tueren };
      const umweg = zielRaum ? this.imRaum(zielRaum, ziel, pos) : null;
      return { richtung: umweg?.richtung ?? einheit(ziel.x - pos.x, ziel.y - pos.y), route: [], weglaenge: umweg?.laenge ?? d, tueren };
    }

    const feld = this.feldFuer(ziel);
    const netz = this.wegnetz;
    const zellen = netz.route(feld, pos.karte);
    const route: Punkt[] = [];
    let laenge: number | null = null;
    if (zellen.length > 0) {
      laenge = (feld[zellen[0]!]! / GERADE) * netz.zelle;
      let letzter: Punkt | null = null;
      for (let k = 0; k < zellen.length; k++) {
        const m = netz.mitte(zellen[k]!);
        if (k === 0 || k === zellen.length - 1 || !letzter || Math.hypot(m.x - letzter.x, m.y - letzter.y) >= ROUTEN_ABSTAND) {
          route.push(m);
          letzter = m;
        }
      }
      route[0] = { x: pos.karte.x, y: pos.karte.y };
      // Ziel im Freien: Route endet am Ziel selbst, nicht an der Rasterzelle davor.
      if (!ziel.raum) route.push({ x: ziel.x, y: ziel.y });
    }

    // In einem anderen Raum: hinaus durch die Innentür, um die Einrichtung herum (z. B. Schulbänke).
    if (pos.raum !== null) {
      const r = this.raum(pos.raum);
      if (!r) return { richtung: null, route, weglaenge: laenge, tueren };
      const richtung = durchTuer(pos, r.ausgang, r.hinaus) ?? this.imRaum(r, r.ausgang, pos)?.richtung ?? einheit(r.ausgang.x - pos.x, r.ausgang.y - pos.y);
      return { richtung, route, weglaenge: laenge, tueren };
    }

    // Im Freien.
    if (ziel.suchRadius !== undefined && Math.hypot(ziel.x - pos.x, ziel.y - pos.y) <= ziel.suchRadius * 0.85) {
      return { richtung: null, route: [], weglaenge: 0, tueren };
    }
    if (!ziel.raum && Math.hypot(ziel.x - pos.x, ziel.y - pos.y) <= amZielRadius) return { richtung: null, route: [], weglaenge: 0, tueren };
    if (zellen.length === 0) return { richtung: null, route: [], weglaenge: null, tueren };
    if (zielRaum) {
      // Vor der Tür: in die Tür hineinlaufen.
      for (const t of zielRaum.tueren) {
        if (!gewaehlt || t.aussen.x !== gewaehlt.x || t.aussen.y !== gewaehlt.y) continue;
        const r = durchTuer(pos, t.aussen, t.hinein);
        if (r) return { richtung: r, route, weglaenge: laenge, tueren };
      }
    }
    // Vorausschau entlang der Route: der fernste Routenpunkt (bis VORAUS), der in gerader Linie frei erreichbar ist –
    // so schneidet der Pfeil keine Ecke von Zaun oder Hauswand.
    let vor: Punkt | null = null;
    let letzte = netz.mitte(zellen[0]!);
    let gelaufen = 0;
    for (let k = 1; k < zellen.length; k++) {
      const m = netz.mitte(zellen[k]!);
      gelaufen += Math.hypot(m.x - letzte.x, m.y - letzte.y);
      letzte = m;
      if (gelaufen > VORAUS) break;
      if (vor === null || segmentClear(pos, m, PLAYER.radius, this.welt.kollision)) vor = m;
    }
    const ende = zellen.length <= 1 ? (ziel.raum ? null : { x: ziel.x, y: ziel.y }) : vor;
    return { richtung: ende ? einheit(ende.x - pos.x, ende.y - pos.y) : null, route, weglaenge: laenge, tueren };
  }
}
