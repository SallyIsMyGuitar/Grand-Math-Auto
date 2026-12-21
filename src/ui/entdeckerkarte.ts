// Entdeckerkarte (SP-5, GDD 9, SPIELSYSTEM.md 6): große Karte im Abenteuerbuch mit eigener Position, gefundenen
// Lehrkräften, entdeckten Orten und den aktuellen Missionszielen (S-E7). Unentdecktes erscheint nicht (N36, N78).
import { zeichneLehrkraftMarke } from './lehrkraftMarke';
import { COLORS } from '../config';
import type { GameCore } from '../game/core';
import type { ZielQuelle } from '../missions/ziele';
import { ZAHLENHEIM_DISCOVERY_PLACES, ZAHLENHEIM_SPECIAL_PLACES, isTeacherId, type ProgressState } from '../progress';
import type { KartenZeichner } from './abenteuerbuch';
import { zeichneRoute, zeichneZiele } from './zielmarken';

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
    if ((ZAHLENHEIM_SPECIAL_PLACES as readonly string[]).includes(o.id)) marken.push({ id: o.id, art: 'besonderer-ort', x: o.x, y: o.y });
    else if ((ZAHLENHEIM_DISCOVERY_PLACES as readonly string[]).includes(o.id)) marken.push({ id: o.id, art: 'entdeckung', x: o.x, y: o.y });
  }
  return marken;
}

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
    private readonly breite = 960,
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
    ctx.fillStyle = hex(COLORS.roof);
    ctx.strokeStyle = hex(COLORS.roofDark);
    ctx.lineWidth = 1;
    for (const b of d.buildings) {
      ctx.fillRect(b.x * s, b.y * s, b.w * s, b.h * s);
      ctx.strokeRect(b.x * s, b.y * s, b.w * s, b.h * s);
    }

    const u = Math.max(3, canvas.width / 160);
    ctx.lineWidth = Math.max(1, u / 3);
    ctx.strokeStyle = '#23272b';
    for (const m of marken) {
      const x = m.x * s;
      const y = m.y * s;
      ctx.beginPath();
      if (m.art === 'lehrkraft') {
        // LK-2: Raute mit Anfangsbuchstaben und Name
        zeichneLehrkraftMarke(ctx, m.id, x, y, u * 2.6, true);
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
}
