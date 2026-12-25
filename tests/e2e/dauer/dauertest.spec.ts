// SV-4: Dauertest in einem einzigen Tab (läuft nicht in der CI). Start: `GMA_DAUER_MIN=15 npm run test:dauer`.
// Runde: jede Welt betreten, Orte abfahren, einen Auftrag lösen, Spielstand kopieren. Am Ende Neuladen und Laden des Codes in
// einem neuen Tab. Misst Speicher, DOM-Knoten, Listener und Texturen nach erzwungener Speicherbereinigung.
// Ersetzt den Belastungstest auf dem echten iPad nicht (docs/pruefung/PRUEFLISTE_IPAD.md): anderer Browser, andere Speichergrenzen.
import { writeFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { encodeProgress, type ProgressState } from '../../../src/progress';
import { generateMissionTasks, getMissionDefinition } from '../../../src/missions';
import { typedRaw } from '../../unit/overlayTyping';
import { antworten } from '../overlay/eingeben';
import { expect, frames, simWait, snap, teleport, test } from '../helpers';

const MINUTEN = Number(process.env['GMA_DAUER_MIN'] ?? 10);
const WELTEN = [['welt-1', 'zahlenheim'], ['welt-2', 'termstadt'], ['welt-3', 'achsenburg'], ['welt-4', 'wurzelburg']] as const;
const ORTE_JE_BESUCH = 6;

type Gma = { __gma: { fortschritt(): ProgressState; orte(): { id: string; x: number; y: number }[]; grafikspeicher(): { texturen: number; gpuMB: number; canvasMB: number } }; __kopiert: string };
interface Messung { runde: number; minute: number; heapMB: number; knoten: number; listener: number; texturen: number; gpuMB: number; canvasMB: number; xp: number }

const stand = (page: Page): Promise<ProgressState> => page.evaluate(() => (window as unknown as Gma).__gma.fortschritt());

async function betreten(page: Page, testid: string, karte: string): Promise<void> {
  await page.getByTestId(testid).click();
  await page.getByTestId('weltenauswahl').waitFor({ state: 'hidden' });
  await page.waitForFunction((k) => {
    const g = (window as any).__gma;
    if (!g?.isRunning()) return false;
    const s = g.snapshot();
    return s.map.id === k && s.simSteps > 0;
  }, karte, { timeout: 60_000 });
}

/** Einen Kurzauftrag annehmen und vollständig richtig lösen. */
async function auftragLoesen(page: Page, providerId: string): Promise<void> {
  const ov = (name: string) => page.locator(`[data-ov="${name}"]`);
  const klick = (name: string) => ov(name).evaluate((el) => (el as HTMLElement).click());
  const p = (await snap(page)).providers.find((q) => q.id === providerId)!;
  // Poller oder Mauern können eine Seite versperren (z. B. Herr Ziffer in Wurzelburg): der Reihe nach alle Seiten versuchen.
  for (const [dx, dy] of [[0, 20], [24, 0], [-24, 0], [0, -24]] as const) {
    await teleport(page, p.x + dx, p.y + dy);
    await simWait(page, 0.3, 60_000);
    await page.keyboard.press('KeyE');
    await frames(page, 5);
    const offen = (await snap(page)).dialogProviderId;
    if (offen === providerId) break;
    if (offen) await page.getByTestId('dialog-close').click();
  }
  expect((await snap(page)).dialogProviderId).toBe(providerId);
  await page.getByTestId('dialog-size-3').click();
  await page.getByTestId('dialog-accept').click();
  await expect(ov('root')).toHaveCount(1);
  const m = (await snap(page)).mission;
  for (const task of generateMissionTasks(getMissionDefinition(m.missionId!, 3), m.seed!)) {
    if (task.answerType === 'interval') await page.keyboard.type(typedRaw(task).replace(/-?∞/, 'u'));
    else await antworten(page, task);
    await klick('check');
    await expect(ov('feedback')).toHaveAttribute('data-state', 'correct');
    await klick('next');
  }
  await klick('continue');
  await expect(ov('root')).toHaveCount(0);
}

test(`Dauertest über ${MINUTEN} Minuten: kein Verlust, kein Speicherwachstum, keine Fehler`, async ({ page, context }) => {
  test.setTimeout((MINUTEN + 10) * 60_000);
  page.setDefaultTimeout(30_000);
  const fehler: string[] = [];
  let geladen = 0;
  page.on('pageerror', (e) => fehler.push(e.message));
  page.on('console', (m) => void (m.type() === 'error' && fehler.push(m.text())));
  page.on('load', () => geladen++);
  page.on('crash', () => fehler.push('Seite abgestürzt'));
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t: string) => void ((window as unknown as Gma).__kopiert = t) } }),
  );
  const cdp = await context.newCDPSession(page);
  await cdp.send('Performance.enable');
  // ST-1: im ausgelieferten glatten Stil; ohne Angabe zeigt der E2E-Build den Pixel-Stil mit anderen Texturen.
  await page.goto('/?verkehr=an&stil=glatt');

  const start = Date.now();
  const messungen: Messung[] = [];
  let letzter = '';
  for (let runde = 1; runde <= 3 || Date.now() - start < MINUTEN * 60_000; runde++) {
    for (const [testid, karte] of WELTEN) {
      const vorher = runde === 1 && karte === 'zahlenheim' ? null : await stand(page);
      await betreten(page, testid, karte);
      if (vorher) expect((await stand(page)).xp).toBeGreaterThanOrEqual(vorher.xp);
      const orte = await page.evaluate(() => (window as unknown as Gma).__gma.orte());
      for (let i = 0; i < ORTE_JE_BESUCH; i++) {
        const o = orte[((runde - 1) * ORTE_JE_BESUCH + i) % orte.length]!;
        await teleport(page, o.x, o.y);
        await simWait(page, 1, 60_000);
      }
      const lehrkraefte = (await snap(page)).providers.filter((p) => p.kind === 'teacher');
      const xp = (await stand(page)).xp;
      await auftragLoesen(page, lehrkraefte[(runde - 1) % lehrkraefte.length]!.id);
      expect((await stand(page)).xp).toBeGreaterThan(xp);

      await page.getByTestId('menu-button').click();
      await page.getByTestId('menu-save').click();
      await expect(page.getByTestId('menu-unsaved')).toBeVisible();
      await page.getByTestId('save-copy').click();
      await expect(page.getByTestId('menu-unsaved')).toBeHidden();
      letzter = await page.evaluate(() => (window as unknown as Gma).__kopiert);
      expect(letzter).toBe(encodeProgress(await stand(page)));
      await page.getByTestId('menu-worlds').click();
      await expect(page.getByTestId('weltenauswahl')).toBeVisible();
    }
    // Nach jeder Runde am selben Punkt messen (Wurzelburg pausiert, Weltenauswahl offen).
    await cdp.send('HeapProfiler.collectGarbage');
    const werte = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
    const m: Messung = {
      runde,
      minute: Math.round((Date.now() - start) / 6000) / 10,
      heapMB: Math.round(werte['JSHeapUsedSize']! / 1e5) / 10,
      knoten: werte['Nodes']!,
      listener: werte['JSEventListeners']!,
      ...(await page.evaluate(() => (window as unknown as Gma).__gma.grafikspeicher())),
      xp: (await stand(page)).xp,
    };
    messungen.push(m);
    console.log(JSON.stringify(m));
    expect(fehler).toEqual([]);
  }
  if (process.env['GMA_DAUER_BERICHT']) writeFileSync(process.env['GMA_DAUER_BERICHT'], JSON.stringify(messungen, null, 2));

  // Der Tab wurde nie von selbst neu geladen.
  expect(geladen).toBe(1);
  // Vergleich mit Runde 2 (Runde 1 füllt Zwischenspeicher): Wachstum höchstens 25 % plus kleiner Sockel.
  const a = messungen[1]!;
  const b = messungen.at(-1)!;
  expect(b.heapMB, 'JS-Speicher').toBeLessThanOrEqual(a.heapMB * 1.25 + 10);
  expect(b.knoten, 'DOM-Knoten').toBeLessThanOrEqual(a.knoten * 1.25 + 200);
  // Bekannt: Phaser entfernt seinen `visibilitychange`-Listener beim Beenden nicht, je Weltwechsel bleibt genau einer (wirkungslos).
  expect(b.listener, 'Listener').toBeLessThanOrEqual(a.listener + (b.runde - a.runde) * WELTEN.length + 40);
  expect(b.texturen, 'Texturen').toBeLessThanOrEqual(a.texturen * 1.25 + 20);

  expect(b.gpuMB, 'Texturspeicher').toBeLessThanOrEqual(a.gpuMB * 1.25 + 10);

  // Neuladen (Tab-Sicherung) und Laden des zuletzt kopierten Codes in einem neuen Tab.
  const ende = await stand(page);
  await page.reload();
  await betreten(page, 'welt-4', 'wurzelburg');
  expect(await stand(page)).toEqual(ende);
  const neu = await context.newPage();
  await neu.goto('/');
  await neu.getByTestId('wa-laden-knopf').click();
  await neu.getByTestId('wa-laden-eingabe').fill(letzter);
  await neu.getByTestId('wa-laden-ok').click();
  await expect(neu.getByTestId('wa-laden-status')).toContainText('Spielstand geladen');
  await betreten(neu, 'welt-4', 'wurzelburg');
  expect(await stand(neu)).toEqual(ende);
  expect(fehler).toEqual([]);
});
