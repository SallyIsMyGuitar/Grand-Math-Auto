// P2.3.3-B: Anbieterdialog → Aufgabenoverlay: Pause, Eingabe-Reset, Fehlerfälle (Tastatur; Chromium und WebKit).
// Abschluss, Abbruch und Rückkehr in die Spielwelt gehören zu Paket C.
import type { Page } from '@playwright/test';
import { expect, failGeneration, frames, openGame, snap, teleport, test } from '../helpers';

async function standNear(page: Page, kind: 'teacher' | 'terminal'): Promise<void> {
  const p = (await snap(page)).providers.find((q) => q.kind === kind)!;
  await teleport(page, p.x, kind === 'teacher' ? p.y + 20 : p.y + 24);
  await expect(page.getByTestId('action1')).toContainText(kind === 'teacher' ? 'Sprechen' : 'Öffnen', { timeout: 15_000 });
}

const accept = async (page: Page) => {
  await page.keyboard.press('KeyE');
  await page.getByTestId('dialog-accept').click();
};

for (const [kind, id, title] of [['teacher', 'mission-lehrkraft-01-brueche', 'Bruchrechnung'], ['terminal', 'mission-terminal-01-gemischt', null]] as const) {
  test(`${kind}: Annahme öffnet das Overlay mit der Missionsdefinition und fünf Aufgaben`, async ({ page }) => {
    await openGame(page);
    await standNear(page, kind);
    await accept(page);
    await expect(page.locator('[data-ov="root"]')).toHaveCount(1);
    const s = await snap(page);
    expect(s.mission).toMatchObject({ status: 'active', missionId: id, taskCount: 5, overlayOpen: true });
    if (title) await expect(page.locator('.gma-ov-title')).toHaveText(title);
    await expect(page.locator('[data-ov="progress"] .gma-ov-seg')).toHaveCount(5);
  });
}

test('Ablehnung (Schließen) und Generierungsfehler öffnen kein Overlay', async ({ page }) => {
  await openGame(page);
  await standNear(page, 'teacher');
  await page.keyboard.press('KeyE');
  await page.getByTestId('dialog-close').click();
  expect((await snap(page)).mission).toMatchObject({ status: 'idle', overlayOpen: false, overlayCount: 0 });

  await failGeneration(page, true);
  await page.keyboard.press('KeyE');
  await page.getByTestId('dialog-accept').click();
  await expect(page.getByTestId('dialog-status')).toContainText('nicht erstellt');
  await expect(page.getByTestId('dialog')).toBeVisible();
  let s = await snap(page);
  expect(s.mission).toMatchObject({ status: 'idle', overlayOpen: false, overlayCount: 0 });
  expect(s.paused).toBe(true);

  await failGeneration(page, false); // erneuter Versuch im selben Dialog gelingt
  await page.getByTestId('dialog-accept').click();
  await expect(page.locator('[data-ov="root"]')).toHaveCount(1);
  s = await snap(page);
  expect(s.mission.status).toBe('active');
});

test('durchgehende Pause, unveränderte Position; gehaltene Tasten (Bewegung, L, P) werden zurückgesetzt', async ({ page, keys }) => {
  await openGame(page);
  await standNear(page, 'teacher');
  await page.keyboard.press('KeyE');
  await expect(page.getByTestId('dialog-accept')).toBeVisible();
  await expect.poll(async () => (await snap(page)).dialogProviderId).not.toBeNull(); // Dialog vollständig offen, Welt pausiert
  const before = await snap(page);
  expect(before.paused).toBe(true);
  // Taste vor und während des Missionsbeginns gehalten (physisch weiter gedrückt).
  await keys.down('KeyD');
  await keys.down('KeyW');
  await page.getByTestId('dialog-accept').click();
  await expect(page.locator('[data-ov="root"]')).toHaveCount(1);
  // K06: unmittelbar nach dem Öffnen gegen den Stand im Dialog vergleichen – auch ein einzelner Schritt im Übergang fiele auf.
  const opened = await snap(page);
  expect(opened.simSteps).toBe(before.simSteps);
  expect(opened.player).toEqual(before.player);
  await frames(page, 5);
  const a = await snap(page);
  expect(a.input).toMatchObject({ axisX: 0, axisY: 0, steer: 0, action1Held: false, action2Held: false, locked: true });
  expect(a.paused).toBe(true);
  expect(a.simSteps).toBe(before.simSteps);
  // pauseChanges zählt nur Hud.setPaused(); eine Freigabe über onPauseChange erfasst erst der simSteps-Vergleich oben.
  expect(a.pauseChanges).toBe(before.pauseChanges);
  // Weitere Tasteneingaben im Overlay (inkl. Enter, Leertaste, E, W, S, M, B, Autorepeat) erreichen die Spielsteuerung nicht.
  for (const k of ['KeyE', 'KeyW', 'KeyS', 'KeyM', 'KeyB', 'Space', 'Enter', 'Digit1']) await page.keyboard.press(k);
  await page.keyboard.down('KeyS');
  await page.keyboard.down('KeyS'); // Autorepeat
  await frames(page, 15);
  const b = await snap(page);
  expect(b.simSteps).toBe(a.simSteps);
  expect(b.player).toEqual(before.player);
  expect(b.vehicles).toEqual(before.vehicles);
  expect(b.mode).toBe('onFoot');
  expect(b.input).toMatchObject({ axisX: 0, axisY: 0, action1Held: false, action2Held: false });
  await page.keyboard.up('KeyS');
  await keys.up('KeyD');
  await keys.up('KeyW');
});

test('HUD ist während der Bearbeitung nicht bedienbar; Escape und Menü pausieren/entsperren nicht', async ({ page }) => {
  await openGame(page);
  await standNear(page, 'teacher');
  await accept(page);
  await expect(page.locator('[data-ov="root"]')).toHaveCount(1);
  for (const id of ['menu-button', 'action1', 'action2', 'joystick', 'minimap']) {
    const inert = await page.getByTestId(id).evaluate((el) => !!el.closest('[inert]'));
    expect(inert, id).toBe(true);
  }
  await page.keyboard.press('Escape');
  await page.getByTestId('menu-button').click({ force: true }).catch(() => undefined);
  await frames(page, 3);
  const s = await snap(page);
  expect(s.mission.overlayOpen).toBe(true);
  expect(s.paused).toBe(true);
  await expect(page.getByTestId('menu')).toBeHidden();
});

test('Browser-Hintergrundwechsel verliert die Mission nicht und gibt die Welt nicht frei', async ({ page }) => {
  await openGame(page);
  await standNear(page, 'terminal');
  await accept(page);
  await expect(page.locator('[data-ov="root"]')).toHaveCount(1);
  const a = await snap(page);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('blur'));
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await frames(page, 10);
  const b = await snap(page);
  expect(b.mission).toMatchObject({ status: 'active', taskCount: 5, overlayOpen: true, overlayCount: 1 });
  expect(b.paused).toBe(true);
  expect(b.input.locked).toBe(true);
  expect(b.simSteps).toBe(a.simSteps);
});

test('K01: ausfallende Zufallsquelle (einmalig) → Meldung im Dialog, kein pageerror, erneute Annahme gelingt', async ({ page }) => {
  const errors = await openGame(page);
  await standNear(page, 'teacher');
  await page.keyboard.press('KeyE');
  await expect(page.getByTestId('dialog-accept')).toBeVisible();
  await page.evaluate(() => {
    const original = crypto.getRandomValues.bind(crypto);
    let failed = false;
    crypto.getRandomValues = ((a: ArrayBufferView) => {
      if (!failed) { failed = true; throw new Error('Testfehler Zufallsquelle'); }
      return original(a as Uint8Array<ArrayBuffer>);
    }) as typeof crypto.getRandomValues;
  });
  await page.getByTestId('dialog-accept').click();
  await expect(page.getByTestId('dialog-status')).toContainText('nicht erstellt');
  expect((await snap(page)).mission).toMatchObject({ status: 'idle', overlayOpen: false, overlayCount: 0 });
  expect(errors.filter((e) => e.startsWith('pageerror'))).toEqual([]);
  await page.getByTestId('dialog-accept').click();
  await expect(page.locator('[data-ov="root"]')).toHaveCount(1);
});

test('K05: Fehler beim Overlay-Aufbau → Dialog modal wiederhergestellt (HUD inert), Pause und Sperre bleiben, erneute Annahme gelingt', async ({ page }) => {
  await openGame(page);
  await standNear(page, 'teacher');
  await page.keyboard.press('KeyE');
  await expect(page.getByTestId('dialog-accept')).toBeVisible();
  const before = await snap(page);
  await page.evaluate(() => {
    const hud = document.getElementById('hud')!;
    const original = hud.append.bind(hud);
    let failed = false;
    hud.append = ((...nodes: (Node | string)[]) => {
      original(...nodes);
      if (!failed) { failed = true; throw new Error('Testfehler Overlay-Aufbau'); }
    }) as typeof hud.append;
  });
  await page.getByTestId('dialog-accept').click();
  await expect(page.getByTestId('dialog-status')).toContainText('nicht gestartet');
  await frames(page, 8);
  const s = await snap(page);
  expect(s.mission).toMatchObject({ status: 'idle', overlayOpen: false, overlayCount: 0 });
  expect(s.paused).toBe(true);
  expect(s.input.locked).toBe(true);
  expect(s.simSteps).toBe(before.simSteps);
  const inert = await page.evaluate(() => [...document.getElementById('hud')!.children].map((c) => ({ id: (c as HTMLElement).dataset['testid'] ?? c.className, inert: (c as HTMLElement).inert })));
  for (const c of inert) expect(c.inert, c.id).toBe(c.id !== 'dialog');
  await page.getByTestId('dialog-accept').click();
  await expect(page.locator('[data-ov="root"]')).toHaveCount(1);
});

test('K04: Dialog mit ausschließlich „Schließen“ (Annehmen ausgeblendet): Tab und Shift+Tab bleiben im Dialog', async ({ page }) => {
  await openGame(page);
  await standNear(page, 'teacher');
  await page.keyboard.press('KeyE');
  await expect(page.getByTestId('dialog-accept')).toBeVisible(); // Dialog vollständig aufgebaut, erst dann ausblenden
  await expect.poll(async () => (await snap(page)).dialogProviderId).not.toBeNull();
  // Zustand wie im Vorschau-Rückfall (kein Angebot): „Annehmen“ ist ausgeblendet.
  await page.getByTestId('dialog-accept').evaluate((el) => { (el as HTMLButtonElement).hidden = true; });
  await page.getByTestId('dialog-sizes').evaluate((el) => { (el as HTMLElement).hidden = true; }); // ohne Angebot keine Größenwahl (MA-4)
  await page.getByTestId('dialog-close').focus();
  for (const combo of ['Shift+Tab', 'Tab', 'Shift+Tab', 'Tab']) {
    await page.keyboard.press(combo);
    expect(await page.evaluate(() => document.activeElement?.getAttribute('data-testid'))).toBe('dialog-close');
  }
});
