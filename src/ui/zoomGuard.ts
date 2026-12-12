/**
 * Schutz vor ungewolltem Seitenzoom (Issue #35, Safari/iPadOS).
 *
 * Ursachen, gegen die dieses Modul schützt:
 * 1. Doppeltipp-Zoom: Safari ignoriert `user-scalable=no`/`maximum-scale` im Viewport-Meta (seit iOS 10) und löst bei zwei
 *    schnellen Tipps nahe beieinander einen Zoom aus, auch wenn die Steuerelemente Pointer Events verarbeiten (`preventDefault`
 *    auf `pointerdown` verhindert den Zoom nicht). Betroffen ist besonders das schnelle, wiederholte Betätigen der Spielsteuerung
 *    (z. B. L oder P). Gegenmittel: zweiter `touchend` innerhalb von `DOUBLE_TAP_MS` auf der Spielsteuerung wird abgebrochen.
 *    Zusätzlich setzt das Stylesheet `touch-action` (Spielfläche `none`, Aufgabenoverlay `manipulation`).
 * 2. Pinch-Zoom: Safari meldet Zweifingergesten als `gesturestart`/`gesturechange`/`gestureend` (nur WebKit); `preventDefault()`
 *    verhindert die Vergrößerung. Die Berührungsereignisse selbst (Mehrfingerbedienung: Joystick und Tasten gleichzeitig)
 *    bleiben unangetastet.
 * 3. Bleibende Vergrößerung: Ist die Seite trotzdem vergrößert (`visualViewport.scale > 1`), wird der Viewport einmal neu gesetzt,
 *    damit Safari die Skalierung zurücknimmt.
 * 4. Fokus-Zoom bei Eingabefeldern (Safari zoomt bei Fokus auf Felder mit weniger als 16 px Schrift): Die App verwendet keine
 *    nativen Eingabefelder (Antwortfelder sind benutzerdefinierte Elemente mit eigener Tastatur); ein Test sichert das ab.
 *
 * Wirkung auf einem echten iPad ist durch Emulation nicht nachweisbar; ein physischer iPad-Test bleibt erforderlich.
 */

/** Zwei Tipps auf die Spielsteuerung innerhalb dieser Zeit (ms) gelten als Doppeltipp. */
export const DOUBLE_TAP_MS = 350;
/** Elemente, auf denen ein Doppeltipp abgebrochen wird: Spielfläche und Spielsteuerung (alle verarbeiten Pointer Events, nicht `click`). */
export const GAME_SURFACE_SELECTOR = '#game, .action-button, .joystick-base';
/** Ab dieser Skalierung gilt die Seite als vergrößert. */
export const ZOOMED_SCALE = 1.01;

const GESTURE_EVENTS = ['gesturestart', 'gesturechange', 'gestureend'] as const;

interface ViewportLike {
  scale: number;
  addEventListener(type: 'resize', listener: () => void): void;
  removeEventListener(type: 'resize', listener: () => void): void;
}

export interface ZoomGuardEnv {
  doc: Document;
  visualViewport?: ViewportLike | null;
  now: () => number;
  /** Plant `fn` auf den nächsten Bildaufbau (Rückstellung des Viewports). */
  schedule: (fn: () => void) => void;
}

export interface ZoomGuard {
  /** Entfernt alle Listener. */
  destroy(): void;
  /** Zahl der abgebrochenen Doppeltipps (für Tests). */
  readonly blockedDoubleTaps: number;
  /** Zahl der Viewport-Rückstellungen (für Tests). */
  readonly resets: number;
}

/** Setzt den Viewport neu, damit Safari die Skalierung zurücknimmt: erst feste Skalierung 1, im nächsten Bild der Ursprungswert. */
function resetViewport(doc: Document, schedule: (fn: () => void) => void): void {
  const meta = doc.querySelector('meta[name="viewport"]');
  if (!meta) return;
  const original = meta.getAttribute('content') ?? '';
  meta.setAttribute('content', 'width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, user-scalable=no');
  schedule(() => meta.setAttribute('content', original));
}

export function installZoomGuard(env?: Partial<ZoomGuardEnv>): ZoomGuard {
  const doc = env?.doc ?? document;
  const vv = env && 'visualViewport' in env ? env.visualViewport : (typeof window !== 'undefined' ? window.visualViewport : null);
  const now = env?.now ?? (() => performance.now());
  const schedule = env?.schedule ?? ((fn: () => void) => void requestAnimationFrame(fn));
  const cleanups: (() => void)[] = [];
  let lastTouchEnd = -Infinity;
  let blocked = 0;
  let resets = 0;

  for (const type of GESTURE_EVENTS) {
    const onGesture = (e: Event): void => {
      if (e.cancelable) e.preventDefault();
    };
    doc.addEventListener(type, onGesture, { passive: false });
    cleanups.push(() => doc.removeEventListener(type, onGesture));
  }

  const onTouchEnd = (e: Event): void => {
    const t = now();
    const target = e.target as { closest?: (selector: string) => unknown } | null;
    const onSurface = typeof target?.closest === 'function' && target.closest(GAME_SURFACE_SELECTOR) !== null;
    if (onSurface && e.cancelable && t - lastTouchEnd < DOUBLE_TAP_MS) {
      e.preventDefault();
      blocked++;
    }
    lastTouchEnd = t;
  };
  doc.addEventListener('touchend', onTouchEnd, { capture: true, passive: false });
  cleanups.push(() => doc.removeEventListener('touchend', onTouchEnd, { capture: true }));

  let resetting = false;
  const onViewportResize = (): void => {
    if (!vv || resetting || vv.scale <= ZOOMED_SCALE) return;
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
    vv.addEventListener('resize', onViewportResize);
    cleanups.push(() => vv.removeEventListener('resize', onViewportResize));
  }

  return {
    destroy: () => {
      for (const c of cleanups.splice(0)) c();
    },
    get blockedDoubleTaps() {
      return blocked;
    },
    get resets() {
      return resets;
    },
  };
}
