/** WL-4 – Bewegtes in Schlucht, Steinbruch und Windpark: Wasserfall, Lorenbahn, Baggerarm, Drachen. */
import { pendel } from '../../../leben/wurzelburg';
import { balken, F, kreis, KONTUR, linie, OHNE, vieleck, wurf, type Ctx } from '../../chunks/kulissen/pinsel';
import { TIEFE, type Szene } from './buehne';

function maleLore(c: Ctx): void {
  for (const x of [-9, 9]) kreis(c, x, 9, 3.6, F.N3, KONTUR, 1.2);
  vieleck(c, [[-17, -7], [17, -7], [13, 7], [-13, 7]], F.R3, KONTUR, 1.6);
  for (let i = 0; i < 5; i++) kreis(c, -11 + i * 5.5, -8 - wurf(i) * 3, 4, i % 2 ? F.S3 : F.N5, KONTUR, 1);
  linie(c, -14, 0, 14, 0, F.R1, 1.6);
}

function maleArm(c: Ctx): void {
  // Drehpunkt in der Bildmitte, Ausleger nach oben
  balken(c, 0, 0, 0, -46, F.A1, 8);
  balken(c, 0, -44, 8, -62, F.A6, 6);
  vieleck(c, [[0, -60], [18, -62], [15, -74], [5, -74]], F.N3, KONTUR, 1.5);
  for (const x of [6, 10, 14]) linie(c, x, -74, x, -78, F.N5, 2);
  kreis(c, 0, 0, 6, F.N3, KONTUR, 1.4);
}

function maleDrachen(farbe: string, hell: string) {
  return (c: Ctx): void => {
    vieleck(c, [[0, -17], [12, -3], [0, 17], [-12, -3]], farbe, KONTUR, 1.5);
    vieleck(c, [[0, -17], [12, -3], [0, -3]], hell, OHNE);
    vieleck(c, [[0, 17], [-12, -3], [0, -3]], hell, OHNE);
    linie(c, 0, -16, 0, 16, KONTUR, 1);
    linie(c, -11, -3, 11, -3, KONTUR, 1);
  };
}

/** Kind mit Drachen; Schnur und Schweif sind eine kleine Zeichnung. */
const drachen = (x: number, y: number, look: number, farbe: string, hell: string): Szene => ({
  rahmen: { x: x - 20, y: y - 190, w: 220, h: 215 },
  baue: (b) => {
    b.figur(look, x, y);
    const schatten = b.bild('drachenschatten', 26, 14, TIEFE.boden, (c) => {
      c.fillStyle = 'rgba(22,20,27,0.22)';
      c.beginPath();
      c.ellipse(0, 0, 11, 5, 0, 0, Math.PI * 2);
      c.fill();
    });
    const g = b.grafik(TIEFE.luft);
    const d = b.bild(`drachen-${farbe}`, 28, 38, TIEFE.luft, maleDrachen(farbe, hell));
    return (zeit) => {
      const z = zeit + x;
      const [dx, dy] = [x + 105 + Math.sin(z / 95) * 45, y - 125 + Math.sin(z / 61) * 28];
      d.setPosition(dx, dy).setRotation(0.35 + Math.sin(z / 40) * 0.2);
      schatten.setPosition(dx + 12, y + 8);
      g.clear().lineStyle(1, 0xfbf3de, 0.9).lineBetween(x + 6, y - 6, dx, dy);
      for (let i = 1; i <= 5; i++) g.fillStyle(i % 2 ? 0xf8b425 : 0xd9302f).fillCircle(dx - i * 5 + Math.sin(z / 9 + i) * 3, dy + 14 + i * 6, 2);
    };
  },
});

export const BRUCH: readonly Szene[] = [
  {
    // Wasserfall am Nordende der Schlucht
    rahmen: { x: 5930, y: 256, w: 76, h: 130 },
    baue: (b) => {
      b.bild('wasserfall', 68, 92, TIEFE.boden, (c) => {
        const g = c.createLinearGradient(0, -46, 0, 46);
        g.addColorStop(0, '#dff6f8');
        g.addColorStop(0.7, '#8fd6e2');
        g.addColorStop(1, 'rgba(143,214,226,0)');
        c.fillStyle = g;
        c.fillRect(-32, -46, 64, 92);
      }).setPosition(5968, 302);
      const g = b.grafik(TIEFE.boden + 0.1);
      return (zeit) => {
        g.clear();
        for (let i = 0; i < 14; i++) {
          const f = ((zeit + i * 31) % 50) / 50;
          g.fillStyle(0xffffff, 0.75 * (1 - f * 0.6)).fillRect(5939 + ((i * 23) % 58), 256 + f * 72, 2.4, 14);
        }
        for (let i = 0; i < 9; i++) {
          const f = ((zeit + i * 17) % 70) / 70;
          g.fillStyle(0xffffff, 0.55 * (1 - f)).fillCircle(5942 + i * 6.5, 340 + f * 16 - Math.sin(f * 3) * 9, 3 + f * 5);
        }
      };
    },
  },
  {
    // Zwei beladene Loren pendeln auf dem Gleis vor der Abbauwand
    rahmen: { x: 6790, y: 410, w: 870, h: 60 },
    baue: (b) => {
      const loren = [0, 1].map(() => b.bild('lore', 40, 32, TIEFE.sockel, maleLore));
      return (zeit) => {
        const x = 6830 + pendel(zeit, 750, 60 * 34, 0.12);
        loren.forEach((l, i) => l.setPosition(x + i * 42, 440 + Math.abs(Math.sin((x + i * 20) / 19)) * -0.8));
      };
    },
  },
  {
    // Baggerarm schwenkt, am Umkehrpunkt fällt Schutt
    rahmen: { x: 7030, y: 520, w: 190, h: 170 },
    baue: (b) => {
      const arm = b.bild('baggerarm', 60, 160, TIEFE.hoch, maleArm).setPosition(7121, 634);
      const g = b.grafik(TIEFE.hoch);
      return (zeit) => {
        const w = -0.25 + Math.sin(zeit / 95) * 0.75;
        arm.setRotation(w);
        g.clear();
        const f = ((zeit / 95 - Math.PI / 2) % (2 * Math.PI)) / 0.55;
        const [sx, sy] = [7121 + Math.sin(0.6) * 70, 634 - Math.cos(0.6) * 70];
        if (f >= 0 && f < 1) for (let i = 0; i < 9; i++) g.fillStyle(i % 2 ? 0x8a7f78 : 0xb9ada3, 1 - f * 0.7).fillCircle(sx + (wurf(i) - 0.5) * 18, sy + f * 34 + wurf(i, 3) * 8, 2.2);
      };
    },
  },
  drachen(1900, 1640, 3, F.A2, F.A1),
  drachen(2330, 1440, 8, F.A4, F.W4),
  drachen(2250, 2360, 12, F.A5, F.A7),
];
