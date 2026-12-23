// Zeichnen temporärer Zielmarken (S-E7) auf Minimap und Entdeckerkarte. Form statt nur Farbe: Ring mit Kreuz für Orte,
// gestrichelter Kreis für Suchbereiche.
import type { MissionsZiel } from '../missions/ziele';

export const ZIEL_FARBE = '#ff8a1f';

/** BA-2: Kontur der Gebäude auf Minimap und Entdeckerkarte. */
export const KARTEN_KONTUR = '#3f2415';

/**
 * ZW-E1: Route des Navis als orange Linie mit dunklem Rand (Form: durchgehende Linie, nicht nur Farbe). Wird vor den Marken
 * gezeichnet, damit die Zielmarke obenauf liegt.
 */
export function zeichneRoute(ctx: CanvasRenderingContext2D, route: readonly { x: number; y: number }[], s: number, u: number): void {
  if (route.length < 2) return;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(route[0]!.x * s, route[0]!.y * s);
  for (const p of route.slice(1)) ctx.lineTo(p.x * s, p.y * s);
  ctx.strokeStyle = '#23272b';
  ctx.lineWidth = Math.max(2, u * 0.9);
  ctx.stroke();
  ctx.strokeStyle = ZIEL_FARBE;
  ctx.lineWidth = Math.max(1, u * 0.5);
  ctx.stroke();
  ctx.restore();
}

/**
 * Zeichnet die Ziele; `s` rechnet Weltpixel in Leinwandpixel um, `u` ist die Grundgröße einer Marke. `puls` (0 bis 1)
 * vergrößert die Ortsmarke leicht (ZW-E1: Ziel fällt zwischen den Lehrkraftrauten auf).
 */
export function zeichneZiele(ctx: CanvasRenderingContext2D, ziele: readonly MissionsZiel[], s: number, u: number, puls = 0): void {
  for (const z of ziele) {
    const x = z.x * s;
    const y = z.y * s;
    ctx.save();
    ctx.strokeStyle = '#23272b';
    if (z.art === 'suchen' && z.radius) {
      ctx.fillStyle = 'rgba(255, 138, 31, 0.22)';
      ctx.beginPath();
      ctx.arc(x, y, Math.max(z.radius * s, u * 2), 0, Math.PI * 2);
      ctx.fill();
      ctx.setLineDash([u, u * 0.7]);
      ctx.strokeStyle = ZIEL_FARBE;
      ctx.lineWidth = Math.max(1, u / 2.5);
      ctx.stroke();
    } else {
      const r = u * (2.4 + puls * 0.6);
      // Heller Hof, damit die Marke auf Dächern und Wiesen gleichermaßen absticht.
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = Math.max(1, u / 2);
      ctx.stroke();
      ctx.strokeStyle = ZIEL_FARBE;
      ctx.lineWidth = Math.max(1, u / 3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - r * 0.6, y);
      ctx.lineTo(x + r * 0.6, y);
      ctx.moveTo(x, y - r * 0.6);
      ctx.lineTo(x, y + r * 0.6);
      ctx.stroke();
    }
    ctx.restore();
  }
}
