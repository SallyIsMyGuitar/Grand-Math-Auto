import Phaser from 'phaser';

/**
 * ST-1: Textur aus einem selbst gezeichneten Canvas. Phasers `createCanvas`/`addCanvas` legen eine `CanvasTexture` an, die
 * alle Bildpunkte zusätzlich in den Arbeitsspeicher zurückliest und dauerhaft hält; `addImage` tut das nicht.
 */
export function canvasTextur(scene: Phaser.Scene, key: string, w: number, h: number, malen: (ctx: CanvasRenderingContext2D) => void): Phaser.Textures.Texture | null {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  malen(ctx);
  return ausCanvas(scene, key, canvas, Phaser.Textures.FilterMode.LINEAR);
}

export function ausCanvas(scene: Phaser.Scene, key: string, canvas: HTMLCanvasElement, filter: Phaser.Textures.FilterMode): Phaser.Textures.Texture | null {
  // Die Typen nennen nur HTMLImageElement; Phaser nimmt hier jede Canvas-Quelle (TextureSource erkennt sie als `isCanvas`).
  const tex = scene.textures.addImage(key, canvas as unknown as HTMLImageElement);
  tex?.setFilter(filter);
  return tex;
}

/**
 * Gibt die Canvas-Rückseite einer bereits auf die Grafikkarte geladenen Textur frei (nur WebGL). Nach einem Verlust des
 * WebGL-Kontexts lässt sich eine solche Textur nicht wiederherstellen; der Besitzer muss sie dann neu zeichnen.
 */
export function rueckseiteFreigeben(tex: Phaser.Textures.Texture, canvas: HTMLCanvasElement): boolean {
  const gl = tex.source[0]?.glTexture as { pixels: unknown } | null | undefined;
  if (!gl) return false;
  gl.pixels = null; // sonst lädt Phaser bei der Wiederherstellung das geleerte Canvas hoch
  canvas.width = 0;
  canvas.height = 0;
  return true;
}
