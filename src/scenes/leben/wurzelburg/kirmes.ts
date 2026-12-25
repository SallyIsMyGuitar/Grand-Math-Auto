/** WL-1 – Bewegte Kirmes: Kettenkarussell, Autoscooter, Schiffschaukel, Entenangeln, Lukas, Gespenst, Tor und Luftballons. */
import { kettenkarussell, lukasHoehe, schiffsWinkel, SCOOTER, scooter } from '../../../leben/wurzelburg';
import { balken, BUNT, F, kasten, KONTUR, kreis, linie, OHNE, oval, person, schrift, vieleck, type Ctx } from '../../chunks/kulissen/pinsel';
import { TIEFE, type Szene } from './buehne';

function maleKettendach(c: Ctx): void {
  const r = 62;
  for (let i = 0; i < 24; i++) {
    const m = ((i + 0.5) / 12) * Math.PI;
    kreis(c, Math.cos(m) * r, Math.sin(m) * r, 8.4, i % 2 ? F.N8 : F.A2, KONTUR, 1.2);
  }
  for (let i = 0; i < 24; i++) {
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, r, (i / 12) * Math.PI, ((i + 1) / 12) * Math.PI);
    c.closePath();
    c.fillStyle = i % 2 ? F.N8 : F.A2;
    c.fill();
  }
  kreis(c, 0, 0, r, 'rgba(0,0,0,0)', KONTUR, 1.4);
  kreis(c, 0, 0, 40, 'rgba(0,0,0,0)', F.A1, 3);
  for (let i = 0; i < 12; i++) kreis(c, Math.cos((i / 6) * Math.PI) * 52, Math.sin((i / 6) * Math.PI) * 52, 2.6, F.A1, KONTUR, 0.8);
  kreis(c, 0, 0, 15, F.A1, KONTUR, 2);
  kreis(c, 0, 0, 6, F.A2, KONTUR, 1.2);
}

function maleSitz(c: Ctx, i: number): void {
  // Blick von oben, Fahrtrichtung nach unten (+y)
  kasten(c, -6, -5, 12, 10, BUNT[i % BUNT.length]!, 3, KONTUR, 1.3);
  kreis(c, 0, 0, 4.4, [F.H1, F.E4, F.N2, F.R2][i % 4]!, KONTUR, 1.1);
  for (const x of [-3, 3]) linie(c, x, 5, x, 10, F.B1, 2.6);
}

function maleScooter(c: Ctx, i: number): void {
  c.fillStyle = 'rgba(22,20,27,0.3)';
  c.beginPath();
  c.ellipse(2, 3, 18, 12, 0, 0, Math.PI * 2);
  c.fill();
  kasten(c, -18, -12, 36, 24, F.N2, 11, KONTUR, 1.5);
  kasten(c, -15, -9.5, 30, 19, BUNT[i % BUNT.length]!, 8, KONTUR, 1.2);
  kasten(c, 5, -6, 6, 12, F.W4, 2, KONTUR, 1);
  kreis(c, -3, 0, 5.2, [F.H1, F.E4, F.N2, F.R2][i % 4]!, KONTUR, 1.2);
  kreis(c, 14, 0, 1.8, F.A1, KONTUR, 0.8);
  linie(c, -13, 0, -17, 0, F.N6, 2);
}

function maleSchiff(c: Ctx): void {
  // Drehpunkt (0|0) oben, Rumpf darunter
  for (const s of [-1, 1]) balken(c, 0, 0, s * 34, 62, F.B3, 4);
  for (let i = 0; i < 6; i++) person(c, -40 + i * 16, 56, BUNT[i]!, i, 0.95);
  c.beginPath();
  c.moveTo(-70, 48);
  c.quadraticCurveTo(-56, 62, -46, 62);
  c.lineTo(46, 62);
  c.quadraticCurveTo(56, 62, 70, 48);
  c.quadraticCurveTo(62, 86, 40, 88);
  c.lineTo(-40, 88);
  c.quadraticCurveTo(-62, 86, -70, 48);
  c.closePath();
  c.fillStyle = F.E2;
  c.fill();
  c.strokeStyle = KONTUR;
  c.lineWidth = 1.8;
  c.stroke();
  linie(c, -58, 70, 58, 70, F.A1, 3);
  for (let x = -40; x <= 40; x += 16) kreis(c, x, 78, 3.2, F.W3, KONTUR, 1);
  kreis(c, 70, 47, 5, F.A1, KONTUR, 1.3);
  kreis(c, 0, 0, 7, F.A2, KONTUR, 1.6);
}

function maleEnte(c: Ctx, i: number): void {
  oval(c, 0, 1, 7, 5.4, F.A1, KONTUR, 1.2);
  kreis(c, 5, -3.5, 3.8, F.A1, KONTUR, 1.2);
  vieleck(c, [[8, -4.5], [12, -3], [8, -1.8]], F.R4, KONTUR, 0.8);
  kreis(c, 5.8, -4.4, 0.9, F.N1, OHNE);
  linie(c, -2, 0, 2, 2, F.A6, 1.4);
  linie(c, -1, -5, -1, -9, KONTUR, 1);
  kreis(c, -1, -10, 2, 'rgba(0,0,0,0)', [F.A2, F.A4, F.G3][i % 3], 1.3);
}

export function maleGespenst(c: Ctx): void {
  c.beginPath();
  c.moveTo(-14, 16);
  c.bezierCurveTo(-16, -22, 16, -22, 14, 16);
  c.quadraticCurveTo(10, 10, 7, 16);
  c.quadraticCurveTo(3.5, 10, 0, 16);
  c.quadraticCurveTo(-3.5, 10, -7, 16);
  c.quadraticCurveTo(-10, 10, -14, 16);
  c.closePath();
  c.fillStyle = F.N8;
  c.fill();
  c.strokeStyle = KONTUR;
  c.lineWidth = 1.6;
  c.stroke();
  for (const x of [-4.5, 4.5]) oval(c, x, -4, 2.2, 3, F.N1, OHNE);
  oval(c, 0, 4, 3, 3.6, F.A2, KONTUR, 1);
}

export function maleBallon(c: Ctx, farbe: string): void {
  linie(c, 0, 6, 0, 22, 'rgba(46,44,54,0.65)', 1);
  oval(c, 0, -3, 8, 9.6, farbe, KONTUR, 1.3);
  vieleck(c, [[-2, 6], [2, 6], [0, 8.8]], farbe, KONTUR, 0.9);
  oval(c, -3, -6, 1.8, 2.8, 'rgba(255,255,255,0.6)', OHNE, 0, 0.5);
}

function maleTorbogen(c: Ctx): void {
  c.beginPath();
  c.moveTo(-82, 24);
  c.quadraticCurveTo(0, -46, 82, 24);
  c.lineTo(82, 40);
  c.quadraticCurveTo(0, -10, -82, 40);
  c.closePath();
  c.fillStyle = F.E2;
  c.fill();
  c.strokeStyle = KONTUR;
  c.lineWidth = 2;
  c.stroke();
  kasten(c, -52, -22, 104, 28, F.A2, 6, KONTUR, 2);
  schrift(c, 'KIRMES', 0, -7.5, 19, F.A1, F.N1);
  for (let i = 0; i < 9; i++) for (const y of [-18.5, 2.5]) kreis(c, -46 + i * 11.5, y, 1.7, i % 2 ? F.N8 : F.A1, OHNE);
}

export const KIRMES: readonly Szene[] = [
  {
    rahmen: { x: 6440, y: 2490, w: 224, h: 224 },
    baue: (b) => {
      const [cx, cy, n] = [6552, 2604, 12];
      const ketten = b.grafik(TIEFE.sockel + 0.1);
      const sitze = Array.from({ length: n }, (_, i) => b.bild(`kettensitz-${i % 8}`, 20, 26, TIEFE.sockel + 0.2, (c) => maleSitz(c, i)));
      const dach = b.bild('kettendach', 146, 146, TIEFE.sockel + 0.3, maleKettendach).setPosition(cx, cy);
      return (zeit) => {
        const { winkel, schwung } = kettenkarussell(zeit);
        dach.setRotation(winkel);
        ketten.clear();
        sitze.forEach((s, i) => {
          const a = winkel + (i / n) * 2 * Math.PI;
          const q = a - schwung * 0.12;
          const r = 74 + schwung * 14;
          const [x, y] = [cx + Math.cos(q) * r, cy + Math.sin(q) * r];
          ketten.fillStyle(0x16141b, 0.18).fillEllipse(x + 6 + schwung * 5, y + 8 + schwung * 7, 14, 10);
          ketten.lineStyle(1.2, 0x2e2c36, 0.8).lineBetween(cx + Math.cos(a) * 56, cy + Math.sin(a) * 56, x, y);
          s.setPosition(x, y).setRotation(q);
        });
      };
    },
  },
  {
    rahmen: { x: 5990, y: 2838, w: 270, h: 180 },
    baue: (b) => {
      const wagen = Array.from({ length: SCOOTER }, (_, i) => b.bild(`scooter-${i}`, 44, 34, TIEFE.sockel, (c) => maleScooter(c, i)));
      const funken = b.grafik(TIEFE.sockel + 0.1);
      return (zeit) => {
        funken.clear();
        wagen.forEach((w, i) => {
          const p = scooter(zeit, i, 100, 50);
          w.setPosition(6125 + p.x, 2938 + p.y).setRotation(p.winkel);
          if ((zeit + i * 47) % 190 < 9) {
            const [fx, fy] = [6125 + p.x - Math.cos(p.winkel) * 17, 2938 + p.y - Math.sin(p.winkel) * 17];
            for (let k = 0; k < 4; k++) funken.fillStyle(k % 2 ? 0xfff3b0 : 0x3bbfd6, 0.9).fillCircle(fx + Math.cos(k * 1.6 + zeit) * 5, fy + Math.sin(k * 1.6 + zeit) * 5, 1.4);
          }
        });
      };
    },
  },
  {
    rahmen: { x: 5776, y: 2440, w: 204, h: 170 },
    baue: (b) => {
      const schiff = b.bild('schiff', 160, 184, TIEFE.sockel, maleSchiff).setPosition(5878, 2484);
      return (zeit) => schiff.setRotation(schiffsWinkel(zeit));
    },
  },
  {
    rahmen: { x: 5600, y: 2510, w: 96, h: 106 },
    baue: (b) => {
      const enten = Array.from({ length: 6 }, (_, i) => b.bild(`ente-${i % 3}`, 30, 28, TIEFE.sockel, (c) => maleEnte(c, i)));
      return (zeit) => enten.forEach((e, i) => {
        const a = zeit / 170 + (i / 6) * 2 * Math.PI;
        e.setPosition(5648 + Math.cos(a) * 25, 2568 + Math.sin(a) * 25 + Math.sin(zeit / 24 + i * 2)).setFlipX(Math.sin(a) > 0);
      });
    },
  },
  {
    rahmen: { x: 5430, y: 2640, w: 60, h: 116 },
    baue: (b) => {
      const g = b.grafik(TIEFE.sockel);
      return (zeit) => {
        const { hoehe, treffer } = lukasHoehe(zeit);
        const y = 2728 - hoehe * 56;
        g.clear().fillStyle(0x2e2c36, 1).fillRect(5452, y - 4, 12, 8).fillStyle(0xdc3132, 1).fillRect(5453.5, y - 2.5, 9, 5);
        if (treffer) for (let i = 0; i < 8; i++) {
          const a = (i / 4) * Math.PI + zeit / 30;
          g.lineStyle(2, 0xf8b425, 1).lineBetween(5458 + Math.cos(a) * 11, 2659 + Math.sin(a) * 11, 5458 + Math.cos(a) * 17, 2659 + Math.sin(a) * 17);
        }
      };
    },
  },
  {
    // Gespenst der Geisterbahn: schaut alle paar Sekunden über das Dach
    rahmen: { x: 6480, y: 2230, w: 256, h: 200 },
    baue: (b) => {
      const geist = b.bild('gespenst', 36, 44, TIEFE.hoch, maleGespenst);
      return (zeit) => {
        const t = (zeit % 520) / 520;
        const auf = Math.max(0, Math.sin(t * Math.PI * 2));
        geist.setPosition(6530 + (Math.floor(zeit / 520) % 3) * 72 + Math.sin(zeit / 30) * 6, 2362 - auf * 54).setAlpha(Math.min(0.92, auf * 1.6)).setScale(0.5 + auf * 0.12);
      };
    },
  },
  {
    rahmen: { x: 5590, y: 2960, w: 184, h: 90 },
    baue: (b) => {
      b.bild('torbogen', 172, 92, TIEFE.hoch, maleTorbogen).setPosition(5682, 3002);
      return () => undefined;
    },
  },
  {
    // Ballonstand am Tor und ein Ballon, der jemandem davonfliegt
    rahmen: { x: 5780, y: 2700, w: 200, h: 340 },
    baue: (b) => {
      b.figur(14, 5858, 3010);
      const traube = Array.from({ length: 7 }, (_, i) => b.bild(`ballon-${i}`, 22, 50, TIEFE.hoch + 0.2, (c) => maleBallon(c, BUNT[i]!)));
      const frei = b.bild('ballon-1', 22, 50, TIEFE.luft, (c) => maleBallon(c, BUNT[1]));
      return (zeit) => {
        traube.forEach((t, i) => {
          const wind = Math.sin(zeit / 70 + i) * 0.09;
          t.setPosition(5866 + ((i % 4) - 1.5) * 12 + wind * 40, 2962 - Math.floor(i / 4) * 13 + (i % 2) * 5).setRotation(((i % 4) - 1.5) * 0.16 + wind);
        });
        const f = (zeit % 1500) / 1500;
        frei.setPosition(5880 + f * 60 + Math.sin(zeit / 50) * 8, 2990 - f * 320).setAlpha(Math.min(1, f * 12, (1 - f) * 5));
      };
    },
  },
  {
    // Noten über dem Karussell, Duft über der Mandelbude
    rahmen: { x: 5560, y: 2660, w: 210, h: 200 },
    baue: (b) => {
      const noten = Array.from({ length: 4 }, () => b.bild('note', 16, 20, TIEFE.hoch, maleNote));
      return (zeit) => noten.forEach((n, i) => {
        const f = ((zeit + i * 75) % 300) / 300;
        n.setPosition(5656 + (i % 2 ? 1 : -1) * (30 + f * 24) + Math.sin(f * 9) * 6, 2790 - f * 90).setAlpha(Math.min(1, f * 6, (1 - f) * 3));
      });
    },
  },
];

export function maleNote(c: Ctx): void {
  linie(c, 3, 5, 3, -7, F.N8, 4.5);
  linie(c, 3, -7, 7, -3, F.N8, 4.5);
  oval(c, 0, 5, 4.4, 3.4, F.A5, F.N8, 1.4, -0.4);
  linie(c, 3, 5, 3, -7, F.A5, 2);
  linie(c, 3, -7, 7, -3, F.A5, 2);
}
