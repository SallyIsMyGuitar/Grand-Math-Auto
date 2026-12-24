/** WL-5 – Bewegtes am See: Ausflugsdampfer, Volleyball, Stehpaddeln, Tretboot. */
import { dampferLage, volleyball } from '../../../leben/wurzelburg';
import { balken, F, kasten, kreis, KONTUR, linie, OHNE, oval, person, vieleck, type Ctx } from '../../chunks/kulissen/pinsel';
import { TIEFE, type Szene } from './buehne';
import { maleRauch, rauchen } from './wald';

function maleDampfer(c: Ctx): void {
  oval(c, 0, 28, 94, 12, 'rgba(22,20,27,0.25)', OHNE);
  vieleck(c, [[-92, 2], [-84, 26], [74, 26], [96, 0]], F.N8, KONTUR, 2);
  vieleck(c, [[-86, 17], [-83, 26], [74, 26], [82, 17]], F.A2, KONTUR, 1.4);
  kasten(c, -72, -18, 128, 21, F.N8, 3, KONTUR, 1.7);
  for (let x = -66; x < 50; x += 15) kasten(c, x, -13, 10, 9, F.W3, 2, KONTUR, 1.1);
  kasten(c, -76, -22, 136, 6, F.E3, 2, KONTUR, 1.4);
  for (let i = 0; i < 6; i++) person(c, -62 + i * 15, -27, [F.A2, F.A4, F.A1, F.G3, F.A5, F.A6][i]!, i, 0.75);
  linie(c, -74, -23, 34, -23, F.N8, 2);
  kasten(c, 38, -40, 22, 20, F.N8, 3, KONTUR, 1.6);
  kasten(c, 48, -36, 11, 9, F.W3, 2, KONTUR, 1.1);
  kasten(c, 20, -52, 13, 32, F.R3, 2, KONTUR, 1.6);
  kasten(c, 20, -47, 13, 6, F.N8, 0, OHNE);
  balken(c, -86, 2, -86, -22, F.E2, 2);
  vieleck(c, [[-86, -22], [-102, -18], [-86, -13]], F.A1, KONTUR, 1.1);
}

function malePaddler(farbe: string, brett: string) {
  return (c: Ctx): void => {
    oval(c, 0, 12, 23, 5.5, 'rgba(22,20,27,0.22)', OHNE);
    oval(c, 0, 9, 22, 5, brett, KONTUR, 1.4);
    person(c, 0, 0, farbe, 1, 0.9);
    balken(c, 8, -12, 12, 13, F.E3, 2);
  };
}

const paddler = (x: number, y: number, weite: number, farbe: string, brett: string): Szene => ({
  rahmen: { x: x - weite - 30, y: y - 30, w: 2 * weite + 60, h: 60 },
  baue: (b) => {
    const p = b.bild(`sup-${brett}`, 50, 40, TIEFE.sockel, malePaddler(farbe, brett));
    const g = b.grafik(TIEFE.boden);
    return (zeit) => {
      const w = (zeit + x) / 420;
      const [px, links] = [x + Math.sin(w) * weite, Math.cos(w) < 0];
      const py = y + Math.sin(zeit / 40 + x) * 1.4;
      p.setPosition(px, py).setFlipX(links).setRotation(Math.sin(zeit / 26) * 0.04);
      g.clear().lineStyle(1.2, 0xc9edf0, 0.7).strokeEllipse(px + (links ? 14 : -14), py + 10, 44 + Math.sin(zeit / 20) * 4, 9);
    };
  },
});

export const SEE: readonly Szene[] = [
  {
    // Ausflugsdampfer vor dem östlichen Strandbad
    rahmen: { x: 4150, y: 5360, w: 1840, h: 170 },
    baue: (b) => {
      const g = b.grafik(TIEFE.boden);
      const schiff = b.bild('dampfer', 208, 110, TIEFE.sockel, maleDampfer);
      const wolken = Array.from({ length: 4 }, () => b.bild('rauch', 26, 26, TIEFE.hoch, maleRauch));
      return (zeit) => {
        const { x, nachOsten } = dampferLage(zeit);
        const y = 5482 + Math.sin(zeit / 60) * 1.5;
        const s = nachOsten ? 1 : -1;
        schiff.setPosition(x, y).setFlipX(!nachOsten);
        wolken.forEach((w, i) => rauchen(w, zeit + i * 60, x + s * 26, y - 54, 240));
        g.clear();
        for (let i = 0; i < 6; i++) {
          const f = ((zeit + i * 25) % 150) / 150;
          g.lineStyle(1.6, 0xe8f8fa, 0.7 * (1 - f)).strokeEllipse(x - s * (86 + f * 70), y + 26, 18 + f * 34, 5 + f * 8);
        }
      };
    },
  },
  {
    // Zwei gegen zwei am Netz
    rahmen: { x: 3850, y: 5080, w: 224, h: 152 },
    baue: (b) => {
      b.bild('volleynetz', 12, 126, TIEFE.hoch, (c) => {
        for (let y = -52; y < 50; y += 6) linie(c, -4, y, 4, y + 4, F.N8, 1);
        for (let y = -48; y < 54; y += 6) linie(c, 4, y - 4, -4, y, F.N8, 1);
        for (const x of [-4, 4]) linie(c, x, -54, x, 54, F.N8, 1.6);
        for (const y of [-56, 56]) kreis(c, 0, y, 4, F.A1, KONTUR, 1.4);
      }).setPosition(3962, 5170);
      const orte = [[3895, 5146], [3925, 5196], [4000, 5146], [4030, 5196]] as const;
      const leute = orte.map(([x, y], i) => b.figur([2, 9, 5, 13][i]!, x, y));
      const schatten = b.bild('ballschatten', 14, 8, TIEFE.boden, (c) => oval(c, 0, 0, 6, 3, 'rgba(22,20,27,0.3)', OHNE));
      const ball = b.bild('volleyball', 16, 16, TIEFE.hoch, (c) => {
        kreis(c, 0, 0, 6, F.N8, KONTUR, 1.4);
        linie(c, -5, -2, 5, 2, F.A4, 1.6);
        linie(c, -1, 5, 2, -5, F.A1, 1.6);
      });
      return (zeit) => {
        const v = volleyball(zeit, orte);
        ball.setPosition(v.x, v.y - 14 - v.hoehe).setRotation(zeit / 14);
        schatten.setPosition(v.x, v.y + 12);
        leute.forEach((f, i) => f?.setPosition(orte[i]![0], orte[i]![1] - (i === v.schlag ? Math.sin(v.sprung * Math.PI) * 8 : 0)));
      };
    },
  },
  paddler(2480, 5490, 170, F.A6, F.A1),
  paddler(2760, 5470, 120, F.G3, F.A7),
  paddler(3860, 5470, 90, F.A2, F.W4),
];
