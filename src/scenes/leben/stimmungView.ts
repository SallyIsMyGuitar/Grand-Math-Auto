/**
 * IM-3 – Stimmungsbilder Achsenburgs und Wurzelburgs (leben/stimmung.ts): Lichterketten, fallendes Laub, Nebelschwaden,
 * Segel- und Ruderboote, Möwen, Badezone und Lesekörbe. Canvas-Bilder und Graphics, nur Palette v2, keine Asset-Dateien.
 */
import type Phaser from 'phaser';
import { MOEWEN, moewe, ruderboot } from '../../leben/fluss';
import { blaetter, segelboot, STIMMUNG, type Stimmung } from '../../leben/stimmung';
import type { Rect } from '../../world/types';
import { nurImAusschnitt } from '../sichtpruefung';
import { maleMoewe, maleRuderboot, rumpf, textur, zeichneBadezone, zeichneRiemen } from './flussView';

const S = 2;
type Ctx = CanvasRenderingContext2D;
const WASSER_TIEFE = 1.4;
/** Über Figuren und Fahrzeugen, unter Vögeln (12). */
const HOCH_TIEFE = 9;
/** Bogenabschnitte je Kabelbild. */
const KABEL_STUECK = 2;
const LAUB_FARBEN = [0xf8b425, 0xea6634, 0xa87c4e, 0xdc3132] as const;
const LAMPEN = ['#f8b425', '#dc3132', '#fbf3de', '#3bbfd6'] as const;
const lampe = (farbe: number, an: boolean): string => `gma-lampe-${farbe}-${an ? 'an' : 'aus'}`;
const schneidet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function maleSegelboot(c: Ctx, segel: string): void {
  c.translate(0, 12);
  rumpf(c, 50, 17, 18, '#fbf3de', '#a87c4e');
  // Segel, vom Wind nach Norden gebläht
  c.beginPath();
  c.moveTo(-17, -1);
  c.quadraticCurveTo(-4, -26, 13, -1);
  c.closePath();
  c.fillStyle = segel;
  c.fill();
  c.strokeStyle = '#2e2c36';
  c.lineWidth = 1.4;
  c.stroke();
  c.beginPath();
  c.moveTo(-3, -13);
  c.lineTo(-3, -1);
  c.strokeStyle = 'rgba(46,44,54,0.4)';
  c.lineWidth = 1;
  c.stroke();
}

function maleNebel(c: Ctx): void {
  c.scale(1, 0.42);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 118);
  g.addColorStop(0, 'rgba(251,243,222,0.42)');
  g.addColorStop(0.55, 'rgba(251,243,222,0.2)');
  g.addColorStop(1, 'rgba(251,243,222,0)');
  c.fillStyle = g;
  c.fillRect(-120, -120, 240, 240);
}

function maleKorb(c: Ctx): void {
  c.beginPath();
  c.ellipse(1, 2, 8, 5.5, 0, 0, Math.PI * 2);
  c.fillStyle = 'rgba(22,20,27,0.25)';
  c.fill();
  c.beginPath();
  c.ellipse(0, 0, 7.5, 5.5, 0, 0, Math.PI * 2);
  c.fillStyle = '#a87c4e';
  c.fill();
  c.strokeStyle = '#2e2c36';
  c.lineWidth = 1;
  c.stroke();
  for (const [x, y] of [[-3.5, 0.5], [0, -1.5], [3.5, 0.5], [-1.5, 2], [2, 2.2], [-1, 0]] as const) {
    c.beginPath();
    c.arc(x, y, 1.9, 0, Math.PI * 2);
    c.fillStyle = '#8e5cc4';
    c.fill();
  }
}

function maleLampe(c: Ctx, farbe: string, an: boolean): void {
  const punkt = (r: number, fuell: string, deckkraft: number): void => {
    c.globalAlpha = deckkraft;
    c.fillStyle = fuell;
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fill();
  };
  if (an) punkt(6, farbe, 0.28);
  punkt(3.2, '#2e2c36', 1);
  punkt(2.3, farbe, an ? 1 : 0.45);
}

export class StimmungView {
  private readonly st: Stimmung | undefined;
  /** Lampen als Bilder: Hunderte Vektorkreise kosteten am Festplatz den größten Teil der Rechenzeit je Bild. */
  private readonly lampen: { img: Phaser.GameObjects.Image; i: number }[] = [];
  private readonly laub: Phaser.GameObjects.Graphics;
  private readonly wasser: Phaser.GameObjects.Graphics;
  private readonly ruder: Phaser.GameObjects.Image[] = [];
  private readonly segel: Phaser.GameObjects.Image[] = [];
  private readonly moewen: Phaser.GameObjects.Image[] = [];
  private readonly nebel: { img: Phaser.GameObjects.Image; gebiet: Rect; i: number }[] = [];
  private takt = -1;
  private readonly ruhig = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(scene: Phaser.Scene, welt: string) {
    const st = (this.st = STIMMUNG[welt]);
    this.laub = scene.add.graphics().setDepth(HOCH_TIEFE);
    this.wasser = scene.add.graphics().setDepth(WASSER_TIEFE + 0.1);
    if (!st) return;
    const bild = (key: string, w: number, h: number, tiefe: number, male: (c: Ctx) => void): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, textur(scene, key, w, h, male)).setScale(1 / S).setDepth(tiefe);
    for (const [x, y] of st.koerbe) bild('gma-lesekorb', 20, 16, 1, maleKorb).setPosition(x, y);
    if (st.ruderSee) for (const [i, f] of ['#dc3132', '#3a70c2'].entries()) this.ruder.push(bild(`gma-ruderboot-${i}`, 44, 20, WASSER_TIEFE, (c) => maleRuderboot(c, f)));
    if (st.segel) for (const [i, f] of ['#fbf3de', '#ea6634', '#8e5cc4'].entries()) this.segel.push(bild(`gma-segelboot-${i}`, 56, 46, WASSER_TIEFE, (c) => maleSegelboot(c, f)));
    if (st.moewen) {
      textur(scene, 'gma-moewe-1', 24, 24, (c) => maleMoewe(c, false));
      for (let i = 0; i < MOEWEN; i++) this.moewen.push(bild('gma-moewe-0', 24, 24, 12, (c) => maleMoewe(c, true)).setScale(1.25 / S));
    }
    for (const gebiet of st.nebel) for (let i = 0; i < 4; i++) this.nebel.push({ gebiet, i, img: bild('gma-nebel', 240, 104, HOCH_TIEFE + 0.5, maleNebel) });
    LAMPEN.forEach((farbe, i) => {
      for (const an of [true, false]) textur(scene, lampe(i, an), 14, 14, (c) => maleLampe(c, farbe, an));
    });
    st.lichterketten.forEach((kette, nr) => {
      const p = this.bogen(kette, 14);
      // Kabel als kurze Bilder: Vektorlinien zerlegt Phaser in jedem Bild neu, ein einziges großes Bild wäre fast leer.
      for (let von = 0; von < p.length - 1; von += KABEL_STUECK) {
        const q = p.slice(von, von + KABEL_STUECK + 1);
        const [xs, ys] = [q.map((e) => e.x), q.map((e) => e.y)];
        const [x, y] = [Math.min(...xs), Math.min(...ys)];
        const [w, h] = [Math.max(...xs) - x, Math.max(...ys) - y];
        const [mx, my] = [x + w / 2, y + h / 2];
        const kabel = bild(`gma-kabel-${welt}-${nr}-${von}`, w + 4, h + 4, HOCH_TIEFE, (c) => {
          c.beginPath();
          for (const e of q) c.lineTo(e.x - mx, e.y - my);
          c.strokeStyle = 'rgba(46,44,54,0.85)';
          c.lineWidth = 1.4;
          c.stroke();
        });
        nurImAusschnitt(kabel.setPosition(mx, my), { x: -w / 2, y: -h / 2, w, h });
      }
      this.bogen(kette, 20).forEach((q, i) => {
        const img = scene.add.image(q.x, q.y + 3, lampe(i % LAMPEN.length, true)).setScale(1 / S).setDepth(HOCH_TIEFE + 0.1);
        this.lampen.push({ i, img: nurImAusschnitt(img, { x: -7, y: -7, w: 14, h: 14 }) });
      });
    });
  }

  /** Durchhängende Kette als Punktfolge mit Abstand von rund `abstand` px. */
  private bogen([[x0, y0], [x1, y1]]: Stimmung['lichterketten'][number], abstand: number): { x: number; y: number }[] {
    const n = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / abstand));
    return Array.from({ length: n + 1 }, (_, i) => ({ x: x0 + ((x1 - x0) * i) / n, y: y0 + ((y1 - y0) * i) / n + Math.sin((i / n) * Math.PI) * 14 }));
  }

  update(steps: number, sicht: Rect): void {
    const st = this.st;
    if (!st) return;
    const zeit = this.ruhig ? 0 : steps;
    this.lampenSchalten(Math.floor(zeit / 50));
    const g = this.laub.clear();
    if (!this.ruhig) {
      for (const gebiet of st.laub) {
        if (!schneidet(gebiet, sicht)) continue;
        for (const b of blaetter(zeit, gebiet, sicht)) {
          const [c, s] = [Math.cos(b.drehung), Math.sin(b.drehung)];
          g.fillStyle(LAUB_FARBEN[b.farbe]!, b.deckkraft).fillTriangle(b.x + c * 4, b.y + s * 4, b.x - s * 2.4, b.y + c * 2.4, b.x + s * 2.4, b.y - c * 2.4);
          g.fillTriangle(b.x - c * 3, b.y - s * 3, b.x - s * 2.4, b.y + c * 2.4, b.x + s * 2.4, b.y - c * 2.4);
        }
      }
    }
    for (const { img, gebiet, i } of this.nebel) {
      const da = schneidet(gebiet, sicht);
      img.setVisible(da);
      if (!da) continue;
      const a = zeit / (900 + i * 170) + i * 1.7;
      img.setPosition(gebiet.x + gebiet.w * (0.5 + 0.36 * Math.sin(a)), gebiet.y + gebiet.h * (0.18 + i * 0.21)).setAlpha(0.7 + 0.3 * Math.sin(zeit / 240 + i * 2));
    }
    const w = this.wasser.clear();
    const see = st.ruderSee;
    if (see && schneidet(see, sicht)) {
      this.ruder.forEach((r, i) => {
        const p = ruderboot(zeit, i * 1.5, see);
        r.setPosition(p.x, p.y).setRotation(p.winkel);
        zeichneRiemen(w, p, zeit, i);
      });
    }
    const { segel } = st;
    // Boot und Kielwasser reichen höchstens 60 px über die Bahn hinaus.
    if (segel && schneidet({ x: segel.von - 60, y: Math.min(...segel.y) - 60, w: segel.bis - segel.von + 120, h: Math.max(...segel.y) - Math.min(...segel.y) + 120 }, sicht)) {
      this.segel.forEach((b, i) => {
        const p = segelboot(zeit, i, segel);
        b.setPosition(p.x, p.y).setFlipX(p.richtung < 0);
        for (let k = 1; k <= 3; k++) w.fillStyle(0xe8f6ff, 0.45 - k * 0.11).fillEllipse(p.x - p.richtung * (24 + k * 9), p.y + 12, 5, 6 + k * 3);
      });
    }
    if (st.badezone && schneidet({ x: st.badezone.x0 - 10, y: st.badezone.y - 100, w: st.badezone.x1 - st.badezone.x0 + 20, h: 110 }, sicht)) zeichneBadezone(w, st.badezone.x0, st.badezone.x1, st.badezone.y, -1, zeit);
    if (st.moewen) {
      this.moewen.forEach((m, i) => {
        const p = moewe(zeit, i, st.moewen!);
        const schlag = (zeit + i * 71) % 260 < 70 && Math.floor(zeit / 7) % 2 === 1;
        m.setPosition(p.x, p.y).setRotation(p.winkel).setTexture(schlag ? 'gma-moewe-1' : 'gma-moewe-0');
      });
    }
  }

  /** Lampen leuchten abwechselnd; getauscht wird nur beim Wechsel. */
  private lampenSchalten(takt: number): void {
    if (takt === this.takt) return;
    this.takt = takt;
    for (const { img, i } of this.lampen) img.setTexture(lampe(i % LAMPEN.length, (i + takt) % 3 !== 0));
  }
}
