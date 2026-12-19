import { expect, type Page } from '@playwright/test';
import { E2E_PORT } from '../ports';

/** Alle 25 Generatorfamilien (Reihenfolge der Registry) und die drei Stufen. */
export const FAMILIES = [
  'M05-INT-01', 'M05-INT-02', 'M05-INT-03', 'M06-FRAC-01', 'M06-FRAC-02',
  'M05-GRO-01', 'M05-GRO-02', 'M05-GRO-03', 'M05-GRO-04', 'M05-GRO-05',
  'M05-GEO-01', 'M05-GEO-02', 'M05-GEO-03',
  'M06-GEO-01', 'M06-GEO-02', 'M06-GEO-03', 'M06-GEO-04', 'M06-GEO-05', 'M06-GEO-06',
  'M06-ALG-01', 'M06-ALG-02', 'M06-ALG-03',
  'M06-PROP-01', 'M06-PROP-02', 'M06-PROP-03',
] as const;
export const LEVELS = [1, 2, 3] as const;

export interface OverlayPage {
  /** Gesammelte Konsolen- und Seitenfehler sowie Anfragen an fremde Ursprünge. */
  readonly problems: string[];
}

/** Öffnet die Testansicht des instrumentierten E2E-Builds (Basis-URL der Playwright-Konfiguration). */
export async function openTestView(page: Page, query: string): Promise<OverlayPage> {
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(`console: ${m.text()}`);
  });
  const origin = `http://localhost:${E2E_PORT}`;
  page.on('request', (r) => {
    const url = r.url();
    if (!url.startsWith(origin) && !url.startsWith('data:') && !url.startsWith('blob:')) problems.push(`extern: ${url}`);
  });
  await page.goto(`/overlay-test.html${query}`);
  return { problems };
}

export const taskQuery = (generator: string, level: number, seed: string): string =>
  `?mode=task&generator=${generator}&level=${level}&seed=${encodeURIComponent(seed)}`;

export const ov = (page: Page, name: string) => page.locator(`[data-ov="${name}"]`);

export async function expectOverlayOpen(page: Page): Promise<void> {
  await expect(ov(page, 'root')).toHaveCount(1);
  await expect(ov(page, 'prompt')).toBeVisible();
}

type OverlayApi = {
  open(): void;
  isOpen(): boolean;
  state(): { status: string; mission?: { currentIndex: number; tasks: { progress: { result: string; help: number; incorrectAttempts: number; needsFormAttempts: number } }[] } };
  tasksUnchanged(): boolean;
  events(): string[];
  reopen(n: number): void;
  openTask(generator: string, level: number, seed: string): void;
  openMission(missionId: string, seed: string): void;
  close(): void;
};
export const api = <T>(page: Page, fn: (a: OverlayApi) => T): Promise<T> =>
  page.evaluate(`(${fn.toString()})(window.__gmaOverlay)`) as Promise<T>;

export const openTask = (page: Page, generator: string, level: number, seed: string): Promise<void> =>
  page.evaluate(([g, l, s]) => (window as unknown as { __gmaOverlay: { openTask(g: string, l: number, s: string): void } }).__gmaOverlay.openTask(g as string, l as number, s as string), [generator, level, seed]);

/** Fortschritt der aktuellen Aufgabe aus dem Missionszustand der Testansicht. */
export async function progress(page: Page): Promise<{ result: string; help: number; incorrectAttempts: number; needsFormAttempts: number; index: number }> {
  return api(page, (a) => {
    const st = a.state();
    if (st.status !== 'active' && st.status !== 'completed') throw new Error(`Zustand ${st.status}`);
    const m = st.mission as { currentIndex: number; tasks: { progress: { result: string; help: number; incorrectAttempts: number; needsFormAttempts: number } }[] };
    return { ...m.tasks[m.currentIndex]!.progress, index: m.currentIndex };
  });
}

/** Tippt Zeichen über die Bildschirmtastatur (Klick; mit hasTouch-Kontext auch Tippen); „/“ = Bruchtaste. */
export async function typeKeypad(page: Page, text: string, tap = false): Promise<void> {
  for (const ch of text) {
    // „/“ steht für die Bruchtaste (BR-E1).
    const key = page.locator(`[data-ov="keypad"] [data-key="${ch === '/' ? 'fraction' : ch}"]`);
    if (tap) await key.tap();
    else await key.click();
  }
}

export const fieldText = async (page: Page, field: 'text' | 'num' | 'den'): Promise<string> =>
  (await page.locator(`[data-ov="field-${field}"] .gma-ov-field-text`).textContent()) ?? '';
