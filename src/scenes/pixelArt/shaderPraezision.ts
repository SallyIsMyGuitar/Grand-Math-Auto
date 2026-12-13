import Phaser from 'phaser';

/**
 * GRAFIK-05.2: Standard-Pipeline für Spielobjekte mit `highp`-Vertex-Shader.
 *
 * Ursache des WebKit-Befunds aus GRAFIK-05.1: Phasers Vertex-Shader (Multi- und Mobile-Pipeline) deklarieren
 * `precision mediump float`. Wo `mediump` tatsächlich mit halber Genauigkeit gerechnet wird (Container-WebKit; Apple-GPUs
 * auf dem iPad), verlieren Positionen und Texturkoordinaten großer Texturen (Chunks 1024 px) so viel Genauigkeit, dass
 * Abtastpunkte über Texelgrenzen springen: ganze Bereiche und Sprite-Kanten erscheinen um einen Pufferpixel versetzt.
 * In Vertex-Shadern ist `highp` unter WebGL 1 immer verfügbar. Fragment-Shader bleiben unverändert (Phaser wählt dort
 * bereits `highp`, wo vorhanden).
 *
 * Kein Patch an Phaser: Neben die bisherige Standard-Pipeline (Multi auf Desktop, Mobile auf iOS/Android, Phasers
 * `autoMobilePipeline`) tritt eine gleichartige Instanz, deren Vertex-Shader aus demselben Quelltext mit `highp` übersetzt
 * ist, und wird Standard. Muss vor dem Anlegen der Spielobjekte aufgerufen werden. Idempotent.
 * @returns Name der neuen Standard-Pipeline oder null (Canvas-Renderer).
 */
export function highpStandardPipeline(game: Phaser.Game): string | null {
  const r = game.renderer;
  if (!(r instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return null;
  const pm = r.pipelines;
  const basis = pm.default as Phaser.Renderer.WebGL.Pipelines.MultiPipeline;
  if (basis.name.endsWith(SUFFIX)) return basis.name;
  const name = basis.name + SUFFIX;
  if (!pm.has(name)) {
    const vertShader = basis.shaders[0]!.vertSrc.replace(MEDIUMP, 'precision highp float;');
    const P = Phaser.Renderer.WebGL.Pipelines;
    const Klasse = basis instanceof P.MobilePipeline ? P.MobilePipeline : P.MultiPipeline;
    pm.add(name, new Klasse({ game, vertShader }));
  }
  pm.setDefaultPipeline(name);
  return name;
}

const SUFFIX = '-highp';
const MEDIUMP = /precision\s+mediump\s+float\s*;/;

/** Testschnittstelle: Name der Standard-Pipeline und ob ihr Vertex-Shader `highp` verwendet (null im Canvas-Renderer). */
export function standardPipelineStand(game: Phaser.Game): { name: string; vertexHighp: boolean } | null {
  const r = game.renderer;
  if (!(r instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return null;
  const p = r.pipelines.default as Phaser.Renderer.WebGL.Pipelines.MultiPipeline;
  return { name: p.name, vertexHighp: p.shaders.every((s) => !MEDIUMP.test(s.vertSrc) && /precision\s+highp\s+float\s*;/.test(s.vertSrc)) };
}
