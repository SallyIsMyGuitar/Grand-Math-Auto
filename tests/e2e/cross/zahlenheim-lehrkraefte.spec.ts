// ZH-20: die acht Lehrkräfte von Zahlenheim im Browser (Anbieter aus Orten und Katalog). Seit MA-4 gilt G9 je Lehrkraft:
// Sechs Lehrkräfte bieten einen Auftrag an (Ablauf: zahlenheim-mission.spec.ts; M-F5), Herr Winkel und Frau Zufall bleiben ohne Angebot.
// Läuft gegen den instrumentierten E2E-Build mit der Standardwelt Zahlenheim (`openGame(page, '', null)`).
// Minimap-Sichtbarkeit: ZH-21. Darstellung und Fahrzeugverhalten folgen mit ZH-22 und ZH-23.
import { idlePose } from '../../../src/characters/figure';
import { PLAYER } from '../../../src/config';
import { CAR } from '../../../src/entities/vehicle';
import { expect, frames, openGame, simWait, snap, teleport, teleportVehicle, test } from '../helpers';

const ANGEBOTE: Record<string, string> = {
  'frau-bruchmann': 'Bruchrechnung – Stufe 1',
  'herr-ziffer': 'Ganze Zahlen – Stufe 1',
  'frau-mass': 'Größen und Maßstab – Stufe 1',
  'frau-kubik': 'Flächen und Körper – Stufe 1',
  'herr-komma': 'Zuordnungen, Dreisatz und Prozent – Stufe 1',
  'herr-unbekannt': 'Terme und Gleichungen – Stufe 1',
  'herr-winkel': 'Figuren, Winkel und Symmetrie – Stufe 1',
  'frau-zufall': 'Daten und Möglichkeiten – Stufe 1',
};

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

  test('Gespräch mit jeder Lehrkraft: Name und Begrüßung, „Neu entdeckt!“; Angebot bei allen acht Lehrkräften (seit ZW-F1)', async ({ page, keys }) => {
    const errors = await openGame(page, '', null);
    const providers = (await snap(page)).providers;
    for (const p of providers) {
      await teleport(page, p.x, p.y + 20);
      await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
      await keys.tap('KeyE');
      await expect(page.getByTestId('dialog')).toBeVisible();
      expect((await snap(page)).dialogProviderId).toBe(p.id);
      await expect(page.getByTestId('dialog-title')).not.toBeEmpty();
      await expect(page.getByTestId('dialog-greeting')).not.toBeEmpty();
      await expect(page.getByTestId('dialog-discovery')).toBeVisible();
      const angebot = ANGEBOTE[p.id];
      if (angebot) {
        await expect(page.getByTestId('dialog-accept')).toBeVisible();
        await expect(page.getByTestId('dialog-offer-title')).toHaveText(angebot);
      } else {
        await expect(page.getByTestId('dialog-accept')).toBeHidden();
        await expect(page.locator('.dialog-offer')).toBeHidden();
        expect(await page.getByTestId('dialog').innerText()).not.toMatch(/Vorschau|Auftrag|Mission|Aufgaben/);
      }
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
    await keys.tap('KeyE');
    await expect(page.getByTestId('dialog-discovery')).toBeVisible();
    await page.getByTestId('dialog-close').click();
    await simWait(page, 0.2);
    await keys.tap('KeyE');
    await expect(page.getByTestId('dialog')).toBeVisible();
    await expect(page.getByTestId('dialog-discovery')).toBeHidden();
  });
});

// ZH-21: Minimap-Sichtbarkeit nach Entdeckung (Muster aus `providers.spec.ts`: Pixel im Inneren der Raute). LK-2: Die Raute
// trägt in der Mitte den Anfangsbuchstaben; gemessen wird deshalb links neben dem Buchstaben, noch innerhalb der Raute.
const minimapPixel = (page: import('@playwright/test').Page, p: { x: number; y: number }, mapWidth: number) =>
  page.getByTestId('minimap').evaluate(
    (c: HTMLCanvasElement, a) => {
      // HUD-2: Ausschnitt um die Spielfigur; Abbildung Welt → Leinwand aus data-s/-ox/-oy (mapWidth nur noch zur Kontrolle).
      const scale = Number(c.dataset['s']);
      if (!(scale > 0) || !(a.mapWidth > 0)) return -1;
      const u = Math.max(2, c.width / 60);
      const ctx = c.getContext('2d')!;
      const x0 = a.p.x * scale - Number(c.dataset['ox']);
      const y0 = Math.round(a.p.y * scale - Number(c.dataset['oy']));
      // Erste goldene Fundstelle zwischen Kontur und Buchstabe (wie providers.spec.ts), sonst der Wert bei 1,85 u.
      const werte = [2.1, 2.0, 1.9, 1.85, 1.8, 1.7, 1.6].map((k) => {
        const d = ctx.getImageData(Math.round(x0 - k * u), y0, 1, 1).data;
        return (d[0]! << 16) | (d[1]! << 8) | d[2]!;
      });
      return werte.find((w) => w === 0xddbb65) ?? werte[3]!;
    },
    { p, mapWidth },
  );

test.describe('Zahlenheim: Minimap zeigt Lehrkräfte erst nach der Entdeckung (ZH-21)', () => {
  test('vor dem Gespräch ist der Standort leer, danach die goldene Raute; andere bleiben leer', async ({ page, keys }) => {
    const errors = await openGame(page, '', null);
    const s0 = await snap(page);
    const [a, b] = [s0.providers.find((p) => p.id === 'herr-winkel')!, s0.providers.find((p) => p.id === 'frau-bruchmann')!];
    expect(s0.revealedProviderIds).toEqual([]);
    // HUD-2: Die Minimap zeigt einen Ausschnitt um die Spielfigur – Standort a dafür ins Bild holen.
    await teleport(page, a.x + 400, a.y + 400);
    await simWait(page, 0.3);
    const before = await minimapPixel(page, a, s0.map.width);
    expect(before).not.toBe(0xddbb65);
    expect(await minimapPixel(page, b, s0.map.width)).not.toBe(0xddbb65);

    await teleport(page, a.x, a.y + 20);
    await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
    await keys.tap('KeyE');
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
    await keys.tap('KeyE');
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
      await keys.tap('KeyE');
      await expect.poll(async () => (await snap(page)).mode).toBe('driving');
      await keys.down('KeyW');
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
      await keys.up('KeyW');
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

  type Phasen = { zoom: number; phase: { x: number; y: number }; verteilung: { x: number[]; y: number[] }; grenzen: number; abweichungen: number; beispiele: unknown[] };
  type Raster = { zoomWert: number; puffer: { w: number; h: number }; kamera: { e: number; f: number; scrollX: number; scrollY: number }; laengen: number[]; phasen: Phasen | null };
  type Stand = { zoom: string; zoomWert: number; puffer: { w: number; h: number }; css: { w: number; h: number }; dpr: number; geraetepixelJeWeltpixel: number; pipeline: { name: string; vertexHighp: boolean } | null; renderer: 'webgl' | 'canvas' };

  /**
   * GRAFIK-05.2: E2-Rasterprüfung im tatsächlichen Zeichenpuffer. Geprüft wird die gemeinsame Rasterphase beider Achsen:
   * Jede Farbgrenze im Ausschnitt liegt auf der aus der Kameramatrix erwarteten Weltpixelgrenze. Keine Toleranz.
   * Kartenpositionen: Marktplatz vor Herrn Winkel (Pflaster, Lehrkraft), Westgasse (Asphalt, Fahrzeuge), nördliche Poller.
   */
  const POSITIONEN = [
    { name: 'Marktplatz', ziel: (s: Awaited<ReturnType<typeof snap>>) => { const w = s.providers.find((q) => q.id === 'herr-winkel')!; return { x: w.x, y: w.y + 60 }; } },
    { name: 'Westgasse', ziel: () => ({ x: 2330, y: 1900 }) },
    { name: 'Poller Nord', ziel: () => ({ x: 2707, y: 1560 }) },
  ];

  async function pruefeE2Raster(page: import('@playwright/test').Page, erwartet: { dpr: number; css: { w: number; h: number } }): Promise<void> {
    const errors = await openGame(page, '', null);
    const s = await snap(page);
    const e1 = await page.evaluate(() => (window as any).__gma.pixelArt() as Stand);
    expect(e1.zoom).toBe('E1');
    expect(e1.dpr).toBe(erwartet.dpr);
    // WebGL und Canvas werden beide geprüft (Canvas-Projekt); unter WebGL laufen die Vertex-Shader mit highp (GRAFIK-05.2)
    expect(e1.renderer).toBe(test.info().project.name === 'chromium-canvas-fallback' ? 'canvas' : 'webgl');
    if (e1.renderer === 'webgl') {
      // Desktop: Multi-Pipeline; iPad-Profil (WebKit, mobiler User-Agent): Phasers Mobile-Pipeline, jeweils als highp-Variante
      expect(e1.pipeline).toEqual({ name: test.info().project.name.startsWith('webkit') ? 'MobilePipeline-highp' : 'MultiPipeline-highp', vertexHighp: true });
    } else expect(e1.pipeline).toBeNull();
    // Scale.RESIZE: Canvas füllt das Fenster, Zeichenpuffer = CSS-Größe des Canvas
    expect(e1.css).toEqual(erwartet.css);
    await page.evaluate(() => (window as any).__gma.setErprobung({ zoom: 'E2' }));
    const befunde: string[] = [];
    for (const pos of POSITIONEN) {
      const z = pos.ziel(s);
      await teleport(page, z.x, z.y);
      await simWait(page, 1.5);
      const stand = await page.evaluate(() => (window as any).__gma.pixelArt() as Stand);
      expect(stand.zoom).toBe('E2');
      expect(Number.isInteger(stand.zoomWert)).toBe(true);
      expect(stand.zoomWert).toBe(Math.max(1, Math.round(stand.puffer.h / 360)));
      expect(stand.puffer).toEqual(erwartet.css);
      expect(stand.geraetepixelJeWeltpixel).toBeCloseTo((stand.zoomWert * stand.dpr) / (stand.puffer.w / stand.css.w), 9);
      const r = await page.evaluate(() => (window as any).__gma.pufferRaster() as Promise<Raster>);
      expect(r.zoomWert).toBe(stand.zoomWert);
      // Kamera ganzzahlig eingerastet (sonst gibt es keine definierte Phase) und Ausschnitt mit genügend Farbgrenzen
      expect(r.phasen, `Kamera ${JSON.stringify(r.kamera)}`).not.toBeNull();
      const ph = r.phasen!;
      expect(ph.grenzen).toBeGreaterThan(200);
      if (ph.abweichungen > 0) befunde.push(`${pos.name}: ${ph.abweichungen} von ${ph.grenzen} Grenzen außerhalb der Phase (${ph.phase.x},${ph.phase.y}), Verteilung x ${ph.verteilung.x} y ${ph.verteilung.y}, z. B. ${JSON.stringify(ph.beispiele.slice(0, 4))}`);
    }
    expect(befunde, befunde.join('\n')).toEqual([]);
    // Gegenprobe: Wo E1 nicht ganzzahlig ist, gibt es keine gemeinsame Phase; die Läufe sind uneinheitlich
    await page.evaluate(() => (window as any).__gma.setErprobung({ zoom: 'E1' }));
    await simWait(page, 1.5);
    const r1 = await page.evaluate(() => (window as any).__gma.pufferRaster() as Promise<Raster>);
    expect(r1.zoomWert).toBe(e1.zoomWert);
    if (!Number.isInteger(e1.zoomWert)) {
      expect(r1.phasen).toBeNull();
      expect(r1.laengen.some((l) => l % Math.ceil(e1.zoomWert) !== 0)).toBe(true);
    }
    expect(errors).toEqual([]);
  }

  // Tatsächlich unterschiedliche DPR-Profile (1 und 2) in jedem Projekt (Chromium WebGL, Chromium Canvas, WebKit) und
  // gerade wie ungerade Viewportgrößen. Das iPad-Profil von WebKit setzt DPR 2; DPR 1 wird hier ausdrücklich überschrieben.
  for (const dpr of [1, 2]) {
    for (const vp of [{ width: 1180, height: 820 }, { width: 1181, height: 821 }, { width: 1080, height: 810 }, { width: 1023, height: 767 }]) {
      test.describe(`E2-Rasterphase DPR ${dpr}, ${vp.width} × ${vp.height}`, () => {
        test.use({ deviceScaleFactor: dpr, viewport: vp });
        test('gemeinsame Rasterphase beider Achsen an drei Kartenpositionen; E1 bleibt Standard', async ({ page }) => {
          await pruefeE2Raster(page, { dpr, css: { w: vp.width, h: vp.height } });
        });
      });
    }
  }

  test('Poller: zusammengesetzte Chunk-Texturen pixelgenau ohne durchscheinende Vektorkontur (GRAFIK-05.2)', async ({ page }) => {
    const errors = await openGame(page, '', null);
    type Pruefung = { poller: number; geprueft: string[]; pixel: number; abweichungen: string[]; weiss: number; altAbweichungen: number; altWeiss: number };
    const geprueft = new Set<string>();
    // Nördliche Poller (Rathausplatz) und Poller der Westgasse; Chunks werden um die Spielfigur geladen
    for (const [x, y] of [[2728, 1560], [2350, 1930]] as const) {
      await teleport(page, x, y);
      await simWait(page, 0.5);
      const r = await page.evaluate(() => (window as any).__gma.pollerPruefung() as Pruefung);
      expect(r.poller).toBe(6);
      expect(r.abweichungen, r.abweichungen.join('\n')).toEqual([]);
      expect(r.weiss).toBe(0);
      // Gegenprobe: die bisherige Zeichnung (Vektorpoller unter der Bildschicht) weicht ab und zeigt weiße Konturpixel
      if (r.geprueft.includes('2704,1532')) {
        expect(r.altAbweichungen).toBeGreaterThan(0);
        expect(r.altWeiss).toBeGreaterThan(0);
      }
      r.geprueft.forEach((g) => geprueft.add(g));
    }
    expect([...geprueft].sort()).toEqual(['2316,1920', '2316,1960', '2380,1904', '2380,1944', '2704,1532', '2744,1532']);
    expect(errors).toEqual([]);
  });

  test('Lehrkräfte zeigen ihr Porträt (128 × 128): Herr Winkel (R-08) und Frau Bruchmann (O-5)', async ({ page, keys }) => {
    await openGame(page, '', null);
    const s = await snap(page);
    for (const [id, name] of [['herr-winkel', 'Herr Winkel'], ['frau-bruchmann', 'Frau Bruchmann']] as const) {
      const p = s.providers.find((q) => q.id === id)!;
      await teleport(page, p.x, p.y + 20);
      await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
      await keys.tap('KeyE');
      const portrait = page.getByTestId('dialog-portrait');
      await expect(portrait).toBeVisible();
      await expect.poll(() => portrait.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth === 128 && i.naturalHeight === 128)).toBe(true);
      await expect(portrait).toHaveAttribute('alt', `Porträt: ${name}`);
      await page.getByTestId('dialog-close').click();
      await simWait(page, 0.2);
    }
  });
});
