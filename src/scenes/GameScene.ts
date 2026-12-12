import Phaser from 'phaser';
import { computeZoom } from '../game/camera';
import type { GameCore } from '../game/core';
import { FixedStepLoop } from '../game/loop';
import type { InputState } from '../input/InputState';
import type { MissionController } from '../missions/controller';
import { Hud } from '../ui/hud';
import { ChunkRenderer, type ChunkStats } from './chunks/chunkRenderer';
import { getTeacher } from '../characters';
import { TeacherFigure } from './teacherFigure';
import { createPlayerGraphic, createProviderGraphic, createVehicleGraphic, drawWorld } from './worldRenderer';

export class GameScene extends Phaser.Scene {
  private hud!: Hud;
  private playerGfx!: Phaser.GameObjects.Graphics;
  private vehicleGfx = new Map<string, Phaser.GameObjects.Graphics>();
  private cameraTarget!: Phaser.GameObjects.Zone;
  /** Chunk-Renderer (nur Karten mit Darstellungsmodell, d. h. WorldSpec v2); sonst Legacy-Darstellung. */
  private chunks: ChunkRenderer | null = null;
  private paused = false;
  /** Lehrkraftfiguren der Welt (ZH-22); Pose nur aus den Simulationsschritten. */
  private teacherFigures: TeacherFigure[] = [];
  private loop!: FixedStepLoop;
  private cleanups: (() => void)[] = [];
  private tornDown = true;

  constructor(
    private readonly core: GameCore,
    private readonly input_: InputState,
    private readonly hudRoot: HTMLElement,
    private readonly missions: MissionController,
    private readonly mapNotice: string | null = null,
  ) {
    super('GameScene');
  }

  get gameCore(): GameCore {
    return this.core;
  }

  /** Lehrkraftfiguren (nur lesend; Testschnittstelle): Kennung, Pose, Tiefe und Position. */
  get figureStates(): { id: string; pose: number; depth: number; x: number; y: number }[] {
    return this.teacherFigures.map((f) => ({ id: f.id, pose: f.poseIndex, depth: f.gfx.depth, x: f.gfx.x, y: f.gfx.y }));
  }

  get hudRef(): Hud {
    return this.hud;
  }

  /** Bisher ausgeführte Simulationsschritte (Spielzeit = Schritte × FIXED_STEP_SECONDS). */
  get simSteps(): number {
    return this.loop?.stepCount ?? 0;
  }

  create(): void {
    // Zustand für (Neu-)Start zurücksetzen; Aufräumen übernimmt teardown() bei SHUTDOWN/DESTROY.
    this.paused = false;
    this.tornDown = false;
    this.vehicleGfx.clear();
    this.loop = new FixedStepLoop(this.core, this.input_);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.teardown, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.teardown, this);

    const map = this.core.map.data;
    const model = this.core.map.renderModel;
    if (model) {
      this.chunks = new ChunkRenderer(this, model);
    } else {
      // Legacy-Darstellung (v1-Karten, insbesondere die Diedorf-Testfixture): unverändert.
      const world = this.add.graphics();
      drawWorld(world, map);
      world.setDepth(0);
    }

    // Lehrkräfte aus dem Charakterkatalog: individuelle Vektorfiguren (ZH-22); alle übrigen Anbieter (Diedorf-Fixture) unverändert.
    this.teacherFigures = [];
    for (const p of this.core.providers) {
      const teacher = p.kind === 'teacher' ? getTeacher(p.id) : undefined;
      if (teacher) this.teacherFigures.push(new TeacherFigure(this, p.id, teacher.look, p.x, p.y));
      else createProviderGraphic(this, p);
    }
    for (const v of this.core.vehicles) this.vehicleGfx.set(v.id, createVehicleGraphic(this));
    this.playerGfx = createPlayerGraphic(this);

    const cam = this.cameras.main;
    const t = map.borderThickness;
    cam.setBounds(-t, -t, map.width + 2 * t, map.height + 2 * t);
    cam.setBackgroundColor(0x2b2f33);
    cam.roundPixels = true;
    this.applyZoom();
    const onResize = (): void => this.applyZoom();
    this.scale.on('resize', onResize);
    this.cleanups.push(() => this.scale.off('resize', onResize));

    const target = this.core.getCameraTarget();
    this.cameraTarget = this.add.zone(target.x, target.y, 1, 1);
    cam.startFollow(this.cameraTarget, true, 0.18, 0.18);
    cam.centerOn(target.x, target.y);
    this.chunks?.prime(this.chunkView());

    this.hud = new Hud(this.hudRoot, this.core, this.input_, this.missions, (p) => {
      this.paused = p;
      // Die geglättete Kameranachführung läuft pro Bild weiter: bei Pausenbeginn direkt auf das Ziel setzen (kein Nachlauf).
      if (p) {
        const t = this.core.getCameraTarget();
        this.cameraTarget.setPosition(t.x, t.y);
        cam.centerOn(t.x, t.y);
      }
    });
    this.hud.showNotice(this.mapNotice);
    this.syncGraphics();

    // Eingaben bei Fokusverlust bzw. Rückkehr aus dem Hintergrund zurücksetzen („hängende“ Tasten).
    const release = (): void => this.hud.releaseInputs();
    const onVisibility = (): void => {
      release();
      if (document.hidden) this.hud.setPaused(true);
    };
    window.addEventListener('blur', release);
    document.addEventListener('visibilitychange', onVisibility);
    this.cleanups.push(
      () => window.removeEventListener('blur', release),
      () => document.removeEventListener('visibilitychange', onVisibility),
    );
  }

  /**
   * Entfernt alle globalen Listener und das HUD (Szenenneustart, Zerstören der Spielinstanz).
   * Idempotent und synchron aufrufbar: Phaser.Game.destroy() läuft erst im nächsten Frame, ein
   * unmittelbar folgender Neustart darf nie auf ein noch lebendes altes HUD treffen.
   */
  teardown(): void {
    if (this.tornDown) return;
    this.tornDown = true;
    for (const c of this.cleanups.splice(0)) c();
    this.hud?.destroy();
    this.chunks?.destroy();
    this.chunks = null;
    this.events.off(Phaser.Scenes.Events.SHUTDOWN, this.teardown, this);
    this.events.off(Phaser.Scenes.Events.DESTROY, this.teardown, this);
  }

  /** Fester Zoom je Bildschirmhöhe; vom Spieler nicht veränderbar. */
  private applyZoom(): void {
    this.cameras.main.setZoom(computeZoom(this.scale.height));
  }

  override update(time: number): void {
    // Echte Frame-Zeit statt Phaser-Glättung; feste Simulationsschritte für Bildraten-Unabhängigkeit.
    if (this.tornDown) return;
    this.loop.update(time, this.paused);
    // Bewusste Interaktion (untere Aktionstaste) öffnet den Dialog; die Welt steht ab sofort (zentrale Pause).
    const interaction = this.core.takeInteraction();
    if (interaction) this.hud.openDialog(interaction);
    this.syncGraphics();
    for (const f of this.teacherFigures) f.update(this.simSteps);
    this.chunks?.update(this.chunkView());
    this.hud.update();
  }

  /** Aktuell sichtbarer Weltausschnitt (Kamera) samt kleinem Sicherheitsrand gegen Nachlauf der Glättung. */
  private chunkView(): { x: number; y: number; w: number; h: number } {
    const cam = this.cameras.main;
    const w = cam.width / cam.zoom;
    const h = cam.height / cam.zoom;
    const m = 64;
    return { x: cam.scrollX + cam.width / 2 - w / 2 - m, y: cam.scrollY + cam.height / 2 - h / 2 - m, w: w + 2 * m, h: h + 2 * m };
  }

  /** Messwerte des Chunk-Renderers (nur Karten mit Darstellungsmodell). */
  get chunkStats(): ChunkStats | null {
    return this.chunks?.stats ?? null;
  }

  /** Canvas-Rückseiten der Chunk-Texturen (nur lesend; Ressourcenprüfung im E2E-Build). */
  get chunkCanvases(): readonly HTMLCanvasElement[] {
    return this.chunks?.canvases ?? [];
  }

  private syncGraphics(): void {
    for (const v of this.core.vehicles) {
      const g = this.vehicleGfx.get(v.id);
      if (g) g.setPosition(v.x, v.y).setRotation(v.heading);
    }
    const p = this.core.player;
    this.playerGfx.setPosition(p.x, p.y).setRotation(p.facing);
    this.playerGfx.setVisible(this.core.mode === 'onFoot');
    const target = this.core.getCameraTarget();
    this.cameraTarget.setPosition(target.x, target.y);
  }
}
