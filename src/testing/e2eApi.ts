import Phaser from 'phaser';
import type { AppInstance } from '../app';
import { Hud } from '../ui/hud';

/**
 * Testschnittstelle (window.__gma) – ausschließlich im instrumentierten E2E-Build (`vite build --mode e2e`).
 * Enthält bewusst verändernde Funktionen (Teleport, Neustart) und gehört nie in den regulären Build.
 */
/** Ergebnis von `probeRelease`: Chunk-Texturen im alten Texture-Manager und noch belegte Canvas-Rückseiten vor/nach der Freigabe. */
export interface ReleaseProbe {
  canvasCount: number;
  before: { chunkTextures: number; liveCanvases: number };
  after: { chunkTextures: number; liveCanvases: number };
}

export interface E2eSnapshot {
  mode: 'onFoot' | 'driving';
  player: { x: number; y: number; facing: number };
  vehicles: { id: string; x: number; y: number; heading: number; speed: number }[];
  activeVehicleId: string | null;
  actions: { slot: string; key: string; label: string; enabled: boolean }[];
  paused: boolean;
  zoom: number;
  /** Ausgeführte Simulationsschritte (je 1/60 s Spielzeit). */
  simSteps: number;
  touchingObstacle: boolean;
  /** Tatsächlich verwendeter Renderer (Phaser.AUTO kann auf Canvas zurückfallen). */
  renderer: 'webgl' | 'canvas';
  /** Aktueller Eingabezustand der gemeinsamen Eingabe (Neutralität nach Resets prüfen). */
  input: { axisX: number; axisY: number; steer: number; action1Held: boolean; action2Held: boolean; action3Held: boolean; locked: boolean };
  /** Anbieter der Karte (Lehrkräfte/Terminals) und Ziel der unteren Aktionstaste. */
  providers: { id: string; kind: string; x: number; y: number }[];
  /** Offener Anbieterdialog (ID) oder null; Entdeckungen der laufenden Sitzung. */
  dialogProviderId: string | null;
  discoveredTeacherIds: string[];
  revealedProviderIds: string[];
  /** Lehrkraftfiguren der Szene (ZH-22): Kennung, Idle-Pose, Zeichentiefe und Position. */
  figures: { id: string; pose: number; depth: number; x: number; y: number }[];
  /** Zahl der tatsächlichen Pausenwechsel aller je erzeugten HUD-Instanzen (erkennt doppelte Listener). */
  pauseChanges: number;
  /** Schritte mit Hindernisberührung seit Start/Neustart bzw. resetStats() (erkennt Kontakte zwischen Abfragen). */
  obstacleContacts: number;
  /** Extremwerte der Fahrzeugmittelpunkte (alle Fahrzeuge) über alle Schritte seit resetStats(). */
  extremes: { minX: number; maxX: number; minY: number; maxY: number };
  /** Missionszustand (Besitzer: MissionController) und Aufgabenoverlay (Zahl der Overlays im DOM). */
  mission: { seed: string | null; status: string; missionId: string | null; taskCount: number; overlayOpen: boolean; overlayCount: number };
  /** Kameraposition (Scroll in Weltpixeln). */
  camera: { x: number; y: number };
  /** Kartengröße und Randdicke zum Prüfen von Randkontakten. */
  map: { id: string; width: number; height: number; borderThickness: number };
  /** Statistik des Chunk-Renderers (nur Karten mit Renderdaten), sonst null. */
  chunks: import('../scenes/chunks/chunkRenderer').ChunkStats | null;
  /** Zahl der im Phaser-Texture-Manager registrierten Texturen (Leckprüfung nach Neustart/Kartenwechsel). */
  textureKeys: number;
}

let pauseChanges = 0;
let lastSeed: string | null = null;

export type StepSnapshot = Pick<E2eSnapshot, 'mode' | 'activeVehicleId' | 'vehicles'>;

/** Zählt Kontakte und Extremwerte in jedem Simulationsschritt (zwischen zwei Abfragen entgeht nichts). */
class StepStats {
  contacts = 0;
  extremes = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
  private nextStep: ((snapshot: StepSnapshot) => void) | undefined;
  reset(): void {
    this.contacts = 0;
    this.extremes = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
  }
  afterNextStep(): Promise<StepSnapshot> {
    return new Promise((resolve) => { this.nextStep = resolve; });
  }
  attach(app: AppInstance): void {
    const core = app.core;
    const original = core.step.bind(core);
    core.step = (dt, input) => {
      original(dt, input);
      if (this.nextStep) {
        this.nextStep({ mode: core.mode, activeVehicleId: core.activeVehicleId, vehicles: core.vehicles.map((v) => ({ ...v })) });
        this.nextStep = undefined;
      }
      if (core.touchingObstacle) this.contacts++;
      for (const v of core.vehicles) {
        this.extremes.minX = Math.min(this.extremes.minX, v.x);
        this.extremes.maxX = Math.max(this.extremes.maxX, v.x);
        this.extremes.minY = Math.min(this.extremes.minY, v.y);
        this.extremes.maxY = Math.max(this.extremes.maxY, v.y);
      }
    };
  }
}

export function installE2eApi(initial: AppInstance, create: () => AppInstance): void {
  let app: AppInstance | null = initial;
  // Zählt Pausenwechsel über alle HUD-Instanzen (auch zerstörte): ein verbliebener Listener würde doppelt zählen.
  const original = Hud.prototype.setPaused;
  Hud.prototype.setPaused = function (this: Hud, paused: boolean): void {
    if (this.isPaused !== paused) pauseChanges++;
    original.call(this, paused);
  };

  const stats = new StepStats();
  stats.attach(initial);
  initial.missions.onAccepted((e) => (lastSeed = e.seed));

  const cur = (): AppInstance => {
    if (!app) throw new Error('Keine laufende Spielinstanz');
    return app;
  };

  const api = {
    snapshot: (): E2eSnapshot => {
      const { core, game, scene, input, missions } = cur();
      const axis = input.getAxis();
      return {
        mode: core.mode,
        player: { ...core.player },
        vehicles: core.vehicles.map((v) => ({ ...v })),
        activeVehicleId: core.activeVehicleId,
        actions: core.getContextActions(),
        paused: scene.hudRef?.isPaused ?? false,
        zoom: scene.cameras?.main?.zoom ?? 0,
        simSteps: scene.simSteps,
        touchingObstacle: core.touchingObstacle,
        renderer: game.renderer.type === Phaser.CANVAS ? 'canvas' : 'webgl',
        input: {
          axisX: axis.x,
          axisY: axis.y,
          steer: input.getSteer(),
          action1Held: input.isHeld('action1'),
          action2Held: input.isHeld('action2'),
          action3Held: input.isHeld('action3'),
          locked: input.isLocked,
        },
        providers: core.providers.map((p) => ({ id: p.id, kind: p.kind, x: p.x, y: p.y })),
        dialogProviderId: scene.hudRef?.openDialogProviderId ?? null,
        discoveredTeacherIds: [...core.discoveredTeacherIds],
        figures: scene.figureStates,
        revealedProviderIds: core.providers.filter((p) => core.isRevealed(p)).map((p) => p.id),
        pauseChanges,
        obstacleContacts: stats.contacts,
        extremes: { ...stats.extremes },
        mission: {
          seed: lastSeed,
          status: missions.state.status,
          missionId: missions.state.status === 'idle' ? null : missions.state.mission.missionId,
          taskCount: missions.state.status === 'idle' ? 0 : missions.state.mission.tasks.length,
          overlayOpen: scene.hudRef?.isMissionOverlayOpen ?? false,
          overlayCount: document.querySelectorAll('[data-ov="root"]').length,
        },
        camera: { x: scene.cameras?.main?.scrollX ?? 0, y: scene.cameras?.main?.scrollY ?? 0 },
        map: {
          id: core.map.data.id,
          width: core.map.data.width,
          height: core.map.data.height,
          borderThickness: core.map.data.borderThickness,
        },
        chunks: scene.chunkStats,
        textureKeys: game.textures.getTextureKeys().length,
      };
    },
    teleportPlayer: (x: number, y: number): void => {
      const { core } = cur();
      core.player.x = x;
      core.player.y = y;
    },
    teleportVehicle: (id: string, x: number, y: number, heading: number, speed = 0): void => {
      const v = cur().core.vehicles.find((c) => c.id === id);
      if (!v) throw new Error(`Fahrzeug ${id} unbekannt`);
      Object.assign(v, { x, y, heading, speed });
    },
    /** Nur Test: lässt die Aufgabengenerierung der nächsten Annahmen fehlschlagen (Fehlerpfad im Anbieterdialog). */
    failGeneration: (fail: boolean): void => {
      const c = cur().missions as unknown as { generate: (...a: unknown[]) => unknown; __orig?: (...a: unknown[]) => unknown };
      c.__orig ??= c.generate;
      c.generate = fail ? () => { throw new Error('Testfehler'); } : c.__orig;
    },
    resetStats: (): void => stats.reset(),
    afterNextStep: (): Promise<StepSnapshot> => stats.afterNextStep(),
    /** Spielinstanz beenden (Listener-Abbau prüfen). */
    destroy: (): void => {
      cur().destroy();
      app = null;
    },
    /**
     * Ressourcenprüfung (ZH-R08): hält Texture-Manager und Chunk-Canvas der laufenden Instanz fest, führt `restart` bzw.
     * `destroy` aus und misst unmittelbar danach – am alten Texture-Manager (Phaser zerstört ihn erst im nächsten Bild)
     * und an den alten Canvas-Rückseiten.
     */
    probeRelease: (action: 'restart' | 'destroy'): ReleaseProbe => {
      const { game, scene } = cur();
      const textures = game.textures;
      const canvases = [...scene.chunkCanvases];
      const measure = () => ({
        chunkTextures: textures.getTextureKeys().filter((k) => k.startsWith('chunk:')).length,
        liveCanvases: canvases.filter((c) => c.width > 0 || c.height > 0).length,
      });
      const before = measure();
      api[action]();
      return { canvasCount: canvases.length, before, after: measure() };
    },
    /** Spielinstanz beenden und neu starten. */
    restart: (): void => {
      app?.destroy();
      app = create();
      stats.reset();
      stats.attach(app);
      lastSeed = null;
      app.missions.onAccepted((e) => (lastSeed = e.seed));
    },
    isRunning: (): boolean => app !== null,
    /** GRAFIK-05: Pixel-Art-Stand (nur lesend). */
    pixelArt: () => {
      const { scene, game } = cur();
      return { active: scene.pixelArt, ...scene.erprobungsStand, atlas: game.textures.exists('gma-px-sprites'), welt: game.textures.exists('gma-px-welt') };
    },
    /** GRAFIK-05: Erprobungen T-L4/8 und E1/E2 – nur Testbuild, kein Umschalter im Spiel. */
    setErprobung: (e: { richtungen?: 4 | 8; zoom?: 'E1' | 'E2' }): void => cur().scene.setErprobung(e),
  };
  (window as unknown as { __gma: typeof api }).__gma = api;
  document.documentElement.dataset['gmaBuild'] = 'e2e';
}
