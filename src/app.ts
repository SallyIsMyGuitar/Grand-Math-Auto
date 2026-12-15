import Phaser from 'phaser';
import { GameCore } from './game/core';
import { InputState } from './input/InputState';
import { KeyboardSource } from './input/keyboard';
import { MissionController } from './missions/controller';
import { GameScene } from './scenes/GameScene';
import { resolveMapSelection, type MapSelection } from './world/maps';

/** Eine laufende Spielinstanz samt aller Ressourcen, die beim Beenden freizugeben sind. */
export interface AppInstance {
  readonly core: GameCore;
  readonly input: InputState;
  /** Maßgeblicher Missionszustand (Besitzer: MissionController). */
  readonly missions: MissionController;
  readonly game: Phaser.Game;
  readonly scene: GameScene;
  /** Beendet Spiel, HUD und alle globalen Listener. Danach kann eine neue Instanz gestartet werden. */
  destroy(): void;
}

export function createApp(gameRoot: HTMLElement, hudRoot: HTMLElement, selection: MapSelection = resolveMapSelection('')): AppInstance {
  const core = new GameCore(selection.load());
  const input = new InputState();
  const detachKeyboard = new KeyboardSource(input).attach(window);

  const missions = new MissionController();
  const scene = new GameScene(core, input, hudRoot, missions, selection.notice);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: gameRoot,
    backgroundColor: '#2b2f33',
    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
    // Eigene Eingabeabstraktion: Phaser-Eingabe wird nicht benötigt.
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    disableContextMenu: true,
    render: { antialias: true, roundPixels: true },
    // Das Spiel hat keine Audiofunktion: Phasers Tonmanager wird nicht angelegt (kein AudioContext). Vorläufig, bis eine
    // Audioimplementierung beauftragt ist (ZH-R08); dann ist diese Option bewusst zu ändern.
    audio: { noAudio: true },
    scene,
  });

  let destroyed = false;
  return {
    core,
    input,
    missions,
    game,
    scene,
    destroy: () => {
      if (destroyed) return;
      destroyed = true;
      detachKeyboard();
      scene.beenden(); // sofort: Listener und HUD (Game.destroy läuft erst im nächsten Frame); kein nachgeholtes create
      game.destroy(true);
    },
  };
}
