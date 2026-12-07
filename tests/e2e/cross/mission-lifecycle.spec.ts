// P2.3.3-C: vollständiger Missionslebenszyklus im Spiel (reale Generatoren, realer Missionskern): Abschluss, Abbruch,
// Rückkehr, Wiederholung, Eingabezustand. Die Aufgaben werden über den Missionsseed reproduziert und tatsächlich gelöst.
import type { Page } from '@playwright/test';
import { generateMissionTasks, getMissionDefinition } from '../../../src/missions';
import type { MathTask } from '../../../src/math/types';
import { typedCorrect } from '../../unit/overlayTyping';
import { expect, frames, openGame, snap, teleport, test, type Snapshot } from '../helpers';

const MISSION = { teacher: 'mission-lehrkraft-01-brueche', terminal: 'mission-terminal-01-gemischt' } as const;
const ov = (page: Page, name: string) => page.locator(`[data-ov="${name}"]`);

async function standNear(page: Page, kind: 'teacher' | 'terminal'): Promise<Snapshot['player']> {
  const p = (await snap(page)).providers.find((q) => q.kind === kind)!;
  await teleport(page, p.x, kind === 'teacher' ? p.y + 20 : p.y + 24);
  await expect(page.getByTestId('action1')).toContainText(kind === 'teacher' ? 'Sprechen' : 'Öffnen', { timeout: 15_000 });
  await frames(page, 3);
  return (await snap(page)).player;
}

/** Dialog öffnen, annehmen; liefert die reproduzierten Aufgaben der Mission. */
async function start(page: Page, kind: 'teacher' | 'terminal'): Promise<{ tasks: MathTask[]; seed: string; player: Snapshot['player'] }> {
  const player = await standNear(page, kind);
  await page.keyboard.press('KeyL');
  await page.getByTestId('dialog-accept').click();
  await expect(ov(page, 'root')).toHaveCount(1);
  const s = (await snap(page)).mission;
  const tasks = generateMissionTasks(getMissionDefinition(MISSION[kind])!, s.seed!);
  expect(tasks).toHaveLength(5);
  return { tasks, seed: s.seed!, player };
}

// Laufzeit: Jede Playwright-Aktionsprüfung („stabil, sichtbar“) kostet auf dem Software-Renderer der CI rund eine Sekunde; die
// langen Abläufe überschritten damit das Testlimit von 30 s. Eingaben laufen daher über die physische Tastatur (vom Overlay
// unterstützt), Schaltflächen werden direkt aktiviert (`activate`). Zeigerklicks und Touch sind in den übrigen Specs abgedeckt.
const activate = (page: Page, name: string) => ov(page, name).evaluate((el) => (el as HTMLElement).click());

async function typeCorrect(page: Page, task: MathTask): Promise<void> {
  const t = typedCorrect(task);
  if (t.kind === 'number') await page.keyboard.type(t.text);
  else if (t.kind === 'fraction') await page.keyboard.type(`${t.num}/${t.den}`);
  else await page.locator(`[data-choice-id="${t.id}"]`).evaluate((el) => (el as HTMLElement).click());
}
const solve = async (page: Page, task: MathTask) => {
  await typeCorrect(page, task);
  await activate(page, 'check');
  await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'correct');
};
const helps = async (page: Page, n: number) => { for (let i = 0; i < n; i++) await activate(page, 'help-button'); };
const next = (page: Page) => activate(page, 'next');

async function expectBackInWorld(page: Page, player: Snapshot['player']): Promise<void> {
  await expect(ov(page, 'root')).toHaveCount(0);
  await expect(page.getByTestId('dialog')).toBeHidden();
  await expect.poll(async () => (await snap(page)).paused).toBe(false);
  const s = await snap(page);
  expect(s.mission).toMatchObject({ status: 'idle', overlayOpen: false, overlayCount: 0 });
  expect(s.input.locked).toBe(false);
  expect(s.player).toEqual(player);
  expect(s.mode).toBe('onFoot');
  await expect.poll(async () => (await snap(page)).simSteps).toBeGreaterThan(s.simSteps); // Welt läuft wieder
  expect((await snap(page)).player).toEqual(player);
  expect((await snap(page)).dialogProviderId).toBeNull();
}

const stat = async (page: Page, name: string) => Number(await ov(page, name).textContent());

for (const kind of ['teacher', 'terminal'] as const) {
  test(`${kind}: alle fünf Aufgaben lösen → Übersicht (Welt pausiert) → Weiterspielen → Spielwelt`, async ({ page }) => {
    const errors = await openGame(page);
    const { tasks, player } = await start(page, kind);
    for (const t of tasks) {
      await solve(page, t);
      await next(page);
    }
    await expect(ov(page, 'summary')).toBeVisible();
    expect([await stat(page, 'stat-independent'), await stat(page, 'stat-first'), await stat(page, 'stat-hints'), await stat(page, 'stat-solution'), await stat(page, 'stat-total')]).toEqual([5, 5, 0, 0, 5]);
    // Keine automatische Rückkehr: Welt bleibt pausiert, Mission completed.
    const a = await snap(page);
    await frames(page, 20);
    const b = await snap(page);
    expect(b.mission.status).toBe('completed');
    expect(b.paused).toBe(true);
    expect(b.simSteps).toBe(a.simSteps);
    await activate(page, 'continue');
    await expectBackInWorld(page, player);
    expect(errors).toEqual([]);
  });
}

test('gemischter Ablauf: selbstständig, mit Hinweis, Musterlösung; Statistik stimmt', async ({ page }) => {
  await openGame(page);
  const { tasks, player } = await start(page, 'terminal');
  await solve(page, tasks[0]!); await next(page); // selbstständig, erster Versuch
  await helps(page, 1); await solve(page, tasks[1]!); await next(page); // mit Hinweis
  await helps(page, 3); await next(page); // Musterlösung, übersprungen
  await solve(page, tasks[3]!); await next(page);
  await solve(page, tasks[4]!); await next(page);
  expect([await stat(page, 'stat-independent'), await stat(page, 'stat-first'), await stat(page, 'stat-hints'), await stat(page, 'stat-solution'), await stat(page, 'stat-total')]).toEqual([3, 3, 1, 1, 5]);
  await activate(page, 'continue');
  await expectBackInWorld(page, player);
});

test('fünfmal Musterlösung: Mission gilt als abgeschlossen', async ({ page }) => {
  await openGame(page);
  const { player } = await start(page, 'teacher');
  for (let i = 0; i < 5; i++) { await helps(page, 3); await next(page); }
  expect([await stat(page, 'stat-independent'), await stat(page, 'stat-hints'), await stat(page, 'stat-solution'), await stat(page, 'stat-total')]).toEqual([0, 0, 5, 5]);
  // Doppelte Betätigung im selben Moment: Rückkehr genau einmal.
  await ov(page, 'continue').evaluate((el) => { (el as HTMLButtonElement).click(); (el as HTMLButtonElement).click(); });
  await expectBackInWorld(page, player);
});

test('Abbruch: Ablehnen erhält den Bearbeitungsstand, Bestätigen führt nach idle; Neustart ohne Altdaten', async ({ page }) => {
  const errors = await openGame(page);
  const first = await start(page, 'teacher');
  await helps(page, 1);
  await typeCorrect(page, first.tasks[0]!);
  await ov(page, 'abort').click();
  await expect(ov(page, 'confirm')).toBeVisible();
  await frames(page, 10);
  expect((await snap(page)).paused).toBe(true);
  await ov(page, 'confirm-stay').click();
  await expect(ov(page, 'confirm')).toBeHidden();
  expect((await snap(page)).mission.status).toBe('active');
  await expect(ov(page, 'help-button')).toContainText('Hinweis 2'); // Hilfestufe und Eingabe erhalten
  await ov(page, 'check').click();
  await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'correct');
  await ov(page, 'abort').click();
  // Doppelte Bestätigung im selben Moment: nur einmal verarbeitet.
  await ov(page, 'confirm-abort').evaluate((el) => { (el as HTMLButtonElement).click(); (el as HTMLButtonElement).click(); });
  await expectBackInWorld(page, first.player);

  // Neue Annahme: neuer Seed, frischer Zustand ohne Hilfe, Rückmeldung oder Eingabe.
  const second = await start(page, 'teacher');
  expect(second.seed).not.toBe(first.seed);
  await expect(ov(page, 'help-button')).toContainText('Hinweis 1');
  await expect(ov(page, 'feedback')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Wiederholung: beide Auftraggeber unbegrenzt, jeweils neuer Seed, keine Sperre nach Abbrüchen', async ({ page }) => {
  const errors = await openGame(page);
  const seeds: string[] = [];
  for (const kind of ['teacher', 'terminal', 'teacher'] as const) {
    const m = await start(page, kind);
    seeds.push(m.seed);
    expect((await snap(page)).mission.missionId).toBe(MISSION[kind]);
    await ov(page, 'abort').click();
    await ov(page, 'confirm-abort').click();
    await expectBackInWorld(page, m.player);
  }
  expect(new Set(seeds).size).toBe(3);
  expect(errors).toEqual([]);
});

test('gehaltene Tasten beim Verlassen des Overlays lösen nach der Rückkehr nichts aus; neue Eingaben funktionieren', async ({ page, keys }) => {
  await openGame(page);
  const { player } = await start(page, 'teacher');
  for (let i = 0; i < 5; i++) { await helps(page, 3); await next(page); }
  await ov(page, 'continue').focus();
  // Bewegung, L und P werden gehalten (inkl. Autorepeat), Enter löst „Weiterspielen“ aus und bleibt gehalten.
  await keys.down('KeyD');
  await keys.down('KeyL');
  await keys.down('KeyP');
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await expect(ov(page, 'root')).toHaveCount(0);
  await expect.poll(async () => (await snap(page)).paused).toBe(false);
  await keys.down('KeyD'); await keys.down('KeyL'); await keys.down('KeyP'); // Autorepeat nach der Rückkehr
  await frames(page, 20);
  const a = await snap(page);
  expect(a.player).toEqual(player);
  expect(a.dialogProviderId).toBeNull();
  expect(a.input).toMatchObject({ axisX: 0, axisY: 0, action1Held: false, action2Held: false, locked: false });
  await page.keyboard.up('Enter');
  for (const c of ['KeyD', 'KeyL', 'KeyP']) await keys.up(c);
  // Bewusste neue Eingabe: L öffnet den Dialog wieder, danach bewegt D die Figur.
  await keys.tap('KeyL');
  await expect(page.getByTestId('dialog')).toBeVisible();
  await page.getByTestId('dialog-close').click();
  await keys.hold('KeyD', 0.3);
  expect((await snap(page)).player.x).toBeGreaterThan(player.x);
});

test('Pause bei Hinweisen und Musterlösung; doppeltes „Weiter“ wechselt genau eine Aufgabe', async ({ page }) => {
  await openGame(page);
  const { player } = await start(page, 'teacher');
  for (let h = 1; h <= 3; h++) {
    await helps(page, 1);
    const a = await snap(page);
    await frames(page, 8);
    const b = await snap(page);
    expect(b.paused, `Hilfestufe ${h}`).toBe(true);
    expect(b.simSteps).toBe(a.simSteps);
    expect(b.player).toEqual(player);
  }
  await ov(page, 'next').evaluate((el) => { (el as HTMLButtonElement).click(); (el as HTMLButtonElement).click(); });
  await expect(ov(page, 'count')).toHaveText('Aufgabe 2 von 5');
  await frames(page, 5);
  await expect(ov(page, 'count')).toHaveText('Aufgabe 2 von 5');
});
