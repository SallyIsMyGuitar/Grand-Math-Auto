import { createRandom, type RandomSource } from '../math/random';
import { circleOverlapsAny, segmentClear, type Colliders } from '../world/collision';
import type { Rect } from '../world/types';

/**
 * BE-1 – Tiere am Ortsrand: Kühe auf der Weide am Aussichtshügel, Schafe auf der Streuobstwiese, Enten auf dem Weiher und ein
 * Hund am Spielplatz. Jedes Tier bleibt in seinem Gebiet, grast bzw. ruht eine Weile und geht dann zu einem neuen Punkt. Schafe
 * und Enten weichen der Spielfigur aus, der Hund läuft ihr ein Stück entgegen. Tiere zählen nicht als Personen (W-E1).
 * Reine Logik ohne Phaser, deterministisch bei gleichem Seed.
 */

export type TierArt = 'kuh' | 'schaf' | 'ente' | 'hund' | 'reh';
/** IM-3: Festbesuch und Weinlese bewegen sich nach denselben Regeln wie die Tiere, werden aber getrennt geführt. */
/** AL-1: Statisten stehen fest an ihrem Platz und schauen in eine Richtung. */
export type WesenArt = TierArt | 'person' | 'statist';

interface ArtWerte {
  radius: number;
  tempo: number;
  /** Ruhezeit zwischen zwei Wegen (s), gleichverteilt. */
  ruhe: [number, number];
  /** Längster Weg zu einem neuen Punkt (px). */
  weg: number;
  /** Reaktion auf die Spielfigur: weichen, entgegenlaufen oder gleichgültig, mit Reichweite (px). */
  reaktion: 'weichen' | 'kommen' | 'keine';
  reichweite: number;
}

export const TIER_WERTE: Readonly<Record<WesenArt, ArtWerte>> = {
  kuh: { radius: 10, tempo: 14, ruhe: [5, 14], weg: 90, reaktion: 'keine', reichweite: 0 },
  schaf: { radius: 7, tempo: 22, ruhe: [3, 9], weg: 80, reaktion: 'weichen', reichweite: 46 },
  ente: { radius: 4, tempo: 16, ruhe: [2, 6], weg: 70, reaktion: 'weichen', reichweite: 60 },
  reh: { radius: 7, tempo: 34, ruhe: [4, 12], weg: 120, reaktion: 'weichen', reichweite: 120 },
  person: { radius: 7, tempo: 26, ruhe: [2, 9], weg: 170, reaktion: 'keine', reichweite: 0 },
  statist: { radius: 7, tempo: 0, ruhe: [0, 0], weg: 0, reaktion: 'keine', reichweite: 0 },
  hund: { radius: 5, tempo: 70, ruhe: [1, 4], weg: 160, reaktion: 'kommen', reichweite: 150 },
};

export interface HerdenSpec {
  id: string;
  art: WesenArt;
  anzahl: number;
  gebiet: Rect;
  /** Namen der Tiere (für das Ansprechen); fehlt er, ist das Tier nicht ansprechbar. */
  namen?: readonly string[];
  /** Feste Blickrichtung (rad), für Statisten. */
  blick?: number;
}

export interface Tier {
  readonly id: string;
  readonly art: WesenArt;
  readonly name: string | null;
  readonly gebiet: Rect;
  x: number;
  y: number;
  facing: number;
  /** Feste Blickrichtung eines Statisten, zu der er nach einem Gespräch zurückkehrt. */
  readonly blick: number | null;
  moving: boolean;
  walked: number;
  ziel: { x: number; y: number } | null;
  ruhe: number;
  /** Restzeit nach dem Ansprechen (steht still und schaut zur Spielfigur). */
  talk: number;
}

interface Kreis {
  x: number;
  y: number;
  r: number;
}

export class TierSim {
  readonly tiere: Tier[] = [];
  private readonly rng: RandomSource;

  /** `kollision`: feste Hindernisse für Landtiere (Enten schwimmen im Wasser und prüfen nur ihr Gebiet). */
  constructor(herden: readonly HerdenSpec[], private readonly kollision: Colliders, seed = 'zahlenheim-tiere') {
    this.rng = createRandom(seed);
    for (const h of herden) {
      const w = TIER_WERTE[h.art];
      for (let i = 0; i < h.anzahl; i++) {
        const p = this.freierPunkt(h.art, h.gebiet, w.radius, null);
        this.tiere.push({
          id: `${h.id}-${i}`, art: h.art, name: h.namen?.[i] ?? null, gebiet: h.gebiet,
          x: p.x, y: p.y, facing: h.blick ?? this.zufall(0, 2 * Math.PI), moving: false, walked: 0, ziel: null,
          ruhe: this.zufall(0, w.ruhe[1]), talk: 0, blick: h.blick ?? null,
        });
      }
    }
  }

  private zufall(a: number, b: number): number {
    return a + (this.rng.int(0, 100000) / 100000) * (b - a);
  }

  private frei(art: WesenArt, x: number, y: number, r: number): boolean {
    return art === 'ente' || !circleOverlapsAny(x, y, r + 1, this.kollision);
  }

  private wegFrei(art: WesenArt, a: { x: number; y: number }, b: { x: number; y: number }, r: number): boolean {
    return art === 'ente' || segmentClear(a, b, r + 1, this.kollision);
  }

  /** Zufälliger freier Punkt im Gebiet, auf Wunsch höchstens `weg` von `von` entfernt und direkt erreichbar. */
  private freierPunkt(art: WesenArt, g: Rect, r: number, von: { x: number; y: number; weg: number } | null): { x: number; y: number } {
    for (let versuch = 0; versuch < 40; versuch++) {
      let x: number;
      let y: number;
      if (von) {
        const a = this.zufall(0, 2 * Math.PI);
        const d = this.zufall(von.weg * 0.3, von.weg);
        x = von.x + Math.cos(a) * d;
        y = von.y + Math.sin(a) * d;
      } else {
        x = this.zufall(g.x + r, g.x + g.w - r);
        y = this.zufall(g.y + r, g.y + g.h - r);
      }
      if (x < g.x + r || x > g.x + g.w - r || y < g.y + r || y > g.y + g.h - r) continue;
      if (!this.frei(art, x, y, r)) continue;
      if (von && !this.wegFrei(art, von, { x, y }, r)) continue;
      return { x, y };
    }
    return von ? { x: von.x, y: von.y } : { x: g.x + g.w / 2, y: g.y + g.h / 2 };
  }

  kreise(): Kreis[] {
    return this.tiere.filter((t) => t.art !== 'ente').map((t) => ({ x: t.x, y: t.y, r: TIER_WERTE[t.art].radius }));
  }

  rechtecke(): Rect[] {
    return this.kreise().map((k) => ({ x: k.x - k.r, y: k.y - k.r, w: 2 * k.r, h: 2 * k.r }));
  }

  talkTo(id: string, x: number, y: number, seconds: number): void {
    const t = this.tiere.find((q) => q.id === id);
    if (!t) return;
    t.talk = seconds;
    t.moving = false;
    t.ziel = null;
    t.facing = Math.atan2(y - t.y, x - t.x);
  }

  step(dt: number, spieler: Kreis | null): void {
    for (const t of this.tiere) {
      if (t.art === 'statist') {
        if (t.talk > 0 && (t.talk = Math.max(0, t.talk - dt)) === 0 && t.blick !== null) t.facing = t.blick;
        continue;
      }
      const w = TIER_WERTE[t.art];
      const x0 = t.x;
      const y0 = t.y;
      if (t.talk > 0) {
        t.talk = Math.max(0, t.talk - dt);
        t.moving = false;
        continue;
      }
      let tempo = w.tempo;
      if (spieler && w.reaktion !== 'keine') {
        const dx = t.x - spieler.x;
        const dy = t.y - spieler.y;
        const d = Math.hypot(dx, dy);
        if (d < w.reichweite && d > 1e-6) {
          if (w.reaktion === 'weichen') {
            // Ein Stück vom Spieler weg (im Gebiet), etwas schneller.
            t.ziel = this.ausweichziel(t, dx / d, dy / d, w.radius);
            tempo = w.tempo * 2.2;
          } else if (d > spieler.r + w.radius + 14) {
            // Hund: zur Spielfigur laufen, kurz davor stehen bleiben.
            const halt = spieler.r + w.radius + 10;
            const z = { x: spieler.x + (dx / d) * halt, y: spieler.y + (dy / d) * halt };
            t.ziel = this.imGebiet(t.gebiet, z, w.radius);
          } else {
            t.ziel = null;
            t.ruhe = Math.max(t.ruhe, 0.5);
            t.facing = Math.atan2(-dy, -dx);
          }
        }
      }
      if (!t.ziel) {
        t.ruhe -= dt;
        if (t.ruhe <= 0) {
          t.ziel = this.freierPunkt(t.art, t.gebiet, w.radius, { x: t.x, y: t.y, weg: w.weg });
          t.ruhe = this.zufall(w.ruhe[0], w.ruhe[1]);
        }
      }
      if (t.ziel) {
        const dx = t.ziel.x - t.x;
        const dy = t.ziel.y - t.y;
        const d = Math.hypot(dx, dy);
        const s = Math.min(d, tempo * dt);
        if (d > 1e-6) {
          const nx = t.x + (dx / d) * s;
          const ny = t.y + (dy / d) * s;
          const blockiert = (spieler && Math.hypot(nx - spieler.x, ny - spieler.y) < spieler.r + w.radius) || !this.frei(t.art, nx, ny, w.radius);
          if (blockiert) t.ziel = null;
          else {
            t.x = nx;
            t.y = ny;
            t.facing = Math.atan2(dy, dx);
          }
        }
        if (t.ziel && d - s < 0.5) t.ziel = null;
      }
      const d = Math.hypot(t.x - x0, t.y - y0);
      t.moving = d > 1e-6;
      t.walked += d;
    }
  }

  private imGebiet(g: Rect, p: { x: number; y: number }, r: number): { x: number; y: number } {
    return { x: Math.min(g.x + g.w - r, Math.max(g.x + r, p.x)), y: Math.min(g.y + g.h - r, Math.max(g.y + r, p.y)) };
  }

  private ausweichziel(t: Tier, ux: number, uy: number, r: number): { x: number; y: number } | null {
    for (const drehung of [0, 0.6, -0.6, 1.2, -1.2]) {
      const c = Math.cos(drehung);
      const s = Math.sin(drehung);
      const z = this.imGebiet(t.gebiet, { x: t.x + (ux * c - uy * s) * 40, y: t.y + (ux * s + uy * c) * 40 }, r);
      if (Math.hypot(z.x - t.x, z.y - t.y) > 6 && this.frei(t.art, z.x, z.y, r) && this.wegFrei(t.art, t, z, r)) return z;
    }
    return null;
  }
}
