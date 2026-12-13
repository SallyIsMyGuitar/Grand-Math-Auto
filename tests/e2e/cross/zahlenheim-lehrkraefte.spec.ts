// ZH-20: die acht Lehrkräfte von Zahlenheim im Browser (Anbieter aus Orten und Katalog, Dialog ohne Missionsangebot, G9).
// Läuft gegen den instrumentierten E2E-Build mit der Standardwelt Zahlenheim (`openGame(page, '', null)`).
// Minimap-Sichtbarkeit: ZH-21. Darstellung und Fahrzeugverhalten folgen mit ZH-22 und ZH-23.
import { idlePose } from '../../../src/characters/figure';
import { PLAYER } from '../../../src/config';
import { CAR } from '../../../src/entities/vehicle';
import { expect, frames, openGame, simWait, snap, teleport, teleportVehicle, test } from '../helpers';

test.describe('Zahlenheim: acht Lehrkräfte als Anbieter', () => {
  test('die Karte meldet acht Lehrkräfte mit stabilen IDs und noch keine Entdeckung', async ({ page }) => {
    const errors = await openGame(page, '', null);
    const s = await snap(page);
    expect(s.map.id).toBe('zahlenheim');
    expect(s.providers.map((p) => `${p.kind}:${p.id}`).sort()).toEqual([
      'teacher:frau-bruchmann', 'teacher:frau-kubik', 'teacher:frau-mass', 'teacher:frau-zufall',
      'teacher:herr-komma', 'teacher:herr-unbekannt', 'teacher:herr-winkel', 'teacher:herr-ziffer',
    ]);
    expect(s.discoveredTeacherIds).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('Gespräch mit jeder Lehrkraft: Name und Begrüßung, „Neu entdeckt!“, kein Angebot und kein „Annehmen“', async ({ page, keys }) => {
    const errors = await openGame(page, '', null);
    const providers = (await snap(page)).providers;
    for (const p of providers) {
      await teleport(page, p.x, p.y + 20);
      await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
      await keys.tap('KeyL');
      await expect(page.getByTestId('dialog')).toBeVisible();
      expect((await snap(page)).dialogProviderId).toBe(p.id);
      await expect(page.getByTestId('dialog-title')).not.toBeEmpty();
      await expect(page.getByTestId('dialog-greeting')).not.toBeEmpty();
      await expect(page.getByTestId('dialog-discovery')).toBeVisible();
      await expect(page.getByTestId('dialog-accept')).toBeHidden();
      await expect(page.locator('.dialog-offer')).toBeHidden();
      expect(await page.getByTestId('dialog').innerText()).not.toMatch(/Vorschau|Auftrag|Mission|Aufgaben/);
      await page.getByTestId('dialog-close').click();
      await expect(page.getByTestId('dialog')).toBeHidden();
      await simWait(page, 0.2);
    }
    expect((await snap(page)).discoveredTeacherIds.sort()).toEqual(providers.map((p) => p.id).sort());
    expect(errors).toEqual([]);
  });

  test('zweites Gespräch zeigt „Neu entdeckt!“ nicht mehr', async ({ page, keys }) => {
    await openGame(page, '', null);
    const p = (await snap(page)).providers.find((q) => q.id === 'herr-winkel')!;
    await teleport(page, p.x, p.y + 20);
    await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
    await keys.tap('KeyL');
    await expect(page.getByTestId('dialog-discovery')).toBeVisible();
    await page.getByTestId('dialog-close').click();
    await simWait(page, 0.2);
    await keys.tap('KeyL');
    await expect(page.getByTestId('dialog')).toBeVisible();
    await expect(page.getByTestId('dialog-discovery')).toBeHidden();
  });
});

// ZH-21: Minimap-Sichtbarkeit nach Entdeckung (Muster aus `providers.spec.ts`: Pixel im Inneren der Raute).
const minimapPixel = (page: import('@playwright/test').Page, p: { x: number; y: number }, mapWidth: number) =>
  page.getByTestId('minimap').evaluate(
    (c: HTMLCanvasElement, a) => {
      const scale = c.width / a.mapWidth;
      const d = c.getContext('2d')!.getImageData(Math.round(a.p.x * scale), Math.round(a.p.y * scale), 1, 1).data;
      return (d[0]! << 16) | (d[1]! << 8) | d[2]!;
    },
    { p, mapWidth },
  );

test.describe('Zahlenheim: Minimap zeigt Lehrkräfte erst nach der Entdeckung (ZH-21)', () => {
  test('vor dem Gespräch ist der Standort leer, danach die goldene Raute; andere bleiben leer', async ({ page, keys }) => {
    const errors = await openGame(page, '', null);
    const s0 = await snap(page);
    const [a, b] = [s0.providers.find((p) => p.id === 'herr-winkel')!, s0.providers.find((p) => p.id === 'frau-bruchmann')!];
    expect(s0.revealedProviderIds).toEqual([]);
    const before = await minimapPixel(page, a, s0.map.width);
    expect(before).not.toBe(0xddbb65);
    expect(await minimapPixel(page, b, s0.map.width)).not.toBe(0xddbb65);

    await teleport(page, a.x, a.y + 20);
    await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
    await keys.tap('KeyL');
    await expect(page.getByTestId('dialog')).toBeVisible();
    await page.getByTestId('dialog-close').click();
    await teleport(page, a.x + 400, a.y + 400); // Spielfigurmarke nicht auf dem Standort
    await simWait(page, 0.3);

    const s1 = await snap(page);
    expect(s1.revealedProviderIds).toEqual(['herr-winkel']);
    await expect.poll(() => minimapPixel(page, a, s1.map.width)).toBe(0xddbb65);
    expect(await minimapPixel(page, b, s1.map.width)).not.toBe(0xddbb65);
    expect(errors).toEqual([]);
  });

  test('die Ansprechbarkeit hängt nicht von der Minimap ab: verborgene Lehrkraft zeigt „Sprechen“', async ({ page }) => {
    await openGame(page, '', null);
    const p = (await snap(page)).providers.find((q) => q.id === 'frau-zufall')!;
    await teleport(page, p.x, p.y + 20);
    await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
    expect((await snap(page)).revealedProviderIds).toEqual([]);
  });
});

// ZH-22: Figuren in der Welt (Tiefe, Position, deterministische Idle-Animation, Stillstand bei Pause und Dialog).
test.describe('Zahlenheim: Lehrkraftfiguren und Idle-Animation (ZH-22)', () => {
  test('acht Figuren an den Anbieterpositionen, Tiefe 4 (über der Karte, unter Fahrzeug und Spielfigur)', async ({ page }) => {
    const errors = await openGame(page, '', null);
    const s = await snap(page);
    expect(s.figures.map((f) => f.id).sort()).toEqual(s.providers.map((p) => p.id).sort());
    for (const f of s.figures) {
      const p = s.providers.find((q) => q.id === f.id)!;
      expect({ x: f.x, y: f.y }, f.id).toEqual({ x: p.x, y: p.y });
      expect(f.depth, f.id).toBe(4);
    }
    expect(errors).toEqual([]);
  });

  test('Diedorf: keine Lehrkraftfiguren aus dem Katalog (Darstellung unverändert)', async ({ page }) => {
    await openGame(page);
    expect((await snap(page)).figures).toEqual([]);
  });

  test('die Posen laufen mit den Simulationsschritten und folgen exakt der Funktion idlePose', async ({ page }) => {
    await openGame(page, '', null);
    const a = await snap(page);
    await simWait(page, 1);
    const b = await snap(page);
    expect(b.figures.some((f, i) => f.pose !== a.figures[i]!.pose)).toBe(true);
    await page.keyboard.press('Escape'); // Pause: Zustand einfrieren, dann gegen die reine Funktion prüfen
    await frames(page, 4);
    const c = await snap(page);
    for (const f of c.figures) expect(f.pose, f.id).toBe(idlePose(f.id, c.simSteps).index);
  });

  test('Pause: Schritte und Posen stehen still; nach der Fortsetzung läuft die Animation weiter', async ({ page }) => {
    await openGame(page, '', null);
    await simWait(page, 0.5);
    await page.keyboard.press('Escape');
    await frames(page, 4);
    const p1 = await snap(page);
    await page.waitForTimeout(700);
    await frames(page, 4);
    const p2 = await snap(page);
    expect(p2.simSteps).toBe(p1.simSteps);
    expect(p2.figures).toEqual(p1.figures);
    await page.keyboard.press('Escape');
    await simWait(page, 1);
    const p3 = await snap(page);
    expect(p3.figures.some((f, i) => f.pose !== p1.figures[i]!.pose)).toBe(true);
  });

  test('offener Dialog hält die Animation an (Welt steht), nach dem Schließen läuft sie weiter', async ({ page, keys }) => {
    await openGame(page, '', null);
    const p = (await snap(page)).providers.find((q) => q.id === 'herr-ziffer')!;
    await teleport(page, p.x, p.y + 20);
    await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
    await keys.tap('KeyL');
    await expect(page.getByTestId('dialog')).toBeVisible();
    await frames(page, 4);
    const d1 = await snap(page);
    await page.waitForTimeout(700);
    await frames(page, 4);
    const d2 = await snap(page);
    expect(d2.simSteps).toBe(d1.simSteps);
    expect(d2.figures).toEqual(d1.figures);
    await page.getByTestId('dialog-close').click();
    await simWait(page, 1);
    const d3 = await snap(page);
    expect(d3.figures.some((f, i) => f.pose !== d1.figures[i]!.pose)).toBe(true);
  });
});

// ZH-23 (H-1): Fahrzeuge stoppen vor Lehrkräften – Browser, echte Eingabe (Einsteigen, Gas halten), vier fahrzeugerreichbare Standorte.
// Anfahrtswinkel: Index k der 16 Kompassrichtungen, für die der Anfahrtskorridor frei von harten Hindernissen ist (Unit-Test im Repo).
const APPROACH: { id: string; k: number }[] = [
  { id: 'herr-komma', k: 0 }, { id: 'frau-mass', k: 0 }, { id: 'frau-kubik', k: 0 }, { id: 'frau-zufall', k: 4 },
];
test.describe('Zahlenheim: Fahrzeug stoppt vor der Lehrkraft (H-1)', () => {
  for (const { id, k } of APPROACH) {
    test(`${id}: Stopp ohne Durchdringung, Rückprall und Drehung; Aussteigen ohne Folgen`, async ({ page, keys }) => {
      const errors = await openGame(page, '', null);
      const s0 = await snap(page);
      const t = s0.providers.find((p) => p.id === id)!;
      const car = s0.vehicles[0]!;
      const a = (k / 16) * Math.PI * 2;
      const x = t.x - Math.cos(a) * 90;
      const y = t.y - Math.sin(a) * 90;
      await teleportVehicle(page, car.id, x, y, a, 0);
      const side = CAR.width / 2 + PLAYER.radius + 4;
      await teleport(page, x - Math.sin(a) * side, y + Math.cos(a) * side); // linker Zugangspunkt
      await expect(page.getByTestId('action1')).toContainText('Einsteigen', { timeout: 15_000 });
      await keys.tap('KeyL');
      await expect.poll(async () => (await snap(page)).mode).toBe('driving');
      await keys.down('KeyP');
      let minSpeed = Infinity;
      await expect
        .poll(
          async () => {
            const v = (await snap(page)).vehicles.find((q) => q.id === car.id)!;
            minSpeed = Math.min(minSpeed, v.speed);
            return Math.hypot(t.x - v.x, t.y - v.y) < 33 && v.speed === 0;
          },
          { timeout: 20_000, message: 'Fahrzeug erreicht die Lehrkraft und steht' },
        )
        .toBe(true);
      await simWait(page, 1); // weiter Gas: bleibt stehen, dringt nicht ein
      const v = (await snap(page)).vehicles.find((q) => q.id === car.id)!;
      expect(v.speed).toBe(0);
      expect(minSpeed).toBeGreaterThanOrEqual(0); // kein Rückprall
      expect(v.heading).toBeCloseTo(a, 6); // keine Drehung
      const dist = Math.hypot(t.x - v.x, t.y - v.y);
      expect(dist).toBeGreaterThan(29); // Fahrzeugspitze (22 px) + halbe Sperre (8 px) = 30 px: kein Durchdringen
      expect(dist).toBeLessThan(33);
      await keys.up('KeyP');
      await keys.tap('KeyE'); // Aussteigen
      await expect.poll(async () => (await snap(page)).mode).toBe('onFoot');
      expect((await snap(page)).dialogProviderId).toBeNull(); // keine Bestrafung, kein Dialog, kein Fehler
      expect(errors).toEqual([]);
    });
  }
});

// GRAFIK-05: Pixel-Art des Vertikalschnitts (Weltschicht, Sprites) und Porträt im Charakterdialog.
test.describe('Zahlenheim: Pixel-Art-Vertikalschnitt (GRAFIK-05)', () => {
  test('Atlas und Weltschicht geladen, Standard E1 mit vier Laufrichtungen, keine Fehler', async ({ page }) => {
    const errors = await openGame(page, '', null);
    const px = await page.evaluate(() => (window as unknown as { __gma: { pixelArt: () => { active: boolean; atlas: boolean; welt: boolean; richtungen: number; zoom: string } } }).__gma.pixelArt());
    expect(px).toMatchObject({ active: true, atlas: true, welt: true, richtungen: 4, zoom: 'E1' });
    expect(errors).toEqual([]);
  });

  type Raster = { zoomWert: number; puffer: { w: number; h: number }; laeufe: number; ggt: number; laengen: number[]; anteilVielfache: number };
  type Stand = { zoom: string; zoomWert: number; puffer: { w: number; h: number }; css: { w: number; h: number }; dpr: number; geraetepixelJeWeltpixel: number };

  /** E2-Rasterprüfung im tatsächlichen Zeichenpuffer (gemeinsam für DPR 1 und DPR 2). */
  async function pruefeE2Raster(page: import('@playwright/test').Page, erwarteteDpr?: number): Promise<void> {
    const errors = await openGame(page, '', null);
    // Statische Ansicht am Marktplatz (Weltschicht mit Pflastertextur), Kamera ohne Restbewegung
    const s = await snap(page);
    const w = s.providers.find((q) => q.id === 'herr-winkel')!;
    await teleport(page, w.x, w.y + 60);
    await simWait(page, 1.5);
    const e1 = await page.evaluate(() => (window as any).__gma.pixelArt() as Stand);
    expect(e1.zoom).toBe('E1');
    await page.evaluate(() => (window as any).__gma.setErprobung({ zoom: 'E2' }));
    await simWait(page, 1.5);
    const stand = await page.evaluate(() => (window as any).__gma.pixelArt() as Stand);
    const raster = await page.evaluate(() => (window as any).__gma.pufferRaster() as Promise<Raster>);
    if (erwarteteDpr !== undefined) expect(stand.dpr).toBe(erwarteteDpr);
    // Zeichenpuffer, CSS-Größe, DPR und Zoom konsistent
    expect(stand.zoom).toBe('E2');
    expect(Number.isInteger(stand.zoomWert)).toBe(true);
    expect(stand.zoomWert).toBe(Math.max(1, Math.round(stand.puffer.h / 360)));
    expect(stand.geraetepixelJeWeltpixel).toBeCloseTo((stand.zoomWert * stand.dpr) / (stand.puffer.w / stand.css.w), 9);
    if (stand.puffer.w === stand.css.w && Number.isInteger(stand.dpr)) expect(Number.isInteger(stand.geraetepixelJeWeltpixel)).toBe(true);
    // Tatsächliche Rasterung: jeder innere Farblauf ist ein Vielfaches des Zooms
    expect(raster.zoomWert).toBe(stand.zoomWert);
    expect(raster.laeufe).toBeGreaterThan(200);
    if (test.info().project.name.startsWith('webkit')) {
      // Bekannte Abweichung (GRAFIK-05.1): Im Container-WebKit (Software-WebGL) ist ein Bildbereich innerhalb derselben
      // Chunk-Textur um einen Pufferpixel versetzt – unabhängig von E2 und roundPixels; Chromium (WebGL und Canvas) ist
      // exakt. Geprüft wird deshalb, dass fast alle Läufe Vielfache des Zooms sind; Klärung auf dem physischen iPad.
      expect(raster.anteilVielfache, `Lauflängen ${raster.laengen.join(',')}`).toBeGreaterThanOrEqual(0.95);
      test.info().annotations.push({ type: 'bekannte Abweichung', description: `WebKit: ${(raster.anteilVielfache * 100).toFixed(1)} % der Läufe Vielfache des Zooms, Gesamt-ggT ${raster.ggt}` });
    } else {
      expect(raster.anteilVielfache).toBe(1);
      expect(raster.ggt, `Lauflängen ${raster.laengen.join(',')}`).toBe(stand.zoomWert);
    }
    // Gegenprobe: Wo E1 nicht ganzzahlig ist (z. B. 2,25 im iPad-Querformat), sind die Läufe uneinheitlich
    await page.evaluate(() => (window as any).__gma.setErprobung({ zoom: 'E1' }));
    await simWait(page, 1.5);
    const r1 = await page.evaluate(() => (window as any).__gma.pufferRaster() as Promise<Raster>);
    expect(r1.zoomWert).toBe(e1.zoomWert);
    if (!Number.isInteger(e1.zoomWert)) expect(r1.ggt).toBe(1);
    expect(errors).toEqual([]);
  }

  test('E2: ganzzahlige Rasterung im tatsächlichen Zeichenpuffer; E1 bleibt Standard', async ({ page }) => {
    await pruefeE2Raster(page);
  });

  test.describe('DPR 2', () => {
    test.use({ deviceScaleFactor: 2 });
    test('E2: ganzzahlige Rasterung im Zeichenpuffer auch bei Gerätepixelverhältnis 2', async ({ page }) => {
      await pruefeE2Raster(page, 2);
    });
  });

  test('Herr Winkel zeigt sein Porträt (128 × 128), Frau Bruchmann ohne Porträt (B-02 fehlt)', async ({ page, keys }) => {
    await openGame(page, '', null);
    const s = await snap(page);
    const w = s.providers.find((q) => q.id === 'herr-winkel')!;
    await teleport(page, w.x, w.y + 20);
    await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
    await keys.tap('KeyL');
    const portrait = page.getByTestId('dialog-portrait');
    await expect(portrait).toBeVisible();
    await expect.poll(() => portrait.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth === 128 && i.naturalHeight === 128)).toBe(true);
    await expect(portrait).toHaveAttribute('alt', 'Porträt: Herr Winkel');
    await page.getByTestId('dialog-close').click();
    await simWait(page, 0.2);
    const b = s.providers.find((q) => q.id === 'frau-bruchmann')!;
    await teleport(page, b.x, b.y + 20);
    await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
    await keys.tap('KeyL');
    await expect(page.getByTestId('dialog')).toBeVisible();
    await expect(page.getByTestId('dialog-portrait')).toHaveCount(0);
  });
});
