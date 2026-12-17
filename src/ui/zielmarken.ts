// Zeichnen temporärer Zielmarken (S-E7) auf Minimap und Entdeckerkarte. Form statt nur Farbe: Ring mit Kreuz für Orte,
// gestrichelter Kreis für Suchbereiche.
import type { MissionsZiel } from '../missions/ziele';

export const ZIEL_FARBE = '#ff8a1f';

/** Zeichnet die Ziele; `s` rechnet Weltpixel in Leinwandpixel um, `u` ist die Grundgröße einer Marke. */
export function zeichneZiele(ctx: CanvasRenderingContext2D, ziele: readonly MissionsZiel[], s: number, u: number): void {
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
      const r = u * 2;
      ctx.lineWidth = Math.max(1, u / 2);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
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
