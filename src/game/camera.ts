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
 * Erprobung E2 (GRAFIK-05, nicht Standard): Zoom so, dass ein Weltpixel eine ganze Zahl Gerätepixel belegt. Die sichtbare
 * Welthöhe weicht dadurch geräteabhängig von 360 Weltpixeln ab. Entscheidung E1/E2 erst nach Messung auf dem Schüler-iPad.
 */
export function computeIntegerZoom(viewportHeightPx: number, devicePixelRatio: number): number {
  if (!Number.isFinite(viewportHeightPx) || viewportHeightPx <= 0) return 1;
  const dpr = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  const geraetepixel = Math.max(1, Math.round((viewportHeightPx * dpr) / VIEW_HEIGHT_WORLD_PX));
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, geraetepixel / dpr));
}
