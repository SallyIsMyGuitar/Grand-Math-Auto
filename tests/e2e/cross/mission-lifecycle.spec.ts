// P2.3.3-C: vollständiger Missionslebenszyklus im Spiel (reale Generatoren, realer Missionskern): Abschluss, Abbruch,
// Rückkehr, Wiederholung, Eingabezustand. Die Aufgaben werden über den Missionsseed reproduziert und tatsächlich gelöst.
import { testMissionDefinition } from '../../../src/testing/fixtureMissions';
import type { Page } from '@playwright/test';
import { generateMissionTasks } from '../../../src/missions';
import type { MathTask } from '../../../src/math/types';
import { typedCorrect } from '../../unit/overlayTyping';
import { typeKeypad } from '../overlay/helpers';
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
  await page.keyboard.press('KeyE');
  await page.getByTestId('dialog-accept').click();
  await expect(ov(page, 'root')).toHaveCount(1);
  const s = (await snap(page)).mission;
  const tasks = generateMissionTasks(testMissionDefinition(MISSION[kind])!, s.seed!);
  expect(tasks).toHaveLength(5);
  return { tasks, seed: s.seed!, player };
}

// Laufzeit: Jede Playwright-Aktionsprüfung („stabil, sichtbar“) kostet auf dem Software-Renderer der CI rund eine Sekunde; die
// langen Abläufe überschritten damit das Testlimit von 30 s. Die Zustands- und Lebenszyklustests laufen daher über die
// physische Tastatur (vom Overlay unterstützt), Schaltflächen werden direkt aktiviert (`activate`). `HTMLElement.click()`
// prüft nur die Handler, nicht Trefferfläche, Überdeckung oder Sperrung per `pointer-events`. Den Zeigerpfad im vollständigen
// Spielablauf (Bildschirmtasten, Feldwechsel, Auswahl, Hinweis, „Prüfen“, „Weiter“, „Weiterspielen“) decken daher die Tests
// „echte Zeigerklicks“ am Dateiende ab; sie erhalten ein eigenes, größeres Zeitlimit (`POINTER_TIMEOUT`).
const activate = (page: Page, name: string) => ov(page, name).evaluate((el) => (el as HTMLElement).click());

// Zeitlimit der vollständigen Missionsabläufe (Annahme, fünf Aufgaben, Übersicht, Rückkehr): Auch über Tastatur und `activate`
// brauchen sie lokal 10–16 s und auf dem CI-Runner (Software-WebGL, Laufzeit je nach Runner-Last stark schwankend) 18–30 s;
// mit dem Standardlimit von 30 s scheiterten sie dort wiederholt knapp, jeweils kurz vor Ablaufende (u. a. CI-Lauf 48172952520
// zu PR #20). Für diese Datei gilt daher 90 s. Die Tests mit echten Zeigerklicks behalten ihr eigenes Limit (`POINTER_TIMEOUT`).
const FLOW_TIMEOUT = 90_000;
test.describe.configure({ timeout: FLOW_TIMEOUT });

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

/** Zeitlimit der Tests mit vielen echten Zeigeraktionen (CI-Software-Renderer: rund eine Sekunde je Aktionsprüfung). */
const POINTER_TIMEOUT = 150_000;
const TERMINAL_POINTER_SEED = '00000000000000000000000000000005';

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
    // MA-3: Ergebnis vor der Statistik.
    await expect(ov(page, 'result-first')).toHaveText('Richtig im ersten Versuch: 5 von 5');
    await expect(ov(page, 'result-xp')).toHaveText('Erhaltene XP: 50');
    await expect(ov(page, 'result-star')).toHaveAttribute('data-star', 'yes');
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
  await expect(ov(page, 'result-first')).toHaveText('Richtig im ersten Versuch: 3 von 5');
  await expect(ov(page, 'result-xp')).toHaveText('Erhaltene XP: 37'); // 3 · 10 + 5 + 2
  await expect(ov(page, 'result-star')).toHaveText('★ Stern erreicht!'); // SR-E1: der Hinweis schadet nicht, 4 von 5
  await activate(page, 'continue');
  await expectBackInWorld(page, player);
});

test('fünfmal Musterlösung: Mission gilt als abgeschlossen', async ({ page }) => {
  await openGame(page);
  const { player } = await start(page, 'teacher');
  for (let i = 0; i < 5; i++) { await helps(page, 3); await next(page); }
  expect([await stat(page, 'stat-independent'), await stat(page, 'stat-hints'), await stat(page, 'stat-solution'), await stat(page, 'stat-total')]).toEqual([0, 0, 5, 5]);
  await expect(ov(page, 'result-xp')).toHaveText('Erhaltene XP: 10');
  await expect(ov(page, 'result-star')).toContainText('Für den Stern zählen 0 von 5 Aufgaben, du brauchst 4. Hinweise und ein zweiter Versuch sind erlaubt, die Musterlösung nicht.');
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

test('Wiederholung: beide Auftraggeber unbegrenzt, jeweils neuer Seed, keine Sperre nach Abbrüchen (Lehrkraft → Terminal → Lehrkraft → Terminal)', async ({ page }) => {
  test.setTimeout(POINTER_TIMEOUT);
  const errors = await openGame(page);
  const seeds: string[] = [];
  const order = ['teacher', 'terminal', 'teacher', 'terminal'] as const;
  for (const [i, kind] of order.entries()) {
    const m = await start(page, kind);
    seeds.push(m.seed);
    expect((await snap(page)).mission.missionId, `Annahme ${i + 1} (${kind})`).toBe(MISSION[kind]);
    expect(m.tasks, `Annahme ${i + 1} (${kind})`).toHaveLength(5);
    await ov(page, 'abort').click();
    await ov(page, 'confirm-abort').click();
    await expectBackInWorld(page, m.player);
  }
  expect(seeds).toHaveLength(4);
  expect(new Set(seeds).size).toBe(4); // paarweise verschiedene Seeds, auch bei der zweiten Terminalannahme
  expect(errors).toEqual([]);
});

test('gehaltene Tasten beim Verlassen des Overlays lösen nach der Rückkehr nichts aus; neue Eingaben funktionieren', async ({ page, keys }) => {
  await openGame(page);
  const { player } = await start(page, 'teacher');
  for (let i = 0; i < 5; i++) { await helps(page, 3); await next(page); }
  await ov(page, 'continue').focus();
  // Bewegung, S und W werden gehalten (inkl. Autorepeat), Enter löst „Weiterspielen“ aus und bleibt gehalten.
  await keys.down('KeyD');
  await keys.down('KeyS');
  await keys.down('KeyW');
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await expect(ov(page, 'root')).toHaveCount(0);
  await expect.poll(async () => (await snap(page)).paused).toBe(false);
  await keys.down('KeyD'); await keys.down('KeyS'); await keys.down('KeyW'); // Autorepeat nach der Rückkehr
  await frames(page, 20);
  const a = await snap(page);
  expect(a.player).toEqual(player);
  expect(a.dialogProviderId).toBeNull();
  expect(a.input).toMatchObject({ axisX: 0, axisY: 0, action1Held: false, action2Held: false, locked: false });
  await page.keyboard.up('Enter');
  for (const c of ['KeyD', 'KeyS', 'KeyW']) await keys.up(c);
  // Bewusste neue Eingabe: E öffnet den Dialog wieder, danach bewegt D die Figur.
  await keys.tap('KeyE');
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

// Echte Zeigerklicks (Koordinatenklick mit Trefferprüfung) statt `HTMLElement.click()`: vollständiger Spielablauf über
// Bildschirmtasten, Feldwechsel (Zähler/Nenner), Auswahl, Hinweis, „Prüfen“, „Weiter“ und „Weiterspielen“. Ist eine Schaltfläche
// überdeckt oder per `pointer-events: none` gesperrt, scheitert dieser Pfad, die DOM-Aktivierung der Tests oben nicht.
async function enterByPointer(page: Page, task: MathTask): Promise<void> {
  const t = typedCorrect(task);
  if (t.kind === 'number') await typeKeypad(page, t.text);
  else if (t.kind === 'fraction') {
    await typeKeypad(page, t.num);
    await ov(page, 'keypad').locator('[data-key="fraction"]').click();
    await typeKeypad(page, t.den);
    await expect(ov(page, 'field-den')).toHaveAttribute('aria-label', /aktiv/);
    await ov(page, 'field-num').click(); // Zurückwechseln: Zählerfeld muss aktiv werden, Eingaben wirken auf den Zähler
    await expect(ov(page, 'field-num')).toHaveAttribute('aria-label', /aktiv/);
    await expect(ov(page, 'field-den')).not.toHaveAttribute('aria-label', /aktiv/);
    // Das Vorzeichen steht vor dem Bruch (BR-E1); Zähler und Nenner zeigen nur Ziffern.
    const shown = (x: string) => x.replaceAll('-', '');
    await ov(page, 'keypad').locator('[data-key="backspace"]').click();
    await expect(ov(page, 'field-num')).toHaveText(shown(t.num.slice(0, -1)));
    await expect(ov(page, 'field-den')).toHaveText(shown(t.den));
    await typeKeypad(page, t.num.slice(-1));
    if (t.num.startsWith('-')) await expect(ov(page, 'sign')).toBeVisible();
    await expect(ov(page, 'field-num')).toHaveText(shown(t.num));
    await expect(ov(page, 'field-den')).toHaveText(shown(t.den));
  } else await page.locator(`[data-choice-id="${t.id}"]`).click();
}

for (const kind of ['teacher', 'terminal'] as const) {
  test(`${kind}: echte Zeigerklicks – Eingabe, Feldwechsel, Hinweis, Prüfen, Weiter, Weiterspielen über fünf Aufgaben`, async ({ page }) => {
    test.setTimeout(POINTER_TIMEOUT);
    // Terminal: fester Seed (15 Nullbytes, letztes Byte 5; MA-2: neues Seedformat), der Zahlen-, Bruch- und Auswahlaufgaben garantiert; nur im Test
    // überschrieben, die produktive Seed-Erzeugung bleibt unverändert. Die Lehrkraft nutzt weiterhin echte Zufallsseeds.
    if (kind === 'terminal') {
      await page.addInitScript(() => {
        const original = crypto.getRandomValues.bind(crypto);
        crypto.getRandomValues = ((a: ArrayBufferView) => {
          if (a instanceof Uint8Array && a.length === 16) { a.fill(0); a[15] = 5; return a; }
          return original(a as never);
        }) as typeof crypto.getRandomValues;
      });
    }
    const errors = await openGame(page);
    const { tasks, player, seed } = await start(page, kind);
    if (kind === 'terminal') {
      expect(seed).toBe(TERMINAL_POINTER_SEED);
      const types = new Set(tasks.map((t) => (t.answerType === 'single_choice' ? 'choice' : typedCorrect(t).kind)));
      expect([...types].sort(), 'Seed muss Auswahl-, Bruch- und Zahlenaufgaben enthalten').toEqual(['choice', 'fraction', 'number']);
    }
    for (const [i, task] of tasks.entries()) {
      await expect(ov(page, 'count')).toHaveText(`Aufgabe ${i + 1} von 5`);
      if (i === 1) { // Hinweis per Zeigerklick; die Aufgabe zählt danach als „mit Hinweis“
        await ov(page, 'help-button').click();
        await expect(ov(page, 'help-button')).toContainText('Hinweis 2');
      }
      await enterByPointer(page, task);
      await ov(page, 'check').click();
      await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'correct');
      await ov(page, 'next').click();
    }
    await expect(ov(page, 'summary')).toBeVisible();
    expect([await stat(page, 'stat-independent'), await stat(page, 'stat-hints'), await stat(page, 'stat-solution'), await stat(page, 'stat-total')]).toEqual([4, 1, 0, 5]);
    await ov(page, 'continue').click();
    await expectBackInWorld(page, player);
    expect(errors).toEqual([]);
  });
}
