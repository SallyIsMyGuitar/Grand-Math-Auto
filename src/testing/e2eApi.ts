import Phaser from 'phaser';
import type { AppInstance } from '../app';
import { Hud } from '../ui/hud';
import { rasterPhasen, type RasterPhasen } from './raster';
import { naechste } from '../scenes/chunks/palette';
import { paintChunk, type PaintContext } from '../scenes/chunks/chunkPainter';
import { weltOverlay } from '../scenes/pixelArt/pixelLayer';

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
  /** LK-1: Pfeile über den Lehrkräften. */
  arrows: { id: string; x: number; y: number; alpha: number; visible: boolean }[];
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
  /** GB-1: aktueller Innenraum (null im Freien). */
  interiorId: string | null;
}

let pauseChanges = 0;
let setPausedGezaehlt = false;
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

export function installE2eApi(initial: AppInstance, create: () => AppInstance, weltenauswahlSichtbar: () => boolean = () => false): void {
  let app: AppInstance | null = initial;
  // Zählt Pausenwechsel über alle HUD-Instanzen (auch zerstörte): ein verbliebener Listener würde doppelt zählen.
  // Nur einmal je Seite umhüllen: Die Schnittstelle wird bei jedem Start über die Weltenauswahl neu installiert
  // (GRAFIK-06.1); eine erneute Umhüllung würde jeden Wechsel mehrfach zählen.
  if (!setPausedGezaehlt) {
    setPausedGezaehlt = true;
    const original = Hud.prototype.setPaused;
    Hud.prototype.setPaused = function (this: Hud, paused: boolean): void {
      if (this.isPaused !== paused) pauseChanges++;
      original.call(this, paused);
    };
  }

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
        arrows: scene.arrowStates,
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
        interiorId: core.interiorId,
      };
    },
    teleportPlayer: (x: number, y: number): void => {
      const { core } = cur();
      core.player.x = x;
      core.player.y = y;
    },
    /** GB-1: Türen der betretbaren Gebäude (Punkt vor der Tür, Laufrichtung hinein, T-1) und Innenräume mit NPC und Ausgang. */
    gebaeude: (): { doors: { id: string; interiorId: string; x: number; y: number; inward: 'N' | 'S' | 'O' | 'W' }[]; interiors: { id: string; label: string; npc: { id: string; x: number; y: number }; exit: { x: number; y: number }; exitSide: 'N' | 'S' | 'O' | 'W' }[] } => {
      const { core } = cur();
      return {
        doors: core.doors.map((d) => ({ id: d.id, interiorId: d.interiorId, x: d.outside.x, y: d.outside.y, inward: ({ S: 'N', N: 'S', O: 'W', W: 'O' } as const)[d.side] })),
        interiors: core.interiors.map((i) => ({ id: i.id, label: i.label, npc: { id: i.npc.id, x: i.npc.x, y: i.npc.y }, exit: { ...i.exit }, exitSide: i.exitSide })),
      };
    },
    /** LW-1: Verkehrsfahrzeuge mit Fahrzeugart (F-1); null ohne Verkehr, d. h. ohne `?verkehr=an` oder auf der Diedorf-Fixture. */
    verkehr: (): { id: string; kind: string; x: number; y: number; heading: number; speed: number }[] | null =>
      cur().core.traffic?.cars.map((c) => ({ id: c.id, kind: c.kind, x: c.x, y: c.y, heading: c.heading, speed: c.speed })) ?? null,
    /** LW-2: Signalgeber der Ampeln mit aktueller Farbe (null ohne Verkehr). */
    ampeln: (): { lane: number; x: number; y: number; color: string }[] | null =>
      cur().core.traffic?.signalHeads().map((h) => ({ lane: h.lane, x: h.x, y: h.y, color: h.color })) ?? null,
    /** LW-5: Fußballspiel (null ohne Verkehr). */
    /** SP-1: Fortschritt der Sitzung (nur lesend) bzw. Ersetzen für Testvorbedingungen (z. B. Stern auf Stufe 1). */
    fortschritt: (): import('../progress').ProgressState => cur().progress.state,
    setzeFortschritt: (state: import('../progress').ProgressState): void => cur().progress.replace(state),
    entdeckeOrt: (id: string): void => void cur().progress.discoverPlace(id),
    /** BS-E1: laufendes Belohnungsspiel (nur lesend; null ohne Lauf). */
    belohnungsLauf: (): { spiel: string; naechster: number; station: string; fehler: number; zeit: number; gestartet: boolean } | null => {
      const l = cur().belohnung.lauf;
      return l ? { spiel: l.spiel.id, naechster: l.naechster, station: l.station, fehler: l.fehler, zeit: l.zeit, gestartet: l.gestartet } : null;
    },
    /** BS-2: laufende eigene Spielart (nur lesend; null ohne Lauf). */
    eigenerLauf: (): { spiel: string; anzeige: string; ziele: { x: number; y: number }[] } | null => {
      const l = cur().belohnung.eigenerLauf;
      return l ? { spiel: l.spiel.id, anzeige: l.lauf.anzeige, ziele: l.lauf.ziele.map(({ x, y }) => ({ x, y })) } : null;
    },
    setzeZiele: (ziele: readonly import('../missions/ziele').MissionsZiel[]): void => cur().ziele.setzen(ziele),
    spezial: (): {
      aktiv: string | null;
      schritt: number;
      ziele: readonly import('../missions/ziele').MissionsZiel[];
      gegenstaende: readonly { x: number; y: number }[];
      zielpunkt: { x: number; y: number; raum?: string } | null;
      gesperrteRaeume: string[];
      gespraech: { sprecher: string; text: string } | null;
      navi: { richtung: { x: number; y: number } | null; route: number; weglaenge: number | null; tueren: { x: number; y: number }[] } | null;
    } => {
      const { spezial: m, core, scene } = cur();
      const n = scene.naviStand;
      const z = m.zielpunkt;
      return {
        aktiv: m.aktiv?.id ?? null,
        schritt: m.schrittIndex,
        ziele: m.ziele.aktuell,
        gegenstaende: m.gegenstaende,
        zielpunkt: z ? { x: z.x, y: z.y, ...(z.raum ? { raum: z.raum } : {}) } : null,
        gesperrteRaeume: [...core.gesperrteRaeume].sort(),
        gespraech: m.offenesGespraech ? { ...m.offenesGespraech } : null,
        navi: n ? { richtung: n.richtung ? { ...n.richtung } : null, route: n.route.length, weglaenge: n.weglaenge, tueren: n.tueren.map((t) => ({ ...t })) } : null,
      };
    },
    /** Spieltest: laufende Aufgabenfolge (nur lesend) mit den tatsächlich gestellten Aufgaben. */
    laufendeAufgaben: (): { missionId: string; stufe: number; index: number; aufgaben: import('../math/types').MathTask[] } | null => {
      const s = cur().missions.state;
      return s.status === 'idle' ? null : { missionId: s.mission.missionId, stufe: s.mission.stage, index: s.mission.currentIndex, aufgaben: s.mission.tasks.map((a) => a.task) };
    },
    orte: (): { id: string; x: number; y: number }[] => (cur().core.map.spec?.places ?? []).map(({ id, x, y }) => ({ id, x, y })),
    markt: (): { verkaeufer: { id: string; x: number; y: number }[] } => ({
      verkaeufer: cur().core.marketVendors.map(({ provider: p }) => ({ id: p.id, x: p.x, y: p.y })),
    }),
    fussball: (): { spieler: { id: string; x: number; y: number }[]; ball: { x: number; y: number }; stand: [number, number] } | null => {
      const f = cur().core.football;
      return f ? { spieler: f.players.map((p) => ({ id: p.id, x: p.x, y: p.y })), ball: { x: f.ball.x, y: f.ball.y }, stand: [f.score[0], f.score[1]] } : null;
    },
    /** BE-1: Traktoren und Tiere (null ohne Verkehr). */
    /** BE-4: Begebenheiten mit Zustand, Person und Ziel; null ohne Begebenheiten. */
    begebenheiten: (): { id: string; zustand: string; person: { x: number; y: number }; ziel: { x: number; y: number } }[] | null => {
      const b = cur().core.begebenheiten;
      return b ? b.personen.map((x) => ({ id: x.id, zustand: b.zustand(x.id), person: { x: x.person.x, y: x.person.y }, ziel: { x: x.ziel.x, y: x.ziel.y } })) : null;
    },
    leben: (): { traktoren: { id: string; x: number; y: number; furchen: number }[]; tiere: { id: string; art: string; x: number; y: number }[]; zug: { x: number; spitze: number; richtung: number; warnung: boolean } | null; voegel: { id: string; zustand: string; x: number; y: number }[] } | null => {
      const l = cur().core.leben;
      const z = l?.zug?.zug;
      return l ? {
        traktoren: l.traktoren.map((t) => ({ id: t.id, x: t.x, y: t.y, furchen: t.furchen.length })),
        tiere: l.tiere.tiere.map((t) => ({ id: t.id, art: t.art, x: t.x, y: t.y })),
        zug: z ? { x: z.x, spitze: z.spitze, richtung: z.richtung, warnung: l.zug!.warnung() } : null,
        voegel: l.voegel.schwaerme.map((s) => ({ id: s.id, zustand: s.zustand, x: s.voegel[0]!.x, y: s.voegel[0]!.y })),
      } : null;
    },
    /** FB-E1: Ball ruhend an eine Stelle legen (Testvorbedingung für ein Tor der Spielfigur). */
    setzeBall: (x: number, y: number): void => {
      const f = cur().core.football;
      if (!f) throw new Error('Kein Fußballspiel (nur mit ?verkehr=an)');
      Object.assign(f.ball, { x, y, vx: 0, vy: 0 });
    },
    /** LW-3: Fußgänger (null ohne Verkehr). */
    fussgaenger: (): { id: string; x: number; y: number; mode: string; moving: boolean }[] | null =>
      cur().core.pedestrians?.people.map((p) => ({ id: p.id, x: p.x, y: p.y, mode: p.mode, moving: p.moving })) ?? null,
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
    /**
     * ST-1: berechneter Grafikspeicher aller Texturen (Breite × Höhe × 4 Byte): als WebGL-Textur und als noch belegte
     * Canvas-Rückseite im Arbeitsspeicher. Kein gemessener Speicherbedarf des Geräts.
     */
    grafikspeicher: (): { texturen: number; gpuMB: number; canvasMB: number } => {
      const { game } = cur();
      let gpu = 0;
      let rueckseite = 0;
      const texturen = Object.values(game.textures.list) as Phaser.Textures.Texture[];
      for (const t of texturen) {
        for (const q of t.source) {
          if (q.glTexture) gpu += q.width * q.height * 4;
          if (q.image instanceof HTMLCanvasElement) rueckseite += q.image.width * q.image.height * 4;
        }
      }
      const mb = (b: number): number => Math.round(b / 1e5) / 10;
      return { texturen: texturen.length, gpuMB: mb(gpu), canvasMB: mb(rueckseite) };
    },
    /** GRAFIK-06: Zustand der Weltenauswahl (nur lesend): sichtbar, Bildschleife schläft, Spielinstanzen und Wurzeln. */
    weltenauswahl: () => {
      const { scene, game } = cur();
      return {
        sichtbar: weltenauswahlSichtbar(),
        schlaeft: scene.schlaeft,
        laeuft: game.loop.running,
        canvasAnzahl: document.querySelectorAll('#game canvas').length,
        hudVerborgen: (document.getElementById('hud') as HTMLElement).hidden,
        szenen: game.scene.getScenes(false).length,
      };
    },
    /** FA-1: Texturen der Spielfigur (glatter Stil; genau eine je Aussehen) und Textur des Spielerbilds. */
    spielerTexturen: (): { alle: string[]; aktiv: string | null } => {
      const { game, scene } = cur();
      return { alle: game.textures.getTextureKeys().filter((k) => k.startsWith('gma-gl-spieler-')), aktiv: scene.spielerTextur };
    },
    /** GRAFIK-05: Pixel-Art-Stand (nur lesend). */
    pixelArt: () => {
      const { scene, game } = cur();
      return { active: scene.pixelArt, ...scene.erprobungsStand, atlas: game.textures.exists('gma-px-sprites'), welt: game.textures.exists('gma-px-welt') };
    },
    /**
     * GRAFIK-05.2: Rasteranalyse des tatsächlichen Canvas-Zeichenpuffers (WebGL und Canvas über Phasers Snapshot).
     * Prüft im Ausschnitt (Standard: mittig 320 × 200 Pufferpixel) die gemeinsame Rasterphase beider Achsen: Jede Farbgrenze
     * muss bei x ≡ e bzw. y ≡ f (mod Zoom) liegen, wobei e, f die Verschiebung der Kameramatrix bei ganzzahligem Scroll
     * sind. Zusätzlich die Lauflängen (nur Fehlersuche). Keine Toleranz.
     */
    pufferRaster: (bereich?: { x: number; y: number; w: number; h: number }, maxBeispiele = 20): Promise<{
      zoomWert: number;
      puffer: { w: number; h: number };
      kamera: { e: number; f: number; scrollX: number; scrollY: number };
      laengen: number[];
      phasen: RasterPhasen | null;
    }> =>
      new Promise((resolve) => {
        const { scene, game } = cur();
        const c = game.canvas;
        const bw = Math.min(bereich?.w ?? 320, c.width), bh = Math.min(bereich?.h ?? 200, c.height);
        const x0 = bereich?.x ?? Math.floor((c.width - bw) / 2), y0 = bereich?.y ?? Math.floor((c.height - bh) / 2);
        const cam = scene.cameras.main;
        const m = (cam as unknown as { matrix: Phaser.GameObjects.Components.TransformMatrix }).matrix;
        const kamera = { e: m.e, f: m.f, scrollX: cam.scrollX, scrollY: cam.scrollY };
        game.renderer.snapshotArea(x0, y0, bw, bh, (bild) => {
          const h = document.createElement('canvas');
          h.width = bw;
          h.height = bh;
          const g = h.getContext('2d')!;
          g.drawImage(bild as HTMLImageElement, 0, 0);
          const d = g.getImageData(0, 0, bw, bh).data;
          const gleich = (i: number, j: number) => d[i] === d[j] && d[i + 1] === d[j + 1] && d[i + 2] === d[j + 2];
          const laengen = new Set<number>();
          const lauf = (n: number, idx: (k: number) => number) => {
            let start = -1;
            for (let k = 1; k < n; k++) {
              if (gleich(idx(k) * 4, idx(k - 1) * 4)) continue;
              if (start >= 0) laengen.add(k - start);
              start = k;
            }
          };
          for (let y = 0; y < bh; y++) lauf(bw, (k) => y * bw + k);
          for (let x = 0; x < bw; x++) lauf(bh, (k) => k * bw + x);
          const z = cam.zoom;
          // Erwartete Phase: Weltpixelgrenzen liegen bei e + (wx − scrollX)·z, bei ganzzahligem Scroll also bei e mod z.
          const ganz = Number.isInteger(z) && Number.isInteger(kamera.scrollX) && Number.isInteger(kamera.scrollY) && Number.isInteger(m.e) && Number.isInteger(m.f);
          const phasen = ganz ? rasterPhasen(d, bw, bh, z, x0, y0, { x: m.e, y: m.f }, maxBeispiele) : null;
          resolve({ zoomWert: z, puffer: { w: c.width, h: c.height }, kamera, laengen: [...laengen].sort((a, b) => a - b), phasen });
        });
      }),
    /**
     * GRAFIK-05.2: Poller in den tatsächlich zusammengesetzten Chunk-Texturen pixelgenau prüfen (Kasten samt 1 px Rand).
     * Erwartung: dieselbe Zeichnung des Chunk-Ausschnitts aus dem Kartenmodell OHNE Vektorpoller (Ebene `post`), darüber
     * die Weltschicht (Zusammensetzung durch den Browser, also auch halbtransparente Schatten exakt). Gegenprobe: die
     * bisherige Zeichnung mit Vektorpollern unter der Bildschicht muss davon abweichen.
     */
    pollerPruefung: (): { poller: number; geprueft: string[]; pixel: number; abweichungen: string[]; weiss: number; altAbweichungen: number; altWeiss: number } => {
      const { scene } = cur();
      const model = app!.core.map.renderModel!;
      const o = weltOverlay(scene);
      const poller = model.items.filter((i) => i.layer === 'post' && i.bounds.x >= o.x && i.bounds.y >= o.y && i.bounds.x + i.bounds.w <= o.x + o.w && i.bounds.y + i.bounds.h <= o.y + o.h);
      const zeichne = (box: { x: number; y: number; w: number; h: number }, items: typeof model.items): Uint8ClampedArray => {
        const c = document.createElement('canvas');
        c.width = box.w;
        c.height = box.h;
        const g = c.getContext('2d', { alpha: false })!;
        // O-1: Referenz im selben Darstellungsstil wie die Chunks der Pixel-Art-Karte.
        paintChunk(g as unknown as PaintContext, { ...model, items }, box, [{ ...o, ersetzt: [] }], 'pixel');
        return g.getImageData(0, 0, box.w, box.h).data;
      };
      const abweichungen: string[] = [];
      const geprueft: string[] = [];
      let pixel = 0, weiss = 0, altAbweichungen = 0, altWeiss = 0;
      for (const p of poller) {
        const b = { x: p.bounds.x - 1, y: p.bounds.y - 1, w: p.bounds.w + 2, h: p.bounds.h + 2 };
        const e = scene.chunkEintraege.find((c) => b.x >= c.box.x && b.y >= c.box.y && b.x + b.w <= c.box.x + c.box.w && b.y + b.h <= c.box.y + c.box.h);
        if (!e) continue; // Chunk derzeit nicht geladen
        geprueft.push(`${p.bounds.x},${p.bounds.y}`);
        const ist = e.canvas.getContext('2d')!.getImageData(0, 0, e.box.w, e.box.h).data;
        // Referenzen mit demselben Chunk-Ausschnitt (gleiche Musterphase wie die echte Textur)
        const soll = zeichne(e.box, model.items.filter((i) => i.layer !== 'post'));
        const alt = zeichne(e.box, model.items);
        // O-1: Im Pixel-Art-Stil erscheint die weiße Vektorkontur als nächste Palettenfarbe (N8); beide zählen als Kontur.
        const kontur = naechste(0xffffff);
        const istWeiss = (d: Uint8ClampedArray, i: number) =>
          (d[i] === 255 && d[i + 1] === 255 && d[i + 2] === 255) || ((d[i]! << 16) | (d[i + 1]! << 8) | d[i + 2]!) === kontur;
        for (let wy = b.y; wy < b.y + b.h; wy++) {
          for (let wx = b.x; wx < b.x + b.w; wx++) {
            const i = ((wy - e.box.y) * e.box.w + (wx - e.box.x)) * 4;
            pixel++;
            if (istWeiss(ist, i)) weiss++;
            if (istWeiss(alt, i)) altWeiss++;
            if (ist[i] !== soll[i] || ist[i + 1] !== soll[i + 1] || ist[i + 2] !== soll[i + 2]) abweichungen.push(`(${wx},${wy}) ist ${ist[i]},${ist[i + 1]},${ist[i + 2]} soll ${soll[i]},${soll[i + 1]},${soll[i + 2]}`);
            if (alt[i] !== soll[i] || alt[i + 1] !== soll[i + 1] || alt[i + 2] !== soll[i + 2]) altAbweichungen++;
          }
        }
      }
      return { poller: poller.length, geprueft, pixel, abweichungen: abweichungen.slice(0, 20), weiss, altAbweichungen, altWeiss };
    },
    /** GRAFIK-05: Erprobungen T-L4/8 und E1/E2 – nur Testbuild, kein Umschalter im Spiel. */
    setErprobung: (e: { richtungen?: 4 | 8; zoom?: 'E1' | 'E2' }): void => cur().scene.setErprobung(e),
  };
  (window as unknown as { __gma: typeof api }).__gma = api;
  document.documentElement.dataset['gmaBuild'] = 'e2e';
}
