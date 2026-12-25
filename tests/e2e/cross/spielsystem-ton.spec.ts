// TO-1: Geräusche – AudioContext erst nach einer Bedienung, Schalter auf dem Startbildschirm und im Menü, Einstellung im Tab.
// TO-5: Vorgabe aus.
import { audioContextCount, expect, installAudioProbe, openGame, test } from '../helpers';

test('Ton entsteht erst nach einer Bedienung, bleibt eine Instanz und lässt sich abschalten', async ({ page }) => {
  await installAudioProbe(page);
  // Ohne Musik: Deren Berechnung nutzt eigene OfflineAudioContexte und würde mitgezählt.
  await page.addInitScript(() => sessionStorage.getItem('gma.ton') ?? sessionStorage.setItem('gma.ton', 'musik:aus'));
  await page.goto('/?ton=an');
  await page.getByTestId('welt-1').waitFor({ state: 'visible' });
  expect(await audioContextCount(page), 'vor der ersten Bedienung').toBe(0);

  const errors = await openGame(page, '?ton=an');
  expect(await audioContextCount(page), 'nach der Wahl der Welt').toBe(1);
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(600);
  await page.keyboard.up('KeyD');

  await page.keyboard.press('Escape');
  const schalter = page.getByTestId('menu-ton-geraeusche');
  await expect(schalter).toHaveText('Geräusche: an');
  await schalter.click();
  await expect(schalter).toHaveText('Geräusche: aus');
  expect(await audioContextCount(page)).toBe(1);

  // Neu laden: Die Einstellung gilt weiter, ausgeschaltet entsteht kein AudioContext.
  errors.push(...(await openGame(page, '?ton=an')));
  expect(await audioContextCount(page), 'ausgeschaltet').toBe(0);
  expect(errors).toEqual([]);
});

test('Vorgabe aus: ohne eigene Wahl kein Ton; der Schalter auf dem Startbildschirm schaltet ihn sofort ein', async ({ page }) => {
  await installAudioProbe(page);
  await page.goto('/?ton=an');
  const schalter = page.getByTestId('wa-ton-geraeusche');
  await expect(schalter).toHaveText('Geräusche: aus');
  await expect(page.getByTestId('wa-ton-musik')).toHaveText('Musik: aus');
  await page.locator('#wa-titel').click();
  expect(await audioContextCount(page), 'Vorgabe aus').toBe(0);
  await schalter.click();
  await expect(schalter).toHaveText('Geräusche: an');
  expect(await audioContextCount(page), 'eingeschaltet').toBe(1);
  await page.reload();
  await expect(schalter).toHaveText('Geräusche: an');
  await expect(page.getByTestId('wa-ton-musik')).toHaveText('Musik: aus');
});

test('Musik: Titel auf dem Startbildschirm, eigenes Stück in der Welt, abschaltbar', async ({ page }) => {
  test.slow(); // berechnet zwei Stücke
  // Musik ist die einzige lange Schleife: Start und Stopp mitschreiben, dazu die größte Auslenkung.
  await page.addInitScript(() => {
    const w = window as unknown as { __musik: { dauer: number; spitze: number; laeuft: boolean }[] };
    w.__musik = [];
    const eintraege = new WeakMap<AudioScheduledSourceNode, { laeuft: boolean }>();
    const { start, stop } = AudioBufferSourceNode.prototype;
    AudioBufferSourceNode.prototype.start = function (...a: [number?, number?, number?]) {
      if (this.loop && this.buffer && this.buffer.duration > 20) {
        const e = { dauer: Math.round(this.buffer.duration), spitze: this.buffer.getChannelData(0).reduce((m, v) => Math.max(m, Math.abs(v)), 0), laeuft: true };
        eintraege.set(this, e);
        w.__musik.push(e);
      }
      return start.apply(this, a);
    };
    AudioBufferSourceNode.prototype.stop = function (...a: [number?]) {
      const e = eintraege.get(this);
      if (e) e.laeuft = false;
      return stop.apply(this, a);
    };
  });
  const musik = () => page.evaluate(() => (window as unknown as { __musik: { dauer: number; spitze: number; laeuft: boolean }[] }).__musik);
  const laeuft = async () => (await musik()).map((m) => m.laeuft);
  const LANGE = { timeout: 30_000 };
  await page.goto('/?ton=an');
  await page.getByTestId('welt-1').waitFor({ state: 'visible' });
  expect(await musik()).toEqual([]);
  await page.getByTestId('wa-ton-musik').click();
  await expect.poll(laeuft, LANGE).toEqual([true]);
  await page.getByTestId('welt-2').click();
  await expect.poll(laeuft, LANGE).toEqual([false, true]);
  const [titel, termstadt] = await musik();
  expect(titel!.dauer).not.toBe(termstadt!.dauer);
  for (const m of [titel!, termstadt!]) {
    expect(m.spitze).toBeGreaterThan(0.05);
    expect(m.spitze).toBeLessThan(0.9);
  }
  await page.keyboard.press('Escape');
  await page.getByTestId('menu-ton-musik').click();
  await expect(page.getByTestId('menu-ton-musik')).toHaveText('Musik: aus');
  await expect.poll(laeuft).toEqual([false, false]);
});
