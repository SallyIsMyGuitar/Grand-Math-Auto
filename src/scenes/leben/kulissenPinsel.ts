/** TB – gemeinsame Pinsel und Farben (Palette v2) der gemalten Kulissen. */
import { kastenForm, kreisForm, type Ctx } from '../grundformen';

export type { Ctx };

export const KONTUR = '#2e2c36';
export const CREME = '#fbf3de';
export const HOLZ = '#a87c4e';
export const HOLZ_DUNKEL = '#7a5434';
export const BUNT = ['#dc3132', '#f8b425', '#4f8a2a', '#3a70c2', '#8e5cc4', '#ea6634'] as const;
export const bunt = (i: number): string => BUNT[((i % BUNT.length) + BUNT.length) % BUNT.length]!;

export function kasten(c: Ctx, x: number, y: number, w: number, h: number, r: number, farbe: string, rand = 1.2): void {
  kastenForm(c, x, y, w, h, r, farbe, rand ? KONTUR : null, rand);
}

export function punkt(c: Ctx, x: number, y: number, r: number, farbe: string, rand = 0): void {
  kreisForm(c, x, y, r, farbe, rand ? KONTUR : null, rand);
}

export function schatten(c: Ctx, x: number, y: number, w: number, h: number): void {
  kastenForm(c, x, y, w, h, 3, 'rgba(22,20,27,0.24)', null, 0);
}

export function schrift(c: Ctx, text: string, x: number, y: number, groesse: number, farbe = KONTUR): void {
  c.font = `700 ${groesse}px system-ui, sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = farbe;
  c.fillText(text, x, y);
}
