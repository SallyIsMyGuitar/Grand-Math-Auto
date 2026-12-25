import { LebenView } from './leben/lebenView';
import { SeilbahnView } from './leben/seilbahnView';
import { FlussView } from './leben/flussView';
import { AchsenburgKulissenView, stehendeKulissen } from './leben/kulissenAchsenburg';
import { KulissenView, kulissenMaler } from './leben/kulissenView';
import { WahrzeichenView } from './leben/wahrzeichenView';
import { nurImAusschnitt, umkreis } from './sichtpruefung';
import { BegebenheitenView } from './leben/begebenheitenView';
import { MiaView } from './miaView';
import { MIA_ID } from '../tutorial/mia';
import Phaser from 'phaser';
import { computeIntegerZoom, computeZoom, geraetepixelJeWeltpixel } from '../game/camera';
import type { GameCore } from '../game/core';
import { VEHICLE_PARAMS, fahrzeugAnsicht } from '../entities/vehicle';
import { FixedStepLoop } from '../game/loop';
import type { InputState } from '../input/InputState';
import type { MissionController } from '../missions/controller';
import type { SpezialMotor } from '../missions/spezial';
import { entdeckbareOrte, isTeacherId, orteInReichweite, specialUnlocked, type OrtPosition, type ProgressStore } from '../progress';
import { Hud } from '../ui/hud';
import { TutorialSteuerung } from '../ui/tutorial';
import { detectTouchDevice } from '../input/touch';
import { ChunkRenderer, GLATT_CHUNKS, type ChunkStats } from './chunks/chunkRenderer';
import { getTeacher } from '../characters';
import { TEACHER_FIGURE_DEPTH, TeacherFigure } from './teacherFigure';
import { passantBild } from './pixelArt/passanten';
import { SignalHead } from './signalHead';
import { InteriorView } from './interiorView';
import { LehrkraftPfeil } from './lehrkraftPfeil';
import { SpezialMarken } from './spezialMarke';
import { NaviPfeil } from './naviPfeil';
import type { Navi, NaviStand } from '../game/navi';
import { ZIEL_RADIUS } from '../missions/spezial';
import { BelohnungsAnsicht } from './belohnungAnsicht';
import type { BelohnungsSteuerung } from '../belohnung/steuerung';
import { createBallGraphic, createPedestrianGraphic, createPlayerGraphic, createProviderGraphic, createVehicleGraphic, drawWorld } from './worldRenderer';
import { SPRITE_ATLAS_KEY, VERTIKALSCHNITT_KARTE } from './pixelArt/assets';
import { Laufzustand, brunnenBild, fahrzeugArtBild, fahrzeugLack, spielerBild } from './pixelArt/frames';
import { highpStandardPipeline, standardPipelineStand } from './pixelArt/shaderPraezision';
import { createGlattFussballer, createGlattMia, createGlattPassant, createGlattPlayer, ensureGlattFiguren, GlattTeacherFigure, glattSpielerBild, hasGlattTeacher, wechsleGlattSpieler } from './glatt/glattFiguren';
import { stilWahl } from './glatt/stil';
import { istSpielwelt } from '../world/welten';
import { GlattFahrzeug } from './glatt/glattFahrzeuge';
import { createBrunnen, createPixelFussballer, createPixelPassant, ensureFussballTextures, createPixelPlayer, createPixelVehicle, ensurePassantTextures, hasPixelTeacher, pixelArtReady, PixelTeacherFigure, preloadPixelArt, weltOverlay } from './pixelArt/pixelLayer';

/** Gemeinsame Sicht auf Lehrkraftfiguren (Vektor ZH-22 oder Pixel-Art GRAFIK-05). */
interface WorldFigure {
  readonly id: string;
  readonly poseIndex: number;
  readonly gfx: { depth: number; x: number; y: number };
  update(steps: number): void;
}

/** LB-1: Meldungen an den Ladebildschirm. */
export interface LadeMeldung {
  /** Anteil der geladenen Bilder (0 bis 1). */
  readonly bilder: (anteil: number) => void;
  /** Das erste Bild der Welt ist gezeichnet. */
  readonly fertig: () => void;
}

export class GameScene extends Phaser.Scene {
  private hud!: Hud;
  private playerGfx!: Phaser.GameObjects.Graphics | Phaser.GameObjects.Image;
  private vehicleGfx = new Map<string, Phaser.GameObjects.Graphics | Phaser.GameObjects.Image | GlattFahrzeug>();
  /** Verkehrsfahrzeuge (LW-1), gleiche Reihenfolge wie `core.traffic.cars`. */
  private trafficGfx: (Phaser.GameObjects.Graphics | Phaser.GameObjects.Image | GlattFahrzeug)[] = [];
  /** Signalgeber der Ampeln (LW-2), gleiche Reihenfolge wie `core.traffic.signalHeads()`. */
  private signalGfx: SignalHead[] = [];
  /** Fußgänger (LW-3), gleiche Reihenfolge wie `core.pedestrians.people`. */
  private pedestrianGfx: (Phaser.GameObjects.Graphics | Phaser.GameObjects.Image)[] = [];
  /** Fußballer und Ball (LW-5), gleiche Reihenfolge wie `core.football.players`. */
  private footballGfx: (Phaser.GameObjects.Graphics | Phaser.GameObjects.Image)[] = [];
  /** BE-1: Traktor, Furchen und Tiere. */
  private lebenView: LebenView | null = null;
  private seilbahnView: SeilbahnView | null = null;
  private flussView: FlussView | null = null;
  /** IM-1: Karussells, Riesenrad, Windräder, Kräne … */
  private wahrzeichenView: WahrzeichenView | null = null;
  private kulissenView: KulissenView | null = null;
  private achsenburgKulissen: AchsenburgKulissenView | null = null;
  /** BE-4: Personen, Marken und Gegenstände der Begebenheiten. */
  private begebenheitenView: BegebenheitenView | null = null;
  private ballGfx: Phaser.GameObjects.Graphics | null = null;
  /** GRAFIK-05: Pixel-Art des Vertikalschnitts aktiv (nur Zahlenheim, nur wenn Atlas und Weltschicht geladen sind). */
  private pixel = false;
  /** OV-E1: glatter Stil (Vorschlag A) auf der Pixel-Art-Karte; `?stil=pixel` zeigt den bisherigen Pixel-Stil. */
  private glatt = false;
  private brunnen: Phaser.GameObjects.Image | null = null;
  private laufzustand = new Laufzustand();
  /** GRAFIK-06: Rückkehr aus der Weltenauswahl im nächsten Bild. */
  private fortsetzenAusstehend = false;
  private schrittAchse = { x: 0, y: 0 };
  /** Erprobungen (nur über die Testschnittstelle des E2E-Builds, kein Umschalter im Spiel): T-L4/8 und E1/E2. */
  private erprobung: { richtungen: 4 | 8; zoom: 'E1' | 'E2' } = { richtungen: 4, zoom: 'E1' };
  private cameraTarget!: Phaser.GameObjects.Zone;
  /** Chunk-Renderer (nur Karten mit Darstellungsmodell, d. h. WorldSpec v2); sonst Legacy-Darstellung. */
  private chunks: ChunkRenderer | null = null;
  private paused = false;
  /** Betretbare Gebäude (GB-1): Türen und Innenräume. */
  private interiorView: InteriorView | null = null;
  /** Innenraum, auf den die Kamera zuletzt begrenzt wurde (undefined: noch nie gesetzt). */
  private cameraInterior: string | null | undefined = undefined;
  /** Lehrkraftfiguren der Welt (ZH-22); Pose nur aus den Simulationsschritten. */
  private teacherFigures: WorldFigure[] = [];
  /** LK-1: Pfeile über den Lehrkräften (unentdeckt blinkend, gefunden ruhig). */
  private teacherArrows: LehrkraftPfeil[] = [];
  private loop!: FixedStepLoop;
  /** SP-6: Zeichnung gesuchter Gegenstände und ihr letzter Stand. */
  private gegenstandGfx: Phaser.GameObjects.Graphics | null = null;
  /** SM-E2/SM-E3: Abzeichen „Spezialmission bereit“ und Zielmarke in der Welt. */
  private spezialMarken: SpezialMarken | null = null;
  private naviPfeil: NaviPfeil | null = null;
  private naviStand_: NaviStand | null = null;
  private naviSchluessel = '';
  private naviZeit = -1;
  /** BS-E1: Streckenposten-Flaggen, Ringe und Parcours. */
  private belohnungsAnsicht: BelohnungsAnsicht | null = null;
  private gegenstandSchluessel = '';
  /** SP-3: durch Annäherung entdeckbare Orte der Karte. */
  private entdeckbar: OrtPosition[] | null = null;
  private cleanups: (() => void)[] = [];
  private tornDown = true;
  /** Von der Anwendung endgültig beendet (kein späteres create). */
  private beendet = false;
  private miaView: MiaView | null = null;
  /** TU-2: Einführung mit Mia (nur Zahlenheim, neues Spiel). */
  private tutorial: TutorialSteuerung | null = null;

  constructor(
    private readonly core: GameCore,
    private readonly input_: InputState,
    private readonly hudRoot: HTMLElement,
    private readonly missions: MissionController,
    private readonly mapNotice: string | null = null,
    /** SP-1: Fortschritt der Sitzung (Stufenfreischaltung, Entdeckungen). */
    private readonly progress: ProgressStore | null = null,
    /** SP-5/SP-6: Spezialmissionen mit ihren Zielmarken (Minimap, Entdeckerkarte). */
    private readonly spezial: SpezialMotor | null = null,
    /** BS-E1: Belohnungsspiele (Zeitfahren, Parcours). */
    private readonly belohnung: BelohnungsSteuerung | null = null,
    /** ZW-E1: Navi zum Ziel des laufenden Schritts. */
    private readonly navi: Navi | null = null,
    /** TU-2: Einführung am Spielanfang erlaubt (im E2E-Build nur mit `?tutorial=an`). */
    private readonly einfuehrung = false,
    /** LB-1: Fortschritt für den Ladebildschirm. */
    private readonly laden: LadeMeldung | null = null,
  ) {
    super('GameScene');
  }

  get gameCore(): GameCore {
    return this.core;
  }

  /** LK-1: Pfeile über den Lehrkräften (nur lesend; Testschnittstelle). */
  get arrowStates(): { id: string; x: number; y: number; alpha: number; visible: boolean }[] {
    return this.teacherArrows.map((a) => ({ id: a.id, x: a.gfx.x, y: a.gfx.y, alpha: a.gfx.alpha, visible: a.gfx.visible }));
  }

  /** Lehrkraftfiguren (nur lesend; Testschnittstelle): Kennung, Pose, Tiefe und Position. */
  get figureStates(): { id: string; pose: number; depth: number; x: number; y: number }[] {
    return this.teacherFigures.map((f) => ({ id: f.id, pose: f.poseIndex, depth: f.gfx.depth, x: f.gfx.x, y: f.gfx.y }));
  }

  get hudRef(): Hud {
    return this.hud;
  }

  /** FA-1 (E2E): Texturname des Spielerbilds (glatter Stil), sonst null. */
  get spielerTextur(): string | null {
    return this.playerGfx instanceof Phaser.GameObjects.Image ? this.playerGfx.texture.key : null;
  }

  /** TU-2: Einführung am Spielanfang (Testschnittstelle, nur lesend). */
  get tutorialRef(): TutorialSteuerung | null {
    return this.tutorial;
  }

  /** Bisher ausgeführte Simulationsschritte (Spielzeit = Schritte × FIXED_STEP_SECONDS). */
  get simSteps(): number {
    return this.loop?.stepCount ?? 0;
  }

  /** Lädt die Pixel-Art (alle Spielwelten; Testkarten unverändert ohne Ladevorgang). */
  preload(): void {
    if (this.laden) this.load.on(Phaser.Loader.Events.PROGRESS, this.laden.bilder);
    if (istSpielwelt(this.core.map.spec?.id)) preloadPixelArt(this);
  }

  /** Pixel-Art aktiv (Testschnittstelle, nur lesend). */
  get pixelArt(): boolean {
    return this.pixel;
  }

  /** Erprobungen T-L4/8 und E1/E2 einstellen – ausschließlich für Messungen im E2E-Build. */
  setErprobung(e: Partial<{ richtungen: 4 | 8; zoom: 'E1' | 'E2' }>): void {
    this.erprobung = { ...this.erprobung, ...e };
    this.applyZoom();
  }

  get erprobungsStand(): {
    richtungen: 4 | 8; zoom: 'E1' | 'E2'; zoomWert: number;
    puffer: { w: number; h: number }; css: { w: number; h: number }; dpr: number; geraetepixelJeWeltpixel: number;
    /** Vertex-Shader mit highp (null im Canvas-Renderer). */
    pipeline: { name: string; vertexHighp: boolean } | null; renderer: 'webgl' | 'canvas';
  } {
    const c = this.game.canvas, dpr = window.devicePixelRatio || 1, zoomWert = this.cameras.main.zoom;
    const css = { w: c.clientWidth, h: c.clientHeight };
    return { ...this.erprobung, zoomWert, puffer: { w: c.width, h: c.height }, css, dpr, geraetepixelJeWeltpixel: geraetepixelJeWeltpixel(zoomWert, dpr, c.width, css.w),
      pipeline: standardPipelineStand(this.game), renderer: this.game.renderer.type === Phaser.WEBGL ? 'webgl' : 'canvas' };
  }

  /**
   * Endgültiges Beenden durch die Anwendung (AppInstance.destroy). Phaser startet die Szene erst nach dem asynchronen Boot:
   * Wird eine Instanz vorher beendet, darf ein nachgeholtes create() weder HUD noch globale Listener anlegen.
   */
  beenden(): void {
    this.beendet = true;
    this.teardown();
  }

  create(): void {
    if (this.beendet) return;
    // Zustand für (Neu-)Start zurücksetzen; Aufräumen übernimmt teardown() bei SHUTDOWN/DESTROY.
    this.paused = false;
    this.tornDown = false;
    this.vehicleGfx.clear();
    this.loop = new FixedStepLoop(this.core, this.input_);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.teardown, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.teardown, this);

    const map = this.core.map.data;
    const model = this.core.map.renderModel;
    const spielwelt = istSpielwelt(this.core.map.spec?.id);
    // Weltschicht und Brunnen des Vertikalschnitts sind an Koordinaten Zahlenheims gebunden.
    const vertikalschnitt = this.core.map.spec?.id === VERTIKALSCHNITT_KARTE;
    this.pixel = spielwelt && pixelArtReady(this);
    // GRAFIK-05.2: Vertex-Shader mit highp, sonst versetzen Geräte mit echtem mediump (WebKit, Apple-GPUs) Texel um einen
    // Pufferpixel. Nur auf der Pixel-Art-Karte; übrige Karten unverändert.
    this.glatt = this.pixel && stilWahl() === 'glatt';
    if (this.pixel) highpStandardPipeline(this.game);
    if (this.glatt) ensureGlattFiguren(this, this.progress?.state.figur);
    if (model) {
      // O-1 (O-E1): Auf der Pixel-Art-Karte zeichnen die Chunks die ganze Fläche im Pixel-Art-Stil (Laufzeit-Muster,
      // Palette v2), unabhängig davon, ob die Weltschicht des Vertikalschnitts geladen ist.
      const stil = spielwelt ? (this.glatt ? 'glatt' : 'pixel') : 'klassisch';
      this.chunks = new ChunkRenderer(this, model, this.glatt ? GLATT_CHUNKS : {}, this.pixel && !this.glatt && vertikalschnitt ? [weltOverlay(this)] : [], stil, spielwelt && this.core.map.spec ? kulissenMaler(this.core.map.spec.id) ?? stehendeKulissen(this.core.map.spec.id) : null);
    } else {
      // Legacy-Darstellung (v1-Karten, insbesondere die Diedorf-Testfixture): unverändert.
      const world = this.add.graphics();
      drawWorld(world, map);
      world.setDepth(0);
    }

    // Lehrkräfte aus dem Charakterkatalog: individuelle Vektorfiguren (ZH-22); alle übrigen Anbieter (Diedorf-Fixture) unverändert.
    this.teacherFigures = [];
    this.teacherArrows = [];
    for (const p of this.core.providers) {
      const teacher = p.kind === 'teacher' ? getTeacher(p.id) : undefined;
      if (teacher) this.teacherArrows.push(new LehrkraftPfeil(this, p.id, p.x, p.y));
      if (teacher && this.glatt && hasGlattTeacher(p.id)) this.teacherFigures.push(new GlattTeacherFigure(this, p.id, p.x, p.y, TEACHER_FIGURE_DEPTH));
      else if (teacher && this.pixel && hasPixelTeacher(p.id)) this.teacherFigures.push(new PixelTeacherFigure(this, p.id, p.x, p.y, TEACHER_FIGURE_DEPTH));
      else if (teacher) this.teacherFigures.push(new TeacherFigure(this, p.id, teacher.look, p.x, p.y));
      else createProviderGraphic(this, p);
    }
    // FZ-1: Im glatten Stil Fahrzeuge aus Laufzeit-Canvas (stufenlos gedreht), sonst Pixel-Sprites bzw. Platzhalter.
    this.core.vehicles.forEach((v, i) => this.vehicleGfx.set(v.id, this.glatt ? new GlattFahrzeug(this, fahrzeugAnsicht(v.kind, false), i) : this.pixel ? createPixelVehicle(this, i, v.heading, fahrzeugAnsicht(v.kind, false)) : createVehicleGraphic(this, VEHICLE_PARAMS[v.kind])));
    // LW-1, F-1: Verkehrsfahrzeuge je Fahrzeugart.
    this.trafficGfx = (this.core.traffic?.cars ?? []).map((c) => (this.glatt ? new GlattFahrzeug(this, c.kind, c.look) : this.pixel ? createPixelVehicle(this, c.look, c.heading, c.kind) : createVehicleGraphic(this, VEHICLE_PARAMS[c.kind])));
    this.signalGfx = (this.core.traffic?.signalHeads() ?? []).map((h) => new SignalHead(this.add.graphics({ x: Math.round(h.x), y: Math.round(h.y) }), h.dir));
    // LW-3: Fußgänger als umgefärbte Spielfigur (Vorschlag L-E5); ohne Pixel-Art ein schlichter Kreis.
    const passanten = this.pixel && ensurePassantTextures(this);
    const passant = (look: number): Phaser.GameObjects.Image | Phaser.GameObjects.Graphics =>
      this.glatt ? createGlattPassant(this, look) : passanten ? createPixelPassant(this, look) : createPedestrianGraphic(this);
    this.pedestrianGfx = (this.core.pedestrians?.people ?? []).map((p) => nurImAusschnitt(passant(p.look), umkreis(24)));
    this.interiorView = new InteriorView(this, this.core.interiors, this.core.doors, passanten, this.glatt ? (look) => createGlattPassant(this, look) : undefined);
    // LW-5: Fußballspiel; Fußballer in Mannschaftsfarben, Ball als kleiner heller Kreis (programmgesteuert, keine Asset-Datei).
    const fussball = this.pixel && ensureFussballTextures(this);
    this.footballGfx = (this.core.football?.players ?? []).map((q) => nurImAusschnitt(this.glatt ? createGlattFussballer(this, q.team, q.slot) : fussball ? createPixelFussballer(this, q.team, q.slot) : createPedestrianGraphic(this), umkreis(24)));
    this.ballGfx = this.core.football ? createBallGraphic(this) : null;
    // BE-1: Traktor mit Furchen und Tiere am Ortsrand.
    this.wahrzeichenView = spielwelt && this.core.map.spec ? new WahrzeichenView(this, this.core.map.spec) : null;
    this.kulissenView = spielwelt && this.core.map.spec ? new KulissenView(this, this.core.map.spec.id, this.core.leben && (this.glatt || passanten) ? passant : null) : null;
    this.achsenburgKulissen = spielwelt && this.core.map.spec?.id === 'achsenburg' ? new AchsenburgKulissenView(this, 'achsenburg') : null;
    this.seilbahnView = this.core.seilbahn ? new SeilbahnView(this, this.core.seilbahn) : null;
    this.flussView = this.core.fluss && this.core.map.spec ? new FlussView(this, this.core.map.spec, this.core.fluss) : null;
    this.lebenView = this.core.leben && this.core.map.spec ? new LebenView(this, this.core.leben, this.core.map.spec, this.glatt || passanten ? passant : null, this.glatt) : null;
    this.begebenheitenView = this.core.begebenheiten ? new BegebenheitenView(this, this.core.begebenheiten, this.glatt || passanten ? passant : null) : null;
    // TU-2: Mia am Marktbrunnen.
    this.miaView = this.core.mia ? new MiaView(this, this.core.mia, this.glatt ? createGlattMia(this) : passant(22)) : null;
    // LW-7: Marktverkäuferinnen und -verkäufer vor ihren Ständen, mit Blick zur Platzmitte (stehend, keine Laufanimation).
    const marktMitte = this.core.map.spec?.plazas?.find((q) => q.id === 'markt')?.rect;
    for (const { provider: v, look } of this.core.marketVendors) {
      const blick = marktMitte && v.y < marktMitte.y + marktMitte.h / 2 ? Math.PI / 2 : -Math.PI / 2;
      const g = passant(look);
      if (g instanceof Phaser.GameObjects.Image) g.setFrame(passantBild(blick, false, 0, 0));
      g.setPosition(Math.round(v.x), Math.round(v.y));
    }
    // BS-E1: Streckenposten stehen mit Blick zur Straße neben ihrer Zielflagge.
    this.core.belohnungsPosten.forEach((p, i) => {
      const g = passant(11 + i);
      if (g instanceof Phaser.GameObjects.Image) g.setFrame(passantBild(Math.PI / 2, false, 0, 0));
      g.setPosition(Math.round(p.x), Math.round(p.y));
    });
    this.belohnungsAnsicht?.destroy();
    this.belohnungsAnsicht = this.core.belohnungsPosten.length > 0 ? new BelohnungsAnsicht(this, this.core.belohnungsPosten) : null;
    this.playerGfx = this.glatt ? createGlattPlayer(this, this.progress?.state.figur) : this.pixel ? createPixelPlayer(this, this.core.player.facing) : createPlayerGraphic(this);
    // FA-1: Figur ändern (Menü) oder Spielstand laden wechselt das Aussehen der Spielfigur sofort (nur glatter Stil).
    if (this.glatt && this.progress) {
      const progress = this.progress;
      this.cleanups.push(progress.onChange((st) => {
        if (this.playerGfx instanceof Phaser.GameObjects.Image) wechsleGlattSpieler(this, this.playerGfx, st.figur);
      }));
    }
    // OV-3: Im glatten Stil zeichnet der Chunk den Brunnen; die Fahrzeugsprites werden weich gefiltert.
    this.brunnen = this.pixel && !this.glatt && vertikalschnitt ? createBrunnen(this) : null;
    if (this.glatt) this.textures.get(SPRITE_ATLAS_KEY).setFilter(Phaser.Textures.FilterMode.LINEAR);
    this.laufzustand = new Laufzustand();

    const cam = this.cameras.main;
    this.cameraInterior = undefined;
    this.applyCameraBounds();
    // Kein eigener Kamerahintergrund: Die Spielkonfiguration löscht jedes Bild bereits mit derselben Farbe (#2b2f33). Eine
    // zusätzliche Hintergrundfläche wäre eine volle Bildschirmfläche Überzeichnung je Bild ohne sichtbare Wirkung; auf dem
    // Software-WebGL der CI kostete sie rund 17 ms je Bild bei 1366 × 1024 (TESTING.md „Bildkosten“).
    this.applyZoom();
    const onResize = (): void => this.applyZoom();
    this.scale.on('resize', onResize);
    this.cleanups.push(() => this.scale.off('resize', onResize));
    this.cleanups.push(() => this.cameras.main.off(Phaser.Cameras.Scene2D.Events.FOLLOW_UPDATE, this.rasteE2, this));

    // ST-1: Chunks nach der Rückkehr eines verlorenen WebGL-Kontexts neu zeichnen (die übrigen Texturen stellt Phaser her).
    const renderer = this.game.renderer;
    if (renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer) {
      const neu = (): void => this.chunks?.neuZeichnen();
      renderer.on(Phaser.Renderer.Events.RESTORE_WEBGL, neu);
      this.cleanups.push(() => renderer.off(Phaser.Renderer.Events.RESTORE_WEBGL, neu));
    }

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
    }, this.progress, this.spezial, this.belohnung);
    this.gegenstandGfx = this.add.graphics().setDepth(TEACHER_FIGURE_DEPTH);
    this.spezialMarken?.destroy();
    this.spezialMarken = this.spezial ? new SpezialMarken(this, this.core.providers.filter((p) => p.kind === 'teacher')) : null;
    this.naviPfeil?.destroy();
    this.naviPfeil = this.spezial && this.navi ? new NaviPfeil(this) : null;
    this.naviStand_ = null;
    this.naviSchluessel = '';
    this.gegenstandSchluessel = '';
    this.hud.showNotice(this.mapNotice);
    this.tutorial?.destroy();
    this.tutorial = new TutorialSteuerung(this.hudRoot, this.hud, this.core, this.missions, this.progress, {
      touch: detectTouchDevice(),
      erlaubt: this.einfuehrung,
      weg: (von, nach) => this.navi?.weg(von, nach) ?? [],
      aufBildschirm: (x, y) => {
        const v = cam.worldView;
        return { x: (x - v.x) * cam.zoom, y: (y - v.y) * cam.zoom };
      },
    });
    this.syncGraphics();
    if (this.laden) this.game.events.once(Phaser.Core.Events.POST_RENDER, this.laden.fertig);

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
    this.tutorial?.destroy();
    this.tutorial = null;
    this.chunks?.destroy();
    this.chunks = null;
    this.interiorView?.destroy();
    this.interiorView = null;
    this.spezialMarken?.destroy();
    this.spezialMarken = null;
    this.naviPfeil?.destroy();
    this.naviPfeil = null;
    this.belohnungsAnsicht?.destroy();
    this.belohnungsAnsicht = null;
    this.events.off(Phaser.Scenes.Events.SHUTDOWN, this.teardown, this);
    this.events.off(Phaser.Scenes.Events.DESTROY, this.teardown, this);
  }

  /**
   * Kamerabegrenzung: im Freien die Karte, im Innenraum (GB-1) der Raum mit Rand. Beim Wechsel springt die Kamera ohne
   * Nachlauf auf die Spielfigur. Ist der Raum kleiner als der Ausschnitt, zentriert Phaser ihn.
   */
  private applyCameraBounds(): void {
    const interior = this.core.currentInterior;
    const id = interior?.id ?? null;
    if (id === this.cameraInterior) return;
    const first = this.cameraInterior === undefined;
    this.cameraInterior = id;
    const cam = this.cameras.main;
    if (interior) {
      const b = interior.bounds;
      const m = 48;
      cam.setBounds(b.x - m, b.y - m, b.w + 2 * m, b.h + 2 * m);
    } else {
      const map = this.core.map.data;
      const t = map.borderThickness;
      cam.setBounds(-t, -t, map.width + 2 * t, map.height + 2 * t);
    }
    if (!first) {
      const target = this.core.getCameraTarget();
      this.cameraTarget.setPosition(target.x, target.y);
      cam.centerOn(target.x, target.y);
    }
  }

  /** Aktueller Innenraum für die Testschnittstelle (null im Freien). */
  get innenraum(): string | null {
    return this.core.interiorId;
  }

  /** Fester Zoom je Bildschirmhöhe; vom Spieler nicht veränderbar. */
  private applyZoom(): void {
    // E1 (Standard): Viertelstufen wie bisher (aus der Spielhöhe in CSS-Pixeln). E2 nur in der Erprobung: ganze Zahl
    // Pufferpixel je Weltpixel, gemessen an der Höhe des tatsächlichen Canvas-Zeichenpuffers.
    const e2 = this.erprobung.zoom === 'E2';
    const cam = this.cameras.main;
    cam.setZoom(e2 ? computeIntegerZoom(this.game.canvas.height) : computeZoom(this.scale.height));
    // E2 im Canvas-Renderer: Phasers roundPixels vergrößert dort jedes Bild um 0,5 Einheiten (Nahtschutz) und verzerrt so
    // einzelne Weltpixel. Dann übernimmt rasteE2 das Einrasten auf ganze Weltpixel. WebGL und E1 bleiben unverändert.
    cam.roundPixels = !e2 || this.game.renderer.type === Phaser.WEBGL;
    cam.off(Phaser.Cameras.Scene2D.Events.FOLLOW_UPDATE, this.rasteE2, this);
    if (e2) cam.on(Phaser.Cameras.Scene2D.Events.FOLLOW_UPDATE, this.rasteE2, this);
  }

  /** E2: Kameraverschiebung und Kameramatrix auf ganze Weltpixel bzw. ganze Pufferpixel einrasten (nach der Nachführung, vor dem Zeichnen). */
  private rasteE2(cam: Phaser.Cameras.Scene2D.Camera): void {
    cam.scrollX = Math.floor(cam.scrollX);
    cam.scrollY = Math.floor(cam.scrollY);
    // Die Kameramatrix ist in den Phaser-Typen geschützt; bei ungerader Pufferbreite enthält sie halbe Pufferpixel.
    const m = (cam as unknown as { matrix: Phaser.GameObjects.Components.TransformMatrix }).matrix;
    m.e = Math.round(m.e);
    m.f = Math.round(m.f);
  }

  /**
   * GRAFIK-06: Zur Weltenauswahl. Das HUD hat die Pause bereits beibehalten; zusätzlich schläft die Bildschleife, damit
   * während der Auswahl weder simuliert noch gezeichnet wird.
   */
  weltenauswahlBeginnen(): void {
    if (this.tornDown) return;
    this.tutorial?.update(); // TU-2: Sprechblase verbergen, bevor die Bildschleife schläft
    this.game.loop.sleep();
  }

  /** GRAFIK-06: Rückkehr in dieselbe Welt. Die Pause endet erst im ersten Bild nach dem Aufwachen (keine nachgeholte Zeit). */
  weltenauswahlBeenden(): void {
    if (this.tornDown) return;
    this.fortsetzenAusstehend = true;
    this.game.loop.wake();
  }

  /** GRAFIK-06: Bildschleife schläft (Weltenauswahl). */
  get schlaeft(): boolean {
    return !this.game.loop.running;
  }

  override update(time: number): void {
    // Echte Frame-Zeit statt Phaser-Glättung; feste Simulationsschritte für Bildraten-Unabhängigkeit.
    if (this.tornDown) return;
    if (this.fortsetzenAusstehend) {
      // Erst die Zeitbasis im Pausenzustand übernehmen, dann die Pause aufheben: die Schlafdauer wird nicht nachgeholt.
      this.fortsetzenAusstehend = false;
      this.loop.update(time, true);
      this.hud.weltenauswahlBeenden();
    }
    // Bewegungsachse der Simulationsschritte dieses Bilds (Laufanimation, GRAFIK-05.2): vor der Simulation lesen, weil
    // eine dabei ausgelöste Interaktion die Eingaben zurücksetzen kann. Alle Schritte eines Bilds lesen dieselbe Achse.
    const achse = this.input_.getAxis();
    this.loop.update(time, this.paused);
    // Bewusste Interaktion (untere Aktionstaste) öffnet den Dialog; die Welt steht ab sofort (zentrale Pause).
    const interaction = this.core.takeInteraction();
    // Der Interaktionsschritt endet vor der Bewegung (letzter Schritt des Bilds): kein Laufen.
    this.schrittAchse = interaction ? { x: 0, y: 0 } : achse;
    if (interaction) {
      // SP-1: Lehrkraft beim ersten Gespräch dauerhaft (im Fortschritt) entdeckt.
      if (interaction.provider.kind === 'teacher') this.progress?.discoverTeacher(interaction.provider.id);
      // TU-2: In der Einführung antwortet Mia in ihrer Sprechblase statt im Dialog.
      if (interaction.provider.id !== MIA_ID || !this.tutorial?.miaAngesprochen()) this.hud.openDialog(interaction);
    }
    this.begebenheitenMelden();
    if (!this.paused) {
      this.orteEntdecken();
      this.toreBuchen();
    }
    // SP-6: Schrittmotor der Spezialmission (nur bei laufender Welt und ohne offene Aufgabenfolge; Position wie SP-3).
    // SM-E1: auch im Innenraum (Ziele bei Personen oder Fundstellen in Gebäuden).
    if (!this.paused && this.spezial && this.missions.state.status === 'idle') {
      const t = this.core.getCameraTarget();
      this.spezial.update(t.x, t.y);
    }
    this.gegenstaendeZeichnen();
    this.spezialMarkenZeichnen();
    this.belohnungsAnsicht?.update(this.simSteps, this.belohnung?.lauf ?? null, this.belohnung?.eigenerLauf ?? null);
    this.syncGraphics();
    for (const f of this.teacherFigures) f.update(this.simSteps);
    for (const a of this.teacherArrows) a.update(this.simSteps, this.core.discoveredTeacherIds.has(a.id));
    // TG-1: Fußmatten leuchten nur, wenn die Spielfigur zu Fuß draußen in der Nähe ist.
    const draussen = this.core.mode === 'onFoot' && this.core.interiorId === null ? this.core.player : null;
    this.interiorView?.update(this.simSteps, draussen, this.core.gesperrteRaeume);
    this.applyCameraBounds();
    this.chunks?.update(this.chunkView());
    this.hud.update();
    this.tutorial?.update();
  }

  /** SM-E2/SM-E3: Lehrkräfte mit startbarer Spezialmission und genauer Zielpunkt des laufenden Schritts. */
  private spezialMarkenZeichnen(): void {
    const sp = this.spezial;
    if (!this.spezialMarken || !sp) return;
    const bereit = new Set<string>();
    const st = this.progress?.state;
    if (st && !sp.aktiv) {
      for (const p of this.core.providers) {
        if (p.kind !== 'teacher' || !isTeacherId(p.id)) continue;
        // GE-1: nach der Spezialmission auch für die weitere Geschichte.
        const m = sp.dialogAngebot(p.id, st.teachers[p.id].special);
        const erledigt = m?.geschichte ? !!st.geschichten?.includes(m.geschichte) : st.teachers[p.id].special;
        if (m && specialUnlocked(st, p.id) && !erledigt) bereit.add(p.id);
      }
    }
    const stand = this.naviAktualisieren();
    const punkte = [...(sp.zielpunkt ? [sp.zielpunkt] : []), ...(stand?.tueren ?? [])];
    this.spezialMarken.update(this.simSteps, bereit, punkte);
  }

  /** ZW-E1: aktueller Navi-Stand (Testschnittstelle, nur lesend). */
  get naviStand(): NaviStand | null {
    return this.naviStand_;
  }

  /**
   * ZW-E1: Navi neu berechnen – bei neuem Ziel, Raumwechsel oder alle 6 Simulationsschritte – und den Pfeil zeichnen.
   * Während einer Pause (Dialog, Aufgaben, Menü) bleibt der Pfeil verborgen.
   */
  private naviAktualisieren(): NaviStand | null {
    const sp = this.spezial;
    const navi = this.navi;
    if (!sp || !navi) return null;
    // TU-2: Ohne laufende Spezialmission führt das Navi in der Einführung zu Mia bzw. zur ersten Lehrkraft.
    const ziel = sp.naviZiel ?? this.tutorial?.naviZiel ?? null;
    const t = this.core.getCameraTarget();
    const raum = this.core.interiorId;
    const key = `${sp.aktiv?.id ?? '-'}|${sp.schrittIndex}|${ziel ? `${ziel.x},${ziel.y},${ziel.raum ?? ''}` : '-'}|${raum ?? ''}`;
    if (key !== this.naviSchluessel || this.simSteps - this.naviZeit >= 6 || this.simSteps < this.naviZeit) {
      this.naviSchluessel = key;
      this.naviZeit = this.simSteps;
      this.naviStand_ = ziel ? navi.stand(ziel, { x: t.x, y: t.y, raum, karte: this.core.overworldPosition() }, ZIEL_RADIUS) : null;
      this.hud.naviAktualisieren(this.naviStand_);
    }
    const fahrzeug = this.core.activeVehicleId !== null;
    this.naviPfeil?.update(this.simSteps, t, this.paused ? null : (this.naviStand_?.richtung ?? null), fahrzeug);
    return this.naviStand_;
  }

  /** SP-6: gesuchte Gegenstände sichtbar in der Welt (funkelnde Kiste); neu gezeichnet nur bei Änderung. */
  private gegenstaendeZeichnen(): void {
    const g = this.gegenstandGfx;
    if (!g) return;
    const liste = this.spezial?.gegenstaende ?? [];
    const schluessel = liste.map((p) => `${p.x},${p.y}`).join(';');
    if (schluessel === this.gegenstandSchluessel) return;
    this.gegenstandSchluessel = schluessel;
    g.clear();
    for (const p of liste) {
      g.fillStyle(0x23272b, 0.35).fillEllipse(p.x, p.y + 9, 22, 8);
      g.fillStyle(0xc98a3c, 1).fillRect(p.x - 9, p.y - 8, 18, 15);
      g.lineStyle(2, 0x5a3a1c, 1).strokeRect(p.x - 9, p.y - 8, 18, 15);
      g.lineBetween(p.x - 9, p.y - 2, p.x + 9, p.y - 2);
      g.fillStyle(0xfff3a0, 1).fillTriangle(p.x + 10, p.y - 18, p.x + 13, p.y - 12, p.x + 7, p.y - 12);
      g.fillTriangle(p.x + 10, p.y - 6, p.x + 13, p.y - 12, p.x + 7, p.y - 12);
    }
  }

  /** SP-3: Orte im Umkreis der Spielfigur (zu Fuß oder im Fahrzeug) als entdeckt buchen. */
  private gebuchteTore = 0;

  private orteEntdecken(): void {
    if (!this.progress) return;
    this.entdeckbar ??= entdeckbareOrte(this.core.map.spec?.places ?? []);
    if (this.entdeckbar.length === 0 || this.core.interiorId !== null) return;
    const t = this.core.getCameraTarget();
    for (const o of orteInReichweite(this.entdeckbar, this.progress.state.places, t.x, t.y)) this.progress.discoverPlace(o.id);
  }

  /** BE-4: Meldungen der Begebenheiten als Einblendung; erledigte an den Fortschritt (einmalig 20 XP). */
  private begebenheitenMelden(): void {
    for (const m of this.core.begebenheiten?.takeMeldungen() ?? []) {
      const b = m.begebenheit;
      if (m.art === 'start') this.hud.einblenden([{ text: b.titel, zusatz: `Ziel: ${b.ziel.name} · auf der Karte markiert` }]);
      else if (m.art === 'ziel') this.hud.einblenden([{ text: b.amZiel, ...(b.dank ? { zusatz: `Zurück zu ${b.person.name}` } : {}) }]);
      else this.progress?.completeBegebenheit(b.id);
    }
  }

  /** FB-E1: neue Tore der Spielfigur beim Fußballspiel an den Fortschritt melden (Einblendung, einmalig XP). */
  private toreBuchen(): void {
    const f = this.core.football;
    if (!f || !this.progress) return;
    while (this.gebuchteTore < f.spielfigurTore) {
      this.gebuchteTore++;
      this.progress.scoreGoal();
    }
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

  /** Chunk-Rückseiten mit Weltausschnitt (nur lesend; pixelgenaue Prüfung der Poller im E2E-Build). */
  get chunkEintraege(): readonly { canvas: HTMLCanvasElement; box: { x: number; y: number; w: number; h: number } }[] {
    return this.chunks?.eintraege ?? [];
  }

  private syncGraphics(): void {
    const steps = this.simSteps;
    this.core.vehicles.forEach((v, i) => {
      const g = this.vehicleGfx.get(v.id);
      if (!g) return;
      // Pixel-Art: vorgerenderte Richtung (T-V32) statt Drehung; Position und Kollision unverändert aus der Simulation.
      const art = fahrzeugAnsicht(v.kind, v.id === this.core.activeVehicleId);
      if (g instanceof GlattFahrzeug) g.update(Math.round(v.x * 4) / 4, Math.round(v.y * 4) / 4, v.heading, art);
      else if (g instanceof Phaser.GameObjects.Image) g.setPosition(Math.round(v.x), Math.round(v.y)).setFrame(fahrzeugArtBild(art, v.heading, fahrzeugLack(i)));
      else g.setPosition(v.x, v.y).setRotation(v.heading);
    });
    const verkehrSichtbar = !this.core.verkehrRuht;
    this.core.traffic?.cars.forEach((c, i) => {
      const g = this.trafficGfx[i];
      if (!g) return;
      g.setVisible(verkehrSichtbar);
      if (!verkehrSichtbar) return;
      if (g instanceof GlattFahrzeug) g.update(Math.round(c.x * 4) / 4, Math.round(c.y * 4) / 4, c.heading);
      else if (g instanceof Phaser.GameObjects.Image) g.setPosition(Math.round(c.x), Math.round(c.y)).setFrame(fahrzeugArtBild(c.kind, c.heading, fahrzeugLack(c.look)));
      else g.setPosition(c.x, c.y).setRotation(c.heading);
    });
    this.core.traffic?.signalHeads().forEach((h, i) => this.signalGfx[i]?.update(h.color));
    this.core.pedestrians?.people.forEach((q, i) => {
      const g = this.pedestrianGfx[i];
      if (!g) return;
      if (g instanceof Phaser.GameObjects.Image) g.setPosition(Math.round(q.x), Math.round(q.y)).setFrame(passantBild(q.facing, q.moving, q.walked, steps));
      else g.setPosition(q.x, q.y);
    });
    const fb = this.core.football;
    fb?.players.forEach((q, i) => {
      const g = this.footballGfx[i];
      if (!g) return;
      if (g instanceof Phaser.GameObjects.Image) g.setPosition(Math.round(q.x), Math.round(q.y)).setFrame(passantBild(q.facing, q.moving, q.walked, steps));
      else g.setPosition(q.x, q.y);
    });
    if (fb && this.ballGfx) this.ballGfx.setPosition(Math.round(fb.ball.x), Math.round(fb.ball.y));
    this.lebenView?.update(steps, this.chunkView());
    this.seilbahnView?.update();
    this.flussView?.update(steps, this.chunkView());
    this.wahrzeichenView?.update(steps, this.chunkView());
    this.kulissenView?.update(steps, this.chunkView());
    this.achsenburgKulissen?.update(steps, this.chunkView());
    this.miaView?.update(steps);
    this.begebenheitenView?.update(steps, this.core.interiorId === null ? this.core.getCameraTarget() : null);
    const p = this.core.player;
    if (this.playerGfx instanceof Phaser.GameObjects.Image) {
      const bewegt = this.laufzustand.aktualisieren(steps, this.schrittAchse, this.core.mode === 'onFoot');
      const bild = spielerBild(p.facing, bewegt, steps, this.erprobung.richtungen);
      this.playerGfx.setPosition(Math.round(p.x), Math.round(p.y)).setFrame(this.glatt ? glattSpielerBild(bild) : bild);
    } else this.playerGfx.setPosition(p.x, p.y).setRotation(p.facing);
    this.playerGfx.setVisible(this.core.mode === 'onFoot');
    this.brunnen?.setFrame(brunnenBild(steps));
    const target = this.core.getCameraTarget();
    this.cameraTarget.setPosition(target.x, target.y);
  }
}
