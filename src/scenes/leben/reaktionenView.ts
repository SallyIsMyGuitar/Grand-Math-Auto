/**
 * BE-3 – Reaktionen der Welt (übernimmt LW-4): Vogelschwärme, springende Fische, Glitzern auf dem Wasser, wehende Fahne am
 * Rathaus, schaukelnde Kinder auf den Spielplätzen und Schwimmerinnen und Schwimmer im Freibad. Alles programmgesteuert ohne
 * Asset-Dateien; Glitzern und Schwimmer hängen nur von den Simulationsschritten ab (kein Zufall in der Darstellung).
 */
import Phaser from 'phaser';
import type { FischSim, VogelSim } from '../../leben';
import { SPRUNG_DAUER } from '../../leben';
import { turmRechteck } from '../../world/spec/buildingPaint';
import type { WorldSpecV2 } from '../../world/spec/types';
import type { Rect } from '../../world/types';

const S = 4;
const VOGEL = 'gma-vogel';
const BODEN_TIEFE = 1.2;
const FIGUR_TIEFE = 4;
const LUFT_TIEFE = 12;

type Ctx = CanvasRenderingContext2D;

function ellipse(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string, rot = 0): void {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

/** Vogel 12 × 10: sitzend Seitenansicht nach rechts (Kopf oben bzw. pickend), fliegend Draufsicht nach rechts. */
function zeichneVogel(c: Ctx, bild: string): void {
  const koerper = '#7d6f63';
  if (bild.startsWith('sitz')) {
    ellipse(c, 6, 8.6, 3.4, 1, 'rgba(30,40,20,0.25)');
    ellipse(c, 5.6, 6.2, 3.3, 2.2, koerper);
    ellipse(c, 4.8, 6.6, 2, 1.3, '#5f544b');
    c.fillStyle = '#5f544b';
    c.beginPath();
    c.moveTo(2.6, 5.8);
    c.lineTo(0.6, 5);
    c.lineTo(2.6, 6.8);
    c.fill();
    const ky = bild === 'sitz1' ? 7.2 : 4.2;
    const kx = bild === 'sitz1' ? 8.8 : 8.2;
    ellipse(c, kx, ky, 1.7, 1.5, '#8f8174');
    c.fillStyle = '#e0a030';
    c.beginPath();
    c.moveTo(kx + 1.4, ky - 0.3);
    c.lineTo(kx + 2.8, ky + 0.3);
    c.lineTo(kx + 1.4, ky + 0.7);
    c.fill();
    ellipse(c, kx + 0.5, ky - 0.4, 0.35, 0.35, '#111');
    return;
  }
  const oben = bild === 'flug0';
  c.fillStyle = '#6b5f55';
  c.beginPath();
  c.moveTo(6, 5);
  c.quadraticCurveTo(4, oben ? 0.4 : 3, 2.5, oben ? 0.2 : 2.6);
  c.lineTo(5, 5);
  c.moveTo(6, 5);
  c.quadraticCurveTo(4, oben ? 9.6 : 7, 2.5, oben ? 9.8 : 7.4);
  c.lineTo(5, 5);
  c.fill();
  ellipse(c, 6, 5, 3.2, 1.4, '#7d6f63');
  ellipse(c, 9.2, 5, 1.3, 1.1, '#8f8174');
  c.fillStyle = '#5f544b';
  c.beginPath();
  c.moveTo(3, 5);
  c.lineTo(0.8, 3.8);
  c.lineTo(0.8, 6.2);
  c.fill();
}

function vogelTextur(scene: Phaser.Scene): void {
  if (scene.textures.exists(VOGEL)) return;
  const bilder = ['sitz0', 'sitz1', 'flug0', 'flug1'];
  const tex = scene.textures.createCanvas(VOGEL, 12 * S * bilder.length, 10 * S);
  if (!tex) return;
  const ctx = tex.getContext();
  bilder.forEach((b, i) => {
    ctx.save();
    ctx.translate(i * 12 * S, 0);
    ctx.scale(S, S);
    zeichneVogel(ctx, b);
    ctx.restore();
    tex.add(b, 0, i * 12 * S, 0, 12 * S, 10 * S);
  });
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
}

/** Pseudozufall 0 … 1 aus ganzen Zahlen (Glitzern, rein darstellend, reproduzierbar). */
function hash(a: number, b: number, c: number): number {
  let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const schneidet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export type KindFactory = (look: number) => Phaser.GameObjects.Image | Phaser.GameObjects.Graphics;

export class ReaktionenView {
  private readonly voegelBilder: Phaser.GameObjects.Image[][];
  private readonly schatten: Phaser.GameObjects.Graphics;
  private readonly wasserGfx: Phaser.GameObjects.Graphics;
  private readonly fischGfx: Phaser.GameObjects.Graphics;
  private readonly fahneGfx: Phaser.GameObjects.Graphics;
  private readonly schwimmGfx: Phaser.GameObjects.Graphics;
  private readonly gewaesser: Rect[];
  private readonly fahnen: { x: number; y: number }[];
  private readonly becken: Rect | null;
  private readonly kinder: { gfx: Phaser.GameObjects.Image | Phaser.GameObjects.Graphics; x: number; y: number; takt: number }[];
  private letzterGlitzer = -1;

  constructor(scene: Phaser.Scene, spec: WorldSpecV2, private readonly voegel: VogelSim, private readonly fische: FischSim | null, kind: KindFactory | null) {
    vogelTextur(scene);
    this.schatten = scene.add.graphics().setDepth(BODEN_TIEFE);
    this.voegelBilder = voegel.schwaerme.map((s) => s.voegel.map(() => scene.add.image(0, 0, VOGEL, 'sitz0').setScale(1.3 / S).setDepth(FIGUR_TIEFE)));
    this.wasserGfx = scene.add.graphics().setDepth(BODEN_TIEFE);
    this.fischGfx = scene.add.graphics().setDepth(BODEN_TIEFE + 0.1);
    this.schwimmGfx = scene.add.graphics().setDepth(BODEN_TIEFE + 0.1);
    this.fahneGfx = scene.add.graphics().setDepth(6);
    this.gewaesser = [
      ...(spec.terrain ?? []).filter((t) => t.kind === 'wasser').map((t) => t.rect),
      ...(spec.props ?? []).filter((p) => p.kind === 'water').map((p) => p.rect),
    ];
    this.becken = (spec.props ?? []).find((p) => p.id === 'freibad-becken')?.rect ?? null;
    this.fahnen = (spec.buildings ?? []).filter((b) => b.style?.features?.includes('fahne') && b.style.features.includes('turm')).map((b) => {
      const t = turmRechteck(b.rect);
      return { x: t.x + 2, y: t.y - 12 };
    });
    // Kinder auf den Schaukeln: zwei auf dem großen Spielplatz, eins am Vereinsheim (Sitze bei 28 % und 72 % der Breite).
    this.kinder = [];
    if (kind) {
      let n = 0;
      for (const d of (spec.decorations ?? []).filter((q) => q.kind === 'schaukel')) {
        const r = d.rect;
        const sitze = d.id.includes('verein') ? [0.72] : [0.28, 0.72];
        for (const f of sitze) {
          const g = kind(20 + n * 3);
          if (g instanceof Phaser.GameObjects.Image) g.setScale(g.scaleX * 0.8, g.scaleY * 0.8);
          g.setDepth(FIGUR_TIEFE + 0.1);
          this.kinder.push({ gfx: g, x: r.x + r.w * f, y: r.y + r.h / 2 + 2, takt: n * 37 });
          n++;
        }
      }
    }
  }

  update(steps: number, sicht: Rect): void {
    this.voegelZeichnen(steps);
    this.fischeZeichnen();
    if (Math.floor(steps / 6) !== this.letzterGlitzer) {
      this.letzterGlitzer = Math.floor(steps / 6);
      this.glitzern(sicht);
    }
    if (steps % 3 === 0) this.fahneZeichnen(steps);
    this.schwimmerZeichnen(steps, sicht);
    for (const k of this.kinder) {
      // Pendel quer zum Gestell: von oben gesehen vor und zurück.
      const y = k.y + 3 + Math.sin(((steps + k.takt) / 60) * Math.PI * 1.1) * 6;
      k.gfx.setPosition(Math.round(k.x * 4) / 4, Math.round(y * 4) / 4);
    }
  }

  private voegelZeichnen(steps: number): void {
    const g = this.schatten.clear();
    this.voegel.schwaerme.forEach((s, si) => {
      s.voegel.forEach((v, vi) => {
        const img = this.voegelBilder[si]![vi]!;
        img.setAlpha(s.sichtbar).setVisible(s.zustand !== 'weg');
        if (s.zustand === 'weg') return;
        if (v.h > 0.5) {
          const fl = Math.floor((steps + v.takt) / 4) % 2 === 0 ? 'flug0' : 'flug1';
          img.setFrame(fl).setRotation(v.facing).setFlipX(false).setPosition(v.x, v.y - v.h).setDepth(LUFT_TIEFE);
          g.fillStyle(0x1e2814, 0.18 * s.sichtbar).fillEllipse(v.x, v.y, 7, 3);
        } else {
          const pickt = Math.floor((steps + v.takt) / 20) % 4 === 0;
          img.setFrame(pickt ? 'sitz1' : 'sitz0').setRotation(0).setFlipX(Math.cos(v.facing) < 0).setPosition(Math.round(v.x * 4) / 4, Math.round(v.y * 4) / 4).setDepth(FIGUR_TIEFE);
        }
      });
    });
  }

  private fischeZeichnen(): void {
    const g = this.fischGfx.clear();
    for (const s of this.fische?.spruenge ?? []) {
      const f = s.t / SPRUNG_DAUER;
      // Zwei Wellenringe, die sich ausbreiten und verblassen.
      for (const verz of [0, 0.25]) {
        const q = f - verz;
        if (q <= 0) continue;
        g.lineStyle(1.2, 0xe8f6ff, Math.max(0, 0.8 * (1 - q))).strokeEllipse(s.x, s.y, 6 + q * 26, 3 + q * 13);
      }
      // Fisch im Bogen während der ersten 40 %.
      if (f < 0.4) {
        const p = f / 0.4;
        const dir = s.links ? -1 : 1;
        const fx = s.x + dir * (p - 0.5) * 16;
        const fy = s.y - Math.sin(p * Math.PI) * 12;
        g.fillStyle(0xd9a441, 1).fillEllipse(fx, fy, 7, 3);
        g.fillStyle(0xb5822c, 1).fillTriangle(fx - dir * 3, fy, fx - dir * 6, fy - 2, fx - dir * 6, fy + 2);
        g.fillStyle(0xe8f6ff, 0.8).fillCircle(s.x + dir * -6, s.y, 1.5).fillCircle(s.x + dir * 6, s.y, 1.2);
      }
    }
  }

  private glitzern(sicht: Rect): void {
    const g = this.wasserGfx.clear();
    const zelle = 22;
    const t = this.letzterGlitzer;
    for (const w of this.gewaesser) {
      if (!schneidet(w, sicht)) continue;
      const x0 = Math.max(w.x, sicht.x);
      const y0 = Math.max(w.y, sicht.y);
      const x1 = Math.min(w.x + w.w, sicht.x + sicht.w);
      const y1 = Math.min(w.y + w.h, sicht.y + sicht.h);
      for (let cx = Math.floor(x0 / zelle); cx * zelle < x1; cx++) {
        for (let cy = Math.floor(y0 / zelle); cy * zelle < y1; cy++) {
          // Ein Funkeln dauert drei Takte: aufblitzen, voll, verblassen.
          for (let k = 0; k < 3; k++) {
            if (hash(cx, cy, t - k) > 0.035) continue;
            const x = cx * zelle + hash(cx, cy, 7) * zelle;
            const y = cy * zelle + hash(cy, cx, 11) * zelle;
            if (x < w.x + 3 || x > w.x + w.w - 3 || y < w.y + 3 || y > w.y + w.h - 3) continue;
            const r = [1.6, 2.6, 1.4][k]!;
            const a = [0.7, 0.95, 0.45][k]!;
            g.fillStyle(0xffffff, a).fillRect(x - r, y - 0.4, 2 * r, 0.8).fillRect(x - 0.4, y - r, 0.8, 2 * r);
          }
        }
      }
    }
  }

  private fahneZeichnen(steps: number): void {
    const g = this.fahneGfx.clear();
    for (const f of this.fahnen) {
      g.fillStyle(0x6b6f74, 1).fillRect(f.x, f.y - 2, 2, 16);
      const pts: Phaser.Math.Vector2[] = [];
      const laenge = 15;
      const hoehe = 9;
      for (let i = 0; i <= 6; i++) {
        const u = i / 6;
        pts.push(new Phaser.Math.Vector2(f.x + 2 + u * laenge, f.y - 1 + Math.sin(u * 5 - steps / 7) * 1.6 * u));
      }
      for (let i = 6; i >= 0; i--) {
        const u = i / 6;
        pts.push(new Phaser.Math.Vector2(f.x + 2 + u * laenge, f.y - 1 + hoehe + Math.sin(u * 5 - steps / 7 + 0.4) * 1.6 * u));
      }
      g.fillStyle(0xc8453a, 1).fillPoints(pts, true);
      g.fillStyle(0xf2e3b3, 1).fillRect(f.x + 2, f.y + 2.5, 6, 2);
    }
  }

  /** Vier Schwimmerinnen und Schwimmer ziehen ihre Bahnen (Kopf mit Badekappe, Armzüge, Bugwelle). */
  private schwimmerZeichnen(steps: number, sicht: Rect): void {
    const g = this.schwimmGfx.clear();
    const b = this.becken;
    if (!b || !schneidet(b, sicht)) return;
    const bahnen = Math.max(2, Math.floor(b.h / 40));
    const kappen = [0xd94f5c, 0xf2c14e, 0x3d7dd8, 0xffffff];
    for (let i = 0; i < 4; i++) {
      const bahn = [0, 1, 3, 4][i]! % bahnen;
      const y = b.y + (b.h * (bahn + 0.5)) / bahnen;
      const tempo = 26 + i * 4;
      const weg = b.w - 40;
      const s = ((steps / 60) * tempo + i * 97) % (2 * weg);
      const hin = s < weg;
      const x = b.x + 20 + (hin ? s : 2 * weg - s);
      const dir = hin ? 1 : -1;
      g.fillStyle(0xe8f6ff, 0.55).fillEllipse(x - dir * 7, y, 12, 5);
      const arm = Math.sin((steps + i * 13) / 9);
      g.fillStyle(0xf1c7a5, 1).fillCircle(x + dir * 2, y + arm * 4, 1.6).fillCircle(x + dir * 2, y - arm * 4, 1.6);
      g.fillStyle(kappen[i]!, 1).fillCircle(x + dir * 3, y, 2.8);
    }
  }
}
