// Rennen in Wurzelburg (WR-1): die Spielfigur gegen drei Computergegner. Nach dem Countdown zählt nur der Platz im Ziel.
// Turbofelder geben Schwung, hinter einem Gegner zieht der Windschatten. Gegner folgen dem Rundkurs mit eigenem Tempo, weichen
// aus und stoßen nie; es gibt keine Schäden. Reine Logik in Simulationszeit, ohne Phaser und DOM.

import { VEHICLE_PARAMS, type VehicleKind, type VehicleState } from '../../entities/vehicle';
import type { Medaille } from '../../progress/belohnung';
import type { Pose, Punkt } from '../spielart';
import { Streckenweg, type Wegpunkt } from './streckenweg';

/** Kontrollpunkt: zählt, sobald der Fahrzeugmittelpunkt höchstens `r` px entfernt ist. */
export interface Ring extends Punkt {
  readonly r: number;
}

export interface GegnerAngabe {
  readonly name: string;
  /** Reisetempo auf der Geraden (px/s). */
  readonly tempo: number;
  /** Seitliche Lieblingsspur (px, rechts positiv). */
  readonly spur: number;
}

export interface Rennstrecke {
  readonly fahrzeug: VehicleKind;
  readonly start: Punkt;
  readonly ecken: readonly Punkt[];
  readonly runden: number;
  readonly gegner: readonly [GegnerAngabe, GegnerAngabe, GegnerAngabe];
  /** Turbofelder: Bogenlänge und seitlicher Versatz auf dem Rundkurs. */
  readonly turbos: readonly { readonly s: number; readonly seite: number }[];
}

export interface Gegner extends GegnerAngabe {
  s: number;
  seite: number;
  speed: number;
  /** Zielzeit in Sekunden oder null. */
  zeit: number | null;
}

export type RennMeldung =
  | { readonly art: 'countdown'; readonly zahl: number }
  | { readonly art: 'los' }
  | { readonly art: 'turbo' }
  | { readonly art: 'windschatten' }
  | { readonly art: 'runde'; readonly runde: number }
  | { readonly art: 'platz'; readonly platz: number; readonly besser: boolean }
  | { readonly art: 'ziel'; readonly platz: number; readonly zeit: number; readonly medaille: Medaille | null };

export const COUNTDOWN_S = 3;
export const RING_RADIUS = 48;
export const TURBO_RADIUS = 20;
/** Turbo: Tempo sofort auf das 1,45-Fache der Höchstgeschwindigkeit; danach bremst der Rollwiderstand der Fahrphysik. */
export const TURBO_FAKTOR = 1.45;
/** Windschatten: höchstens das 1,12-Fache, 45 bis 130 px hinter einem Gegner, höchstens 16 px seitlich versetzt. */
export const WINDSCHATTEN_FAKTOR = 1.12;
const WIND_NAH = 45;
const WIND_FERN = 130;
const WIND_SEITE = 16;
const WIND_ZUG = 260;
const ECKEN_RADIUS = 44;
const KURVEN_TEMPO = 0.62;
const GEGNER_BESCHLEUNIGUNG = 150;
/** Gegner verlassen die Fahrbahnmitte höchstens so weit (schmalste Straße: 64 px; der Windweg liegt frei im Gras). */
const MAX_SEITE = 19;
/** Zeitabstand, in dem dieselbe Meldung (Windschatten, Platzwechsel) nicht wiederholt wird. */
const RUHE_S = 1.5;

const grenze = (w: number, a: number, b: number): number => Math.max(a, Math.min(b, w));
const naehern = (w: number, ziel: number, d: number): number => (w < ziel ? Math.min(ziel, w + d) : Math.max(ziel, w - d));

/** Medaille zum Platz: 1 Gold, 2 Silber, 3 Bronze. */
export const medailleZuPlatz = (platz: number): Medaille | null => (platz === 1 ? 3 : platz === 2 ? 2 : platz === 3 ? 1 : null);

export class Rennen {
  readonly weg: Streckenweg;
  readonly startPose: Pose;
  /** Kontrollpunkte einer Runde: jede Ecke, jede lange Gerade und als letzter die Ziellinie. */
  readonly ringe: readonly (Ring & { readonly s: number })[];
  readonly turboFelder: readonly Wegpunkt[];
  readonly gegner: Gegner[];
  /** Zeit seit dem Start (ohne Countdown). */
  zeit = 0;
  countdown = COUNTDOWN_S;
  /** Zahl der insgesamt durchfahrenen Kontrollpunkte. */
  geschafft = 0;
  fertig = false;
  platz = 4;
  /** Steht die Spielfigur gerade im Windschatten? */
  imWindschatten = false;
  private takt = 0;
  private turboAktiv: number | null = null;
  private windRuhe = 0;
  private platzRuhe = 0;
  private gemeldeterPlatz = 4;

  constructor(readonly strecke: Rennstrecke) {
    this.weg = new Streckenweg(strecke.start, strecke.ecken, ECKEN_RADIUS);
    const p = this.weg.bei(0);
    this.startPose = { x: p.x, y: p.y, heading: p.heading };
    const ringe: (Ring & { s: number })[] = [];
    let vor = 0;
    strecke.ecken.forEach((e, i) => {
      const s = this.weg.kurven[i]!;
      if (s - vor > 900) ringe.push({ ...ort(this.weg.bei((vor + s) / 2)), r: RING_RADIUS, s: (vor + s) / 2 });
      ringe.push({ x: e.x, y: e.y, r: RING_RADIUS, s });
      vor = s;
    });
    ringe.push({ x: p.x, y: p.y, r: RING_RADIUS, s: this.weg.laenge });
    this.ringe = ringe;
    this.turboFelder = strecke.turbos.map((t) => this.weg.bei(t.s, t.seite));
    // Startaufstellung: die Spielfigur startet hinten, die Gegner davor abwechselnd links und rechts.
    this.gegner = strecke.gegner.map((g, i) => ({ ...g, s: 70 + 55 * (2 - i), seite: i % 2 ? 14 : -14, speed: 0, zeit: null }));
  }

  get runde(): number {
    return Math.min(this.strecke.runden, Math.floor(this.geschafft / this.ringe.length) + 1);
  }

  get gesamt(): number {
    return this.weg.laenge * this.strecke.runden;
  }

  /** Nächster Kontrollpunkt. */
  get ziel(): Ring | null {
    return this.fertig ? null : this.ringe[this.geschafft % this.ringe.length]!;
  }

  get danach(): Ring | null {
    return this.geschafft + 1 < this.ringe.length * this.strecke.runden ? this.ringe[(this.geschafft + 1) % this.ringe.length]! : null;
  }

  /** Ist der nächste Kontrollpunkt die Ziellinie des ganzen Rennens? */
  get letzter(): boolean {
    return this.geschafft === this.ringe.length * this.strecke.runden - 1;
  }

  /** Zurückgelegter Weg der Spielfigur (px), gemessen am nächsten Kontrollpunkt. */
  fortschritt(v: Punkt): number {
    const n = this.ringe.length;
    const r = this.ringe[this.geschafft % n]!;
    return Math.floor(this.geschafft / n) * this.weg.laenge + r.s - Math.hypot(v.x - r.x, v.y - r.y);
  }

  schritt(dt: number, v: VehicleState): RennMeldung[] {
    if (this.fertig) return [];
    const out: RennMeldung[] = [];
    if (this.countdown > 0) {
      if (this.countdown === COUNTDOWN_S) out.push({ art: 'countdown', zahl: COUNTDOWN_S });
      const vorher = Math.ceil(this.countdown - 1e-9);
      this.countdown = Math.max(0, this.countdown - dt);
      const jetzt = Math.ceil(this.countdown - 1e-9);
      Object.assign(v, this.startPose, { speed: 0 });
      if (jetzt > 0 && jetzt < vorher) out.push({ art: 'countdown', zahl: jetzt });
      if (jetzt > 0) return out;
      this.countdown = 0;
      out.push({ art: 'los' });
      return out;
    }
    this.zeit += dt;
    this.takt += dt;
    this.windRuhe = Math.max(0, this.windRuhe - dt);
    this.platzRuhe = Math.max(0, this.platzRuhe - dt);
    const weg = this.fortschritt(v);
    for (const [i, g] of this.gegner.entries()) this.gegnerSchritt(g, i, dt, v, weg);

    const ring = this.ziel!;
    if (Math.hypot(v.x - ring.x, v.y - ring.y) <= ring.r) {
      this.geschafft++;
      if (this.geschafft >= this.ringe.length * this.strecke.runden) {
        this.fertig = true;
        this.platz = 1 + this.gegner.filter((g) => g.zeit !== null).length;
        out.push({ art: 'ziel', platz: this.platz, zeit: this.zeit, medaille: medailleZuPlatz(this.platz) });
        return out;
      }
      if (this.geschafft % this.ringe.length === 0) out.push({ art: 'runde', runde: this.runde });
    }

    this.schwung(dt, v, out);
    this.platz = 1 + this.gegner.filter((g) => g.s > this.fortschritt(v)).length;
    if (this.platz !== this.gemeldeterPlatz && this.platzRuhe === 0) {
      out.push({ art: 'platz', platz: this.platz, besser: this.platz < this.gemeldeterPlatz });
      this.gemeldeterPlatz = this.platz;
      this.platzRuhe = RUHE_S;
    }
    return out;
  }

  /** Turbofelder und Windschatten wirken nur vorwärts und nur auf das Tempo. */
  private schwung(dt: number, v: VehicleState, out: RennMeldung[]): void {
    const max = VEHICLE_PARAMS[v.kind].maxSpeed;
    const feld = this.turboFelder.findIndex((t) => Math.hypot(v.x - t.x, v.y - t.y) <= TURBO_RADIUS);
    if (feld >= 0 && feld !== this.turboAktiv && v.speed > 0) {
      v.speed = Math.max(v.speed, max * TURBO_FAKTOR);
      out.push({ art: 'turbo' });
    }
    this.turboAktiv = feld >= 0 ? feld : null;

    const c = Math.cos(v.heading);
    const s = Math.sin(v.heading);
    this.imWindschatten = v.speed > max * 0.6 && this.gegner.some((g) => {
      const p = this.weg.bei(g.s, g.seite);
      const vor = (p.x - v.x) * c + (p.y - v.y) * s;
      const quer = Math.abs((p.y - v.y) * c - (p.x - v.x) * s);
      return vor >= WIND_NAH && vor <= WIND_FERN && quer <= WIND_SEITE && Math.cos(p.heading - v.heading) > 0.9;
    });
    if (!this.imWindschatten) return;
    if (v.speed < max * WINDSCHATTEN_FAKTOR) v.speed = Math.min(max * WINDSCHATTEN_FAKTOR, v.speed + WIND_ZUG * dt);
    if (this.windRuhe === 0) out.push({ art: 'windschatten' });
    this.windRuhe = RUHE_S;
  }

  private gegnerSchritt(g: Gegner, i: number, dt: number, v: VehicleState, wegSpieler: number): void {
    // Tempo: Tagesform (leichte Schwankung), vor und in Kurven langsamer, mildes Gummiband zugunsten eines spannenden Rennens.
    const form = 1 + 0.03 * Math.sin(this.takt * 0.7 + i * 2.1);
    const band = 1 + grenze((wegSpieler - g.s) / 8000, -0.05, 0.04);
    const nah = grenze(1 - (this.weg.kurvenAbstand(g.s) - 40) / 90, 0, 1);
    let soll = g.tempo * form * band * (1 - (1 - KURVEN_TEMPO) * nah);
    let seite = g.spur;

    // Ausweichen: Fahrzeug der Spielfigur oder ein anderer Gegner dicht voraus in derselben Spur.
    const p = this.weg.bei(g.s, g.seite);
    const c = Math.cos(p.heading);
    const s = Math.sin(p.heading);
    const vor = (v.x - p.x) * c + (v.y - p.y) * s;
    const quer = (v.y - p.y) * c - (v.x - p.x) * s;
    if (vor > -30 && vor < 110 && Math.abs(quer) < 26) {
      const lage = g.seite + quer;
      seite = lage > 0 ? -MAX_SEITE : MAX_SEITE;
      if (vor > 0 && vor < 55 && Math.abs(quer) < 15) soll = Math.min(soll, Math.max(30, v.speed * 0.95));
    }
    for (const a of this.gegner) {
      if (a === g) continue;
      const d = a.s - g.s;
      if (d > 0 && d < 90 && Math.abs(a.seite - g.seite) < 24) {
        seite = a.seite > 0 ? -MAX_SEITE : MAX_SEITE;
        if (d < 50) soll = Math.min(soll, a.speed * 0.97);
      }
    }
    g.seite = naehern(g.seite, grenze(seite, -MAX_SEITE, MAX_SEITE), 45 * dt);
    g.speed = naehern(g.speed, soll, (soll < g.speed ? 260 : GEGNER_BESCHLEUNIGUNG) * dt);
    g.s += g.speed * dt;
    if (g.zeit === null && g.s >= this.gesamt) g.zeit = this.zeit;
  }
}

const ort = (p: Wegpunkt): Punkt => ({ x: p.x, y: p.y });
