import { getTeacher } from '../characters';
import { rechtslinks } from '../rechtliches/links';
import { tonSchalter } from '../ton/bedienung';
import type { ContextAction, GameCore, InteractionRequest } from '../game/core';
import { ActionButton, VirtualJoystick, detectTouchDevice } from '../input/touch';
import { INTERACT_KEYS, isEditableTarget } from '../input/keyboard';
import type { ActionId, InputState } from '../input/InputState';
import { MISSION_ALREADY_RUNNING_MESSAGE, type MissionAcceptedEvent, type MissionController } from '../missions/controller';
import { DEFAULT_MISSION_SIZE, MISSION_SIZES } from '../missions/definitions';
import { XP_REWARD } from '../missions/balancing';
import { abandonMission } from '../missions/state';
import type { MissionRecipe, MissionSize, MissionStage } from '../missions/types';
import { encodeProgress, isTeacherId, specialUnlocked, stageUnlocked, tabSicherungGestoert, type ProgressStore } from '../progress';
import { TaskOverlay } from './taskOverlay/overlay';
import { Minimap } from './minimap';
import { portraitFor } from './portraits';
import { OFL_PRESS_START_2P_URL } from './lizenzen';
import { WELTENAUSWAHL_EREIGNIS } from './weltenauswahl';
import { FIGUR_EREIGNIS, kleidungName } from './figurenauswahl';
import { neuFrei } from '../progress';
import { stilWahl } from '../scenes/glatt/stil';
import { spielNeuBeginnen } from './neuBeginnen';
import { Einblendungen, einblendungenFuer, ereignisseTeilen, SICHERN_HINWEIS, type Einblendung } from './einblendungen';
import { MissionErfolgAnzeige, type MissionErfolg } from './missionErfolg';
import { erstesZielErreicht, weltNeu, WILLKOMMEN, type Willkommen } from '../tutorial/willkommen';
import { begruesstLesen, begruesstSchreiben } from '../tutorial/merker';
import { Missionsziele, zieleVereinen } from '../missions/ziele';
import { Abenteuerbuch } from './abenteuerbuch';
import { Entdeckerkarte } from './entdeckerkarte';
import { missionsArt, type SpezialMeldung, type SpezialMotor, type Spezialmission } from '../missions/spezial';
import type { MissionDefinition } from '../missions/types';
import type { MathTask } from '../math/types';
import type { NaviStand } from '../game/navi';
import type { BuchReiter } from './abenteuerbuch';
import { SPIELE_JE_WELT } from '../belohnung/katalog';
import { istSpielwelt } from '../world/welten';
import { spielVonPosten, zeitText, type BelohnungsSteuerung, type SteuerungsMeldung } from '../belohnung/steuerung';
import { BELOHNUNG_TITEL, MEDAILLE_NAME, medailleVon, type BelohnungsId, type Medaille } from '../progress';
import { VEHICLE_ART_NAME, belohnungZeile } from './belohnungTexte';
import { SYMBOLE, aktionsSymbol, entfernungText, kmh, ortsteilAn, rangStand } from './hudModern';

/** Bezeichnungen der Auftragsgrößen (docs/mathe/MISSIONEN_ZAHLENHEIM.md 2.2; vom Game Director freigegeben, M-F2). */
const SIZE_LABELS: Record<MissionSize, string> = { 3: 'Kurzauftrag', 5: 'Standardauftrag', 10: 'Großauftrag' };

/** P2: So lange nach dem Öffnen eines Gesprächs blättern Tasten nicht weiter; ein gleichzeitiger Druck überspringt den Text sonst. */
export const GESPRAECH_SCHUTZ_MS = 500;
/** P2: So lange ist die Welt zu sehen, bevor die Begrüßung erscheint. */
const WILLKOMMEN_NACH_MS = 400;

/** TU-2: Vorgaben für den ersten Auftrag im Dialog einer Lehrkraft. */
export interface ErsterAuftrag {
  /** Eigene Begrüßung; fehlt = die der Lehrkraft. */
  readonly begruessung?: string;
  readonly titel: string;
  readonly groesse: MissionSize;
}

/** TU-2: Was die Einführung am HUD verändert. */
export interface HudEinfuehrung {
  ersterAuftrag(providerId: string): ErsterAuftrag | null;
  eingabeHinweis(task: MathTask): string | null;
  readonly buchGesperrt: boolean;
}

/** DOM-Overlay: Weltanzeige, Minimap, Menü, Joystick und kontextabhängige Aktionstasten. */
export class Hud {
  readonly minimap: Minimap;
  private readonly joystick: VirtualJoystick;
  private readonly buttons: Record<ActionId, { el: HTMLButtonElement; ctl: ActionButton }>;
  private readonly menu: HTMLElement;
  private readonly dialog: HTMLElement;
  private readonly dialogClose: HTMLButtonElement;
  private readonly dialogAccept: HTMLButtonElement;
  private readonly resumeButton: HTMLButtonElement;
  private readonly menuButton: HTMLButtonElement;
  private lastActionsKey = '';
  /** Beschriftungselemente der Aktionstasten (einmal angelegt, danach nur umbeschriftet). */
  private readonly actionParts = new Map<string, { keyEl: HTMLElement; iconEl: HTMLElement; labelEl: HTMLElement; iconLabel?: string }>();
  /** HUD-1: zuletzt angezeigter XP-Stand (für „+n XP“), aktueller Ortsteil (undefined = noch nie bestimmt), Bannerzeit. */
  private letzteXp = 0;
  /** TU-2: XP-Zuwachs während einer Pause (Aufgaben, Dialog); der Balken füllt sich sichtbar nach der Rückkehr. */
  private rangAusstehend = false;
  /** TU-2: Einführung (erster Auftrag, Eingabezeile, Buch als Geschenk); null = keine Besonderheiten. */
  einfuehrung: HudEinfuehrung | null = null;
  private ortsteil: string | null | undefined = undefined;
  private bannerTimer = 0;
  /** HUD-4: angezeigter Tachowert (−1 = zu Fuß). */
  private tachoWert = -1;
  /** Pause = ein modales Overlay (Menü oder Anbieterdialog) ist offen. Ein gemeinsamer Mechanismus für beide. */
  private paused = false;
  /** GRAFIK-06: Weltenauswahl über der pausierten Welt aktiv. */
  private weltenauswahl = false;
  private activeOverlay: HTMLElement | null = null;
  private dialogProviderId: string | null = null;
  /** Im Dialog gewählte Auftragsgröße (MA-4). */
  private selectedSize: MissionSize = DEFAULT_MISSION_SIZE;
  /** SP-1: angebotene Rezepte je Stufe des offenen Dialogs und gewählte Stufe. */
  private stageOffers = new Map<MissionStage, MissionRecipe>();
  private selectedStage: MissionStage = 1;
  private previousFocus: HTMLElement | null = null;
  private destroyed = false;
  private readonly cleanups: (() => void)[] = [];
  /** SP-3: kurze Einblendungen zu Fortschrittsereignissen. */
  private einblendungen: Einblendungen | null = null;
  /** EA-1: große Erfolgsanimation nach einer abgeschlossenen Mission. */
  private erfolg: MissionErfolgAnzeige | null = null;
  /** P2: Zeilen (Stern, Freischaltung, Rang), die die Erfolgsanzeige gleich übernimmt. */
  private erfolgsZeilen: Einblendung[] = [];
  /** P2: Zeitpunkt, zu dem das offene Overlay geöffnet wurde (Schutzzeit gegen versehentliches Weiterblättern). */
  private overlaySeit = 0;
  /** P2: Begrüßung mit erstem Ziel (Welten 2 bis 4); `willkommenOffen` = Fenster steht noch aus. */
  private willkommen: Willkommen | null = null;
  private willkommenOffen = false;
  private willkommenAb = 0;
  private readonly erstesZiel = new Missionsziele();
  /** Titel des zuletzt geöffneten Auftrags (für die Erfolgsanimation). */
  private auftragTitel = '';
  /** SP-4: Abenteuerbuch (nur mit Fortschritt). */
  private buch: Abenteuerbuch | null = null;
  private karte: Entdeckerkarte | null = null;
  private auftragSchluessel = '';
  /** Das eine Aufgabenoverlay (P2.3.3-B). Der Missionszustand gehört dem MissionController; das Overlay meldet nur Änderungen. */
  private missionOverlay!: TaskOverlay;

  constructor(
    private readonly root: HTMLElement,
    private readonly core: GameCore,
    private readonly input: InputState,
    private readonly missions: MissionController,
    private readonly onPauseChange: (paused: boolean) => void,
    /** SP-1: Fortschritt (Freischaltung der Stufen, Sterne im Dialog). Ohne Angabe: nur Stufe 1 wählbar. */
    private readonly progress: ProgressStore | null = null,
    /** SP-5/SP-6: Spezialmissionen und ihre Zielmarken (S-E7). */
    private readonly spezial: SpezialMotor | null = null,
    /** BS-E1: Belohnungsspiele (Zeitfahren, Parcours). */
    private readonly belohnung: BelohnungsSteuerung | null = null,
  ) {
    const touch = detectTouchDevice();
    root.classList.toggle('touch-mode', touch);
    root.innerHTML = `
      <div class="joystick-zone" data-testid="joystick-zone" aria-hidden="true"></div>
      <div class="hud-links-oben">
        <div class="hud-top-left" data-testid="world-label">
          <div class="world-name${core.map.data.hudTitle ? ' world-name--titel' : ''}">${core.map.data.hudTitle ?? core.map.data.displayName}<span class="ortsteil" data-testid="ortsteil" hidden></span></div>
          ${core.map.data.placeholder && !core.map.data.hudTitle ? '<div class="world-hint">Technischer Prototyp – provisorische Karte</div>' : ''}
          ${progress ? `<div class="rang-anzeige" data-testid="rang-anzeige">
            <span class="rang-abzeichen" data-testid="rang-nummer" aria-hidden="true"></span>
            <span class="rang-spalte">
              <span class="rang-titel" data-testid="rang-titel"></span>
              <span class="rang-balken" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Fortschritt bis zum nächsten Rang"><span class="rang-fuellung"></span></span>
            </span>
            <span class="rang-xp" data-testid="rang-xp"></span>
            <span class="rang-plus" data-testid="rang-plus" aria-hidden="true"></span>
          </div>` : ''}
        </div>
        ${spezial ? `<div class="auftrag-block" data-testid="auftrag-block" hidden>
          <button type="button" class="auftrag-leiste" data-testid="auftrag-leiste" aria-label="Aktueller Auftrag, Karte öffnen">
            <span class="auftrag-kopf" data-testid="auftrag-kopf"></span>
            <span class="auftrag-text" data-testid="auftrag-text"></span>
            <span class="auftrag-hinweis" aria-hidden="true"><span class="auftrag-entfernung" data-testid="auftrag-entfernung"></span><span class="auftrag-karte">Karte öffnen</span></span>
          </button>
          <button type="button" class="auftrag-klappe" data-testid="auftrag-einklappen" aria-expanded="true" aria-label="Auftrag einklappen">‹</button>
        </div>` : ''}
      </div>
      <p class="ortsteil-banner" data-testid="ortsteil-banner" aria-hidden="true" hidden></p>
      <div class="tacho" data-testid="tacho" aria-hidden="true" hidden><span class="tacho-wert" data-testid="tacho-wert">0</span><span class="tacho-einheit">km/h</span></div>
      ${belohnung ? '<div class="belohnung-anzeige" data-testid="belohnung-anzeige" role="timer" aria-live="off" hidden><p class="belohnung-titel" data-testid="belohnung-titel"></p><p class="belohnung-stand" data-testid="belohnung-stand"></p></div>' : ''}
      <div class="hud-top-right">
        <canvas class="minimap" data-testid="minimap" aria-label="Minimap"></canvas>
        <div class="hud-knoepfe">
          <button type="button" class="menu-button" data-testid="menu-button" aria-label="Menü (Esc)" title="Menü (Esc)">${SYMBOLE.menue}<span class="knopf-text">Menü</span><span class="knopf-taste" aria-hidden="true">Esc</span></button>
          ${progress ? `<button type="button" class="menu-button buch-button" data-testid="buch-button" aria-label="Abenteuerbuch öffnen (Taste P)" title="Abenteuerbuch (P)">${SYMBOLE.buch}<span class="knopf-text">Buch</span><span class="knopf-taste" aria-hidden="true">P</span></button>` : ''}
        </div>
      </div>
      <div class="hud-bottom-left">
        <div class="joystick-base" data-testid="joystick" role="group" aria-label="Joystick">
          <div class="joystick-knob"></div>
        </div>
      </div>
      <div class="hud-bottom-right">
        <button type="button" class="action-button" data-testid="action3" data-slot="action3" tabindex="-1" hidden></button>
        <button type="button" class="action-button" data-testid="action2" data-slot="action2" tabindex="-1" hidden></button>
        <button type="button" class="action-button" data-testid="action1" data-slot="action1" tabindex="-1" hidden></button>
      </div>
      <div class="menu-overlay dialog-overlay" data-testid="dialog" hidden>
        <div class="menu-panel dialog-panel" role="dialog" aria-modal="true" aria-labelledby="dialog-title" aria-describedby="dialog-greeting">
          <div class="dialog-head">
            <h2 id="dialog-title" data-testid="dialog-title"></h2>
          </div>
          <p class="dialog-new" data-testid="dialog-discovery" hidden>Neu entdeckt!</p>
          <p id="dialog-greeting" data-testid="dialog-greeting"></p>
          <div class="dialog-offer">
            <h3 data-testid="dialog-offer-title"></h3>
            <p data-testid="dialog-offer-text"></p>
            <p data-testid="dialog-offer-count"></p>
            <div class="dialog-stages" role="radiogroup" aria-label="Stufe des Auftrags" data-testid="dialog-stages" hidden></div>
            <p class="dialog-stage-hint" data-testid="dialog-stage-hint" hidden></p>
            <div class="dialog-sizes" role="radiogroup" aria-label="Größe des Auftrags" data-testid="dialog-sizes"></div>
          </div>
          <section class="dialog-spezial" data-testid="dialog-spezial" aria-labelledby="dialog-spezial-titel" hidden>
            <h3 id="dialog-spezial-titel" data-testid="dialog-spezial-titel"></h3>
            <p data-testid="dialog-spezial-text"></p>
            <button type="button" class="menu-resume" data-testid="dialog-spezial-start" hidden>Spezialmission starten</button>
            <button type="button" class="menu-resume" data-testid="dialog-spezial-abbrechen" hidden>Spezialmission abbrechen</button>
          </section>
          ${belohnung ? `<section class="dialog-belohnung" data-testid="dialog-belohnung" aria-labelledby="dialog-belohnung-titel" hidden>
            <h3 id="dialog-belohnung-titel" data-testid="dialog-belohnung-titel"></h3>
            <ul class="dialog-belohnung-info" data-testid="dialog-belohnung-info"></ul>
            <p data-testid="dialog-belohnung-text"></p>
            <button type="button" class="menu-resume" data-testid="dialog-belohnung-start" hidden>Starten</button>
          </section>` : ''}
          <div class="dialog-aktionen">
            <p class="dialog-status" data-testid="dialog-status" role="status"></p>
            <button type="button" class="menu-resume dialog-accept" data-testid="dialog-accept">Annehmen</button>
            <button type="button" class="menu-resume dialog-close" data-testid="dialog-close">Schließen</button>
          </div>
        </div>
      </div>
      ${core.begruessung ? `<div class="menu-overlay dialog-overlay" data-testid="willkommen" hidden>
        <div class="menu-panel dialog-panel" role="dialog" aria-modal="true" aria-labelledby="willkommen-titel" aria-describedby="willkommen-text">
          <h2 id="willkommen-titel" data-testid="willkommen-titel"></h2>
          <p id="willkommen-text" data-testid="willkommen-text"></p>
          <button type="button" class="menu-resume" data-testid="willkommen-los">Los geht’s</button>
        </div>
      </div>` : ''}
      ${spezial ? `<div class="menu-overlay dialog-overlay" data-testid="spezial-gespraech" hidden>
        <div class="menu-panel dialog-panel" role="dialog" aria-modal="true" aria-labelledby="spezial-gespraech-sprecher" aria-describedby="spezial-gespraech-text">
          <div class="dialog-head">
            <h2 id="spezial-gespraech-sprecher" data-testid="spezial-gespraech-sprecher"></h2>
          </div>
          <p class="spezial-gespraech-mission" data-testid="spezial-gespraech-mission"></p>
          <p id="spezial-gespraech-text" data-testid="spezial-gespraech-text"></p>
          <button type="button" class="menu-resume" data-testid="spezial-gespraech-weiter">Weiter</button>
        </div>
      </div>` : ''}
      <div class="menu-overlay" data-testid="menu" hidden>
        <div class="menu-panel" role="dialog" aria-modal="true" aria-labelledby="menu-title" aria-describedby="menu-desc">
          <h2 id="menu-title">Menü</h2>
          <p id="menu-desc">Dein Fortschritt bleibt nur mit deinem Spielstandscode erhalten. Sichere ihn, bevor du aufhörst.</p>
          <p class="menu-unsaved" data-testid="menu-unsaved" hidden>Du hast neuen Fortschritt, der noch nicht gesichert ist.</p>
          <button type="button" class="menu-resume" data-testid="menu-resume">Weiterspielen</button>
          <button type="button" class="menu-resume menu-save" data-testid="menu-save">Spielstand sichern</button>
          <section class="save-panel" data-testid="save-panel" aria-labelledby="save-title" hidden>
            <h3 id="save-title">Dein Spielstandscode</h3>
            <p class="save-code" data-testid="save-code"></p>
            <button type="button" class="menu-resume save-copy" data-testid="save-copy">Code kopieren</button>
            <button type="button" class="menu-resume save-notiert" data-testid="save-notiert">Ich habe den Code notiert</button>
            <p class="save-status" data-testid="save-status" role="status"></p>
            <p class="save-hint">Schreib dir den Code auf oder mach ein Foto davon, aber ohne deinen Namen. Auf dem Startbildschirm lädst du ihn mit „Spielstand laden“.</p>
          </section>
          ${progress && stilWahl() === 'glatt' ? '<button type="button" class="menu-resume menu-figur" data-testid="menu-figur">Figur ändern</button>' : ''}
          <button type="button" class="menu-resume menu-worlds" data-testid="menu-worlds">Zur Weltenauswahl</button>
          ${tonSchalter('menu', 'menu-resume menu-zweit')}
          ${belohnung ? `<section class="menu-spezial" data-testid="menu-belohnung" aria-labelledby="menu-belohnung-titel" hidden>
            <h3 id="menu-belohnung-titel" data-testid="menu-belohnung-titel"></h3>
            <button type="button" class="menu-resume" data-testid="menu-belohnung-abbrechen">Abbrechen</button>
          </section>` : ''}
          <section class="menu-spezial" data-testid="menu-spezial" aria-labelledby="menu-spezial-titel" hidden>
            <h3 id="menu-spezial-titel" data-testid="menu-spezial-titel"></h3>
            <p data-testid="menu-spezial-schritt"></p>
            <p data-testid="menu-spezial-hinweis">Beim Wechsel in eine andere Welt oder beim Neuladen beginnt sie von vorn.</p>
            <button type="button" class="menu-resume" data-testid="menu-spezial-abbrechen">Spezialmission abbrechen</button>
          </section>
          ${core.map.data.hudTitle && core.map.data.placeholder ? `<p class="menu-world" data-testid="menu-world">Karte: ${core.map.data.displayName} – provisorische Karte</p>` : ''}
          ${touch ? '<p class="menu-controls" data-testid="menu-controls-touch">Steuerung mit dem Finger: Leg den Daumen links unten auf und zieh, um zu laufen oder zu lenken. Rechts unten erscheinen die Tasten zum Sprechen, Einsteigen, Fahren und Bremsen. Tippe oben rechts auf die kleine Karte, um sie groß zu sehen.</p>' : ''}
          <p class="menu-controls" data-testid="menu-controls">Steuerung mit der Tastatur: WASD oder Pfeiltasten laufen · L: Sprechen, Einsteigen, Aussteigen (im Stillstand) · Im Fahrzeug: W Gas, S Bremsen (weiter gehalten rückwärts), A/D lenken, K Bremsen · O: Karte · P: Buch · Esc oder I: Menü. Mit den Pfeiltasten gehen auch E statt L, Leertaste statt K, M statt O und B statt P.</p>
          <p class="menu-licence">Titelschrift „Press Start 2P“ © 2012 The Press Start 2P Project Authors, SIL Open Font License 1.1 (<a href="${OFL_PRESS_START_2P_URL}" target="_blank" rel="noopener" data-testid="menu-licence-link">Lizenztext</a>).</p>
          ${rechtslinks('menu')}
          ${progress ? `<section class="menu-neu" data-testid="menu-neu" aria-label="Neu beginnen">
            <button type="button" class="menu-resume menu-neu-knopf" data-testid="menu-neu-beginnen" aria-expanded="false" aria-controls="menu-neu-frage">Neu beginnen</button>
            <div class="menu-neu-frage" id="menu-neu-frage" data-testid="menu-neu-frage" role="group" aria-labelledby="menu-neu-titel" hidden>
              <h3 id="menu-neu-titel">Wirklich von vorne beginnen?</h3>
              <p>Dein ganzer Fortschritt wird gelöscht: XP, Rang, Sterne, Entdeckungen, Abenteuerbuch und Medaillen. Willst du ihn behalten, notiere vorher deinen Spielstandscode.</p>
              <p class="menu-neu-warnung" data-testid="menu-neu-ungesichert" hidden>Achtung: Du hast Fortschritt, der noch nicht gesichert ist.</p>
              <p class="save-code" data-testid="menu-neu-code"></p>
              <button type="button" class="menu-resume menu-neu-kopieren" data-testid="menu-neu-kopieren">Code kopieren</button>
              <p class="save-status" data-testid="menu-neu-status" role="status"></p>
              <button type="button" class="menu-resume menu-neu-abbrechen" data-testid="menu-neu-abbrechen">Abbrechen</button>
              <button type="button" class="menu-resume menu-neu-ja" data-testid="menu-neu-ja">Ja, alles löschen</button>
            </div>
          </section>` : ''}
        </div>
      </div>`;

    // Pause und Eingabesperre bleiben Sache dieses HUD (ein Mechanismus); Abbruch/Rückkehr geben sie über closeOverlay() frei.
    this.missionOverlay = new TaskOverlay({
      parent: root,
      onStateChange: (state) => this.missions.update(state),
      onAbandoned: () => this.returnToWorld(),
      onReturnToWorld: () => this.returnToWorld(),
      eingabeHinweis: (task) => this.einfuehrung?.eingabeHinweis(task) ?? null,
    });

    const q = <T extends HTMLElement>(sel: string): T => {
      const el = root.querySelector<T>(sel);
      if (!el) throw new Error(`HUD-Element fehlt: ${sel}`);
      return el;
    };

    // BE-4: Zielmarken der Spezialmission und der Begebenheiten gemeinsam.
    const ziele = spezial || core.begebenheiten || core.begruessung ? zieleVereinen(spezial?.ziele, core.begebenheiten?.ziele, core.begruessung ? this.erstesZiel : null) : null;
    this.minimap = new Minimap(q<HTMLCanvasElement>('.minimap'), core, ziele);
    this.joystick = new VirtualJoystick(q('.joystick-base'), q('.joystick-knob'), input, q('.joystick-zone'));
    const b1 = q<HTMLButtonElement>('[data-slot="action1"]');
    const b2 = q<HTMLButtonElement>('[data-slot="action2"]');
    const b3 = q<HTMLButtonElement>('[data-slot="action3"]');
    this.buttons = {
      action1: { el: b1, ctl: new ActionButton(b1, 'action1', input) },
      action2: { el: b2, ctl: new ActionButton(b2, 'action2', input) },
      action3: { el: b3, ctl: new ActionButton(b3, 'action3', input) },
    };
    this.menu = q('[data-testid="menu"]');
    this.menuButton = q<HTMLButtonElement>('[data-testid="menu-button"]');
    this.dialog = q('[data-testid="dialog"]');
    this.dialogClose = q<HTMLButtonElement>('[data-testid="dialog-close"]');
    this.dialogAccept = q<HTMLButtonElement>('[data-testid="dialog-accept"]');
    this.resumeButton = q<HTMLButtonElement>('[data-testid="menu-resume"]');

    this.listen(this.menuButton, 'click', () => this.setPaused(true));
    this.listen(this.resumeButton, 'click', () => this.setPaused(false));
    this.listen(q<HTMLButtonElement>('[data-testid="menu-worlds"]'), 'click', () => this.zurWeltenauswahl());
    this.listen(q<HTMLButtonElement>('[data-testid="menu-save"]'), 'click', () => this.showSaveCode());
    const figurKnopf = this.root.querySelector<HTMLButtonElement>('[data-testid="menu-figur"]');
    // FA-1: Figur ändern; die Auswahl liegt über dem Menü, das Spiel bleibt pausiert.
    if (figurKnopf) this.listen(figurKnopf, 'click', () => this.root.dispatchEvent(new CustomEvent(FIGUR_EREIGNIS, { bubbles: true })));
    this.listen(q<HTMLButtonElement>('[data-testid="save-copy"]'), 'click', () => void this.copySaveCode());
    this.listen(q<HTMLButtonElement>('[data-testid="save-notiert"]'), 'click', () => this.saveCodeNotiert());
    if (this.progress) {
      // NB-1: Neu beginnen mit Sicherheitsabfrage (zwei Tipps, Code zum Notieren sichtbar).
      const store = this.progress;
      this.listen(q<HTMLButtonElement>('[data-testid="menu-neu-beginnen"]'), 'click', () => this.neuBeginnenFragen(true));
      this.listen(q<HTMLButtonElement>('[data-testid="menu-neu-abbrechen"]'), 'click', () => this.neuBeginnenFragen(false));
      this.listen(q<HTMLButtonElement>('[data-testid="menu-neu-kopieren"]'), 'click', () =>
        void this.copyCode(q('[data-testid="menu-neu-code"]'), q('[data-testid="menu-neu-status"]'), 'Kopieren ist hier nicht möglich. Der Code ist markiert: Schreib ihn ab oder mach ein Foto.'),
      );
      this.listen(q<HTMLButtonElement>('[data-testid="menu-neu-ja"]'), 'click', () => {
        if (this.activeOverlay !== this.menu) return;
        spielNeuBeginnen(store);
      });
    }
    if (this.progress) {
      // HUD-1: Rang und XP im Statusblock; HUD-2: Tippen auf die Minimap öffnet die Karte im Abenteuerbuch.
      this.rangAktualisieren(false);
      this.cleanups.push(this.progress.onChange(() => this.rangAktualisieren(true)));
      const mm = q<HTMLCanvasElement>('.minimap');
      mm.classList.add('minimap--tippbar');
      mm.setAttribute('aria-label', 'Minimap – Tippen (oder Taste O) öffnet die Karte');
      mm.title = 'Karte (O)';
      this.listen(mm, 'click', () => {
        if (!this.paused && !this.missionOverlay.isOpen) this.openBook('karte');
      });
      const update = (): void => this.updateUnsavedHint();
      this.cleanups.push(this.progress.onChange(update), this.progress.onSaved(update));
      // SV-E2: Ändert sich der Fortschritt bei offenem Menü (Figur ändern), zeigen beide Bereiche sofort den neuen Code.
      this.cleanups.push(this.progress.onChange(() => this.offeneCodesErneuern()));
      const einblendungen = new Einblendungen(root);
      this.einblendungen = einblendungen;
      const orte = new Map((core.map.spec?.places ?? []).map((p) => [p.id, p.name]));
      this.karte = new Entdeckerkarte(core, ziele);
      this.buch = new Abenteuerbuch(root, orte, () => this.closeBook(), this.karte);
      const buchKnopf = q<HTMLButtonElement>('[data-testid="buch-button"]');
      this.listen(buchKnopf, 'click', () => this.openBook());
      this.cleanups.push(() => this.buch?.destroy());
      const weltId = core.map.spec?.id;
      let kleidungStand = this.progress.state;
      this.cleanups.push(
        this.progress.onChange((s, events) => {
          const texte = (e: typeof events): Einblendung[] => einblendungenFuer(e, (id) => orte.get(id) ?? id, istSpielwelt(weltId) ? SPIELE_JE_WELT[weltId] : []);
          const { erfolg: fuerErfolg, rest } = ereignisseTeilen(events);
          einblendungen.zeigen(texte(rest));
          // P2 (E3): Der Abschluss meldet sich im selben Ablauf direkt danach (`erfolgZeigen`); sonst werden es Einblendungen.
          if (fuerErfolg.length) {
            this.erfolgsZeilen.push(...texte(fuerErfolg));
            queueMicrotask(() => {
              if (!this.destroyed) einblendungen.zeigen(this.erfolgsZeilen.splice(0));
            });
          }
          // KS-1: freigespielte Kleidung; nicht beim Laden eines Codes (ohne Ereignisse) und nur, wo die Figur wählbar ist.
          if (events.length > 0 && stilWahl() === 'glatt') einblendungen.zeigen(neuFrei(kleidungStand, s).map((b) => ({ text: `Neu für deine Figur: ${kleidungName(b)}`, zusatz: 'Im Menü unter „Figur ändern“' })));
          kleidungStand = s;
        }),
        () => einblendungen.destroy(),
      );
      // EA-1: Aufträge melden den Abschluss noch in der Ergebnisübersicht; die Animation startet nach „Weiterspielen“.
      // Schritte einer Spezialmission und Zugangsrätsel zählen nicht (Spezialmission: siehe spezialMeldung).
      const erfolg = new MissionErfolgAnzeige(root, () => this.einblendungenSperren(), (zeilen) => einblendungen.vorziehen(zeilen));
      this.erfolg = erfolg;
      this.cleanups.push(
        this.missions.onCompleted((e) => {
          if (!e.mission.zweck) this.erfolgZeigen({ titel: this.auftragTitel, xp: e.evaluation.xp });
        }),
        () => erfolg.destroy(),
      );
      this.willkommenVorbereiten(this.progress);
    }
    this.listen(this.dialogClose, 'click', () => this.closeDialog());
    // SP-6: Spezialmissionen – Start und Abbruch im Dialog der Lehrkraft und im Menü, Meldungen als Einblendung.
    if (this.spezial) {
      const sp = this.spezial;
      this.listen(q('[data-testid="dialog-spezial-start"]'), 'click', () => {
        const id = this.dialogProviderId;
        const m = id ? this.spezialAngebot(id) : null;
        if (!m || sp.aktiv || this.missions.state.status !== 'idle') return;
        this.closeDialog();
        sp.starten(m);
      });
      this.listen(q('[data-testid="dialog-spezial-abbrechen"]'), 'click', () => {
        sp.abbrechen();
        this.closeDialog();
      });
      this.listen(q('[data-testid="menu-spezial-abbrechen"]'), 'click', () => {
        sp.abbrechen();
        this.setPaused(false);
      });
      this.listen(q('[data-testid="spezial-gespraech-weiter"]'), 'click', () => this.gespraechWeiter());
      // ZW-E1: Auftragsleiste öffnet das Abenteuerbuch auf der Karte (mit Route und Zielmarke).
      this.listen(q('[data-testid="auftrag-leiste"]'), 'click', () => this.openBook('karte'));
      // HUD-5: Auftrag einklappen (nur Kopfzeile) und wieder aufklappen.
      const klappe = q<HTMLButtonElement>('[data-testid="auftrag-einklappen"]');
      this.listen(klappe, 'click', () => {
        const block = q('[data-testid="auftrag-block"]');
        const zu = !block.classList.contains('eingeklappt');
        block.classList.toggle('eingeklappt', zu);
        klappe.setAttribute('aria-expanded', String(!zu));
        klappe.setAttribute('aria-label', zu ? 'Auftrag aufklappen' : 'Auftrag einklappen');
        klappe.textContent = zu ? '›' : '‹';
      });
      this.cleanups.push(sp.onMeldung((m) => this.spezialMeldung(m)));
    }
    // BS-E1: Belohnungsspiele – Start im Dialog des Streckenpostens, Abbruch im Menü, Meldungen als Einblendung.
    if (this.belohnung) {
      const bl = this.belohnung;
      this.listen(q('[data-testid="dialog-belohnung-start"]'), 'click', () => {
        const spiel = this.dialogProviderId ? spielVonPosten(this.dialogProviderId) : null;
        if (!spiel || !bl.startbar(spiel.id).ok) return;
        this.closeDialog();
        bl.starten(spiel.id);
      });
      this.listen(q('[data-testid="menu-belohnung-abbrechen"]'), 'click', () => {
        bl.abbrechen();
        this.setPaused(false);
      });
      this.cleanups.push(bl.onMeldung((m) => this.belohnungMeldung(m)));
    }
    this.listen(this.dialogAccept, 'click', () => this.acceptOffer());
    // Gehaltenes Enter/Leertaste ist keine neue Betätigung: Wiederholungsimpulse aktivieren keine Schaltfläche.
    // Sonst würde nach dem Schließen eines Overlays die Schaltfläche mit zurückgegebenem Fokus ausgelöst (R01).
    this.listen(window, 'keydown', (e) => {
      const ke = e as KeyboardEvent;
      // P2: Ebenso wenig gelten sie kurz nach dem Öffnen eines Gesprächs, das von selbst erscheint (Leertaste bremst auch).
      const zuFrueh = (this.isGespraechOpen || this.isWillkommenOpen) && this.schutzzeitLaeuft;
      if ((ke.repeat || zuFrueh) && (ke.code === 'Enter' || ke.code === 'NumpadEnter' || ke.code === 'Space') && ke.target instanceof Node && root.contains(ke.target)) {
        ke.preventDefault();
        ke.stopImmediatePropagation();
      }
    }, true);
    this.listen(window, 'keydown', (e) => {
      const ke = e as KeyboardEvent;
      // Während der Weltenauswahl gehört die Tastatur dem Startbildschirm (kein Esc, keine Fokusfalle des HUD).
      if (this.weltenauswahl) return;
      // TB-E1: In Eingabefeldern und mit Systemkürzeln (Strg/Cmd/Alt) lösen Buchstaben keine Spielaktion aus.
      const buchstabe = !ke.repeat && !this.missionOverlay.isOpen && !isEditableTarget(ke.target) && !ke.ctrlKey && !ke.metaKey && !ke.altKey;
      // TB-E7: P (oder B) öffnet und schließt das Buch.
      if ((ke.code === 'KeyP' || ke.code === 'KeyB') && buchstabe) {
        if (this.buch && this.activeOverlay === this.buch.root) this.closeBook();
        else if (!this.paused) this.openBook();
      }
      // TB-E7: O (oder M) öffnet das Abenteuerbuch direkt auf der Karte; ein zweiter Druck (oder Esc/P) schließt es wieder.
      else if ((ke.code === 'KeyO' || ke.code === 'KeyM') && buchstabe && this.buch) {
        if (this.activeOverlay === this.buch.root) this.closeBook();
        else if (!this.paused) this.openBook('karte');
      }
      // TB-E7: Die Aktionstaste blättert weiter: im Zwischendialog einer Spezialmission und bei Personen, die nur etwas erzählen.
      // Steht im Dialog etwas zur Wahl, wirkt sie nicht, damit niemand versehentlich annimmt oder abbricht. Das Ereignis endet hier,
      // sonst spräche dieselbe Betätigung die Person gleich noch einmal an.
      else if (INTERACT_KEYS.includes(ke.code) && buchstabe && (this.isGespraechOpen || this.isWillkommenOpen || this.dialogOhneWahl)) {
        ke.preventDefault();
        ke.stopImmediatePropagation();
        if (this.schutzzeitLaeuft) return;
        if (this.isWillkommenOpen) this.closeOverlay();
        else if (this.isGespraechOpen) this.gespraechWeiter();
        else this.closeDialog();
      }
      // TB-E7: I wie Esc für das Menü (Esc beendet in manchen Browsern das Vollbild).
      else if (ke.code === 'KeyI' && buchstabe && (!this.paused || this.activeOverlay === this.menu)) this.setPaused(!this.paused);
      else if (ke.code === 'Escape' && !ke.repeat && !this.missionOverlay.isOpen) {
        if (this.isGespraechOpen) this.gespraechWeiter();
        else if (this.dialogProviderId !== null) this.closeDialog();
        else this.setPaused(!this.paused);
      }
      else if (ke.code === 'Tab' && this.paused) this.trapTab(ke);
    });
    this.listen(window, 'resize', () => this.minimap.resize());
  }

  /** P2: Begrüßung und erstes Ziel nur bei leerem Fortschritt der Welt; nach Neuladen im selben Tab bleibt nur das Ziel. */
  private willkommenVorbereiten(progress: ProgressStore): void {
    const welt = this.core.begruessung;
    const w = welt ? WILLKOMMEN[welt] : undefined;
    const p = this.core.providers.find((q) => q.id === w?.lehrkraft);
    if (!welt || !w || !p) return;
    const begruesst = begruesstLesen().has(welt);
    if (erstesZielErreicht(progress.state, welt) || !(begruesst || weltNeu(progress.state, welt))) return;
    this.willkommen = w;
    this.willkommenOffen = !begruesst;
    this.erstesZiel.setzen([{ id: 'erstes-ziel', art: 'erkunden', x: p.x, y: p.y, titel: p.displayName }]);
    const el = (id: string): HTMLElement => this.root.querySelector<HTMLElement>(`[data-testid="${id}"]`)!;
    el('willkommen-titel').textContent = w.titel;
    el('willkommen-text').textContent = w.text;
    this.listen(el('willkommen-los'), 'click', () => {
      if (this.isWillkommenOpen) this.closeOverlay();
    });
    this.cleanups.push(
      progress.onChange((s) => {
        if (!this.willkommen || !erstesZielErreicht(s, welt)) return;
        this.willkommen = null;
        this.erstesZiel.leeren();
      }),
    );
  }

  /** P2: Die Begrüßung öffnet sich, sobald die Welt kurz gelaufen ist. */
  private willkommenZeigen(): void {
    if (!this.willkommenOffen || this.paused || this.weltenauswahl) return;
    this.willkommenAb ||= performance.now() + WILLKOMMEN_NACH_MS;
    if (performance.now() < this.willkommenAb) return;
    this.willkommenOffen = false;
    begruesstSchreiben(this.core.begruessung!);
    this.openOverlay(this.root.querySelector<HTMLElement>('[data-testid="willkommen"]')!, this.root.querySelector<HTMLElement>('[data-testid="willkommen-los"]')!);
  }

  /** P2: Begrüßung offen? */
  get isWillkommenOpen(): boolean {
    return this.activeOverlay?.dataset['testid'] === 'willkommen';
  }

  private get schutzzeitLaeuft(): boolean {
    return performance.now() - this.overlaySeit < GESPRAECH_SCHUTZ_MS;
  }

  /** EA-1, P2: Erfolgsanzeige mit den eben verbuchten Zeilen (Stern, Freischaltung, Rang). */
  private erfolgZeigen(erfolg: MissionErfolg): void {
    if (this.erfolg) this.erfolg.zeigen({ ...erfolg, zeilen: this.erfolgsZeilen.splice(0) });
  }

  /** BE-4: Einblendungen von außerhalb des Fortschritts (Begebenheiten). */
  einblenden(items: readonly Einblendung[]): void {
    this.einblendungen?.zeigen(items);
  }

  /** Läuft gerade die Erfolgsanimation (EA-1)? Mia spricht erst danach. */
  get erfolgLaeuft(): boolean {
    return this.erfolg?.laeuft ?? false;
  }

  /** Overlay offen (`true`) bzw. geschlossen: Erfolgsanimation und Einblendungen ruhen bzw. laufen weiter. */
  private meldungenSperren(gesperrt: boolean): void {
    this.erfolg?.setGesperrt(gesperrt);
    this.einblendungenSperren();
  }

  /** Einblendungen warten, solange ein Overlay offen ist oder die Erfolgsanimation läuft (EA-1). */
  private einblendungenSperren(): void {
    this.einblendungen?.setGesperrt(this.paused || this.erfolgLaeuft);
  }

  private listen(target: EventTarget, type: string, handler: (e: Event) => void, capture = false): void {
    target.addEventListener(type, handler, capture);
    this.cleanups.push(() => target.removeEventListener(type, handler, capture));
  }

  /** Tab/Shift+Tab bleiben im geöffneten Dialog (Fokusfalle). */
  private trapTab(e: KeyboardEvent): void {
    const panel = this.activeOverlay;
    if (!panel) return;
    // Nur sichtbare Elemente (ausgeblendete Schaltflächen wie „Annehmen“ im Vorschau-Rückfall zählen nicht).
    const focusables = [...panel.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')].filter((el) => !el.closest('[hidden]') && el.tabIndex >= 0); // Radiogruppe: nur die gewählte Größe ist Tab-Ziel
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (!first || !last) return void e.preventDefault();
    const active = document.activeElement;
    if (!panel.contains(active) || (e.shiftKey && active === first) || (!e.shiftKey && active === last)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  }

  /** Hintergrund (HUD-Elemente außer dem offenen Overlay) für Tastatur, Zeiger und Screenreader sperren. */
  private setBackgroundInert(inert: boolean): void {
    for (const child of Array.from(this.root.children)) {
      (child as HTMLElement).inert = inert && child !== this.activeOverlay;
    }
  }

  get isPaused(): boolean {
    return this.paused;
  }

  /** SP-6: Meldungen des Schrittmotors – Einblendungen und Start der Aufgabenschritte. */
  private spezialMeldung(m: SpezialMeldung): void {
    const n = m.mission.schritte.length;
    switch (m.art) {
      case 'start':
        this.einblendungen?.zeigen([{ text: `${missionsArt(m.mission)}: ${m.mission.titel}` }]);
        break;
      case 'schritt':
        this.einblendungen?.zeigen([{ text: m.text, zusatz: `Schritt ${m.index + 1} von ${n}`, gruppe: 'spezial-schritt' }]);
        break;
      case 'abgeholt':
        this.einblendungen?.zeigen([{ text: m.text, gruppe: 'spezial-schritt' }]);
        break;
      case 'gefunden':
        this.einblendungen?.zeigen([{ text: m.text }]);
        break;
      case 'abgeschlossen':
        this.erfolgZeigen({ titel: m.mission.titel, xp: m.mission.geschichte ? XP_REWARD.geschichte : XP_REWARD.specialMission });
        this.einblendungen?.zeigen([{ text: m.mission.abschluss, zusatz: SICHERN_HINWEIS }]);
        // GE-1: Hinweis auf die weitere Geschichte, die mit dem Abschluss der Spezialmission frei wird.
        if (!m.mission.geschichte && this.spezial?.dialogAngebot(m.mission.lehrkraft, true)?.geschichte)
          this.einblendungen?.zeigen([{ text: `${getTeacher(m.mission.lehrkraft)?.displayName ?? 'Die Lehrkraft'} hat noch eine Geschichte für dich.` }]);
        break;
      case 'abgebrochen':
        this.einblendungen?.zeigen([{ text: `${missionsArt(m.mission)} abgebrochen`, zusatz: 'Du kannst sie bei der Lehrkraft neu starten.' }]);
        break;
      case 'aufgaben_abgebrochen':
        this.einblendungen?.zeigen([{ text: 'Die Aufgaben sind noch offen.', zusatz: 'Geh ein Stück weg und komm zurück, dann starten sie neu.', gruppe: 'spezial-schritt' }]);
        break;
      case 'aufgaben':
        this.spezialAufgabenStarten(m.providerId, m.definition);
        break;
      case 'gespraech':
        this.gespraechZeigen(`${missionsArt(m.mission)}${m.finale ? ' geschafft' : ''}: ${m.mission.titel}`, m.gespraech.sprecher, m.gespraech.text);
        break;
    }
  }

  private get gespraechOverlay(): HTMLElement | null {
    return this.root.querySelector<HTMLElement>('[data-testid="spezial-gespraech"]');
  }

  /** SM-E4: Zwischendialog einer Spezialmission offen? */
  get isGespraechOpen(): boolean {
    const g = this.gespraechOverlay;
    return !!g && this.activeOverlay === g;
  }

  /**
   * SM-E4: Zwischendialog beim Erreichen eines Ziels. Pausiert wie der Dialog einer Lehrkraft; „Weiter“ (oder Esc) schließt ihn,
   * danach geht der Schritt weiter (Abholen, Aufgaben oder nächster Schritt). Porträt, wenn eine Lehrkraft spricht.
   */
  private gespraechZeigen(zeile: string, sprecher: string, text: string): void {
    const g = this.gespraechOverlay;
    if (!g || this.paused || this.weltenauswahl) {
      this.spezial?.gespraechGelesen();
      return;
    }
    const set = (id: string, t: string): void => {
      g.querySelector(`[data-testid="${id}"]`)!.textContent = t;
    };
    set('spezial-gespraech-sprecher', sprecher);
    set('spezial-gespraech-mission', zeile);
    set('spezial-gespraech-text', text);
    const head = g.querySelector<HTMLElement>('.dialog-head')!;
    head.querySelector('[data-testid="spezial-gespraech-portrait"]')?.remove();
    const lehrkraft = this.core.providers.find((p) => p.kind === 'teacher' && p.displayName === sprecher);
    const src = lehrkraft ? portraitFor(lehrkraft.id) : null;
    if (src) {
      const img = document.createElement('img');
      img.className = 'dialog-portrait';
      img.dataset['testid'] = 'spezial-gespraech-portrait';
      img.width = 128;
      img.height = 128;
      img.src = src;
      img.alt = `Porträt: ${sprecher}`;
      head.prepend(img);
    }
    this.openOverlay(g, g.querySelector<HTMLElement>('[data-testid="spezial-gespraech-weiter"]')!);
  }

  private gespraechWeiter(): void {
    if (!this.isGespraechOpen) return;
    this.closeOverlay();
    this.spezial?.gespraechGelesen();
  }

  /** SP-6: Aufgabenschritt aus der laufenden Welt (Ziel erreicht) im gewohnten Aufgabenoverlay. */
  private spezialAufgabenStarten(providerId: string, definition: MissionDefinition): void {
    const sp = this.spezial;
    if (!sp) return;
    if (this.paused || this.weltenauswahl) {
      sp.aufgabenNichtErledigt();
      return;
    }
    const result = this.missions.startPrepared(providerId, definition);
    if (!result.ok) {
      console.warn(`Spezialmission: Aufgaben nicht gestartet (${result.reason}): ${result.detail}`);
      sp.aufgabenNichtErledigt();
      this.einblendungen?.zeigen([{ text: result.message }]);
      return;
    }
    // Gleiche Pause wie beim Öffnen eines Overlays; die Rückkehr läuft über returnToWorld → closeOverlay.
    this.paused = true;
    this.meldungenSperren(true);
    this.previousFocus = null;
    this.onPauseChange(true);
    this.openMissionOverlay(providerId, result.event);
  }

  /** GE-1: Spezialmission oder weitere Geschichte, die die Lehrkraft gerade anbietet. */
  private spezialAngebot(providerId: string): Spezialmission | null {
    if (!this.spezial || !this.progress || !isTeacherId(providerId)) return null;
    return this.spezial.dialogAngebot(providerId, this.progress.state.teachers[providerId].special);
  }

  /** SP-6: Block „Spezialmission“ im Dialog einer Lehrkraft. */
  private renderSpezial(providerId: string): void {
    const box = this.dialog.querySelector<HTMLElement>('[data-testid="dialog-spezial"]')!;
    const start = this.dialog.querySelector<HTMLButtonElement>('[data-testid="dialog-spezial-start"]')!;
    const stop = this.dialog.querySelector<HTMLButtonElement>('[data-testid="dialog-spezial-abbrechen"]')!;
    const sp = this.spezial;
    const m = this.spezialAngebot(providerId);
    box.hidden = !m;
    start.hidden = true;
    stop.hidden = true;
    if (!m || !sp || !this.progress || !isTeacherId(providerId)) return;
    const set = (id: string, text: string): void => {
      this.dialog.querySelector(`[data-testid="${id}"]`)!.textContent = text;
    };
    set('dialog-spezial-titel', `${missionsArt(m)}: ${m.titel}`);
    start.textContent = `${missionsArt(m)} starten`;
    stop.textContent = `${missionsArt(m)} abbrechen`;
    const s = this.progress.state;
    if (sp.aktiv?.id === m.id) {
      set('dialog-spezial-text', `Läuft, Schritt ${sp.schrittIndex + 1} von ${m.schritte.length}: ${sp.aktuellerAuftrag ?? ''}`);
      stop.hidden = false;
    } else if (m.geschichte ? s.geschichten?.includes(m.geschichte) : s.teachers[providerId].special) {
      set('dialog-spezial-text', 'Erledigt. Danke für deine Hilfe!');
    } else if (!specialUnlocked(s, providerId)) {
      set('dialog-spezial-text', 'Hol dir zuerst einen Stern bei mir, dann habe ich einen besonderen Auftrag für dich.');
    } else if (sp.aktiv || this.missions.state.status !== 'idle') {
      set('dialog-spezial-text', `${m.einleitung} Erst wenn dein anderer Auftrag erledigt ist.`);
    } else {
      set('dialog-spezial-text', m.einleitung);
      start.hidden = false;
    }
  }

  /** BS-E1: Block „Belohnungsspiel“ im Dialog eines Streckenpostens. */
  private renderBelohnung(providerId: string): void {
    const box = this.dialog.querySelector<HTMLElement>('[data-testid="dialog-belohnung"]');
    if (!box) return;
    const spiel = spielVonPosten(providerId);
    const bl = this.belohnung;
    box.hidden = !spiel || !bl || !this.progress;
    const start = box.querySelector<HTMLButtonElement>('[data-testid="dialog-belohnung-start"]')!;
    start.hidden = true;
    if (!spiel || !bl || !this.progress) return;
    box.querySelector('[data-testid="dialog-belohnung-titel"]')!.textContent = BELOHNUNG_TITEL[spiel.id];
    const info = box.querySelector<HTMLElement>('[data-testid="dialog-belohnung-info"]')!;
    info.replaceChildren();
    const zeilen = [spiel.fahrzeug === null ? 'Zu Fuß' : `Fahrzeug: ${VEHICLE_ART_NAME[spiel.fahrzeug]} (wird bereitgestellt)`, ...belohnungZeile(spiel, medailleVon(this.progress.state, spiel.id), bl.bestzeit(spiel.id))];
    for (const z of zeilen) {
      const li = document.createElement('li');
      li.textContent = z;
      info.append(li);
    }
    const pruefung = bl.startbar(spiel.id);
    box.querySelector('[data-testid="dialog-belohnung-text"]')!.textContent = pruefung.ok ? `${spiel.fahrzeug === null ? 'Abbrechen kannst du im Menü.' : 'Aussteigen bricht das Spiel ab.'} XP gibt es hier keine, nur Medaillen.` : pruefung.grund;
    start.hidden = !pruefung.ok;
  }

  /** BS-E1: laufendes Belohnungsspiel im Menü (Abbrechen). */
  private renderMenuBelohnung(): void {
    const box = this.menu.querySelector<HTMLElement>('[data-testid="menu-belohnung"]');
    if (!box) return;
    const spiel = this.belohnung?.aktivesSpiel ?? null;
    box.hidden = !spiel;
    if (spiel) box.querySelector('[data-testid="menu-belohnung-titel"]')!.textContent = `Läuft: ${BELOHNUNG_TITEL[spiel.id]}`;
  }

  /** BS-E1: Meldungen eines Belohnungsspiels als Einblendung (Ringe und Hütchen zeigt die Anzeige oben). */
  private belohnungMeldung(m: SteuerungsMeldung): void {
    const e = this.einblendungen;
    if (!e) return;
    const titel = BELOHNUNG_TITEL[m.spiel.id];
    switch (m.art) {
      case 'start':
        e.zeigen([{ text: titel, zusatz: m.spiel.art === 'eigen' ? m.spiel.startText : m.spiel.art === 'zeitfahren' ? 'Fahr durch die orangefarbenen Ringe. Aussteigen bricht ab.' : 'Station 1: Slalom durch die Tore. Aussteigen bricht ab.' }]);
        break;
      case 'abgebrochen':
        e.zeigen([{ text: `${titel} abgebrochen`, zusatz: 'Beim Streckenposten kannst du neu starten.' }]);
        break;
      case 'station':
        e.zeigen([m.station === 'parken'
          ? { text: 'Station 2: Rückwärts einparken', zusatz: 'Stell den Traktor rückwärts in die Lücke und halte eine Sekunde an.' }
          : { text: 'Station 3: An der Haltelinie halten', zusatz: 'Bleib so knapp wie möglich vor der weißen Linie stehen.' }]);
        break;
      case 'zwischen':
        if (m.text) e.zeigen([{ text: m.text, ...(m.zusatz ? { zusatz: m.zusatz } : {}), gruppe: 'belohnung' }]);
        break;
      case 'ende': {
        const { medaille, zusatz } = this.belohnungErgebnis(m.spiel.id, m.medaille);
        const best = m.bestwert != null && m.spiel.bestwert ? `Bestleistung heute: ${m.spiel.bestwert.text(m.bestwert)}` : undefined;
        const z = zusatz ?? best;
        e.zeigen([{ text: `${m.ergebnis}${medaille}`, ...(z ? { zusatz: z } : {}) }]);
        break;
      }
      case 'ziel': {
        const { medaille, zusatz } = this.belohnungErgebnis(m.spiel.id, m.medaille);
        if (m.zeit !== null) e.zeigen([{ text: `Ziel! ${zeitText(m.zeit)}${medaille}`, zusatz: zusatz ?? `Bestzeit heute: ${zeitText(m.bestzeit ?? m.zeit)}` }]);
        else e.zeigen([{ text: `Parcours geschafft: ${m.fehler === 1 ? '1 Fehler' : `${m.fehler ?? 0} Fehler`}${medaille}`, ...(zusatz ? { zusatz } : {}) }]);
        break;
      }
      default:
        break;
    }
  }

  /** Medaille als Textanhang und Zusatzzeile; vor dem Verbuchen aufrufen (vergleicht mit der bisherigen Medaille). */
  private belohnungErgebnis(id: BelohnungsId, m: Medaille | null): { medaille: string; zusatz: string | undefined } {
    const vorher = this.progress ? medailleVon(this.progress.state, id) : null;
    const neu = m !== null && (vorher === null || m > vorher);
    return {
      medaille: m ? ` · ${MEDAILLE_NAME[m]}` : '',
      zusatz: neu ? 'Neue Bestleistung! Spielstand im Menü sichern' : m === null ? 'Diesmal keine Medaille. Versuch es gleich noch einmal!' : undefined,
    };
  }

  /** BS-E1: Anzeige oben während eines Laufs (Zeit, Ring, Station, Fehler). */
  private updateBelohnungsAnzeige(): void {
    const box = this.root.querySelector<HTMLElement>('[data-testid="belohnung-anzeige"]');
    if (!box) return;
    const l = this.belohnung?.lauf ?? null;
    const eigen = this.belohnung?.eigenerLauf ?? null;
    box.hidden = !l && !eigen;
    if (eigen) {
      this.belohnungsStand(box, eigen.spiel.id, eigen.lauf.anzeige);
      return;
    }
    if (!l) return;
    const s = l.spiel;
    let stand: string;
    if (s.art === 'zeitfahren') {
      stand = l.gestartet ? `Ring ${Math.min(l.naechster + 1, s.ringe.length)} von ${s.ringe.length} · ${zeitText(l.zeit)}` : 'Fahr los, dann läuft die Zeit.';
    } else {
      const station = l.station === 'slalom' ? `Station 1 von 3: Slalom, Tor ${Math.min(l.naechster + 1, s.tore.length)} von ${s.tore.length}` : l.station === 'parken' ? 'Station 2 von 3: Rückwärts einparken' : 'Station 3 von 3: Haltelinie';
      stand = `${station} · Fehler: ${l.fehler}`;
    }
    this.belohnungsStand(box, s.id, stand);
  }

  private belohnungsStand(box: HTMLElement, id: BelohnungsId, stand: string): void {
    const titel = box.querySelector<HTMLElement>('[data-testid="belohnung-titel"]')!;
    const standEl = box.querySelector<HTMLElement>('[data-testid="belohnung-stand"]')!;
    if (titel.textContent !== BELOHNUNG_TITEL[id]) titel.textContent = BELOHNUNG_TITEL[id];
    if (standEl.textContent !== stand) standEl.textContent = stand;
  }

  /** SP-6: laufende Spezialmission im Menü. */
  private renderMenuSpezial(): void {
    const box = this.menu.querySelector<HTMLElement>('[data-testid="menu-spezial"]');
    if (!box) return;
    const m = this.spezial?.aktiv ?? null;
    box.hidden = !m;
    if (!m) return;
    box.querySelector('[data-testid="menu-spezial-titel"]')!.textContent = `${missionsArt(m)}: ${m.titel}`;
    box.querySelector('[data-testid="menu-spezial-abbrechen"]')!.textContent = `${missionsArt(m)} abbrechen`;
    box.querySelector('[data-testid="menu-spezial-schritt"]')!.textContent = `Schritt ${this.spezial!.schrittIndex + 1} von ${m.schritte.length}: ${this.spezial!.aktuellerAuftrag ?? ''}`;
  }

  /** SP-4: Abenteuerbuch öffnen (pausiert die Welt wie das Menü, N83). Nur aus dem laufenden Spiel. */
  openBook(reiter?: BuchReiter): void {
    if (!this.buch || !this.progress || this.paused || this.missionOverlay.isOpen || this.einfuehrung?.buchGesperrt) return;
    this.buch.aktualisieren(this.progress.state);
    if (reiter) this.buch.zeige(reiter, false);
    this.openOverlay(this.buch.root, this.buch.fokusZiel);
  }

  closeBook(): void {
    if (this.buch && this.activeOverlay === this.buch.root) this.closeOverlay();
  }

  /** Abenteuerbuch offen? */
  get isBookOpen(): boolean {
    return !!this.buch && this.activeOverlay === this.buch.root;
  }

  /** SP-2: Hinweis auf ungesicherten Fortschritt im Menü. */
  private updateUnsavedHint(): void {
    const el = this.menu.querySelector<HTMLElement>('[data-testid="menu-unsaved"]');
    if (el) {
      el.hidden = !this.progress?.unsaved;
      // ST-3: Ohne Tab-Sicherung geht der Fortschritt schon beim Neuladen verloren.
      el.textContent = tabSicherungGestoert()
        ? 'Dein Fortschritt ist noch nicht gesichert. Dieser Browser kann ihn auch beim Neuladen nicht behalten: Sichere jetzt deinen Code.'
        : 'Du hast neuen Fortschritt, der noch nicht gesichert ist.';
    }
    const warnung = this.menu.querySelector<HTMLElement>('[data-testid="menu-neu-ungesichert"]');
    if (warnung) warnung.hidden = !this.progress?.unsaved;
  }

  /**
   * SP-2, SV-E1: Spielstandscode anzeigen (gegliedert, markierbar). Das Anzeigen allein sichert nichts: Als gesichert gilt
   * der Stand erst nach gelungenem Kopieren oder nach „Ich habe den Code notiert“.
   */
  private showSaveCode(): void {
    if (!this.progress || this.activeOverlay !== this.menu) return;
    const panel = this.menu.querySelector<HTMLElement>('[data-testid="save-panel"]')!;
    panel.hidden = false;
    this.saveCodeEintragen();
    panel.querySelector<HTMLButtonElement>('[data-testid="save-copy"]')!.focus({ preventScroll: true });
    // Der Code samt Tasten muss ohne Scrollen sichtbar sein, auch bei niedriger Bildhöhe (Safari mit Leisten).
    panel.scrollIntoView({ block: 'nearest' });
  }

  /** Code und Sicherungsstand in den Bereich „Dein Spielstandscode“ schreiben. */
  private saveCodeEintragen(): void {
    if (!this.progress) return;
    this.menu.querySelector('[data-testid="save-code"]')!.textContent = encodeProgress(this.progress.state);
    this.menu.querySelector('[data-testid="save-status"]')!.textContent = this.progress.unsaved
      ? 'Noch nicht gesichert: Kopiere den Code oder schreib ihn ab und tippe dann auf „Ich habe den Code notiert“.'
      : 'Dieser Stand ist gesichert.';
  }

  /** SV-E2: Offene Codeanzeigen an den aktuellen Fortschritt anpassen, damit nie ein veralteter Code kopiert wird. */
  private offeneCodesErneuern(): void {
    if (!this.menu.querySelector<HTMLElement>('[data-testid="save-panel"]')!.hidden) this.saveCodeEintragen();
    const frage = this.menu.querySelector<HTMLElement>('[data-testid="menu-neu-frage"]');
    if (frage && !frage.hidden) this.neuCodeEintragen(frage);
  }

  private neuCodeEintragen(frage: HTMLElement): void {
    frage.querySelector('[data-testid="menu-neu-code"]')!.textContent = encodeProgress(this.progress!.state);
    frage.querySelector('[data-testid="menu-neu-status"]')!.textContent = '';
  }

  /** Kopiert den Code in die Zwischenablage; ohne Berechtigung wird der Code zum Abschreiben markiert. */
  private async copySaveCode(): Promise<void> {
    const panel = this.menu.querySelector<HTMLElement>('[data-testid="save-panel"]')!;
    await this.copyCode(
      panel.querySelector<HTMLElement>('[data-testid="save-code"]')!,
      panel.querySelector<HTMLElement>('[data-testid="save-status"]')!,
      'Kopieren ist hier nicht möglich. Der Code ist markiert: Schreib ihn ab oder mach ein Foto und tippe dann auf „Ich habe den Code notiert“.',
    );
  }

  /** SV-E1: Bestätigung für alle, die den Code abschreiben oder fotografieren. */
  private saveCodeNotiert(): void {
    if (!this.progress || this.activeOverlay !== this.menu) return;
    this.progress.markSaved();
    this.menu.querySelector('[data-testid="save-status"]')!.textContent = 'Gesichert. Bewahre den Code gut auf.';
  }

  /**
   * NB-1: Sicherheitsabfrage „Neu beginnen“ ein- oder ausblenden. Zeigt den aktuellen Code zum Notieren (das Anzeigen
   * allein sichert nichts, SV-E1) und legt den Fokus auf „Abbrechen“, damit ein versehentlicher zweiter Tipp nichts löscht.
   */
  private neuBeginnenFragen(offen: boolean): void {
    if (!this.progress) return;
    const knopf = this.menu.querySelector<HTMLButtonElement>('[data-testid="menu-neu-beginnen"]');
    const frage = this.menu.querySelector<HTMLElement>('[data-testid="menu-neu-frage"]');
    if (!knopf || !frage) return;
    if (offen && this.activeOverlay !== this.menu) return;
    frage.hidden = !offen;
    knopf.hidden = offen;
    knopf.setAttribute('aria-expanded', String(offen));
    if (!offen) {
      if (this.activeOverlay === this.menu) knopf.focus({ preventScroll: true });
      return;
    }
    this.neuCodeEintragen(frage);
    frage.querySelector<HTMLElement>('[data-testid="menu-neu-ungesichert"]')!.hidden = !this.progress.unsaved;
    const abbrechen = frage.querySelector<HTMLButtonElement>('[data-testid="menu-neu-abbrechen"]')!;
    abbrechen.focus({ preventScroll: true });
    abbrechen.scrollIntoView({ block: 'nearest' });
  }

  /** Erst das gelungene Kopieren vermerkt den Stand als gesichert (SV-E1), und zwar genau den Stand des kopierten Codes. */
  private async copyCode(codeEl: HTMLElement, status: HTMLElement, fehlerText: string): Promise<void> {
    const stand = this.progress?.state;
    try {
      await navigator.clipboard.writeText(codeEl.textContent ?? '');
      if (stand) this.progress?.markSaved(stand);
      status.textContent = 'Kopiert. Füge den Code zum Beispiel in deine Notizen ein.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(codeEl);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
      status.textContent = fehlerText;
    }
  }

  /** NB-1: Beim Öffnen des Menüs ist die Sicherheitsabfrage immer zu. */
  private neuBeginnenZuklappen(): void {
    const knopf = this.menu.querySelector<HTMLButtonElement>('[data-testid="menu-neu-beginnen"]');
    const frage = this.menu.querySelector<HTMLElement>('[data-testid="menu-neu-frage"]');
    if (!knopf || !frage) return;
    frage.hidden = true;
    knopf.hidden = false;
    knopf.setAttribute('aria-expanded', 'false');
  }

  /** Menü öffnen/schließen. Schließt auch einen offenen Anbieterdialog. */
  setPaused(paused: boolean): void {
    if (this.paused === paused || this.missionOverlay.isOpen) return;
    if (paused) {
      this.menu.querySelector<HTMLElement>('[data-testid="save-panel"]')!.hidden = true;
      this.neuBeginnenZuklappen();
      this.updateUnsavedHint();
      this.renderMenuSpezial();
      this.renderMenuBelohnung();
    }
    if (paused) this.openOverlay(this.menu, this.resumeButton);
    else this.closeOverlay();
  }

  /** GRAFIK-06: Die Weltenauswahl liegt über der pausierten Welt (Menü ausgeblendet, HUD verborgen, Eingaben gesperrt). */
  get inWeltenauswahl(): boolean {
    return this.weltenauswahl;
  }

  /**
   * GRAFIK-06: Aus dem geöffneten Pausemenü zur Weltenauswahl. Die Pause bleibt bestehen (keine Simulation, Eingaben gesperrt);
   * das Menü und das HUD werden ausgeblendet und die Anforderung als Ereignis an die Anwendung gemeldet.
   */
  private zurWeltenauswahl(): void {
    if (this.weltenauswahl || !this.paused || this.activeOverlay !== this.menu) return;
    this.weltenauswahl = true;
    this.menu.hidden = true;
    // Der vor dem Pausemenü gemerkte Fokus bleibt erhalten: die Rückkehr stellt ihn wie „Weiterspielen“ wieder her (GRAFIK-06.1).
    if (document.activeElement instanceof HTMLElement && this.root.contains(document.activeElement)) document.activeElement.blur();
    this.root.hidden = true;
    this.root.dispatchEvent(new CustomEvent(WELTENAUSWAHL_EREIGNIS, { bubbles: true }));
  }

  /**
   * GRAFIK-06: Rückkehr aus der Weltenauswahl in dieselbe Welt; hebt die Pause auf (Spielstand unverändert). Der Fokus geht
   * wie bei „Weiterspielen“ an das Element zurück, das ihn vor dem Öffnen des Pausemenüs hatte (z. B. „Menü“); hatte ihn
   * keines, liegt er definiert auf dem Dokument (Tastatur steuert das Spiel).
   */
  weltenauswahlBeenden(): void {
    if (!this.weltenauswahl) return;
    this.weltenauswahl = false;
    this.root.hidden = false;
    this.closeOverlay();
  }

  /** Anbieterdialog (Lehrkraft/Terminal) öffnen; pausiert wie das Menü. Nur aus dem laufenden Spiel. */
  openDialog(request: InteractionRequest): void {
    if (this.paused) return;
    const { provider, firstDiscovery } = request;
    const set = (id: string, text: string): void => {
      this.dialog.querySelector(`[data-testid="${id}"]`)!.textContent = text;
    };
    set('dialog-title', provider.displayName);
    // Porträt im Charakterdialog (AP-E08), nur wenn für die Lehrkraft ein freigegebenes Porträt vorliegt. Das Bildelement
    // entsteht erst hier (aus einer festen Asset-URL, nie aus Eingaben) und wird sonst entfernt.
    const head = this.dialog.querySelector<HTMLElement>('.dialog-head')!;
    head.querySelector('[data-testid="dialog-portrait"]')?.remove();
    const src = portraitFor(provider.id);
    if (src) {
      const portrait = document.createElement('img');
      portrait.className = 'dialog-portrait';
      portrait.dataset['testid'] = 'dialog-portrait';
      portrait.width = 128;
      portrait.height = 128;
      portrait.src = src;
      portrait.alt = `Porträt: ${provider.displayName}`;
      head.prepend(portrait);
    }
    set('dialog-greeting', provider.greeting);
    // Angebot = tatsächliche Missionsdefinition; die Platzhalter-Vorschau der Karte dient nur als Rückfall. Ohne beides
    // (reiner Charakter-Anbieter, G9) entfällt der Angebotsblock vollständig: keine provisorische Mission sichtbar.
    // SP-1: je Stufe das erste angebotene Rezept; Stufenwahl nur, wenn es mehr als eine Stufe gibt.
    this.stageOffers = new Map();
    for (const r of this.missions.getOffers(provider.id)) if (!this.stageOffers.has(r.stage)) this.stageOffers.set(r.stage, r);
    const hasOffer = this.stageOffers.size > 0;
    const offerText = hasOffer ? null : (provider.offer ?? null);
    this.dialog.querySelector<HTMLElement>('.dialog-offer')!.hidden = !hasOffer && offerText === null;
    set('dialog-offer-count', this.starLine(provider.id));
    // SP-6: feste Aufgabenzahl (Zugangsrätsel) ohne Größenwahl.
    const fest = [...this.stageOffers.values()][0]?.fixedSize;
    const erster = provider.kind === 'teacher' && this.stageOffers.has(1) ? (this.einfuehrung?.ersterAuftrag(provider.id) ?? null) : null;
    this.renderSizeChoice(hasOffer && fest === undefined);
    if (fest !== undefined) this.selectedSize = fest;
    this.renderStageChoice(provider.id);
    this.renderSpezial(provider.id);
    this.renderBelohnung(provider.id);
    this.dialogAccept.textContent = fest !== undefined && [...this.stageOffers.values()][0]?.zweck === 'zugang' ? 'Rätsel lösen' : 'Annehmen';
    if (!hasOffer) {
      set('dialog-offer-title', offerText?.title ?? '');
      set('dialog-offer-text', offerText?.description ?? '');
    }
    if (erster) this.ersterAuftragZeigen(erster);
    const busy = hasOffer && this.missions.state.status !== 'idle';
    set('dialog-status', busy ? MISSION_ALREADY_RUNNING_MESSAGE : '');
    this.dialogAccept.hidden = !hasOffer || busy;
    this.dialog.querySelector<HTMLElement>('[data-testid="dialog-discovery"]')!.hidden = !firstDiscovery;
    this.dialogProviderId = provider.id;
    this.openOverlay(this.dialog, this.dialogClose);
  }

  /** TU-2: Der erste Auftrag steht fest; Stufen, Größen, Sterne und Spezialmission folgen ab dem nächsten Gespräch. */
  private ersterAuftragZeigen(a: ErsterAuftrag): void {
    const recipe = this.stageOffers.get(1)!;
    const el = (id: string): HTMLElement => this.dialog.querySelector<HTMLElement>(`[data-testid="${id}"]`)!;
    if (a.begruessung) el('dialog-greeting').textContent = a.begruessung;
    el('dialog-offer-title').textContent = a.titel;
    el('dialog-offer-text').textContent = `${recipe.title} · ${a.groesse} Aufgaben`;
    el('dialog-offer-count').textContent = '';
    for (const id of ['dialog-stages', 'dialog-stage-hint', 'dialog-sizes', 'dialog-spezial']) el(id).hidden = true;
    this.selectedStage = 1;
    this.selectedSize = a.groesse;
  }

  /** Ausdrückliche Annahme per Schaltfläche. Bei Erfolg ersetzt das Aufgabenoverlay den Dialog (Pause bleibt durchgehend). */
  private acceptOffer(): void {
    const id = this.dialogProviderId;
    // Nach der ersten Betätigung ist die Schaltfläche ausgeblendet: weitere Klicks desselben Moments sind wirkungslos.
    if (id === null || this.dialogAccept.hidden) return;
    const recipe = this.stageOffers.get(this.selectedStage);
    const result = this.missions.accept(id, recipe ? { recipeId: recipe.id, size: this.selectedSize } : { size: this.selectedSize });
    if (result.ok) {
      this.openMissionOverlay(id, result.event);
      return;
    }
    console.warn(`Missionsannahme fehlgeschlagen (${result.reason}): ${result.detail}`);
    this.dialog.querySelector('[data-testid="dialog-status"]')!.textContent = result.message;
    // Bei bereits laufender Mission entfällt „Annehmen“; nach einem Generierungsfehler bleibt es möglich.
    if (result.reason !== 'generation_failed') {
      this.dialogAccept.hidden = true;
      this.dialogClose.focus({ preventScroll: true });
    }
  }

  /** Sterne der Lehrkraft (SP-1) als Zeile im Dialog; leer bei anderen Anbietern oder ohne Fortschritt. */
  private starLine(providerId: string): string {
    if (!this.progress || !isTeacherId(providerId) || this.stageOffers.size === 0) return '';
    const stars = this.progress.state.teachers[providerId].stars;
    const n = stars.filter(Boolean).length;
    return `Deine Sterne: ${stars.map((s) => (s ? '★' : '☆')).join(' ')} (${n} von 3)`;
  }

  private stageIsUnlocked(providerId: string, stage: MissionStage): boolean {
    return this.progress ? stageUnlocked(this.progress.state, providerId, stage) : stage === 1;
  }

  /**
   * Stufenwahl (SP-1, docs/spiel/SPIELSYSTEM.md 3.3) als Radiogruppe über der Größenwahl, nur bei mehr als einer angebotenen Stufe.
   * Gesperrte Stufen bleiben sichtbar, sind aber nicht wählbar; Vorauswahl ist die höchste freigeschaltete Stufe.
   */
  private renderStageChoice(providerId: string): void {
    const group = this.dialog.querySelector<HTMLElement>('[data-testid="dialog-stages"]')!;
    const hint = this.dialog.querySelector<HTMLElement>('[data-testid="dialog-stage-hint"]')!;
    const stages = [...this.stageOffers.keys()].sort();
    const unlocked = stages.filter((st) => this.stageIsUnlocked(providerId, st));
    this.selectedStage = unlocked[unlocked.length - 1] ?? stages[0] ?? 1;
    const apply = (): void => {
      const recipe = this.stageOffers.get(this.selectedStage);
      if (!recipe) return;
      this.dialog.querySelector('[data-testid="dialog-offer-title"]')!.textContent = recipe.zweck ? recipe.title : `${recipe.title} – Stufe ${recipe.stage}`;
      this.dialog.querySelector('[data-testid="dialog-offer-text"]')!.textContent = recipe.description;
    };
    if (stages.length < 2) {
      group.hidden = true;
      hint.hidden = true;
      group.replaceChildren();
      apply();
      return;
    }
    group.hidden = false;
    const locked = stages.filter((st) => !unlocked.includes(st));
    hint.hidden = locked.length === 0;
    hint.textContent = locked.length ? `Stufe ${locked[0]} schaltest du mit einem Stern auf Stufe ${locked[0]! - 1} frei.` : '';
    const buttons = stages.map((stage) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dialog-size dialog-stage';
      b.setAttribute('role', 'radio');
      b.dataset['stage'] = String(stage);
      b.dataset['testid'] = `dialog-stage-${stage}`;
      const open = unlocked.includes(stage);
      if (!open) {
        b.disabled = true;
        b.setAttribute('aria-disabled', 'true');
      }
      const mark = document.createElement('span');
      mark.className = 'dialog-size-mark';
      mark.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      label.textContent = open ? `Stufe ${stage}` : `Stufe ${stage} · gesperrt`;
      b.append(mark, label);
      b.addEventListener('click', () => select(stage, false));
      return b;
    });
    const select = (stage: MissionStage, focus: boolean): void => {
      if (!unlocked.includes(stage)) return;
      this.selectedStage = stage;
      for (const b of buttons) {
        const on = b.dataset['stage'] === String(stage);
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
        b.querySelector('.dialog-size-mark')!.textContent = on ? '●' : b.disabled ? '–' : '○';
        if (on && focus) b.focus({ preventScroll: true });
      }
      apply();
    };
    group.replaceChildren(...buttons);
    group.onkeydown = (e: KeyboardEvent) => {
      const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (step === 0 || unlocked.length === 0) return;
      e.preventDefault();
      e.stopPropagation();
      const i = unlocked.indexOf(this.selectedStage);
      select(unlocked[(i + step + unlocked.length) % unlocked.length]!, true);
    };
    select(this.selectedStage, false);
  }

  /** Größenwahl als Radiogruppe (Tab erreicht die gewählte Größe, Pfeiltasten wechseln; Auswahl auch ohne Farbe erkennbar). */
  private renderSizeChoice(visible: boolean): void {
    const group = this.dialog.querySelector<HTMLElement>('[data-testid="dialog-sizes"]')!;
    this.selectedSize = DEFAULT_MISSION_SIZE;
    group.hidden = !visible;
    if (!visible) {
      group.replaceChildren();
      return;
    }
    const buttons = MISSION_SIZES.map((size) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dialog-size';
      b.setAttribute('role', 'radio');
      b.dataset['size'] = String(size);
      b.dataset['testid'] = `dialog-size-${size}`;
      const mark = document.createElement('span');
      mark.className = 'dialog-size-mark';
      mark.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      label.textContent = `${SIZE_LABELS[size]} · ${size} Aufgaben`;
      b.append(mark, label);
      b.addEventListener('click', () => select(size, false));
      return b;
    });
    const select = (size: MissionSize, focus: boolean): void => {
      this.selectedSize = size;
      for (const b of buttons) {
        const on = b.dataset['size'] === String(size);
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
        b.querySelector('.dialog-size-mark')!.textContent = on ? '●' : '○';
        if (on && focus) b.focus({ preventScroll: true });
      }
    };
    group.replaceChildren(...buttons);
    group.onkeydown = (e: KeyboardEvent) => {
      const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (step === 0) return;
      e.preventDefault();
      e.stopPropagation();
      const i = MISSION_SIZES.indexOf(this.selectedSize);
      select(MISSION_SIZES[(i + step + MISSION_SIZES.length) % MISSION_SIZES.length]!, true);
    };
    select(DEFAULT_MISSION_SIZE, false);
  }

  /**
   * Dialog → Aufgabenoverlay. `paused` bleibt true (kein Zwischenzustand, kein onPauseChange); die Eingaben werden
   * ausdrücklich zurückgesetzt. Schlägt das Öffnen fehl, wird die Mission verworfen und der Dialog wieder angezeigt.
   */
  private openMissionOverlay(providerId: string, event: MissionAcceptedEvent): void {
    this.auftragTitel = event.definition.title;
    this.input.setLocked(true); // setzt Tastatur, Joystick, Touch, L/P, Flanken und Autorepeat-Zustand zurück
    try {
      this.dialog.hidden = true;
      this.dialogProviderId = null;
      this.activeOverlay = null;
      this.setBackgroundInert(true); // vor dem Anlegen des Overlays: alle vorhandenen HUD-Elemente gesperrt
      this.missionOverlay.open(this.missions.state, event.definition.title);
      this.activeOverlay = this.missionOverlay.getRoot();
    } catch (error) {
      console.error('Aufgabenoverlay konnte nicht geöffnet werden', error);
      this.missionOverlay.close();
      if (this.missions.state.status === 'active') this.missions.update(abandonMission(this.missions.state));
      this.activeOverlay = this.dialog;
      this.dialogProviderId = providerId;
      this.setBackgroundInert(true); // vorhandener Inert-Pfad: alles außer dem wiederhergestellten Dialog gesperrt
      this.dialog.hidden = false;
      this.dialog.querySelector('[data-testid="dialog-status"]')!.textContent = 'Die Mission konnte nicht gestartet werden.';
      this.dialogAccept.hidden = false;
      this.dialogClose.focus({ preventScroll: true });
    }
  }

  /**
   * Gemeinsame Rückkehr nach Abschluss („Weiterspielen“) und Abbruch (T156). Das Overlay hat sich bereits geschlossen und
   * den Missionszustand auf idle gesetzt. Einmalig: ein doppelter Rückruf oder ein veralteter Aufruf bei laufender Welt ist
   * wirkungslos. Pause, Eingabesperre (setzt alle Eingaben zurück) und Inert werden über denselben Pfad wie beim
   * Schließen anderer Overlays freigegeben; Position und Spielobjekte bleiben unberührt.
   */
  private returnToWorld(): void {
    if (!this.paused || this.missionOverlay.isOpen || this.missions.state.status !== 'idle') return;
    this.closeOverlay();
  }

  /** Aufgabenoverlay geöffnet (Spielwelt pausiert, Eingabe gesperrt). */
  get isMissionOverlayOpen(): boolean {
    return this.missionOverlay.isOpen;
  }

  closeDialog(): void {
    if (this.dialogProviderId !== null) this.closeOverlay();
  }

  /** TB-E7: Offener Dialog, in dem außer „Schließen“ nichts zu wählen ist (kein Auftrag, keine Spezialmission, kein Belohnungsspiel). */
  private get dialogOhneWahl(): boolean {
    if (this.dialogProviderId === null) return false;
    return ![...this.dialog.querySelectorAll<HTMLButtonElement>('button')].some((b) => b !== this.dialogClose && b.offsetParent !== null);
  }

  /** ID des Anbieters, dessen Dialog offen ist (sonst null). */
  get openDialogProviderId(): string | null {
    return this.dialogProviderId;
  }

  private openOverlay(overlay: HTMLElement, focusTarget: HTMLElement): void {
    this.paused = true;
    this.overlaySeit = performance.now();
    this.meldungenSperren(true);
    // Gesperrt + zurückgesetzt: Pause nimmt Tastatur, Touch und vorgemerkte Aktionen weg (in beide Richtungen).
    this.input.setLocked(true);
    // Fokus merken, bevor der Hintergrund gesperrt wird (inert entzieht dem Element den Fokus).
    const active = document.activeElement;
    this.previousFocus = active instanceof HTMLElement && active !== document.body ? active : null;
    this.activeOverlay = overlay;
    overlay.hidden = false;
    this.setBackgroundInert(true);
    focusTarget.focus({ preventScroll: true });
    this.onPauseChange(true);
  }

  private closeOverlay(): void {
    const overlay = this.activeOverlay;
    this.paused = false;
    this.meldungenSperren(false);
    // Entsperren setzt erneut zurück: nichts, was während des Overlays gehalten wurde, wirkt danach weiter.
    this.input.setLocked(false);
    if (overlay) overlay.hidden = true;
    this.activeOverlay = null;
    this.dialogProviderId = null;
    this.setBackgroundInert(false);
    if (this.rangAusstehend) this.rangAktualisieren(true);
    const back = this.previousFocus;
    this.previousFocus = null;
    if (back?.isConnected && !back.hidden) back.focus({ preventScroll: true });
    else if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    this.onPauseChange(false);
  }

  /** Alle Eingabequellen (Tastatur, Joystick, Tasten, Flanken) zurücksetzen: Fokusverlust, Tab-Wechsel. */
  releaseInputs(): void {
    this.input.reset();
  }

  /** Entfernt alle Listener und den DOM-Inhalt; danach darf ein neues HUD dieselbe Wurzel nutzen. */
  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    window.clearTimeout(this.bannerTimer);
    this.missionOverlay.close();
    for (const c of this.cleanups.splice(0)) c();
    this.joystick.destroy();
    this.buttons.action1.ctl.destroy();
    this.buttons.action2.ctl.destroy();
    this.input.setLocked(false);
    this.root.classList.remove('touch-mode');
    this.root.hidden = false;
    this.weltenauswahl = false;
    this.root.replaceChildren();
  }

  /** Zeigt einen dauerhaften kurzen Hinweis (z. B. Rückfall der Kartenwahl). Der Text wird nie als HTML ausgewertet. */
  showNotice(text: string | null): void {
    if (!text) return;
    const host = this.root.querySelector('.hud-top-left');
    if (!host) return;
    const el = document.createElement('div');
    el.className = 'world-hint';
    el.dataset['testid'] = 'world-notice';
    el.textContent = text;
    host.appendChild(el);
  }

  update(): void {
    this.willkommenZeigen();
    this.updateActions(this.core.getContextActions());
    this.auftragsleisteAktualisieren();
    this.updateBelohnungsAnzeige();
    this.ortsteilAktualisieren();
    this.tachoAktualisieren();
    this.minimap.draw();
    const buch = this.root.querySelector<HTMLElement>('[data-testid="buch-button"]');
    const gesperrt = this.einfuehrung?.buchGesperrt ?? false;
    if (buch && buch.hidden !== gesperrt) buch.hidden = gesperrt;
  }

  /** HUD-1: Rangabzeichen, Titel, XP-Balken; bei Zuwachs kurz „+n XP“ am Block. */
  private rangAktualisieren(mitZuwachs: boolean): void {
    const box = this.root.querySelector<HTMLElement>('[data-testid="rang-anzeige"]');
    if (!box || !this.progress) return;
    this.rangAusstehend = mitZuwachs && this.paused;
    if (this.rangAusstehend) return;
    const xp = this.progress.state.xp;
    const r = rangStand(xp);
    box.querySelector('[data-testid="rang-nummer"]')!.textContent = String(r.nummer);
    box.querySelector('[data-testid="rang-titel"]')!.textContent = r.titel;
    box.querySelector('[data-testid="rang-xp"]')!.textContent = r.text;
    box.querySelector<HTMLElement>('.rang-fuellung')!.style.width = `${(r.anteil * 100).toFixed(1)}%`;
    box.querySelector('.rang-balken')!.setAttribute('aria-valuenow', String(Math.floor(r.anteil * 100)));
    box.setAttribute('aria-label', `Rang ${r.nummer}: ${r.titel}, ${r.text}`);
    const plus = xp - this.letzteXp;
    this.letzteXp = xp;
    if (!mitZuwachs || plus <= 0) return;
    const el = box.querySelector<HTMLElement>('[data-testid="rang-plus"]')!;
    el.textContent = `+${plus} XP`;
    el.classList.remove('rang-plus--an');
    void el.offsetWidth; // Animation neu starten
    el.classList.add('rang-plus--an');
    box.classList.remove('rang-anzeige--puls');
    void box.offsetWidth;
    box.classList.add('rang-anzeige--puls');
  }

  /** HUD-1: Ortsteil neben dem Weltnamen; beim Wechsel kurz groß in der Bildmitte unten (nicht beim ersten Erscheinen). */
  private ortsteilAktualisieren(): void {
    const areas = this.core.map.spec?.areas;
    if (!areas?.length) return;
    const p = this.core.overworldPosition();
    const name = ortsteilAn(areas, p.x, p.y);
    if (name === this.ortsteil) return;
    const erster = this.ortsteil === undefined;
    this.ortsteil = name;
    const el = this.root.querySelector<HTMLElement>('[data-testid="ortsteil"]');
    if (el) {
      el.hidden = !name;
      el.textContent = name ?? '';
    }
    const banner = this.root.querySelector<HTMLElement>('[data-testid="ortsteil-banner"]');
    if (!banner || !name || erster) return;
    banner.textContent = name;
    banner.hidden = false;
    banner.classList.remove('ortsteil-banner--an');
    void banner.offsetWidth;
    banner.classList.add('ortsteil-banner--an');
    window.clearTimeout(this.bannerTimer);
    this.bannerTimer = window.setTimeout(() => {
      banner.hidden = true;
    }, 2600);
  }

  /** HUD-4: kleiner Tacho während der Fahrt (km/h nach dem spielinternen Maßstab). */
  private tachoAktualisieren(): void {
    const v = this.core.mode === 'driving' ? this.core.activeVehicle : null;
    const wert = v ? kmh(v.speed) : -1;
    if (wert === this.tachoWert) return;
    this.tachoWert = wert;
    this.root.classList.toggle('hud-fahrt', !!v);
    const t = this.root.querySelector<HTMLElement>('[data-testid="tacho"]');
    if (!t) return;
    t.hidden = !v;
    if (v) t.querySelector('[data-testid="tacho-wert"]')!.textContent = String(wert);
  }

  /** ZW-E1: Route des Navis auf Minimap und Entdeckerkarte (von der Szene bei jeder Neuberechnung gemeldet). */
  naviAktualisieren(stand: NaviStand | null): void {
    const e = this.root.querySelector<HTMLElement>('[data-testid="auftrag-entfernung"]');
    if (e) {
      const text = entfernungText(stand?.weglaenge ?? null);
      e.textContent = text;
      e.hidden = !text;
    }
    const route = stand?.route ?? [];
    this.minimap.route = route;
    if (this.karte) this.karte.route = route;
  }

  /** ZW-E1: Auftragsleiste – bleibt sichtbar, solange eine Spezialmission läuft (nicht nur als kurze Einblendung). */
  private auftragsleisteAktualisieren(): void {
    const sp = this.spezial;
    if (!sp) return;
    const m = sp.aktiv;
    const auftrag = sp.aktuellerAuftrag ?? '';
    const erstes = m ? null : this.willkommen;
    const key = m ? `${m.id}|${sp.schrittIndex}|${auftrag}` : (erstes?.ziel ?? '');
    if (key === this.auftragSchluessel) return;
    this.auftragSchluessel = key;
    const leiste = this.root.querySelector<HTMLElement>('[data-testid="auftrag-leiste"]');
    const block = this.root.querySelector<HTMLElement>('[data-testid="auftrag-block"]');
    if (!leiste || !block) return;
    block.hidden = !m && !erstes;
    if (erstes) {
      leiste.querySelector('[data-testid="auftrag-kopf"]')!.textContent = 'Dein erstes Ziel';
      leiste.querySelector('[data-testid="auftrag-text"]')!.textContent = erstes.ziel;
    }
    if (!m) return;
    leiste.querySelector('[data-testid="auftrag-kopf"]')!.textContent = `${m.titel} · Schritt ${sp.schrittIndex + 1} von ${m.schritte.length}`;
    leiste.querySelector('[data-testid="auftrag-text"]')!.textContent = auftrag;
  }

  private updateActions(actions: ContextAction[]): void {
    const key = actions.map((a) => `${a.slot}:${a.label}:${a.enabled}`).join('|');
    if (key === this.lastActionsKey) return;
    this.lastActionsKey = key;
    for (const slot of ['action1', 'action2', 'action3'] as const) {
      const { el } = this.buttons[slot];
      const action = actions.find((a) => a.slot === slot);
      if (!action) {
        el.hidden = true;
        continue;
      }
      el.hidden = false;
      // Die Teilelemente bleiben bestehen und werden nur umbeschriftet: Wird der Inhalt einer Taste während einer Berührung neu
      // aufgebaut, geht das touchend an ein abgelöstes Element und erreicht keinen Listener mehr (der Zoom-Schutz sähe den Tipp nicht).
      let parts = this.actionParts.get(slot);
      if (!parts) {
        const keyEl = document.createElement('span');
        keyEl.className = 'action-key';
        const iconEl = document.createElement('span');
        iconEl.className = 'action-icon';
        iconEl.setAttribute('aria-hidden', 'true');
        const labelEl = document.createElement('span');
        labelEl.className = 'action-label';
        el.append(keyEl, iconEl, labelEl);
        parts = { keyEl, iconEl, labelEl };
        this.actionParts.set(slot, parts);
      }
      parts.keyEl.textContent = action.key;
      if (parts.iconLabel !== action.label) {
        parts.iconLabel = action.label;
        parts.iconEl.innerHTML = aktionsSymbol(action.label);
      }
      parts.labelEl.textContent = action.label;
      el.dataset['aktion'] = action.label;
      el.setAttribute('aria-disabled', String(!action.enabled));
      el.classList.toggle('disabled', !action.enabled);
    }
  }
}
