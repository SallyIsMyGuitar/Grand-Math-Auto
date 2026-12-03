import Phaser from 'phaser';
import { FIXED_STEP_SECONDS, MAX_FRAME_SECONDS } from '../config';
import { computeZoom } from '../game/camera';
import { GameCore, type InputFrame } from '../game/core';
import type { InputState } from '../input/InputState';
import { Hud } from '../ui/hud';
import { createPlayerGraphic, createVehicleGraphic, drawWorld } from './worldRenderer';

export class GameScene extends Phaser.Scene {
  private hud!: Hud;
  private playerGfx!: Phaser.GameObjects.Graphics;
  private vehicleGfx = new Map<string, Phaser.GameObjects.Graphics>();
  private cameraTarget!: Phaser.GameObjects.Zone;
  private paused = false;
  private accumulator = 0;
  private lastTime: number | null = null;

  constructor(
    private readonly core: GameCore,
    private readonly input_: InputState,
    private readonly hudRoot: HTMLElement,
  ) {
    super('GameScene');
  }

  get gameCore(): GameCore {
    return this.core;
  }

  get hudRef(): Hud {
    return this.hud;
  }

  create(): void {
    const map = this.core.map.data;
    const world = this.add.graphics();
    drawWorld(world, map);
    world.setDepth(0);

    for (const v of this.core.vehicles) this.vehicleGfx.set(v.id, createVehicleGraphic(this));
    this.playerGfx = createPlayerGraphic(this);

    const cam = this.cameras.main;
    const t = map.borderThickness;
    cam.setBounds(-t, -t, map.width + 2 * t, map.height + 2 * t);
    cam.setBackgroundColor(0x2b2f33);
    cam.roundPixels = true;
    this.applyZoom();
    this.scale.on('resize', () => this.applyZoom());

    const target = this.core.getCameraTarget();
    this.cameraTarget = this.add.zone(target.x, target.y, 1, 1);
    cam.startFollow(this.cameraTarget, true, 0.18, 0.18);
    cam.centerOn(target.x, target.y);

    this.hud = new Hud(this.hudRoot, this.core, this.input_, (p) => {
      this.paused = p;
    });
    this.syncGraphics();

    // Eingaben bei Fokusverlust zurücksetzen (verhindert „hängende“ Tasten).
    const release = (): void => this.hud.releaseInputs();
    window.addEventListener('blur', release);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        release();
        this.hud.setPaused(true);
      }
    });
  }

  /** Fester Zoom je Bildschirmhöhe; vom Spieler nicht veränderbar. */
  private applyZoom(): void {
    this.cameras.main.setZoom(computeZoom(this.scale.height));
  }

  override update(time: number): void {
    // Echte Frame-Zeit statt Phaser-Glättung; feste Simulationsschritte für Bildraten-Unabhängigkeit.
    const frame = this.lastTime === null ? 0 : Math.min((time - this.lastTime) / 1000, MAX_FRAME_SECONDS);
    this.lastTime = time;
    if (this.paused) {
      this.accumulator = 0;
    } else {
      this.accumulator += frame;
      // Eingabe nur lesen, wenn ein Schritt läuft: sonst ginge ein Tastendruck verloren.
      let first = true;
      while (this.accumulator >= FIXED_STEP_SECONDS) {
        const input = this.readInput(first);
        this.core.step(FIXED_STEP_SECONDS, input);
        first = false;
        this.accumulator -= FIXED_STEP_SECONDS;
      }
    }
    this.syncGraphics();
    this.hud.update();
  }

  private readInput(consumeEdges: boolean): InputFrame {
    const axis = this.input_.getAxis();
    return {
      axisX: axis.x,
      axisY: axis.y,
      action1Pressed: consumeEdges && this.input_.consumePressed('action1'),
      action2Held: this.input_.isHeld('action2'),
    };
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
