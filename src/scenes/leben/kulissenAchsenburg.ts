/**
 * AL-1 – Zeichnet die Kulissen einer Welt. Was am Boden steht, kommt beim Backen in die Chunk-Texturen (`stehendeKulissen`)
 * und kostet je Bild nichts. Bewegte Teile (Drehen, Pendeln, Fahren, Bildwechsel) und alles über den Köpfen sind Canvas-Bilder
 * in doppelter Auflösung auf gemeinsamen Bögen. Bewegt und gezeichnet wird nur im Bildausschnitt; mit „Bewegung reduzieren“
 * stehen alle Teile still. Keine Asset-Dateien, nur Palette v2.
 */
import type Phaser from 'phaser';
import { KULISSEN, type Kulisse, type KulissenArt } from '../../world/maps/achsenburg/belebung';
import type { Rect } from '../../world/types';
import { canvasTextur } from '../canvasTextur';
import { ALTSTADT_MALEREI } from './kulissenAltstadt';
import { BURGBERG_MALEREI } from './kulissenBurgberg';
import { FREIZEIT_MALEREI } from './kulissenFreizeit';
import { OSTVIERTEL_MALEREI } from './kulissenOstviertel';
import { JAHRMARKT_MALEREI } from './kulissenJahrmarkt';
import { BODEN, type Malerei, type Teil } from './malen';

const S = 2;
/** Kantenlänge eines Bilderbogens (px). */
const BOGEN = 1024;

const MALEREI: Readonly<Record<KulissenArt, Malerei>> = { ...JAHRMARKT_MALEREI, ...ALTSTADT_MALEREI, ...BURGBERG_MALEREI, ...FREIZEIT_MALEREI, ...OSTVIERTEL_MALEREI };

const teileVon = (q: Kulisse): readonly Teil[] => [MALEREI[q.art], ...(MALEREI[q.art].teile ?? [])].filter((t) => t.bild[0] > 2);
const gebacken = (t: Teil): boolean => !t.bewege && t.tiefe <= BODEN;

/** Aufsatz für die Chunk-Texturen: alle stehenden Teile am Boden, die den Ausschnitt berühren. */
export function stehendeKulissen(welt: string): ((c: CanvasRenderingContext2D, box: Rect) => void) | null {
  const teile = (KULISSEN[welt] ?? []).flatMap((q) => teileVon(q).filter(gebacken).map((teil) => ({ q, teil, x: q.x + (teil.dx ?? 0), y: q.y + (teil.dy ?? 0) })));
  if (teile.length === 0) return null;
  teile.sort((a, b) => a.teil.tiefe - b.teil.tiefe || a.q.y - b.q.y);
  return (c, box) => {
    for (const { q, teil, x, y } of teile) {
      const [w, h] = teil.bild;
      if (x + w / 2 < box.x || x - w / 2 > box.x + box.w || y + h / 2 < box.y || y - h / 2 > box.y + box.h) continue;
      c.save();
      c.translate(x, y);
      teil.male(c, q.v, 0);
      c.restore();
    }
  };
}

interface Stueck {
  readonly q: Kulisse;
  readonly teil: Teil;
  readonly key: string;
  readonly img: Phaser.GameObjects.Image;
  readonly versatz: number;
  bild: number;
}

interface Auftrag {
  readonly key: string;
  readonly teil: Teil;
  readonly v: number;
  readonly b: number;
}

/**
 * Legt alle Bilder auf wenige gemeinsame Bögen: Jede einzelne Textur im Bildausschnitt kostet die Grafikkarte Zeit, ein
 * gemeinsamer Bogen zählt nur einmal. Liefert je Bild die Kennung seines Bogens.
 */
function bilderbogen(scene: Phaser.Scene, auftraege: readonly Auftrag[]): Map<string, string> {
  const bogen = new Map<string, string>();
  const offen = [...new Map(auftraege.map((a) => [a.key, a])).values()].sort((a, b) => b.teil.bild[1] - a.teil.bild[1]);
  for (let n = 0; offen.length > 0; n++) {
    const platz: { a: Auftrag; x: number; y: number }[] = [];
    let [x, y, zeile] = [0, 0, 0];
    while (offen.length > 0) {
      const [w, h] = offen[0]!.teil.bild.map((q) => Math.ceil(q * S) + 2) as [number, number];
      if (x + w > BOGEN) [x, y, zeile] = [0, y + zeile, 0];
      if (y + h > BOGEN) break;
      platz.push({ a: offen.shift()!, x, y });
      x += w;
      zeile = Math.max(zeile, h);
    }
    const key = `gma-kulissen-ab-${n}`;
    // Beim Neustart der Szene gibt es den Bogen samt Bildern schon.
    const tex = scene.textures.exists(key) ? null : canvasTextur(scene, key, BOGEN, y + zeile, (c) => {
      for (const { a, x: bx, y: by } of platz) {
        const [w, h] = a.teil.bild;
        c.save();
        c.beginPath();
        c.rect(bx, by, w * S, h * S);
        c.clip();
        c.translate(bx, by);
        c.scale(S, S);
        c.translate(w / 2, h / 2);
        a.teil.male(c, a.v, a.b);
        c.restore();
      }
    });
    for (const { a, x: bx, y: by } of platz) {
      tex?.add(a.key, 0, bx, by, a.teil.bild[0] * S, a.teil.bild[1] * S);
      bogen.set(a.key, key);
    }
  }
  return bogen;
}

/** Größter Abstand von der Mitte der Kulisse, den ein Teil samt Drehung und Bewegung erreicht (Bewegung an Stichproben gemessen). */
function reichweite({ bild, dx = 0, dy = 0, bewege }: Teil): number {
  let weg = Math.hypot(dx, dy);
  if (bewege) for (let t = 0; t < 2400; t += 40) {
    const l = bewege(t);
    weg = Math.max(weg, Math.hypot(l.dx ?? dx, l.dy ?? dy));
  }
  return Math.hypot(bild[0], bild[1]) / 2 + weg;
}

export class AchsenburgKulissenView {
  private readonly gruppen: { readonly rahmen: Rect; readonly stuecke: readonly Stueck[]; sichtbar: boolean }[];
  private readonly ruhig = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(scene: Phaser.Scene, welt: string) {
    const kulissen = KULISSEN[welt] ?? [];
    const beweglich = kulissen.map((q) => ({ q, teile: teileVon(q).filter((t) => !gebacken(t)) })).filter((k) => k.teile.length > 0);
    const lage = bilderbogen(scene, beweglich.flatMap(({ q, teile }) => teile.flatMap((teil, i) => Array.from({ length: teil.bilder ?? 1 }, (_, b) => ({ key: `${q.art}-${q.v}-${i}-${b}`, teil, v: q.v, b })))));
    this.gruppen = beweglich.map(({ q, teile }, n) => {
      const stuecke = teile.map((teil, i): Stueck => {
        const key = `${q.art}-${q.v}-${i}`;
        const img = scene.add.image(q.x + (teil.dx ?? 0), q.y + (teil.dy ?? 0), lage.get(`${key}-0`)!, `${key}-0`).setScale(1 / S).setDepth(teil.tiefe).setAlpha(teil.alpha ?? 1).setVisible(false);
        return { q, teil, key, img, versatz: n * 97, bild: 0 };
      });
      const r = Math.max(...stuecke.map(({ teil }) => reichweite(teil)));
      return { rahmen: { x: q.x - r, y: q.y - r, w: 2 * r, h: 2 * r }, stuecke, sichtbar: false };
    });
  }

  update(steps: number, sicht: Rect): void {
    for (const g of this.gruppen) {
      const { rahmen: a } = g;
      const da = a.x < sicht.x + sicht.w && a.x + a.w > sicht.x && a.y < sicht.y + sicht.h && a.y + a.h > sicht.y;
      if (da !== g.sichtbar) {
        g.sichtbar = da;
        for (const s of g.stuecke) s.img.setVisible(da);
      }
      if (!da) continue;
      for (const s of g.stuecke) {
        const { teil, img, q } = s;
        if (!teil.bewege) continue;
        const l = teil.bewege((this.ruhig ? 0 : steps) + s.versatz);
        img.setPosition(q.x + (l.dx ?? teil.dx ?? 0), q.y + (l.dy ?? teil.dy ?? 0)).setRotation(l.winkel ?? 0);
        if (l.alpha !== undefined) img.setAlpha(l.alpha);
        if (l.bild !== undefined && l.bild !== s.bild) img.setFrame(`${s.key}-${(s.bild = l.bild)}`);
      }
    }
  }
}
