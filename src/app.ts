import Phaser from 'phaser';
import { GameCore } from './game/core';
import { InputState } from './input/InputState';
import { KeyboardSource } from './input/keyboard';
import { MissionController } from './missions/controller';
import type { MissionRecipe } from './missions/types';
import type { Missionsziele } from './missions/ziele';
import { SpezialMotor, raumZielpunkt, type Ortsangabe, type Spezialmission, type Zielpunkt } from './missions/spezial';
import { spezialmissionen } from './missions/spezialKatalog';
import { spezialmissionenWelten34 } from './missions/spezialWelten34';
import { Navi } from './game/navi';
import { naviWelt } from './game/naviWelt';
import { ortVonZugang, zugangsRezepte } from './missions/zugang';
import { missionRecipes } from './missions/definitions';
import { ENTERABLE_BUILDINGS, ENTERABLE_WELT34 } from './interiors/catalog';
import { ProgressStore, RAETSEL_ORTE, ALLE_LEHRKRAEFTE, type TeacherId } from './progress';
import { GameScene } from './scenes/GameScene';
import { BelohnungsSteuerung } from './belohnung/steuerung';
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
 * `traffic`: automatischer Verkehr (LW-1, nur Karten mit WorldSpec v2); im Spiel an, im E2E-Build nur auf Anforderung.
 */
export function createApp(
  gameRoot: HTMLElement,
  hudRoot: HTMLElement,
  selection: MapSelection = resolveMapSelection(''),
  recipes?: readonly MissionRecipe[],
  traffic = true,
  progress: ProgressStore = new ProgressStore(),
  spezialKatalog: readonly Spezialmission[] = [...spezialmissionen, ...spezialmissionenWelten34],
  einfuehrung = true,
): AppInstance {
  const core = new GameCore(selection.load(), { traffic, mia: einfuehrung });
  const input = new InputState();
  const detachKeyboard = new KeyboardSource(input).attach(window);

  // SP-6: Zugangsrätsel der Rätselorte ergänzen den Katalog (eigene Anbieter, keine Lehrkraft).
  const missions = new MissionController({ recipes: [...(recipes ?? missionRecipes), ...zugangsRezepte] });
  const navi = new Navi(naviWelt(core));
  const ortPunkt = (a: Ortsangabe, lehrkraft: TeacherId): Zielpunkt | null => {
    if ('ort' in a) return core.map.spec?.places?.find((p) => p.id === a.ort) ?? null;
    if ('lehrkraft' in a) return core.providers.find((p) => p.id === lehrkraft) ?? null;
    if ('npc' in a) {
      const z = raumZielpunkt(core.interiors, a.npc);
      // ZW-E1: Marke vor der Tür mit dem meisten Platz (nicht hinter einem Marktstand).
      const tuer = z?.raum ? navi.besteTuer(z.raum) : null;
      return z && tuer ? { ...z, karte: tuer } : z;
    }
    return a;
  };
  const spezial = new SpezialMotor(spezialKatalog, ortPunkt);
  // SP-1: Abschluss bucht XP und Stern; entdeckte Lehrkräfte aus dem Fortschritt gelten in der Welt als aufgedeckt.
  // SP-6: Zugangsrätsel entdecken ihren Ort; Aufgabenschritte einer Spezialmission führen den Motor weiter.
  const offCompleted = missions.onCompleted((e) => {
    if (e.mission.zweck === 'zugang') {
      const ort = ortVonZugang(e.providerId);
      if (ort) progress.discoverPlace(ort);
      return;
    }
    if (e.mission.zweck === 'spezial') {
      spezial.aufgabenErledigt();
      return;
    }
    progress.recordMission({ providerId: e.providerId, stage: e.mission.stage, xp: e.evaluation.xp, star: e.evaluation.star });
  });
  const offSpezial = spezial.onMeldung((m) => {
    if (m.art === 'abgeschlossen') progress.completeSpecialMission(m.mission.lehrkraft);
    syncRaeume();
  });
  // SM-E1: Besondere Räume sind verschlossen, bis ihr Ort entdeckt ist; eine Spezialmission, deren Schritt hineinführt,
  // öffnet den Raum für die Dauer des Schritts.
  const sperrbar = [...ENTERABLE_BUILDINGS, ...ENTERABLE_WELT34].filter((b) => core.interiors.some((i) => i.id === b.id));
  const syncRaeume = (): void => {
    const offen = new Set(spezial.zielRaeume);
    core.gesperrteRaeume.clear();
    // Nur Räume der geladenen Welt.
    for (const b of sperrbar) if (b.sperrOrt && !progress.state.places.includes(b.sperrOrt) && !offen.has(b.id)) core.gesperrteRaeume.add(b.id);
  };
  const syncTeachers = (): void => {
    for (const id of ALLE_LEHRKRAEFTE) if (progress.state.teachers[id].found) core.discoveredTeacherIds.add(id);
    core.geloesteRaetsel.clear();
    for (const ort of RAETSEL_ORTE) if (progress.state.places.includes(ort)) core.geloesteRaetsel.add(ort);
    core.begebenheiten?.erledigteSetzen(progress.state.begebenheiten ?? []);
    syncRaeume();
  };
  syncTeachers();
  const offProgress = progress.onChange(syncTeachers);
  // BS-E1: Belohnungsspiele; nicht während einer Spezialmission oder einer Aufgabenfolge.
  const belohnung = new BelohnungsSteuerung(core, progress, spezial.ziele, () =>
    spezial.aktiv ? 'Erst wenn deine Spezialmission erledigt ist.' : missions.state.status !== 'idle' ? 'Erst wenn dein Auftrag erledigt ist.' : null);
  const scene = new GameScene(core, input, hudRoot, missions, selection.notice, progress, spezial, belohnung, navi, einfuehrung);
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
      detachKeyboard();
      offCompleted();
      offSpezial();
      spezial.abbrechen();
      belohnung.destroy();
      offProgress();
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
