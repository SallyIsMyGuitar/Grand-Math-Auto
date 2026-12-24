import type { WorldSpecV2 } from '../world/spec/types';
import type { Rect } from '../world/types';

/**
 * ZB – kleine Akzente in Zahlenheim: was auf Plätzen steht und sich leise bewegt. Alles ist reine Darstellung ohne
 * Kollision und ohne zusätzliche Personen (W-E1); die Lagen hängen an Plätzen und Ausstattung der Kartenquelle.
 * Gezeichnet wird in `src/scenes/leben/akzenteView.ts`.
 */
type Punkt = readonly [number, number];

export type WarenArt = 'obst' | 'kaese' | 'blumen' | 'honig' | 'gewuerze' | 'stoffe';
export type AkzentArt = `waren-${WarenArt}` | 'schirm' | 'maibaum';

export interface Akzent {
  readonly art: AkzentArt;
  /** Mitte, beim Maibaum der Fußpunkt. */
  readonly x: number;
  readonly y: number;
}

export interface Akzente {
  readonly dinge: readonly Akzent[];
  /** Wimpelketten von Hauswand zu Hauswand. */
  readonly wimpel: readonly (readonly [Punkt, Punkt])[];
  /** Brunnen mit Wasserspiel. */
  readonly brunnen: Rect | null;
}

const LEER: Akzente = { dinge: [], wimpel: [], brunnen: null };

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

  return { dinge, wimpel, brunnen };
}
