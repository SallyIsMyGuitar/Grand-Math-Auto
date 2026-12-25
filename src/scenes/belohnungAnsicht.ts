import Phaser from 'phaser';
import { HUETCHEN_RADIUS } from '../belohnung/katalog';
import type { BelohnungsLauf } from '../belohnung/motor';
import type { EigenerStand } from '../belohnung/steuerung';
import { BODEN_DEPTH, DUNKEL, HELL, ORANGE, type LaufAnsicht, type LaufAnsichten } from './belohnung/ansicht';
import { ACHSENBURG_ANSICHTEN } from './belohnung/achsenburg';
import { TERMSTADT_ANSICHTEN } from './belohnung/termstadt';
import { WURZELBURG_ANSICHTEN } from './belohnung/wurzelburg';

const EIGENE_ANSICHTEN: LaufAnsichten = { ...TERMSTADT_ANSICHTEN, ...ACHSENBURG_ANSICHTEN, ...WURZELBURG_ANSICHTEN };

// Belohnungsspiele in der Welt (BS-E1): Zielflagge an jedem Streckenposten (immer), während eines Laufs der nächste Ring
// (pulsierend) und der übernächste (blass), das Ziel kariert; im Parcours Hütchen, Parklücke und Haltelinie. Reine
// Darstellung; die Animation hängt nur von den Simulationsschritten ab. Neu gezeichnet wird nur bei einer Änderung.

const FLAGGE_DEPTH = 9;

function karoFlagge(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
  g.fillStyle(DUNKEL, 1).fillRect(x - 1, y - 30, 2, 30);
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 3; j++) g.fillStyle((i + j) % 2 ? DUNKEL : HELL, 1).fillRect(x + 1 + i * 4, y - 30 + j * 4, 4, 4);
  }
  g.lineStyle(1, DUNKEL, 1).strokeRect(x + 1, y - 30, 16, 12);
}

export class BelohnungsAnsicht {
  private readonly flaggen: Phaser.GameObjects.Graphics;
  private readonly boden: Phaser.GameObjects.Graphics;
  private schluessel = '';
  private eigene: { stand: EigenerStand; ansicht: LaufAnsicht | null } | null = null;

  constructor(private readonly scene: Phaser.Scene, posten: readonly { x: number; y: number }[]) {
    this.flaggen = scene.add.graphics().setDepth(FLAGGE_DEPTH);
    for (const p of posten) karoFlagge(this.flaggen, Math.round(p.x) + 8, Math.round(p.y) + 4);
    this.boden = scene.add.graphics().setDepth(BODEN_DEPTH);
  }

  update(steps: number, lauf: BelohnungsLauf | null, eigener: EigenerStand | null = null): void {
    if (this.eigene?.stand !== eigener) {
      this.eigene?.ansicht?.destroy();
      this.eigene = eigener ? { stand: eigener, ansicht: EIGENE_ANSICHTEN[eigener.spiel.id]?.(this.scene, eigener.lauf) ?? null } : null;
    }
    this.eigene?.ansicht?.update(steps);
    const puls = Math.floor(steps / 6) % 8;
    const key = lauf ? `${lauf.spiel.id}|${lauf.naechster}|${lauf.station}|${[...lauf.umgefallen].join(',')}|${puls}` : '-';
    if (key === this.schluessel) return;
    this.schluessel = key;
    const g = this.boden;
    g.clear();
    if (!lauf) return;
    const s: BelohnungsLauf['spiel'] = lauf.spiel;
    if (s.art === 'zeitfahren') {
      const n = s.ringe.length;
      for (let i = Math.min(n - 1, lauf.naechster + 1); i >= lauf.naechster; i--) {
        const r = s.ringe[i]!;
        const ziel = i === n - 1;
        const aktiv = i === lauf.naechster;
        const alpha = aktiv ? 1 : 0.35;
        g.lineStyle(aktiv ? 6 : 4, DUNKEL, alpha * 0.5).strokeCircle(r.x, r.y + 2, r.r);
        g.lineStyle(aktiv ? 5 : 3, ziel ? HELL : ORANGE, alpha).strokeCircle(r.x, r.y, r.r - (aktiv ? puls / 2 : 0));
        if (ziel) {
          // Ziellinie kariert quer durch den Ring
          for (let k = -4; k < 4; k++) g.fillStyle(k % 2 ? DUNKEL : HELL, alpha).fillRect(r.x + k * (r.r / 4), r.y - 4, r.r / 4, 8);
        }
      }
      return;
    }
    // Parcours: Hütchen (umgefallen grau), Parklücke, Haltelinie, aktuelles Tor
    if (lauf.station === 'slalom') {
      const t = s.tore[lauf.naechster];
      if (t) g.lineStyle(4, ORANGE, 1).strokeCircle(t.x, t.y, t.r - puls / 3);
      const t2 = s.tore[lauf.naechster + 1];
      if (t2) g.lineStyle(3, ORANGE, 0.35).strokeCircle(t2.x, t2.y, t2.r);
    }
    const b = s.bucht;
    const buchtAktiv = lauf.station === 'parken';
    g.lineStyle(3, buchtAktiv ? ORANGE : HELL, buchtAktiv ? 1 : 0.7);
    g.strokeRect(b.x - b.breite / 2, b.y - b.tiefe / 2, b.breite, b.tiefe);
    if (buchtAktiv) g.fillStyle(ORANGE, 0.18 + puls / 60).fillRect(b.x - b.breite / 2, b.y - b.tiefe / 2, b.breite, b.tiefe);
    const l = s.linie;
    const linieAktiv = lauf.station === 'halten';
    g.fillStyle(HELL, linieAktiv ? 1 : 0.6).fillRect(l.x - 2, l.y1, 5, l.y2 - l.y1);
    if (linieAktiv) g.lineStyle(2, ORANGE, 1).strokeRect(l.x - 4 - puls / 2, l.y1 - 2, 9 + puls, l.y2 - l.y1 + 4);
    s.huetchen.forEach((h, i) => {
      if (lauf.umgefallen.has(i)) {
        g.fillStyle(0x8a8f94, 1).fillEllipse(h.x + 2, h.y + 2, HUETCHEN_RADIUS * 2.4, HUETCHEN_RADIUS * 1.2);
        return;
      }
      g.fillStyle(DUNKEL, 0.35).fillEllipse(h.x + 1, h.y + 3, HUETCHEN_RADIUS * 2.2, HUETCHEN_RADIUS);
      g.fillStyle(ORANGE, 1).fillTriangle(h.x - HUETCHEN_RADIUS, h.y + 3, h.x + HUETCHEN_RADIUS, h.y + 3, h.x, h.y - 9);
      g.fillStyle(HELL, 1).fillRect(h.x - 3, h.y - 3, 6, 2);
    });
  }

  destroy(): void {
    this.eigene?.ansicht?.destroy();
    this.eigene = null;
    this.flaggen.destroy();
    this.boden.destroy();
  }
}

