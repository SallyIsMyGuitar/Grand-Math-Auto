/**
 * TB – Darstellung der Kulissen (leben/kulissen.ts): Marktstände, Tische, Beete, Wimpelketten, Wasserspiel und Personen mit
 * festem Platz. Unbewegte Kulissen malt `kulissenMaler` in die Kacheln der Karte, sie kosten danach keine Zeichenzeit. Schirme,
 * Wimpel und Bewegtes sind eigene Bilder über den Figuren und werden nur im Ausschnitt gezeichnet. Nur Palette v2, keine Asset-Dateien.
 */
import Phaser from 'phaser';
import { KULISSE_WERTE, KULISSEN, kulisseRect, STATISTEN, WIMPEL, type Kulisse, type KulisseArt, type Statist, type Wimpel } from '../../leben/kulissen';
import { baggerarm, tischtennisball, volleyball } from '../../leben/kulissenBewegung';
import type { Rect } from '../../world/types';
import { passantBild } from '../pixelArt/passanten';
import { beruehrt, nurImAusschnitt } from '../sichtpruefung';
import { textur } from './flussView';
import { bunt, CREME, HOLZ, HOLZ_DUNKEL, kasten, KONTUR, punkt, schatten, type Ctx } from './kulissenPinsel';
import {
  maleBallons, maleBude, maleFestschild, maleFestzelt, maleKarussellboden, maleKettenboden, maleKettenkarussell, malePodest, maleSchaukelgestell, maleSchiff, maleWeg,
} from './kulissenVolksfest';
import { maleBahnsteiglinie, maleFahrplan, maleGepaeck, malePicknick, maleSchach, maleTaxi, maleTaxistand } from './kulissenBahnhof';
import { maleEiswagen, maleFahne, maleHochsitz, maleSandburg, maleStrandtuch, maleTribuene, maleVolleyball, maleVolleyballfeld, maleVolleyballnetz } from './kulissenBadesee';
import { maleBagger, maleBaggerarm, maleBauzaun, maleErdhaufen, maleHelm, maleHuepfkasten, maleKransockel, maleMischer, maleRohbau, maleTischtennis } from './kulissenSiedlung';
import { maleBanner, maleFeuerstelle, maleFischkisten, maleFischstand, maleFlamme, maleGabelstapler, maleLastwagen, malePoller, maleRitterhelm, maleRitterzelt } from './kulissenHafenBurg';
import type { KindFactory } from './reaktionenView';

const S = 2;

/** Wasserspiel unter den Figuren (4), Schirme und Wimpel darüber. */
const MOEBEL_TIEFE = 3;
const FIGUR_TIEFE = 4;
const HOCH_TIEFE = 8.5;
const KIND_GROESSE = 0.84;
/** Schwenkbereich der Schiffschaukel um ihre Achse. */
const SCHIFF_BEREICH: Rect = { x: -90, y: -20, w: 180, h: 110 };

/** Warenauslage je Variante: Obst, Käse, Blumen, Brot, Honig, Gemüse. */
function maleStand(c: Ctx, v: number): void {
  schatten(c, -21, -9, 47, 26);
  kasten(c, -24, -4, 48, 18, 2, HOLZ);
  c.fillStyle = HOLZ_DUNKEL;
  c.fillRect(-23, 11, 46, 2);
  const farben = [['#dc3132', '#f8b425', '#4f8a2a'], ['#f8b425', '#fbf3de', '#d4ae6e'], ['#dc3132', '#8e5cc4', '#fbf3de'], ['#a87c4e', '#d4ae6e', '#7a5434'], ['#ea6634', '#f8b425', '#ea6634'], ['#ea6634', '#4f8a2a', '#8e5cc4']][v % 6]!;
  farben.forEach((f, i) => {
    const x = -22 + i * 15;
    kasten(c, x, 0, 14, 10, 1, v % 6 === 2 ? '#4f8a2a' : HOLZ_DUNKEL, 0.8);
    for (let k = 0; k < 6; k++) punkt(c, x + 3 + (k % 3) * 4, 3 + Math.floor(k / 3) * 4, 1.9, f, 0.5);
  });
  // Markise zur Rückseite, gestreift, mit Bogenkante
  const farbe = bunt(v);
  for (let i = 0; i < 8; i++) {
    const x = -26 + i * 6.5;
    c.fillStyle = i % 2 ? CREME : farbe;
    c.fillRect(x, -14, 6.6, 12);
    c.beginPath();
    c.arc(x + 3.25, -2, 3.25, 0, Math.PI);
    c.fill();
  }
  c.strokeStyle = KONTUR;
  c.lineWidth = 1.2;
  c.strokeRect(-26, -14, 52, 12);
}

function maleCafetisch(c: Ctx): void {
  schatten(c, -8, -7, 20, 20);
  punkt(c, 0, 0, 10, HOLZ, 1.2);
  punkt(c, -3, -3, 2.4, CREME, 0.8);
  punkt(c, 4, 2, 2.4, CREME, 0.8);
}

/** Sonnenschirm von oben: acht Felder, etwas neben der Tischmitte, damit die Gäste sichtbar bleiben. */
function maleSchirm(c: Ctx, v: number): void {
  const r = 15;
  for (let i = 0; i < 8; i++) {
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, r, (i / 4) * Math.PI, ((i + 1) / 4) * Math.PI);
    c.closePath();
    c.fillStyle = i % 2 ? CREME : bunt(v * 3);
    c.fill();
  }
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.strokeStyle = KONTUR;
  c.lineWidth = 1.2;
  c.stroke();
  punkt(c, 0, 0, 2, '#f8b425', 0.8);
}

function maleBiertisch(c: Ctx, v: number): void {
  schatten(c, -25, -12, 56, 30);
  for (const y of [-15, 10]) kasten(c, -27, y, 54, 5, 1.5, HOLZ_DUNKEL, 1);
  kasten(c, -28, -7, 56, 14, 2, HOLZ);
  c.fillStyle = HOLZ_DUNKEL;
  c.fillRect(-27, -0.5, 54, 1);
  [[-18, -3], [-4, 3], [9, -3], [20, 3]].forEach(([x, y], i) => punkt(c, x!, y!, 2.2, (i + v) % 2 ? '#f8b425' : CREME, 0.8));
  kasten(c, -1, -5, 6, 4, 1, bunt(v), 0.7);
}

function maleBuecherkiste(c: Ctx, v: number): void {
  schatten(c, -14, -5, 32, 14);
  kasten(c, -16, -7, 32, 14, 1.5, HOLZ);
  for (let i = 0; i < 9; i++) kasten(c, -14 + i * 3.1, -5 + (i % 3 === 0 ? 1 : 0), 2.8, 9, 0.4, i % 4 === 3 ? CREME : bunt(i + v * 2), 0.4);
}

function maleBeet(c: Ctx, v: number): void {
  kasten(c, -32, -14, 64, 28, 6, '#c9c1ba');
  kasten(c, -29, -11, 58, 22, 4, '#4f8a2a', 0.8);
  for (let i = 0; i < 24; i++) punkt(c, -25 + (i % 8) * 7.1, -7 + Math.floor(i / 8) * 7 + (i % 2), 2.5, i % 3 === 1 ? CREME : bunt(v * 3 + (i % 3)), 0.5);
}

function maleTeppich(c: Ctx): void {
  kasten(c, -30, -17, 60, 34, 2, '#dc3132');
  c.strokeStyle = '#f8b425';
  c.lineWidth = 1.5;
  c.strokeRect(-26.5, -13.5, 53, 27);
  // Offener Instrumentenkoffer mit Münzen
  kasten(c, -12, 5, 24, 9, 4, KONTUR, 1);
  kasten(c, -10, 6.5, 20, 6, 3, '#3a70c2', 0);
  for (const [x, y] of [[-5, 9], [0, 10], [4, 8.5], [7, 10]] as const) punkt(c, x, y, 1.2, '#f8b425');
}

function maleTroedel(c: Ctx, v: number): void {
  kasten(c, -22, -14, 44, 28, 1, ['#8e5cc4', '#3a70c2', '#ea6634'][v % 3]!);
  c.strokeStyle = 'rgba(251,243,222,0.6)';
  c.lineWidth = 1;
  c.strokeRect(-19.5, -11.5, 39, 23);
  // Vase, Bilderrahmen, Uhr, Teller, Bücherstapel
  punkt(c, -13, -4, 3.4, '#3bbfd6', 0.8);
  kasten(c, -6, -9, 11, 8, 0.5, '#f8b425', 0.8);
  kasten(c, -4, -7.5, 7, 5, 0, '#4f8a2a', 0);
  punkt(c, 13, -4, 4, CREME, 1);
  kasten(c, 12.6, -7, 0.9, 3.4, 0, KONTUR, 0);
  kasten(c, -16, 4, 9, 6, 0.5, '#dc3132', 0.8);
  punkt(c, 1, 6, 3.6, CREME, 0.8);
  punkt(c, 1, 6, 1.7, '#3a70c2');
  kasten(c, 9, 3, 8, 7, 0.5, HOLZ, 0.8);
}

function maleGeige(c: Ctx): void {
  c.rotate(-0.6);
  c.beginPath();
  c.ellipse(0, 0, 4.6, 2.8, 0, 0, Math.PI * 2);
  c.fillStyle = '#ea6634';
  c.fill();
  c.strokeStyle = KONTUR;
  c.lineWidth = 0.9;
  c.stroke();
  kasten(c, 4, -0.7, 6, 1.4, 0, KONTUR, 0);
}

function maleAkkordeon(c: Ctx): void {
  kasten(c, -7, -3, 14, 6, 1, CREME, 0.9);
  for (let x = -3; x <= 3; x += 2) kasten(c, x, -3, 0.8, 6, 0, KONTUR, 0);
  kasten(c, -8, -3.5, 4, 7, 1, '#dc3132', 0.9);
  kasten(c, 4, -3.5, 4, 7, 1, '#dc3132', 0.9);
}

const SPIEL_BILDER = 12;

/** Acht Strahlen fallen im Bogen ins Becken, dazu Ringe auf dem Wasser; `t` 0 bis 1 schließt nahtlos. */
function maleWasserspiel(c: Ctx, t: number): void {
  for (let i = 0; i < 2; i++) {
    const q = (t + i / 2) % 1;
    c.beginPath();
    c.arc(0, 0, 6 + q * 11, 0, Math.PI * 2);
    c.strokeStyle = `rgba(232,246,255,${0.7 * (1 - q)})`;
    c.lineWidth = 1.2;
    c.stroke();
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * Math.PI;
    for (let n = 0; n < 3; n++) {
      const q = (t + n / 3 + i * 0.14) % 1;
      punkt(c, Math.cos(a) * q * 14, Math.sin(a) * q * 14 - Math.sin(q * Math.PI) * 9, 1.7 - q * 0.6, `rgba(232,246,255,${0.95 - q * 0.4})`);
    }
  }
  punkt(c, 0, -6 - Math.sin(t * 2 * Math.PI), 2.6, '#ffffff');
}

function maleMast(c: Ctx): void {
  schatten(c, -2, -1, 9, 8);
  punkt(c, 0, 0, 4, HOLZ, 1.2);
  punkt(c, 0, 0, 1.5, HOLZ_DUNKEL);
}

/** Malfunktion der unbewegten Kulissen, Ursprung in der Mitte. */
const BILD: Readonly<Partial<Record<KulisseArt, (c: Ctx, v: number, w: number, h: number) => void>>> = {
  riesenrad: malePodest,
  karussell: maleKarussellboden,
  kettenkarussell: maleKettenboden,
  schiffschaukel: maleSchaukelgestell,
  bude: maleBude,
  festzelt: maleFestzelt,
  festweg: (c, _, w, h) => maleWeg(c, w, h),
  stand: maleStand,
  cafetisch: maleCafetisch,
  biertisch: maleBiertisch,
  buecherkiste: maleBuecherkiste,
  beet: maleBeet,
  mast: maleMast,
  teppich: maleTeppich,
  troedel: maleTroedel,
  gepaeck: maleGepaeck,
  fahrplan: maleFahrplan,
  bahnsteiglinie: (c, _, w, h) => maleBahnsteiglinie(c, w, h),
  taxistand: maleTaxistand,
  taxi: maleTaxi,
  schach: maleSchach,
  picknick: malePicknick,
  strandtuch: maleStrandtuch,
  sandburg: maleSandburg,
  hochsitz: maleHochsitz,
  eiswagen: maleEiswagen,
  volleyball: maleVolleyballfeld,
  volleyballnetz: maleVolleyballnetz,
  tribuene: maleTribuene,
  baukran: maleKransockel,
  rohbau: maleRohbau,
  bagger: maleBagger,
  erdhaufen: maleErdhaufen,
  mischer: maleMischer,
  bauzaun: maleBauzaun,
  tischtennis: maleTischtennis,
  huepfkasten: maleHuepfkasten,
  fischstand: maleFischstand,
  fischkisten: maleFischkisten,
  gabelstapler: maleGabelstapler,
  lastwagen: maleLastwagen,
  poller: malePoller,
  ritterzelt: maleRitterzelt,
  lagerfeuer: maleFeuerstelle,
  banner: maleBanner,
};
/** So weit ragen Schatten und Dächer höchstens über die Fläche einer Kulisse hinaus (px). */
const BILDRAND = 14;

/** Malt alle unbewegten Kulissen einer Welt, die `box` berühren, in Weltkoordinaten (`null`: Welt ohne Kulissen). */
export function kulissenMaler(welt: string): ((c: Ctx, box: Rect) => void) | null {
  // Bodenflächen zuerst, damit Möbel darauf stehen
  const alle = (KULISSEN[welt] ?? []).filter((k) => BILD[k.art]).sort((a, b) => Number(KULISSE_WERTE[a.art].fest) - Number(KULISSE_WERTE[b.art].fest));
  if (alle.length === 0) return null;
  return (c, box) => {
    const sicht = { x: box.x, y: box.y, width: box.w, height: box.h };
    for (const k of alle) {
      const r = kulisseRect(k);
      if (!beruehrt(sicht, { x: r.x - BILDRAND, y: r.y - BILDRAND, w: r.w + 2 * BILDRAND, h: r.h + 2 * BILDRAND })) continue;
      c.save();
      c.translate(k.x, k.y);
      BILD[k.art]!(c, k.v ?? 0, r.w, r.h);
      c.restore();
    }
  };
}

const BLICK: Readonly<Record<Statist['blick'], number>> = { o: 0, s: Math.PI / 2, w: Math.PI, n: -Math.PI / 2 };
const INSTRUMENT = { geige: maleGeige, akkordeon: maleAkkordeon, ballons: maleBallons, fahne: maleFahne, helm: maleHelm, ritterhelm: maleRitterhelm } as const;

type Bewegt = { readonly rahmen: Rect; readonly bewege: (steps: number) => void };

export class KulissenView {
  private readonly bewegt: Bewegt[] = [];
  private readonly ruhig = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** `person`: Figuren für Personen mit festem Platz; ohne belebte Welt `null`. */
  constructor(private readonly scene: Phaser.Scene, welt: string, person: KindFactory | null) {
    for (const k of KULISSEN[welt] ?? []) this.kulisse(k);
    for (const w of WIMPEL[welt] ?? []) this.wimpel(w);
    if (person) for (const [i, s] of (STATISTEN[welt] ?? []).entries()) if (!s.gezeichnet) this.statist(s, i, person);
  }

  update(steps: number, sicht: Rect): void {
    const zeit = this.ruhig ? 0 : steps;
    const v = { x: sicht.x, y: sicht.y, width: sicht.w, height: sicht.h };
    for (const b of this.bewegt) if (beruehrt(v, b.rahmen)) b.bewege(zeit);
  }

  private bild(key: string, x: number, y: number, w: number, h: number, tiefe: number, male: (c: Ctx) => void, bereich: Rect = { x: -w / 2, y: -h / 2, w, h }): Phaser.GameObjects.Image {
    const img = this.scene.add.image(x, y, textur(this.scene, `gma-kulisse-${key}`, w, h, male)).setScale(1 / S).setDepth(tiefe);
    return nurImAusschnitt(img, bereich);
  }

  private kulisse(k: Kulisse): void {
    const v = k.v ?? 0;
    const r = kulisseRect(k);
    if (k.art === 'cafetisch') this.bild(`schirm-${v}`, k.x + 2, k.y - 7, 36, 36, HOCH_TIEFE, (c) => maleSchirm(c, v));
    if (k.art === 'sonnenschirm') this.bild(`schirm-${v}`, k.x, k.y, 36, 36, HOCH_TIEFE, (c) => maleSchirm(c, v)).setScale(1.15 / S);
    if (k.art === 'volleyball') {
      const ball = this.bild('volleyball', k.x, k.y, 12, 12, HOCH_TIEFE, maleVolleyball);
      this.bewegt.push({ rahmen: r, bewege: (steps) => {
        const p = volleyball(steps);
        ball.setPosition(k.x + p.x, k.y + p.y).setScale((1 + p.hoehe * 0.6) / S).setRotation(steps / 20);
      } });
    }
    if (k.art === 'bagger') {
      const arm = this.bild('baggerarm', k.x - 4, k.y, 104, 26, MOEBEL_TIEFE, maleBaggerarm);
      this.bewegt.push({ rahmen: { x: r.x - 40, y: r.y - 40, w: r.w + 80, h: r.h + 80 }, bewege: (steps) => void arm.setRotation(baggerarm(steps)) });
    }
    if (k.art === 'tischtennis') {
      const ball = this.bild('tischtennisball', k.x, k.y, 6, 6, FIGUR_TIEFE, (c) => punkt(c, 0, 0, 1.7, '#ffffff', 0.7));
      this.bewegt.push({ rahmen: r, bewege: (steps) => {
        const p = tischtennisball(steps);
        ball.setPosition(k.x + p.x, k.y + p.y);
      } });
    }
    if (k.art === 'gabelstapler') {
      // Rundumleuchte blinkt
      const licht = this.bild('rundumlicht', k.x - 8, k.y, 22, 22, MOEBEL_TIEFE, (c) => {
        punkt(c, 0, 0, 10, 'rgba(248,180,37,0.35)');
        punkt(c, 0, 0, 3, '#f8b425', 0.8);
      });
      this.bewegt.push({ rahmen: r, bewege: (steps) => void licht.setAlpha(Math.floor((steps + v * 20) / 30) % 2 ? 1 : 0.25) });
    }
    if (k.art === 'lagerfeuer') {
      const keys = [0, 1, 2].map((i) => textur(this.scene, `gma-kulisse-flamme-${i}`, 30, 36, (c) => maleFlamme(c, i)));
      const flamme = nurImAusschnitt(this.scene.add.image(k.x, k.y - 6, keys[0]!).setScale(1 / S).setDepth(MOEBEL_TIEFE), { x: -15, y: -18, w: 30, h: 36 });
      this.bewegt.push({ rahmen: r, bewege: (steps) => void flamme.setTexture(keys[Math.floor(steps / 9) % keys.length]!) });
    }
    if (k.art === 'brunnenspiel') this.wasserspiel(k, r);
    if (k.art === 'festschild') this.bild('festschild', k.x, k.y, 112, 34, HOCH_TIEFE, maleFestschild);
    if (k.art === 'kettenkarussell') {
      const dreh = this.bild('ketten', k.x, k.y - 4, 160, 160, MOEBEL_TIEFE, maleKettenkarussell);
      this.bewegt.push({ rahmen: r, bewege: (steps) => void dreh.setRotation(((steps % 540) / 540) * 2 * Math.PI) });
    }
    if (k.art === 'schiffschaukel') {
      const schiff = this.bild('schiff', k.x, k.y - 42, 122, 88, MOEBEL_TIEFE + 0.1, (c) => {
        c.translate(0, -36);
        maleSchiff(c);
      }, SCHIFF_BEREICH).setOrigin(0.5, 8 / 88);
      this.bewegt.push({ rahmen: { x: r.x - 20, y: r.y - 30, w: r.w + 40, h: r.h + 60 }, bewege: (steps) => void schiff.setRotation(Math.sin(steps / 48) * 0.62) });
    }
  }

  /** Wasserspiel als vorgemalte Bilderfolge: Vektorkreise je Bild wären am Platz der größte Posten. */
  private wasserspiel(k: Kulisse, rahmen: Rect): void {
    const n = SPIEL_BILDER;
    const keys = Array.from({ length: n }, (_, i) => textur(this.scene, `gma-kulisse-wasserspiel-${i}`, 44, 44, (c) => maleWasserspiel(c, i / n)));
    const img = nurImAusschnitt(this.scene.add.image(k.x, k.y, keys[0]!).setScale(1 / S).setDepth(MOEBEL_TIEFE), { x: -22, y: -22, w: 44, h: 44 });
    this.bewegt.push({ rahmen, bewege: (steps) => void img.setTexture(keys[Math.floor(steps / 4) % n]!) });
  }

  private wimpel({ von: [x0, y0], bis: [x1, y1] }: Wimpel): void {
    const n = Math.max(6, Math.round(Math.hypot(x1 - x0, y1 - y0) / 15));
    const p = Array.from({ length: n + 1 }, (_, i) => ({ x: x0 + ((x1 - x0) * i) / n, y: y0 + ((y1 - y0) * i) / n + Math.sin((i / n) * Math.PI) * 18 }));
    const [ax, ay] = [Math.min(x0, x1) - 4, Math.min(y0, y1) - 4];
    const [w, h] = [Math.abs(x1 - x0) + 8, Math.abs(y1 - y0) + 40];
    const [mx, my] = [ax + w / 2, ay + h / 2];
    this.bild(`wimpel-${x0}-${y0}-${x1}-${y1}`, mx, my, w, h, HOCH_TIEFE, (c) => {
      c.translate(-mx, -my);
      c.beginPath();
      p.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
      c.strokeStyle = KONTUR;
      c.lineWidth = 1;
      c.stroke();
      for (let i = 0; i < n; i++) {
        const [a, b] = [p[i]!, p[i + 1]!];
        const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        c.beginPath();
        c.moveTo(m.x - 4.5, m.y);
        c.lineTo(m.x + 4.5, m.y);
        c.lineTo(m.x, m.y + 10);
        c.closePath();
        c.fillStyle = bunt(i);
        c.fill();
        c.lineWidth = 0.7;
        c.stroke();
      }
    });
  }

  private statist(s: Statist, i: number, person: KindFactory): void {
    const g = person(s.look).setPosition(s.x, s.y).setDepth(FIGUR_TIEFE);
    if (s.kind) g.setScale(g.scaleX * KIND_GROESSE);
    const rahmen = { x: s.x - 16, y: s.y - 16, w: 32, h: 32 };
    nurImAusschnitt(g, { x: -16, y: -16, w: 32, h: 32 });
    const ueberKopf = s.tut === 'ballons' || s.tut === 'fahne';
    const helm = s.tut === 'helm' || s.tut === 'ritterhelm';
    const instrument = s.tut ? this.bild(s.tut, s.x, s.y + (ueberKopf ? -24 : helm ? -9 : 6), ueberKopf ? 52 : 24, ueberKopf ? 52 : 24, ueberKopf ? HOCH_TIEFE : FIGUR_TIEFE + 0.1, INSTRUMENT[s.tut]) : null;
    this.bewegt.push({
      rahmen,
      bewege: (steps) => {
        if (g instanceof Phaser.GameObjects.Image) g.setFrame(passantBild(BLICK[s.blick], false, 0, steps + i * 23));
        if (!helm) instrument?.setRotation(Math.sin((steps + i * 40) / 11) * 0.18);
      },
    });
  }
}
