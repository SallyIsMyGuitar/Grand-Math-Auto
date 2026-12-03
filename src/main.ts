import Phaser from 'phaser';
import { GameCore } from './game/core';
import { InputState } from './input/InputState';
import { KeyboardSource } from './input/keyboard';
import { GameScene } from './scenes/GameScene';
import diedorfTest from './world/maps/diedorf-test.json';
import type { MapData } from './world/types';
import { buildWorldMap } from './world/worldMap';

function start(): void {
  const gameRoot = document.getElementById('game');
  const hudRoot = document.getElementById('hud');
  if (!gameRoot || !hudRoot) throw new Error('Wurzelelemente #game/#hud fehlen');

  const core = new GameCore(buildWorldMap(diedorfTest as MapData));
  const input = new InputState();
  new KeyboardSource(input).attach(window);

  const scene = new GameScene(core, input, hudRoot);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: gameRoot,
    backgroundColor: '#2b2f33',
    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
    // Eigene Eingabeabstraktion: Phaser-Eingabe wird nicht benötigt.
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    disableContextMenu: true,
    render: { antialias: true, roundPixels: true },
    scene,
  });

  // Testschnittstelle für Playwright (Debug/E2E). Keine Spielfunktion.
  const e2e = import.meta.env.DEV || new URLSearchParams(location.search).has('e2e');
  if (e2e) {
    (window as unknown as { __gma: unknown }).__gma = {
      game,
      snapshot: () => ({
        mode: core.mode,
        player: { ...core.player },
        vehicles: core.vehicles.map((v) => ({ ...v })),
        activeVehicleId: core.activeVehicleId,
        actions: core.getContextActions(),
        paused: scene.hudRef?.isPaused ?? false,
        zoom: game.scene.getScene('GameScene') ? (game.scene.getScene('GameScene') as GameScene).cameras.main.zoom : 0,
      }),
      teleportPlayer: (x: number, y: number) => {
        core.player.x = x;
        core.player.y = y;
      },
    };
  }
}

start();
