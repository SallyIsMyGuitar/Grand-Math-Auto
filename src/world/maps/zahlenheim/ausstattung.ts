import { deriveBarrier, roadRect } from '../../spec/derive';
import { PLAYER_START_CLEARANCE, ROAD_CLASS_WIDTH, type CollisionChannel, type DecorationKind, type DecorationSpec, type PlazaSurface, type RectSpec } from '../../spec/types';
import type { MapKit } from './kit';

/**
 * Ausstattung Zahlenheims (Paket 3): Straßenlaternen, Bäume, Bänke, Marktstände, Brunnen, Fahrradständer, Hecken,
 * Liegen, Tore, Spielplatzgeräte und Tankstellenausstattung. Massive Objekte tragen einen Kollisionskanal und – wo die
 * sichtbare Fläche größer ist als das Hindernis (Baumkrone, Laternenmast) – eine passende Kollisionsfläche (ZH-R02);
 * leichte oder begehbare Ausstattung (Liegen, Fahrradständer, Sandkasten, Tore, Überdachung) bleibt reine Darstellung.
 * Objekte, die auf einer Fahrbahn, einer Wendefläche, einem Gebäude, einer festen Fläche, einem Poller-Tor, einem
 * Parkplatz, einem Ortspunkt oder im Freihaltebereich des Spielerstarts lägen, werden nicht gesetzt.
 */

const overlaps = (a: RectSpec, b: RectSpec): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const grow = (r: RectSpec, m: number): RectSpec => ({ x: r.x - m, y: r.y - m, w: r.w + 2 * m, h: r.h + 2 * m });

const TREE_SIZES: Record<string, number> = { baum: 26, strauch: 18 };

type Footprint = (r: RectSpec) => RectSpec;
/** Quadrat der Kantenlänge `size` in der Mitte der sichtbaren Fläche (Baumstamm, Laternenmast). */
const core = (size: number): Footprint => (r) => ({ x: r.x + (r.w - size) / 2, y: r.y + (r.h - size) / 2, w: size, h: size });
/** Sichtbare Fläche, rundum um `d` verkleinert (runde Objekte in quadratischer Fläche). */
const shrink = (d: number): Footprint => (r) => ({ x: r.x + d, y: r.y + d, w: r.w - 2 * d, h: r.h - 2 * d });
/** Dünner Streifen entlang der langen Seite (Schaukelgestell, Wippe). */
const strip = (thickness: number): Footprint => (r) => (r.w >= r.h
  ? { x: r.x, y: r.y + (r.h - thickness) / 2, w: r.w, h: thickness }
  : { x: r.x + (r.w - thickness) / 2, y: r.y, w: thickness, h: r.h });

/**
 * Physik je Ausstattungsart: Kanal und Kollisionsfläche. Fehlt ein Eintrag, ist die Art reine Darstellung. Alle Kollider
 * liegen innerhalb der sichtbaren Fläche (Validator).
 */
export const DECORATION_PHYSICS: Readonly<Partial<Record<DecorationKind, { channel: CollisionChannel; collider?: Footprint }>>> = {
  baum: { channel: 'beide', collider: core(10) },
  strauch: { channel: 'beide', collider: shrink(3) },
  laterne: { channel: 'beide', collider: core(6) },
  bank: { channel: 'beide' },
  marktstand: { channel: 'beide' },
  kulisse: { channel: 'beide' },
  brunnen: { channel: 'beide', collider: shrink(4) },
  blumenkuebel: { channel: 'beide' },
  container: { channel: 'beide' },
  palette: { channel: 'beide' },
  hecke: { channel: 'beide' },
  schaukel: { channel: 'beide', collider: strip(8) },
  rutsche: { channel: 'beide' },
  wippe: { channel: 'beide', collider: strip(8) },
  klettergeruest: { channel: 'beide' },
  zapfsaeule: { channel: 'beide' },
  kulisse: { channel: 'beide' },
};

/** Parkplatzumriss (Darstellung: 52 × 30 px quer bzw. 30 × 52 px längs). */
const parkingRect = (p: { x: number; y: number; heading: number }): RectSpec => {
  const horizontal = Math.abs(Math.cos(p.heading)) >= Math.abs(Math.sin(p.heading));
  const w = horizontal ? 52 : 30;
  const h = horizontal ? 30 : 52;
  return { x: p.x - w / 2, y: p.y - h / 2, w, h };
};

/** Setzt ein Ausstattungsobjekt, sofern die Fläche frei ist; liefert `true`, wenn es gesetzt wurde. */
export type Setzer = (kind: DecorationKind, rect: RectSpec, variant?: number, area?: string) => boolean;

/**
 * Setzer für die Ausstattung einer Karte (von allen Welten genutzt): hält Fahrbahnen, Wendeflächen, Gebäude, feste Flächen,
 * Poller-Tore, Parkplätze, Ortspunkte und den Spielerstart frei. Erst aufrufen, wenn alle übrigen Kartenteile stehen.
 */
export function ausstattungsSetzer(k: MapKit, width: number, height: number): Setzer {
  const busy: RectSpec[] = [
    ...k.roads.map(roadRect),
    ...k.turnAreas.map((t) => t.rect),
    ...k.buildings.map((b) => b.rect),
    ...k.terrain.filter((t) => t.solid).map((t) => t.rect),
    ...k.props.map((p) => p.rect),
    ...k.parking.map(parkingRect),
    // Ortspunkte (Lehrkräfte, besondere und Entdeckungsorte) bleiben frei: 40 × 40 px um den Punkt
    ...k.places.map((p) => ({ x: p.x - 20, y: p.y - 20, w: 40, h: 40 })),
  ];
  // Poller-Tore einschließlich ihrer Zugangsbereiche (24 px davor und dahinter) und Wendeflächen bleiben frei begehbar: Dort stehen keine
  // massiven Objekte (nicht kollidierende Ausstattung wie Tore oder Liegen darf hineinragen).
  const gateZones: RectSpec[] = [];
  for (const b of k.barriers) {
    const d = deriveBarrier(b);
    if (typeof d !== 'string') gateZones.push(grow(d.line, 24));
  }
  // Wendeflächen bleiben samt 24-px-Saum frei von massiver Ausstattung: Ein Laternenpfahl am Rand würde die Wende der
  // Fahrzeugkreise stören (ZH-R01, Brückenstraße).
  for (const t of k.turnAreas) gateZones.push(grow(t.rect, 24));
  // Freihaltebereich um den Spielerstart: Quadrat um den Kreis mit Radius PLAYER_START_CLEARANCE.
  const start = k.playerStart;
  if (start) busy.push({ x: start.x - PLAYER_START_CLEARANCE, y: start.y - PLAYER_START_CLEARANCE, w: 2 * PLAYER_START_CLEARANCE, h: 2 * PLAYER_START_CLEARANCE });

  const fixedBusy = [...busy];
  let n = 0;
  /**
   * Setzt ein Objekt, sofern die Fläche frei ist; jedes gesetzte Objekt reserviert seine Fläche. Überdachungen
   * (`tankdach`) liegen über anderen Objekten und reservieren nichts; sie prüfen nur gegen die festen Hindernisse.
   */
  return (kind, rect, variant = 0, area = 'allg') => {
    if (rect.x < 0 || rect.y < 0 || rect.x + rect.w > width || rect.y + rect.h > height) return false;
    const overlay = kind === 'tankdach';
    if ((overlay ? fixedBusy : busy).some((b) => overlaps(rect, b))) return false;
    const physics = DECORATION_PHYSICS[kind];
    if (physics && gateZones.some((g) => overlaps(rect, g))) return false;
    n += 1;
    const spec: DecorationSpec = {
      id: `ausst-${area}-${kind}-${String(n).padStart(3, '0')}`,
      kind,
      rect,
      channel: physics?.channel ?? 'keiner',
      variant,
      ...(physics?.collider ? { collider: physics.collider(rect) } : {}),
    };
    k.decorations.push(spec);
    if (!overlay) busy.push(rect);
    return true;
  };
}

/** Straßenlaternen auf den Gehwegen; Haupt-, Quartier- und Gewerbestraßen beidseitig. */
export function strassenlaternen(k: MapKit, put: Setzer, sidewalk = 16, dehnung = 1): void {
  for (const r of k.roads) {
    if (r.sidewalks === 'none') continue;
    const w = r.width ?? ROAD_CLASS_WIDTH[r.roadClass];
    const both = r.roadClass === 'haupt' || r.roadClass === 'quartier' || r.roadClass === 'gewerbe';
    const sides = both ? [-1, 1] : [1];
    const step = (r.roadClass === 'haupt' ? 280 : 320) * dehnung;
    let i = 0;
    for (let t = r.from + 140; t < r.to - 80; t += step, i++) {
      for (const side of sides) {
        const off = w / 2 + sidewalk / 2;
        const rect = r.axis === 'h'
          ? { x: t - 5, y: r.at + side * off - 5, w: 10, h: 10 }
          : { x: r.at + side * off - 5, y: t - 5, w: 10, h: 10 };
        put('laterne', rect, 0, `strasse-${r.id}`);
      }
    }
  }
}

export function addAusstattung(k: MapKit, width: number, height: number): void {
  const put = ausstattungsSetzer(k, width, height);

  // ── Marktplatz: Marktstände, Brunnen, Laternen ──────────────────────────────────────────────────────────────
  // Die Südreihe lässt den Spielerstart (2720, 2040) frei (ZH-R02); ein Stand weniger links, einer rechts davon.
  const markt = k.plazas.find((p) => p.id === 'markt')?.rect;
  if (markt) {
    const stalls: [number, number, number][] = [
      [markt.x + 60, markt.y + 26, 0], [markt.x + 138, markt.y + 26, 1], [markt.x + 216, markt.y + 26, 0],
      [markt.x + 18, markt.y + 262, 1], [markt.x + 68, markt.y + 262, 0], [markt.x + 208, markt.y + 262, 1],
    ];
    for (const [x, y, v] of stalls) put('marktstand', { x, y, w: 44, h: 30 }, v, 'markt');
    put('brunnen', { x: markt.x + markt.w / 2 - 26, y: markt.y + markt.h / 2 - 26, w: 52, h: 52 }, 0, 'markt');
    for (const [dx, dy] of [[16, 16], [markt.w - 28, 16], [16, markt.h - 28], [markt.w - 28, markt.h - 28]] as const) {
      put('laterne', { x: markt.x + dx, y: markt.y + dy, w: 10, h: 10 }, 0, 'markt');
    }
  }

  // ── Spielplatz: Schaukel, Rutsche, Wippe, Klettergerüst, Sandkasten und Bänke ─────────────────────────────────
  const spielplatz = k.plazas.find((p) => p.id === 'spielplatz')?.rect;
  if (spielplatz) {
    const { x, y } = spielplatz;
    put('schaukel', { x: x + 16, y: y + 30, w: 72, h: 32 }, 0, 'spielplatz');
    put('sandkasten', { x: x + 40, y: y + 92, w: 72, h: 48 }, 0, 'spielplatz');
    put('rutsche', { x: x + 320, y: y + 40, w: 28, h: 64 }, 0, 'spielplatz');
    put('klettergeruest', { x: x + 360, y: y + 84, w: 48, h: 48 }, 0, 'spielplatz');
    put('wippe', { x: x + 200, y: y + 100, w: 64, h: 16 }, 0, 'spielplatz');
    put('bank', { x: x + 128, y: y + 126, w: 34, h: 16 }, 0, 'spielplatz');
    put('bank', { x: x + 280, y: y + 24, w: 34, h: 16 }, 0, 'spielplatz');
  }

  // ── Tankstelle: Überdachung mit zwei Tankinseln auf dem Vorfeld neben dem Verkaufsgebäude ─────────────────────
  const tank = k.lots.find((l) => l.purpose === 'tankstelle')?.rect;
  if (tank) {
    const canopy = { x: tank.x + 256, y: tank.y + 32, w: 320, h: 112 };
    put('tankdach', canopy, 0, 'tankstelle');
    put('zapfsaeule', { x: canopy.x + 32, y: canopy.y + 44, w: 72, h: 24 }, 0, 'tankstelle');
    put('zapfsaeule', { x: canopy.x + 216, y: canopy.y + 44, w: 72, h: 24 }, 0, 'tankstelle');
  }

  // ── Fahrradständer und Hecken an Schule, Bibliothek und Stadtpark ────────────────────────────────────────────
  const schulhof = k.plazas.find((p) => p.id === 'schulhof')?.rect;
  if (schulhof) {
    for (let i = 0; i < 3; i++) put('fahrradstaender', { x: schulhof.x + 40 + i * 60, y: schulhof.y + 12, w: 40, h: 16 }, 0, 'schulhof');
    put('bank', { x: schulhof.x + schulhof.w - 70, y: schulhof.y + 14, w: 34, h: 16 }, 0, 'schulhof');
  }
  const garten = k.plazas.find((p) => p.id === 'bibliotheksgarten')?.rect;
  if (garten) {
    put('fahrradstaender', { x: garten.x + 26, y: garten.y + 20, w: 60, h: 16 }, 0, 'bibliothek');
    // Zwei Heckenstücke rechts und links des Standorts von Herrn Unbekannt (der Ortspunkt bleibt frei).
    put('hecke', { x: garten.x + 26, y: garten.y + garten.h - 22, w: 160, h: 12 }, 0, 'bibliothek');
    put('hecke', { x: garten.x + garten.w - 186, y: garten.y + garten.h - 22, w: 160, h: 12 }, 0, 'bibliothek');
  }
  const park = k.plazas.find((p) => p.id === 'stadtpark')?.rect;
  if (park) {
    put('hecke', { x: park.x + 20, y: park.y + park.h - 46, w: 180, h: 12 }, 0, 'stadtpark');
    put('hecke', { x: park.x + park.w - 200, y: park.y + park.h - 46, w: 180, h: 12 }, 0, 'stadtpark');
  }

  // ── Plätze: Bänke, Bäume, Hecken, Fahrradständer ─────────────────────────────────────────────────────────────
  const green: PlazaSurface[] = ['park', 'wiese'];
  for (const p of k.plazas) {
    if (p.id === 'markt') continue;
    const r = p.rect;
    const surface = p.surface ?? 'pflaster';
    if (green.includes(surface)) {
      for (let y = r.y + 26; y < r.y + r.h - 26; y += 84) {
        for (let x = r.x + 26; x < r.x + r.w - 26; x += 96) {
          const seed = (x * 31 + y * 17 + r.w) % 11;
          if (seed % 3 === 0) continue;
          put('baum', { x, y, w: TREE_SIZES.baum ?? 26, h: TREE_SIZES.baum ?? 26 }, seed % 6, `platz-${p.id}`);
        }
      }
      for (const [dx, dy] of [[28, 30], [r.w - 62, 30], [28, r.h - 38]] as const) {
        put('bank', { x: r.x + dx, y: r.y + dy, w: 34, h: 16 }, 0, `platz-${p.id}`);
      }
    } else if (surface === 'pflaster' || surface === 'hof') {
      for (const [dx, dy] of [[24, 26], [r.w - 58, 26], [24, r.h - 36]] as const) {
        put('bank', { x: r.x + dx, y: r.y + dy, w: 34, h: 16 }, 0, `platz-${p.id}`);
      }
      if (r.w >= 300) put('blumenkuebel', { x: r.x + r.w / 2 - 14, y: r.y + 18, w: 28, h: 20 }, 0, `platz-${p.id}`);
    } else if (surface === 'sport') {
      // Tore (begehbare Spielfeldausstattung, kein Hindernis auf dem Feld) und Ersatzbank; die Spielfeldlinien entstehen aus dem Platz selbst.
      const verticalGoals = r.w >= 480 && r.h >= 200;
      if (verticalGoals) {
        put('sporttor', { x: r.x + 12, y: r.y + (r.h - 64) / 2, w: 10, h: 64 }, 0, `platz-${p.id}`);
        put('sporttor', { x: r.x + r.w - 22, y: r.y + (r.h - 64) / 2, w: 10, h: 64 }, 0, `platz-${p.id}`);
      } else {
        put('sporttor', { x: r.x + 12, y: r.y + (r.h - 48) / 2, w: 10, h: 48 }, 0, `platz-${p.id}`);
        put('sporttor', { x: r.x + r.w - 22, y: r.y + (r.h - 48) / 2, w: 10, h: 48 }, 0, `platz-${p.id}`);
      }
      put('bank', { x: r.x + r.w / 2 - 17, y: r.y + 8, w: 34, h: 14 }, 0, `platz-${p.id}`);
    } else if (surface === 'bad') {
      for (let i = 0; i < 6; i++) {
        put('liege', { x: r.x + 52 + (i % 3) * 62, y: r.y + r.h - 44 + Math.floor(i / 3) * 18, w: 28, h: 12 }, 0, `platz-${p.id}`);
      }
      put('baum', { x: r.x + r.w - 46, y: r.y + 16, w: 26, h: 26 }, 3, `platz-${p.id}`);
    }
  }

  // ── Gewerbegebiet: Container und Paletten als Ladehöfe (außerhalb der Fahrbahnen) ────────────────────────────
  const containerSpots: [number, number, number][] = [
    [2500, 688, 0], [3100, 688, 2], [3700, 688, 1], [4300, 688, 3],
    [3560, 1412, 1], [3880, 1412, 0],
  ];
  for (const [x, y, v] of containerSpots) put('container', { x, y, w: 42, h: 16 }, v, 'gewerbe');
  for (const [x, y] of [[2600, 688], [3200, 688], [3800, 688]] as const) put('palette', { x, y, w: 26, h: 16 }, 0, 'gewerbe');

  // ── Ortsrand: Baumreihe am Stadtwaldrand, Baumgruppen am Hang und am Aussichtshügel ─────────────────────────
  for (let x = 380; x < 4760; x += 128) {
    put('baum', { x, y: 324, w: 26, h: 26 }, (Math.round(x / 128) % 6), 'waldrand');
  }
  for (let i = 0; i < 12; i++) {
    const x = 3830 + (i % 4) * 138;
    const y = 2760 + Math.floor(i / 4) * 210;
    put('baum', { x, y, w: 26, h: 26 }, (i + 2) % 6, 'aussicht');
  }
  for (let i = 0; i < 6; i++) {
    put('strauch', { x: 3420 + i * 58, y: 2960, w: 18, h: 18 }, i % 6, 'weiher');
  }

  // ── Straßenlaternen auf den Gehwegen (beide Seiten der Haupt- und Quartierstraßen, sonst einseitig) ──────────
  strassenlaternen(k, put);

  // ── Freiflächen (VL-E2, 17.12.2026): bisher leere Wiesen mit viertelpassender Ausstattung, bewusst locker ─────────
  // Nach den Laternen gesetzt, damit die Kennungen der bisherigen Ausstattung unverändert bleiben. Nur vorhandene
  // Ausstattungsarten; keine zusätzlichen Personen (W-E1). Sparsam, damit die Collider-Obergrenze (480 im Kanal „beide“,
  // Messtest) eingehalten bleibt.
  // F1 Streuobstwiese südlich von Freibad und Stadtpark (Freizeit): zwei versetzte Baumreihen, Bänke am Rand.
  for (let x = 400, i = 0; x < 2700; x += 160, i++) put('baum', { x: i % 2 === 0 ? x : x + 40, y: i % 2 === 0 ? 3322 : 3376, w: 26, h: 26 }, i % 6, 'streuobst');
  put('bank', { x: 1440, y: 3324, w: 34, h: 16 }, 0, 'streuobst');
  // F2 Spielplatz am Vereinsheim (Freizeit): Geräte und Bänke.
  put('schaukel', { x: 420, y: 2620, w: 72, h: 32 }, 0, 'spielplatz-verein');
  put('rutsche', { x: 560, y: 2612, w: 28, h: 64 }, 0, 'spielplatz-verein');
  put('sandkasten', { x: 640, y: 2660, w: 72, h: 48 }, 0, 'spielplatz-verein');
  put('klettergeruest', { x: 780, y: 2630, w: 48, h: 48 }, 0, 'spielplatz-verein');
  put('wippe', { x: 900, y: 2680, w: 64, h: 16 }, 0, 'spielplatz-verein');
  put('bank', { x: 480, y: 2710, w: 34, h: 16 }, 0, 'spielplatz-verein');
  put('bank', { x: 1000, y: 2620, w: 34, h: 16 }, 0, 'spielplatz-verein');
  // F3 Baumreihe auf dem Grünstreifen zwischen Gewerbestraße Süd und Nordring (Gewerbe).
  for (let x = 2480, i = 0; x < 3360; x += 180, i++) put('baum', { x, y: 1244, w: 26, h: 26 }, i % 6, 'gruenstreifen');
  // F4 Wertstoffhof am Bahndamm (Gewerbe): Container in zwei Reihen, Paletten, Hecke zur Halle.
  for (let i = 0; i < 3; i++) put('container', { x: 4620, y: 1580 + i * 90, w: 42, h: 16 }, i % 4, 'wertstoffhof');
  for (let i = 0; i < 2; i++) put('container', { x: 4700, y: 1620 + i * 110, w: 42, h: 16 }, (i + 2) % 4, 'wertstoffhof');
  put('palette', { x: 4710, y: 1900, w: 26, h: 16 }, 0, 'wertstoffhof');
  put('hecke', { x: 4566, y: 1540, w: 12, h: 160 }, 0, 'wertstoffhof');
  // F5 Pfarrgarten südlich von Kirche und Südgasse (Altstadt): Obstbäume, Bank, Hecke.
  for (const [x, y, v] of [[1930, 2330, 0], [2030, 2390, 2], [2130, 2330, 4], [2230, 2390, 1], [2320, 2330, 3]] as const) put('baum', { x, y, w: 26, h: 26 }, v, 'pfarrgarten');
  put('bank', { x: 2070, y: 2326, w: 34, h: 16 }, 0, 'pfarrgarten');
  put('hecke', { x: 1920, y: 2428, w: 180, h: 12 }, 0, 'pfarrgarten');
  // F6 Feldrand zwischen Äckern und Hofweg/Wald (grüner Ortsrand): Heckenstücke mit Lücken.
  for (let x = 3420; x < 4760; x += 240) put('hecke', { x, y: 2604, w: 140, h: 12 }, 0, 'feldrand');
}

/** Anzahl der Ausstattungsobjekte je Art (Dokumentation und Tests). */
export function decorationCounts(items: readonly DecorationSpec[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const d of items) out[d.kind] = (out[d.kind] ?? 0) + 1;
  return out;
}
