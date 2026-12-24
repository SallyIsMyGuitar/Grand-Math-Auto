/** WL-2 – Bewegte Altstadt: Brunnen, Straßenmusik, Wimpel über dem Markt, Wäscheleinen in den Gassen. */
import { BUNT, F, HAUT, kasten, KONTUR, kreis, linie, OHNE, oval, vieleck, type Ctx } from '../../chunks/kulissen/pinsel';
import { TIEFE, type Szene } from './buehne';
import { maleNote } from './kirmes';

/** Wasserspiel über einem Brunnen der Karte (52 px). */
export const brunnen = (x: number, y: number): Szene => ({
  rahmen: { x: x - 34, y: y - 44, w: 68, h: 78 },
  baue: (b) => {
    const g = b.grafik(TIEFE.sockel);
    return (zeit) => {
      g.clear();
      for (let k = 0; k < 2; k++) {
        const f = ((zeit + k * 45) % 90) / 90;
        g.lineStyle(1.4, 0xe8f6ff, 0.8 * (1 - f)).strokeEllipse(x, y + 1, 12 + f * 28, 9 + f * 24);
      }
      for (let i = 0; i < 8; i++) for (let k = 0; k < 3; k++) {
        const f = ((zeit + k * 14 + i * 5) % 42) / 42;
        const a = (i / 8) * 2 * Math.PI;
        g.fillStyle(k ? 0xc9edf0 : 0xffffff, 0.95 - f * 0.4).fillCircle(x + Math.cos(a) * f * 16, y - 6 + Math.sin(a) * f * 13 - Math.sin(f * Math.PI) * 17, 1.9);
      }
      g.fillStyle(0xffffff, 0.9).fillEllipse(x, y - 9 - Math.sin(zeit / 9), 5, 14);
    };
  },
});

/** Wimpelkette von A nach B; steht still und wird nur im Ausschnitt gezeichnet. */
export function wimpel(x0: number, y0: number, x1: number, y1: number, hang = 18): Szene {
  const ort = (t: number): [number, number] => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * hang];
  return {
    rahmen: { x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0), h: Math.abs(y1 - y0) + hang + 14 },
    baue: (b) => {
      const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 17);
      const w = Math.abs(x1 - x0) + 24;
      const h = Math.abs(y1 - y0) + hang + 32;
      const [mx, my] = [(x0 + x1) / 2, (y0 + y1 + hang) / 2];
      b.bild(`wimpel-${x0}-${y0}`, w, h, TIEFE.hoch, (c) => {
        c.translate(-mx, -my);
        for (let i = 0; i < n; i++) {
          const [[ax, ay], [bx, by]] = [ort(i / n), ort((i + 1) / n)];
          linie(c, ax, ay, bx, by, KONTUR, 1.2);
          const [px, py] = [(ax + bx) / 2, (ay + by) / 2];
          vieleck(c, [[px - 5.5, py], [px + 5.5, py], [px, py + 11]], [F.A2, F.N8, F.G3, F.A1, F.A4][i % 5]!, KONTUR, 1);
        }
      }).setPosition(mx, my);
      return () => undefined;
    },
  };
}

function maleWaesche(c: Ctx, art: number): void {
  linie(c, -44, -8, 44, -8, F.N8, 1.4);
  const farben = [BUNT[art % 8]!, F.N8, BUNT[(art + 3) % 8]!, F.W4, BUNT[(art + 5) % 8]!];
  farben.forEach((f, i) => {
    const x = -34 + i * 17;
    if ((i + art) % 3 === 0) vieleck(c, [[x - 6, -8], [x + 6, -8], [x + 9, -3], [x + 5, -2], [x + 5, 7], [x - 5, 7], [x - 5, -2], [x - 9, -3]], f, KONTUR, 1.1);
    else if ((i + art) % 3 === 1) kasten(c, x - 7, -8, 14, 17, f, 1, KONTUR, 1.1);
    else for (const dx of [-3.2, 3.2]) kasten(c, x + dx - 2.4, -8, 4.8, 12, f, 2, KONTUR, 1);
  });
}

const leine = (x: number, y: number, art: number): Szene => ({
  rahmen: { x: x - 46, y: y - 14, w: 92, h: 40 },
  baue: (b) => {
    b.bild(`waesche-${art}-schatten`, 92, 22, TIEFE.boden, (c) => {
      c.globalAlpha = 0.16;
      c.fillStyle = F.N0;
      c.fillRect(-42, -8, 84, 15);
    }).setPosition(x + 8, y + 26);
    const w = b.bild(`waesche-${art}`, 92, 26, TIEFE.hoch, (c) => maleWaesche(c, art)).setPosition(x, y).setOrigin(0.5, 0.2);
    return (zeit) => w.setScale(0.5, 0.5 * (1 + Math.sin(zeit / 38 + art * 2) * 0.07)).setRotation(Math.sin(zeit / 60 + art) * 0.015);
  },
});

function maleGitarre(c: Ctx): void {
  linie(c, 2, 0, 13, -7, KONTUR, 4.5);
  linie(c, 2, 0, 13, -7, F.E2, 2.4);
  oval(c, -1, 1, 6, 4.6, F.E3, KONTUR, 1.2, -0.5);
  kreis(c, -0.5, 0.8, 1.7, F.N1, OHNE);
  kreis(c, -6, 0, 2.2, HAUT[0], KONTUR, 0.8);
}

export const ALTSTADT: readonly Szene[] = [
  brunnen(4096, 3126),
  brunnen(1744, 5136),
  wimpel(3790, 3018, 4096, 2926),
  wimpel(4096, 2926, 4402, 3018),
  wimpel(3790, 3300, 3910, 3372, 12),
  ...[2300, 2660, 3080, 3450, 3640].flatMap((y, i) => [leine(3264, y, i % 4), leine(4896, y + (y === 3080 ? 160 : 60), (i + 2) % 4)]),
  {
    rahmen: { x: 4090, y: 3270, w: 90, h: 80 },
    baue: (b) => {
      b.figur(9, 4166, 3340);
      const gitarre = b.bild('gitarre', 32, 24, TIEFE.figur + 0.2, maleGitarre).setPosition(4166, 3338);
      const noten = Array.from({ length: 3 }, () => b.bild('note', 16, 20, TIEFE.hoch, maleNote));
      return (zeit) => {
        gitarre.setRotation(Math.sin(zeit / 11) * 0.05);
        noten.forEach((n, i) => {
          const f = ((zeit + i * 90) % 270) / 270;
          n.setPosition(4176 + f * 18 + Math.sin(f * 10) * 5, 3316 - f * 44).setAlpha(Math.min(1, f * 6, (1 - f) * 3));
        });
      };
    },
  },
];
