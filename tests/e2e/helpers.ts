import { expect, test as base, type CDPSession, type Page } from '@playwright/test';

export type Snapshot = import('../../src/testing/e2eApi').E2eSnapshot;

type Api = {
  snapshot(): Snapshot;
  afterNextStep(): Promise<import('../../src/testing/e2eApi').StepSnapshot>;
  teleportPlayer(x: number, y: number): void;
  teleportVehicle(id: string, x: number, y: number, heading: number, speed?: number): void;
  verkehr(): { id: string; x: number; y: number; heading: number; speed: number }[] | null;
  ampeln(): { lane: number; x: number; y: number; color: string }[] | null;
  fussgaenger(): { id: string; x: number; y: number; mode: string; moving: boolean }[] | null;
  markt(): { verkaeufer: { id: string; x: number; y: number }[] };
  setzeBall(x: number, y: number): void;
  fussball(): { spieler: { id: string; x: number; y: number }[]; ball: { x: number; y: number }; stand: [number, number] } | null;
  spielerTexturen(): { alle: string[]; aktiv: string | null };
  gebaeude(): { doors: { id: string; interiorId: string; x: number; y: number; inward: 'N' | 'S' | 'O' | 'W' }[]; interiors: { id: string; label: string; npc: { id: string; x: number; y: number }; exit: { x: number; y: number }; exitSide: 'N' | 'S' | 'O' | 'W' }[] };
  resetStats(): void;
  failGeneration(fail: boolean): void;
  destroy(): void;
  restart(): void;
  probeRelease(action: 'restart' | 'destroy'): import('../../src/testing/e2eApi').ReleaseProbe;
  isRunning(): boolean;
};
type GmaWindow = { __gma?: Api };

/** Öffnet den instrumentierten E2E-Build (Basis-URL der Playwright-Konfiguration) und wartet auf die Szene. `defaultWorld: null` lädt ohne Weltparameter (Standardwelt). */
export async function openGame(page: Page, query = '', defaultWorld: string | null = 'diedorf'): Promise<string[]> {
  // Die Standardwelt ist Zahlenheim; die übrigen E2E-Tests laufen unverändert gegen die technische Testfixture Diedorf.
  if (defaultWorld && !/[?&]welt=/.test(query)) query += `${query.includes('?') ? '&' : '?'}welt=${defaultWorld}`;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  await page.goto(`/${query}`);
  // GRAFIK-06: Jeder Spielstart führt über den Startbildschirm (Welt 1).
  await waehleWelt1(page);
  await page.waitForFunction(() => {
    const g = (window as unknown as GmaWindow).__gma;
    return !!g && g.isRunning() && g.snapshot().zoom > 0 && g.snapshot().simSteps > 0;
  });
  return errors;
}

/** GRAFIK-06: Welt 1 auf dem Startbildschirm wählen (wie ein Klick bzw. Tipp der Spielerin oder des Spielers). */
export async function waehleWelt1(page: Page): Promise<void> {
  const karte = page.getByTestId('welt-1');
  await karte.waitFor({ state: 'visible' });
  await karte.click();
  await page.getByTestId('weltenauswahl').waitFor({ state: 'hidden' });
}

export const snap = (page: Page): Promise<Snapshot> =>
  page.evaluate(() => (window as unknown as GmaWindow).__gma!.snapshot());

/** Registriert die Messung sofort. Das Ergebnis kann nach Freigabe der Bildschleife gelesen werden. */
export const captureNextStep = (page: Page) =>
  page.evaluateHandle(() => ({ result: (window as unknown as GmaWindow).__gma!.afterNextStep() }));

export const teleport = (page: Page, x: number, y: number): Promise<void> =>
  page.evaluate(([px, py]) => (window as unknown as GmaWindow).__gma!.teleportPlayer(px!, py!), [x, y]);

export const teleportVehicle = (page: Page, id: string, x: number, y: number, heading: number, speed = 0): Promise<void> =>
  page.evaluate(
    ([i, px, py, h, sp]) =>
      (window as unknown as GmaWindow).__gma!.teleportVehicle(i as string, px as number, py as number, h as number, sp as number),
    [id, x, y, heading, speed],
  );

export const failGeneration = (page: Page, fail: boolean): Promise<void> => page.evaluate((f) => (window as unknown as GmaWindow).__gma!.failGeneration(f), fail);
export const resetStats = (page: Page): Promise<void> => page.evaluate(() => (window as unknown as GmaWindow).__gma!.resetStats());
export const restartGame = (page: Page): Promise<void> => page.evaluate(() => (window as unknown as GmaWindow).__gma!.restart());
export const destroyGame = (page: Page): Promise<void> => page.evaluate(() => (window as unknown as GmaWindow).__gma!.destroy());

/**
 * Wartet auf Spielzeit statt auf Echtzeit: Die Simulation holt bei langen Frames bewusst weniger
 * Spielzeit nach (Framezeit-Kappung). Gezählt werden ausgeführte 1/60-s-Schritte. Das Timeout ist
 * großzügig (Echtzeit), damit langsame Renderer nicht zu Fehlschlägen führen.
 */
export async function simWait(page: Page, seconds: number, timeout = 20_000): Promise<void> {
  const target = (await snap(page)).simSteps + Math.max(1, Math.round(seconds * 60));
  await expect.poll(async () => (await snap(page)).simSteps, { timeout, message: `Simulation läuft ${seconds} s Spielzeit` }).toBeGreaterThanOrEqual(target);
}

/** Wartet auf gezeichnete Bilder (für Pausenprüfungen, in denen keine Spielzeit vergeht). */
export const frames = (page: Page, n = 5): Promise<void> =>
  page.evaluate(
    (count) =>
      new Promise<void>((resolve) => {
        const tick = (left: number): void => (left <= 0 ? resolve() : void requestAnimationFrame(() => tick(left - 1)));
        tick(count);
      }),
    n,
  );

/**
 * Hält die Bildschleife an (requestAnimationFrame-Aufrufe werden gesammelt), sodass bis zur Wiederaufnahme keine
 * Simulationsschritte laufen. Rückgabe: Funktion zur Wiederaufnahme. Zustandsbasiert: Die Funktion kehrt erst zurück,
 * wenn ein bereits laufendes Bild ausgelaufen und die Schleife nachweislich angehalten ist (neue Anforderung abgefangen).
 * Nur für Tests in Chromium-Seiten des instrumentierten Builds; verändert keinen Produktionscode.
 */
export async function freezeFrames(page: Page): Promise<() => Promise<void>> {
  type W = { __held: FrameRequestCallback[] | null; __raf: typeof requestAnimationFrame };
  await page.evaluate(() => {
    const w = window as unknown as W;
    w.__raf = window.requestAnimationFrame.bind(window);
    w.__held = [];
    window.requestAnimationFrame = (cb) => (w.__held!.push(cb), w.__held!.length);
  });
  await page.waitForFunction(() => ((window as unknown as W).__held?.length ?? 0) > 0);
  return () =>
    page.evaluate(() => {
      const w = window as unknown as W;
      window.requestAnimationFrame = w.__raf;
      const held = w.__held ?? [];
      w.__held = null;
      for (const cb of held) w.__raf(cb);
    });
}

/** Tastatur mit Garantie: Alles, was ein Test gedrückt hält, wird auch nach Fehlern wieder losgelassen. */
export class Keys {
  private readonly held = new Set<string>();
  constructor(private readonly page: Page) {}

  async down(code: string): Promise<void> {
    this.held.add(code);
    await this.page.keyboard.down(code);
  }
  async up(code: string): Promise<void> {
    await this.page.keyboard.up(code);
    this.held.delete(code);
  }
  /** Taste für die angegebene Spielzeit halten; wird auch bei Fehlern losgelassen. */
  async hold(code: string | string[], seconds: number): Promise<void> {
    const codes = Array.isArray(code) ? code : [code];
    try {
      for (const c of codes) await this.down(c);
      await simWait(this.page, seconds);
    } finally {
      for (const c of [...codes].reverse()) await this.up(c).catch(() => undefined);
    }
  }
  /** Kurzes Tippen (down + up) – laut Spezifikation unabhängig von der Framezeit. */
  async tap(code: string): Promise<void> {
    await this.page.keyboard.press(code);
  }
  async releaseAll(): Promise<void> {
    for (const c of [...this.held]) {
      await this.page.keyboard.up(c).catch(() => undefined);
      this.held.delete(c);
    }
  }
}

type TouchPoint = { x: number; y: number; id: number };

/** Echte Touch-Ereignisse über CDP (Pointer Events mit pointerType=touch). Nur Chromium. */
export class Touch {
  private cdp: CDPSession | null = null;
  private active = new Map<number, TouchPoint>();
  constructor(private readonly page: Page) {}

  private async session(): Promise<CDPSession> {
    if (this.page.context().browser()?.browserType().name() !== 'chromium') {
      throw new Error('Touch (CDP) ist nur in Chromium verfügbar; für WebKit browserübergreifende Tests (page.touchscreen.tap) verwenden.');
    }
    this.cdp ??= await this.page.context().newCDPSession(this.page);
    return this.cdp;
  }
  private async send(type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel', points: TouchPoint[]): Promise<void> {
    await (await this.session()).send('Input.dispatchTouchEvent', { type, touchPoints: points });
  }
  async start(points: TouchPoint[]): Promise<void> {
    for (const p of points) this.active.set(p.id, p);
    await this.send('touchStart', [...this.active.values()]);
  }
  async move(points: TouchPoint[]): Promise<void> {
    for (const p of points) this.active.set(p.id, p);
    await this.send('touchMove', [...this.active.values()]);
  }
  /**
   * Beendet alle (oder die angegebenen) Finger. Bei Input.dispatchTouchEvent/touchEnd sind die übergebenen Punkte
   * diejenigen, die losgelassen werden (leere Liste = alle); die übrigen bleiben aktiv.
   */
  async end(ids?: number[]): Promise<void> {
    const ended = ids ? [...this.active.values()].filter((p) => ids.includes(p.id)) : [];
    for (const id of ids ?? [...this.active.keys()]) this.active.delete(id);
    await this.send('touchEnd', ended);
  }
  async cancel(): Promise<void> {
    await this.send('touchCancel', []);
    this.active.clear();
  }
  async releaseAll(): Promise<void> {
    if (this.active.size === 0 || !this.cdp) return;
    await this.end().catch(() => undefined);
  }
}

export const test = base.extend<{ keys: Keys; touch: Touch }>({
  keys: async ({ page }, use) => {
    const keys = new Keys(page);
    try {
      await use(keys);
    } finally {
      await keys.releaseAll();
    }
  },
  touch: async ({ page }, use) => {
    const touch = new Touch(page);
    try {
      await use(touch);
    } finally {
      await touch.releaseAll();
    }
  },
});
export { expect };

/** Zählt alle Erzeugungen von AudioContext/webkitAudioContext/OfflineAudioContext (vor dem Laden der Seite aufrufen). */
export async function installAudioProbe(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown> & { __audioContexts: number };
    w.__audioContexts = 0;
    for (const name of ['AudioContext', 'webkitAudioContext', 'OfflineAudioContext', 'webkitOfflineAudioContext']) {
      const Orig = w[name] as (new (...a: unknown[]) => unknown) | undefined;
      if (!Orig) continue;
      w[name] = new Proxy(Orig, {
        construct(target, args, newTarget) {
          w.__audioContexts++;
          return Reflect.construct(target, args, newTarget);
        },
      });
    }
  });
}

export const audioContextCount = (page: Page): Promise<number> => page.evaluate(() => (window as unknown as { __audioContexts: number }).__audioContexts);

export const probeRelease = (page: Page, action: 'restart' | 'destroy') =>
  page.evaluate((a) => (window as unknown as GmaWindow).__gma!.probeRelease(a), action);

/**
 * Hält `performance.now()` der Seite während `fn` an. Der Zoom-Schutz (Doppeltipp, `src/ui/zoomGuard.ts`) misst die Zeit zwischen
 * zwei Tipps damit; die Latenz echter Touch-Eingaben (CDP bzw. `page.touchscreen`) schwankt je nach Rechner um mehrere hundert
 * Millisekunden und würde einen Test sonst vom Zufall abhängig machen. Die Spielsimulation nutzt `performance.now()` nicht
 * (nur Diagnoseausgaben des Chunk-Renderers); der Takt kommt aus `requestAnimationFrame`.
 */
export async function withFrozenClock<T>(page: Page, fn: () => Promise<T>): Promise<T> {
  await page.evaluate(() => {
    const w = window as unknown as { __realNow?: () => number };
    w.__realNow ??= performance.now.bind(performance);
    const t = w.__realNow();
    performance.now = () => t;
  });
  try {
    return await fn();
  } finally {
    await page.evaluate(() => {
      const w = window as unknown as { __realNow?: () => number };
      if (w.__realNow) performance.now = w.__realNow;
    });
  }
}

/** GB-1: Türen und Innenräume der betretbaren Gebäude. */
export const gebaeude = (page: Page) => page.evaluate(() => (window as unknown as GmaWindow).__gma!.gebaeude());

export const spielerTexturen = (page: Page) => page.evaluate(() => (window as unknown as GmaWindow).__gma!.spielerTexturen());
