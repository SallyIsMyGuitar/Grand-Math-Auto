import type Phaser from 'phaser';
import type { Rect } from '../world/types';

/**
 * ST-1: Phaser prüft nicht, ob ein Objekt im Bild liegt. Vektorgrafiken (`Graphics`) werden deshalb in jedem Bild neu in
 * Dreiecke zerlegt, auch wenn sie weit außerhalb der Kamera liegen. Mit 40 Innenräumen kostete das in Wurzelburg den
 * größten Teil der Rechenzeit je Bild. Hier wird ein Objekt nur gezeichnet, wenn sein Bereich den Ausschnitt berührt.
 *
 * `visible` bleibt unberührt: Es beschreibt weiterhin den Spielzustand, nicht die Lage zur Kamera.
 */

/** Zugabe um den Ausschnitt in Weltpixeln (Rundung, Konturen, Kameranachlauf). */
export const RAND = 32;

type MitLage = Phaser.GameObjects.GameObject & { x: number; y: number };

export function beruehrt(sicht: { x: number; y: number; width: number; height: number }, r: Rect, dx = 0, dy = 0): boolean {
  const x = r.x + dx;
  const y = r.y + dy;
  return x < sicht.x + sicht.width + RAND && x + r.w > sicht.x - RAND && y < sicht.y + sicht.height + RAND && y + r.h > sicht.y - RAND;
}

/** `bereich`: Fläche der Zeichnung relativ zur Position des Objekts (bei Grafiken an der Stelle 0/0 also Weltkoordinaten). */
export function nurImAusschnitt<T extends MitLage>(objekt: T, bereich: Rect): T {
  const bisher = objekt.willRender.bind(objekt);
  objekt.willRender = (kamera) => bisher(kamera) && beruehrt(kamera.worldView, bereich, objekt.x, objekt.y);
  return objekt;
}

/** Bereich um die eigene Position, für kleine Zeichnungen wie Ampeln oder Pfeile. */
export const umkreis = (r: number): Rect => ({ x: -r, y: -r, w: 2 * r, h: 2 * r });
