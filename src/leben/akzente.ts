import type { WorldSpecV2 } from '../world/spec/types';
import type { Rect } from '../world/types';

/**
 * ZB – kleine Akzente in Zahlenheim: was auf Plätzen steht und sich leise bewegt. Alles ist reine Darstellung ohne
 * Kollision und ohne zusätzliche Personen (W-E1); nur der Stadtparkteich ist festes Wasser der Karte. Die Lagen hängen an Plätzen und Ausstattung der Kartenquelle.
 * Gezeichnet wird in `src/scenes/leben/akzenteView.ts`.
 */
type Punkt = readonly [number, number];

export type WarenArt = 'obst' | 'kaese' | 'blumen' | 'honig' | 'gewuerze' | 'stoffe';
export type AkzentArt = `waren-${WarenArt}` | 'schirm' | 'maibaum' | 'steg' | 'seerosen' | 'sprungturm' | 'huepfkaestchen' | 'einkaufswagen' | 'schilf' | 'strohballen' | 'grenzstein' | 'fernrohr';

export interface Akzent {
  readonly art: AkzentArt;
  /** Mitte, bei Maibaum und Sprungturm der Fußpunkt. */
  readonly x: number;
  readonly y: number;
}

export interface Akzente {
  readonly dinge: readonly Akzent[];
  /** Wimpelketten von Hauswand zu Hauswand. */
  readonly wimpel: readonly (readonly [Punkt, Punkt])[];
  /** Brunnen mit Wasserspiel. */
  readonly brunnen: Rect | null;
  /** Fuß des Sprungturms, von dem regelmäßig jemand springt. */
  readonly sprungturm: Punkt | null;
  /** Seerosenblätter im Weiher, zwischen denen ein Frosch hin und her springt. */
  readonly frosch: readonly [Punkt, Punkt] | null;
  /** Fläche, auf der die Hühner picken. */
  readonly huehner: Rect | null;
}

const LEER: Akzente = { dinge: [], wimpel: [], brunnen: null, sprungturm: null, frosch: null, huehner: null };

/** Waren in der Reihenfolge der Stände (`MARKT_VERKAEUFER`): obere Reihe von West nach Ost, dann untere Reihe. */
const WAREN: readonly WarenArt[] = ['obst', 'kaese', 'blumen', 'honig', 'gewuerze', 'stoffe'];

export function akzente(spec: WorldSpecV2): Akzente {
  if (spec.id !== 'zahlenheim') return LEER;
  const platz = (id: string): Rect | undefined => spec.plazas?.find((p) => p.id === id)?.rect;
  const dinge: Akzent[] = [];
  const wimpel: [Punkt, Punkt][] = [];
  let brunnen: Rect | null = null;

  const markt = platz('markt');
  if (markt) {
    const aufMarkt = (spec.decorations ?? []).filter((d) => d.rect.x >= markt.x && d.rect.x < markt.x + markt.w && d.rect.y >= markt.y && d.rect.y < markt.y + markt.h);
    brunnen = aufMarkt.find((d) => d.kind === 'brunnen')?.rect ?? null;
    const mitte = markt.y + markt.h / 2;
    const staende = aufMarkt.filter((d) => d.kind === 'marktstand').map((d) => d.rect).sort((a, b) => Number(a.y > mitte) - Number(b.y > mitte) || a.x - b.x);
    staende.slice(0, WAREN.length).forEach((r, i) => {
      // Neben dem Stand; rechts vom Obst steht der Käsehändler, rechts vom Honig der nächste Stand.
      const links = WAREN[i] === 'obst' || WAREN[i] === 'honig';
      dinge.push({ art: `waren-${WAREN[i]!}`, x: links ? r.x - (WAREN[i] === 'obst' ? 12 : 9) : r.x + r.w + 12, y: r.y + r.h / 2 + 2 });
    });
    // Die Ketten rahmen den Platz im Norden und Süden; die Mitte mit Lehrkraft, Brunnen und Startpunkt bleibt frei.
    for (const y of [markt.y + 8, markt.y + markt.h - 18]) wimpel.push([[markt.x - 4, y], [markt.x + markt.w + 4, y]]);
    // Zwei Tische der Eisdiele an ihrer Marktseite.
    for (const dy of [196, 234]) dinge.push({ art: 'schirm', x: markt.x + 19, y: markt.y + dy });
  }

  const kirchplatz = platz('kirchplatz');
  if (kirchplatz) dinge.push({ art: 'maibaum', x: kirchplatz.x + 232, y: kirchplatz.y + 166 });

  // Schulhof: aufgemalte Hüpfkästchen auf der freien Osthälfte.
  const schulhof = platz('schulhof');
  if (schulhof) dinge.push({ art: 'huepfkaestchen', x: schulhof.x + 500, y: schulhof.y + 104 });

  // Stadtparkteich: Steg am Südufer beim Entdeckungsort, Seerosen im Westen und Osten.
  const teich = spec.props?.find((p) => p.id === 'stadtparkteich')?.rect;
  if (teich) {
    dinge.push({ art: 'steg', x: teich.x + 104, y: teich.y + teich.h - 6 });
    for (const [dx, dy] of [[34, 84], [176, 88]] as const) dinge.push({ art: 'seerosen', x: teich.x + dx, y: teich.y + dy });
  }

  // Freibad: Sprungturm am Beckenrand, Schirme zwischen den Liegen.
  const becken = spec.props?.find((p) => p.id === 'freibad-becken')?.rect;
  let sprungturm: Punkt | null = null;
  if (becken) {
    sprungturm = [becken.x + 300, becken.y + becken.h + 20];
    dinge.push({ art: 'sprungturm', x: sprungturm[0], y: sprungturm[1] });
    for (const dx of [49, 111]) dinge.push({ art: 'schirm', x: becken.x + dx, y: becken.y + becken.h + 40 });
  }

  // Supermarkt: Einkaufswagen an der Hauswand zwischen den Parkreihen.
  const parkplatz = spec.terrain?.find((t) => t.id === 'gelaende-pad-supermarkt')?.rect;
  if (parkplatz) dinge.push({ art: 'einkaufswagen', x: parkplatz.x + 390, y: parkplatz.y + 20 });

  // Weiher: Schilf in zwei Ecken, zwei Seerosengruppen mit Frosch vor der Anglerhütte.
  const weiher = spec.terrain?.find((t) => t.id === 'gelaende-weiher')?.rect;
  let frosch: [Punkt, Punkt] | null = null;
  if (weiher) {
    for (const [dx, dy] of [[24, 8], [240, 8], [246, 180]] as const) dinge.push({ art: 'schilf', x: weiher.x + dx, y: weiher.y + dy });
    const [a, b]: [Punkt, Punkt] = [[weiher.x + 92, weiher.y + 168], [weiher.x + 144, weiher.y + 158]];
    for (const [x, y] of [a, b]) dinge.push({ art: 'seerosen', x, y });
    // Das Tier sitzt auf den beiden einander zugewandten Blättern.
    frosch = [[a[0] + 15, a[1] - 2], [b[0] - 14, b[1] + 3]];
  }

  // Bauernhof: Strohballen und Hühner auf dem Hofplatz vor der Scheune.
  const hof = spec.terrain?.find((t) => t.id === 'gelaende-hof')?.rect;
  let huehner: Rect | null = null;
  if (hof) {
    for (const [dx, dy] of [[500, 246], [530, 246], [515, 232]] as const) dinge.push({ art: 'strohballen', x: hof.x + dx, y: hof.y + dy });
    huehner = { x: hof.x + 232, y: hof.y + 250, w: 80, h: 40 };
  }

  // Zwei Orte des Abenteuerbuchs bekommen, wovon ihr Text erzählt.
  const ort = (id: string) => spec.places?.find((p) => p.id === id);
  const stein = ort('ort-entdeckung-grenzstein');
  if (stein) dinge.push({ art: 'grenzstein', x: stein.x, y: stein.y - 18 });
  const aussicht = ort('ort-besonderer-aussichtspunkt');
  if (aussicht) dinge.push({ art: 'fernrohr', x: aussicht.x + 26, y: aussicht.y - 8 });

  return { dinge, wimpel, brunnen, sprungturm, frosch, huehner };
}

/** Ein Sprung dauert 48 Schritte, alle zehn Sekunden springt jemand vom Fünfmeterbrett. */
const SPRUNG_TAKT = 600;
const SPRUNG_FLUG = 48;
const SPRUNG_WELLE = 60;

/**
 * Lage der springenden Person relativ zum Fuß des Turms: erst steht sie auf dem Brett, dann fliegt sie im Bogen, danach
 * laufen Ringe an der Eintauchstelle aus (`welle` 0 … 1). Rein aus den Simulationsschritten.
 */
export function turmsprung(steps: number): { x: number; y: number; flug: number } | { x: number; y: number; welle: number } | null {
  const t = steps % SPRUNG_TAKT;
  const start = SPRUNG_TAKT - SPRUNG_FLUG - SPRUNG_WELLE;
  if (t < start - 150) return null;
  const f = Math.max(0, (t - start) / SPRUNG_FLUG);
  if (f < 1) return { x: 21 + f * 27, y: -76 + f * 11 - Math.sin(f * Math.PI) * 20, flug: f };
  return { x: 48, y: -65, welle: (t - start - SPRUNG_FLUG) / SPRUNG_WELLE };
}

/** Alle sechs Sekunden springt der Frosch aufs andere Blatt; `hoehe` in Pixeln, `blick` 1 = nach rechts. */
export function froschLage(steps: number, [a, b]: readonly [Punkt, Punkt]): { x: number; y: number; hoehe: number; blick: 1 | -1 } {
  const [takt, flug] = [360, 30];
  const hin = Math.floor(steps / takt) % 2 === 0;
  const f = Math.min(1, (steps % takt) / flug);
  const [von, nach] = hin ? [a, b] : [b, a];
  return { x: von[0] + (nach[0] - von[0]) * f, y: von[1] + (nach[1] - von[1]) * f, hoehe: Math.sin(f * Math.PI) * 10, blick: nach[0] > von[0] ? 1 : -1 };
}

/** Huhn `i` läuft gemächlich eine Schleife in seiner Fläche und pickt im Stehen. */
export function huhn(steps: number, i: number, r: Rect): { x: number; y: number; blick: 1 | -1; pickt: boolean } {
  // Laufzeit wächst nur in der ersten Hälfte jedes Takts; in der zweiten wird gepickt.
  const [takt, t] = [300, steps + i * 113];
  const lauf = Math.floor(t / takt) * (takt / 2) + Math.min(t % takt, takt / 2);
  const w = lauf / 190 + i * 1.6;
  return {
    x: r.x + r.w * (0.5 + 0.5 * Math.cos(w)),
    y: r.y + r.h * (0.5 + 0.5 * Math.sin(w * 2 + i)),
    blick: Math.sin(w) < 0 ? 1 : -1,
    pickt: t % takt > takt / 2 && Math.floor(t / 14) % 3 === 0,
  };
}
