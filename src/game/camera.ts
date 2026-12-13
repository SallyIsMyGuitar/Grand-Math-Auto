import { MAX_ZOOM, MIN_ZOOM, VIEW_HEIGHT_WORLD_PX } from '../config';

/**
 * Fester Kamerazoom je Bildschirmgröße: Es soll immer etwa dieselbe Welthöhe sichtbar sein.
 * Der Zoom wird auf Viertelstufen gerundet (scharfe Darstellung) und nicht vom Spieler verändert.
 */
export function computeZoom(viewportHeightPx: number): number {
  if (!Number.isFinite(viewportHeightPx) || viewportHeightPx <= 0) return 1;
  const raw = viewportHeightPx / VIEW_HEIGHT_WORLD_PX;
  const snapped = Math.round(raw * 4) / 4;
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, snapped));
}

/**
 * Erprobung E2 (GRAFIK-05.1, nicht Standard): ganzzahlige Rasterung im Canvas-Zeichenpuffer. Der Kamerazoom bildet
 * Weltpixel auf Pufferpixel ab (Phaser RESIZE: Spielgröße = Größe des Zeichenpuffers). E2 wählt deshalb eine ganze Zahl
 * Pufferpixel je Weltpixel, sodass die sichtbare Höhe möglichst nahe an 360 Weltpixeln liegt. Die sichtbare Welthöhe weicht
 * dadurch geräteabhängig ab. Entscheidung E1/E2 erst nach Messung auf dem Schüler-iPad.
 */
export function computeIntegerZoom(pufferHoehePx: number): number {
  if (!Number.isFinite(pufferHoehePx) || pufferHoehePx <= 0) return 1;
  return Math.min(Math.floor(MAX_ZOOM), Math.max(1, Math.round(pufferHoehePx / VIEW_HEIGHT_WORLD_PX)));
}

/**
 * Gerätepixel je Weltpixel: Kamerazoom (Pufferpixel je Weltpixel) × Gerätepixel je Pufferpixel. Gerätepixel je Pufferpixel
 * = DPR / (Pufferbreite / CSS-Breite). Ganzzahlig auf dem Gerät nur, wenn beide Faktoren ganzzahlig sind (DPR 1 oder 2
 * bei Puffer = CSS-Größe).
 */
export function geraetepixelJeWeltpixel(zoom: number, dpr: number, pufferBreitePx: number, cssBreitePx: number): number {
  const pufferJeCss = cssBreitePx > 0 ? pufferBreitePx / cssBreitePx : 1;
  return (zoom * dpr) / pufferJeCss;
}
