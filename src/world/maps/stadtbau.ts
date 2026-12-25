import { deriveBarrier, roadRect } from '../spec/derive';
import {
  PLAYER_START_CLEARANCE,
  ROAD_CLASS_WIDTH,
  type AreaKind,
  type BuildingFeature,
  type BuildingStyle,
  type DecorationKind,
  type PlatzMotiv,
  type PlazaSurface,
  type RectSpec,
  type Stadtstil,
} from '../spec/types';
import { HAEUSER } from '../../interiors/haeuser';
import { DECORATION_PHYSICS } from './zahlenheim/ausstattung';
import { MapKit } from './zahlenheim/kit';

/**
 * Baukasten der Welten 3 und 4 (W3-2, W4-2). Er ergänzt das `MapKit` um Gebäude mit frei wählbarer Beschriftung, Häuserblöcke,
 * offene Plätze mit Pollerkranz und Ausstattung, die Fahrbahnen, Gebäude und Zugänge von selbst freihält. Alles landet in der
 * einen semantischen Quelle (WorldSpec v2); Kollision und Darstellung werden wie bei Zahlenheim daraus abgeleitet.
 */

/** Bauweise je Stadt: Achsenburg weiß mit Schieferdächern, Wurzelburg Fachwerk mit Schindel- und Moosdächern. */
interface Bauweise {
  dach: readonly number[];
  wand: readonly number[];
  /** Zusätzliche Details je Bauart. */
  details: Partial<Record<Bauart, readonly BuildingFeature[]>>;
  /** Abweichende Farben je Bauart. */
  farben: Partial<Record<Bauart, Partial<Pick<BuildingStyle, 'wall' | 'roofColor'>>>>;
  /** Baumarten (Varianten), aus denen Haine und Einzelbäume gemischt werden. */
  baeume: readonly number[];
}
const BAUWEISE: Record<Stadtstil, Bauweise> = {
  achsenburg: {
    dach: [0x556070, 0x75828f, 0x556070, 0x3a4250, 0x1d4f78],
    wand: [0xfbf3de, 0xfbf3de, 0xf0e1c7, 0xc9edf0],
    details: { wohnhaus: ['gesims'], buergerhaus: ['gesims'], rathaus: ['kuppel'], amt: ['kuppel'], bahnhof: ['kuppel'] },
    farben: {
      rathaus: { wall: 0xfbf3de, roofColor: 0x556070 },
      kaufhaus: { wall: 0xfbf3de, roofColor: 0x1d4f78 },
      kirche: { roofColor: 0x3a4250 },
      schule: { wall: 0xfbf3de, roofColor: 0x556070 },
      amt: { wall: 0xfbf3de, roofColor: 0x75828f },
      bahnhof: { wall: 0xf0e1c7, roofColor: 0x3a4250 },
      burg: { wall: 0xf0e1c7, roofColor: 0x1d4f78 },
      bauernhof: { roofColor: 0x556070 },
      vereinsheim: { wall: 0xfbf3de, roofColor: 0x1d4f78 },
    },
    baeume: [6, 6, 7, 0, 1, 2],
  },
  wurzelburg: {
    dach: [0x7a5434, 0x5c3a26, 0x2a5a28, 0x8d5a3b, 0x4f8a2a, 0x6e6461],
    wand: [0xf0e1c7, 0xd4ae6e, 0xebc09b, 0xfbf3de],
    details: { wohnhaus: ['fachwerk', 'moos'], buergerhaus: ['fachwerk'], bauernhof: ['moos'], scheune: ['moos'], huette: ['moos'], burg: ['moos'], stein: ['moos'], vereinsheim: ['moos'] },
    farben: {
      rathaus: { wall: 0xebc09b, roofColor: 0x2a5a28 },
      kaufhaus: { wall: 0xebc09b, roofColor: 0x5c3a26 },
      kirche: { roofColor: 0x5c3a26 },
      schule: { wall: 0xd4ae6e, roofColor: 0x2a5a28 },
      amt: { wall: 0xebc09b, roofColor: 0x5c3a26 },
      bahnhof: { wall: 0xd4ae6e, roofColor: 0x2a5a28 },
      bauernhof: { roofColor: 0x5c3a26 },
      scheune: { roofColor: 0x5c3a26 },
      vereinsheim: { roofColor: 0x2a5a28 },
    },
    baeume: [5, 5, 1, 3, 0, 8, 9],
  },
};

const HALLE: readonly number[] = [0x6f7478, 0x5f6468, 0x7a7f83, 0x686d71];

/** Stabile Streuung aus einer Kennung (kein Zufall: gleiche Karte, gleiche Farben). */
export function streuung(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Bauarten: Vorgaben für Dach, Wand und Details. `module` wählt die vorhandene Fassadengestaltung (`FASSADE_JE_MODUL`),
 * die Beschriftung kommt immer von der Karte.
 */
const BAUART = {
  wohnhaus: { module: 'wohnhaus', roof: 'sattel', storeys: 2, features: ['schornstein', 'gaube'] },
  buergerhaus: { module: 'buergerhaus', roof: 'sattel', storeys: 3, features: ['schornstein', 'gaube'] },
  laden: { module: 'laden', roof: 'sattel', storeys: 2, features: ['markise', 'schild', 'schornstein'] },
  kaufhaus: { module: 'geschaeftshaus', roof: 'walm', wall: 0xf0e1c7, storeys: 3, features: ['markise', 'schild', 'fahne', 'turm'] },
  rathaus: { module: 'rathaus', roof: 'walm', wall: 0xe8dcc0, roofColor: 0xa04f34, storeys: 3, features: ['turm', 'uhr', 'fahne', 'schornstein'] },
  kirche: { module: 'kirche', roof: 'sattel', wall: 0xd6c6a6, roofColor: 0x8a4a33, storeys: 3, features: ['turm', 'uhr', 'kreuz'] },
  schule: { module: 'schule', roof: 'sattel', wall: 0xe8dcc0, roofColor: 0xa9542f, storeys: 2, bays: 3, features: ['gaube', 'vordach', 'schornstein'] },
  amt: { module: 'bibliothek', roof: 'walm', wall: 0xefe6d0, roofColor: 0x9e4f34, storeys: 2, features: ['vordach', 'schornstein'] },
  bahnhof: { module: 'bibliothek', roof: 'walm', wall: 0xd4ae6e, roofColor: 0x8f4a30, storeys: 2, features: ['vordach', 'turm', 'uhr'] },
  halle: { module: 'gewerbehalle', roof: 'flach', wall: 0xcfd2d4, pattern: 'dach', storeys: 1, features: ['lichtkuppel', 'tor'] },
  markt: { module: 'supermarkt', roof: 'flach', wall: 0xcfd2d4, roofColor: 0x7a7f83, pattern: 'dach', storeys: 1, features: ['lichtkuppel', 'vordach'] },
  werk: { module: 'werkstatt', roof: 'flach', wall: 0xd4d7d9, roofColor: 0x6f7478, pattern: 'dach', storeys: 1, features: ['tor', 'silo'] },
  modern: { module: 'labor', roof: 'flach', wall: 0xbfc6c9, roofColor: 0x5f6468, pattern: 'dach', storeys: 1, features: ['lichtkuppel'] },
  burg: { module: 'eiskeller', roof: 'walm', wall: 0xb9b2a4, roofColor: 0x6e6461, storeys: 3, features: ['turm', 'fahne'] },
  turm: { module: 'eiskeller', roof: 'zelt', wall: 0xc9c1ba, roofColor: 0x9a3324, storeys: 4, features: ['turm'] },
  stein: { module: 'eiskeller', roof: 'zelt', wall: 0xb9b2a4, roofColor: 0x6b6257, storeys: 1, features: ['tor'] },
  bauernhof: { module: 'bauernhaus', roof: 'sattel', wall: 0xe0c9a0, roofColor: 0xa9542f, storeys: 2, features: ['schornstein', 'gaube', 'vordach'] },
  scheune: { module: 'scheune', roof: 'sattel', wall: 0xc3a878, roofColor: 0x7a5230, storeys: 1, features: ['tor'] },
  huette: { module: 'huette', roof: 'pult', wall: 0xc3a878, roofColor: 0x6b6257, storeys: 1, features: ['vordach'] },
  vereinsheim: { module: 'vereinsheim', roof: 'sattel', wall: 0xe0c9a0, roofColor: 0xb8603f, storeys: 1, bays: 2, features: ['vordach', 'schornstein'] },
  bude: { module: 'huette', roof: 'zelt', wall: 0xf0e1c7, roofColor: 0xdc3132, storeys: 1, features: ['fahne'] },
} as const satisfies Record<string, Partial<Omit<BuildingStyle, 'label'>> & Pick<BuildingStyle, 'module' | 'roof'>>;

export type Bauart = keyof typeof BAUART;

export interface BlockOptionen {
  bauart?: Bauart;
  /** Durchgang zwischen den Häusern (px); Standard 48. */
  gasse?: number;
  /** Zellen (Zeile, Spalte), die frei bleiben. */
  frei?: readonly (readonly [number, number])[];
  /** IM-3: Zellen (Zeile, Spalte), auf denen statt eines Hauses ein Garten oder Hof liegt. */
  gaerten?: readonly (readonly [number, number])[];
  /** Beschriftung je Haus aus dem Grundriss, sonst keine. */
  schild?: (r: RectSpec) => string | undefined;
}

const ueberlappt = (a: RectSpec, b: RectSpec): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const erweitert = (r: RectSpec, m: number): RectSpec => ({ x: r.x - m, y: r.y - m, w: r.w + 2 * m, h: r.h + 2 * m });
const raster = (v: number): number => Math.round(v / 16) * 16;

/** IM-3: Gestaltung der Freiflächen in den Häuserblöcken. */
export const GARTENARTEN = ['bauerngarten', 'spielhof', 'obstwiese', 'innenhof'] as const;
export interface Garten {
  readonly art: (typeof GARTENARTEN)[number];
  readonly rect: RectSpec;
}

export class StadtBau extends MapKit {
  /** Angelegte Gärten und Höfe; der Ausstatter richtet sie ein. */
  readonly gaerten: Garten[] = [];

  constructor(readonly breite: number, readonly hoehe: number, readonly stil: Stadtstil) {
    super();
  }

  /** Stadtbereich mit eigenem Namen für die Ortsanzeige. */
  viertel(id: string, name: string, kind: AreaKind, rect: RectSpec): void {
    this.areas.push({ id: `viertel-${id}`, name, kind, rects: [rect] });
  }

  /** Einzelnes Gebäude auf eigenem Grundstück. */
  haus(id: string, area: AreaKind, art: Bauart, x: number, y: number, w: number, h: number, label?: string, extra: Partial<BuildingStyle> = {}): void {
    const bw = BAUWEISE[this.stil];
    const v: Partial<BuildingStyle> & Pick<BuildingStyle, 'module' | 'roof'> = {
      ...BAUART[art],
      ...bw.farben[art],
      features: [...BAUART[art].features, ...(bw.details[art] ?? [])],
    };
    const s = streuung(id);
    const ridge = w >= h ? 'h' : 'v';
    const wohnen = art === 'wohnhaus' || art === 'buergerhaus';
    const style: BuildingStyle = {
      wall: bw.wand[(s >>> 3) % bw.wand.length]!,
      roofColor: (art === 'halle' ? HALLE : bw.dach)[s % (art === 'halle' ? HALLE.length : bw.dach.length)]!,
      ridge,
      ...(wohnen ? { bays: Math.min(4, Math.max(1, Math.round(Math.max(w, h) / 150))) } : {}),
      ...v,
      ...extra,
      ...(label ? { label } : {}),
    };
    this.lot(`lot-${id}`, area, art, x, y, w, h, label);
    this.buildings.push({ id: `bau-${id}`, lotId: `lot-${id}`, typeId: style.module, rect: { x, y, w, h }, style });
  }

  /**
   * GO-1: Gibt Häusern eines Blocks nachträglich Schild und Bauart (betretbarer Betrieb). Grundriss und damit Wege, Ausstattung
   * und Kollision bleiben gleich. Zeile: Kurzname des Hauses, Beschriftung, Bauart, bei Bedarf eigenes Gebäudemodul.
   */
  widme(...zeilen: readonly (readonly [haus: string, label: string, art: Bauart, extra?: Partial<BuildingStyle>])[]): void {
    for (const [haus, label, art, extra] of zeilen) {
      const i = this.buildings.findIndex((b) => b.id === `bau-${haus}`);
      const alt = this.buildings[i];
      const lot = this.lots.findIndex((l) => l.id === alt?.lotId);
      if (!alt || lot < 0) throw new Error(`widme: Gebäude ${haus} fehlt`);
      const { x, y, w, h } = alt.rect;
      const area = this.lots[lot]!.area;
      this.haus(haus, area, art, x, y, w, h, label, extra);
      this.buildings[i] = this.buildings.pop()!;
      this.lots[lot] = this.lots.pop()!;
    }
  }

  /** GO-2: Beschriftet die begehbaren Wohnhäuser (`interiors/haeuser.ts`); Aussehen und Grundriss bleiben unverändert. */
  beschrifteWohnhaeuser(): void {
    for (const h of HAEUSER) {
      if (h.welt !== this.stil) continue;
      const i = this.buildings.findIndex((b) => b.id === h.bau);
      if (i < 0) throw new Error(`Wohnhaus ${h.name}: Gebäude ${h.bau} fehlt`);
      const b = this.buildings[i]!;
      this.buildings[i] = { ...b, style: { ...b.style!, label: h.label } };
    }
  }

  /** Häuserblock: gleichmäßig geteiltes Rechteck mit Durchgängen; die Häuser stehen an den Außenkanten bündig. */
  block(id: string, area: AreaKind, x0: number, y0: number, x1: number, y1: number, spalten: number, zeilen: number, o: BlockOptionen = {}): void {
    const g = o.gasse ?? 48;
    const w = (x1 - x0 - (spalten - 1) * g) / spalten;
    const h = (y1 - y0 - (zeilen - 1) * g) / zeilen;
    for (let z = 0; z < zeilen; z++) {
      for (let s = 0; s < spalten; s++) {
        if (o.frei?.some(([fz, fs]) => fz === z && fs === s)) continue;
        const l = raster(x0 + s * (w + g));
        const t = raster(y0 + z * (h + g));
        const r = { x: l, y: t, w: raster(x0 + s * (w + g) + w) - l, h: raster(y0 + z * (h + g) + h) - t };
        if (o.gaerten?.some(([gz, gs]) => gz === z && gs === s)) {
          this.garten(`${id}-${z + 1}${s + 1}`, r);
          continue;
        }
        this.haus(`${id}-${z + 1}${s + 1}`, area, o.bauart ?? 'wohnhaus', r.x, r.y, r.w, r.h, o.schild?.(r));
      }
    }
  }

  /** Garten oder Hof statt eines Hauses; die Arten wechseln der Reihe nach, damit jeder Block anders aussieht. */
  private garten(id: string, rect: RectSpec): void {
    const art = GARTENARTEN[this.gaerten.length % GARTENARTEN.length]!;
    const boden = { bauerngarten: 'garten', spielhof: 'hof', obstwiese: 'liegewiese', innenhof: 'pflaster' } as const;
    this.terr(`gelaende-garten-${id}`, boden[art], rect);
    this.gaerten.push({ art, rect });
  }

  /** Autofreier Platz, der ringsum offen ist: Pollerkranz statt Zaun, zu Fuß von überall begehbar. */
  offenerPlatz(id: string, name: string, rect: RectSpec, surface: PlazaSurface, motiv?: PlatzMotiv): void {
    const { x, y, w, h } = rect;
    const ids = ['n', 's', 'w', 'e'].map((k) => `${id}-poller-${k}`);
    this.barrier(ids[0]!, x, y, x + w, y);
    this.barrier(ids[1]!, x, y + h, x + w, y + h);
    this.barrier(ids[2]!, x, y, x, y + h);
    this.barrier(ids[3]!, x + w, y, x + w, y + h);
    this.plazas.push({ id, name, rect: { ...rect }, carFree: true, enclosure: ids, surface, ...(motiv ? { motiv } : {}) });
  }

  /** Stadtgebiet und Rand: ringsum feste Fläche in der angegebenen Breite. */
  rand(kind: 'wald' | 'wasser' | 'bahn' | 'huegel' | 'schotter', seite: 'n' | 's' | 'w' | 'e', tiefe: number, id = `gelaende-rand-${seite}`, versatz: readonly [number, number] = [0, 0]): void {
    const { breite: B, hoehe: H } = this;
    const [a, b] = versatz;
    const r =
      seite === 'n' ? { x: a, y: 0, w: B - a - b, h: tiefe }
      : seite === 's' ? { x: a, y: H - tiefe, w: B - a - b, h: tiefe }
      : seite === 'w' ? { x: 0, y: a, w: tiefe, h: H - a - b }
      : { x: B - tiefe, y: a, w: tiefe, h: H - a - b };
    this.terr(id, kind, r, true);
  }
}

/** Setzt Ausstattung nur dort, wo sie nichts verstellt. Nach Straßen, Plätzen, Gebäuden, Parkplätzen und Orten anlegen. */
export class Ausstatter {
  private readonly belegt: RectSpec[];
  private readonly freihalten: RectSpec[] = [];
  private n = 0;

  constructor(private readonly k: StadtBau, reserviert: readonly RectSpec[] = []) {
    this.belegt = [
      ...reserviert,
      ...k.roads.map(roadRect),
      ...k.turnAreas.map((t) => t.rect),
      // Vor Gebäuden bleibt ein Laufstreifen frei, damit keine Lücken entstehen, in denen die Spielfigur hängen bleibt.
      ...k.buildings.map((b) => erweitert(b.rect, 4)),
      ...k.terrain.filter((t) => t.solid).map((t) => t.rect),
      ...k.props.map((p) => p.rect),
      ...k.parking.map((p) => {
        const quer = Math.abs(Math.cos(p.heading)) >= Math.abs(Math.sin(p.heading));
        return quer ? { x: p.x - 26, y: p.y - 15, w: 52, h: 30 } : { x: p.x - 15, y: p.y - 26, w: 30, h: 52 };
      }),
      ...k.places.map((p) => ({ x: p.x - 20, y: p.y - 20, w: 40, h: 40 })),
    ];
    for (const b of k.barriers) {
      const d = deriveBarrier(b);
      if (typeof d !== 'string') this.freihalten.push(erweitert(d.line, 24));
    }
    for (const t of k.turnAreas) this.freihalten.push(erweitert(t.rect, 24));
    const s = k.playerStart;
    const c = PLAYER_START_CLEARANCE;
    if (s) this.belegt.push({ x: s.x - c, y: s.y - c, w: 2 * c, h: 2 * c });
  }

  put(kind: DecorationKind, x: number, y: number, w: number, h: number, variant = 0): boolean {
    const rect = { x, y, w, h };
    if (x < 0 || y < 0 || x + w > this.k.breite || y + h > this.k.hoehe) return false;
    if (this.belegt.some((b) => ueberlappt(rect, b))) return false;
    const physik = DECORATION_PHYSICS[kind];
    if (physik && this.freihalten.some((g) => ueberlappt(rect, g))) return false;
    this.n += 1;
    this.k.decorations.push({
      id: `ausst-${kind}-${String(this.n).padStart(4, '0')}`,
      kind,
      rect,
      channel: physik?.channel ?? 'keiner',
      variant,
      ...(physik?.collider ? { collider: physik.collider(rect) } : {}),
    });
    this.belegt.push(rect);
    return true;
  }

  get gartenflaechen(): readonly RectSpec[] {
    return this.k.gaerten.map((g) => g.rect);
  }

  /** WL-1: Kulisse mit eigenem Bild. `fest`: Kollision auf der ganzen Fläche oder auf einem Teil davon (relativ zu `rect`). `aufFels`: begehbares Bild darf auf festen Flächen (Fels, Wasser) liegen. */
  kulisse(motiv: string, rect: RectSpec, fest: boolean | RectSpec, variant = 0, aufFels = false): boolean {
    if (rect.x < 0 || rect.y < 0 || rect.x + rect.w > this.k.breite || rect.y + rect.h > this.k.hoehe) return false;
    const belegt = !aufFels ? this.belegt : this.belegt.filter((b) => !this.k.terrain.some((t) => t.solid && t.rect === b));
    if (belegt.some((b) => ueberlappt(rect, b))) return false;
    if (fest && this.freihalten.some((g) => ueberlappt(rect, g))) return false;
    this.n += 1;
    this.k.decorations.push({
      id: `ausst-kulisse-${String(this.n).padStart(4, '0')}`,
      kind: 'kulisse',
      motiv,
      rect: { ...rect },
      channel: fest ? 'beide' : 'keiner',
      variant,
      ...(typeof fest === 'object' ? { collider: { x: rect.x + fest.x, y: rect.y + fest.y, w: fest.w, h: fest.h } } : {}),
    });
    this.belegt.push({ ...rect });
    return true;
  }

  baum(x: number, y: number, groesse = 26): boolean {
    const arten = BAUWEISE[this.k.stil].baeume;
    return this.put('baum', x, y, groesse, groesse, arten[streuung(`${x}/${y}`) % arten.length]!);
  }

  /** Lockerer Baumbestand auf versetztem Raster; `dichte` 0–1. */
  hain(r: RectSpec, abstand: number, dichte = 0.7): void {
    for (let j = 0, y = r.y + 12; y + 30 < r.y + r.h; y += abstand, j++) {
      for (let x = r.x + 12 + (j % 2) * (abstand / 2); x + 30 < r.x + r.w; x += abstand) {
        const s = streuung(`hain-${x}-${y}`);
        if ((s % 100) / 100 >= dichte) continue;
        this.baum(x + ((s >>> 8) % 24), y + ((s >>> 14) % 24), 26 + ((s >>> 20) % 3) * 4);
      }
    }
  }

  /** IM-3: Gärten und Höfe der Häuserblöcke einrichten. Jede Freifläche bleibt begehbar (Test). */
  gaertenEinrichten(): void {
    for (const { art, rect: r } of this.k.gaerten) {
      const [cx, cy] = [r.x + r.w / 2, r.y + r.h / 2];
      if (art === 'bauerngarten') {
        // Beete in Reihen, dahinter ein Obstbaum und eine Bank
        const l = Math.min(140, r.w - 80);
        for (let y = r.y + 24; y + 12 < r.y + r.h - 56; y += 44) this.put('hecke', cx - l / 2, y, l, 12);
        this.baum(r.x + 14, r.y + r.h - 44, 30);
        this.put('bank', cx - 17, r.y + r.h - 28, 34, 16);
      } else if (art === 'spielhof') {
        this.put('sandkasten', r.x + 20, r.y + 20, 72, 48);
        if (r.w >= 176) this.put('schaukel', r.x + r.w - 92, r.y + 24, 72, 32);
        this.put('bank', cx - 17, r.y + r.h - 34, 34, 16);
        this.baum(r.x + r.w - 46, r.y + r.h - 50, 30);
      } else if (art === 'obstwiese') {
        this.hain({ x: r.x, y: r.y, w: r.w, h: r.h }, 64, 0.85);
      } else {
        this.baum(cx - 17, cy - 17, 34);
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) this.put('blumenkuebel', cx + dx * (r.w / 2 - 30) - 14, cy + dy * (r.h / 2 - 26) - 10, 28, 20);
        this.put('bank', cx - 17, cy + 40, 34, 16);
      }
    }
  }

  /** Heckenreihen (Weinreben, Beete) mit Durchgängen. */
  reihen(r: RectSpec, laenge: number, gasse: number, abstand: number): void {
    for (let y = r.y; y + 12 <= r.y + r.h; y += abstand) {
      for (let x = r.x; x + laenge <= r.x + r.w; x += laenge + gasse) this.put('hecke', x, y, laenge, 12);
    }
  }

  baenke(...punkte: readonly (readonly [number, number])[]): void {
    for (const [x, y] of punkte) this.put('bank', x, y, 34, 16);
  }

  /** Laternen auf den Gehwegen, je Straße abwechselnd auf beiden Seiten. */
  laternen(schritt = 360): void {
    for (const r of this.k.roads) {
      if (r.sidewalks === 'none') continue;
      const ab = (r.width ?? ROAD_CLASS_WIDTH[r.roadClass]) / 2 + 8;
      let i = 0;
      for (let t = r.from + 140; t < r.to - 80; t += schritt / 2, i++) {
        const quer = r.at + (i % 2 ? ab : -ab) - 5;
        if (r.axis === 'h') this.put('laterne', t - 5, quer, 10, 10);
        else this.put('laterne', quer, t - 5, 10, 10);
      }
    }
  }
}
