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
    const read = (p: { x: number; y: number }, raute: boolean) =>
      page.getByTestId('minimap').evaluate((c: HTMLCanvasElement, a) => {
        // HUD-2: Ausschnitt um die Spielfigur; Abbildung Welt → Leinwand aus data-s/-ox/-oy.
        const scale = Number(c.dataset['s']);
        const ox = Number(c.dataset['ox']);
        const oy = Number(c.dataset['oy']);
        const u = Math.max(2, c.width / 60);
        // Innenpunkt der Form: Raute = links neben dem Anfangsbuchstaben (LK-2), Dreieck = etwas unterhalb des Mittelpunkts.
        const ctx = c.getContext('2d')!;
        const farbe = (x: number, y: number): number => {
          const d = ctx.getImageData(Math.round(x), Math.round(y), 1, 1).data;
          return (d[0]! << 16) | (d[1]! << 8) | d[2]!;
        };
        if (!a.raute) return farbe(a.pos.x * scale - ox, a.pos.y * scale - oy + u * 0.5);
        // Raute: Füllfarbe zwischen Kontur und Buchstabe (erste Fundstelle auf der Mittelzeile, sonst die Mitte der Strecke)
        const xs = [2.1, 2.0, 1.9, 1.8, 1.7, 1.6].map((k) => a.pos.x * scale - ox - k * u);
        const werte = xs.map((x) => farbe(x, a.pos.y * scale - oy));
        return werte.find((w) => w === 0xddbb65) ?? werte[2]!;
      }, { pos: p, raute });
    await expect.poll(() => read(provider(s, 'terminal'), false)).toBe(0x5999c5);
    expect(await read(provider(s, 'teacher'), true)).toBe(0xddbb65);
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
    await keys.tap('KeyE');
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
    await keys.tap('KeyE');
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

  test('L öffnet genau einen Dialog (Lehrkraft); zeigt die echte Missionsdefinition; Entdeckung erfasst; Schließen startet keine Mission', async ({ page, keys }) => {
    await openGame(page);
    await standNear(page, 'teacher', 'Sprechen');
    await keys.tap('KeyE');
    await expect(dialog(page)).toBeVisible();
    await expect(visibleDialogs(page)).toHaveCount(1);
    await expect(page.getByTestId('dialog-title')).toHaveText('Lehrkraft (Platzhalter)');
    await expect(page.getByTestId('dialog-offer-title')).toHaveText('Bruchrechnung – Stufe 1');
    // MA-4: Größenwahl mit Vorauswahl Standardauftrag statt fester Anzahl.
    await expect(page.getByTestId('dialog-size-5')).toHaveAttribute('aria-checked', 'true');
    await expect(page.getByTestId('dialog-sizes').getByRole('radio')).toHaveCount(3);
    await expect(page.getByTestId('dialog-discovery')).toBeVisible();
    // „Annehmen“ und „Schließen“; Öffnen und Schließen startet keine Mission.
    await expect(dialog(page).getByRole('button')).toHaveCount(2);
    await expect(page.getByTestId('dialog-accept')).toBeVisible();
    await page.getByTestId('dialog-close').click();
    await expect(dialog(page)).toBeHidden();
    await keys.tap('KeyE');
    await expect(page.getByTestId('dialog-accept')).toBeVisible();
    await expect(page.getByTestId('dialog-status')).toHaveText('');
    const s = await snap(page);
    expect(s.dialogProviderId).toBe('lehrkraft-01');
    expect(s.discoveredTeacherIds).toEqual(['lehrkraft-01']);
    expect(s.paused).toBe(true);
  });

  test('Terminal: „Öffnen“ zeigt genau einen Dialog ohne Entdeckung', async ({ page, keys }) => {
    await openGame(page);
    await standNear(page, 'terminal', 'Öffnen');
    await keys.tap('KeyE');
    await expect(visibleDialogs(page)).toHaveCount(1);
    await expect(page.getByTestId('dialog-title')).toHaveText('Auftragsterminal');
    await expect(page.getByTestId('dialog-offer-title')).toHaveText('Gemischte Aufgaben – Stufe 1');
    await expect(page.getByTestId('dialog-discovery')).toBeHidden();
    const s = await snap(page);
    expect(s.dialogProviderId).toBe('terminal-01');
    expect(s.discoveredTeacherIds).toEqual([]);
  });

  test('zweite Begegnung: kein „Neu entdeckt“ mehr, Entdeckung bleibt einmalig', async ({ page, keys }) => {
    await openGame(page);
    await standNear(page, 'teacher', 'Sprechen');
    await keys.tap('KeyE');
    await expect(dialog(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toBeHidden();
    await keys.tap('KeyE');
    await expect(dialog(page)).toBeVisible();
    await expect(page.getByTestId('dialog-discovery')).toBeHidden();
    expect((await snap(page)).discoveredTeacherIds).toEqual(['lehrkraft-01']);
  });

  test('Welt pausiert: keine Simulationsschritte, keine Bewegung, keine Aktion hinter dem Dialog', async ({ page, keys }) => {
    await openGame(page);
    await standNear(page, 'teacher', 'Sprechen');
    await keys.tap('KeyE');
    await expect(dialog(page)).toBeVisible();
    await frames(page, 3);
    const a = await snap(page);
    for (const k of ['KeyD', 'KeyW', 'ArrowLeft', 'KeyS', 'KeyE']) await keys.down(k);
    await frames(page, 15);
    const b = await snap(page);
    for (const k of ['KeyD', 'KeyW', 'ArrowLeft', 'KeyS', 'KeyE']) await keys.up(k);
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
    await page.keyboard.press('KeyE');
    await expect(page.getByTestId('dialog-close')).toBeFocused();
    // Tab-Ziele: gewählte Größe (Radiogruppe, MA-4), „Annehmen“, „Schließen“; der Fokus verlässt den Dialog nie.
    for (const [combo, focused] of [['Tab', 'dialog-size-5'], ['Tab', 'dialog-accept'], ['Tab', 'dialog-close'], ['Shift+Tab', 'dialog-accept'], ['Shift+Tab', 'dialog-size-5'], ['Shift+Tab', 'dialog-close']] as const) {
      await page.keyboard.press(combo);
      await expect(page.getByTestId(focused)).toBeFocused();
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
    await keys.tap('KeyE');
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
    await keys.tap('KeyE');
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
    await keys.tap('KeyE');
    await expect(dialog(page)).toBeVisible();
    expect(await page.getByTestId('menu-button').evaluate((el) => el.closest('[inert]') !== null)).toBe(true);
    await expect(page.getByTestId('menu')).toBeHidden();
  });

  test('gehaltenes E beim Schließen öffnet nicht erneut und hängt nicht (Autorepeat)', async ({ page, keys }) => {
    await openGame(page);
    await standNear(page, 'teacher', 'Sprechen');
    await keys.down('KeyE');
    await expect(dialog(page)).toBeVisible();
    await keys.down('KeyE'); // Autorepeat (Taste ist bereits unten)
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toBeHidden();
    await keys.down('KeyE'); // weiter gehalten, Autorepeat nach dem Schließen
    await keys.down('KeyE');
    await simWait(page, 0.5);
    let s = await snap(page);
    expect(s.dialogProviderId).toBeNull();
    expect(s.input).toMatchObject(NEUTRAL);
    await keys.up('KeyE');
    await simWait(page, 0.2);
    s = await snap(page);
    expect(s.dialogProviderId).toBeNull();
    // erneuter, bewusster Druck funktioniert wieder
    await keys.tap('KeyE');
    await expect(dialog(page)).toBeVisible();
  });

  test('gehaltene Bewegungstaste beim Öffnen und Schließen: keine Bewegung danach ohne neuen Druck', async ({ page, keys }) => {
    await openGame(page);
    await standNear(page, 'teacher', 'Sprechen');
    await keys.down('KeyD');
    await keys.tap('KeyE');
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
  test('im Fahrzeug neben der Lehrkraft: keine Anbieteraktion; E steigt nur aus', async ({ page, keys }) => {
    await openGame(page);
    const s0 = await snap(page);
    const t = provider(s0, 'teacher');
    const car = s0.vehicles[0]!;
    await teleport(page, car.x, car.y - 30);
    await expectAction(page, 'Einsteigen', { timeout: 15_000 });
    await keys.tap('KeyE');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    await teleportVehicle(page, car.id, t.x + 10, t.y + 6, 0, 0);
    await simWait(page, 0.3);
    await expect(page.getByTestId('action3')).toContainText('Aussteigen');
    await expect(page.getByTestId('action1')).not.toContainText('Sprechen');
    expect((await snap(page)).dialogProviderId).toBeNull();
    await keys.tap('KeyS'); // Bremse im Fahrzeug: öffnet keinen Dialog und steigt nicht aus
    await keys.tap('Space');
    await simWait(page, 0.3);
    expect((await snap(page)).mode).toBe('driving');
    expect((await snap(page)).dialogProviderId).toBeNull();
    await keys.tap('KeyE'); // E steigt aus, öffnet keinen Dialog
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
    await keys.tap('KeyE');
    await expect.poll(async () => (await snap(page)).mode).toBe('driving');
    expect((await snap(page)).dialogProviderId).toBeNull();
  });
});

test.describe('P2.1.1 R01: gehaltenes Enter/Leertaste nach dem Schließen (Autorepeat, Fokusrückgabe)', () => {
  /** Menü per Tab-Fokus und Enter öffnen, per Escape schließen: der Fokus liegt danach wieder auf „Menü“. */
  async function focusMenuButtonViaMenu(page: Page): Promise<void> {
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('menu-button')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu')).toBeHidden();
    await expect(page.getByTestId('menu-button')).toBeFocused();
  }

  test('Enter beim Schließen gehalten: genau ein Übergang, keine Menü- oder Dialogaktion durch Wiederholungen', async ({ page, keys }) => {
    await openGame(page);
    await focusMenuButtonViaMenu(page);
    await standNear(page, 'teacher', 'Sprechen');
    await keys.tap('KeyE');
    await expect(page.getByTestId('dialog-close')).toBeFocused();
    const before = await snap(page);

    await keys.down('Enter'); // erster Druck schließt den Dialog
    await expect(dialog(page)).toBeHidden();
    await expect(page.getByTestId('menu-button')).toBeFocused(); // Fokus kehrt zurück
    for (let i = 0; i < 4; i++) await keys.down('Enter'); // Wiederholungsimpulse (repeat: true)
    await frames(page, 5);
    await expect(page.getByTestId('menu')).toBeHidden();
    await expect(visibleDialogs(page)).toHaveCount(0);
    let s = await snap(page);
    expect(s.paused).toBe(false);
    expect(s.dialogProviderId).toBeNull();
    expect(s.pauseChanges - before.pauseChanges).toBe(0); // das Menü wurde nie umgeschaltet (Dialog zählt nicht als Menüwechsel)
    expect(s.input).toMatchObject({ ...NEUTRAL, locked: false });
    await expect(page.getByTestId('menu-button')).toBeFocused();

    await keys.up('Enter');
    await frames(page, 3);
    expect((await snap(page)).paused).toBe(false);

    // Erneute, bewusste Betätigung wirkt wieder (Menü öffnet), reguläre Tastaturbedienung bleibt erhalten.
    await keys.tap('Enter');
    await expect(page.getByTestId('menu')).toBeVisible();
    await expect(page.getByTestId('menu-resume')).toBeFocused();
    await keys.tap('Enter');
    await expect(page.getByTestId('menu')).toBeHidden();
    s = await snap(page);
    expect(s.paused).toBe(false);
  });

  test('Enter auf „Menü“ gehalten: Menü öffnet genau einmal, kein Hin und Her über „Weiterspielen“', async ({ page, keys }) => {
    await openGame(page);
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('menu-button')).toBeFocused();
    const before = await snap(page);
    await keys.down('Enter');
    await expect(page.getByTestId('menu')).toBeVisible();
    for (let i = 0; i < 4; i++) await keys.down('Enter');
    await frames(page, 5);
    await expect(page.getByTestId('menu')).toBeVisible();
    expect((await snap(page)).pauseChanges - before.pauseChanges).toBe(1);
    await keys.up('Enter');
    await keys.tap('Enter'); // bewusst auf „Weiterspielen“
    await expect(page.getByTestId('menu')).toBeHidden();
  });

  test('Leertaste beim Schließen gehalten: genau ein Übergang, kein Menü danach', async ({ page, keys }) => {
    await openGame(page);
    await focusMenuButtonViaMenu(page);
    await standNear(page, 'terminal', 'Öffnen');
    await keys.tap('KeyE');
    await expect(page.getByTestId('dialog-close')).toBeFocused();
    const before = await snap(page);
    await keys.down('Space');
    for (let i = 0; i < 4; i++) await keys.down('Space');
    await keys.up('Space'); // Schaltfläche löst bei Leertaste beim Loslassen aus
    await expect(dialog(page)).toBeHidden();
    await frames(page, 5);
    await expect(page.getByTestId('menu')).toBeHidden();
    const s = await snap(page);
    expect(s.paused).toBe(false);
    expect(s.pauseChanges - before.pauseChanges).toBe(0);
    await expect(page.getByTestId('menu-button')).toBeFocused();
  });
});

test.describe('P2.1.1 R03: Kamera steht nach dem Öffnen eines Dialogs', () => {
  test('Kamera zeigt nach dem Öffnen aus der Bewegung keinen Nachlauf; die Welt steht', async ({ page, keys }) => {
    await openGame(page);
    await standNear(page, 'teacher', 'Sprechen');
    await keys.down('KeyD'); // in Bewegung öffnen: die Kamera folgt noch geglättet
    await keys.tap('KeyE');
    await expect(dialog(page)).toBeVisible();
    const a = await snap(page);
    await frames(page, 15);
    const b = await snap(page);
    await keys.up('KeyD');
    expect(b.camera).toEqual(a.camera);
    expect(b.player).toEqual(a.player);
    expect(b.simSteps).toBe(a.simSteps);
  });
});

test.describe('P2.1.1 R04: Dialog bei geringer Bildschirmhöhe', () => {
  const sizes = [
    { width: 568, height: 320 },
    { width: 1180, height: 820 },
  ];
  for (const size of sizes) {
    test(`${size.width} × ${size.height}: Inhalt und „Schließen“ erreichbar, Welt scrollt nicht`, async ({ page, keys }) => {
      await page.setViewportSize(size);
      await openGame(page);
      await standNear(page, 'teacher', 'Sprechen');
      await keys.tap('KeyE');
      await expect(dialog(page)).toBeVisible();

      const topOk = async (): Promise<void> => {
        const title = await page.getByTestId('dialog-title').boundingBox();
        expect(title!.y).toBeGreaterThanOrEqual(0); // Anfang des Inhalts nie oben abgeschnitten
      };
      await topOk();

      const close = page.getByTestId('dialog-close');
      await close.scrollIntoViewIfNeeded();
      const box = (await close.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual(size.height + 0.5);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(size.width + 0.5);

      // Nur der Dialog scrollt, nie die Spielwelt/Seite.
      const scroll = await page.evaluate(() => ({
        page: document.scrollingElement!.scrollTop + document.scrollingElement!.scrollLeft,
        body: getComputedStyle(document.body).overflow,
      }));
      expect(scroll.page).toBe(0);
      expect(scroll.body).toBe('hidden');
      if (size.height >= 800) {
        const overflowing = await page.getByTestId('dialog').evaluate((el) => el.scrollHeight > el.clientHeight);
        expect(overflowing).toBe(false);
      }

      // Die Schaltfläche ist tatsächlich bedienbar (Hit-Test durch echten Klick).
      await close.click();
      await expect(dialog(page)).toBeHidden();
      expect((await snap(page)).paused).toBe(false);
    });
  }
});

test.describe('Missionsannahme (P2.3.3-A/B): Dialog → Aufgabenoverlay', () => {
  test('„Annehmen“: genau einmal wirksam, genau ein Overlay; erneutes Ansprechen nicht möglich', async ({ page }) => {
    await openGame(page);
    await standNear(page, 'teacher', 'Sprechen');
    await page.keyboard.press('KeyE');
    const accept = page.getByTestId('dialog-accept');
    // Erst wenn der Dialog sichtbar, „Annehmen“ bedienbar und der Anbieter im HUD gesetzt ist, zählt die Doppelbetätigung.
    await expect(accept).toBeVisible();
    await expect(accept).toBeEnabled();
    await expect.poll(async () => (await snap(page)).dialogProviderId).toBe('lehrkraft-01');
    // Zwei unmittelbar aufeinanderfolgende Betätigungen im selben Moment (Doppeltippen).
    await accept.evaluate((el) => {
      (el as HTMLButtonElement).click();
      (el as HTMLButtonElement).click();
    });
    await expect(page.locator('[data-ov="root"]')).toHaveCount(1);
    await expect(dialog(page)).toBeHidden();
    const s = await snap(page);
    expect(s.mission).toMatchObject({ status: 'active', taskCount: 5, overlayOpen: true, overlayCount: 1 });
    expect(s.paused).toBe(true);
  });
});
