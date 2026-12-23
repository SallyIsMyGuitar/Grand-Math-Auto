import { COLORS } from '../config';
import { zeichneLehrkraftMarke } from './lehrkraftMarke';
import type { GameCore } from '../game/core';
import type { ZielQuelle } from '../missions/ziele';
import { KARTEN_KONTUR, ZIEL_FARBE, zeichneRoute, zeichneZiele } from './zielmarken';

const hex = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;

/**
 * Sichtbreite der Minimap in Weltpixeln (HUD-2): ein Ausschnitt um die Spielfigur statt der ganzen Karte, mindestens 1200 px,
 * bei großen Karten ein Drittel der Kartenbreite (Zahlenheim: rund 1700 von 5120 px), höchstens die ganze Karte.
 */
export function minimapSichtbreite(kartenbreite: number): number {
  return Math.min(kartenbreite, Math.max(1200, kartenbreite / 3));
}

/** Verschiebung des Ausschnitts: Spielfigur mittig, am Kartenrand angehalten; kleinere Karte als Ausschnitt: zentriert. */
export function minimapVersatz(mitte: number, ansicht: number, karte: number): number {
  if (karte <= ansicht) return (karte - ansicht) / 2;
  return Math.max(0, Math.min(karte - ansicht, mitte - ansicht / 2));
}

/**
 * Minimap (Canvas 2D): statische Karte einmal vorrendern, Figuren je Frame ergänzen. HUD-2: zeigt einen Ausschnitt um die
 * Spielfigur (Norden oben); Ziele außerhalb des Ausschnitts erscheinen als Pfeilmarke am Rand. Die aktuelle Abbildung Welt →
 * Leinwand steht für Tests und Hilfsmittel in `data-s`, `data-ox`, `data-oy` (Leinwandpixel = Weltpixel · s − Versatz).
 */
export class Minimap {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly background: HTMLCanvasElement;
  private scale = 1;
  private ox = 0;
  private oy = 0;
  private abbildung = '';
  /** ZW-E1: Route des Navis (Weltpunkte), leer ohne laufende Spezialmission. */
  route: readonly { x: number; y: number }[] = [];
  private bild = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly core: GameCore,
    /** S-E7: temporäre Zielmarken des laufenden Auftrags. */
    private readonly ziele: ZielQuelle | null = null,
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D nicht verfügbar');
    this.ctx = ctx;
    this.background = document.createElement('canvas');
    this.resize();
  }

  /** An CSS-Größe und Geräte-Pixelverhältnis anpassen und Hintergrund neu zeichnen. */
  resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = this.canvas.clientWidth || 168;
    const cssH = this.canvas.clientHeight || 126;
    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);
    const d = this.core.map.data;
    this.scale = this.canvas.width / minimapSichtbreite(d.width);
    this.background.width = Math.ceil(d.width * this.scale);
    this.background.height = Math.ceil(d.height * this.scale);
    this.drawBackground();
  }

  private drawBackground(): void {
    const ctx = this.background.getContext('2d');
    if (!ctx) return;
    const d = this.core.map.data;
    const s = this.scale;
    ctx.fillStyle = hex(COLORS.grass);
    ctx.fillRect(0, 0, this.background.width, this.background.height);
    ctx.fillStyle = hex(COLORS.road);
    for (const r of d.roads) ctx.fillRect(r.x * s, r.y * s, r.w * s, r.h * s);
    // BA-2: dunklere Dächer mit Kontur, damit sich Gebäude auch bei Rot-Grün-Schwäche von der Wiese abheben.
    ctx.fillStyle = hex(COLORS.roofDark);
    ctx.strokeStyle = KARTEN_KONTUR;
    ctx.lineWidth = 1;
    for (const b of d.buildings) {
      ctx.fillRect(b.x * s, b.y * s, b.w * s, b.h * s);
      ctx.strokeRect(b.x * s, b.y * s, b.w * s, b.h * s);
    }
    for (const o of d.obstacles) {
      ctx.fillStyle = hex(o.kind === 'water' ? COLORS.water : o.kind === 'tree' ? COLORS.tree : COLORS.hedge);
      ctx.fillRect(o.x * s, o.y * s, Math.max(o.w * s, 1), Math.max(o.h * s, 1));
    }
  }

  draw(): void {
    const ctx = this.ctx;
    const s = this.scale;
    const W = this.canvas.width;
    const H = this.canvas.height;
    const p = { ...this.core.overworldPosition(), facing: this.core.player.facing };
    this.ox = Math.round(minimapVersatz(p.x * s, W, this.background.width));
    this.oy = Math.round(minimapVersatz(p.y * s, H, this.background.height));
    const abbildung = `${s}|${this.ox}|${this.oy}`;
    if (abbildung !== this.abbildung) {
      this.abbildung = abbildung;
      this.canvas.dataset['s'] = String(s);
      this.canvas.dataset['ox'] = String(this.ox);
      this.canvas.dataset['oy'] = String(this.oy);
    }
    ctx.fillStyle = hex(COLORS.grassDark);
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(this.background, -this.ox, -this.oy);
    ctx.save();
    ctx.translate(-this.ox, -this.oy);
    const u = Math.max(2, W / 60);

    for (const v of this.core.vehicles) {
      ctx.fillStyle = hex(COLORS.vehicle);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1, u / 4);
      ctx.beginPath();
      ctx.rect(v.x * s - u, v.y * s - u, 2 * u, 2 * u);
      ctx.fill();
      ctx.stroke();
    }

    // Anbieter: Form unterscheidet die Art (Lehrkraft = Raute, Terminal = Dreieck), Farbe nur zusätzlich.
    ctx.lineWidth = Math.max(1, u / 4);
    ctx.strokeStyle = '#23272b';
    for (const pr of this.core.providers) {
      if (!this.core.isRevealed(pr)) continue; // unentdeckte Lehrkräfte erscheinen erst nach dem ersten Gespräch
      const cx = pr.x * s;
      const cy = pr.y * s;
      const r = u * 1.5;
      if (pr.kind === 'teacher') {
        // LK-2: gefundene Lehrkraft als große Raute mit Anfangsbuchstaben
        zeichneLehrkraftMarke(ctx, pr.id, cx, cy, u * 2.6);
        continue;
      }
      ctx.beginPath();
      ctx.fillStyle = hex(COLORS.terminal);
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r, cy + r);
      ctx.lineTo(cx - r, cy + r);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    zeichneRoute(ctx, this.route, s, u);
    // BS-E1: Streckenposten als kleine Zielflagge (Form: Fahnenmast mit Wimpel).
    for (const p of this.core.belohnungsPosten) {
      const x = p.x * s;
      const y = p.y * s;
      ctx.fillStyle = '#23272b';
      ctx.fillRect(x - u * 0.15, y - u * 2, Math.max(1, u * 0.3), u * 2.4);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#23272b';
      ctx.lineWidth = Math.max(1, u / 4);
      ctx.beginPath();
      ctx.rect(x, y - u * 2, u * 1.6, u * 1.1);
      ctx.fill();
      ctx.stroke();
    }


    // Im Innenraum (GB-1) zeigt die Minimap den Türpunkt des Gebäudes.
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#23272b';
    ctx.lineWidth = Math.max(1, u / 3);
    ctx.beginPath();
    ctx.arc(p.x * s, p.y * s, u * 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Blickrichtungsstrich (Form statt nur Farbe)
    ctx.beginPath();
    ctx.moveTo(p.x * s, p.y * s);
    ctx.lineTo(p.x * s + Math.cos(p.facing) * u * 2.4, p.y * s + Math.sin(p.facing) * u * 2.4);
    ctx.stroke();

    // ZW-E1: Zielmarken zuletzt (über Lehrkraftrauten und Spielfigur), leicht pulsierend (Bildzähler, keine Wanduhr).
    this.bild = (this.bild + 1) % 60;
    if (this.ziele) zeichneZiele(ctx, this.ziele.aktuell, s, u, Math.abs(Math.sin((this.bild / 60) * Math.PI)));
    ctx.restore();

    // HUD-2: Ziele außerhalb des Ausschnitts als Pfeil am Rand (Richtung von der Mitte zum Ziel).
    if (this.ziele) for (const z of this.ziele.aktuell) this.randmarke(z.x * s - this.ox, z.y * s - this.oy, u);

    ctx.strokeStyle = '#23272b';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, W - 2, H - 2);
  }

  /** Pfeilmarke am Rand für einen Punkt außerhalb der Leinwand (Leinwandkoordinaten); innerhalb: nichts. */
  private randmarke(x: number, y: number, u: number): void {
    const W = this.canvas.width;
    const H = this.canvas.height;
    const rand = u * 2.2;
    if (x >= rand && x <= W - rand && y >= rand && y <= H - rand) return;
    const cx = W / 2;
    const cy = H / 2;
    const dx = x - cx;
    const dy = y - cy;
    const k = Math.min((cx - rand) / Math.max(Math.abs(dx), 1e-6), (cy - rand) / Math.max(Math.abs(dy), 1e-6));
    const px = cx + dx * k;
    const py = cy + dy * k;
    const w = Math.atan2(dy, dx);
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(w);
    ctx.beginPath();
    ctx.moveTo(u * 1.8, 0);
    ctx.lineTo(-u * 1.2, -u * 1.4);
    ctx.lineTo(-u * 0.5, 0);
    ctx.lineTo(-u * 1.2, u * 1.4);
    ctx.closePath();
    ctx.fillStyle = ZIEL_FARBE;
    ctx.strokeStyle = '#23272b';
    ctx.lineWidth = Math.max(1, u / 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
