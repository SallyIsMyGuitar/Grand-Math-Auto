// GAME-03: Lehrkraft und Auftragsterminal (Tastatur). Browserübergreifend (Chromium, WebKit): nur Standard-APIs.
// Läuft gegen den instrumentierten E2E-Build. Touch-Bedienung: tests/e2e/touch/providers-touch.spec.ts.
import type { Page } from '@playwright/test';
import { expect, frames, openGame, simWait, snap, teleport, teleportVehicle, test, type Snapshot } from '../helpers';

const NEUTRAL = { axisX: 0, axisY: 0, steer: 0, action1Held: false, action2Held: false };
const provider = (s: Snapshot, kind: 'teacher' | 'terminal') => s.providers.find((p) => p.kind === kind)!;
const dialog = (page: Page) => page.getByTestId('dialog');
const visibleDialogs = (page: Page) => page.locator('[role="dialog"]:visible');

/** Aktionstaste sichtbar UND mit der Beschriftung (der Text eines versteckten Buttons bleibt stehen). */
async function expectAction(page: Page, label: string, opts: { timeout?: number } = {}): Promise<void> {
  await expect(page.getByTestId('action1')).toBeVisible(opts);
  await expect(page.getByTestId('action1')).toContainText(label, opts);
}

/** Stellt die Spielfigur neben einen Anbieter und wartet, bis die Aktionstaste mit der erwarteten Beschriftung erscheint. */
async function standNear(page: Page, kind: 'teacher' | 'terminal', label: string): Promise<void> {
  const p = provider(await snap(page), kind);
  await teleport(page, p.x, kind === 'teacher' ? p.y + 20 : p.y + 24);
  await expect(page.getByTestId('action1')).toContainText(label, { timeout: 15_000 });
}

test.describe('Lehrkraft und Terminal sind vorhanden und erreichbar', () => {
  test('genau eine Lehrkraft und ein Terminal mit stabilen IDs', async ({ page }) => {
    await openGame(page);
    const s = await snap(page);
    expect(s.providers.map((p) => `${p.kind}:${p.id}`).sort()).toEqual(['teacher:lehrkraft-01', 'terminal:terminal-01']);
  });

  test('beide sind auf der Minimap gekennzeichnet (Rautenform gold / Dreieck blau)', async ({ page }) => {
    await openGame(page);
    const s = await snap(page);
    const read = (p: { x: number; y: number }) =>
      page.getByTestId('minimap').evaluate((c: HTMLCanvasElement, pos) => {
        const scale = c.width / 1600;
        const u = Math.max(2, c.width / 60);
        // Innenpunkt der Form: Raute = Mittelpunkt, Dreieck = etwas unterhalb des Mittelpunkts.
        const d = c.getContext('2d')!.getImageData(Math.round(pos.x * scale), Math.round(pos.y * scale + u * 0.5), 1, 1).data;
        return (d[0]! << 16) | (d[1]! << 8) | d[2]!;
      }, p);
    await expect.poll(() => read(provider(s, 'terminal'))).toBe(0x5999c5);
    expect(await read(provider(s, 'teacher'))).toBe(0xddbb65);
  });

  test('Lehrkraft ist zu Fuß vom Start aus erreichbar („Sprechen“)', async ({ page, keys }) => {
    await openGame(page);
    await keys.hold('KeyW', 0.3); // kurz nach Norden auf die Höhe der Lehrkraft (Gehweg → Rasenstreifen)
    await keys.down('KeyD');
    await expectAction(page, 'Sprechen', { timeout: 30_000 });
    await keys.up('KeyD');
  });

  test('Terminal ist zu Fuß vom Start aus erreichbar („Öffnen“)', async ({ page, keys }) => {
    await openGame(page);
    await keys.down('KeyD'); // entlang des Gehwegs nach Osten
    await expectAction(page, 'Öffnen', { timeout: 40_000 });
    await keys.up('KeyD');
  });
});

test.describe('Reichweite und Hindernisse', () => {
  test('außerhalb der Reichweite gibt es keine Aktion und L öffnet nichts', async ({ page, keys }) => {
    await openGame(page);
    const p = provider(await snap(page), 'teacher');
    await teleport(page, p.x + 120, p.y);
    await simWait(page, 0.3);
    await expect(page.getByTestId('action1')).toBeHidden();
    await keys.tap('KeyL');
    await simWait(page, 0.3);
    expect((await snap(page)).dialogProviderId).toBeNull();
    await expect(visibleDialogs(page)).toHaveCount(0);
  });

  test('Baum zwischen Spielfigur und Terminal: trotz geringem Abstand keine Aktion; auf der freien Seite schon', async ({ page, keys }) => {
    await openGame(page);
    const t = provider(await snap(page), 'terminal');
    await teleport(page, t.x, t.y - 46); // nördlich des Baums
    await simWait(page, 0.3);
    await expect(page.getByTestId('action1')).toBeHidden();
    await keys.tap('KeyL');
    await simWait(page, 0.3);
    expect((await snap(page)).dialogProviderId).toBeNull();
    await teleport(page, t.x, t.y + 24); // Gehweg
    await expectAction(page, 'Öffnen', { timeout: 15_000 });
  });
});

test.describe('Dialog: bewusstes Öffnen, Pause, Schließen', () => {
  test('Annäherung allein öffnet keinen Dialog', async ({ page }) => {
    await openGame(page);
    await standNear(page, 'teacher', 'Sprechen');
    await simWait(page, 1);
    expect((await snap(page)).dialogProviderId).toBeNull();
    await expect(visibleDialogs(page)).toHaveCount(0);
    expect((await snap(page)).paused).toBe(false);
  });

  test('L öffnet genau einen Dialog (Lehrkraft); Vorschau gekennzeichnet; Entdeckung erfasst; keine Missionsannahme', async ({ page, keys }) => {
    await openGame(page);
    await standNear(page, 'teacher', 'Sprechen');
    await keys.tap('KeyL');
    await expect(dialog(page)).toBeVisible();
    await expect(visibleDialogs(page)).toHaveCount(1);
    await expect(page.getByTestId('dialog-title')).toHaveText('Lehrkraft (Platzhalter)');
    await expect(page.getByTestId('dialog-badge')).toContainText('Vorschau');
    await expect(page.getByTestId('dialog-offer-text')).toContainText('nicht angenommen');
    await expect(page.getByTestId('dialog-discovery')).toBeVisible();
    // Nur „Schließen“ – keine Annehmen-Schaltfläche, keine Aufgabe.
    await expect(dialog(page).getByRole('button')).toHaveCount(1);
    await expect(dialog(page).getByRole('button', { name: /annehmen/i })).toHaveCount(0);
    const s = await snap(page);
    expect(s.dialogProviderId).toBe('lehrkraft-01');
    expect(s.discoveredTeacherIds).toEqual(['lehrkraft-01']);
    expect(s.paused).toBe(true);
  });

  test('Terminal: „Öffnen“ zeigt genau einen Dialog ohne Entdeckung', async ({ page, keys }) => {
    await openGame(page);
    await standNear(page, 'terminal', 'Öffnen');
    await keys.tap('KeyL');
    await expect(visibleDialogs(page)).toHaveCount(1);
    await expect(page.getByTestId('dialog-title')).toHaveText('Auftragsterminal');
    await expect(page.getByTestId('dialog-badge')).toContainText('Vorschau');
    await expect(page.getByTestId('dialog-discovery')).toBeHidden();
    const s = await snap(page);
    expect(s.dialogProviderId).toBe('terminal-01');
    expect(s.discoveredTeacherIds).toEqual([]);
  });

  test('zweite Begegnung: kein „Neu entdeckt“ mehr, Entdeckung bleibt einmalig', async ({ page, keys }) => {
    await openGame(page);
    await standNear(page, 'teacher', 'Sprechen');
    await keys.tap('KeyL');
    await expect(dialog(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toBeHidden();
    await keys.tap('KeyL');
    await expect(dialog(page)).toBeVisible();
    await expect(page.getByTestId('dialog-discovery')).toBeHidden();
    expect((await snap(page)).discoveredTeacherIds).toEqual(['lehrkraft-01']);
  });

  test('Welt pausiert: keine Simulationsschritte, keine Bewegung, keine Aktion hinter dem Dialog', async ({ page, keys }) => {
    await openGame(page);
    await standNear(page, 'teacher', 'Sprechen');
    await keys.tap('KeyL');
    await expect(dialog(page)).toBeVisible();
    await frames(page, 3);
    const a = await snap(page);
    for (const k of ['KeyD', 'KeyW', 'ArrowLeft', 'KeyP', 'KeyL']) await keys.down(k);
    await frames(page, 15);
    const b = await snap(page);
    for (const k of ['KeyD', 'KeyW', 'ArrowLeft', 'KeyP', 'KeyL']) await keys.up(k);
    expect(b.simSteps).toBe(a.simSteps);
    expect(b.player).toEqual(a.player);
    expect(b.vehicles).toEqual(a.vehicles);
    expect(b.mode).toBe('onFoot');
    expect(b.input).toMatchObject(NEUTRAL);
    await expect(visibleDialogs(page)).toHaveCount(1);
  });

  test('Tastaturfokus: Schließen ist fokussiert und sichtbar, Tab bleibt im Dialog, Hintergrund inert', async ({ page }) => {
    await openGame(page);
    await standNear(page, 'terminal', 'Öffnen');
    await page.keyboard.press('KeyL');
    await expect(page.getByTestId('dialog-close')).toBeFocused();
    for (const combo of ['Tab', 'Tab', 'Shift+Tab', 'Shift+Tab']) {
      await page.keyboard.press(combo);
      await expect(page.getByTestId('dialog-close')).toBeFocused();
    }
    const outline = await page.getByTestId('dialog-close').evaluate((el) => {
      const cs = getComputedStyle(el);
      return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) };
    });
    expect(outline.style).not.toBe('none');
    expect(outline.width).toBeGreaterThanOrEqual(2);
    const inert = await page.evaluate(() => ({
      dialog: (document.querySelector('[data-testid="dialog"]') as HTMLElement).inert,
      others: [...document.querySelectorAll('#hud > *')].filter((e) => e.getAttribute('data-testid') !== 'dialog').every((e) => (e as HTMLElement).inert),
    }));
    expect(inert).toEqual({ dialog: false, others: true });
  });

  test('Schließen per Enter auf „Schließen“: Fokus kehrt zurück, Steuerung ohne hängende Eingaben', async ({ page, keys }) => {
    await openGame(page);
    await standNear(page, 'teacher', 'Sprechen');
    await keys.tap('KeyL');
    await expect(page.getByTestId('dialog-close')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog(page)).toBeHidden();
    await simWait(page, 0.2);
    const s = await snap(page);
    expect(s.paused).toBe(false);
    expect(s.dialogProviderId).toBeNull();
    expect(s.input).toMatchObject({ ...NEUTRAL, locked: false });
    // Steuerung funktioniert wieder
    const x0 = s.player.x;
    await keys.hold('KeyD', 0.3);
    expect((await snap(page)).player.x).toBeGreaterThan(x0 + 10);
  });

  test('Schließen per Escape; Escape im Dialog öffnet nicht zusätzlich das Menü', async ({ page, keys }) => {
    await openGame(page);
    await standNear(page, 'terminal', 'Öffnen');
    await keys.tap('KeyL');
    await expect(dialog(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toBeHidden();
    await expect(page.getByTestId('menu')).toBeHidden();
    await simWait(page, 0.2);
    const s = await snap(page);
    expect(s.paused).toBe(false);
    expect(s.input).toMatchObject({ ...NEUTRAL, locked: false });
  });

  test('Menü-Taste ist hinter dem Dialog nicht bedienbar (inert); nur ein Overlay zugleich', async ({ page, keys }) => {
    await openGame(page);
    await standNear(page, 'teacher', 'Sprechen');
    await keys.tap('KeyL');
    await expect(dialog(page)).toBeVisible();
    expect(await page.getByTestId('menu-button').evaluate((el) => el.closest('[inert]') !== null)).toBe(true);
    await expect(page.getByTestId('menu')).toBeHidden();
  });

  test('gehaltenes L beim Schließen öffnet nicht erneut und hängt nicht (Autorepeat)', async ({ page, keys }) => {
    await openGame(page);
    await standNear(page, 'teacher', 'Sprechen');
    await keys.down('KeyL');
    await expect(dialog(page)).toBeVisible();
    await keys.down('KeyL'); // Autorepeat (Taste ist bereits unten)
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toBeHidden();
    await keys.down('KeyL'); // weiter gehalten, Autorepeat nach dem Schließen
    await keys.down('KeyL');
    await simWait(page, 0.5);
    let s = await snap(page);
    expect(s.dialogProviderId).toBeNull();
    expect(s.input).toMatchObject(NEUTRAL);
    await keys.up('KeyL');
    await simWait(page, 0.2);
    s = await snap(page);
    expect(s.dialogProviderId).toBeNull();
    // erneuter, bewusster Druck funktioniert wieder
    await keys.tap('KeyL');
    await expect(dialog(page)).toBeVisible();
  });

  test('gehaltene Bewegungstaste beim Öffnen und Schließen: keine Bewegung danach ohne neuen Druck', async ({ page, keys }) => {
    await openGame(page);
    await standNear(page, 'teacher', 'Sprechen');
    await keys.down('KeyD');
    await keys.tap('KeyL');
    await expect(dialog(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toBeHidden();
    const a = await snap(page);
    await simWait(page, 0.3);
    const b = await snap(page);
    await keys.up('KeyD');
    expect(b.player).toEqual(a.player);
  });
});

test.describe('Fahrzeug und konkurrierende Angebote', () => {
  test('im Fahrzeug neben der Lehrkraft: keine Anbieteraktion; L steigt nur aus', async ({ page, keys }) => {
    await openGame(page);
    const s0 = await snap(page);
    const t = provider(s0, 'teacher');
    const car = s0.vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await expectAction(page, 'Einsteigen', { timeout: 15_000 });
    await keys.tap('KeyL');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await teleportVehicle(page, car.id, t.x + 10, t.y + 6, 0, 0);
    await simWait(page, 0.3);
    await expectAction(page, 'Aussteigen');
    await expect(page.getByTestId('action1')).not.toContainText('Sprechen');
    expect((await snap(page)).dialogProviderId).toBeNull();
    await keys.tap('KeyL'); // steigt aus, öffnet keinen Dialog
    await expect.poll(async () => (await snap(page)).mode).toBe('onFoot');
    await simWait(page, 0.3);
    expect((await snap(page)).dialogProviderId).toBeNull();
    await expect(visibleDialogs(page)).toHaveCount(0);
  });

  test('Lehrkraft und Auto gleichzeitig erreichbar: das nähere Ziel gewinnt', async ({ page, keys }) => {
    await openGame(page);
    const s0 = await snap(page);
    const t = provider(s0, 'teacher');
    await teleportVehicle(page, s0.vehicles[0]!.id, t.x, t.y - 35, 0, 0);
    await teleport(page, t.x, t.y - 12); // Lehrkraft 12 px, Auto 23 px entfernt
    await expectAction(page, 'Sprechen', { timeout: 15_000 });
    await teleport(page, t.x, t.y - 24); // Auto 11 px, Lehrkraft 24 px entfernt
    await expectAction(page, 'Einsteigen', { timeout: 15_000 });
    await keys.tap('KeyL');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    expect((await snap(page)).dialogProviderId).toBeNull();
  });
});
