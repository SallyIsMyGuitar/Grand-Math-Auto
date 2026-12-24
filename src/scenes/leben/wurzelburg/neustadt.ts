/** WL-6 – Bewegtes in Neustadt und Höfen: Hühner, Tischtennis, Kästchenhüpfen, Trampoline in den Gärten. */
import type { WorldSpecV2 } from '../../../world/spec/types';
import { huhn, pingpong } from '../../../leben/wurzelburg';
import { F, kreis, KONTUR, linie, OHNE, oval, vieleck, type Ctx } from '../../chunks/kulissen/pinsel';
import { TIEFE, type Szene } from './buehne';

function maleHuhn(farbe: string) {
  return (c: Ctx): void => {
    oval(c, 0, 8, 7, 2.4, 'rgba(22,20,27,0.25)', OHNE);
    for (const x of [-2, 2]) linie(c, x, 4, x, 8, F.A6, 1.3);
    vieleck(c, [[-5, 0], [-11, -6], [-8, 2]], farbe, KONTUR, 1.1);
    oval(c, 0, 0, 7, 5, farbe, KONTUR, 1.2);
    kreis(c, 6, -5, 3.2, farbe, KONTUR, 1.1);
    kreis(c, 6, -9, 1.7, F.A2, OHNE);
    vieleck(c, [[9, -6], [12.5, -4.6], [9, -3.6]], F.A1, KONTUR, 0.7);
    kreis(c, 7, -5.6, 0.7, F.N1, OHNE);
  };
}

const tischtennis = (x: number, y: number, a: number, b2: number): Szene => ({
  rahmen: { x: x - 24, y: y - 24, w: 114, h: 80 },
  baue: (b) => {
    const [l, r] = [b.figur(a, x - 12, y + 14), b.figur(b2, x + 78, y + 14)];
    const ball = b.bild('ttball', 8, 8, TIEFE.sockel, (c) => kreis(c, 0, 0, 2.4, F.N8, KONTUR, 0.9));
    return (zeit) => {
      const p = pingpong(zeit);
      ball.setPosition(x + 2 + p.f * 62, y + 12 + p.seite * 8 - p.hoehe * 10);
      l?.setPosition(x - 12, y + 14 + p.seite * 5);
      r?.setPosition(x + 78, y + 14 + p.seite * 5);
    };
  },
});

export const NEUSTADT: readonly Szene[] = [
  {
    // Hühner auf dem Hof Knollinger
    rahmen: { x: 880, y: 3350, w: 260, h: 80 },
    baue: (b) => {
      const tiere = Array.from({ length: 7 }, (_, i) => b.bild(`huhn-${i % 3}`, 30, 26, TIEFE.sockel, maleHuhn([F.N8, F.E2, F.H1][i % 3]!)));
      return (zeit) => tiere.forEach((t, i) => {
        const h = huhn(zeit, i);
        t.setPosition(1010 + h.x * 110, 3390 + h.y * 26).setFlipX(h.links).setRotation((h.links ? -1 : 1) * h.picken * 0.6);
      });
    },
  },
  tischtennis(2980, 4180, 4, 11),
  tischtennis(3070, 4180, 7, 1),
  {
    // Kästchenhüpfen: Sprung für Sprung über die Quadratzahlen
    rahmen: { x: 2880, y: 4120, w: 60, h: 150 },
    baue: (b) => {
      const f = b.figur(6, 2909, 4260);
      return (zeit) => {
        const n = (zeit % 400) / 40;
        const s = Math.min(8, Math.floor(n));
        const t = n < 8 ? n - s : 0;
        f?.setPosition(2909, 4248 - (s + t) * 12.5 - Math.sin(t * Math.PI) * 9);
      };
    },
  },
];

/** Auf jedem zweiten Gartentrampolin springt ein Kind; die Orte kommen aus der Karte. */
export function trampoline(spec: WorldSpecV2): Szene[] {
  return (spec.decorations ?? []).filter((d) => d.motiv === 'trampolin').filter((_, i) => i % 2 === 0).map(({ rect: r }, i): Szene => ({
    rahmen: { x: r.x, y: r.y - 30, w: r.w, h: r.h + 30 },
    baue: (b) => {
      const [x, y] = [r.x + r.w / 2, r.y + r.h / 2];
      const f = b.figur((i * 5 + 2) % 16, x, y);
      return (zeit) => f?.setPosition(x, y - 4 - Math.abs(Math.sin(zeit / 20 + i)) * 20);
    },
  }));
}
