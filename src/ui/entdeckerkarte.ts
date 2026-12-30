// Entdeckerkarte (SP-5, GDD 9, docs/spiel/SPIELSYSTEM.md 6): große Karte im Abenteuerbuch mit eigener Position, gefundenen
// Lehrkräften, entdeckten Orten und den aktuellen Missionszielen (S-E7). Unentdecktes erscheint nicht (N36, N78).
// P5 (E7): dazu die Namen der Viertel und wichtiger Gebäude, ohne Straßennamen.
import { getTeacher } from '../characters';
import { zeichneLehrkraftMarke } from './lehrkraftMarke';
import { COLORS } from '../config';
import type { GameCore } from '../game/core';
import type { ZielQuelle } from '../missions/ziele';
import { ALLE_ORTE, isSpecialPlace, isTeacherId, type ProgressState } from '../progress';
import type { AreaSpec } from '../world/spec/types';
import type { Rect } from '../world/types';
import { WELT_IDS, type WeltId } from '../world/welten';
import type { KartenZeichner } from './abenteuerbuch';
import { ORTSTEIL_NAMEN } from './hudModern';
import { KARTEN_KONTUR, zeichneRoute, zeichneZiele } from './zielmarken';

const hex = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;

export type KartenMarkenArt = 'lehrkraft' | 'besonderer-ort' | 'entdeckung';
export interface KartenMarke {
  readonly id: string;
  readonly art: KartenMarkenArt;
  readonly x: number;
  readonly y: number;
}

/** Sichtbare Marken: nur gefundene Lehrkräfte und entdeckte Orte. Rein, für Tests ohne Leinwand. */
export function kartenMarken(
  state: ProgressState,
  orte: readonly { id: string; x: number; y: number }[],
  anbieter: readonly { id: string; kind: string; x: number; y: number }[],
): KartenMarke[] {
  const marken: KartenMarke[] = [];
  for (const a of anbieter) {
    if (a.kind === 'teacher' && isTeacherId(a.id) && state.teachers[a.id].found) marken.push({ id: a.id, art: 'lehrkraft', x: a.x, y: a.y });
  }
  for (const o of orte) {
    if (!state.places.includes(o.id)) continue;
    if (isSpecialPlace(o.id)) marken.push({ id: o.id, art: 'besonderer-ort', x: o.x, y: o.y });
    else if (ALLE_ORTE.includes(o.id)) marken.push({ id: o.id, art: 'entdeckung', x: o.x, y: o.y });
  }
  return marken;
}

/**
 * P5 (E7): wichtige Gebäude je Welt nach ihrer Beschriftung in der Karte. Räume, die erst nach einer Entdeckung offen sind, und
 * Gebäude, die einem noch zu entdeckenden Ort den Namen geben, fehlen hier (N36; Test `kartennamen.test.ts`).
 */
export const WICHTIGE_GEBAEUDE: Readonly<Record<WeltId, readonly string[]>> = {
  zahlenheim: ['Rathaus', 'Kirche', 'Schule', 'Stadtbibliothek', 'Supermarkt', 'Baumarkt', 'Feuerwehr', 'Sporthalle', 'Freibad', 'Bauernhof', 'Post', 'Tankstelle'],
  termstadt: ['Rathaus', 'Stadtkirche', 'Kaufhaus', 'Stadtarchiv', 'Burggasthof', 'Sternwarte', 'Bahnhof', 'Hotel', 'Schulzentrum', 'Stadion', 'Sporthalle', 'Strandbad', 'Werft', 'Spedition'],
  achsenburg: ['Rathaus', 'Kirche', 'Kaufhaus', 'Bibliothek', 'Bahnhof', 'Hotel Nullstelle', 'Burg Achsenburg', 'Standseilbahn', 'Winzerhof', 'Messehalle I', 'Schulzentrum', 'Kieswerk', 'Sportheim', 'Baumarkt', 'Feuerwehr'],
  wurzelburg: ['Wurzelburg', 'Försterei', 'Umspannwerk', 'Rathaus', 'Kirche', 'Riesenrad', 'Hof Knollinger', 'Leuchtturm', 'Fischhalle', 'Strandbad', 'Waldschule', 'Bahnhof', 'Museum', 'Supermarkt', 'Post'],
};

export type KartenNamenArt = 'viertel' | 'lehrkraft' | 'gebaeude';
export interface KartenName {
  readonly art: KartenNamenArt;
  readonly text: string;
  /** Bezugsfläche in Leinwandpixeln: Viertel (Name liegt darin), sonst Gebäude (darin oder daneben) oder Marke (daneben). */
  readonly bezug: Rect;
}
export interface GesetzterName extends KartenName {
  /** Eine oder zwei Zeilen, mittig in `feld`. */
  readonly zeilen: readonly string[];
  readonly feld: Rect;
}

/** Zeilenhöhe im Verhältnis zur Schriftgröße. */
const ZEILE = 1.15;
/** Freiraum zwischen Bezugsfläche und Name (Leinwandpixel). */
const LUECKE = 4;

const frei = (a: Rect, belegt: readonly Rect[]): boolean => belegt.every((b) => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y);

/** Teilt einen Namen am Wortzwischenraum in zwei möglichst gleich lange Zeilen; null bei einem einzelnen Wort. */
function zweizeilig(text: string): string[] | null {
  const w = text.split(' ');
  if (w.length < 2) return null;
  const teilungen = w.slice(1).map((_, i) => [w.slice(0, i + 1).join(' '), w.slice(i + 1).join(' ')]);
  const laenge = (t: string[]): number => Math.max(...t.map((z) => z.length));
  return teilungen.reduce((a, b) => (laenge(b) < laenge(a) ? b : a));
}

/** Mögliche Lagen eines Namens der Größe w × h, die beste zuerst. */
function* lagen(n: KartenName, w: number, h: number): Generator<Rect> {
  const b = n.bezug;
  const mx = b.x + b.w / 2;
  const my = b.y + b.h / 2;
  if (n.art === 'viertel') {
    // Raster im Viertel, von der Mitte nach außen.
    const punkte: { x: number; y: number }[] = [];
    for (let i = -12; i <= 12; i++) for (let k = -12; k <= 12; k++) punkte.push({ x: (i / 24) * Math.max(0, b.w - w), y: (k / 24) * Math.max(0, b.h - h) });
    punkte.sort((p, q) => Math.hypot(p.x, p.y) - Math.hypot(q.x, q.y));
    for (const p of punkte) yield { x: mx + p.x - w / 2, y: my + p.y - h / 2, w, h };
    return;
  }
  const rechts = { x: b.x + b.w + LUECKE, y: my - h / 2, w, h };
  const links = { x: b.x - LUECKE - w, y: my - h / 2, w, h };
  const unten = { x: mx - w / 2, y: b.y + b.h + LUECKE, w, h };
  const oben = { x: mx - w / 2, y: b.y - LUECKE - h, w, h };
  if (n.art === 'lehrkraft') yield* [rechts, links, unten, oben];
  else {
    // Passt der Name in das Gebäude, steht er darin: So ist klar, wozu er gehört.
    if (w <= b.w && h <= b.h) yield { x: mx - w / 2, y: my - h / 2, w, h };
    yield* [unten, oben, rechts, links];
  }
  // Seitlich verschoben, wenn die vier Seiten belegt sind; Gebäudenamen berühren ihr Gebäude dabei noch mit einer Kante.
  for (const v of n.art === 'gebaeude' ? [0.5, 0.75] : [0.5, 1]) for (const x of [rechts.x, links.x]) for (const y of [unten.y, oben.y]) yield { x: unten.x + (x - unten.x) * v, y, w, h };
}

/**
 * P5: Setzt Namen der Reihe nach, sodass sie weder einander noch die `belegt`en Flächen (Marken, Ziele, Spielfigur) überdecken
 * und auf der Karte bleiben. Passt ein Name nirgends, entfällt er. `mass` liefert Schriftgröße und Textbreite in Leinwandpixeln,
 * `alleGebaeude` sind auch die namenlosen. Rein.
 */
export function namenSetzen(
  namen: readonly KartenName[],
  belegt: readonly Rect[],
  karte: { readonly w: number; readonly h: number },
  mass: (art: KartenNamenArt, text: string) => { readonly groesse: number; readonly breite: number },
  alleGebaeude: readonly Rect[] = [],
): GesetzterName[] {
  const voll = [...belegt];
  const out: GesetzterName[] = [];
  const haeuser = namen.filter((n) => n.art === 'gebaeude').map((n) => n.bezug);
  for (const n of namen) {
    const umbruch = zweizeilig(n.text);
    for (const zeilen of [[n.text], ...(umbruch ? [umbruch] : [])]) {
      const m = zeilen.map((z) => mass(n.art, z));
      const w = Math.max(...m.map((z) => z.breite)) + 4;
      const h = zeilen.length * m[0]!.groesse * ZEILE;
      const moeglich = [...lagen(n, w, h)].filter((f) => f.x >= 2 && f.y >= 2 && f.x + w <= karte.w - 2 && f.y + h <= karte.h - 2 && frei(f, voll));
      // Ein Gebäudename liegt nie auf einem anderen benannten Gebäude und möglichst auf gar keinem fremden, sonst wäre unklar,
      // wozu er gehört. Viertelnamen weichen den benannten Gebäuden aus, solange im Viertel Platz ist.
      const fremd = (r: Rect): boolean => frei(r, [n.bezug]);
      const ohneBenannte = moeglich.filter((f) => frei(f, n.art === 'gebaeude' ? haeuser.filter(fremd) : haeuser));
      const feld =
        n.art === 'gebaeude' ? (ohneBenannte.find((f) => frei(f, alleGebaeude.filter(fremd))) ?? ohneBenannte[0]) : ((n.art === 'viertel' ? ohneBenannte[0] : undefined) ?? moeglich[0]);
      if (!feld) continue;
      voll.push(feld);
      out.push({ ...n, zeilen, feld });
      break;
    }
  }
  return out;
}

/** P5: Namen der Viertel (größtes Rechteck je Gebiet) und der wichtigen Gebäude in Weltpixeln. */
export function weltNamen(
  welt: string | undefined,
  areas: readonly AreaSpec[],
  gebaeude: readonly { readonly rect: Rect; readonly style?: { readonly label?: string } }[],
): KartenName[] {
  const id = WELT_IDS.find((w) => w === welt);
  if (!id) return [];
  const viertel = areas.map((a): KartenName => ({
    art: 'viertel',
    text: a.name ?? ORTSTEIL_NAMEN[a.kind],
    bezug: a.rects.reduce((g, r) => (r.w * r.h > g.w * g.h ? r : g)),
  }));
  const haeuser = WICHTIGE_GEBAEUDE[id].flatMap((text): KartenName[] => {
    // Mehrere Gebäudeteile mit derselben Beschriftung (Rathaus Zahlenheim) bekommen einen gemeinsamen Namen.
    const teile = gebaeude.filter((b) => b.style?.label === text).map((b) => b.rect);
    if (!teile.length) return [];
    const x = Math.min(...teile.map((r) => r.x));
    const y = Math.min(...teile.map((r) => r.y));
    return [{ art: 'gebaeude', text, bezug: { x, y, w: Math.max(...teile.map((r) => r.x + r.w)) - x, h: Math.max(...teile.map((r) => r.y + r.h)) - y } }];
  });
  return [...viertel, ...haeuser];
}

/** Schriftgröße je Art als Anteil der Leinwandbreite: bei 1180×820 (Karte rund 650 px breit) etwa 16, 13 und 13 px. */
const SCHRIFT: Readonly<Record<KartenNamenArt, number>> = { viertel: 1 / 41, lehrkraft: 1 / 50, gebaeude: 1 / 50 };
const schriftart = (art: KartenNamenArt, breite: number): string => `${art === 'gebaeude' ? '600' : 'bold'} ${Math.round(breite * SCHRIFT[art])}px system-ui, sans-serif`;

export const KARTEN_LEGENDE = 'Weißer Kreis: du · Gelbe Raute: Lehrkraft · Lila Quadrat: besonderer Ort · Blauer Punkt: weitere Entdeckung · Oranger Ring: aktuelles Missionsziel';

export class Entdeckerkarte implements KartenZeichner {
  /** Zuletzt gezeichnete Marken (für Tests und Bildschirmleser-Zusammenfassung). */
  letzteMarken: KartenMarke[] = [];
  readonly legende = KARTEN_LEGENDE;
  /** ZW-E1: Route des Navis (Weltpunkte). */
  route: readonly { x: number; y: number }[] = [];

  constructor(
    private readonly core: GameCore,
    private readonly ziele: ZielQuelle | null,
    private readonly breite = 1300,
  ) {}

  get weltName(): string {
    return this.core.map.data.displayName;
  }

  zeichnen(canvas: HTMLCanvasElement, state: ProgressState): void {
    const d = this.core.map.data;
    const s = this.breite / d.width;
    canvas.width = this.breite;
    canvas.height = Math.round(d.height * s);
    canvas.dataset['marken'] = '';
    const ctx = canvas.getContext('2d');
    const marken = kartenMarken(state, this.core.map.spec?.places ?? [], this.core.providers);
    this.letzteMarken = marken;
    canvas.dataset['marken'] = marken.map((m) => m.id).join(' ');
    canvas.dataset['ziele'] = String(this.ziele?.aktuell.length ?? 0);
    if (!ctx) return;

    ctx.fillStyle = hex(COLORS.grass);
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = hex(COLORS.road);
    for (const r of d.roads) ctx.fillRect(r.x * s, r.y * s, r.w * s, r.h * s);
    for (const o of d.obstacles) {
      ctx.fillStyle = hex(o.kind === 'water' ? COLORS.water : o.kind === 'tree' ? COLORS.tree : COLORS.hedge);
      ctx.fillRect(o.x * s, o.y * s, Math.max(o.w * s, 1), Math.max(o.h * s, 1));
    }
    ctx.fillStyle = hex(COLORS.roofDark);
    ctx.strokeStyle = KARTEN_KONTUR;
    ctx.lineWidth = 1;
    for (const b of d.buildings) {
      ctx.fillRect(b.x * s, b.y * s, b.w * s, b.h * s);
      ctx.strokeRect(b.x * s, b.y * s, b.w * s, b.h * s);
    }

    const u = Math.max(3, canvas.width / 160);
    this.zeichneNamen(ctx, canvas, marken, s, u);
    ctx.lineWidth = Math.max(1, u / 3);
    ctx.strokeStyle = '#23272b';
    for (const m of marken) {
      const x = m.x * s;
      const y = m.y * s;
      ctx.beginPath();
      if (m.art === 'lehrkraft') {
        // LK-2: Raute mit Anfangsbuchstaben; den Namen setzt `zeichneNamen` (P5)
        zeichneLehrkraftMarke(ctx, m.id, x, y, u * 2.6);
        continue;
      } else if (m.art === 'besonderer-ort') {
        ctx.fillStyle = '#9b6bd6';
        ctx.rect(x - u * 1.2, y - u * 1.2, u * 2.4, u * 2.4);
      } else {
        ctx.fillStyle = '#4fa3e0';
        ctx.arc(x, y, u, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.stroke();
    }

    zeichneRoute(ctx, this.route, s, u);
    if (this.ziele) zeichneZiele(ctx, this.ziele.aktuell, s, u);

    const p = this.core.overworldPosition();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#23272b';
    ctx.lineWidth = Math.max(1, u / 2);
    ctx.beginPath();
    ctx.arc(p.x * s, p.y * s, u * 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  /** P5: Namen der Viertel, gefundener Lehrkräfte und wichtiger Gebäude, ohne Überdeckung; vor den Marken gezeichnet. */
  private zeichneNamen(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, marken: readonly KartenMarke[], s: number, u: number): void {
    const um = (p: { x: number; y: number }, r: number): Rect => ({ x: p.x * s - r, y: p.y * s - r, w: 2 * r, h: 2 * r });
    const spec = this.core.map.spec;
    const mal = (r: Rect): Rect => ({ x: r.x * s, y: r.y * s, w: r.w * s, h: r.h * s });
    const welt = weltNamen(spec?.id, spec?.areas ?? [], spec?.buildings ?? []).map((n) => ({ ...n, bezug: mal(n.bezug) }));
    const lehrkraefte = marken.filter((m) => m.art === 'lehrkraft').map((m): KartenName => ({ art: 'lehrkraft', text: getTeacher(m.id)?.displayName ?? '', bezug: um(m, u * 2.6) }));
    const belegt = [
      ...marken.map((m) => um(m, u * (m.art === 'lehrkraft' ? 2.8 : 1.5))),
      ...(this.ziele?.aktuell ?? []).map((z) => um(z, u * 2.8)),
      um(this.core.overworldPosition(), u * 1.7),
    ];
    // Reihenfolge = Vorrang: gefundene Lehrkräfte, Viertel (im Viertel verschiebbar), Gebäude.
    const gesetzt = namenSetzen([...lehrkraefte, ...welt], belegt, { w: canvas.width, h: canvas.height }, (art, text) => {
      ctx.font = schriftart(art, canvas.width);
      return { groesse: canvas.width * SCHRIFT[art], breite: ctx.measureText(text).width };
    }, this.core.map.data.buildings.map(mal));
    canvas.dataset['namen'] = gesetzt.map((n) => n.text).join('|');
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    for (const n of gesetzt) {
      ctx.font = schriftart(n.art, canvas.width);
      // Viertel hell auf dunklem Rand, alles andere dunkel auf hellem Rand: Form und Helligkeit, nicht nur Farbe.
      ctx.strokeStyle = n.art === 'viertel' ? '#23272b' : 'rgba(255, 255, 255, 0.92)';
      ctx.fillStyle = n.art === 'viertel' ? '#ffffff' : '#23272b';
      ctx.lineWidth = u * (n.art === 'viertel' ? 0.75 : 0.6);
      n.zeilen.forEach((z, i) => {
        const y = n.feld.y + ((i + 0.5) * n.feld.h) / n.zeilen.length;
        ctx.strokeText(z, n.feld.x + n.feld.w / 2, y);
        ctx.fillText(z, n.feld.x + n.feld.w / 2, y);
      });
    }
    ctx.restore();
  }
}
