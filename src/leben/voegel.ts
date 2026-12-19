import { createRandom, type RandomSource } from '../math/random';
import type { Rect } from '../world/types';

/**
 * BE-3 – Vogelschwärme: Auf Plätzen und Wiesen sitzen kleine Schwärme und picken. Kommt die Spielfigur (zu Fuß oder im
 * Fahrzeug) näher als `AUFSCHRECKEN`, fliegt der ganze Schwarm auf und davon. Nach einer Weile landet er an einem anderen
 * Futterplatz. Keine Kollision, rein zur Belebung. Deterministisch bei gleichem Seed.
 */

export const AUFSCHRECKEN = 56;
const FLUG_TEMPO = 150;
/** Steigen (Weltpixel Höhe je s) und Flughöhe. */
const STEIGEN = 60;
const FLUGHOEHE = 44;
/** So lange fliegt ein aufgeschreckter Schwarm sichtbar davon (s). */
const WEGFLUG = 3;
/** Pause zwischen Wegflug und Landung (s), gleichverteilt. */
const PAUSE: [number, number] = [20, 40];
/** Anflugstrecke (px) und -dauer (s). */
const ANFLUG_WEG = 260;
const ANFLUG = 2.2;
const SCHWARM = 5;

export type VogelZustand = 'sitzt' | 'fliegt' | 'weg' | 'landet';

export interface Vogel {
  readonly id: string;
  x: number;
  y: number;
  /** Höhe über dem Boden (px); 0 im Sitzen. */
  h: number;
  facing: number;
  /** Phasenversatz für das Picken. */
  readonly takt: number;
}

export interface Schwarm {
  readonly id: string;
  zustand: VogelZustand;
  /** Index des aktuellen Futterplatzes. */
  platz: number;
  zeit: number;
  readonly voegel: Vogel[];
  /** Flugrichtung bzw. Landepunkte je Vogel. */
  ziele: { x: number; y: number; vx: number; vy: number }[];
  /** Deckkraft für Ein- und Ausblenden (0 … 1). */
  sichtbar: number;
}

export class VogelSim {
  readonly schwaerme: Schwarm[] = [];
  private readonly rng: RandomSource;
  private readonly belegt = new Set<number>();

  constructor(readonly plaetze: readonly Rect[], anzahl: number, seed = 'zahlenheim-voegel') {
    this.rng = createRandom(seed);
    for (let s = 0; s < anzahl && s < plaetze.length; s++) {
      const platz = s * Math.max(1, Math.floor(plaetze.length / anzahl));
      this.belegt.add(platz);
      const voegel: Vogel[] = [];
      const punkte = this.landepunkte(platz);
      for (let i = 0; i < SCHWARM; i++) voegel.push({ id: `vogel-${s}-${i}`, x: punkte[i]!.x, y: punkte[i]!.y, h: 0, facing: this.zufall(0, 2 * Math.PI), takt: this.rng.int(0, 600) });
      this.schwaerme.push({ id: `schwarm-${s}`, zustand: 'sitzt', platz, zeit: 0, voegel, ziele: [], sichtbar: 1 });
    }
  }

  private zufall(a: number, b: number): number {
    return a + (this.rng.int(0, 100000) / 100000) * (b - a);
  }

  /** Eng beieinander liegende Punkte um eine zufällige Mitte des Platzes. */
  private landepunkte(platz: number): { x: number; y: number }[] {
    const r = this.plaetze[platz]!;
    const m = 24;
    const cx = this.zufall(r.x + m, r.x + r.w - m);
    const cy = this.zufall(r.y + m, r.y + r.h - m);
    return Array.from({ length: SCHWARM }, () => ({
      x: Math.min(r.x + r.w - 4, Math.max(r.x + 4, cx + this.zufall(-18, 18))),
      y: Math.min(r.y + r.h - 4, Math.max(r.y + 4, cy + this.zufall(-14, 14))),
    }));
  }

  step(dt: number, stoerer: readonly { x: number; y: number }[]): void {
    for (const s of this.schwaerme) {
      s.zeit += dt;
      if (s.zustand === 'sitzt') {
        const nah = stoerer.some((p) => s.voegel.some((v) => Math.hypot(v.x - p.x, v.y - p.y) < AUFSCHRECKEN));
        if (nah) this.aufschrecken(s, stoerer);
        continue;
      }
      if (s.zustand === 'fliegt') {
        s.voegel.forEach((v, i) => {
          const z = s.ziele[i]!;
          v.x += z.vx * dt;
          v.y += z.vy * dt;
          v.h = Math.min(FLUGHOEHE, v.h + STEIGEN * dt);
        });
        s.sichtbar = Math.max(0, 1 - Math.max(0, s.zeit - (WEGFLUG - 1)));
        if (s.zeit >= WEGFLUG) {
          s.zustand = 'weg';
          s.zeit = 0;
          s.sichtbar = 0;
          this.belegt.delete(s.platz);
          s.ziele = [{ x: this.zufall(PAUSE[0], PAUSE[1]), y: 0, vx: 0, vy: 0 }];
        }
        continue;
      }
      if (s.zustand === 'weg') {
        if (s.zeit < s.ziele[0]!.x) continue;
        const frei = this.plaetze.map((_, i) => i).filter((i) => !this.belegt.has(i));
        // Nur Plätze ohne Spielfigur in der Nähe anfliegen.
        const ruhig = frei.filter((i) => !stoerer.some((p) => abstandZuRect(p, this.plaetze[i]!) < ANFLUG_WEG));
        if (ruhig.length === 0) continue;
        s.platz = this.rng.pick(ruhig);
        this.belegt.add(s.platz);
        const punkte = this.landepunkte(s.platz);
        const a = this.zufall(0, 2 * Math.PI);
        s.ziele = punkte.map((p) => ({ x: p.x, y: p.y, vx: Math.cos(a) * ANFLUG_WEG, vy: Math.sin(a) * ANFLUG_WEG }));
        s.voegel.forEach((v, i) => {
          const z = s.ziele[i]!;
          v.x = z.x + z.vx;
          v.y = z.y + z.vy;
          v.h = FLUGHOEHE;
          v.facing = Math.atan2(-z.vy, -z.vx);
        });
        s.zustand = 'landet';
        s.zeit = 0;
        continue;
      }
      // landet: linear zum Landepunkt, Höhe sinkt, Einblenden.
      const f = Math.min(1, s.zeit / ANFLUG);
      s.voegel.forEach((v, i) => {
        const z = s.ziele[i]!;
        v.x = z.x + z.vx * (1 - f);
        v.y = z.y + z.vy * (1 - f);
        v.h = FLUGHOEHE * (1 - f) * (1 - f);
      });
      s.sichtbar = Math.min(1, s.zeit / 0.8);
      if (f >= 1) {
        s.zustand = 'sitzt';
        s.zeit = 0;
        s.sichtbar = 1;
        for (const v of s.voegel) v.facing = this.zufall(0, 2 * Math.PI);
      }
    }
  }

  private aufschrecken(s: Schwarm, stoerer: readonly { x: number; y: number }[]): void {
    const cx = s.voegel.reduce((a, v) => a + v.x, 0) / s.voegel.length;
    const cy = s.voegel.reduce((a, v) => a + v.y, 0) / s.voegel.length;
    const p = stoerer.reduce((best, q) => (Math.hypot(q.x - cx, q.y - cy) < Math.hypot(best.x - cx, best.y - cy) ? q : best));
    const basis = Math.atan2(cy - p.y, cx - p.x);
    s.ziele = s.voegel.map((v) => {
      const a = basis + this.zufall(-0.6, 0.6);
      const tempo = FLUG_TEMPO * this.zufall(0.85, 1.15);
      v.facing = a;
      return { x: 0, y: 0, vx: Math.cos(a) * tempo, vy: Math.sin(a) * tempo };
    });
    s.zustand = 'fliegt';
    s.zeit = 0;
  }
}

function abstandZuRect(p: { x: number; y: number }, r: Rect): number {
  const dx = Math.max(r.x - p.x, 0, p.x - (r.x + r.w));
  const dy = Math.max(r.y - p.y, 0, p.y - (r.y + r.h));
  return Math.hypot(dx, dy);
}

/**
 * BE-3 – Fische springen im Weiher: in unregelmäßigen Abständen (3–8 s) an einer zufälligen Stelle ein Sprung mit Wellenringen.
 */
export const SPRUNG_DAUER = 1.4;

export class FischSim {
  readonly spruenge: { x: number; y: number; t: number; links: boolean }[] = [];
  private naechster: number;
  private readonly rng: RandomSource;

  constructor(readonly wasser: Rect, seed = 'zahlenheim-fische') {
    this.rng = createRandom(seed);
    this.naechster = 2;
  }

  step(dt: number): void {
    for (const s of this.spruenge) s.t += dt;
    while (this.spruenge.length > 0 && this.spruenge[0]!.t >= SPRUNG_DAUER) this.spruenge.shift();
    this.naechster -= dt;
    if (this.naechster > 0) return;
    const m = 24;
    const w = this.wasser;
    this.spruenge.push({ x: w.x + m + this.rng.int(0, Math.max(0, w.w - 2 * m)), y: w.y + m + this.rng.int(0, Math.max(0, w.h - 2 * m)), t: 0, links: this.rng.bool() });
    this.naechster = 3 + this.rng.int(0, 5000) / 1000;
  }
}
