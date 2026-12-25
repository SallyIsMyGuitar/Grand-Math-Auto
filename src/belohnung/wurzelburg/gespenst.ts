// „Fang Frau Schauder!“ (WR-2): Das Gespenst der Geisterbahn schwebt über ein Straßenraster davon und biegt an jeder Kreuzung
// neu ab. Wer mit dem Roller nah dranbleibt, füllt die Anzeige; voll heißt gefangen. Gewertet wird die Zeit. Harmlos und
// ohne Berührung. Reine Logik, die Zufallsquelle ist austauschbar.

import type { VehicleKind, VehicleState } from '../../entities/vehicle';
import type { Medaille } from '../../progress/belohnung';
import { medailleFuer, type Pose, type Punkt } from '../spielart';

export interface Verfolgung {
  readonly fahrzeug: VehicleKind;
  readonly start: Pose;
  /** Kreuzungen des Rasters und ihre Verbindungen (Index auf Index, beide Richtungen). */
  readonly knoten: readonly Punkt[];
  readonly kanten: readonly (readonly [number, number])[];
  /** Erste Kante des Gespensts: von, nach und bereits zurückgelegter Weg. */
  readonly beginn: { readonly von: number; readonly nach: number; readonly weg: number };
  readonly zeiten: readonly [gold: number, silber: number, bronze: number];
}

export type GespenstMeldung =
  | { readonly art: 'los' }
  | { readonly art: 'nah' }
  | { readonly art: 'weg' }
  | { readonly art: 'haken' }
  | { readonly art: 'ziel'; readonly zeit: number; readonly medaille: Medaille | null };

/** So nah (px) füllt sich die Anzeige; zweimal so schnell, wenn man ganz dicht dran ist. */
export const FANG_RADIUS = 150;
export const FANG_DICHT = 75;
/** Sekunden im Umkreis bis zum Fang. */
export const FANG_S = 12;
/** Außerhalb des Umkreises sinkt die Anzeige langsam. */
const VERLUST = 0.25;
const TEMPO = 186;
const TEMPO_ERSCHROCKEN = 235;
const TEMPO_WARTET = 80;
/** Nach dieser Zeit wird das Gespenst müde und bis auf 65 % langsamer; so fängt es am Ende jeder. */
const MUEDE_AB_S = 20;
const MUEDE_JE_S = 0.008;
const MUEDE_BIS = 0.65;
/** Schreck: kurzer Spurt, wenn man ganz dicht kommt, danach ist das Gespenst außer Atem. */
const SPURT_S = 1.6;
const ATEM_S = 4;
/** Zwischen diesen Abständen wird das Gespenst immer langsamer: Es wartet neckisch auf seine Verfolger. */
const WARTE_AB = 220;
const WARTE_GANZ = 520;

export class Gespensterjagd {
  zeit = 0;
  /** Füllung der Anzeige 0 … 1. */
  fang = 0;
  gestartet = false;
  fertig = false;
  nah = false;
  x: number;
  y: number;
  heading = 0;
  private von: number;
  private nach: number;
  private weg: number;
  private spurt = 0;
  private atem = 0;

  constructor(readonly jagd: Verfolgung, private readonly zufall: () => number) {
    ({ von: this.von, nach: this.nach, weg: this.weg } = jagd.beginn);
    const p = this.lage();
    this.x = p.x;
    this.y = p.y;
  }

  get spurtet(): boolean {
    return this.spurt > 0;
  }

  schritt(dt: number, v: VehicleState): GespenstMeldung[] {
    if (this.fertig) return [];
    const out: GespenstMeldung[] = [];
    if (!this.gestartet) {
      if (v.speed === 0) return out;
      this.gestartet = true;
      out.push({ art: 'los' });
    }
    this.zeit += dt;
    const d = Math.hypot(v.x - this.x, v.y - this.y);
    if (d < FANG_DICHT && this.spurt === 0 && this.atem === 0) {
      this.spurt = SPURT_S;
      this.atem = SPURT_S + ATEM_S;
      out.push({ art: 'haken' });
    }
    this.spurt = Math.max(0, this.spurt - dt);
    this.atem = Math.max(0, this.atem - dt);
    const warten = Math.max(0, Math.min(1, (d - WARTE_AB) / (WARTE_GANZ - WARTE_AB)));
    const muede = Math.max(MUEDE_BIS, 1 - MUEDE_JE_S * Math.max(0, this.zeit - MUEDE_AB_S));
    this.bewege((this.spurt > 0 ? TEMPO_ERSCHROCKEN : TEMPO + (TEMPO_WARTET - TEMPO) * warten) * muede * dt, v);

    const nah = Math.hypot(v.x - this.x, v.y - this.y) <= FANG_RADIUS;
    if (nah !== this.nah) {
      this.nah = nah;
      out.push({ art: nah ? 'nah' : 'weg' });
    }
    this.fang = Math.max(0, this.fang + (nah ? (d < FANG_DICHT ? 2 : 1) : -VERLUST) * (dt / FANG_S));
    if (this.fang >= 1) {
      this.fang = 1;
      this.fertig = true;
      out.push({ art: 'ziel', zeit: this.zeit, medaille: medailleFuer(this.jagd.zeiten, this.zeit) });
    }
    return out;
  }

  private lage(): Punkt {
    const a = this.jagd.knoten[this.von]!;
    const b = this.jagd.knoten[this.nach]!;
    this.heading = Math.atan2(b.y - a.y, b.x - a.x);
    return { x: a.x + Math.cos(this.heading) * this.weg, y: a.y + Math.sin(this.heading) * this.weg };
  }

  private bewege(ds: number, v: Punkt): void {
    this.weg += ds;
    const a = this.jagd.knoten[this.von]!;
    const b = this.jagd.knoten[this.nach]!;
    const laenge = Math.hypot(b.x - a.x, b.y - a.y);
    if (this.weg >= laenge) {
      const rest = this.weg - laenge;
      const woher = this.von;
      this.von = this.nach;
      this.nach = this.abbiegen(woher, v);
      this.weg = rest;
    }
    const p = this.lage();
    this.x = p.x;
    this.y = p.y;
  }

  /** Nie umkehren und möglichst nicht auf die Spielfigur zu; sonst zufällig. */
  private abbiegen(woher: number, v: Punkt): number {
    const hier = this.jagd.knoten[this.von]!;
    const nachbarn = this.jagd.kanten.flatMap(([a, b]) => (a === this.von ? [b] : b === this.von ? [a] : [])).filter((n) => n !== woher);
    const zu = Math.atan2(v.y - hier.y, v.x - hier.x);
    const frei = nachbarn.filter((n) => {
      const k = this.jagd.knoten[n]!;
      return Math.cos(Math.atan2(k.y - hier.y, k.x - hier.x) - zu) < 0.5;
    });
    const wahl = frei.length > 0 ? frei : nachbarn;
    return wahl[Math.min(wahl.length - 1, Math.floor(this.zufall() * wahl.length))]!;
  }
}
