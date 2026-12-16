// LW-7: Wochenmarkt auf dem Marktplatz (Auftrag des Game Directors vom 16.12.2026, L-E11/L-E12). Sechs fiktive
// Verkäuferinnen und Verkäufer stehen vor den vorhandenen Marktständen und sind Auftraggeber (bewusste Abweichung von
// N20). Ihre Aufträge (`src/missions/marktRecipes.ts`) sind bis zur fachlichen Freigabe abgeschaltet.

import type { WorldSpecV2 } from '../world/spec/types';
import { circleOverlapsAny, type Colliders } from '../world/collision';
import type { Provider, Rect, Vec2 } from '../world/types';

export interface MarktVerkaeuferSpec {
  /** Stabile ID, zugleich `MissionRecipe.providerId`. */
  readonly id: string;
  readonly displayName: string;
  readonly greeting: string;
  /** Variante der Passantengrafik (LW-3), nur Darstellung. */
  readonly look: number;
}

/** In der Reihenfolge der Stände: obere Reihe von West nach Ost, dann untere Reihe von West nach Ost. */
export const MARKT_VERKAEUFER: readonly MarktVerkaeuferSpec[] = [
  {
    id: 'markt-obst',
    displayName: 'Obsthändlerin Frau Birne',
    greeting: 'Hallo! Äpfel, Birnen und Zwetschgen, alles frisch vom Hof. Beim Abwiegen und Kassieren muss ich ganz schön rechnen.',
    look: 5,
  },
  {
    id: 'markt-kaese',
    displayName: 'Käsehändler Herr Laib',
    greeting: 'Grüß dich! Jeder will ein anderes Stück vom Laib. Ein Drittel hier, ein Viertel da, da kommen jede Menge Brüche zusammen.',
    look: 17,
  },
  {
    id: 'markt-blumen',
    displayName: 'Blumenhändlerin Frau Tulpe',
    greeting: 'Schön, dass du vorbeischaust! Ich binde Sträuße in allen Größen. Wie viele Blumen brauche ich wohl heute?',
    look: 29,
  },
  {
    id: 'markt-honig',
    displayName: 'Imker Herr Wabe',
    greeting: 'Hallo! Meine Bienen waren fleißig. Jetzt fülle ich den Honig in Gläser, und jedes Glas muss genau stimmen.',
    look: 41,
  },
  {
    id: 'markt-gewuerze',
    displayName: 'Gewürzhändlerin Frau Prise',
    greeting: 'Riech mal! Ich mische Tee und Gewürze. Bei jeder Mischung kommt es auf die richtigen Anteile an.',
    look: 53,
  },
  {
    id: 'markt-stoffe',
    displayName: 'Stoffhändler Herr Elle',
    greeting: 'Willkommen! Tischdecken, Borten, Kissenbezüge: Bevor ich schneide, wird gemessen.',
    look: 65,
  },
];

/** Abstand der Person von der Vorderkante bzw. Seite ihres Stands (px). */
const VOR_DEM_STAND = 10;

/** Mindestabstand zu Lehrkräften und anderen Verkäufern, damit Figuren und Ansprechen sich nicht überlagern (px). */
export const VERKAEUFER_ABSTAND = 48;

/** Halbmesser einer Verkäuferin bzw. eines Verkäufers als Hindernis für Spielfigur und Besucher. */
export const VERKAEUFER_RADIUS = 7;

/** Ein Verkäufer an seinem Stand: Anbieter (Art `npc`) und Darstellungsvariante. */
export interface MarktVerkaeufer {
  readonly provider: Provider;
  readonly look: number;
}

/**
 * Verkäuferinnen und Verkäufer an den Marktständen der Karte. Bevorzugt mittig vor dem Stand (obere Reihe südlich, untere
 * Reihe nördlich, also zur Platzmitte), sonst seitlich oder an einem Ende der Vorderseite: der erste Platz ohne festes
 * Hindernis und mit Abstand zu den Lehrkräften (`avoid`) und zu den schon gesetzten Verkäufern. Ohne Marktplatz oder Stände
 * (Diedorf-Fixture) leer.
 */
export function marktVerkaeufer(spec: WorldSpecV2 | undefined, avoid: readonly Vec2[] = [], colliders: Colliders = []): MarktVerkaeufer[] {
  const markt = spec?.plazas?.find((p) => p.id === 'markt')?.rect;
  if (!markt) return [];
  const inside = (r: Rect): boolean => r.x >= markt.x && r.y >= markt.y && r.x + r.w <= markt.x + markt.w && r.y + r.h <= markt.y + markt.h;
  const mitteY = markt.y + markt.h / 2;
  const staende = (spec?.decorations ?? [])
    .filter((d) => d.kind === 'marktstand' && inside(d.rect))
    .map((d) => d.rect)
    .sort((a, b) => (a.y + a.h / 2 < mitteY ? 0 : 1) - (b.y + b.h / 2 < mitteY ? 0 : 1) || a.x - b.x);
  const placed: Vec2[] = [];
  const out: MarktVerkaeufer[] = [];
  staende.slice(0, MARKT_VERKAEUFER.length).forEach((r, i) => {
    const v = MARKT_VERKAEUFER[i]!;
    const oben = r.y + r.h / 2 < mitteY;
    const vorn = oben ? r.y + r.h + VOR_DEM_STAND : r.y - VOR_DEM_STAND;
    const mitte = r.y + r.h / 2;
    const kandidaten: Vec2[] = [
      { x: r.x + r.w / 2, y: vorn },
      { x: r.x - VOR_DEM_STAND, y: mitte },
      { x: r.x + r.w + VOR_DEM_STAND, y: mitte },
      { x: r.x + 8, y: vorn },
      { x: r.x + r.w - 8, y: vorn },
    ];
    const frei = (q: Vec2): boolean =>
      !circleOverlapsAny(q.x, q.y, VERKAEUFER_RADIUS, colliders) &&
      [...avoid, ...placed].every((a) => Math.hypot(a.x - q.x, a.y - q.y) >= VERKAEUFER_ABSTAND);
    const pos = kandidaten.find(frei);
    if (!pos) return;
    placed.push(pos);
    out.push({ provider: { id: v.id, kind: 'npc', displayName: v.displayName, x: pos.x, y: pos.y, greeting: v.greeting }, look: v.look });
  });
  return out;
}
