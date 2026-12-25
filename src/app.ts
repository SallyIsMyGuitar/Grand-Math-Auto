import Phaser from 'phaser';
import { GameCore } from './game/core';
import { InputState } from './input/InputState';
import { KeyboardSource } from './input/keyboard';
import type { MissionController } from './missions/controller';
import type { MissionRecipe } from './missions/types';
import type { Missionsziele } from './missions/ziele';
import type { SpezialMotor, Spezialmission } from './missions/spezial';
import type { Navi } from './game/navi';
import { ProgressStore } from './progress';
import { ALLE_SPEZIALMISSIONEN, spielVerdrahten } from './spielverdrahtung';
import { GameScene, type LadeMeldung } from './scenes/GameScene';
import { BelohnungsSteuerung } from './belohnung/steuerung';
import { stillstandUeberwachen } from './ui/stillstand';
import { tonAnbinden } from './ton/anbindung';
import type { Ton } from './ton/bedienung';
import { resolveMapSelection, type MapSelection } from './world/maps';

/** Eine laufende Spielinstanz samt aller Ressourcen, die beim Beenden freizugeben sind. */
export interface AppInstance {
  readonly core: GameCore;
  readonly input: InputState;
  /** Maßgeblicher Missionszustand (Besitzer: MissionController). */
  readonly missions: MissionController;
  /** SP-1: Fortschritt der Sitzung (überlebt einen Neustart der Instanz, wenn er von außen übergeben wird). */
  readonly progress: ProgressStore;
  /** SP-5/SP-6: aktive Zielmarken des laufenden Auftrags (S-E7). */
  readonly ziele: Missionsziele;
  /** SP-6: Spezialmissionen (Schrittmotor). */
  readonly spezial: SpezialMotor;
  /** ZW-E1: Navi zum Ziel des laufenden Schritts (Route, Richtungspfeil, Türmarken). */
  readonly navi: Navi;
  /** BS-E1: Belohnungsspiele (Zeitfahren, Parcours). */
  readonly belohnung: BelohnungsSteuerung;
  readonly game: Phaser.Game;
  readonly scene: GameScene;
  /** GRAFIK-06: Welt pausiert hinter der Weltenauswahl (keine Simulation, Bildschleife schläft). */
  zurWeltenauswahl(): void;
  /** GRAFIK-06: Rückkehr in dieselbe Welt mit unverändertem Spielstand. */
  weltFortsetzen(): void;
  /** true nach destroy(). */
  readonly zerstoert: boolean;
  /** Beendet Spiel, HUD und alle globalen Listener. Danach kann eine neue Instanz gestartet werden. */
  destroy(): void;
}

/**
 * `recipes`: nur der E2E-Build übergibt einen erweiterten Katalog (Diedorf-Testmissionen); sonst der produktive.
 * `einfuehrung`: Mia und die Einführung am Spielanfang (TU-2, nur Zahlenheim); im E2E-Build nur auf Anforderung.
 * `laden`: Fortschritt beim Betreten der Welt für den Ladebildschirm (LB-1).
 * `ton`: Geräusche und Musik (TO-1, TO-2); null = stumm (E2E-Build ohne `?ton=an`).
 * `traffic`: automatischer Verkehr (LW-1, nur Karten mit WorldSpec v2); im Spiel an, im E2E-Build nur auf Anforderung.
 */
export function createApp(
  gameRoot: HTMLElement,
  hudRoot: HTMLElement,
  selection: MapSelection = resolveMapSelection(''),
  recipes?: readonly MissionRecipe[],
  traffic = true,
  progress: ProgressStore = new ProgressStore(),
  spezialKatalog: readonly Spezialmission[] = ALLE_SPEZIALMISSIONEN,
  einfuehrung = true,
  laden?: LadeMeldung,
  ton: Ton | null = null,
): AppInstance {
  const core = new GameCore(selection.load(), { traffic, mia: einfuehrung });
  const input = new InputState();
  const detachKeyboard = new KeyboardSource(input).attach(window);

  const { missions, navi, spezial, loesen: verdrahtungLoesen } = spielVerdrahten(core, progress, { ...(recipes ? { recipes } : {}), spezialKatalog });
  // BS-E1: Belohnungsspiele; nicht während einer Spezialmission oder einer Aufgabenfolge.
  const belohnung = new BelohnungsSteuerung(core, progress, spezial.ziele, () =>
    spezial.aktiv ? 'Erst wenn deine Spezialmission erledigt ist.' : missions.state.status !== 'idle' ? 'Erst wenn dein Auftrag erledigt ist.' : null);
  const scene = new GameScene(core, input, hudRoot, missions, selection.notice, progress, spezial, belohnung, navi, einfuehrung, laden);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: gameRoot,
    backgroundColor: '#2b2f33',
    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
    // Eigene Eingabeabstraktion: Phaser-Eingabe wird nicht benötigt.
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    disableContextMenu: true,
    // Eine Textur je Zeichenaufruf: Der Shader für 16 Texturen rechnet je Bildpunkt deutlich länger, das kostet auf Geräten mit
    // schwacher Grafik an vollen Plätzen rund ein Viertel der Bildrate (TB-7).
    render: { antialias: true, roundPixels: true, maxTextures: 1 },
    // Phasers Tonmanager wird nicht angelegt (ZH-R08): Geräusche erzeugt `src/ton` mit einem eigenen AudioContext, der erst
    // nach der ersten Bedienung entsteht und Neustarts der Spielinstanz übersteht.
    audio: { noAudio: true },
    scene,
  });

  const tonLoesen = ton ? tonAnbinden({ core, missions, progress, spezial, belohnung }, ton.werk, ton.musik) : null;
  const ueberwachungBeenden = stillstandUeberwachen(game, progress); // ST-2

  let destroyed = false;
  return {
    core,
    input,
    missions,
    progress,
    ziele: spezial.ziele,
    spezial,
    navi,
    belohnung,
    game,
    scene,
    zurWeltenauswahl: () => {
      if (!destroyed) scene.weltenauswahlBeginnen();
    },
    weltFortsetzen: () => {
      if (!destroyed) scene.weltenauswahlBeenden();
    },
    get zerstoert() {
      return destroyed;
    },
    destroy: () => {
      if (destroyed) return;
      destroyed = true;
      ueberwachungBeenden();
      tonLoesen?.();
      detachKeyboard();
      verdrahtungLoesen();
      belohnung.destroy();
      scene.beenden(); // sofort: Listener und HUD (Game.destroy läuft erst im nächsten Frame); kein nachgeholtes create
      game.destroy(true);
      // GRAFIK-06.1: Phaser führt die angeforderte Zerstörung erst im nächsten Bild aus (Game.step → runDestroy). Schläft die
      // Bildschleife (Weltenauswahl), kommt dieses Bild nie: der Canvas bliebe stehen. wake() führt sofort genau ein Bild aus,
      // und Game.step beginnt mit der ausstehenden Zerstörung (keine Szenenaktualisierung, kein Rendern) – Canvas, Renderer und
      // Bildschleife sind danach synchron entfernt.
      if (game.isRunning && !game.loop.running) game.loop.wake();
    },
  };
}
