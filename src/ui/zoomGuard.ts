/**
 * Schutz vor ungewolltem Seitenzoom (Issue #35, Safari/iPadOS; Nachbesserung ZH-R20/ZH-R21).
 *
 * Ursachen, gegen die dieses Modul schützt:
 * 1. Doppeltipp-Zoom: Safari ignoriert `user-scalable=no`/`maximum-scale` im Viewport-Meta (seit iOS 10) und löst bei zwei
 *    schnellen Tipps nahe beieinander einen Zoom aus, auch wenn die Steuerelemente Pointer Events verarbeiten (`preventDefault`
 *    auf `pointerdown` verhindert den Zoom nicht). Betroffen ist besonders das schnelle, wiederholte Betätigen der Spielsteuerung
 *    (z. B. L oder P). Gegenmittel: Der zweite `touchend` eines Doppeltipps wird abgebrochen. Als Doppeltipp gilt nur, was
 *    räumlich und zeitlich zusammengehört (ZH-R20): zwei Einfingertipps auf demselben Bedienelement (gleiches Ziel), jeweils ohne
 *    nennenswerte Bewegung und kurz, innerhalb von `DOUBLE_TAP_MS` und `DOUBLE_TAP_DISTANCE_PX`. Berührungen verschiedener
 *    Bedienelemente (Joystick, Taste, Menü) sind unabhängig voneinander, ebenso Berührungen, an denen ein zweiter Finger auf
 *    demselben Element beteiligt ist (Pinch oder Mehrfingergeste).
 *    Zusätzlich setzt das Stylesheet `touch-action` (Spielfläche `none`, Aufgabenoverlay `manipulation`).
 * 2. Pinch-Zoom: Safari meldet Zweifingergesten als `gesturestart`/`gesturechange`/`gestureend` (nur WebKit); `preventDefault()`
 *    verhindert die Vergrößerung. Dies geschieht nicht global (ZH-R21): In Lesekontexten (Menü, Dialog, Aufgabenoverlay) bleiben
 *    die Gesten unangetastet, damit Texte vergrößert gelesen werden können. Die Berührungsereignisse selbst (Mehrfingerbedienung:
 *    Joystick und Tasten gleichzeitig) bleiben unangetastet.
 * 3. Bleibende Vergrößerung: Ist die Seite trotzdem vergrößert (`visualViewport.scale > 1`), wird der Viewport neu gesetzt, damit
 *    Safari die Skalierung zurücknimmt. Geprüft wird beim Installieren (bereits erhöhte Anfangsskalierung), bei Größenänderung des
 *    visuellen Viewports, bei `pageshow`/`orientationchange` und beim ersten Tippen auf die Spielfläche. Solange ein Lesekontext
 *    offen ist, wird nicht zurückgesetzt; nach dessen Schließen greift die Prüfung beim nächsten Tippen. Die Rückstellung behält
 *    alle übrigen Viewport-Direktiven (z. B. `width`, `viewport-fit=cover`) bei und überschreibt nur die Skalierungswerte. Erfolglose
 *    Versuche sind auf `MAX_RESET_ATTEMPTS` hintereinander begrenzt; danach ruht der Schutz, bis die Seite wieder unvergrößert ist.
 * 4. Fokus-Zoom bei Eingabefeldern (Safari zoomt bei Fokus auf Felder mit weniger als 16 px Schrift): Die App verwendet keine
 *    nativen Eingabefelder (Antwortfelder sind benutzerdefinierte Elemente mit eigener Tastatur); ein Test sichert das ab.
 *
 * Wirkung auf einem echten iPad ist durch Emulation nicht nachweisbar; ein physischer iPad-Test bleibt erforderlich.
 */

/** Zwei Tipps auf dasselbe Bedienelement innerhalb dieser Zeit (ms) gelten als Doppeltipp. */
export const DOUBLE_TAP_MS = 350;
/** Höchstabstand (CSS-px) zwischen den Berührungspunkten zweier Tipps eines Doppeltipps. */
export const DOUBLE_TAP_DISTANCE_PX = 48;
/** Eine Berührung gilt nur als Tipp, wenn sie höchstens so lange (ms) dauert … */
export const TAP_MAX_MS = 400;
/** … und sich höchstens so weit (CSS-px) vom Startpunkt entfernt. */
export const TAP_SLOP_PX = 12;
/** Elemente, auf denen ein Doppeltipp abgebrochen wird: Spielfläche und Spielsteuerung (alle verarbeiten Pointer Events, nicht `click`). */
export const GAME_SURFACE_SELECTOR = '#game, .action-button, .joystick-base, .joystick-zone';
/** Lesekontexte (Menü, Dialog, Aufgabenoverlay): Gesten werden dort nicht unterdrückt, ein Zoom wird nicht zurückgesetzt. */
export const READING_SELECTOR = '.gma-ov, .menu-overlay';
/** Ab dieser Skalierung gilt die Seite als vergrößert. */
export const ZOOMED_SCALE = 1.01;
/** Erfolglose Rückstellversuche hintereinander, danach ruht der Schutz bis zur nächsten unvergrößerten Seite. */
export const MAX_RESET_ATTEMPTS = 3;

const GESTURE_EVENTS = ['gesturestart', 'gesturechange', 'gestureend'] as const;
const SCALE_KEYS = ['initial-scale', 'minimum-scale', 'maximum-scale', 'user-scalable'];
const FIXED_SCALE = ['initial-scale=1.0', 'minimum-scale=1.0', 'maximum-scale=1.0', 'user-scalable=no'];

/**
 * Viewport-Inhalt mit fest auf 1 gesetzter Skalierung. Alle übrigen Direktiven (`width`, `viewport-fit=cover`, …) bleiben erhalten,
 * nur die Skalierungswerte werden ersetzt.
 */
export function fixedScaleViewport(content: string): string {
  const kept = content
    .split(',')
    .map((d) => d.trim())
    .filter((d) => d !== '' && !SCALE_KEYS.includes((d.split('=')[0] ?? '').trim().toLowerCase()));
  return [...kept, ...FIXED_SCALE].join(', ');
}

interface ViewportLike {
  scale: number;
  addEventListener(type: 'resize', listener: () => void): void;
  removeEventListener(type: 'resize', listener: () => void): void;
}

/** Was der Schutz von einem Element braucht (im Test durch Attrappen ersetzbar). */
interface ElementLike {
  closest?: (selector: string) => unknown;
}

interface TouchLike {
  identifier: number;
  target?: unknown;
  clientX: number;
  clientY: number;
}

interface TouchEventLike {
  cancelable: boolean;
  /** Alle derzeit aktiven Berührungen (nach dem Ereignis). */
  touches?: ArrayLike<TouchLike>;
  changedTouches?: ArrayLike<TouchLike>;
  preventDefault(): void;
}

export interface ZoomGuardEnv {
  doc: Document;
  visualViewport?: ViewportLike | null;
  now: () => number;
  /** Plant `fn` auf den nächsten Bildaufbau (Rückstellung des Viewports). */
  schedule: (fn: () => void) => void;
  /** Ist ein Lesekontext (Menü, Dialog, Aufgabenoverlay) sichtbar? Standard: Prüfung des Dokuments anhand von `READING_SELECTOR`. */
  isReadingOpen: () => boolean;
}

export interface ZoomGuard {
  /** Entfernt alle Listener. */
  destroy(): void;
  /** Zahl der abgebrochenen Doppeltipps (für Tests). */
  readonly blockedDoubleTaps: number;
  /** Zahl der Viewport-Rückstellungen (für Tests). */
  readonly resets: number;
  /** Der Schutz hat nach `MAX_RESET_ATTEMPTS` erfolglosen Rückstellungen aufgegeben (bis die Seite wieder unvergrößert ist). */
  readonly gaveUp: boolean;
}

/** Setzt den Viewport neu, damit Safari die Skalierung zurücknimmt: erst feste Skalierung 1 (übrige Direktiven bleiben), im nächsten Bild der Ursprungswert. */
function resetViewport(doc: Document, schedule: (fn: () => void) => void): void {
  const meta = doc.querySelector('meta[name="viewport"]');
  if (!meta) return;
  const original = meta.getAttribute('content') ?? '';
  meta.setAttribute('content', fixedScaleViewport(original));
  schedule(() => meta.setAttribute('content', original));
}

function defaultReadingOpen(doc: Document): boolean {
  if (typeof doc.querySelectorAll !== 'function') return false;
  return [...doc.querySelectorAll(READING_SELECTOR)].some((el) => !(el as HTMLElement).hidden && el.closest('[hidden]') === null);
}

const closestOf = (target: unknown, selector: string): unknown => {
  const el = target as ElementLike | null;
  return typeof el?.closest === 'function' ? el.closest(selector) : null;
};

interface ActiveTouch {
  /** Bedienelement, auf dem die Berührung begann. */
  control: unknown;
  x: number;
  y: number;
  t0: number;
  moved: boolean;
  /** Ein zweiter Finger war auf demselben Bedienelement beteiligt: kein Einfingertipp. */
  multi: boolean;
}

interface LastTap {
  t: number;
  x: number;
  y: number;
}

export function installZoomGuard(env?: Partial<ZoomGuardEnv>): ZoomGuard {
  const doc = env?.doc ?? document;
  const vv = env && 'visualViewport' in env ? env.visualViewport : (typeof window !== 'undefined' ? window.visualViewport : null);
  const now = env?.now ?? (() => performance.now());
  const schedule = env?.schedule ?? ((fn: () => void) => void requestAnimationFrame(fn));
  const isReadingOpen = env?.isReadingOpen ?? (() => defaultReadingOpen(doc));
  const cleanups: (() => void)[] = [];
  const listen = (type: string, fn: (e: never) => void, opts: AddEventListenerOptions): void => {
    doc.addEventListener(type, fn as unknown as EventListener, opts);
    cleanups.push(() => doc.removeEventListener(type, fn as unknown as EventListener, { capture: opts.capture }));
  };
  let blocked = 0;
  let resets = 0;

  // --- Pinch (Safari-Gestenereignisse): nur außerhalb von Lesekontexten unterdrücken -------------------------------------------
  for (const type of GESTURE_EVENTS) {
    listen(
      type,
      (e: Event) => {
        if (closestOf(e.target, READING_SELECTOR) !== null) return;
        if (e.cancelable) e.preventDefault();
      },
      { passive: false },
    );
  }

  // --- Doppeltipp: nur zusammengehörige Einfingertipps auf demselben Bedienelement ----------------------------------------------
  const active = new Map<number, ActiveTouch>();
  const lastTap = new Map<unknown, LastTap>();

  listen(
    'touchstart',
    (e: TouchEventLike) => {
      const t = now();
      // Verwaiste Einträge (touchend/touchcancel erreichte uns nicht, z. B. weil das Ziel aus dem Dokument entfernt wurde) verwerfen.
      if (e.touches) {
        const live = new Set(Array.from(e.touches, (x) => x.identifier));
        for (const id of [...active.keys()]) if (!live.has(id) && !Array.from(e.changedTouches ?? []).some((c) => c.identifier === id)) active.delete(id);
      }
      for (const touch of Array.from(e.changedTouches ?? [])) {
        const control = closestOf(touch.target, GAME_SURFACE_SELECTOR);
        const rec: ActiveTouch = { control, x: touch.clientX, y: touch.clientY, t0: t, moved: false, multi: false };
        if (control !== null) {
          for (const other of active.values()) {
            if (other.control === control) {
              other.multi = true;
              rec.multi = true;
            }
          }
          // Beginn einer neuen Berührung der Spielfläche: eine bleibende Vergrößerung wird hier zurückgesetzt.
          checkZoom();
        }
        active.set(touch.identifier, rec);
      }
    },
    { capture: true, passive: true },
  );

  listen(
    'touchmove',
    (e: TouchEventLike) => {
      for (const touch of Array.from(e.changedTouches ?? [])) {
        const rec = active.get(touch.identifier);
        if (rec && !rec.moved && Math.hypot(touch.clientX - rec.x, touch.clientY - rec.y) > TAP_SLOP_PX) rec.moved = true;
      }
    },
    { capture: true, passive: true },
  );

  listen(
    'touchcancel',
    (e: TouchEventLike) => {
      for (const touch of Array.from(e.changedTouches ?? [])) {
        const rec = active.get(touch.identifier);
        if (rec) lastTap.delete(rec.control);
        active.delete(touch.identifier);
      }
    },
    { capture: true, passive: true },
  );

  listen(
    'touchend',
    (e: TouchEventLike) => {
      const t = now();
      let block = false;
      for (const touch of Array.from(e.changedTouches ?? [])) {
        const rec = active.get(touch.identifier);
        active.delete(touch.identifier);
        if (!rec || rec.control === null) continue;
        // ZH-R24: Der Abstand Start→Ende zählt auch ohne touchmove (z. B. wenn die Bewegung nicht gemeldet wurde).
        const travelled = Math.hypot(touch.clientX - rec.x, touch.clientY - rec.y);
        const isTap = !rec.multi && !rec.moved && travelled <= TAP_SLOP_PX && t - rec.t0 <= TAP_MAX_MS;
        if (!isTap) {
          lastTap.delete(rec.control);
          continue;
        }
        const prev = lastTap.get(rec.control);
        if (prev && t - prev.t < DOUBLE_TAP_MS && Math.hypot(rec.x - prev.x, rec.y - prev.y) <= DOUBLE_TAP_DISTANCE_PX) block = true;
        lastTap.set(rec.control, { t, x: rec.x, y: rec.y });
      }
      if (block && e.cancelable) {
        e.preventDefault();
        blocked++;
      }
    },
    { capture: true, passive: false },
  );

  // --- Bleibende Vergrößerung ------------------------------------------------------------------------------------------------
  let resetting = false;
  let attempts = 0;
  let gaveUp = false;
  const checkZoom = (): void => {
    if (!vv) return;
    if (vv.scale <= ZOOMED_SCALE) {
      attempts = 0; // unvergrößert: der letzte Versuch war erfolgreich (oder nichts zu tun)
      gaveUp = false;
      return;
    }
    if (resetting || isReadingOpen()) return; // Rückstellung läuft bzw. der Text wird gerade vergrößert gelesen
    if (attempts >= MAX_RESET_ATTEMPTS) {
      gaveUp = true;
      return;
    }
    attempts++;
    resetting = true;
    resets++;
    resetViewport(doc, (fn) =>
      schedule(() => {
        fn();
        resetting = false;
      }),
    );
  };
  if (vv) {
    vv.addEventListener('resize', checkZoom);
    cleanups.push(() => vv.removeEventListener('resize', checkZoom));
    for (const type of ['pageshow', 'orientationchange']) {
      const win = typeof window !== 'undefined' ? window : null;
      if (!win) break;
      win.addEventListener(type, checkZoom);
      cleanups.push(() => win.removeEventListener(type, checkZoom));
    }
    checkZoom(); // bereits beim Start erhöhte Skalierung (z. B. wiederhergestellte Seite)
  }

  return {
    destroy: () => {
      for (const c of cleanups.splice(0)) c();
      active.clear();
      lastTap.clear();
    },
    get blockedDoubleTaps() {
      return blocked;
    },
    get resets() {
      return resets;
    },
    get gaveUp() {
      return gaveUp;
    },
  };
}
