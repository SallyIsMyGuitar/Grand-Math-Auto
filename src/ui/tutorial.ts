// TU-2: Einführung „Dein erster Tag in Zahlenheim“ (Game Director 21.12.2026). Mia führt in der Spielwelt: Sprechblase über
// ihrem Kopf, kein Kasten über Dialogen. Jederzeit überspringbar und im Menü erneut abrufbar. Die Sprechblase liegt außerhalb
// der HUD-Wurzel; HUD-Elemente werden nur gelesen bzw. über eine Hervorhebungsklasse angefasst.

import './tutorial.css';
import type { GameCore } from '../game/core';
import type { MissionController } from '../missions/controller';
import type { MathTask } from '../math/types';
import { PLAYER } from '../config';
import type { NaviZiel } from '../game/navi';
import { istNeuesSpiel, type ProgressStore } from '../progress';
import { buchSchonDa, weiter, type Beobachtung, type TutorialStand } from '../tutorial/ablauf';
import { buchErhaltenLesen, buchErhaltenSchreiben, hinweiseLesen, hinweiseSchreiben, standLesen, standSchreiben } from '../tutorial/merker';
import { FOLGE_ABSTAND, MIA_NAME, MIA_PLATZ, SPRUNG_ABSTAND, type Mia } from '../tutorial/mia';
import { ERSTER_AUFTRAG, ERSTHINWEISE, MIA_TEXTE, eingabeHinweis, type ErsthinweisId, type MiaText } from '../tutorial/texte';
import { segmentClear } from '../world/collision';
import type { Vec2 } from '../world/types';
import type { Einblendung } from './einblendungen';
import type { ErsterAuftrag, HudEinfuehrung } from './hud';

/** Lehrkraft, zu der Mia führt (Bruchrechnung Stufe 1, nahe am Startpunkt Marktplatz). */
export const TUTORIAL_LEHRKRAFT = 'frau-bruchmann';
const ZIEL_KLASSE = 'tutorial-ziel';
/** So nah muss die Spielfigur Mia zur Begrüßung kommen. */
const GRUSS_ABSTAND = 56;
/** Mias Platz neben der Lehrkraft (relativ), sodass die Spielfigur Platz zum Ansprechen hat. */
const NEBEN_LEHRKRAFT: Vec2 = { x: 34, y: 20 };
/** Lesezeit: „Komm mit“ steht mindestens so lange; erst nach längerem Warten ruft Mia nach. */
const LESEZEIT_MS = 3500;
const RUFEN_NACH_MS = 6000;
/** Weg, nach dem die Steuerungshilfe (Joystick bzw. WASD) verschwindet. */
const LAUF_WEG = 64;

/** Was die Einführung vom HUD braucht (Teilmenge von `Hud`). */
export interface TutorialHud {
  readonly isBookOpen: boolean;
  /** Menü, Dialog oder Buch offen (Welt pausiert). */
  readonly isPaused: boolean;
  readonly inWeltenauswahl: boolean;
  /** Erfolgsanimation läuft: Mia wartet mit ihrem Satz. */
  readonly erfolgLaeuft: boolean;
  /** Anbieter des offenen Dialogs. */
  readonly openDialogProviderId: string | null;
  einfuehrung: HudEinfuehrung | null;
  setPaused(paused: boolean): void;
  einblenden(items: readonly Einblendung[]): void;
}

export interface TutorialOptionen {
  readonly touch: boolean;
  /** Im E2E-Build nur auf Anforderung (`?tutorial=an`), damit bestehende Tests ohne Mia laufen. */
  readonly erlaubt: boolean;
  /** Laufweg im Freien (Navi). */
  readonly weg: (von: Vec2, nach: Vec2) => readonly Vec2[];
  /** Weltpunkt → Bildschirmpunkt (CSS-Pixel). */
  readonly aufBildschirm: (x: number, y: number) => Vec2;
}

/** Schritte, in denen Mia der Spielfigur folgt. */
const FOLGT: ReadonlySet<TutorialStand> = new Set(['freuen', 'geschenk', 'code', 'abschied']);

export class TutorialSteuerung implements HudEinfuehrung {
  private stand: TutorialStand = 'fertig';
  private readonly mia: Mia | null;
  private readonly aktiv: boolean;
  private readonly blase: HTMLElement | null = null;
  private readonly text: HTMLElement | null = null;
  private readonly weiterKnopf: HTMLButtonElement | null = null;
  private readonly ueberspringen: HTMLButtonElement | null = null;
  private readonly tastenHilfe: HTMLElement | null = null;
  private readonly menueKnopf: HTMLButtonElement | null = null;
  private weg = 0;
  private schrittSeit = 0;
  private wartetSeit: number | null = null;
  private letzte: Vec2 | null = null;
  private bestaetigt = false;
  private angesprochen = false;
  private gezeigt: MiaText | null = null;
  private breite = 0;
  private hoehe = 0;
  /** Spalte mit Menü- und Buchknopf oben rechts: linke Kante und Unterkante (Bildschirm). */
  private knopfspalte = { links: Infinity, unten: 0 };
  private ziele: HTMLElement[] = [];
  /** In diesem Tab als neues Spiel begonnen: Ersthinweise aktiv. */
  private neuesSpiel = false;
  private buchErhalten: boolean;
  private readonly hinweise: Set<string>;
  private readonly aufraeumen: (() => void)[] = [];

  constructor(
    private readonly hudRoot: HTMLElement,
    private readonly hud: TutorialHud,
    private readonly core: GameCore,
    private readonly missions: MissionController,
    private readonly progress: ProgressStore | null,
    private readonly opt: TutorialOptionen,
  ) {
    this.mia = core.mia;
    this.aktiv = opt.erlaubt && !!progress && !!this.mia;
    this.hinweise = hinweiseLesen();
    this.buchErhalten = buchErhaltenLesen();
    if (!this.aktiv) return;

    const gemerkt = standLesen();
    if (gemerkt === null && istNeuesSpiel(progress!.state)) this.stand = 'ankommen';
    else if (gemerkt !== null) this.stand = gemerkt;
    this.neuesSpiel = this.stand !== 'fertig' || gemerkt !== null;
    if (this.stand !== 'fertig') standSchreiben(this.stand);

    const blase = document.createElement('div');
    blase.className = 'mia-blase';
    blase.dataset['testid'] = 'tutorial';
    blase.hidden = true;
    blase.innerHTML = `
      <p class="mia-name">${MIA_NAME}</p>
      <p class="mia-text" data-testid="tutorial-text" aria-live="polite"></p>
      <button type="button" class="mia-weiter" data-testid="tutorial-weiter" hidden>${opt.touch ? 'Weiter' : 'Weiter (Enter)'}</button>`;
    (hudRoot.parentElement ?? document.body).append(blase);
    this.blase = blase;
    this.text = blase.querySelector('[data-testid="tutorial-text"]');
    this.weiterKnopf = blase.querySelector('[data-testid="tutorial-weiter"]');

    // „Einführung überspringen“ unter dem Statusblock; mit dem HUD bei offenen Dialogen gesperrt.
    const ueber = document.createElement('button');
    ueber.type = 'button';
    ueber.className = 'einfuehrung-ueberspringen';
    ueber.dataset['testid'] = 'tutorial-ueberspringen';
    ueber.textContent = 'Einführung überspringen';
    ueber.hidden = true;
    hudRoot.querySelector('.hud-links-oben')?.append(ueber);
    this.ueberspringen = ueber;

    // Rechner: Tastenkappen; auf dem iPad pulsiert der Joystick.
    if (!opt.touch) {
      const hilfe = document.createElement('div');
      hilfe.className = 'lauf-tasten';
      hilfe.dataset['testid'] = 'tutorial-lauftasten';
      hilfe.setAttribute('role', 'img');
      hilfe.setAttribute('aria-label', 'Laufen mit W, A, S, D oder den Pfeiltasten');
      hilfe.innerHTML = '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>';
      hilfe.hidden = true;
      hudRoot.append(hilfe);
      this.tastenHilfe = hilfe;
    }

    const on = (el: EventTarget | null, typ: string, fn: (e: Event) => void): void => {
      if (!el) return;
      el.addEventListener(typ, fn);
      this.aufraeumen.push(() => el.removeEventListener(typ, fn));
    };
    on(this.weiterKnopf, 'click', () => this.bestaetigen());
    on(ueber, 'click', () => this.beenden(true));
    on(window, 'keydown', (e) => {
      const ke = e as KeyboardEvent;
      // Auf einer fokussierten Schaltfläche löst Enter bereits deren Klick aus.
      if (ke.code !== 'Enter' || ke.repeat || this.hud.isPaused || ke.target instanceof HTMLButtonElement) return;
      this.bestaetigen();
    });

    // Menüpunkt „Einführung ansehen“ vor „Zur Weltenauswahl“ (Aufbau des Menüs bleibt sonst unverändert).
    const worlds = hudRoot.querySelector<HTMLElement>('[data-testid="menu-worlds"]');
    if (worlds) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'menu-resume menu-tutorial menu-zweit';
      b.dataset['testid'] = 'menu-tutorial';
      b.textContent = 'Einführung ansehen';
      worlds.before(b);
      this.menueKnopf = b;
      on(b, 'click', () => this.neuStarten());
    }
    // Abschluss als Ereignis statt je Bild: Bei niedriger Bildrate liegt zwischen Übersicht und Rückkehr kein Bild.
    this.aufraeumen.push(
      missions.onCompleted((e) => {
        if (!e.mission.zweck && (this.stand === 'ankommen' || this.stand === 'mitgehen' || this.stand === 'rechnen')) this.wechseln('geloest');
      }),
    );
    hud.einfuehrung = this;
    this.miaAufstellen();
  }

  /** Aktueller Stand (Testschnittstelle). */
  get aktuellerStand(): TutorialStand {
    return this.stand;
  }

  // ---------- Vorgaben für das HUD ----------

  get buchGesperrt(): boolean {
    return !this.buchErhalten && !buchSchonDa(this.stand);
  }

  ersterAuftrag(providerId: string): ErsterAuftrag | null {
    if (this.stand !== 'ankommen' && this.stand !== 'mitgehen') return null;
    const { begruessung, titel, groesse } = ERSTER_AUFTRAG;
    return { titel, groesse, ...(providerId === TUTORIAL_LEHRKRAFT ? { begruessung } : {}) };
  }

  eingabeHinweis(task: MathTask): string | null {
    // Beim Öffnen des Aufgabenfensters steht der Schritt noch auf „mitgehen“ (die Beobachtung folgt im nächsten Bild).
    return this.stand === 'ankommen' || this.stand === 'mitgehen' || this.stand === 'rechnen' ? eingabeHinweis(task.answerType, this.opt.touch) : null;
  }

  // ---------- Schnittstelle der Szene ----------

  /** Navi-Ziel: zu Mia, solange sie auf die Begrüßung wartet, danach zur Lehrkraft des ersten Auftrags. */
  get naviZiel(): NaviZiel | null {
    if (this.stand === 'ankommen' && this.mia) return { x: this.mia.x, y: this.mia.y };
    if (this.stand !== 'mitgehen') return null;
    return this.lehrkraft();
  }

  /** Mia angesprochen; true, wenn die Einführung läuft (dann kein Tippdialog). */
  miaAngesprochen(): boolean {
    if (!this.aktiv || this.stand === 'fertig') return false;
    this.angesprochen = true;
    this.bestaetigen();
    return true;
  }

  /** Je Bild aus der Szene. */
  update(): void {
    if (!this.aktiv) return;
    this.ersthinweise();
    if (this.stand !== 'fertig') {
      const t = this.core.getCameraTarget();
      if (this.letzte) this.weg += Math.hypot(t.x - this.letzte.x, t.y - this.letzte.y);
      this.letzte = { x: t.x, y: t.y };
      const naechster = weiter(this.stand, this.beobachten());
      this.bestaetigt = false;
      this.angesprochen = false;
      if (naechster === 'fertig') this.beenden(false);
      else if (naechster !== this.stand) this.wechseln(naechster);
      this.miaFolgen();
    }
    this.anzeigen();
  }

  /** Einführung von vorn (Menüpunkt). Schließt das Menü; Mia kommt zur Spielfigur. */
  neuStarten(): void {
    if (!this.aktiv) return;
    // Beim Wiederholen bleibt das Buch da.
    this.buchMerken();
    this.hud.setPaused(false);
    this.weg = 0;
    this.letzte = null;
    this.neuesSpiel = true;
    this.wechseln('ankommen');
    this.miaHeranholen(FOLGE_ABSTAND);
    this.anzeigen();
  }

  destroy(): void {
    for (const f of this.aufraeumen.splice(0)) f();
    this.zieleSetzen([]);
    this.hudRoot.classList.remove('mia-spricht');
    this.blase?.remove();
    this.ueberspringen?.remove();
    this.tastenHilfe?.remove();
    this.menueKnopf?.remove();
    if (this.hud.einfuehrung === this) this.hud.einfuehrung = null;
  }

  // ---------- Ablauf ----------

  private beobachten(): Beobachtung {
    const menue = this.hudRoot.querySelector<HTMLElement>('[data-testid="menu"]');
    const code = this.hudRoot.querySelector<HTMLElement>('[data-testid="save-panel"]');
    const menueOffen = !!menue && !menue.hidden && !this.hud.inWeltenauswahl;
    const s = this.spieler();
    const st = this.missions.state;
    return {
      beiMia: this.angesprochen || (!!s && Math.hypot(s.x - this.mia!.x, s.y - this.mia!.y) <= GRUSS_ABSTAND),
      bestaetigt: this.bestaetigt,
      // Zugangsrätsel und Spezialmissionen zählen nicht als erster Auftrag.
      auftrag: st.status === 'idle' || st.mission.zweck ? 'idle' : st.status,
      buchOffen: this.hud.isBookOpen,
      menueOffen,
      codeSichtbar: menueOffen && !!code && !code.hidden,
    };
  }

  private bestaetigen(): void {
    if (this.hud.erfolgLaeuft) return;
    if (this.stand === 'freuen' || this.stand === 'abschied') this.bestaetigt = true;
  }

  private wechseln(stand: TutorialStand): void {
    this.stand = stand;
    this.schrittSeit = performance.now();
    standSchreiben(stand);
    if (stand === 'geschenk') this.buchMerken();
    if (stand === 'mitgehen') this.zurLehrkraft();
  }

  private beenden(uebersprungen: boolean): void {
    this.buchMerken();
    this.stand = 'fertig';
    standSchreiben('fertig');
    const m = this.mia!;
    m.gehen(this.opt.weg(m, MIA_PLATZ));
    this.anzeigen();
    if (uebersprungen) this.hud.einblenden([{ text: 'Einführung übersprungen', zusatz: 'Du findest sie jederzeit im Menü. Mia hilft dir am Brunnen.' }]);
  }

  private buchMerken(): void {
    if (this.buchErhalten) return;
    this.buchErhalten = true;
    buchErhaltenSchreiben();
  }

  // ---------- Mia ----------

  /** Spielfigur zu Fuß im Freien, sonst null. */
  private spieler(): Vec2 | null {
    return this.core.mode === 'onFoot' && this.core.interiorId === null ? this.core.player : null;
  }

  private lehrkraft(): Vec2 | null {
    const p = this.core.providers.find((q) => q.id === TUTORIAL_LEHRKRAFT);
    return p ? { x: p.x, y: p.y } : null;
  }

  private nebenLehrkraft(): Vec2 {
    const p = this.lehrkraft() ?? MIA_PLATZ;
    return { x: p.x + NEBEN_LEHRKRAFT.x, y: p.y + NEBEN_LEHRKRAFT.y };
  }

  /** Nach dem Laden der Szene (auch nach Neuladen im selben Tab) steht Mia passend zum Schritt. */
  private miaAufstellen(): void {
    if (this.stand === 'mitgehen') this.zurLehrkraft();
    else if (this.stand !== 'ankommen' && this.stand !== 'fertig') this.mia!.stellen(this.nebenLehrkraft());
  }

  private zurLehrkraft(): void {
    this.mia!.gehen(this.opt.weg(this.mia!, this.nebenLehrkraft()), true);
  }

  private miaFolgen(): void {
    if (this.hud.isPaused) return;
    if (FOLGT.has(this.stand) && this.mia!.amZiel) this.miaHeranholen(FOLGE_ABSTAND);
  }

  /** Mia zur Spielfigur schicken, wenn diese weiter als `ab` entfernt ist; von weit weg erscheint sie in der Nähe. */
  private miaHeranholen(ab: number): void {
    const s = this.spieler();
    const m = this.mia!;
    if (!s) return;
    const d = Math.hypot(s.x - m.x, s.y - m.y);
    if (d <= ab) return;
    const platz = this.freierPlatzNeben(s);
    if (!platz) return;
    if (d > SPRUNG_ABSTAND) m.stellen(platz);
    else m.gehen(this.opt.weg(m, platz));
  }

  private freierPlatzNeben(s: Vec2): Vec2 | null {
    for (const r of [44, 32]) {
      for (let i = 0; i < 8; i++) {
        const w = (i * Math.PI) / 4;
        const p = { x: s.x + Math.cos(w) * r, y: s.y + Math.sin(w) * r };
        if (segmentClear(s, p, PLAYER.radius, this.core.map.playerColliders)) return p;
      }
    }
    return null;
  }

  // ---------- Anzeige ----------

  private miaSatz(): MiaText | null {
    switch (this.stand) {
      case 'mitgehen': {
        const m = this.mia!;
        const jetzt = performance.now();
        this.wartetSeit = m.wartet ? (this.wartetSeit ?? jetzt) : null;
        if (jetzt - this.schrittSeit < LESEZEIT_MS) return 'mitgehen';
        if (m.amZiel) return 'da';
        return this.wartetSeit !== null && jetzt - this.wartetSeit > RUFEN_NACH_MS ? 'warten' : 'mitgehen';
      }
      case 'abschied':
        return this.progress!.state.teachers[TUTORIAL_LEHRKRAFT].stars[0] ? 'abschiedMitStern' : 'abschied';
      case 'ankommen':
      case 'freuen':
      case 'geschenk':
      case 'code':
        return this.stand;
      default:
        return null;
    }
  }

  private anzeigen(): void {
    const blase = this.blase;
    if (!blase || !this.mia) return;
    const laeuft = this.stand !== 'fertig';
    this.mia.winkt = this.stand === 'ankommen' || this.stand === 'abschied';
    setzeVerborgen(this.ueberspringen, !laeuft);
    const laufhilfe = this.stand === 'ankommen' && this.weg < LAUF_WEG && !this.hud.isPaused;
    setzeVerborgen(this.tastenHilfe, !laufhilfe);

    const satz = this.hud.isPaused || this.hud.inWeltenauswahl || this.hud.erfolgLaeuft ? null : this.miaSatz();
    if (satz !== this.gezeigt) {
      this.gezeigt = satz;
      blase.hidden = satz === null;
      this.hudRoot.classList.toggle('mia-spricht', satz !== null);
      if (satz) {
        blase.dataset['schritt'] = this.stand;
        this.text!.textContent = MIA_TEXTE[satz][this.opt.touch ? 'touch' : 'tasten'];
        this.weiterKnopf!.hidden = this.stand !== 'freuen' && this.stand !== 'abschied';
        this.breite = blase.offsetWidth;
        this.hoehe = blase.offsetHeight;
        const knoepfe = ['menu-button', 'buch-button']
          .map((id) => this.hudRoot.querySelector(`[data-testid="${id}"]`)?.getBoundingClientRect())
          .filter((k): k is DOMRect => !!k && k.width > 0);
        this.knopfspalte = { links: Math.min(...knoepfe.map((k) => k.left)), unten: Math.max(0, ...knoepfe.map((k) => k.bottom)) };
      }
    }
    if (satz) this.blaseSetzen(blase);
    this.zieleSetzen(laeuft ? this.hervorhebungen(laufhilfe) : []);
  }

  /** Sprechblase über Mias Kopf; ist sie nicht im Bild (Innenraum, Fahrzeug, weit weg), oben in der Mitte ohne Zipfel. */
  private blaseSetzen(blase: HTMLElement): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const p = this.opt.aufBildschirm(this.mia!.x, this.mia!.y - 20);
    const imBild = this.core.interiorId === null && p.x > 24 && p.x < w - 24 && p.y > 24 && p.y < h - 8;
    // Steht die Lehrkraft links neben Mia, rückt die Blase nach rechts und verdeckt sie nicht.
    const l = this.lehrkraft();
    const links = !!l && this.mia!.x - l.x > 0 && this.mia!.x - l.x < 90 && Math.abs(this.mia!.y - l.y) < 90;
    const y = imBild ? Math.max(12, p.y - this.hoehe - 18) : 84;
    // Oben rechts bleiben Menü- und Buchknopf frei, auf die Mia zeigt (BA-7).
    const rechts = y < this.knopfspalte.unten + 8 ? Math.min(w, this.knopfspalte.links) : w;
    const x = imBild ? klemmen(p.x - (links ? 32 : this.breite / 2), 12, Math.max(12, rechts - this.breite - 12)) : (w - this.breite) / 2;
    blase.classList.toggle('mia-blase--fern', !imBild);
    blase.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    blase.style.setProperty('--zipfel', `${Math.round(klemmen(p.x - x, 30, this.breite - 30))}px`);
  }

  private hervorhebungen(laufhilfe: boolean): HTMLElement[] {
    const ids: string[] = [];
    if (laufhilfe && this.opt.touch) ids.push('joystick');
    // Nur bei Frau Bruchmann: Auf dem Weg stehen Marktstände, deren „Sprechen“ sonst ebenso hervorgehoben würde (BA-7).
    if (this.stand === 'mitgehen') {
      const t = this.core.getInteractionTarget();
      if (this.hud.openDialogProviderId === TUTORIAL_LEHRKRAFT) ids.push('dialog-accept');
      else if (!this.hud.isPaused && t?.kind === 'provider' && t.provider.id === TUTORIAL_LEHRKRAFT) ids.push('action1');
    }
    if (this.stand === 'freuen' && !this.hud.isPaused) ids.push('rang-anzeige');
    if (this.stand === 'geschenk') ids.push('buch-button');
    if (this.stand === 'code') ids.push(this.hud.isPaused ? 'menu-save' : 'menu-button');
    if (this.stand === 'codeNotieren') ids.push('save-copy');
    return ids.map((id) => this.hudRoot.querySelector<HTMLElement>(`[data-testid="${id}"]`)).filter((e): e is HTMLElement => !!e);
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

const klemmen = (v: number, min: number, max: number): number => Math.max(min, Math.min(max, v));

function setzeVerborgen(el: HTMLElement | null, verborgen: boolean): void {
  if (el && el.hidden !== verborgen) el.hidden = verborgen;
}
