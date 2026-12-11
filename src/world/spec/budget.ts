import { borderRects } from '../collision';
import { DEFAULT_INDEX_CELL } from '../spatialIndex';
import type { Rect } from '../types';
import { MIN_POST_GAP, barrierLineRect, barrierPostRect, planBarrier, roadRect } from './derive';
import type { WorldSpecV2 } from './types';

/**
 * Vorabprüfung der Geometrie VOR jeder Ableitung (ZH-R06). Reihenfolge in `analyzeWorldSpec`:
 * 1. Strukturprüfung (`validateSpecShape`), 2. diese Prüfung (Werte, Weltgrenzen, Mengen und Indexaufwand – rein arithmetisch,
 * es wird nichts erzeugt), 3. Ableitung (Poller, Sperrlinien, v1-Sicht), 4. Aufbau der räumlichen Indizes, 5. Semantikprüfung.
 * Ungültige Daten erreichen Schritt 3 und 4 nie; sie führen zu kontrollierten Fehlern mit Objekt-ID und Feldpfad.
 */

/** Kantenlänge eines Pollers in px: mindestens ein Weltpixel, höchstens eine Indexzelle (größere „Poller“ sind Hindernisse). */
export const MIN_POST_SIZE = 1;
export const MAX_POST_SIZE = DEFAULT_INDEX_CELL;
/** Zielabstand zwischen Pollern in px (positiv; die tatsächliche lichte Weite muss später ≥ `MIN_POST_GAP` sein). */
export const MIN_POST_GAP_TARGET = 1;
/** Obergrenze der Poller je Linie: Eine Linie ist höchstens so lang wie die Welt; die lichte Weite beträgt mindestens `MIN_POST_GAP`. */
export const maxPostsPerBarrier = (worldExtent: number): number => Math.floor(worldExtent / (MIN_POST_SIZE + MIN_POST_GAP)) + 2;
/** Obergrenze aller abgeleiteten Poller einer Karte (Größenordnung 10 voll bestückte Randlinien einer Maximalwelt). */
export const MAX_DERIVED_POSTS = 20_000;
/**
 * Obergrenze der Zelleneinträge eines räumlichen Index (`GridColliderSet`, 64-px-Zellen): 1 Mio. Einträge entsprechen dem
 * rund Zehnfachen einer vollständig gefüllten Maximalwelt (20 000 × 20 000 px = rund 98 000 Zellen) und bleiben im Speicher moderat.
 */
export const MAX_INDEX_CELL_ENTRIES = 1_000_000;

const cellsOf = (w: number, h: number): number => (Math.ceil(w / DEFAULT_INDEX_CELL) + 1) * (Math.ceil(h / DEFAULT_INDEX_CELL) + 1);

/** Meldet Fehler (leer = in Ordnung); wirft nie und erzeugt keine abgeleiteten Objekte. */
export function validateDerivationBudget(spec: WorldSpecV2): string[] {
  const errors: string[] = [];
  const W = spec.width;
  const H = spec.height;
  const inside = (r: Rect): boolean => r.x >= 0 && r.y >= 0 && r.x + r.w <= W && r.y + r.h <= H;
  const fmt = (r: Rect): string => `${r.x},${r.y},${r.w}×${r.h}`;
  const checkInside = (id: string, path: string, r: Rect): boolean => {
    if (inside(r)) return true;
    errors.push(`${id} liegt nicht vollständig innerhalb der Karte (${path}: ${fmt(r)}; Karte ${W}×${H})`);
    return false;
  };

  // Schritt 2a: Rechtecke und Weltgrenzen. Alles, was später in Kollisions- oder Darstellungsstrukturen eingeht, muss in die Welt passen.
  const colliders: Rect[] = [];
  (spec.areas ?? []).forEach((a, i) => a.rects.forEach((r, k) => checkInside(a.id, `areas[${i}].rects[${k}]`, r)));
  (spec.terrain ?? []).forEach((t, i) => {
    if (checkInside(t.id, `terrain[${i}].rect`, t.rect) && t.solid) colliders.push(t.rect);
  });
  (spec.roads ?? []).forEach((r, i) => void checkInside(r.id, `roads[${i}]`, roadRect(r)));
  (spec.plazas ?? []).forEach((p, i) => void checkInside(p.id, `plazas[${i}].rect`, p.rect));
  (spec.lots ?? []).forEach((l, i) => void checkInside(l.id, `lots[${i}].rect`, l.rect));
  (spec.buildings ?? []).forEach((b, i) => {
    if (checkInside(b.id, `buildings[${i}].rect`, b.rect)) colliders.push(b.rect);
  });
  (spec.props ?? []).forEach((p, i) => {
    if (checkInside(p.id, `props[${i}].rect`, p.rect)) colliders.push(p.rect);
  });
  (spec.decorations ?? []).forEach((d, i) => {
    const okRect = checkInside(d.id, `decorations[${i}].rect`, d.rect);
    const okCollider = d.collider === undefined || checkInside(d.id, `decorations[${i}].collider`, d.collider);
    if (okRect && okCollider && d.channel !== undefined && d.channel !== 'keiner') colliders.push(d.collider ?? d.rect);
  });
  (spec.turnAreas ?? []).forEach((t, i) => void checkInside(t.id, `turnAreas[${i}].rect`, t.rect));

  // Schritt 2b: Poller-Linien rein arithmetisch planen (Maße, Lücken, Anzahl) – ohne einen Poller zu erzeugen.
  let posts = 0;
  let postCells = 0;
  const maxPerLine = maxPostsPerBarrier(Math.max(W, H));
  (spec.barriers ?? []).forEach((b, i) => {
    const path = `barriers[${i}]`;
    let ok = true;
    for (const k of ['a', 'b'] as const) {
      const pt = b[k];
      if (pt.x < 0 || pt.y < 0 || pt.x > W || pt.y > H) {
        errors.push(`${b.id}: ${path}: Endpunkt "${k}" (${pt.x},${pt.y}) liegt außerhalb der Karte (${W}×${H})`);
        ok = false;
      }
    }
    if (b.postSize !== undefined && (b.postSize < MIN_POST_SIZE || b.postSize > MAX_POST_SIZE)) {
      errors.push(`${b.id}: ${path}.postSize = ${b.postSize} px liegt außerhalb des zulässigen Bereichs ${MIN_POST_SIZE}–${MAX_POST_SIZE} px`);
      ok = false;
    }
    if (b.gap !== undefined && (b.gap < MIN_POST_GAP_TARGET || b.gap > Math.max(W, H))) {
      errors.push(`${b.id}: ${path}.gap = ${b.gap} px liegt außerhalb des zulässigen Bereichs ${MIN_POST_GAP_TARGET}–${Math.max(W, H)} px`);
      ok = false;
    }
    if (!ok) return;
    const plan = planBarrier(b);
    if (typeof plan === 'string') {
      errors.push(`${b.id}: ${path}: ${plan}`);
      return;
    }
    if (!Number.isSafeInteger(plan.n) || !Number.isFinite(plan.pitch) || !Number.isFinite(plan.gap)) {
      errors.push(`${b.id}: ${path}: Anzahl oder Abstand der Poller ist nicht berechenbar`);
      return;
    }
    // Die tatsächliche lichte Weite muss mindestens MIN_POST_GAP betragen (dieselbe Regel wie in der Semantikprüfung,
    // hier aber vor der Erzeugung). Daraus folgt zugleich die Mengenobergrenze je Linie.
    if (plan.gap < MIN_POST_GAP) {
      errors.push(`${b.id}: ${path}: Fußgängerlücke ${plan.gap.toFixed(1)} px ist zu schmal (mindestens ${MIN_POST_GAP} px); es würden ${plan.n + 1} Poller entstehen`);
      return;
    }
    if (plan.n + 1 > maxPerLine) {
      errors.push(`${b.id}: ${path}: ${plan.n + 1} Poller überschreiten die Obergrenze von ${maxPerLine} je Linie`);
      return;
    }
    // Vollständiger geplanter Grundriss (dieselben Formeln wie die Ableitung): Sperrlinie mit tatsächlicher Dicke sowie erster und
    // letzter Poller samt halber Kantenlänge. Alle Poller liegen quer auf derselben Mittellinie und längs zwischen diesen beiden,
    // daher bestimmen sie die Ausdehnung der gesamten Reihe. Es wird kein einzelner Poller erzeugt.
    const line = barrierLineRect(plan);
    const okLine = checkInside(b.id, `${path} (Sperrlinie)`, line);
    const okFirst = checkInside(b.id, `${path} (erster Poller)`, barrierPostRect(plan, 0));
    const okLast = checkInside(b.id, `${path} (letzter Poller ${plan.n})`, barrierPostRect(plan, plan.n));
    if (!okLine || !okFirst || !okLast) return;
    posts += plan.n + 1;
    postCells += (plan.n + 1) * cellsOf(plan.postSize, plan.postSize);
    colliders.push(line);
  });
  if (posts > MAX_DERIVED_POSTS) errors.push(`barriers: ${posts} abgeleitete Poller überschreiten die Obergrenze von ${MAX_DERIVED_POSTS} je Karte`);

  // Schritt 2c: Aufwand der räumlichen Indizes (Zelleneinträge; obere Schätzung, Kanäle werden nicht getrennt).
  if (errors.length === 0) {
    let cells = postCells;
    for (const r of [...colliders, ...borderRects(W, H, spec.borderThickness)]) cells += cellsOf(r.w, r.h);
    if (cells > MAX_INDEX_CELL_ENTRIES) {
      errors.push(`Kollisionsobjekte würden rund ${cells} Indexeinträge erzeugen (Obergrenze ${MAX_INDEX_CELL_ENTRIES}); Objekte verkleinern oder zusammenfassen`);
    }
  }
  return errors;
}
