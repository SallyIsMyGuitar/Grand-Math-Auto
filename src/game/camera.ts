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
