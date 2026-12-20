// TU-1: Tutorial am Spielanfang (Game Director 20.12.2026, präzisiert N29). Sprechblase mit Mitmach-Schritten, jederzeit
// überspringbar und im Menü erneut abrufbar. Liegt außerhalb der HUD-Wurzel, damit es bei offenen Dialogen nicht mit dem
// Hintergrund gesperrt wird (inert), und fasst HUD-Elemente nur lesend bzw. über eine Hervorhebungsklasse an.

import './tutorial.css';
import type { GameCore } from '../game/core';
import type { MissionController } from '../missions/controller';
import { emptyProgress, sameProgress, type ProgressStore } from '../progress';
import { SCHRITT_ANZAHL, schrittNummer, weiter, type Beobachtung, type TutorialStand } from '../tutorial/ablauf';
import { hinweiseLesen, hinweiseSchreiben, standLesen, standSchreiben } from '../tutorial/merker';
import { ERSTHINWEISE, TUTORIAL_TEXTE, type ErsthinweisId } from '../tutorial/texte';
import type { Einblendung } from './einblendungen';

/** Lehrkraft, zu der das Tutorial führt (Bruchrechnung Stufe 1, nahe am Startpunkt Marktplatz). */
export const TUTORIAL_LEHRKRAFT = 'frau-bruchmann';
/** Nur in Zahlenheim (Welt 1, Jgst. 5/6). */
export const TUTORIAL_KARTE = 'zahlenheim';
const ZIEL_KLASSE = 'tutorial-ziel';

/** Was das Tutorial vom HUD braucht (Teilmenge von `Hud`). */
export interface TutorialHud {
  readonly isBookOpen: boolean;
  /** Menü, Dialog oder Buch offen (Welt pausiert). */
  readonly isPaused: boolean;
  readonly inWeltenauswahl: boolean;
  readonly openDialogProviderId: string | null;
  setPaused(paused: boolean): void;
  einblenden(items: readonly Einblendung[]): void;
}

export interface TutorialOptionen {
  readonly touch: boolean;
  /** Im E2E-Build nur auf Anforderung (`?tutorial=an`), damit bestehende Tests ohne Sprechblase laufen. */
  readonly erlaubt: boolean;
}

export class TutorialSteuerung {
  private stand: TutorialStand = 'fertig';
  private readonly root: HTMLElement | null = null;
  private readonly kopf: HTMLElement | null = null;
  private readonly text: HTMLElement | null = null;
  private readonly fertigKnopf: HTMLButtonElement | null = null;
  private readonly tippKnopf: HTMLButtonElement | null = null;
  private readonly menueKnopf: HTMLButtonElement | null = null;
  private eingeklappt = false;
  private weg = 0;
  private letzte: { x: number; y: number } | null = null;
  private renderSchluessel = '';
  private ziele: HTMLElement[] = [];
  /** In diesem Tab als neues Spiel begonnen: Ersthinweise aktiv. */
  private neuesSpiel = false;
  private readonly hinweise: Set<string>;
  private readonly aktiv: boolean;
  private readonly aufraeumen: (() => void)[] = [];

  constructor(
    private readonly hudRoot: HTMLElement,
    private readonly hud: TutorialHud,
    private readonly core: GameCore,
    private readonly missions: MissionController,
    progress: ProgressStore | null,
    private readonly opt: TutorialOptionen,
  ) {
    this.aktiv = opt.erlaubt && !!progress && core.map.data.id === TUTORIAL_KARTE;
    this.hinweise = hinweiseLesen();
    if (!this.aktiv) return;

    const gemerkt = standLesen();
    if (gemerkt === null && sameProgress(progress!.state, emptyProgress())) this.stand = 'laufen';
    else if (gemerkt !== null) this.stand = gemerkt;
    this.neuesSpiel = this.stand !== 'fertig' || gemerkt !== null;
    if (this.stand !== 'fertig') standSchreiben(this.stand);

    const root = document.createElement('div');
    root.className = 'tutorial';
    root.dataset['testid'] = 'tutorial';
    root.setAttribute('role', 'region');
    root.setAttribute('aria-label', 'Tutorial');
    root.hidden = true;
    root.innerHTML = `
      <div class="tutorial-blase" data-testid="tutorial-blase">
        <p class="tutorial-kopf" data-testid="tutorial-kopf"></p>
        <p class="tutorial-text" data-testid="tutorial-text" aria-live="polite"></p>
        <div class="tutorial-tasten">
          <button type="button" class="tutorial-knopf tutorial-leise" data-testid="tutorial-ausblenden">Ausblenden</button>
          <button type="button" class="tutorial-knopf tutorial-leise" data-testid="tutorial-ueberspringen">Tutorial überspringen</button>
          <button type="button" class="tutorial-knopf" data-testid="tutorial-fertig" hidden>Fertig</button>
        </div>
      </div>
      <button type="button" class="tutorial-tipp" data-testid="tutorial-tipp" aria-label="Tutorial-Hinweis wieder einblenden" hidden>Tipp</button>`;
    (hudRoot.parentElement ?? document.body).append(root);
    this.root = root;
    this.kopf = root.querySelector('[data-testid="tutorial-kopf"]');
    this.text = root.querySelector('[data-testid="tutorial-text"]');
    this.fertigKnopf = root.querySelector('[data-testid="tutorial-fertig"]');
    this.tippKnopf = root.querySelector('[data-testid="tutorial-tipp"]');
    const on = (el: Element | null, fn: () => void): void => {
      if (!el) return;
      el.addEventListener('click', fn);
      this.aufraeumen.push(() => el.removeEventListener('click', fn));
    };
    on(root.querySelector('[data-testid="tutorial-ausblenden"]'), () => this.einklappen(true));
    on(this.tippKnopf, () => this.einklappen(false));
    on(root.querySelector('[data-testid="tutorial-ueberspringen"]'), () => this.beenden(true));
    on(this.fertigKnopf, () => this.beenden(false));

    // Menüpunkt „Tutorial ansehen“ vor „Zur Weltenauswahl“ (Aufbau des Menüs bleibt sonst unverändert).
    const worlds = hudRoot.querySelector<HTMLElement>('[data-testid="menu-worlds"]');
    if (worlds) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'menu-resume menu-tutorial';
      b.dataset['testid'] = 'menu-tutorial';
      b.textContent = 'Tutorial ansehen';
      worlds.before(b);
      this.menueKnopf = b;
      on(b, () => this.neuStarten());
    }
  }

  /** Aktueller Stand (Testschnittstelle). */
  get aktuellerStand(): TutorialStand {
    return this.stand;
  }

  /** Navi-Ziel des Tutorials (nur im Schritt „Lehrkraft finden“): die Lehrkraft des ersten Auftrags. */
  get naviZiel(): { readonly x: number; readonly y: number; readonly raum?: string } | null {
    if (this.stand !== 'lehrkraft') return null;
    const p = this.core.providers.find((q) => q.id === TUTORIAL_LEHRKRAFT);
    return p ? { x: p.x, y: p.y } : null;
  }

  /** Je Bild aus der Szene. */
  update(): void {
    if (!this.aktiv) return;
    this.ersthinweise();
    if (this.stand === 'fertig') return this.anzeigen();
    const t = this.core.getCameraTarget();
    if (this.letzte) this.weg += Math.hypot(t.x - this.letzte.x, t.y - this.letzte.y);
    this.letzte = { x: t.x, y: t.y };
    const naechster = weiter(this.stand, this.beobachten());
    if (naechster !== this.stand) {
      this.stand = naechster;
      this.weg = 0;
      this.eingeklappt = false;
      standSchreiben(naechster);
    }
    this.anzeigen();
  }

  /** Tutorial von vorn (Menüpunkt). Schließt das Menü. */
  neuStarten(): void {
    if (!this.aktiv) return;
    this.hud.setPaused(false);
    this.stand = 'laufen';
    this.weg = 0;
    this.letzte = null;
    this.eingeklappt = false;
    this.neuesSpiel = true;
    standSchreiben('laufen');
    this.anzeigen();
  }

  destroy(): void {
    for (const f of this.aufraeumen.splice(0)) f();
    this.zieleSetzen([]);
    this.root?.remove();
    this.menueKnopf?.remove();
  }

  private beobachten(): Beobachtung {
    const dialogId = this.hud.openDialogProviderId;
    const lehrkraftDialog = dialogId !== null && this.core.providers.some((p) => p.id === dialogId && p.kind === 'teacher');
    const menue = this.hudRoot.querySelector<HTMLElement>('[data-testid="menu"]');
    const code = this.hudRoot.querySelector<HTMLElement>('[data-testid="save-panel"]');
    const menueOffen = !!menue && !menue.hidden && !this.hud.inWeltenauswahl;
    return {
      weg: this.weg,
      lehrkraftDialog,
      auftrag: this.missions.state.status,
      buchOffen: this.hud.isBookOpen,
      menueOffen,
      codeSichtbar: menueOffen && !!code && !code.hidden,
    };
  }

  private einklappen(ja: boolean): void {
    this.eingeklappt = ja;
    this.anzeigen();
    if (!ja) this.root?.querySelector<HTMLElement>('[data-testid="tutorial-ausblenden"]')?.focus({ preventScroll: true });
  }

  private beenden(uebersprungen: boolean): void {
    this.stand = 'fertig';
    standSchreiben('fertig');
    this.anzeigen();
    if (uebersprungen) this.hud.einblenden([{ text: 'Tutorial übersprungen', zusatz: 'Du findest es jederzeit im Menü.' }]);
  }

  private anzeigen(): void {
    const root = this.root;
    if (!root) return;
    const sichtbar = this.stand !== 'fertig' && !this.hud.inWeltenauswahl;
    // Über offenen Menüs und Dialogen rückt die Sprechblase nach oben, damit sie deren Knöpfe nicht verdeckt.
    const lage = this.stand === 'fertig' ? undefined : TUTORIAL_TEXTE[this.stand].lage;
    const aufgabe = lage === 'aufgabe';
    const oben = !aufgabe && (lage === 'oben' || this.hud.isPaused);
    const key = `${sichtbar}|${this.stand}|${this.eingeklappt}|${oben}|${aufgabe}`;
    if (key !== this.renderSchluessel) {
      this.renderSchluessel = key;
      root.hidden = !sichtbar;
      if (sichtbar && this.stand !== 'fertig') {
        const t = TUTORIAL_TEXTE[this.stand];
        root.dataset['schritt'] = this.stand;
        root.classList.toggle('tutorial-oben', oben);
        root.classList.toggle('tutorial-aufgabe', aufgabe);
        root.classList.toggle('tutorial-eingeklappt', this.eingeklappt);
        this.kopf!.textContent = `Tutorial · Schritt ${schrittNummer(this.stand)} von ${SCHRITT_ANZAHL}`;
        this.text!.textContent = this.opt.touch ? t.touch : t.tasten;
        this.fertigKnopf!.hidden = !t.fertig;
        this.tippKnopf!.hidden = !this.eingeklappt;
      }
    }
    if (!sichtbar || this.stand === 'fertig') {
      this.zieleSetzen([]);
      return;
    }
    // Hervorhebungen je Bild neu zuordnen: Dialogknöpfe entstehen beim Öffnen des Dialogs neu.
    const ziele = TUTORIAL_TEXTE[this.stand].ziele;
    const ids = (this.opt.touch ? ziele?.touch : ziele?.tasten) ?? [];
    const els = ids.map((id) => this.hudRoot.querySelector<HTMLElement>(`[data-testid="${id}"]`)).filter((e): e is HTMLElement => !!e);
    this.zieleSetzen(els);
  }

  private zieleSetzen(els: HTMLElement[]): void {
    if (els.length === this.ziele.length && els.every((e, i) => e === this.ziele[i])) return;
    for (const e of this.ziele) e.classList.remove(ZIEL_KLASSE);
    for (const e of els) e.classList.add(ZIEL_KLASSE);
    this.ziele = els;
  }

  /** Einmalige Hinweise beim ersten Kontakt mit Fahrzeug bzw. Innenraum (nur in einem neuen Spiel). */
  private ersthinweise(): void {
    if (!this.neuesSpiel || this.hud.inWeltenauswahl) return;
    if (!this.hinweise.has('fahrzeug') && this.core.mode === 'onFoot' && this.core.getContextActions().some((a) => a.label === 'Einsteigen')) this.hinweis('fahrzeug');
    if (!this.hinweise.has('raum') && this.core.interiorId !== null) this.hinweis('raum');
  }

  private hinweis(id: ErsthinweisId): void {
    const h = ERSTHINWEISE[id];
    this.hinweise.add(id);
    hinweiseSchreiben(this.hinweise);
    this.hud.einblenden([{ text: h.text, zusatz: this.opt.touch ? h.touch : h.tasten }]);
  }
}
