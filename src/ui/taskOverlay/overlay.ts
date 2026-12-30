// Aufgabenoverlay (P2.3.2): wiederverwendbare Darstellung einer aktiven Mission.
//
// Das Overlay zeigt die aktuelle Aufgabe einer aktiven Mission und verändert den Missionszustand ausschließlich
// über die Zustandsfunktionen des Missionskerns (src/missions/state.ts). Es bewertet nichts selbst und ist
// unabhängig von Phaser, GameCore, GameScene und HUD. Die spätere Spielintegration (P2.3.3) öffnet es mit einem
// aktiven Missionszustand und erhält über Rückrufe das Ende (Abbruch bzw. Rückkehr in die Spielwelt).

import 'katex/dist/katex.min.css';
import './overlay.css';
import type { AnswerChoice, AnswerType, Baustein, Hint, MathTask, SolutionStep } from '../../math/types';
import type { ValidationResult } from '../../math/validation';
import { evaluateMission } from '../../missions/evaluation';
import { abandonMission, missionStatistics, nextTask, requestHelp, returnToWorld, skipTask, submitAnswer } from '../../missions/state';
import type { ActiveMission, MissionState, MissionTask } from '../../missions/types';
import {
  EMPTY_INPUT,
  EMPTY_SET,
  answerMeta,
  applyKey,
  choiceMode,
  choiceParts,
  displayText,
  emptyInput,
  keyToAction,
  serialize,
  type AnswerInput,
  type AnswerMeta,
  type FieldId,
  type KeyAction,
} from './answer';
import { el, focusableIn } from './dom';
import { kleinsteSchrift, renderFigureInto } from './figure';
import { setMath } from './math';
import { gitterLage } from '../../geometry/svgZusatz';
import { eingabeVon } from '../../math/validation';
import { tausenderGliederung } from '../../math/generators/tausender';

/** Anzeigeform je Aufgabe (Q03), einmal berechnet. */
const ANZEIGE = new WeakMap<MathTask, MathTask>();

export interface TaskOverlayOptions {
  /** Elternelement des Overlays (Standard: document.body). */
  readonly parent?: HTMLElement;
  /** Nach bestätigtem Abbruch; der übergebene Zustand ist `idle`. Das Overlay ist dann bereits geschlossen. */
  readonly onAbandoned?: (state: MissionState) => void;
  /** Nach „Weiterspielen“ in der Abschlussübersicht; der übergebene Zustand ist `idle`. Das Overlay ist dann geschlossen. */
  readonly onReturnToWorld?: (state: MissionState) => void;
  /** Nach jeder Zustandsänderung (nur Beobachtung, keine Rückgabe). */
  readonly onStateChange?: (state: MissionState) => void;
  /** TU-2: Eingabezeile für den ersten Auftrag; null = keine. Sie verschwindet mit der ersten richtigen Antwort. */
  readonly eingabeHinweis?: (task: MathTask) => string | null;
}

let overlaySeq = 0;

/** Beschriftung der Hilfe-Schaltfläche je erreichter Stufe (die nächste Stufe wird angeboten). */
const HELP_LABELS: readonly string[] = ['Hilfe: Hinweis 1', 'Hilfe: Hinweis 2', 'Hilfe: Musterlösung'];
const HELP_NAMES: readonly string[] = ['Hilfe anfordern: Hinweis 1 anzeigen', 'Hilfe anfordern: Hinweis 2 anzeigen', 'Hilfe anfordern: Musterlösung anzeigen'];


/** Zahlfelder nehmen keine Brüche an; die Schreibweise steht deshalb vorab am Antwortfeld (M04). */
const ZAHLFORM = 'Ganze Zahl oder Dezimalzahl eingeben.';
/** Eingabehinweis einer Zahlenaufgabe; bei geschätzten Anzahlen nur ganze Zahlen (QM-E1). */
const zahlform = (task: MathTask): string =>
  task.eingabe?.art === 'bereich' && task.eingabe.groesse.art === 'diskret' ? `Gesucht ist eine Anzahl (${task.eingabe.groesse.zaehlt}): ganze Zahl eingeben.` : ZAHLFORM;

/** Kleinste Schrift in einer verkleinerten Abbildung (BA-2). */
const MIN_SCHRIFT = 14;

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
  /** BA-3: „=“ oder Enter ohne vollständige Eingabe: freundlicher Hinweis, kein Versuch, keine Zustandsänderung. */
  private eingabeFehlt = false;
  private meta!: AnswerMeta;

  // Teile des Grundgerüsts (nur bei geöffnetem Overlay gesetzt)
  private titleEl!: HTMLElement;
  private countEl!: HTMLElement;
  private progressEl!: HTMLElement;
  private abortButton!: HTMLButtonElement;
  private panel!: HTMLElement;
  private body!: HTMLElement;
  private left!: HTMLElement;
  private right!: HTMLElement;
  private confirmEl!: HTMLElement;
  private confirmStay!: HTMLButtonElement;
  private confirmAbort!: HTMLButtonElement;

  // Teile der aktuellen Aufgabe
  private fields: Partial<Record<'text' | FieldId, HTMLElement>> = {};
  /** Felder einer Vorlage mit mehreren Feldern (GK-1). */
  private cells: HTMLElement[] = [];
  /** Schritte einer Reihenfolgeaufgabe bzw. Punktebene des Antippgitters (GK-1). */
  private stepButtons: HTMLButtonElement[] = [];
  /** Bausteine einer Begründung mit Lücken (AF19c). */
  private cardButtons: HTMLButtonElement[] = [];
  private gridLayer: SVGGElement | null = null;
  private gridCursor: { x: number; y: number } = { x: 0, y: 0 };
  /** Der Cursor erscheint erst, wenn das Gitter mit der Tastatur bedient wird. */
  private gridKeys = false;
  private pickStatus: HTMLElement | null = null;
  /** Bruchaufgaben: Vorzeichen vor Zahl bzw. Bruch und Container der Bruchvorlage. */
  private signEl: HTMLElement | null = null;
  private fractionEl: HTMLElement | null = null;
  private brackets: Partial<Record<'open' | 'close', HTMLElement>> = {};
  private keys: HTMLButtonElement[] = [];
  private choiceButtons: HTMLButtonElement[] = [];
  private checkButton!: HTMLButtonElement;
  private helpButton!: HTMLButtonElement;
  private nextButton!: HTMLButtonElement;
  private feedbackEl!: HTMLElement;
  private continueButton: HTMLButtonElement | null = null;
  private helpEl!: HTMLElement;
  private mehrButton: HTMLButtonElement | null = null;
  private mehrBeobachter: ResizeObserver | null = null;
  /** Hilfestufe, die zuletzt dargestellt wurde (neue Stufen werden in den sichtbaren Bereich gescrollt). */
  private shownHelp = 0;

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
    this.mehrBeobachter?.disconnect();
    this.mehrBeobachter = null;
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
    this.left.addEventListener('scroll', () => this.mehrAktualisieren(), { passive: true });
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

    this.body = el('div', { class: 'gma-ov-body', attrs: { 'data-ov': 'body' } }, this.left, this.right);
    this.panel = el(
      'div',
      { class: 'gma-ov-panel', attrs: { 'data-ov': 'panel' } },
      el('header', { class: 'gma-ov-head' }, el('div', { class: 'gma-ov-headtext' }, this.titleEl, this.countEl), this.progressEl, this.abortButton),
      this.body,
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

  /** Aktuelle Aufgabe in Anzeigeform: Tausendergliederung (Q03) aller sichtbaren Bestandteile; Werte unverändert. */
  private get current(): MissionTask {
    const t = this.mission.tasks[this.mission.currentIndex];
    if (t === undefined) throw new Error('Keine aktuelle Aufgabe');
    let anzeige = ANZEIGE.get(t.task);
    if (anzeige === undefined) {
      anzeige = tausenderGliederung(t.task);
      ANZEIGE.set(t.task, anzeige);
    }
    return { ...t, task: anzeige };
  }

  /** Eingaben sind nur für eine offene Aufgabe ohne Musterlösung zulässig (nach `correct` und nach der Musterlösung gesperrt). */
  private get inputOpen(): boolean {
    return this.state.status === 'active' && this.current.progress.result === 'open' && this.current.progress.help < 3;
  }

  /** „Weiter“ ist nach richtiger Antwort, nach der Musterlösung (Überspringen) bzw. bei bereits übersprungener Aufgabe möglich. */
  private get canProceed(): boolean {
    return this.state.status === 'active' && !this.inputOpen;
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
    this.input = emptyInput(task);
    this.lastSubmitted = null;
    this.feedback = null;
    this.eingabeFehlt = false;
    this.meta = answerMeta(task);
    this.continueButton = null;
    this.fields = {};
    this.cells = [];
    this.stepButtons = [];
    this.cardButtons = [];
    this.gridLayer = null;
    this.gridCursor = { x: 0, y: 0 };
    this.gridKeys = false;
    this.pickStatus = null;
    this.brackets = {};
    this.signEl = null;
    this.fractionEl = null;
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
    // Maßstabsaufgaben mit Antwortform „1 : ?“/„? : 1“: die Angabe steht bereits im Aufgabentext und am Antwortfeld (strukturiert über `antwortform`).
    if (task.promptFormula !== null && this.meta.scaleForm === null) {
      const formula = el('div', { class: 'gma-ov-formula', attrs: { 'data-ov': 'formula' } });
      setMath(formula, task.promptFormula);
      this.left.append(formula);
    }
    // Beim Antippgitter steht die Abbildung rechts und ist zugleich das Eingabefeld.
    if (task.figure !== null && task.answerType !== 'grid') {
      const figure = el('div', { class: 'gma-ov-figure', attrs: { 'data-ov': 'figure' } });
      renderFigureInto(figure, task.figure);
      this.left.append(figure);
    }
    // Antwortfeld und Rückmeldung stehen in einem unten haftenden Bereich („dock“) und bleiben auch bei langen Aufgaben
    // sichtbar; Hinweise und Musterlösung erscheinen darüber im scrollbaren Teil.
    this.feedbackEl = el('div', { class: 'gma-ov-feedback', attrs: { role: 'status', 'aria-live': 'polite', 'data-ov': 'feedback' } });
    this.helpEl = el('div', { class: 'gma-ov-help', attrs: { 'data-ov': 'help' } });
    const dock = el('div', { class: 'gma-ov-dock', attrs: { 'data-ov': 'dock' } });
    if (!['single_choice', 'order', 'grid', 'gaps'].includes(task.answerType)) dock.append(this.buildAnswerArea(task));
    dock.append(this.feedbackEl);
    const hinweis = this.ersteAntwortSteht ? (this.options.eingabeHinweis?.(task) ?? null) : null;
    if (hinweis !== null) {
      // Ersetzt die allgemeine Zeile unter dem Bruchfeld (nur eine Zeile zur Eingabe).
      dock.querySelector('[data-ov="answer-hint"]')?.remove();
      dock.prepend(el('p', { class: 'gma-ov-einstieg', text: hinweis, attrs: { 'data-ov': 'einstieg' } }));
    }
    // BA-8: Safari blendet Bildlaufleisten aus; diese Taste zeigt, dass Abbildung oder Hinweise unten weitergehen.
    this.mehrButton = el('button', { class: 'gma-ov-mehr', text: 'Mehr anzeigen ▼', attrs: { type: 'button', 'data-ov': 'mehr', 'data-native': '', tabindex: '-1', 'aria-hidden': 'true' } });
    this.mehrButton.hidden = true;
    this.mehrButton.addEventListener('click', (e) => this.onAction(e, () => this.left.scrollBy({ top: this.left.clientHeight * 0.6 })), { signal: this.abort?.signal });
    // Der Fokus bleibt im Antwortfeld.
    this.mehrButton.addEventListener('mousedown', (e) => e.preventDefault(), { signal: this.abort?.signal });
    dock.append(this.mehrButton);
    this.left.append(this.helpEl, dock);
    this.left.scrollTop = 0;
    this.mehrBeobachter?.disconnect();
    this.mehrBeobachter = new ResizeObserver(() => {
      this.abbildungEinpassen();
      this.mehrAktualisieren();
    });
    for (const e of [this.left, ...this.left.children]) if (!e.matches('.gma-ov-figure')) this.mehrBeobachter.observe(e);
    this.shownHelp = 0;
    this.body.setAttribute('data-answer', task.choices?.some((c) => c.figure) ? 'figure_choice' : task.answerType);

    this.checkButton = el('button', { class: 'gma-ov-btn gma-ov-btn-primary gma-ov-check', text: 'Antwort prüfen', attrs: { type: 'button', 'data-ov': 'check', 'data-native': '' } });
    this.checkButton.addEventListener('click', (e) => this.onAction(e, () => this.submit()), { signal: this.abort?.signal });
    this.helpButton = el('button', { class: 'gma-ov-btn', attrs: { type: 'button', 'data-ov': 'help-button', 'data-native': '' } });
    this.helpButton.addEventListener('click', (e) => this.onAction(e, () => this.help()), { signal: this.abort?.signal });
    this.nextButton = el('button', { class: 'gma-ov-btn gma-ov-btn-primary gma-ov-check', text: 'Weiter', attrs: { type: 'button', 'data-ov': 'next', 'data-native': '' } });
    this.nextButton.addEventListener('click', (e) => this.onAction(e, () => this.proceed()), { signal: this.abort?.signal });
    this.right.replaceChildren(
      this.buildInput(task),
      el('div', { class: 'gma-ov-actions' }, this.checkButton, this.nextButton, this.helpButton),
    );
    this.refresh();
  }

  // -------------------------------------------------------------------------------------------------
  // Antwortfelder und Eingabetastatur
  // -------------------------------------------------------------------------------------------------

  private buildInput(task: MathTask): HTMLElement {
    switch (task.answerType) {
      case 'single_choice':
        return this.buildChoices(task.choices ?? []);
      case 'order':
        return this.buildSteps(task);
      case 'grid':
        return this.buildGrid(task);
      case 'gaps':
        return this.buildGaps(task);
      default:
        return this.buildKeypad(task.answerType);
    }
  }

  private makeField(id: 'text' | FieldId, label: string): HTMLElement {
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
      // Eingabe wie am Schultaschenrechner (BR-E1): ohne Bruchvorlage eine ganze Zahl, mit Bruchtaste ein Bruch;
      // das Vorzeichen steht immer davor.
      this.signEl = el('span', { class: 'gma-ov-sign', text: '−', attrs: { 'aria-hidden': 'true', 'data-ov': 'sign', hidden: '' } });
      this.fractionEl = el(
        'span',
        { class: 'gma-ov-fraction', attrs: { role: 'group', 'aria-label': 'Ganze Zahl', 'data-ov': 'fraction' } },
        this.makeField('num', 'Zähler'),
        el('span', { class: 'gma-ov-bar', attrs: { 'aria-hidden': 'true', 'data-ov': 'bar' } }),
        this.makeField('den', 'Nenner'),
      );
      core = el('span', { class: 'gma-ov-calc', attrs: { 'data-ov': 'calc-input' } }, this.signEl, this.fractionEl);
    } else if (task.answerType === 'mixed') {
      this.signEl = el('span', { class: 'gma-ov-sign', text: '−', attrs: { 'aria-hidden': 'true', 'data-ov': 'sign', hidden: '' } });
      this.fractionEl = el(
        'span',
        { class: 'gma-ov-fraction', attrs: { role: 'group', 'aria-label': 'Bruch', 'data-ov': 'fraction' } },
        this.makeField('num', 'Zähler'),
        el('span', { class: 'gma-ov-bar', attrs: { 'aria-hidden': 'true', 'data-ov': 'bar' } }),
        this.makeField('den', 'Nenner'),
      );
      core = el('span', { class: 'gma-ov-calc', attrs: { role: 'group', 'aria-label': 'Gemischte Zahl', 'data-ov': 'mixed' } }, this.signEl, this.makeField('whole', 'Ganze Zahl'), this.fractionEl);
    } else if (task.answerType === 'fields') {
      core = this.buildTemplate(task);
    } else if (task.answerType === 'pair') {
      core = this.buildPair(task);
    } else if (task.answerType === 'interval') {
      const bracket = (side: 'open' | 'close'): HTMLElement => {
        const b = el('span', { class: 'gma-ov-bracket', attrs: { 'data-ov': `bracket-${side}`, 'aria-hidden': 'true' } });
        b.addEventListener('click', () => this.applyAction({ type: 'field', field: side === 'open' ? 'num' : 'den' }), { signal: this.abort?.signal });
        this.brackets[side] = b;
        return b;
      };
      core = el(
        'span',
        { class: 'gma-ov-interval', attrs: { role: 'group', 'aria-label': 'Intervall', 'data-ov': 'interval' } },
        part('L =', 'set-open'),
        bracket('open'),
        this.makeField('num', 'Linker Rand'),
        part(';', 'separator'),
        this.makeField('den', 'Rechter Rand'),
        bracket('close'),
      );
    } else if (m.powerBase !== null) {
      const base = el('span', { class: 'gma-ov-power-base', attrs: { 'data-ov': 'power-base' } });
      setMath(base, m.powerBase);
      core = el('span', { class: 'gma-ov-power', attrs: { 'data-ov': 'power' } }, base, this.makeField('text', 'Hochzahl'));
    } else {
      core = this.makeField('text', 'Antwort');
    }
    // Anzeige im Stil des Rechner-Displays (BR-E3): Bruch in natürlicher Schreibweise, leere Stellen als Platzhalterkästchen.
    core = el('span', { class: 'gma-ov-lcd', attrs: { 'data-ov': 'display' } }, core);
    if (m.solutionSet) {
      // Lösungsmenge (einheitenlos), Grundmenge und Zieleinheit sind getrennte Angaben.
      if (m.unit !== null) area.append(el('span', { class: 'gma-ov-unit-caption', text: `Maßzahl in ${m.unit}`, attrs: { 'data-ov': 'unit' } }));
      area.append(el('span', { class: 'gma-ov-set' }, part('L = {', 'set-open'), core, part('}', 'set-close')));
      if (m.domain !== null) {
        const domain = el('span', { class: 'gma-ov-domain', attrs: { 'data-ov': 'domain' } });
        setMath(domain, `G = \\mathbb{${m.domain}}`);
        area.append(domain);
      }
      if (task.answerType === 'number') area.append(el('span', { class: 'gma-ov-answer-hint', text: zahlform(task), attrs: { 'data-ov': 'answer-hint' } }));
      if (task.answerType === 'solution_set') area.append(el('span', { class: 'gma-ov-answer-hint', text: 'Gib die Lösung als ganze Zahl oder Dezimalzahl ein. Gibt es keine Lösung in der Grundmenge, wähle die Taste „{ }“.', attrs: { 'data-ov': 'answer-hint' } }));
      return area;
    } else if (m.scaleForm === '1:?') {
      area.append(part('1 :', 'scale'), core);
    } else if (m.scaleForm === '?:1') {
      area.append(core, part(': 1', 'scale'));
    } else {
      area.append(core);
    }
    if (m.unit !== null) area.append(el('span', { class: 'gma-ov-unit', text: m.unit, attrs: { 'data-ov': 'unit' } }));
    if (task.answerType === 'number' && m.powerBase === null) {
      area.append(el('span', { class: 'gma-ov-answer-hint', text: zahlform(task), attrs: { 'data-ov': 'answer-hint' } }));
    }
    if (task.answerType === 'fraction') {
      area.append(el('span', { class: 'gma-ov-answer-hint', text: 'Ganze Zahl: einfach tippen. Bruch: Bruchtaste oder „/“.', attrs: { 'data-ov': 'answer-hint' } }));
    }
    if (task.answerType === 'mixed') {
      area.append(el('span', { class: 'gma-ov-answer-hint', text: 'Ganze Zahl, Zähler und Nenner: mit den Pfeiltasten oder durch Antippen wechseln.', attrs: { 'data-ov': 'answer-hint' } }));
    }
    if (task.answerType === 'fields') {
      area.append(el('span', { class: 'gma-ov-answer-hint', text: 'Fülle alle Felder mit ganzen Zahlen oder Dezimalzahlen aus. Du wechselst mit den Pfeiltasten oder durch Antippen.', attrs: { 'data-ov': 'answer-hint' } }));
    }
    if (task.answerType === 'pair') {
      area.append(el('span', { class: 'gma-ov-answer-hint', text: 'Gib ganze Zahlen oder Dezimalzahlen ein. Zwischen den Koordinaten wechselst du mit den Pfeiltasten oder durch Antippen.', attrs: { 'data-ov': 'answer-hint' } }));
    }
    if (task.answerType === 'interval') {
      area.append(el('span', { class: 'gma-ov-answer-hint', text: 'Wähle für jeden Rand eine Klammer und eine ganze Zahl, eine Dezimalzahl oder ∞. Mit den Pfeiltasten wechselst du den Rand.', attrs: { 'data-ov': 'answer-hint' } }));
    }
    return area;
  }

  /** Vorlage mit mehreren Feldern (AF08): Zeilen aus Formeln, Text und Feldern. */
  private buildTemplate(task: MathTask): HTMLElement {
    const { zeilen } = eingabeVon(task, 'felder');
    const box = el('span', { class: 'gma-ov-template', attrs: { role: 'group', 'aria-label': 'Eingabefelder', 'data-ov': 'template' } });
    for (const zeile of zeilen) {
      const row = el('span', { class: 'gma-ov-template-row' });
      for (const teil of zeile) {
        if ('feld' in teil) {
          const i = teil.feld;
          const f = el(
            'div',
            { class: 'gma-ov-field', attrs: { role: 'textbox', 'aria-readonly': 'true', tabindex: '0', 'data-ov': `cell-${i}` } },
            el('span', { class: 'gma-ov-field-text' }),
            el('span', { class: 'gma-ov-caret', attrs: { 'aria-hidden': 'true' } }),
          );
          const waehle = (): void => this.applyAction({ type: 'cell', index: i });
          f.addEventListener('click', waehle, { signal: this.abort?.signal });
          f.addEventListener('focus', waehle, { signal: this.abort?.signal });
          this.cells[i] = f;
          row.append(f);
        } else if ('formel' in teil) {
          const s = el('span', { class: 'gma-ov-template-math' });
          setMath(s, `{}${teil.formel}{}`); // leere Gruppen: Abstände um Rechenzeichen am Rand
          row.append(s);
        } else {
          row.append(el('span', { class: 'gma-ov-template-text', text: teil.text }));
        }
      }
      box.append(row);
    }
    return box;
  }

  private clearPicksButton(label: string): HTMLButtonElement {
    const b = el('button', { class: 'gma-ov-btn', text: label, attrs: { type: 'button', 'data-ov': 'clear-picks', 'data-native': '' } });
    b.addEventListener('click', () => this.applyAction({ type: 'clear' }), { signal: this.abort?.signal });
    this.keys.push(b);
    return b;
  }

  /** Schritte ordnen (AF09): Antippen vergibt die nächste Nummer, erneutes Antippen nimmt sie zurück. */
  private buildSteps(task: MathTask): HTMLElement {
    const { schritte } = eingabeVon(task, 'reihenfolge');
    const group = el('div', { class: 'gma-ov-choices', attrs: { role: 'group', 'aria-label': 'Schritte in die richtige Reihenfolge bringen', 'data-ov': 'steps' } });
    group.append(el('p', { class: 'gma-ov-pick-hint', text: 'Tippe die Karten in der richtigen Reihenfolge an.' }));
    for (const s of schritte) {
      const body = el('span', { class: 'gma-ov-choice-body' }, el('span', { class: 'gma-ov-choice-text', text: s.text }));
      if (s.formel) {
        const f = el('span', { class: 'gma-ov-choice-formula' });
        setMath(f, s.formel);
        body.append(f);
      }
      const b = el('button', { class: 'gma-ov-choice', attrs: { type: 'button', 'data-step-id': s.id, 'data-native': '' } }, el('span', { class: 'gma-ov-step-nr', attrs: { 'aria-hidden': 'true' } }), body);
      b.addEventListener('click', () => this.applyAction({ type: 'pick', id: s.id }), { signal: this.abort?.signal });
      this.stepButtons.push(b);
      group.append(b);
    }
    group.append(this.clearPicksButton('Reihenfolge zurücksetzen'));
    return group;
  }

  /** Text und Formel eines Bausteins; in der Lücke steht dasselbe wie auf der Karte. */
  private cardContent(b: Baustein): HTMLElement {
    if (b.formel === undefined) return el('span', { text: b.text });
    const f = el('span', {});
    setMath(f, b.formel);
    return f;
  }

  /** Begründung vervollständigen (AF19c): Lücke antippen, Baustein antippen; die Begründung steht als Text über den Bausteinen. */
  private buildGaps(task: MathTask): HTMLElement {
    const { zeilen, bausteine } = eingabeVon(task, 'luecken');
    const signal = this.abort?.signal;
    const text = el('div', { class: 'gma-ov-gaptext', attrs: { role: 'group', 'aria-label': 'Begründung mit Lücken', 'data-ov': 'gaps' } });
    for (const zeile of zeilen) {
      const p = el('p', {});
      for (const [k, teil] of zeile.entries()) {
        if (k > 0 && !('text' in teil && /^(?:[.,;:)]|-mal)/.test(teil.text))) p.append(' ');
        if ('feld' in teil) {
          const i = teil.feld;
          const b = el('button', { class: 'gma-ov-gap', attrs: { type: 'button', 'data-ov': `gap-${i}`, 'data-native': '' } });
          b.addEventListener('click', () => this.applyAction({ type: 'cell', index: i }), { signal });
          this.cells[i] = b;
          p.append(b);
        } else if ('formel' in teil) {
          const s = el('span', { class: 'gma-ov-gap-math' });
          setMath(s, teil.formel);
          p.append(s);
        } else p.append(teil.text);
      }
      text.append(p);
    }
    const karten = el('div', { class: 'gma-ov-cards', attrs: { role: 'group', 'aria-label': 'Bausteine', 'data-ov': 'cards' } });
    for (const s of bausteine) {
      const b = el(
        'button',
        { class: 'gma-ov-gapcard', attrs: { type: 'button', 'data-card-id': s.id, 'data-native': '' } },
        el('span', { class: 'gma-ov-choice-id', text: s.id, attrs: { 'aria-hidden': 'true' } }),
        this.cardContent(s),
      );
      b.addEventListener('click', () => this.applyAction({ type: 'pick', id: s.id }), { signal });
      this.cardButtons.push(b);
      karten.append(b);
    }
    return el(
      'div',
      { class: 'gma-ov-gaps-box' },
      text,
      el('div', { class: 'gma-ov-gaps-kopf' }, el('p', { class: 'gma-ov-pick-hint', text: 'Lücke antippen, dann den passenden Baustein. Nicht alle passen.' }), this.clearPicksButton('Leeren')),
      karten,
    );
  }

  private refreshGaps(open: boolean): void {
    const { bausteine } = eingabeVon(this.current.task, 'luecken');
    this.cells.forEach((g, i) => {
      const b = bausteine.find((x) => x.id === this.input.cells[i]);
      const aktiv = open && this.input.cell === i;
      g.replaceChildren(b ? this.cardContent(b) : el('span', { text: String(i + 1), attrs: { 'aria-hidden': 'true' } }));
      g.classList.toggle('empty', b === undefined);
      g.classList.toggle('active', aktiv);
      g.setAttribute('aria-label', `Lücke ${i + 1} von ${this.cells.length}${b ? `: ${b.text}` : ', leer'}${aktiv ? ', aktiv' : ''}`);
      (g as HTMLButtonElement).disabled = !open;
    });
    for (const [k, b] of this.cardButtons.entries()) {
      const s = bausteine[k]!;
      const nr = this.input.cells.indexOf(s.id) + 1;
      b.classList.toggle('used', nr > 0);
      b.setAttribute('aria-label', `Baustein ${s.id}: ${s.text}${nr > 0 ? `, steht in Lücke ${nr}` : ''}`);
      b.disabled = !open;
    }
  }

  /** Gitterpunkte antippen (AF07): Die Abbildung der Aufgabe ist das Eingabefeld; jeder Tipp rastet am nächsten Gitterpunkt ein. */
  private buildGrid(task: MathTask): HTMLElement {
    const { punkte } = eingabeVon(task, 'gitter');
    const fig = task.figure;
    if (fig?.kind !== 'geo-skizze' || fig.koordinaten === null) throw new Error(`${task.generatorId}: Antippgitter ohne Koordinatensystem`);
    const k = fig.koordinaten;
    const lage = gitterLage(k);
    const feld = el('div', { class: 'gma-ov-grid', attrs: { tabindex: '0', role: 'application', 'aria-label': 'Koordinatensystem: Pfeiltasten bewegen, Leertaste setzt den Punkt', 'data-ov': 'grid' } });
    renderFigureInto(feld, fig);
    const svg = feld.querySelector('svg');
    if (svg === null) return feld;
    // Höchstens so hoch wie die Spalte: Das ganze Gitter bleibt ohne Scrollen sichtbar.
    const { width, height } = svg.viewBox.baseVal;
    svg.style.width = `min(100%, max(260px, (100dvh - 380px) * ${(width / height).toFixed(4)}))`;
    svg.style.margin = '0 auto';
    this.gridLayer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    svg.append(this.gridLayer);
    const signal = this.abort?.signal;
    svg.addEventListener(
      'click',
      (e) => {
        const r = svg.getBoundingClientRect();
        const vb = svg.viewBox.baseVal;
        this.gridKeys = false;
        const [x, y] = lage.vonBild(vb.x + ((e.clientX - r.left) / r.width) * vb.width, vb.y + ((e.clientY - r.top) / r.height) * vb.height);
        this.pickGridPoint(Math.round(x) + 0, Math.round(y) + 0);
      },
      { signal },
    );
    // Nur das Gitter auffrischen: `refresh` ersetzt den Text der Hilfe-Taste. Geschieht das beim Tipp auf die Taste (Gitter verliert
    // den Fokus), verwirft WebKit den Klick.
    for (const ev of ['focus', 'blur'] as const) feld.addEventListener(ev, () => this.refreshGrid(this.inputOpen), { signal });
    this.pickStatus = el('p', { class: 'gma-ov-pick-hint', attrs: { role: 'status', 'aria-live': 'polite', 'data-ov': 'pick-status' } });
    return el('div', { class: 'gma-ov-grid-box' }, this.pickStatus, feld, this.clearPicksButton(punkte.length === 1 ? 'Punkt entfernen' : 'Punkte entfernen'));
  }

  private pickGridPoint(x: number, y: number): void {
    const { task } = this.current;
    const k = task.figure?.kind === 'geo-skizze' ? task.figure.koordinaten : null;
    if (k === null || x < k.xMin || x > k.xMax || y < k.yMin || y > k.yMax) return;
    this.gridCursor = { x, y };
    this.applyAction({ type: 'pick', id: `${x}|${y}`, max: eingabeVon(task, 'gitter').punkte.length });
  }

  /** Tastaturbedienung des Antippgitters: Pfeiltasten bewegen den Cursor, die Leertaste setzt den Punkt. */
  private gridKey(key: string): boolean {
    const { task } = this.current;
    const k = task.figure?.kind === 'geo-skizze' ? task.figure.koordinaten : null;
    if (this.gridLayer === null || k === null) return false;
    const c = this.gridCursor;
    if (key === ' ') {
      this.gridKeys = true;
      this.pickGridPoint(c.x, c.y);
      return true;
    }
    const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, readonly [number, number]>)[key];
    if (d === undefined) return false;
    this.gridKeys = true;
    this.gridCursor = { x: Math.min(k.xMax, Math.max(k.xMin, c.x + d[0])), y: Math.min(k.yMax, Math.max(k.yMin, c.y + d[1])) };
    this.refresh();
    return true;
  }

  private refreshGrid(open: boolean): void {
    const layer = this.gridLayer;
    const fig = this.current.task.figure;
    if (layer === null || fig?.kind !== 'geo-skizze' || fig.koordinaten === null) return;
    const lage = gitterLage(fig.koordinaten);
    const kreis = (x: number, y: number, art: string): SVGElement => {
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      for (const [n, v] of Object.entries({ cx: lage.x(x), cy: lage.y(y), r: art === 'cursor' ? 9 : 7, class: `gma-ov-grid-${art}`, 'data-pick': `${x}|${y}` })) c.setAttribute(n, String(v));
      return c;
    };
    const zahlen = this.input.picks.map((p) => p.split('|').map(Number) as [number, number]);
    const aktiv = open && this.gridKeys && document.activeElement?.contains(layer) === true;
    layer.replaceChildren(...zahlen.map(([x, y]) => kreis(x, y, 'pick')), ...(aktiv ? [kreis(this.gridCursor.x, this.gridCursor.y, 'cursor')] : []));
    const n = eingabeVon(this.current.task, 'gitter').punkte.length;
    if (this.pickStatus) {
      const liste = zahlen.map(([x, y]) => `(${displayText(String(x))} | ${displayText(String(y))})`).join(', ');
      const cursor = aktiv ? ` Cursor bei (${displayText(String(this.gridCursor.x))} | ${displayText(String(this.gridCursor.y))}).` : '';
      this.pickStatus.textContent = zahlen.length === 0 ? `${n === 1 ? 'Tippe den Punkt' : `Tippe ${n} Punkte`} im Koordinatensystem an.${cursor}` : `Gesetzt: ${liste}${zahlen.length < n ? `, es fehlen noch ${n - zahlen.length}` : ''}.${cursor}`;
    }
  }

  /** Koordinateneingabe (W2-4): Vektor untereinander, Punkt nebeneinander mit senkrechtem Strich. */
  private buildPair(task: MathTask): HTMLElement {
    const vector = task.expectedPair?.form === 'vektor';
    const name = el('span', { class: 'gma-ov-pair-name', attrs: { 'data-ov': 'pair-name' } });
    setMath(name, `${task.expectedPair?.name ?? ''}${vector ? ' =' : ''}`);
    const fields = [this.makeField('num', 'x-Koordinate'), this.makeField('den', 'y-Koordinate')] as const;
    const inner = vector
      ? el('span', { class: 'gma-ov-vector' }, ...fields)
      : el('span', { class: 'gma-ov-point' }, fields[0], el('span', { class: 'gma-ov-point-bar', attrs: { 'aria-hidden': 'true' } }), fields[1]);
    return el('span', { class: 'gma-ov-pair', attrs: { role: 'group', 'aria-label': vector ? 'Koordinaten des Vektors' : 'Koordinaten des Punkts', 'data-ov': 'pair' } }, name, inner);
  }

  /**
   * Tastenfeld im Aufbau des Schultaschenrechners (BR-E2, Kernbereich): Steuerkreuz, Bruchtaste und Vorzeichentaste (−)
   * an ihrem Platz links in den Funktionsreihen, Zahlenblock 5 × 4 (7 8 9 DEL AC … 0 , ×10ˣ Ans =). Tasten ohne Funktion
   * im Spiel bleiben sichtbar, aber ausgegraut, damit die Handgriffe dieselben sind wie am Rechner; „=“ prüft die Antwort.
   */
  private buildKeypad(answerType: Exclude<AnswerType, 'single_choice' | 'order' | 'grid' | 'gaps'>): HTMLElement {
    const signal = this.abort?.signal;
    const fraction = answerType === 'fraction';
    const interval = answerType === 'interval';
    const mixed = answerType === 'mixed';
    const cells = answerType === 'fields';
    const setInput = answerType === 'solution_set';
    const twoFields = answerType !== 'number' && !setInput;
    const keypad = el('div', { class: 'gma-ov-keypad gma-ov-tr', attrs: { role: 'group', 'aria-label': fraction ? 'Bruch eingeben' : interval ? 'Intervall eingeben' : answerType === 'pair' ? 'Koordinaten eingeben' : mixed ? 'Gemischte Zahl eingeben' : cells ? 'Mehrere Felder ausfüllen' : setInput ? 'Lösungsmenge eingeben' : 'Zahleneingabe', 'data-ov': 'keypad' } });
    const make = (label: string, action: KeyAction, name: string, extra = ''): HTMLButtonElement => {
      const b = el('button', { class: `gma-ov-key ${extra}`.trim(), text: label, attrs: { type: 'button', 'aria-label': name, 'data-key': action.type === 'char' ? action.ch : action.type === 'field' ? action.field === 'num' ? 'up' : 'down' : action.type === 'bracket' ? action.bracket : action.type } });
      b.addEventListener('click', () => this.applyAction(action), { signal });
      this.keys.push(b);
      return b;
    };
    /** Taste ohne Funktion im Spiel: sichtbar wie am Rechner, aber dauerhaft gesperrt und nicht vorgelesen. */
    const dead = (label: string, extra = ''): HTMLElement =>
      el('span', { class: `gma-ov-key gma-ov-key-dead ${extra}`.trim(), text: label, attrs: { 'aria-hidden': 'true', 'data-key-dead': label } });

    // Steuerkreuz: ▲/◀ Zähler, ▼/▶ Nenner (wie die Pfeiltasten der Tastatur); bei Zahlaufgaben ohne Funktion;
    // bei Koordinaten und Intervallen erstes bzw. zweites Feld.
    const toNum: KeyAction = mixed || cells ? { type: 'step', delta: -1 } : { type: 'field', field: 'num' };
    const toDen: KeyAction = mixed || cells ? { type: 'step', delta: 1 } : { type: 'field', field: 'den' };
    const arrow = (label: string, action: KeyAction, name: string, dir: string): HTMLElement => {
      if (!twoFields) return dead(label, `gma-ov-dpad-${dir}`);
      const b = make(label, action, name, `gma-ov-key-fn gma-ov-dpad-${dir}`);
      b.dataset['key'] = dir;
      return b;
    };
    const toFirst = fraction ? 'Cursor in den Zähler' : mixed || cells ? 'Ein Feld zurück' : 'Zum ersten Feld';
    const toSecond = fraction ? 'Cursor in den Nenner' : mixed || cells ? 'Ein Feld weiter' : 'Zum zweiten Feld';
    const dpad = el(
      'div',
      { class: 'gma-ov-dpad', attrs: { 'data-ov': 'dpad' } },
      arrow('▲', toNum, toFirst, 'up'),
      arrow('◀', toNum, toFirst, 'left'),
      arrow('▶', toDen, toSecond, 'right'),
      arrow('▼', toDen, toSecond, 'down'),
    );

    // Funktionsreihen (gekürzt): Bruchtaste und (−) stehen wie am Rechner jeweils ganz links.
    const fnRows = el(
      'div',
      { class: 'gma-ov-fnrows' },
      fraction ? make('', { type: 'fraction' }, 'Bruch', 'gma-ov-key-fn') : mixed ? make('', { type: 'fraction' }, 'Zwischen gemischter Zahl und Bruch wechseln', 'gma-ov-key-fn') : dead('', 'gma-ov-key-fn'),
      interval ? make('[', { type: 'bracket', bracket: '[' }, 'Eckige Klammer auf', 'gma-ov-key-fn') : dead('√▢', 'gma-ov-key-fn'),
      interval ? make(']', { type: 'bracket', bracket: ']' }, 'Eckige Klammer zu', 'gma-ov-key-fn') : setInput ? make('{ }', { type: 'empty_set' }, 'Leere Lösungsmenge wählen', 'gma-ov-key-fn gma-ov-key-set') : dead('x²', 'gma-ov-key-fn'),
      make('(−)', { type: 'char', ch: '-' }, 'Vorzeichen Minus ein oder aus', 'gma-ov-key-fn'),
      interval ? make('∞', { type: 'infinity' }, 'Unendlich', 'gma-ov-key-fn') : dead('°′″', 'gma-ov-key-fn'),
      dead('x⁻¹', 'gma-ov-key-fn'),
    );
    const fracKey = fnRows.firstElementChild as HTMLElement;
    fracKey.append(el('span', { class: 'gma-ov-key-frac', attrs: { 'aria-hidden': 'true' } }, el('span', { class: 'gma-ov-key-frac-box' }), el('span', { class: 'gma-ov-key-frac-bar' }), el('span', { class: 'gma-ov-key-frac-box' })));

    // Zahlenblock 5 × 4 wie am Rechner.
    const num = (d: string): HTMLElement => make(d, { type: 'char', ch: d }, `Ziffer ${d}`, 'gma-ov-key-num');
    const equals = el('button', { class: 'gma-ov-key gma-ov-key-num gma-ov-key-op', text: '=', attrs: { type: 'button', 'aria-label': 'Antwort prüfen (=)', 'data-key': 'equals' } });
    equals.addEventListener('click', (e) => this.onAction(e, () => this.submit()), { signal });
    this.keys.push(equals);
    const block = el(
      'div',
      { class: 'gma-ov-numblock' },
      num('7'), num('8'), num('9'),
      make('DEL', { type: 'backspace' }, 'Letztes Zeichen löschen', 'gma-ov-key-num gma-ov-key-del'),
      make('AC', { type: 'clear' }, 'Eingabe leeren', 'gma-ov-key-num gma-ov-key-del'),
      num('4'), num('5'), num('6'), dead('×', 'gma-ov-key-num gma-ov-key-op'), dead('÷', 'gma-ov-key-num gma-ov-key-op'),
      num('1'), num('2'), num('3'), dead('+', 'gma-ov-key-num gma-ov-key-op'), dead('−', 'gma-ov-key-num gma-ov-key-op'),
      num('0'),
      fraction || mixed ? dead(',', 'gma-ov-key-num') : make(',', { type: 'char', ch: ',' }, 'Dezimalkomma', 'gma-ov-key-num'),
      dead('×10ˣ', 'gma-ov-key-num gma-ov-key-small'),
      dead('Ans', 'gma-ov-key-num gma-ov-key-small'),
      equals,
    );
    keypad.append(el('div', { class: 'gma-ov-tr-top' }, fnRows, dpad), block);
    return keypad;
  }

  private buildChoices(choices: readonly AnswerChoice[]): HTMLElement {
    const group = el('div', { class: 'gma-ov-choices', attrs: { role: 'radiogroup', 'aria-label': 'Antwortmöglichkeiten', 'data-ov': 'choices' } });
    const mode = choiceMode(this.current.task.generatorId, this.current.task.variant);
    for (const choice of choices) {
      const body = el('span', { class: 'gma-ov-choice-body' });
      if (choice.figure) {
        const bild = el('span', { class: 'gma-ov-choice-figure' });
        renderFigureInto(bild, choice.figure);
        body.append(el('span', { class: 'gma-sr-only', text: choice.text }), bild);
      }
      const parts = choice.figure ? { text: false, formula: false } : choiceParts(mode, choice.formula);
      if (parts.text) body.append(el('span', { class: 'gma-ov-choice-text', text: choice.text }));
      if (parts.formula) {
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
    this.eingabeFehlt = false;
    this.refresh();
  }

  private moveChoice(delta: number): void {
    const ids = this.choiceButtons.map((b) => b.dataset['choiceId'] as string);
    // Ausgangspunkt wie bei einer Radio-Gruppe: die fokussierte Option, sonst die ausgewählte, sonst Gruppenrand.
    const focused = this.choiceButtons.findIndex((b) => b === document.activeElement);
    const selected = this.input.choice === null ? -1 : ids.indexOf(this.input.choice);
    const current = focused >= 0 ? focused : selected;
    const next = current < 0 ? (delta > 0 ? 0 : ids.length - 1) : (current + delta + ids.length) % ids.length;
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
    this.eingabeFehlt = false;
    this.refresh();
    if ((action.type === 'field' || action.type === 'fraction') && (type === 'pair' || type === 'interval' || (type === 'fraction' && next.template))) this.fields[next.active]?.focus({ preventScroll: true });
    if (type === 'mixed' && action.type !== 'char') this.fields[next.active]?.focus({ preventScroll: true });
    if (type === 'fields' && (action.type === 'step' || action.type === 'backspace' || action.type === 'clear')) this.cells[next.cell]?.focus({ preventScroll: true });
  }

  /** Aktualisiert Feldinhalte, aktive Markierung und Schaltflächen aus dem Eingabezustand. */
  private refresh(): void {
    const task = this.current.task;
    const open = this.inputOpen;
    const type = task.answerType;
    const fuelle = (f: HTMLElement | undefined, name: string, value: string, active: boolean): void => {
      if (!f) return;
      (f.querySelector('.gma-ov-field-text') as HTMLElement).textContent = displayText(value);
      f.classList.toggle('active', active && open);
      f.classList.toggle('empty', value === '');
      f.classList.toggle('locked', !open);
      f.setAttribute('aria-label', `${name}${value === '' ? ', leer' : `: ${displayText(value)}`}${active && open && type !== 'number' ? ', aktiv' : ''}`);
    };
    const set = (id: 'text' | FieldId, value: string, active: boolean): void =>
      fuelle(this.fields[id], { text: 'Antwort', whole: 'Ganze Zahl', num: 'Zähler', den: 'Nenner' }[id], value, active);
    if (type === 'number') set('text', this.input.text, true);
    if (type === 'solution_set') {
      const leer = this.input.text === EMPTY_SET;
      set('text', leer ? '' : this.input.text, true);
      const f = this.fields.text;
      f?.closest('.gma-ov-set')?.classList.toggle('empty-set', leer);
      if (leer) f?.setAttribute('aria-label', 'Leere Lösungsmenge gewählt');
      this.keys.find((b) => b.dataset['key'] === 'empty_set')?.setAttribute('aria-pressed', String(leer));
    }
    if (type === 'mixed') {
      const { template, negative, active } = this.input;
      if (this.signEl) this.signEl.hidden = !negative;
      const ganz = this.fields.whole;
      if (ganz) ganz.hidden = template;
      for (const id of ['whole', 'num', 'den'] as const) set(id, this.input[id], active === id);
      this.fractionEl?.closest('[data-ov="mixed"]')?.setAttribute('aria-label', `${negative ? 'Minus, ' : ''}${template ? 'Bruch' : 'Gemischte Zahl'}`);
    }
    if (type === 'fields') this.cells.forEach((f, i) => fuelle(f, `Feld ${i + 1} von ${this.cells.length}`, this.input.cells[i] ?? '', this.input.cell === i));
    if (type === 'grid') this.refreshGrid(open);
    if (type === 'gaps') this.refreshGaps(open);
    for (const b of this.stepButtons) {
      const nr = this.input.picks.indexOf(b.dataset['stepId'] as string) + 1;
      (b.querySelector('.gma-ov-step-nr') as HTMLElement).textContent = nr > 0 ? String(nr) : '';
      b.classList.toggle('selected', nr > 0);
      b.setAttribute('aria-label', `${nr > 0 ? `Schritt ${nr}: ` : 'Noch nicht eingeordnet: '}${b.querySelector('.gma-ov-choice-body')?.textContent ?? ''}`);
      b.disabled = !open;
    }
    if (type === 'pair' || type === 'interval') {
      const names = type === 'pair' ? ['x-Koordinate', 'y-Koordinate'] : ['Linker Rand', 'Rechter Rand'];
      (['num', 'den'] as const).forEach((id, i) => {
        const value = this.input[id];
        set(id, value, this.input.active === id);
        const bracket = type === 'interval' ? (id === 'num' ? this.input.open : this.input.close) : undefined;
        this.fields[id]?.setAttribute(
          'aria-label',
          `${names[i]}${value === '' ? ', leer' : `: ${displayText(value)}`}${bracket === undefined ? '' : bracket === null ? ', Klammer fehlt' : `, Klammer ${bracket}`}${this.input.active === id && open ? ', aktiv' : ''}`,
        );
      });
      for (const side of ['open', 'close'] as const) {
        const b = this.brackets[side];
        if (!b) continue;
        b.textContent = this.input[side] ?? '▯';
        b.classList.toggle('empty', this.input[side] === null);
        b.classList.toggle('active', open && this.input.active === (side === 'open' ? 'num' : 'den'));
      }
    }
    if (type === 'fraction') {
      const { template, negative } = this.input;
      this.fractionEl?.classList.toggle('no-template', !template);
      this.fractionEl?.setAttribute('aria-label', `${negative ? 'Minus ' : ''}${template ? 'Bruch' : 'Ganze Zahl'}`);
      if (this.signEl) this.signEl.hidden = !negative;
      const den = this.fields.den;
      if (den) den.hidden = !template;
      set('num', this.input.num, !template || this.input.active === 'num');
      set('den', this.input.den, template && this.input.active === 'den');
      if (!template) this.fields.num?.setAttribute('aria-label', `Ganze Zahl${this.input.num === '' ? ', leer' : `: ${negative ? '−' : ''}${this.input.num}`}`);
    }
    for (const b of this.keys) b.disabled = !open;
    for (const b of this.choiceButtons) {
      const selected = b.dataset['choiceId'] === this.input.choice;
      b.setAttribute('aria-checked', String(selected));
      b.classList.toggle('selected', selected);
      b.disabled = !open;
      b.tabIndex = selected || (this.input.choice === null && b === this.choiceButtons[0]) ? 0 : -1;
      this.markiereLoesung(b, selected);
    }
    this.checkButton.hidden = !open;
    this.checkButton.disabled = !open || serialize(this.input, type) === '' || !this.picksComplete;
    this.nextButton.hidden = !this.canProceed;
    const help = this.current.progress.help;
    this.helpButton.hidden = !open;
    this.helpButton.textContent = HELP_LABELS[help] ?? '';
    this.helpButton.setAttribute('aria-label', HELP_NAMES[help] ?? '');
    this.renderFeedback();
    this.renderHelp();
  }

  /** Nach der Musterlösung: richtige Antwort und eigene falsche Wahl mit Farbe, Symbol und Text für Screenreader kennzeichnen. */
  private markiereLoesung(b: HTMLButtonElement, selected: boolean): void {
    if (this.current.progress.help < 3) return;
    const richtig = b.dataset['choiceId'] === this.current.task.expectedChoiceId;
    b.classList.toggle('richtig', richtig);
    b.classList.toggle('falsch', selected && !richtig);
    if (!richtig && !selected) return;
    (b.querySelector('.gma-ov-choice-mark') as HTMLElement).textContent = richtig ? '\u2714' : '\u2716';
    if (b.querySelector('[data-ov="loesung-text"]') === null) {
      b.prepend(el('span', { class: 'gma-sr-only', text: richtig ? 'Richtige Antwort: ' : 'Deine Auswahl, nicht richtig: ', attrs: { 'data-ov': 'loesung-text' } }));
    }
  }

  /** Reihenfolge und Gitterpunkte: erst prüfbar, wenn alle Schritte bzw. Punkte gesetzt sind. */
  private get picksComplete(): boolean {
    const e = this.current.task.eingabe;
    if (e?.art === 'reihenfolge') return this.input.picks.length === e.schritte.length;
    if (e?.art === 'gitter') return this.input.picks.length === e.punkte.length;
    return true;
  }

  /** TU-2: In dieser Aufgabenfolge ist noch keine Aufgabe richtig gelöst. */
  private get ersteAntwortSteht(): boolean {
    return !this.mission.tasks.some((t) => t.progress.result === 'solved');
  }

  /** Rückmeldung zum letzten Prüfergebnis bzw. zur Musterlösung; Symbol und Text, nie nur Farbe. */
  private renderFeedback(): void {
    const f = this.feedback;
    const progress = this.current.progress;
    let state = '';
    let icon = '';
    let label = '';
    let text = '';
    if (progress.help === 3) {
      state = 'solution';
      icon = '\u2139';
      label = 'Musterlösung angezeigt.';
      const { answerType, expectedChoiceId } = this.current.task;
      text = `${answerType === 'single_choice' ? `Richtig ist Antwort ${expectedChoiceId}. ` : ''}Lies die Musterlösung in Ruhe. Tippe danach auf „Weiter“.`;
    } else if (this.eingabeFehlt && progress.result === 'open') {
      state = 'incomplete';
      icon = '\u270E';
      label = 'Hier fehlt noch etwas.';
      text = this.current.task.answerType === 'single_choice' ? 'Wähle zuerst eine Antwort aus.' : 'Gib zuerst deine Antwort vollständig ein.';
    } else if (f !== null) {
      state = f.state;
      switch (f.state) {
        case 'correct':
          icon = '\u2714';
          label = 'Richtig!';
          text = 'Gut gemacht. Tippe auf „Weiter“, wenn du bereit bist.';
          break;
        case 'incorrect':
          icon = '\u2716';
          label = 'Noch nicht richtig.';
          text = `${f.message} Versuche es noch einmal oder hole dir Hilfe.`;
          break;
        case 'needs_form':
          icon = '\u2757';
          label = 'Form beachten:';
          text = f.message;
          break;
        case 'invalid_input':
          icon = '\u2753';
          label = 'Diese Eingabe kann nicht geprüft werden.';
          text = `${f.message} Das zählt nicht als Fehlversuch.`;
          break;
      }
    }
    this.feedbackEl.dataset['state'] = state;
    if (state === 'correct') this.left.querySelector('[data-ov="einstieg"]')?.remove();
    this.feedbackEl.replaceChildren(
      ...(state === ''
        ? []
        : [el('span', { class: 'gma-ov-fb-icon', text: icon, attrs: { 'aria-hidden': 'true' } }), el('span', {}, el('strong', { text: `${label} ` }), text)]),
    );
  }

  /**
   * KW-4-3: Verkleinert die Abbildung so weit, dass sie ohne Scrollen ganz zu sehen ist, höchstens bis ihre kleinste Schrift 14 px
   * groß ist. Sobald Rückmeldung oder Hilfe erscheint, bleibt die Größe stehen, damit das Bild beim Bearbeiten nicht springt.
   */
  private abbildungEinpassen(): void {
    const svg = this.left.querySelector<SVGSVGElement>('.gma-ov-figure svg');
    const schrift = svg === null ? null : kleinsteSchrift(svg);
    if (svg === null || schrift === null || this.feedbackEl.childElementCount > 0 || this.helpEl.childElementCount > 0) return;
    svg.style.maxWidth = '';
    const zuViel = this.left.scrollHeight - this.left.clientHeight;
    if (zuViel <= 0) return;
    const { width, height } = svg.getBoundingClientRect();
    const mindestens = Math.ceil(svg.viewBox.baseVal.width * (MIN_SCHRIFT / schrift));
    const passend = Math.floor(width * ((height - zuViel) / height));
    svg.style.maxWidth = `${Math.min(width, Math.max(mindestens, passend))}px`;
  }

  /** Taste „Mehr anzeigen“ nur, solange ein merklicher Teil der Aufgabe unter dem Antwortbereich liegt. */
  private mehrAktualisieren(): void {
    const { scrollHeight, clientHeight, scrollTop } = this.left;
    if (this.mehrButton) this.mehrButton.hidden = scrollHeight - clientHeight - scrollTop <= 24;
  }

  /** Bereits freigeschaltete Hilfen bleiben sichtbar; neue Stufen erscheinen nacheinander (Inhalte aus MathTask). */
  private renderHelp(): void {
    const task = this.current.task;
    const level = this.current.progress.help;
    const cards: HTMLElement[] = [];
    if (level >= 1) cards.push(this.hintCard('Hinweis 1', task.hint1, 'hint1'));
    if (level >= 2) cards.push(this.hintCard('Hinweis 2', task.hint2, 'hint2'));
    if (level >= 3) cards.push(this.solutionCard(task.solution));
    this.helpEl.replaceChildren(...cards);
    if (level > this.shownHelp) {
      const card = cards[cards.length - 1];
      if (card) this.left.scrollTop = card.getBoundingClientRect().top - this.left.getBoundingClientRect().top + this.left.scrollTop - 8;
    }
    this.shownHelp = level;
  }

  private mathBlock(formula: string | null): HTMLElement | null {
    if (formula === null || formula === '') return null;
    const f = el('div', { class: 'gma-ov-help-formula' });
    setMath(f, formula);
    return f;
  }

  private hintCard(title: string, hint: Hint, id: string): HTMLElement {
    return el(
      'section',
      { class: 'gma-ov-card', attrs: { 'data-ov': id, 'aria-label': title } },
      el('h3', { text: title }),
      el('p', { text: hint.text }),
      this.mathBlock(hint.formula),
    );
  }

  private solutionCard(steps: readonly SolutionStep[]): HTMLElement {
    return el(
      'section',
      { class: 'gma-ov-card gma-ov-solution', attrs: { 'data-ov': 'solution', 'aria-label': 'Musterlösung' } },
      el('h3', { text: 'Musterlösung' }),
      el('ol', {}, ...steps.map((step) => el('li', {}, el('p', { text: step.text }), this.mathBlock(step.formula)))),
    );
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
    // Leere oder unvollständige Eingabe zählt nicht als Versuch (BA-3); eine unveränderte Wiederholung löst nichts aus.
    if (value === '' || !this.picksComplete) {
      this.eingabeFehlt = true;
      this.renderFeedback();
      return;
    }
    if (value === this.lastSubmitted) return;
    this.lastSubmitted = value;
    const result = submitAnswer(this.state, value);
    this.setState(result.state);
    this.feedback = result.validation;
    this.refresh();
    if (result.validation.state === 'correct') this.nextButton.focus({ preventScroll: true });
  }

  /** Nächste Hilfestufe der offenen Aufgabe (Hinweis 1, Hinweis 2, Musterlösung); nie ein Fehlversuch. */
  private help(): void {
    if (!this.inputOpen) return;
    this.setState(requestHelp(this.state));
    this.refresh();
    if (this.current.progress.help === 3) this.nextButton.focus({ preventScroll: true });
  }

  /** „Weiter“: nach der Musterlösung zunächst skipTask, danach nextTask; nur vorwärts, nie ohne Abschluss der Aufgabe. */
  private proceed(): void {
    if (!this.canProceed) return;
    if (this.current.progress.result === 'open') this.setState(skipTask(this.state));
    this.setState(nextTask(this.state));
    if (this.state.status === 'completed') this.renderSummary();
    else {
      this.renderTask();
      this.focusInitial();
    }
  }

  private renderSummary(): void {
    const mission = this.mission;
    const stats = missionStatistics(mission);
    const n = mission.tasks.length;
    this.countEl.textContent = 'Alle Aufgaben bearbeitet';
    this.progressEl.setAttribute('aria-valuenow', String(n));
    this.progressEl.setAttribute('aria-label', 'Alle Aufgaben bearbeitet');
    this.progressEl.replaceChildren(...mission.tasks.map(() => el('span', { class: 'gma-ov-seg done' })));
    this.abortButton.hidden = true;
    const row = (label: string, value: number, name: string, sub = false): HTMLElement[] => [
      el('dt', { class: sub ? 'gma-ov-sub' : '', text: label }),
      el('dd', { text: String(value), attrs: { 'data-ov': name } }),
    ];
    const done = el('button', { class: 'gma-ov-btn gma-ov-btn-primary', text: 'Weiterspielen', attrs: { type: 'button', 'data-ov': 'continue', 'data-native': '' } });
    done.addEventListener('click', (e) => this.onAction(e, () => this.continuePlaying()), { signal: this.abort?.signal });
    this.body.setAttribute('data-answer', 'summary');
    this.body.replaceChildren(
      el(
        'section',
        { class: 'gma-ov-summary', attrs: { 'data-ov': 'summary', 'aria-label': 'Abschlussübersicht' } },
        el('h3', { text: this.titleEl.textContent ?? '' }),
        this.renderEvaluation(mission),
        el(
          'dl',
          {},
          ...row('Selbstständig gelöste Aufgaben', stats.solvedIndependently, 'stat-independent'),
          ...row('Davon im ersten Versuch gelöst', stats.solvedFirstAttempt, 'stat-first', true),
          ...row('Mit Hilfe gelöste Aufgaben', stats.solvedWithHints, 'stat-hints'),
          ...row('Mit Musterlösung bearbeitete Aufgaben', stats.workedWithSolution, 'stat-solution'),
          ...row('Insgesamt bearbeitete Aufgaben', stats.taskCount, 'stat-total'),
        ),
        done,
      ),
    );
    this.continueButton = done;
    done.focus({ preventScroll: true });
  }

  /** Ergebnis vor der Statistik (MA-3): richtige Erstversuche, XP, Stern (Werte S-E1). Gebucht wird über den MissionController (SP-1). */
  private renderEvaluation(mission: ActiveMission): HTMLElement {
    if (mission.zweck) {
      // SP-6: Zugangsrätsel und Schritte einer Spezialmission haben eine feste Belohnung statt XP und Stern.
      const [kopf, zeile] =
        mission.zweck === 'zugang'
          ? ['Rätsel gelöst! Der Weg ist frei.', 'Belohnung: ein neuer besonderer Ort (+50 XP).']
          : ['Schritt geschafft!', 'Die Belohnung gibt es, wenn die ganze Spezialmission erledigt ist.'];
      return el(
        'div',
        { class: 'gma-ov-result', attrs: { 'data-ov': 'result', 'data-zweck': mission.zweck } },
        el('p', { class: 'gma-ov-result-line', attrs: { 'data-ov': 'result-zweck' }, text: kopf }),
        el('p', { class: 'gma-ov-result-line', attrs: { 'data-ov': 'result-xp' }, text: zeile }),
      );
    }
    const ev = evaluateMission(mission);
    const starText = !ev.starAvailable
      ? 'Bei diesem Auftrag gibt es keinen Stern. Sterne vergeben die Lehrkräfte.'
      : ev.star
      ? 'Stern erreicht!'
      : `Für den Stern zählen ${ev.starCorrect} von ${ev.taskCount} Aufgaben, du brauchst ${ev.starThreshold}. Hinweise und ein zweiter Versuch sind erlaubt, die Musterlösung nicht.${mission.tasks.some((t) => t.task.answerType === 'single_choice') ? ' Bei Aufgaben zum Auswählen zählt die erste Antwort.' : ''}`;
    return el(
      'div',
      { class: 'gma-ov-result', attrs: { 'data-ov': 'result' } },
      el('p', { class: 'gma-ov-result-line', attrs: { 'data-ov': 'result-first' }, text: `Richtig im ersten Versuch: ${ev.firstAttemptCorrect} von ${ev.taskCount}` }),
      el('p', { class: 'gma-ov-result-line', attrs: { 'data-ov': 'result-xp' }, text: `Erhaltene XP: ${ev.xp}` }),
      el('p', {
        class: ev.star ? 'gma-ov-result-star gma-ov-result-star-on' : 'gma-ov-result-star',
        attrs: { 'data-ov': 'result-star', 'data-star': ev.star ? 'yes' : ev.starAvailable ? 'no' : 'none' },
        text: ev.star ? `★ ${starText}` : starText,
      }),
    );
  }

  private continuePlaying(): void {
    if (this.state.status !== 'completed') return;
    const next = returnToWorld(this.state);
    this.setState(next);
    this.close();
    this.options.onReturnToWorld?.(next);
  }

  /** Eingabetaste: prüft die Antwort; nach Abschluss der Aufgabe geht sie weiter; in der Übersicht spielt sie weiter. */
  private primaryAction(): void {
    if (this.state.status === 'completed') this.continuePlaying();
    else if (this.inputOpen) this.submit();
    else this.proceed();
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
    else if (this.state.status === 'completed') first = this.continueButton ?? undefined;
    else {
      // Nur Elemente der aktuellen Aufgabenansicht (verbunden und fokussierbar), nie Referenzen entfernter Ansichten.
      const field = this.fields.text ?? this.cells[this.input.cell] ?? this.fields[this.input.active];
      first = field?.isConnected ? field : (this.choiceButtons.find((b) => b.isConnected && b.tabIndex === 0) ?? focusableIn(this.right)[0] ?? this.left);
    }
    if (first?.isConnected) first.focus({ preventScroll: true });
    else this.root.focus({ preventScroll: true });
  }

  private onKeyUp(e: KeyboardEvent): void {
    e.stopPropagation();
  }

  private onKeyDown(e: KeyboardEvent): void {
    // Keine Taste erreicht die Spielsteuerung, solange das Overlay offen ist.
    e.stopPropagation();
    if (!this.root) return;
    // Enter-Autorepeat zentral: Eine gehaltene Taste löst nie eine weitere Aktion aus – weder zustandsabhängig noch über die
    // native Aktivierung der gerade fokussierten Schaltfläche (Fokus kann sich während des Haltens ändern).
    if (e.key === 'Enter' && e.repeat) {
      e.preventDefault();
      return;
    }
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

    if (this.state.status === 'completed') {
      if (e.key === 'Enter' && !(e.target instanceof Element && e.target.closest('button[data-native]'))) {
        e.preventDefault();
        this.primaryAction();
      }
      return;
    }
    const target = e.target instanceof Element ? e.target : null;
    const onNativeButton = target?.closest('button[data-native]') != null;
    if (e.key === 'Enter') {
      // Auf Aktionsschaltflächen gilt deren eigene (einmalige) Aktivierung.
      if (!onNativeButton) {
        e.preventDefault();
        this.primaryAction();
      }
      return;
    }
    if (this.inputOpen && target?.closest('[data-ov="grid"]') != null && this.gridKey(e.key)) {
      e.preventDefault();
      return;
    }
    if (e.key === ' ') {
      if (!onNativeButton && target?.closest('button') == null) e.preventDefault();
      return;
    }
    if (!this.inputOpen) return;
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
    if (task.answerType === 'gaps' && action.type === 'pick' && !this.cardButtons.some((b) => b.dataset['cardId'] === action.id)) return;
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
