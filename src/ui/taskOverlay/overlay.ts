// Aufgabenoverlay (P2.3.2): wiederverwendbare Darstellung einer aktiven Mission.
//
// Das Overlay zeigt die aktuelle Aufgabe einer aktiven Mission und verändert den Missionszustand ausschließlich
// über die Zustandsfunktionen des Missionskerns (src/missions/state.ts). Es bewertet nichts selbst und ist
// unabhängig von Phaser, GameCore, GameScene und HUD. Die spätere Spielintegration (P2.3.3) öffnet es mit einem
// aktiven Missionszustand und erhält über Rückrufe das Ende (Abbruch bzw. Rückkehr in die Spielwelt).

import 'katex/dist/katex.min.css';
import './overlay.css';
import type { AnswerChoice, MathTask } from '../../math/types';
import type { ValidationResult } from '../../math/validation';
import { abandonMission, submitAnswer } from '../../missions/state';
import type { ActiveMission, MissionState, MissionTask } from '../../missions/types';
import {
  EMPTY_INPUT,
  answerMeta,
  applyKey,
  choiceShowsText,
  displayText,
  keyToAction,
  serialize,
  type AnswerInput,
  type AnswerMeta,
  type KeyAction,
} from './answer';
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

/** Tasten des Ziffernblocks: [Beschriftung, Eingabeaktion, zugängliche Bezeichnung]. */
type KeyDef = readonly [label: string, action: KeyAction, name: string];
const digit = (d: string): KeyDef => [d, { type: 'char', ch: d }, `Ziffer ${d}`];
const MINUS_KEY: KeyDef = ['−', { type: 'char', ch: '-' }, 'Minuszeichen'];
const COMMA_KEY: KeyDef = [',', { type: 'char', ch: ',' }, 'Dezimalkomma'];
const SWITCH_KEY: KeyDef = ['⇅', { type: 'field', field: 'den' }, 'Zwischen Zähler und Nenner wechseln'];

export class TaskOverlay {
  private readonly parent: HTMLElement;
  private readonly options: TaskOverlayOptions;
  private root: HTMLElement | null = null;
  private abort: AbortController | null = null;
  private state: MissionState = { status: 'idle' };
  private previousFocus: Element | null = null;
  private confirmOpen = false;

  // Eingabe und Rückmeldung der aktuellen Aufgabe (werden bei jedem Aufgabenwechsel vollständig zurückgesetzt)
  private input: AnswerInput = EMPTY_INPUT;
  private lastSubmitted: string | null = null;
  private feedback: ValidationResult | null = null;
  private meta!: AnswerMeta;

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

  // Teile der aktuellen Aufgabe
  private fields: Partial<Record<'text' | 'num' | 'den', HTMLElement>> = {};
  private keys: HTMLButtonElement[] = [];
  private choiceButtons: HTMLButtonElement[] = [];
  private checkButton!: HTMLButtonElement;
  private feedbackEl!: HTMLElement;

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
    this.abortButton = el('button', { class: 'gma-ov-btn gma-ov-btn-quiet', text: 'Mission abbrechen', attrs: { type: 'button', 'data-ov': 'abort', 'data-native': '' } });
    this.left = el('section', { class: 'gma-ov-left', attrs: { 'data-ov': 'left', 'aria-label': 'Aufgabe', tabindex: '0' } });
    this.right = el('section', { class: 'gma-ov-right', attrs: { 'data-ov': 'right', 'aria-label': 'Eingabe' } });

    this.confirmStay = el('button', { class: 'gma-ov-btn gma-ov-btn-primary', text: 'Weiter bearbeiten', attrs: { type: 'button', 'data-ov': 'confirm-stay', 'data-native': '' } });
    this.confirmAbort = el('button', { class: 'gma-ov-btn', text: 'Mission abbrechen', attrs: { type: 'button', 'data-ov': 'confirm-abort', 'data-native': '' } });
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

  /** Eingaben sind nur für eine offene Aufgabe zulässig (nach `correct` gesperrt). */
  private get inputOpen(): boolean {
    return this.state.status === 'active' && this.current.progress.result === 'open';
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
    // Vollständiger Reset der Bearbeitung der vorigen Aufgabe.
    this.input = EMPTY_INPUT;
    this.lastSubmitted = null;
    this.feedback = null;
    this.meta = answerMeta(task);
    this.left.parentElement?.setAttribute('data-answer', task.answerType);
    this.fields = {};
    this.keys = [];
    this.choiceButtons = [];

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
    if (task.answerType !== 'single_choice') this.left.append(this.buildAnswerArea(task));
    this.feedbackEl = el('div', { class: 'gma-ov-feedback', attrs: { role: 'status', 'aria-live': 'polite', 'data-ov': 'feedback' } });
    this.left.append(this.feedbackEl);
    this.left.scrollTop = 0;

    this.checkButton = el('button', { class: 'gma-ov-btn gma-ov-btn-primary gma-ov-check', text: 'Antwort prüfen', attrs: { type: 'button', 'data-ov': 'check', 'data-native': '' } });
    this.checkButton.addEventListener('click', (e) => this.onAction(e, () => this.submit()), { signal: this.abort?.signal });
    this.right.replaceChildren(
      task.answerType === 'single_choice' ? this.buildChoices(task.choices ?? []) : this.buildKeypad(task.answerType),
      el('div', { class: 'gma-ov-actions' }, this.checkButton),
    );
    this.refresh();
  }

  // -------------------------------------------------------------------------------------------------
  // Antwortfelder und Eingabetastatur
  // -------------------------------------------------------------------------------------------------

  private makeField(id: 'text' | 'num' | 'den', label: string): HTMLElement {
    const field = el(
      'div',
      {
        class: 'gma-ov-field',
        attrs: { role: 'textbox', 'aria-readonly': 'true', 'aria-label': label, tabindex: '0', 'data-ov': `field-${id}` },
      },
      el('span', { class: 'gma-ov-field-text' }),
      el('span', { class: 'gma-ov-caret', attrs: { 'aria-hidden': 'true' } }),
    );
    const signal = this.abort?.signal;
    if (id !== 'text') {
      field.addEventListener('click', () => this.applyAction({ type: 'field', field: id }), { signal });
      field.addEventListener('focus', () => this.applyAction({ type: 'field', field: id }), { signal });
    }
    this.fields[id] = field;
    return field;
  }

  private buildAnswerArea(task: MathTask): HTMLElement {
    const m = this.meta;
    const area = el('div', { class: 'gma-ov-answer', attrs: { 'data-ov': 'answer', role: 'group', 'aria-label': 'Antwort' } });
    const part = (text: string, name: string): HTMLElement => el('span', { class: 'gma-ov-ans-text', text, attrs: { 'data-ov': name } });
    let core: HTMLElement;
    if (task.answerType === 'fraction') {
      core = el(
        'span',
        { class: 'gma-ov-fraction', attrs: { role: 'group', 'aria-label': 'Bruch' } },
        this.makeField('num', 'Zähler'),
        el('span', { class: 'gma-ov-bar', attrs: { 'aria-hidden': 'true', 'data-ov': 'bar' } }),
        this.makeField('den', 'Nenner'),
      );
    } else {
      core = this.makeField('text', 'Antwort');
    }
    if (m.solutionSet) {
      area.append(part('L = {', 'set-open'), core, part('}', 'set-close'));
      if (m.domain !== null) {
        const domain = el('span', { class: 'gma-ov-domain', attrs: { 'data-ov': 'domain' } });
        setMath(domain, `G = \\mathbb{${m.domain}}`);
        area.append(domain);
      }
    } else if (m.scaleForm === '1:?') {
      area.append(part('1 :', 'scale'), core);
    } else if (m.scaleForm === '?:1') {
      area.append(core, part(': 1', 'scale'));
    } else {
      area.append(core);
    }
    if (m.unit !== null) area.append(el('span', { class: 'gma-ov-unit', text: m.unit, attrs: { 'data-ov': 'unit' } }));
    return area;
  }

  private buildKeypad(answerType: 'number' | 'fraction'): HTMLElement {
    const rows: KeyDef[][] = [
      [digit('7'), digit('8'), digit('9')],
      [digit('4'), digit('5'), digit('6')],
      [digit('1'), digit('2'), digit('3')],
      [MINUS_KEY, digit('0'), answerType === 'number' ? COMMA_KEY : SWITCH_KEY],
    ];
    const keypad = el('div', { class: 'gma-ov-keypad', attrs: { role: 'group', 'aria-label': answerType === 'number' ? 'Zahleneingabe' : 'Bruch eingeben', 'data-ov': 'keypad' } });
    const make = (label: string, action: KeyAction, name: string, extra = ''): HTMLButtonElement => {
      const b = el('button', { class: `gma-ov-key ${extra}`.trim(), text: label, attrs: { type: 'button', 'aria-label': name, 'data-key': action.type === 'char' ? action.ch : action.type === 'field' ? 'switch' : action.type } });
      b.addEventListener('click', () => this.applyAction(action.type === 'field' && answerType === 'fraction' ? { type: 'field', field: this.input.active === 'num' ? 'den' : 'num' } : action), { signal: this.abort?.signal });
      this.keys.push(b);
      return b;
    };
    for (const row of rows) for (const [label, action, name] of row) keypad.append(make(label, action, name));
    keypad.append(
      make('⌫', { type: 'backspace' }, 'Letztes Zeichen löschen', 'gma-ov-key-wide'),
      make('Leeren', { type: 'clear' }, 'Eingabe leeren', 'gma-ov-key-wide gma-ov-key-text'),
    );
    return keypad;
  }

  private buildChoices(choices: readonly AnswerChoice[]): HTMLElement {
    const group = el('div', { class: 'gma-ov-choices', attrs: { role: 'radiogroup', 'aria-label': 'Antwortmöglichkeiten', 'data-ov': 'choices' } });
    for (const choice of choices) {
      const body = el('span', { class: 'gma-ov-choice-body' });
      const hasFormula = typeof choice.formula === 'string' && choice.formula !== '';
      if (choiceShowsText(choice.text, choice.formula)) body.append(el('span', { class: 'gma-ov-choice-text', text: choice.text }));
      if (hasFormula) {
        const f = el('span', { class: 'gma-ov-choice-formula' });
        setMath(f, choice.formula as string);
        body.append(f);
      }
      const b = el(
        'button',
        { class: 'gma-ov-choice', attrs: { type: 'button', role: 'radio', 'aria-checked': 'false', 'data-choice-id': choice.id } },
        el('span', { class: 'gma-ov-choice-mark', attrs: { 'aria-hidden': 'true' } }),
        el('span', { class: 'gma-ov-choice-id', text: choice.id, attrs: { 'aria-hidden': 'true' } }),
        body,
      );
      b.addEventListener('click', () => this.selectChoice(choice.id), { signal: this.abort?.signal });
      this.choiceButtons.push(b);
      group.append(b);
    }
    return group;
  }

  private selectChoice(id: string): void {
    if (!this.inputOpen || this.input.choice === id) return;
    this.input = { ...this.input, choice: id };
    this.lastSubmitted = null;
    this.refresh();
  }

  private moveChoice(delta: number): void {
    const ids = this.choiceButtons.map((b) => b.dataset['choiceId'] as string);
    const current = this.input.choice === null ? -1 : ids.indexOf(this.input.choice);
    const next = (current + delta + ids.length) % ids.length;
    this.selectChoice(ids[next] as string);
    this.choiceButtons[next]?.focus();
  }

  /** Wendet eine Eingabeaktion an (Touch und physische Tastatur laufen über dieselbe Funktion). */
  private applyAction(action: KeyAction): void {
    if (!this.inputOpen) return;
    const type = this.current.task.answerType;
    const next = applyKey(this.input, type, action);
    if (serialize(next, type) !== serialize(this.input, type)) this.lastSubmitted = null;
    this.input = next;
    this.refresh();
    if (action.type === 'field' && type === 'fraction') this.fields[next.active]?.focus({ preventScroll: true });
  }

  /** Aktualisiert Feldinhalte, aktive Markierung und Schaltflächen aus dem Eingabezustand. */
  private refresh(): void {
    const task = this.current.task;
    const open = this.inputOpen;
    const type = task.answerType;
    const set = (id: 'text' | 'num' | 'den', value: string, active: boolean): void => {
      const f = this.fields[id];
      if (!f) return;
      (f.querySelector('.gma-ov-field-text') as HTMLElement).textContent = displayText(value);
      f.classList.toggle('active', active && open);
      f.classList.toggle('locked', !open);
      f.setAttribute('aria-label', `${id === 'num' ? 'Zähler' : id === 'den' ? 'Nenner' : 'Antwort'}${value === '' ? ', leer' : `: ${displayText(value)}`}${active && open && type === 'fraction' ? ', aktiv' : ''}`);
    };
    if (type === 'number') set('text', this.input.text, true);
    if (type === 'fraction') {
      set('num', this.input.num, this.input.active === 'num');
      set('den', this.input.den, this.input.active === 'den');
    }
    for (const b of this.keys) b.disabled = !open;
    for (const b of this.choiceButtons) {
      const selected = b.dataset['choiceId'] === this.input.choice;
      b.setAttribute('aria-checked', String(selected));
      b.classList.toggle('selected', selected);
      b.disabled = !open;
      b.tabIndex = selected || (this.input.choice === null && b === this.choiceButtons[0]) ? 0 : -1;
    }
    this.checkButton.disabled = !open || serialize(this.input, type) === '';
    this.renderFeedback();
  }

  private renderFeedback(): void {
    const f = this.feedback;
    this.feedbackEl.dataset['state'] = f?.state ?? '';
    this.feedbackEl.textContent = f === null ? '' : f.message;
  }

  // -------------------------------------------------------------------------------------------------
  // Aktionen
  // -------------------------------------------------------------------------------------------------

  /** Schutz vor doppelter Verarbeitung: der zweite Klick eines schnellen Doppelklicks (detail > 1) wird ignoriert. */
  private onAction(e: MouseEvent, run: () => void): void {
    if (e.detail > 1) return;
    run();
  }

  private submit(): void {
    if (!this.inputOpen) return;
    const type = this.current.task.answerType;
    const value = serialize(this.input, type);
    // Leere Eingabe und unveränderte Wiederholung derselben Antwort lösen nichts aus.
    if (value === '' || value === this.lastSubmitted) return;
    this.lastSubmitted = value;
    const result = submitAnswer(this.state, value);
    this.setState(result.state);
    this.feedback = result.validation;
    this.refresh();
  }

  private primaryAction(): void {
    this.submit();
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
    let first: HTMLElement | undefined;
    if (this.confirmOpen) first = this.confirmStay;
    else if (this.fields.text ?? this.fields[this.input.active]) first = this.fields.text ?? this.fields[this.input.active];
    else first = this.choiceButtons.find((b) => b.tabIndex === 0) ?? focusableIn(this.right)[0] ?? this.left;
    first?.focus({ preventScroll: true });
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
    if (this.confirmOpen) {
      if (e.key === 'Escape') {
        e.preventDefault();
        this.cancelAbort();
      }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const target = e.target instanceof Element ? e.target : null;
    const onNativeButton = target?.closest('button[data-native]') != null;
    if (e.key === 'Enter') {
      // Gehaltene Enter-Taste löst nie mehrfach aus. Auf Aktionsschaltflächen gilt deren eigene (einmalige) Aktivierung.
      if (e.repeat) {
        e.preventDefault();
        return;
      }
      if (!onNativeButton) {
        e.preventDefault();
        this.primaryAction();
      }
      return;
    }
    if (e.key === ' ') {
      if (!onNativeButton && target?.closest('button') == null) e.preventDefault();
      return;
    }
    const task = this.current.task;
    if (task.answerType === 'single_choice') {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        this.moveChoice(1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        this.moveChoice(-1);
      }
      return;
    }
    const action = keyToAction(e.key, task.answerType);
    if (action === null) return;
    e.preventDefault();
    // Zeichen werden nicht durch Tastenwiederholung vervielfacht; Löschen darf wiederholen.
    if (e.repeat && action.type !== 'backspace') return;
    this.applyAction(action);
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
