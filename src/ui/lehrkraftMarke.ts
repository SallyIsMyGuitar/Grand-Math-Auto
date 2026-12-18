// LK-2: Marke gefundener Lehrkräfte auf Minimap und Entdeckerkarte. Größere Raute mit dem Anfangsbuchstaben des
// Nachnamens, damit gefundene Lehrkräfte auf der Karte sofort auffallen (Form, Farbe und Buchstabe, nicht nur Farbe).
import { COLORS } from '../config';
import { getTeacher } from '../characters';

const hex = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

/** Anfangsbuchstabe des Nachnamens (rein, für Tests); ohne Katalogeintrag ein Fragezeichen. */
export function lehrkraftInitiale(id: string): string {
  const name = getTeacher(id)?.displayName ?? '';
  const nach = name.trim().split(/\s+/).pop() ?? '';
  return nach.charAt(0).toUpperCase() || '?';
}

/** Raute mit Buchstabe; `r` ist der halbe Durchmesser in Leinwandpixeln. Optional der Name daneben. */
export function zeichneLehrkraftMarke(ctx: CanvasRenderingContext2D, id: string, x: number, y: number, r: number, name = false): void {
  ctx.save();
  ctx.lineWidth = Math.max(1.5, r / 4);
  ctx.strokeStyle = '#23272b';
  ctx.fillStyle = hex(COLORS.teacher);
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#23272b';
  ctx.font = `bold ${Math.max(7, Math.round(r * 1.05))}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(lehrkraftInitiale(id), x, y + r * 0.06);
  if (name) {
    const text = getTeacher(id)?.displayName ?? '';
    ctx.font = `bold ${Math.max(10, Math.round(r * 0.9))}px system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.strokeText(text, x + r + 4, y);
    ctx.fillStyle = '#23272b';
    ctx.fillText(text, x + r + 4, y);
  }
  ctx.restore();
}
