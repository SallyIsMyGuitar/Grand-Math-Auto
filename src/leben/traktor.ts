import { TRAKTOR } from '../entities/vehicle';
import type { Rect } from '../world/types';

/**
 * BE-1 (Game Director 19.12.2026: „Dann muss sie aber etwas belebter sein. z. B. Traktor, der auf dem Feld fährt“):
 * Ein Traktor pflügt einen Acker in Nord-Süd-Bahnen. Am Bahnende wendet er in einem Halbkreis in die nächste Bahn; hinter
 * ihm bleiben Furchen. Ist der Acker fertig, steht er kurz, die Furchen verblassen und er beginnt von der anderen Seite neu.
 * Vor der Spielfigur und dem gesteuerten Fahrzeug hält er an. Reine Logik ohne Phaser, ohne Zufall.
 */

export const TRAKTOR_SPEED = 38;
/** Abstand der Pflugbahnen (px) und Abstand der äußeren Bahnen zum Ackerrand. */
export const PFLUG_BAHN = 24;
const RAND = 32;
/** Pause am Ende des Ackers (s) und Dauer, in der die alten Furchen verblassen (s). */
const ENDPAUSE = 6;
export const VERBLASSEN = 40;
/** Freiraum vor dem Traktor, in dem er für die Spielfigur anhält (px, ab Fahrzeugmitte). */
const HALTEABSTAND = TRAKTOR.length / 2 + 18;

export interface Furche {
  x: number;
  y0: number;
  y1: number;
}

interface Kreis {
  x: number;
  y: number;
  r: number;
}

export class FeldTraktor {
  x = 0;
  y = 0;
  heading = Math.PI / 2;
  /** Fertig gepflügte Bahnen des aktuellen Durchgangs. */
  readonly furchen: Furche[] = [];
  /** Furchen des vorigen Durchgangs, die gerade verblassen, mit Restanteil 0 … 1. */
  alteFurchen: Furche[] = [];
  alteDeckkraft = 0;
  /** Zähler, der sich bei jeder abgeschlossenen Bahn ändert (Darstellung zeichnet dann neu). */
  version = 0;
  wartet = false;
  private readonly bahnen: number[];
  private bahn = 0;
  private richtung: 1 | -1 = 1;
  /** Fortschritt: 'bahn' entlang der Bahn (s = Weg ab Bahnanfang), 'wende' im Halbkreis (s = Winkelweg), 'pause'. */
  private phase: 'bahn' | 'wende' | 'pause' = 'bahn';
  private s = 0;
  private pause = 0;
  private vonRechts = false;
  private readonly yOben: number;
  private readonly yUnten: number;

  constructor(readonly id: string, readonly acker: Rect) {
    this.yOben = acker.y + RAND;
    this.yUnten = acker.y + acker.h - RAND;
    const n = Math.floor((acker.w - 2 * RAND) / PFLUG_BAHN) + 1;
    this.bahnen = Array.from({ length: n }, (_, i) => acker.x + RAND + i * PFLUG_BAHN);
    this.setzeAufBahn();
  }

  /** Aktuelle Bahn als x-Wert (in Pflugreihenfolge). */
  private bahnX(i: number): number {
    return this.vonRechts ? this.bahnen[this.bahnen.length - 1 - i]! : this.bahnen[i]!;
  }

  private get laenge(): number {
    return this.yUnten - this.yOben;
  }

  private setzeAufBahn(): void {
    this.x = this.bahnX(this.bahn);
    this.y = this.richtung === 1 ? this.yOben + this.s : this.yUnten - this.s;
    this.heading = this.richtung === 1 ? Math.PI / 2 : -Math.PI / 2;
  }

  /** Teilfurche der laufenden Bahn (bis zum Traktorheck). */
  laufendeFurche(): Furche | null {
    if (this.phase !== 'bahn' || this.s <= 0) return null;
    const a = this.richtung === 1 ? this.yOben : this.yUnten - this.s;
    return { x: this.bahnX(this.bahn), y0: a, y1: a + this.s };
  }

  /** Punkt, den der Traktor als Nächstes überfährt (für das Anhalten). */
  private voraus(): { x: number; y: number } {
    return { x: this.x + Math.cos(this.heading) * HALTEABSTAND * 0.6, y: this.y + Math.sin(this.heading) * HALTEABSTAND * 0.6 };
  }

  private blockiert(hindernisse: readonly Kreis[]): boolean {
    const v = this.voraus();
    return hindernisse.some((h) => Math.hypot(h.x - v.x, h.y - v.y) < h.r + HALTEABSTAND * 0.55);
  }

  /** Körper für Spielfigur und Fußgänger: drei Kreise entlang der Längsachse. */
  kreise(): Kreis[] {
    const r = TRAKTOR.width / 2;
    const half = TRAKTOR.length / 2 - r;
    return [-half, 0, half].map((o) => ({ x: this.x + Math.cos(this.heading) * o, y: this.y + Math.sin(this.heading) * o, r }));
  }

  /** Weiche Sperre für das gesteuerte Fahrzeug (achsparallel; der Traktor fährt fast nur Nord-Süd). */
  rechteck(): Rect {
    const lx = Math.abs(Math.cos(this.heading)) * TRAKTOR.length + Math.abs(Math.sin(this.heading)) * TRAKTOR.width;
    const ly = Math.abs(Math.sin(this.heading)) * TRAKTOR.length + Math.abs(Math.cos(this.heading)) * TRAKTOR.width;
    return { x: this.x - lx / 2, y: this.y - ly / 2, w: lx, h: ly };
  }

  step(dt: number, hindernisse: readonly Kreis[]): void {
    if (this.alteDeckkraft > 0) {
      this.alteDeckkraft = Math.max(0, this.alteDeckkraft - dt / VERBLASSEN);
      if (this.alteDeckkraft === 0) this.alteFurchen = [];
    }
    if (this.phase === 'pause') {
      this.pause -= dt;
      this.wartet = false;
      if (this.pause > 0) return;
      this.neuerDurchgang();
      return;
    }
    if (this.blockiert(hindernisse)) {
      this.wartet = true;
      return;
    }
    this.wartet = false;
    let rest = TRAKTOR_SPEED * dt;
    while (rest > 1e-9) {
      if (this.phase === 'bahn') {
        const step = Math.min(rest, this.laenge - this.s);
        this.s += step;
        rest -= step;
        this.setzeAufBahn();
        if (this.s >= this.laenge - 1e-9 && this.bahnFertig()) return;
      } else {
        // Wende: Halbkreis mit Radius PFLUG_BAHN/2 zur nächsten Bahn.
        const r = PFLUG_BAHN / 2;
        const bogen = Math.PI * r;
        const step = Math.min(rest, bogen - this.s);
        this.s += step;
        rest -= step;
        const x0 = this.bahnX(this.bahn - 1);
        const seite = this.bahnX(this.bahn) > x0 ? 1 : -1;
        const d = -this.richtung; // Fahrtrichtung der fertigen Bahn (die neue ist bereits gesetzt)
        const cx = x0 + seite * r;
        const cy = d === 1 ? this.yUnten : this.yOben;
        const t0 = seite === 1 ? Math.PI : 0;
        const k = Math.cos(t0) * d;
        const t = t0 + k * (this.s / r);
        this.x = cx + Math.cos(t) * r;
        this.y = cy + Math.sin(t) * r;
        this.heading = Math.atan2(k * Math.cos(t), -k * Math.sin(t));
        if (this.s >= bogen - 1e-9) {
          this.phase = 'bahn';
          this.s = 0;
          this.setzeAufBahn();
        }
      }
    }
  }

  /** Schließt die Bahn ab; true, wenn der Acker fertig ist (Pause). */
  private bahnFertig(): boolean {
    const f = this.laufendeFurche();
    if (f) this.furchen.push(f);
    this.version++;
    if (this.bahn >= this.bahnen.length - 1) {
      this.phase = 'pause';
      this.pause = ENDPAUSE;
      return true;
    }
    this.bahn++;
    this.richtung = this.richtung === 1 ? -1 : 1;
    this.phase = 'wende';
    this.s = 0;
    return false;
  }

  /** Neuer Durchgang von der anderen Ackerseite; die bisherigen Furchen verblassen. */
  private neuerDurchgang(): void {
    this.alteFurchen = this.furchen.splice(0);
    this.alteDeckkraft = 1;
    this.version++;
    this.vonRechts = !this.vonRechts;
    this.bahn = 0;
    this.phase = 'bahn';
    this.s = 0;
    // Der Traktor steht am Ende der letzten Bahn, also auf der neuen ersten Bahn; er fährt in Gegenrichtung zurück.
    this.richtung = this.richtung === 1 ? -1 : 1;
    this.setzeAufBahn();
  }
}
