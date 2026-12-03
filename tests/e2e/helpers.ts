import type { CDPSession, Page } from '@playwright/test';

export interface Snapshot {
  mode: 'onFoot' | 'driving';
  player: { x: number; y: number; facing: number };
  vehicles: { id: string; x: number; y: number; heading: number; speed: number }[];
  activeVehicleId: string | null;
  actions: { slot: string; key: string; label: string; enabled: boolean }[];
  paused: boolean;
  zoom: number;
}

type GmaWindow = { __gma?: { snapshot(): Snapshot; teleportPlayer(x: number, y: number): void } };

export async function openGame(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  await page.goto('/?e2e');
  await page.waitForFunction(() => {
    const g = (window as unknown as GmaWindow).__gma;
    return !!g && g.snapshot().zoom > 0;
  });
  return errors;
}

export const snap = (page: Page): Promise<Snapshot> =>
  page.evaluate(() => (window as unknown as GmaWindow).__gma!.snapshot());

export const teleport = (page: Page, x: number, y: number): Promise<void> =>
  page.evaluate(([px, py]) => (window as unknown as GmaWindow).__gma!.teleportPlayer(px!, py!), [x, y]);

export async function hold(page: Page, key: string, ms: number): Promise<void> {
  await page.keyboard.down(key);
  await page.waitForTimeout(ms);
  await page.keyboard.up(key);
}

/** Echte Touch-Ereignisse über CDP (erzeugen Pointer Events mit pointerType=touch). */
export class Touch {
  private constructor(private readonly cdp: CDPSession) {}
  static async create(page: Page): Promise<Touch> {
    return new Touch(await page.context().newCDPSession(page));
  }
  private send(type: 'touchStart' | 'touchMove' | 'touchEnd', points: { x: number; y: number; id: number }[]): Promise<unknown> {
    return this.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  }
  start(points: { x: number; y: number; id: number }[]): Promise<unknown> {
    return this.send('touchStart', points);
  }
  move(points: { x: number; y: number; id: number }[]): Promise<unknown> {
    return this.send('touchMove', points);
  }
  end(remaining: { x: number; y: number; id: number }[] = []): Promise<unknown> {
    return this.send('touchEnd', remaining);
  }
}
