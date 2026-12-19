// Ablauf eines Belohnungsspiels (BS-E1): reine Logik über Fahrzeugzustand und Simulationszeit, unabhängig von Phaser und DOM.
// Zeitfahren: Die Zeit läuft ab der ersten Bewegung des Fahrzeugs; die Ringe zählen nur in Reihenfolge. Parcours: drei
// Stationen in fester Reihenfolge, gewertet werden nur Fehler (berührte Hütchen, Halt an der Linie), nie die Zeit.

import { VEHICLE_PARAMS, type VehicleState } from '../entities/vehicle';
import type { Medaille } from '../progress/belohnung';
import {
  HALTEN_GUT,
  HALTEN_PERFEKT,
  HALTEN_ZONE,
  HUETCHEN_RADIUS,
  PARKEN_ABSTAND,
  PARKEN_HALTEN_S,
  PARKEN_WINKEL,
  type Belohnungsspiel,
  type Parcours,
  type Punkt,
  type Zeitfahren,
} from './katalog';

export type ParcoursStation = 'slalom' | 'parken' | 'halten';

export type BelohnungsMeldung =
  | { readonly art: 'los' }
  | { readonly art: 'ring'; readonly index: number; readonly von: number }
  | { readonly art: 'station'; readonly station: ParcoursStation }
  | { readonly art: 'huetchen'; readonly fehler: number }
  | { readonly art: 'halt'; readonly abstand: number; readonly fehler: number }
  | { readonly art: 'ziel'; readonly zeit: number | null; readonly fehler: number | null; readonly medaille: Medaille | null };

/** Medaille zu einer Zeit (Zeitfahren) bzw. Fehlerzahl (Parcours); null, wenn auch Bronze verfehlt ist. */
export function medailleFuer(grenzen: readonly [number, number, number], wert: number): Medaille | null {
  if (wert <= grenzen[0]) return 3;
  if (wert <= grenzen[1]) return 2;
  if (wert <= grenzen[2]) return 1;
  return null;
}

/** Kleinster Winkelabstand zweier Richtungen (0 … π). */
export function winkelAbstand(a: number, b: number): number {
  const d = Math.abs((((a - b) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
  return d;
}

/** Drei Kreise längs des Fahrzeugs (wie die Hindernisse für Fußgänger), für die Hütchenberührung. */
function koerperKreise(v: VehicleState): { x: number; y: number; r: number }[] {
  const p = VEHICLE_PARAMS[v.kind];
  const r = p.width / 2;
  const half = p.length / 2 - r;
  const c = Math.cos(v.heading);
  const s = Math.sin(v.heading);
  return [-half, 0, half].map((o) => ({ x: v.x + c * o, y: v.y + s * o, r }));
}

export class BelohnungsLauf {
  /** Gefahrene Zeit in Sekunden (Zeitfahren ab der ersten Bewegung, Parcours ab dem Start). */
  zeit = 0;
  /** Index des nächsten Rings bzw. Slalomtors. */
  naechster = 0;
  gestartet = false;
  fertig = false;
  station: ParcoursStation = 'slalom';
  /** Berührte Hütchen (Index), je Hütchen höchstens ein Fehler. */
  readonly umgefallen = new Set<number>();
  /** Fehler aus dem Halt an der Linie. */
  haltFehler = 0;
  private parkenHalt = 0;

  constructor(readonly spiel: Belohnungsspiel) {}

  get fehler(): number {
    return this.umgefallen.size + this.haltFehler;
  }

  /** Aktuelles Ziel (für Marke und Minimap): nächster Ring, nächstes Tor, Parkbucht oder Haltelinie. */
  get ziel(): (Punkt & { r: number }) | null {
    if (this.fertig) return null;
    const s = this.spiel;
    if (s.art === 'zeitfahren') return s.ringe[this.naechster] ?? null;
    if (this.station === 'slalom') return s.tore[this.naechster] ?? null;
    if (this.station === 'parken') return { x: s.bucht.x, y: s.bucht.y, r: s.bucht.breite / 2 };
    return { x: s.linie.x, y: (s.linie.y1 + s.linie.y2) / 2, r: (s.linie.y2 - s.linie.y1) / 2 };
  }

  /** Ein Simulationsschritt mit dem gesteuerten Fahrzeug. */
  schritt(dt: number, v: VehicleState): BelohnungsMeldung[] {
    if (this.fertig) return [];
    return this.spiel.art === 'zeitfahren' ? this.zeitfahren(this.spiel, dt, v) : this.parcours(this.spiel, dt, v);
  }

  private zeitfahren(s: Zeitfahren, dt: number, v: VehicleState): BelohnungsMeldung[] {
    const out: BelohnungsMeldung[] = [];
    if (!this.gestartet) {
      if (v.speed === 0) return out;
      this.gestartet = true;
      out.push({ art: 'los' });
    }
    this.zeit += dt;
    const r = s.ringe[this.naechster];
    if (r && Math.hypot(v.x - r.x, v.y - r.y) <= r.r) {
      this.naechster++;
      if (this.naechster >= s.ringe.length) {
        this.fertig = true;
        out.push({ art: 'ziel', zeit: this.zeit, fehler: null, medaille: medailleFuer(s.zeiten, this.zeit) });
      } else out.push({ art: 'ring', index: this.naechster, von: s.ringe.length });
    }
    return out;
  }

  private parcours(s: Parcours, dt: number, v: VehicleState): BelohnungsMeldung[] {
    const out: BelohnungsMeldung[] = [];
    if (!this.gestartet) {
      this.gestartet = true;
      out.push({ art: 'los' });
    }
    this.zeit += dt;
    // Hütchen: jede Berührung eines noch stehenden Hütchens ist ein Fehler.
    const kreise = koerperKreise(v);
    s.huetchen.forEach((h, i) => {
      if (this.umgefallen.has(i)) return;
      if (kreise.some((k) => Math.hypot(k.x - h.x, k.y - h.y) < k.r + HUETCHEN_RADIUS)) {
        this.umgefallen.add(i);
        out.push({ art: 'huetchen', fehler: this.fehler });
      }
    });
    if (this.station === 'slalom') {
      const t = s.tore[this.naechster];
      if (t && Math.hypot(v.x - t.x, v.y - t.y) <= t.r) {
        this.naechster++;
        if (this.naechster >= s.tore.length) {
          this.station = 'parken';
          out.push({ art: 'station', station: 'parken' });
        } else out.push({ art: 'ring', index: this.naechster, von: s.tore.length });
      }
    } else if (this.station === 'parken') {
      const b = s.bucht;
      const drin = Math.hypot(v.x - b.x, v.y - b.y) <= PARKEN_ABSTAND && winkelAbstand(v.heading, b.heading) <= PARKEN_WINKEL;
      this.parkenHalt = drin && v.speed === 0 ? this.parkenHalt + dt : 0;
      if (this.parkenHalt >= PARKEN_HALTEN_S - 1e-9) {
        this.station = 'halten';
        out.push({ art: 'station', station: 'halten' });
      }
    } else {
      const l = s.linie;
      const front = v.x + Math.cos(v.heading) * (VEHICLE_PARAMS[v.kind].length / 2);
      const quer = v.y >= l.y1 - 20 && v.y <= l.y2 + 20;
      const abstand = l.x - front;
      if (quer && v.speed === 0 && abstand <= HALTEN_ZONE && abstand > -VEHICLE_PARAMS[v.kind].length) {
        this.haltFehler = abstand < 0 ? 2 : abstand <= HALTEN_PERFEKT ? 0 : abstand <= HALTEN_GUT ? 1 : 2;
        out.push({ art: 'halt', abstand: Math.round(abstand), fehler: this.haltFehler });
        this.fertig = true;
        out.push({ art: 'ziel', zeit: null, fehler: this.fehler, medaille: medailleFuer(s.fehler, this.fehler) });
      }
    }
    return out;
  }
}
