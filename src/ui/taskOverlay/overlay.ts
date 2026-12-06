// Aufgabenoverlay (P2.3.2): wiederverwendbare Darstellung einer aktiven Mission.
//
// Das Overlay zeigt die aktuelle Aufgabe einer aktiven Mission und verändert den Missionszustand ausschließlich
// über die Zustandsfunktionen des Missionskerns (src/missions/state.ts). Es bewertet nichts selbst und ist
// unabhängig von Phaser, GameCore, GameScene und HUD. Die spätere Spielintegration (P2.3.3) öffnet es mit einem
// aktiven Missionszustand und erhält über Rückrufe das Ende (Abbruch bzw. Rückkehr in die Spielwelt).

import 'katex/dist/katex.min.css';
import './overlay.css';
import type { MathTask } from '../../math/types';
import { abandonMission } from '../../missions/state';
import type { ActiveMission, MissionState, MissionTask } from '../../missions/types';
import { el, focusableIn } from './dom';
import { renderFigureInto } from './figure';
import { setMath } from './math';

export interface TaskOverlayOptions {
  /** Elternelement des Overlays (Standard: document.body). */
  readonly parent?: HTMLElement;
  /** Nach bestätigtem Abbruch; der übergebene Zustand ist `idle`. Das Overlay ist dann bereits geschlossen. */
  readonly onAbandoned?: (state: MissionState) => void;
  /** Nach „Weiterspielen“ in der Abschlussübersicht; der übergebene Zustand ist `idle`. Das Overlay ist dann geschlossen. */
  readonly onReturnToWorld?: (state: MissionState) => void;
  /** Nach jeder Zustandsänderung (nur Beobachtung, keine Rückgabe). */
  readonly onStateChange?: (state: MissionState) => void;
}

let overlaySeq = 0;

export class TaskOverlay {
  private readonly parent: HTMLElement;
  private readonly options: TaskOverlayOptions;
  private root: HTMLElement | null = null;
  private abort: AbortController | null = null;
  private state: MissionState = { status: 'idle' };
  private previousFocus: Element | null = null;
  private confirmOpen = false;

  // Teile des Grundgerüsts (nur bei geöffnetem Overlay gesetzt)
  private titleEl!: HTMLElement;
  private countEl!: HTMLElement;
  private progressEl!: HTMLElement;
  private abortButton!: HTMLButtonElement;
  private panel!: HTMLElement;
  private left!: HTMLElement;
  private right!: HTMLElement;
  private confirmEl!: HTMLElement;
  private confirmStay!: HTMLButtonElement;
  private confirmAbort!: HTMLButtonElement;

  constructor(options: TaskOverlayOptions = {}) {
    this.options = options;
    this.parent = options.parent ?? document.body;
  }

  get isOpen(): boolean {
    return this.root !== null;
  }

  /** Aktueller Missionszustand (nach dem Schließen der zuletzt gemeldete). */
  getState(): MissionState {
    return this.state;
  }

  /** Wurzelelement für die spätere Einbindung (z. B. zentraler Overlaymechanismus); null, wenn geschlossen. */
  getRoot(): HTMLElement | null {
    return this.root;
  }

  /**
   * Öffnet das Overlay für eine aktive Mission. Ein bereits geöffnetes Overlay wird zuvor vollständig abgebaut
   * (keine doppelten Listener, kein doppeltes DOM).
   */
  open(state: MissionState, title: string): void {
    if (state.status !== 'active') {
      throw new Error('Das Aufgabenoverlay benötigt eine aktive Mission');
    }
    this.close();
    this.state = state;
    this.previousFocus = document.activeElement;
    this.abort = new AbortController();
    this.build(title);
    this.attachListeners(this.abort.signal);
    this.renderTask();
    this.focusInitial();
  }

  /** Schließt das Overlay und gibt alle Ressourcen frei; mehrfach aufrufbar. */
  close(): void {
    this.abort?.abort();
    this.abort = null;
    this.root?.remove();
    this.root = null;
    this.confirmOpen = false;
    const previous = this.previousFocus;
    this.previousFocus = null;
    if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
  }

  // -------------------------------------------------------------------------------------------------
  // Aufbau
  // -------------------------------------------------------------------------------------------------

  private build(title: string): void {
    const id = `gma-ov-${++overlaySeq}`;
    this.titleEl = el('h2', { class: 'gma-ov-title', text: title, attrs: { id: `${id}-title` } });
    this.countEl = el('span', { class: 'gma-ov-count', attrs: { 'data-ov': 'count' } });
    this.progressEl = el('div', { class: 'gma-ov-progress', attrs: { role: 'progressbar', 'data-ov': 'progress' } });
    this.abortButton = el('button', { class: 'gma-ov-btn gma-ov-btn-quiet', text: 'Mission abbrechen', attrs: { type: 'button', 'data-ov': 'abort' } });
    this.left = el('section', { class: 'gma-ov-left', attrs: { 'data-ov': 'left', 'aria-label': 'Aufgabe', tabindex: '0' } });
    this.right = el('section', { class: 'gma-ov-right', attrs: { 'data-ov': 'right', 'aria-label': 'Eingabe' } });

    this.confirmStay = el('button', { class: 'gma-ov-btn gma-ov-btn-primary', text: 'Weiter bearbeiten', attrs: { type: 'button', 'data-ov': 'confirm-stay' } });
    this.confirmAbort = el('button', { class: 'gma-ov-btn', text: 'Mission abbrechen', attrs: { type: 'button', 'data-ov': 'confirm-abort' } });
    this.confirmEl = el(
      'div',
      { class: 'gma-ov-confirm', attrs: { hidden: '', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': `${id}-ctitle`, 'aria-describedby': `${id}-ctext`, 'data-ov': 'confirm' } },
      el(
        'div',
        { class: 'gma-ov-confirm-box' },
        el('h3', { text: 'Mission wirklich abbrechen?', attrs: { id: `${id}-ctitle` } }),
        el('p', { text: 'Deine bisherigen Antworten dieser Mission werden dann nicht weiter verwendet. Du kannst die Mission später neu annehmen.', attrs: { id: `${id}-ctext` } }),
        el('div', { class: 'gma-ov-confirm-actions' }, this.confirmStay, this.confirmAbort),
      ),
    );

    this.panel = el(
      'div',
      { class: 'gma-ov-panel', attrs: { 'data-ov': 'panel' } },
      el('header', { class: 'gma-ov-head' }, el('div', { class: 'gma-ov-headtext' }, this.titleEl, this.countEl), this.progressEl, this.abortButton),
      el('div', { class: 'gma-ov-body', attrs: { 'data-ov': 'body' } }, this.left, this.right),
    );
    this.root = el(
      'div',
      { class: 'gma-ov', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': `${id}-title`, tabindex: '-1', 'data-ov': 'root' } },
      this.panel,
      this.confirmEl,
    );
    this.parent.append(this.root);
  }

  private attachListeners(signal: AbortSignal): void {
    // Tastatur: Aufnahme in der Erfassungsphase des Dokuments, damit keine Taste an die Spielsteuerung gelangt.
    document.addEventListener('keydown', (e) => this.onKeyDown(e), { capture: true, signal });
    document.addEventListener('keyup', (e) => this.onKeyUp(e), { capture: true, signal });
    // Fokusführung: Fokus außerhalb des Overlays wird zurückgeholt.
    document.addEventListener(
      'focusin',
      (e) => {
        if (this.root && e.target instanceof Node && !this.root.contains(e.target)) this.focusInitial();
      },
      { signal },
    );
    this.abortButton.addEventListener('click', () => this.requestAbort(), { signal });
    this.confirmStay.addEventListener('click', () => this.cancelAbort(), { signal });
    this.confirmAbort.addEventListener('click', () => this.confirmAbortNow(), { signal });
  }

  // -------------------------------------------------------------------------------------------------
  // Zustand
  // -------------------------------------------------------------------------------------------------

  private get mission(): ActiveMission {
    if (this.state.status === 'idle') throw new Error('Keine Mission');
    return this.state.mission;
  }

  private get current(): MissionTask {
    const t = this.mission.tasks[this.mission.currentIndex];
    if (t === undefined) throw new Error('Keine aktuelle Aufgabe');
    return t;
  }

  private setState(next: MissionState): void {
    this.state = next;
    this.options.onStateChange?.(next);
  }

  // -------------------------------------------------------------------------------------------------
  // Darstellung der Aufgabe
  // -------------------------------------------------------------------------------------------------

  private renderTask(): void {
    const mission = this.mission;
    const task: MathTask = this.current.task;
    const n = mission.tasks.length;
    const index = mission.currentIndex;
    this.countEl.textContent = `Aufgabe ${index + 1} von ${n}`;
    this.progressEl.setAttribute('aria-valuemin', '1');
    this.progressEl.setAttribute('aria-valuemax', String(n));
    this.progressEl.setAttribute('aria-valuenow', String(index + 1));
    this.progressEl.setAttribute('aria-label', `Aufgabe ${index + 1} von ${n}`);
    this.progressEl.replaceChildren(
      ...mission.tasks.map((_, i) => el('span', { class: `gma-ov-seg ${i < index ? 'done' : i === index ? 'now' : ''}`.trim() })),
    );

    this.left.replaceChildren(
      el('p', { class: 'gma-ov-badge', text: task.calculatorAllowed ? 'Taschenrechner erlaubt' : 'Ohne Taschenrechner', attrs: { 'data-ov': 'calc' } }),
      el('p', { class: 'gma-ov-prompt', text: task.prompt, attrs: { 'data-ov': 'prompt' } }),
    );
    if (task.promptFormula !== null) {
      const formula = el('div', { class: 'gma-ov-formula', attrs: { 'data-ov': 'formula' } });
      setMath(formula, task.promptFormula);
      this.left.append(formula);
    }
    if (task.figure !== null) {
      const figure = el('div', { class: 'gma-ov-figure', attrs: { 'data-ov': 'figure' } });
      renderFigureInto(figure, task.figure);
      this.left.append(figure);
    }
    this.left.scrollTop = 0;
    this.right.replaceChildren();
  }

  // -------------------------------------------------------------------------------------------------
  // Abbruch
  // -------------------------------------------------------------------------------------------------

  private requestAbort(): void {
    if (this.state.status !== 'active' || this.confirmOpen) return;
    this.confirmOpen = true;
    this.confirmEl.hidden = false;
    this.panel.setAttribute('inert', '');
    this.confirmStay.focus();
  }

  private cancelAbort(): void {
    if (!this.confirmOpen) return;
    this.confirmOpen = false;
    this.confirmEl.hidden = true;
    this.panel.removeAttribute('inert');
    this.abortButton.focus();
  }

  private confirmAbortNow(): void {
    if (!this.confirmOpen || this.state.status !== 'active') return;
    const next = abandonMission(this.state);
    this.setState(next);
    this.close();
    this.options.onAbandoned?.(next);
  }

  // -------------------------------------------------------------------------------------------------
  // Tastatur und Fokus
  // -------------------------------------------------------------------------------------------------

  private focusInitial(): void {
    if (!this.root) return;
    const first = this.confirmOpen ? this.confirmStay : (focusableIn(this.right)[0] ?? this.left);
    first.focus({ preventScroll: true });
  }

  private onKeyUp(e: KeyboardEvent): void {
    e.stopPropagation();
  }

  private onKeyDown(e: KeyboardEvent): void {
    // Keine Taste erreicht die Spielsteuerung, solange das Overlay offen ist.
    e.stopPropagation();
    if (!this.root) return;
    if (e.key === 'Tab') {
      this.trapTab(e);
      return;
    }
    if (this.confirmOpen && e.key === 'Escape') {
      e.preventDefault();
      this.cancelAbort();
    }
  }

  private trapTab(e: KeyboardEvent): void {
    const scope = this.confirmOpen ? this.confirmEl : this.root;
    if (!scope) return;
    const items = focusableIn(scope);
    if (items.length === 0) {
      e.preventDefault();
      return;
    }
    const first = items[0] as HTMLElement;
    const last = items[items.length - 1] as HTMLElement;
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !scope.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !scope.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  }
}
